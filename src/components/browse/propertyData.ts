import type { Tables } from "@/integrations/supabase/types";

export type Property = {
  id: string;
  images: string[];
  title: string;
  price: string;
  pricePerSqm: string;
  baseRent?: string;
  location: string;
  city: string;
  type: string;
  mode: "Rent" | "Buy";
  rooms: number;
  livingSpace: string;
  propertySize: string;
  highlight: string;
  description: string;
  surroundings: string;
  transport: string;
  available: string;
  lat: number;
  lng: number;
  tourUrl?: string;
  is_verified?: boolean;
  is_featured?: boolean;
  createdAt?: string;
};

type PropertyRow = Tables<"properties">;

export const cities = ["All", "Addis Ababa", "Dire Dawa", "Hawassa", "Other"];
export const types = ["All", "Villa", "Apartment", "Penthouse", "Studio", "House", "Duplex"];
export const modes = ["All", "Rent", "Buy"];

export const sortOptions = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "size-desc", label: "Largest First" },
  { value: "rooms-desc", label: "Most Rooms" },
  { value: "newest", label: "Newest" },
];

export const parsePrice = (price: string): number => {
  const num = price.replace(/[^0-9.]/g, "");
  return parseFloat(num) || 0;
};

export const parseSqm = (size: string): number => {
  const num = size.replace(/[^0-9.]/g, "");
  return parseFloat(num) || 0;
};

/** Map a DB row to the Property shape used by UI components */
export const mapDbProperty = (row: PropertyRow): Property => ({
  id: row.id,
  images: row.images?.length ? row.images : ["/placeholder.svg"],
  title: row.title,
  price: row.price,
  pricePerSqm: row.price_per_sqm || "",
  baseRent: row.base_rent || undefined,
  location: row.location || "",
  city: extractCity(row.location || ""),
  type: row.type,
  mode: row.mode as "Rent" | "Buy",
  rooms: row.rooms,
  livingSpace: row.living_space || "",
  propertySize: row.property_size || "",
  highlight: "",
  description: row.description || "",
  surroundings: row.surroundings || "",
  transport: row.transport || "",
  available: row.available,
  lat: row.lat,
  lng: row.lng,
  tourUrl: row.tour_url || undefined,
  is_verified: row.is_verified || false,
  is_featured: row.is_featured || false,
  createdAt: row.created_at,
});

/** Sort properties according to the selected sort option, keeping featured listings first. */
export const sortProperties = (items: Property[], sortBy: string): Property[] => {
  const list = [...items];
  switch (sortBy) {
    case "price-asc":
      list.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
      break;
    case "price-desc":
      list.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
      break;
    case "size-desc":
      list.sort((a, b) => parseSqm(b.livingSpace) - parseSqm(a.livingSpace));
      break;
    case "rooms-desc":
      list.sort((a, b) => b.rooms - a.rooms);
      break;
    case "newest":
      list.sort((a, b) => {
        const timeA = a.createdAt ? Date.parse(a.createdAt) : 0;
        const timeB = b.createdAt ? Date.parse(b.createdAt) : 0;
        const safeA = Number.isNaN(timeA) ? 0 : timeA;
        const safeB = Number.isNaN(timeB) ? 0 : timeB;
        if (safeB !== safeA) return safeB - safeA;
        return a.id.localeCompare(b.id);
      });
      break;
  }
  // Apply persistent priority for featured listings (stable sort preserves previous order)
  return list.sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return 0;
  });
};

export function extractCity(location: string): string {
  const normalized = location.toLowerCase().trim();
  if (
    normalized.includes("addis") ||
    normalized.includes("bole") ||
    normalized.includes("kazanchis") ||
    normalized.includes("cmc") ||
    normalized.includes("sarbet") ||
    normalized.includes("gerji") ||
    normalized.includes("piassa")
  ) {
    return "Addis Ababa";
  }
  if (normalized.includes("dire")) return "Dire Dawa";
  if (normalized.includes("hawassa") || normalized.includes("awassa")) return "Hawassa";
  return "Other";
}

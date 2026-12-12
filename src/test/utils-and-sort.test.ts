// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { cities, extractCity, sortProperties, type Property } from "@/components/browse/propertyData";
import { getSafeReturnPath, copyToClipboard } from "@/lib/utils";

const makeProperty = (overrides: Partial<Property>): Property => ({
  id: "p1",
  images: ["/placeholder.svg"],
  title: "Test Property",
  price: "10,000 ETB",
  pricePerSqm: "100 ETB",
  location: "Bole, Addis Ababa",
  city: "Addis Ababa",
  type: "Apartment",
  mode: "Rent",
  rooms: 2,
  livingSpace: "80 m²",
  propertySize: "80 m²",
  highlight: "",
  description: "",
  surroundings: "",
  transport: "",
  available: "Now",
  lat: 9.0,
  lng: 38.7,
  is_featured: false,
  createdAt: "2026-01-01T00:00:00Z",
  ...overrides,
});

describe("sortProperties", () => {
  it("sorts newest first with deterministic tie-breaking and featured priority", () => {
    const items = [
      makeProperty({ id: "b-old", createdAt: "2026-01-01T10:00:00Z" }),
      makeProperty({ id: "a-tie", createdAt: "2026-02-01T10:00:00Z" }),
      makeProperty({ id: "c-tie", createdAt: "2026-02-01T10:00:00Z" }),
      makeProperty({ id: "d-newest", createdAt: "2026-03-01T10:00:00Z" }),
      makeProperty({ id: "e-featured-old", createdAt: "2025-12-01T10:00:00Z", is_featured: true }),
    ];

    const sorted = sortProperties(items, "newest");
    expect(sorted.map((p) => p.id)).toEqual([
      "e-featured-old",
      "d-newest",
      "a-tie",
      "c-tie",
      "b-old",
    ]);
  });

  it("sorts price ascending while keeping featured listings first", () => {
    const items = [
      makeProperty({ id: "expensive", price: "50,000 ETB" }),
      makeProperty({ id: "cheap", price: "10,000 ETB" }),
      makeProperty({ id: "featured-mid", price: "25,000 ETB", is_featured: true }),
    ];

    const sorted = sortProperties(items, "price-asc");
    expect(sorted.map((p) => p.id)).toEqual(["featured-mid", "cheap", "expensive"]);
  });
});

describe("getSafeReturnPath", () => {
  it("returns valid same-origin internal paths with search and hash", () => {
    const state = { from: { pathname: "/admin/listings", search: "?filter=pending", hash: "#top" } };
    expect(getSafeReturnPath(state, "/browse")).toBe("/admin/listings?filter=pending#top");
  });

  it("rejects external, protocol-relative, and /auth paths", () => {
    expect(getSafeReturnPath({ from: { pathname: "https://evil.com" } }, "/browse")).toBe("/browse");
    expect(getSafeReturnPath({ from: { pathname: "//evil.com" } }, "/browse")).toBe("/browse");
    expect(getSafeReturnPath({ from: { pathname: "/auth" } }, "/browse")).toBe("/browse");
    expect(getSafeReturnPath(null, "/browse")).toBe("/browse");
  });
});

describe("copyToClipboard", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns true when navigator.clipboard.writeText succeeds", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const result = await copyToClipboard("https://betview.et/property/123");
    expect(result).toBe(true);
    expect(writeText).toHaveBeenCalledWith("https://betview.et/property/123");
  });

  it("falls back gracefully and returns false when clipboard APIs fail", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("Denied")) },
      configurable: true,
    });
    document.execCommand = vi.fn().mockReturnValue(false);

    const result = await copyToClipboard("https://betview.et/property/123");
    expect(result).toBe(false);
  });
});

describe("extractCity", () => {
  it("normalizes known Ethiopian cities and spelling/neighborhood variants", () => {
    expect(extractCity("Bole, Addis Ababa")).toBe("Addis Ababa");
    expect(extractCity("Kazanchis")).toBe("Addis Ababa");
    expect(extractCity("Dire Dawa Center")).toBe("Dire Dawa");
    expect(extractCity("Awassa Lakefront")).toBe("Hawassa");
    expect(extractCity("Bahir Dar")).toBe("Other");
    expect(cities).toContain("Other");
  });
});

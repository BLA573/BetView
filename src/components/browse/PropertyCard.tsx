import { Badge } from "@/components/ui/badge";
import { MapPin, Home, DoorOpen, Maximize2, Heart, GitCompareArrows } from "lucide-react";
import { useLanguage, formatMessage } from "@/contexts/LanguageContext";
import { localizeListing } from "@/i18n/listings";
import type { Property } from "./propertyData";
import { isDemoListing } from "./demoListings";

interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  isCompare: boolean;
  isHighlighted: boolean;
  onOpen: (p: Property) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onToggleCompare: (id: string, e: React.MouseEvent) => void;
  compareDisabled: boolean;
  cardRef?: React.Ref<HTMLDivElement>;
}

const PropertyCard = ({
  property,
  isFavorite,
  isCompare,
  isHighlighted,
  onOpen,
  onToggleFavorite,
  onToggleCompare,
  compareDisabled,
  cardRef,
}: PropertyCardProps) => {
  const { t, lang } = useLanguage();
  const p = localizeListing(property, lang);
  const modeLabel = t.browse.modes[p.mode as keyof typeof t.browse.modes] || p.mode;
  const typeLabel = t.browse.types[p.type as keyof typeof t.browse.types] || p.type;

  return (
  <div
    ref={cardRef}
    onClick={() => onOpen(property)}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpen(property);
      }
    }}
    role="button"
    tabIndex={0}
    aria-label={`Open details for ${p.title}`}
    className={`group text-left rounded-xl overflow-hidden border bg-card shadow-card hover:shadow-blue transition-all duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-ring ${isHighlighted ? "border-primary ring-2 ring-primary/30 shadow-blue" : "border-border"
      } ${isCompare ? "ring-2 ring-accent/50" : ""}`}
  >
    <div className="relative h-52 overflow-hidden">
      <img
        src={p.images[0]}
        alt={p.title}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute top-3 left-3 flex flex-col gap-1.5">
        <Badge className="bg-primary text-primary-foreground text-xs w-max">{modeLabel}</Badge>
        {isDemoListing(p.id) && <Badge className="bg-foreground text-background text-xs w-max border-none">{t.browse.demo}</Badge>}
        {p.is_featured && <Badge className="bg-yellow-500 text-yellow-950 text-xs w-max border-none">{t.browse.featured}</Badge>}
        {p.is_verified && <Badge className="bg-emerald-500 text-white text-xs w-max border-none">{t.browse.verified}</Badge>}
      </div>
      <button
        onClick={(e) => onToggleFavorite(p.id, e)}
        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-background/80 backdrop-blur flex items-center justify-center hover:bg-background transition"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <Heart className={`w-4 h-4 transition-colors ${isFavorite ? "fill-destructive text-destructive" : "text-foreground"}`} />
      </button>
      <button
        onClick={(e) => onToggleCompare(p.id, e)}
        disabled={compareDisabled && !isCompare}
        className={`absolute bottom-3 right-3 px-2.5 py-1.5 rounded-lg text-xs font-medium backdrop-blur flex items-center gap-1 transition-all ${isCompare
            ? "bg-accent text-accent-foreground"
            : compareDisabled
              ? "bg-background/50 text-muted-foreground cursor-not-allowed"
              : "bg-background/80 text-foreground hover:bg-background"
          }`}
        aria-label="Toggle compare"
      >
        <GitCompareArrows className="w-3.5 h-3.5" />
        {isCompare ? "✓" : t.browse.compare}
      </button>
    </div>
    <div className="p-5">
      <p className="font-display font-bold text-lg text-foreground">{p.price}</p>
      <h3 className="font-display font-semibold text-foreground mt-1">{p.title}</h3>
      <div className="flex items-center gap-1.5 text-muted-foreground text-sm mt-2">
        <MapPin className="w-3.5 h-3.5" />
        <span>{p.location}</span>
      </div>
      <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
        <span className="flex items-center gap-1"><Home className="w-3.5 h-3.5" />{typeLabel}</span>
        <span className="flex items-center gap-1"><DoorOpen className="w-3.5 h-3.5" />{formatMessage(t.browse.rooms, { count: p.rooms })}</span>
        {p.livingSpace && <span className="flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" />{p.livingSpace}</span>}
      </div>
      {p.highlight && <p className="mt-3 text-xs text-accent font-medium">{p.highlight}</p>}
    </div>
  </div>
  );
};

export default PropertyCard;

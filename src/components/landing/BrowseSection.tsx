import { useState, useMemo, useRef, useCallback, useEffect, Suspense, lazy } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ArrowUpDown, GitCompareArrows, Loader2, SlidersHorizontal, ChevronDown, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cities, types, modes, sortOptions, mapDbProperty, sortProperties, type Property } from "@/components/browse/propertyData";
import PropertyCard from "@/components/browse/PropertyCard";
import { localizeListing } from "@/i18n/listings";
import CompareDrawer from "@/components/browse/CompareDrawer";

import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, formatMessage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate, useSearchParams } from "react-router-dom";

const PropertyMap = lazy(() => import("@/components/browse/PropertyMap"));

const MAX_COMPARE = 3;
const PAGE_SIZE = 12;

const BrowseSection = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [cityFilter, setCityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [modeFilter, setModeFilter] = useState("All");
  const [verifiedFilter, setVerifiedFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const activeFilterCount =
    (cityFilter !== "All" ? 1 : 0) +
    (typeFilter !== "All" ? 1 : 0) +
    (modeFilter !== "All" ? 1 : 0) +
    (verifiedFilter ? 1 : 0);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [compareOpen, setCompareOpen] = useState(false);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Fetch initial db favorites for signed-in users
  useEffect(() => {
    if (!user) {
      setFavorites(new Set());
      return;
    }
    const fetchFavs = async () => {
      const { data } = await supabase.from('saved_properties').select('property_id').eq('user_id', user.id);
      if (data) {
        setFavorites(new Set(data.map(d => d.property_id)));
      }
    };
    fetchFavs();
  }, [user]);

  const {
    data: allProperties = [],
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["approved-properties"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("properties")
        .select(
          "id, title, description, location, lat, lng, price, base_rent, price_per_sqm, rooms, living_space, property_size, available, type, mode, images, tour_url, surroundings, transport, is_verified, is_featured, created_at",
        )
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      if (error) {
        throw new Error(error.message || "Failed to load listings.");
      }
      return (data || []).map(mapDbProperty);
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  // The filter would only ever return nothing until a listing has been verified.
  const hasVerifiedListings = allProperties.some((p) => p.is_verified);
  const fetchError = queryError instanceof Error ? queryError.message : null;

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, cityFilter, typeFilter, modeFilter, verifiedFilter, sortBy]);

  useEffect(() => {
    const propertyId = searchParams.get("property")?.trim();
    if (propertyId && /^[0-9a-f-]{36}$/i.test(propertyId)) {
      navigate(`/property/${propertyId}`, { replace: true });
    }
  }, [searchParams, navigate]);

  const toggleFavorite = useCallback(async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save properties to your shortlist.",
      });
      navigate("/auth", { state: { from: "/browse" } });
      return;
    }

    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        supabase.from('saved_properties').delete().eq('user_id', user.id).eq('property_id', id).then();
      } else {
        next.add(id);
        supabase.from('saved_properties').insert({ user_id: user.id, property_id: id }).then();
      }
      return next;
    });
  }, [user, toast, navigate]);

  const toggleCompare = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < MAX_COMPARE) next.add(id);
      return next;
    });
  }, []);

  const results = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const list = allProperties.filter((p) => {
      if (cityFilter !== "All" && p.city !== cityFilter) return false;
      if (typeFilter !== "All" && p.type !== typeFilter) return false;
      if (modeFilter !== "All" && p.mode !== modeFilter) return false;
      if (verifiedFilter && !p.is_verified) return false;
      if (q) {
        // Match English and Amharic text whichever language is selected.
        const am = localizeListing(p, "am");
        const searchable = [p.title, p.location, p.city, p.description, am.title, am.location, am.description];
        if (!searchable.some((text) => text.toLowerCase().includes(q))) return false;
      }
      return true;
    });
    return sortProperties(list, sortBy);
  }, [searchQuery, cityFilter, typeFilter, modeFilter, verifiedFilter, sortBy, allProperties]);

  const compareItems = allProperties.filter((p) => compareIds.has(p.id));

  const handleCardClick = useCallback((p: Property) => {
    setHighlightedId(p.id);
    navigate(`/property/${p.id}`);
  }, [navigate]);

  const handleMarkerClick = useCallback((p: Property) => {
    setHighlightedId(p.id);
    const el = cardRefs.current[p.id];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  return (
    <section id="browse" className="py-20 md:py-28 bg-secondary/50">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-10">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4 text-xs font-medium tracking-wide uppercase">
            {t.browse.title}
          </Badge>
          <h2 className="font-display font-bold text-3xl md:text-5xl text-foreground">
            {t.browse.title}
          </h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
            {t.browse.subtitle}
          </p>
        </div>

        <div className="flex gap-2 mb-3 sm:mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder={t.browse.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 sm:pl-12 h-11 sm:h-12 text-sm sm:text-base rounded-xl border-border bg-card shadow-card"
            />
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            aria-expanded={mobileFiltersOpen}
            className="sm:hidden inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border border-border bg-card text-sm font-medium text-foreground shadow-card flex-shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${mobileFiltersOpen ? "rotate-180" : ""}`} />
          </button>
        </div>

        <div className={`${mobileFiltersOpen ? "flex" : "hidden"} sm:flex flex-wrap items-center gap-3 mb-4 p-4 rounded-xl bg-card border border-border shadow-card`}>
          <FilterGroup
            label={t.browse.city}
            options={cities}
            value={cityFilter}
            onChange={setCityFilter}
            getOptionLabel={(opt) => t.browse.cities[opt as keyof typeof t.browse.cities] || opt}
          />
          <div className="w-px h-8 bg-border hidden sm:block" />
          <FilterGroup
            label={t.browse.type}
            options={types}
            value={typeFilter}
            onChange={setTypeFilter}
            getOptionLabel={(opt) => t.browse.types[opt as keyof typeof t.browse.types] || opt}
          />
          <div className="w-px h-8 bg-border hidden sm:block" />
          <FilterGroup
            label={t.browse.mode}
            options={modes}
            value={modeFilter}
            onChange={setModeFilter}
            getOptionLabel={(opt) => t.browse.modes[opt as keyof typeof t.browse.modes] || opt}
          />
          
          {hasVerifiedListings && (
            <div className="flex items-center gap-2 ml-auto shrink-0 bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20">
              <label htmlFor="verified-toggle" className="text-sm font-medium text-foreground cursor-pointer flex items-center gap-1.5">
                {t.browse.verifiedOnly}
              </label>
              <input 
                id="verified-toggle"
                type="checkbox" 
                checked={verifiedFilter} 
                onChange={(e) => setVerifiedFilter(e.target.checked)} 
                className="w-4 h-4 cursor-pointer accent-primary"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <p className="text-sm text-muted-foreground">
            {formatMessage(t.browse.resultsCount, { count: results.length })}
          </p>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {compareIds.size >= 2 && (
              <button
                onClick={() => setCompareOpen(true)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium gradient-blue text-primary-foreground shadow-blue hover:opacity-90 transition-all"
              >
                <GitCompareArrows className="w-4 h-4" />
                {formatMessage(t.browse.compared, { count: compareIds.size })}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              aria-expanded={showMap}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                showMap
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>{showMap ? t.browse.hideMap : t.browse.showMap}</span>
            </button>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label={t.browse.sort}
                className="text-sm bg-card border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {t.browse.sortOptions[opt.value as keyof typeof t.browse.sortOptions] || opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {showMap && (
          <div className="mb-8">
            <Suspense
              fallback={
                <div className="h-[320px] rounded-xl border border-border bg-card flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              }
            >
              <PropertyMap
                properties={results}
                focusedId={highlightedId}
                onMarkerClick={handleMarkerClick}
              />
            </Suspense>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : fetchError ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-destructive font-medium">{t.browse.loadErrorTitle}: {fetchError}</p>
            <button
              onClick={() => refetch()}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              {t.common.tryAgain}
            </button>
          </div>
        ) : results.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">{t.browse.noResults}</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {results.slice(0, visibleCount).map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  isFavorite={favorites.has(p.id)}
                  isCompare={compareIds.has(p.id)}
                  isHighlighted={highlightedId === p.id}
                  onOpen={handleCardClick}
                  onToggleFavorite={toggleFavorite}
                  onToggleCompare={toggleCompare}
                  compareDisabled={compareIds.size >= MAX_COMPARE}
                  cardRef={(el) => { cardRefs.current[p.id] = el; }}
                />
              ))}
            </div>
            {results.length > visibleCount && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="min-h-[44px] px-6 py-2.5 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  {formatMessage(t.browse.showMore, { count: results.length - visibleCount })}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <CompareDrawer
        items={compareItems}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          setCompareIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            if (next.size < 2) setCompareOpen(false);
            return next;
          });
        }}
      />
    </section>
  );
};

const FilterGroup = ({
  label,
  options,
  value,
  onChange,
  getOptionLabel,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  getOptionLabel?: (opt: string) => string;
}) => (
  <div className="flex items-center gap-2 flex-wrap">
    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</span>
    {options.map((opt) => (
      <button
        key={opt}
        onClick={() => onChange(opt)}
        className={`px-3 py-2 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all min-h-[38px] sm:min-h-0 ${value === opt
            ? "gradient-blue text-primary-foreground shadow-blue"
            : "bg-secondary text-secondary-foreground hover:bg-accent/20"
          }`}
      >
        {getOptionLabel ? getOptionLabel(opt) : opt}
      </button>
    ))}
  </div>
);

export default BrowseSection;

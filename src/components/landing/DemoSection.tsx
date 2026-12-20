import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import apartment360 from "@/assets/apartment-360.webp";
import { useLanguage } from "@/contexts/LanguageContext";
import { Play } from "lucide-react";

type DemoSource = "auto" | "manual_url" | "property";

const DemoSection = () => {
  const { t } = useLanguage();
  const [tourUrl, setTourUrl] = useState<string | null>(null);
  const [showTour, setShowTour] = useState(false);
  const [fallbackMessage, setFallbackMessage] = useState("Drag to explore · Pinch to zoom");

  useEffect(() => {
    const normalizeTourUrl = (candidate: string | null | undefined) => {
      if (!candidate) return null;
      try {
        const parsed = new URL(candidate);
        return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
      } catch {
        return null;
      }
    };

    const fetchFeaturedDemo = async () => {
      const { data: settings } = await supabase
        .from("platform_settings")
        .select("dashboard_demo_tour_url, dashboard_demo_source, featured_property_id")
        .eq("id", 1)
        .maybeSingle();

      const source = (settings?.dashboard_demo_source || "auto") as DemoSource;

      if (source === "manual_url" && settings?.dashboard_demo_tour_url) {
        const manualUrl = normalizeTourUrl(settings.dashboard_demo_tour_url);
        if (manualUrl) {
          setTourUrl(manualUrl);
          setFallbackMessage("Drag to explore • Pinch to zoom");
          return;
        }
      }

      if (source === "property" && settings?.featured_property_id) {
        const { data: featuredProperty } = await supabase
          .from("properties")
          .select("tour_url")
          .eq("id", settings.featured_property_id)
          .eq("status", "approved")
          .maybeSingle();

        const propertyUrl = normalizeTourUrl(featuredProperty?.tour_url);
        if (propertyUrl) {
          setTourUrl(propertyUrl);
          setFallbackMessage("Drag to explore • Pinch to zoom");
          return;
        }
      }

      const { data: autoProperty } = await supabase
        .from("properties")
        .select("tour_url")
        .eq("status", "approved")
        .not("tour_url", "is", null)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const autoUrl = normalizeTourUrl(autoProperty?.tour_url);
      if (autoUrl) {
        setTourUrl(autoUrl);
        setFallbackMessage("Drag to explore · Pinch to zoom");
      } else {
        setTourUrl(null);
        setFallbackMessage("No live demo configured yet");
      }
    };

    fetchFeaturedDemo();
  }, []);

  return (
    <section id="vr-demo" className="py-16 sm:py-24 bg-[hsl(215,66%,8%)] border-t border-white/[0.08]">
      <div className="container max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <div className="flex items-center gap-3 text-[13px] font-medium text-white/60 mb-3">
            <span className="inline-block w-5 h-px bg-white/30" />
            <span>{t.demo.badge}</span>
          </div>
          <h2 className="font-display font-medium text-2xl sm:text-3xl md:text-4xl text-white tracking-[-0.02em] leading-[1.15]">
            {t.demo.title}
          </h2>
          <p className="text-white/65 text-base sm:text-lg mt-3 leading-[1.6]">
            {t.demo.subtitle}
          </p>
        </div>

        {/* 360° Viewfinder Player */}
        <div className="relative rounded-xl overflow-hidden border border-white/15 bg-[hsl(215,62%,6%)] shadow-hero">
          {showTour && tourUrl ? (
            <iframe
              src={tourUrl}
              title="360° Virtual Tour"
              width="100%"
              allowFullScreen
              allow="autoplay; fullscreen; web-share; xr-spatial-tracking"
              className="w-full"
              style={{ height: 'clamp(260px, 42vw, 500px)', border: 0, display: 'block' }}
            />
          ) : (
            <>
              <img
                src={apartment360}
                alt="360° apartment tour Addis Ababa"
                loading="lazy"
                decoding="async"
                className="w-full object-cover"
                style={{ height: 'clamp(260px, 42vw, 500px)' }}
              />
              {/* Overlay */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
                style={{ background: 'linear-gradient(to bottom, hsl(215 66% 8% / 0.28), hsl(215 66% 8% / 0.68))' }}
              >
                <button
                  onClick={() => tourUrl && setShowTour(true)}
                  aria-label="Launch 360° Virtual Tour"
                  className={`w-16 h-16 rounded-full bg-primary text-primary-foreground border border-white/25 flex items-center justify-center shadow-blue mb-4 transition-[background-color,opacity] ${tourUrl ? 'hover:bg-primary/90 cursor-pointer' : 'opacity-60 cursor-not-allowed'}`}
                >
                  <Play className="w-6 h-6 fill-current ml-0.5" strokeWidth={1.5} />
                </button>
                <span className="text-white font-display font-medium text-base sm:text-lg">Launch 360° Virtual Tour</span>
                <span className="text-white/60 text-sm mt-1">{fallbackMessage}</span>
              </div>
            </>
          )}

          {/* Single architectural viewfinder marker */}
          <div className="absolute top-3.5 left-3.5 rounded-md bg-black/60 backdrop-blur-sm border border-white/15 px-2.5 py-1 pointer-events-none">
            <span className="text-white/90 text-xs font-medium tabular-nums">360° · Addis Ababa</span>
          </div>
        </div>

        {/* Technical specs strip */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/60">
          {["Browser-ready on 3G/4G", "No app download required", "Room-by-room navigation", "Optional on-site capture"].map((spec) => (
            <span key={spec} className="inline-flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-primary" />
              <span>{spec}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DemoSection;

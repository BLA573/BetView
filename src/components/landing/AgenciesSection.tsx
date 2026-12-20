import { CheckCircle2, Smartphone, CreditCard, ShieldCheck, Camera } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const diffIcons = [Smartphone, CreditCard, ShieldCheck, Camera];

const AgenciesSection = () => {
  const { t } = useLanguage();
  const scrollToForm = () => {
    document.getElementById("booking-form")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="agencies" className="py-16 sm:py-24 bg-background text-foreground">
      <div className="container max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Left: content */}
          <div>
            <div className="flex items-center gap-3 text-[13px] font-medium text-muted-foreground mb-4">
              <span className="inline-block w-5 h-px bg-border" />
              <span>{t.agencies.badge}</span>
            </div>
            <h2 className="font-display font-medium text-2xl sm:text-3xl md:text-4xl text-foreground mb-4 tracking-[-0.02em] leading-[1.15]">
              {t.agencies.title}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg mb-8 leading-[1.6]">
              {t.agencies.subtitle}
            </p>

            <ul className="space-y-3.5 mb-8">
              {t.agencies.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <CheckCircle2 className="w-[18px] h-[18px] mt-0.5 flex-shrink-0 text-primary" strokeWidth={1.5} />
                  <span className="text-sm sm:text-[15px] text-foreground leading-[1.55]">{b}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={scrollToForm}
              className="min-h-[44px] sm:h-12 px-6 rounded-lg bg-primary text-primary-foreground text-sm sm:text-[15px] font-medium shadow-blue hover:opacity-95 transition-opacity inline-flex items-center justify-center"
            >
              {t.agencies.cta}
            </button>
          </div>

          {/* Right: concrete platform + capture model card */}
          <div className="rounded-xl p-6 sm:p-8 bg-[hsl(215,62%,9%)] text-white border border-white/10">
            <div className="space-y-6">
              <div>
                <div className="font-display font-medium text-2xl sm:text-3xl text-white tracking-tight">
                  SaaS Agency Plans
                </div>
                <div className="text-sm text-white/65 mt-1">
                  Manage verified property listings, buyer inquiries & scheduled visits in ETB
                </div>
              </div>

              <div className="h-px bg-white/10" />

              <div>
                <div className="font-display font-medium text-2xl sm:text-3xl text-white tracking-tight">
                  Optional 360° Capture
                </div>
                <div className="text-sm text-white/65 mt-1">
                  On-site panoramic shooting (~45 min per property) published to your listings
                </div>
              </div>

              <div className="h-px bg-white/10" />

              <div>
                <div className="font-display font-medium text-2xl sm:text-3xl text-white tabular-nums tracking-tight">
                  24/7
                </div>
                <div className="text-sm text-white/65 mt-1">
                  Remote walkthrough & visit scheduling for local and diaspora buyers
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 rounded-lg border border-white/10 bg-white/[0.03]">
              <p className="text-sm text-white/75 leading-[1.6]">
                Every published listing supports room navigation, property dimensions, and direct inquiry routing to your agency dashboard.
              </p>
            </div>
          </div>
        </div>

        {/* Ethiopia-First Differentiation Grid */}
        <div className="mt-16 pt-14 border-t border-border">
          <div className="max-w-2xl mb-10">
            <div className="flex items-center gap-3 text-[13px] font-medium text-muted-foreground mb-3">
              <span className="inline-block w-5 h-px bg-border" />
              <span>{t.differentiation.eyebrow}</span>
            </div>
            <h3 className="font-display font-medium text-2xl sm:text-3xl text-foreground tracking-[-0.02em] leading-[1.15]">
              {t.differentiation.title}
            </h3>
            <p className="text-muted-foreground text-base mt-3 leading-[1.6]">
              {t.differentiation.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-border divide-y sm:divide-y-0 sm:divide-x divide-border">
            {t.differentiation.items.map((item, idx) => {
              const Icon = diffIcons[idx] || Smartphone;
              return (
                <div
                  key={item.title}
                  className="py-7 sm:px-6 first:sm:pl-0 last:lg:pr-0 flex flex-col"
                >
                  <div className="flex items-center gap-2.5 text-xs font-medium text-primary mb-3">
                    <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </div>
                  <h4 className="font-display font-medium text-base sm:text-lg text-foreground mb-2 tracking-[-0.01em]">
                    {item.title}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-[1.6]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AgenciesSection;

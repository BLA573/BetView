import { Clock, Camera, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const icons = [Clock, Camera, Globe];

const ProblemSection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-16 sm:py-24 bg-background text-foreground">
      <div className="container max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl mb-10 sm:mb-14">
          <div className="flex items-center gap-3 text-[13px] font-medium text-muted-foreground mb-3">
            <span className="inline-block w-5 h-px bg-border" />
            <span>{t.problem.badge}</span>
          </div>
          <h2 className="font-display font-medium text-2xl sm:text-3xl md:text-4xl text-foreground tracking-[-0.02em] leading-[1.15]">
            {t.problem.title}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg mt-3 leading-[1.6]">
            {t.problem.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-border divide-y md:divide-y-0 md:divide-x divide-border">
          {t.problem.cards.map((p, i) => {
            const Icon = icons[i] || Clock;
            return (
              <div
                key={p.title}
                className="py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0"
              >
                <div className="w-9 h-9 rounded-lg border border-border bg-muted/60 flex items-center justify-center mb-5 text-primary">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </div>
                <h3 className="font-display font-medium text-lg sm:text-xl text-foreground mb-2.5 tracking-[-0.01em]">
                  {p.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-muted-foreground leading-[1.65]">
                  {p.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;

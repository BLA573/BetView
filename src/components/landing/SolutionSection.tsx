import { ScanSearch, LayoutList, Users } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const icons = [ScanSearch, LayoutList, Users];

const SolutionSection = () => {
  const { t } = useLanguage();

  return (
    <section id="solution" className="py-16 sm:py-24 bg-[hsl(215,66%,8%)] border-t border-white/[0.08]">
      <div className="container max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl mb-10 sm:mb-14">
          <div className="flex items-center gap-3 text-[13px] font-medium text-white/60 mb-3">
            <span className="inline-block w-5 h-px bg-white/30" />
            <span>{t.solution.badge}</span>
          </div>
          <h2 className="font-display font-medium text-2xl sm:text-3xl md:text-4xl text-white tracking-[-0.02em] leading-[1.15]">
            {t.solution.title}
          </h2>
          <p className="text-white/65 text-base sm:text-lg mt-3 leading-[1.6]">
            {t.solution.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.solution.steps.map((s, i) => {
            const Icon = icons[i] || ScanSearch;
            return (
              <div
                key={s.step}
                className="p-6 sm:p-8 rounded-xl border border-white/10 bg-white/[0.025]"
              >
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                  <span className="font-display text-xs font-medium text-white/50 tabular-nums tracking-wider">
                    {s.step}
                  </span>
                  <Icon className="w-[18px] h-[18px] text-white/75" strokeWidth={1.5} />
                </div>
                <h3 className="font-display font-medium text-lg sm:text-xl text-white mb-2.5 tracking-[-0.01em]">
                  {s.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-white/65 leading-[1.65]">
                  {s.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;

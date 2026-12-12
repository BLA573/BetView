import { ScanSearch, LayoutList, Users } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const icons = [ScanSearch, LayoutList, Users];

const SolutionSection = () => {
  const { t } = useLanguage();

  return (
    <section id="solution" className="py-24" style={{ background: 'hsl(215,66%,10%)' }}>
      <div className="container max-w-6xl">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-medium tracking-widest uppercase mb-4"
            style={{ background: 'hsl(214,80%,40%,0.15)', color: 'hsl(var(--blue-glow))' }}>
            {t.solution.badge}
          </span>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">
            {t.solution.title}
          </h2>
          <p className="max-w-xl mx-auto text-lg" style={{ color: 'hsl(215,30%,65%)' }}>
            {t.solution.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.solution.steps.map((s, i) => {
            const Icon = icons[i] || ScanSearch;
            return (
              <div
                key={s.step}
                className="relative p-8 rounded-2xl group hover:-translate-y-1 transition-all duration-300"
                style={{ background: 'hsl(215,55%,14%)', border: '1px solid hsl(215,40%,22%)' }}
              >
                <div className="text-5xl font-display font-bold mb-6 select-none"
                  style={{ color: 'hsl(214,80%,40%,0.25)' }}>
                  {s.step}
                </div>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform"
                  style={{ background: 'hsl(214,80%,40%,0.15)', border: '1px solid hsl(214,80%,40%,0.3)' }}>
                  <Icon className="w-5 h-5" style={{ color: 'hsl(var(--blue-glow))' }} />
                </div>
                <h3 className="font-display font-semibold text-xl text-white mb-3">{s.title}</h3>
                <p style={{ color: 'hsl(215,30%,60%)' }} className="leading-relaxed">{s.description}</p>

                {i < t.solution.steps.length - 1 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <div className="w-6 h-6 rounded-full gradient-blue flex items-center justify-center shadow-blue">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;

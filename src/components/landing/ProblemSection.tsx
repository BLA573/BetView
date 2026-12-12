import { Clock, Camera, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const icons = [Clock, Camera, Globe];

const ProblemSection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-24 bg-white">
      <div className="container max-w-6xl">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-medium tracking-widest uppercase mb-4"
            style={{ background: 'hsl(214,80%,40%,0.08)', color: 'hsl(var(--primary))' }}>
            {t.problem.badge}
          </span>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-navy mb-4">
            {t.problem.title}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t.problem.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {t.problem.cards.map((p, i) => {
            const Icon = icons[i] || Clock;
            return (
              <div
                key={p.title}
                className="relative p-8 rounded-2xl border shadow-card group hover:shadow-blue hover:-translate-y-1 transition-all duration-300"
                style={{
                  animationDelay: `${i * 150}ms`,
                  background: 'hsl(215,40%,98%)',
                  borderColor: 'hsl(var(--border))',
                }}
              >
                <div className="w-14 h-14 rounded-xl gradient-blue flex items-center justify-center mb-6 shadow-blue group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display font-semibold text-xl text-navy mb-3">{p.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{p.description}</p>

                <div className="absolute bottom-0 left-8 right-8 h-0.5 rounded-full gradient-blue opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;

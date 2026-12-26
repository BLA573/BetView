import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import FooterSection from "@/components/landing/FooterSection";
import LanguageToggle from "@/components/shared/LanguageToggle";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { privacyPolicy } from "@/i18n/privacyPolicy";

const PrivacyPolicy = () => {
  const { lang } = useLanguage();
  const text = privacyPolicy[lang];

  return (
    <main className="min-h-screen bg-background page-transition">
      {/* Header */}
      <nav className="flex items-center justify-between px-4 sm:px-6 md:px-16 py-6 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <img src="/betview_logo_primary.png" alt="BetView Logo" className="h-8 w-auto object-contain" />
          <span className="font-display font-medium text-xl text-foreground tracking-tight">
            BetView <span className="hidden sm:inline text-accent font-light">ቤት View</span>
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> {text.back}
          </Link>
        </div>
      </nav>

      <article className="max-w-3xl mx-auto py-12 md:py-16 px-4 sm:px-6 text-muted-foreground leading-relaxed">
        <h1 className="text-3xl md:text-4xl font-display font-medium text-foreground">{text.title}</h1>
        <p className="mt-3 text-sm">{text.updated}</p>
        <p className="mt-6">{text.intro}</p>

        {text.sections.map((section) => (
          <section key={section.id} id={section.id} className="mt-10">
            <h2 className="text-xl font-display font-medium text-foreground">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3">{paragraph}</p>
            ))}
            {section.items && (
              <ul className="mt-3 list-disc pl-5 space-y-2">
                {section.items.map((item) => (
                  <li key={item.text}>
                    {item.label && <span className="font-medium text-foreground">{item.label}{lang === "am" ? "፦" : ":"} </span>}
                    {item.text}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <ul className="mt-3 space-y-2">
          <li>{text.emailLabel}: <a className="text-primary hover:underline" href="mailto:info@betview.et">info@betview.et</a></li>
          <li>{text.phoneLabel}: <a className="text-primary hover:underline" href="tel:+251931503581">+251 93 150 3581</a></li>
        </ul>
      </article>

      <FooterSection />
    </main>
  );
};

export default PrivacyPolicy;

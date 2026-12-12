import { Languages } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const LanguageToggle = ({ compact = false }: { compact?: boolean }) => {
  const { lang, toggleLang, t } = useLanguage();
  const nextLabel = lang === "en" ? "አማ" : "EN";
  const ariaLabel = lang === "en" ? t.common.switchToAmharic : t.common.switchToEnglish;

  return (
    <button
      type="button"
      onClick={toggleLang}
      title={ariaLabel}
      aria-label={ariaLabel}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-secondary/80 transition-colors text-xs font-medium text-muted-foreground hover:text-foreground border border-border/60"
    >
      <Languages className="w-3.5 h-3.5" />
      <span>{compact ? nextLabel : lang === "en" ? "EN · አማ" : "አማ · EN"}</span>
    </button>
  );
};

export default LanguageToggle;

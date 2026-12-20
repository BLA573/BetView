import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { en, type TranslationSchema } from "@/i18n/en";
import { am } from "@/i18n/am";

export type Language = "en" | "am";

const STORAGE_KEY = "betview_lang";

const dictionaries: Record<Language, TranslationSchema> = { en, am };

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: TranslationSchema;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const getInitialLanguage = (): Language => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "am" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return "en";
};

const AMHARIC_FONT_ID = "betview-ethiopic-font";
const AMHARIC_FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;500&display=swap";

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }

    if (lang === "am" && !document.getElementById(AMHARIC_FONT_ID)) {
      const link = document.createElement("link");
      link.id = AMHARIC_FONT_ID;
      link.rel = "stylesheet";
      link.href = AMHARIC_FONT_HREF;
      document.head.appendChild(link);
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "en" ? "am" : "en"));
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: dictionaries[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: "en",
      setLang: () => {},
      toggleLang: () => {},
      t: en,
    };
  }
  return ctx;
};

/** Replaces `{key}` placeholders in a translation template string. */
export const formatMessage = (template: string, vars: Record<string, string | number>): string =>
  Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replace(new RegExp(`\\{${key}\\}`, "g"), String(value)),
    template,
  );

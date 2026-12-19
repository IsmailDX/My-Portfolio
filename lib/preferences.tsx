"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type ColorMode = "dark" | "light";
export type Language = "en" | "ar";

type Preferences = {
  colorMode: ColorMode;
  language: Language;
  // False until stored preferences have been read on the client.
  hydrated: boolean;
  toggleColorMode: () => void;
  toggleLanguage: () => void;
  setLanguage: (language: Language) => void;
};

const STORAGE_KEY = "preferences";
// Key used by the previous redux-persist setup; read once so returning
// visitors keep the theme/language they picked before.
const LEGACY_STORAGE_KEY = "persist:root";

const PreferencesContext = createContext<Preferences | null>(null);

function readStoredPreferences(): Partial<{
  colorMode: ColorMode;
  language: Language;
}> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const root = JSON.parse(legacy);
      return {
        colorMode: root.color ? JSON.parse(root.color).value : undefined,
        language: root.language ? JSON.parse(root.language).value : undefined,
      };
    }
  } catch {
    // Corrupt or unavailable storage: fall back to defaults.
  }
  return {};
}

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Render with defaults on the server and first client paint so the HTML is
  // never blank, then apply what the visitor stored.
  const [colorMode, setColorMode] = useState<ColorMode>("dark");
  const [language, setLanguage] = useState<Language>("en");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readStoredPreferences();
    if (stored.colorMode === "dark" || stored.colorMode === "light") {
      setColorMode(stored.colorMode);
    }
    if (stored.language === "en" || stored.language === "ar") {
      setLanguage(stored.language);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ colorMode, language })
      );
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage quota / private mode errors.
    }
  }, [colorMode, language, hydrated]);

  const toggleColorMode = useCallback(
    () => setColorMode((mode) => (mode === "dark" ? "light" : "dark")),
    []
  );
  const toggleLanguage = useCallback(
    () => setLanguage((lang) => (lang === "en" ? "ar" : "en")),
    []
  );

  const value = useMemo(
    () => ({
      colorMode,
      language,
      hydrated,
      toggleColorMode,
      toggleLanguage,
      setLanguage,
    }),
    [colorMode, language, hydrated, toggleColorMode, toggleLanguage]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used inside PreferencesProvider");
  }
  return context;
}

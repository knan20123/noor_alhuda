import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Appearance, View } from "react-native";
import { colorScheme as nativewindColorScheme, vars } from "nativewind";

export type AppTheme = "light" | "dark" | "gold" | "blue" | "olive" | "rose";
export type AppPalette = { primary: string; background: string; surface: string; foreground: string; muted: string; border: string; success: string; warning: string; error: string; accent: string };

const palettes: Record<AppTheme, AppPalette> = {
  light: { primary: "#0E6B5C", background: "#F7F5EE", surface: "#FFFFFF", foreground: "#18302B", muted: "#6C7A75", border: "#E5E4DC", success: "#2D8A63", warning: "#B78324", error: "#B64A4A", accent: "#C89B3C" },
  dark: { primary: "#78C5AF", background: "#0B1F1B", surface: "#12312B", foreground: "#F4F5EF", muted: "#ACC0B9", border: "#294840", success: "#7CD6AB", warning: "#E6C36B", error: "#F39A92", accent: "#E6C36B" },
  gold: { primary: "#8A6220", background: "#FCF7EA", surface: "#FFFDF7", foreground: "#3D2B12", muted: "#786849", border: "#EDE1C8", success: "#577F5C", warning: "#B67B1B", error: "#B64A4A", accent: "#0E6B5C" },
  blue: { primary: "#176B87", background: "#F2F8FA", surface: "#FFFFFF", foreground: "#13313E", muted: "#617783", border: "#D7E7EC", success: "#2A856A", warning: "#B17B2E", error: "#B7515A", accent: "#C99A3A" },
  olive: { primary: "#526D47", background: "#F4F6ED", surface: "#FFFFFF", foreground: "#293328", muted: "#6F7869", border: "#DFE5D6", success: "#568568", warning: "#A57A2B", error: "#B45151", accent: "#B9913A" },
  rose: { primary: "#86515D", background: "#FCF5F4", surface: "#FFFFFF", foreground: "#40262C", muted: "#806B70", border: "#EFDDE0", success: "#5D896F", warning: "#B87A37", error: "#B54C5A", accent: "#B78A38" },
};

export const themeOptions: Array<{ key: AppTheme; name: string; shortName: string; description: string; swatches: string[] }> = [
  { key: "light", name: "الزمرد الهادئ", shortName: "زمردي", description: "قراءة دافئة في النهار", swatches: ["#F7F5EE", "#0E6B5C", "#C89B3C"] },
  { key: "dark", name: "الليل الساكن", shortName: "ليلي", description: "راحة العين بعد الغروب", swatches: ["#0B1F1B", "#78C5AF", "#E6C36B"] },
  { key: "gold", name: "المخطوط الذهبي", shortName: "ذهبي", description: "لمسة تراثية أنيقة", swatches: ["#FCF7EA", "#8A6220", "#0E6B5C"] },
  { key: "blue", name: "أندلسي أزرق", shortName: "أندلسي", description: "هدوء السماء وعمق الزخارف", swatches: ["#F2F8FA", "#176B87", "#C99A3A"] },
  { key: "olive", name: "زيتون مبارك", shortName: "زيتوني", description: "نغمة طبيعية متزنة", swatches: ["#F4F6ED", "#526D47", "#B9913A"] },
  { key: "rose", name: "فجر وردي", shortName: "فجري", description: "دفء لطيف لبداية اليوم", swatches: ["#FCF5F4", "#86515D", "#B78A38"] },
];

type ThemeContextValue = { theme: AppTheme; colors: AppPalette; setTheme: (theme: AppTheme) => void; colorScheme: "light" | "dark"; setColorScheme: (scheme: "light" | "dark") => void };
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>("light");
  const colorScheme: "light" | "dark" = theme === "dark" ? "dark" : "light";
  const colors = palettes[theme];

  const applyTheme = useCallback((nextTheme: AppTheme) => {
    const nextScheme = nextTheme === "dark" ? "dark" : "light";
    nativewindColorScheme.set(nextScheme);
    Appearance.setColorScheme?.(nextScheme);
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.dataset.theme = nextScheme;
      root.classList.toggle("dark", nextScheme === "dark");
      Object.entries(palettes[nextTheme]).forEach(([token, value]) => root.style.setProperty(`--color-${token}`, value));
    }
  }, []);

  useEffect(() => { AsyncStorage.getItem("noor-theme").then((value) => { if (themeOptions.some((item) => item.key === value)) setThemeState(value as AppTheme); }).catch(() => undefined); }, []);
  useEffect(() => { applyTheme(theme); }, [applyTheme, theme]);

  const setTheme = useCallback((nextTheme: AppTheme) => { setThemeState(nextTheme); AsyncStorage.setItem("noor-theme", nextTheme).catch(() => undefined); }, []);
  const setColorScheme = useCallback((scheme: "light" | "dark") => setTheme(scheme), [setTheme]);
  const themeVariables = useMemo(() => vars({ "color-primary": colors.primary, "color-background": colors.background, "color-surface": colors.surface, "color-foreground": colors.foreground, "color-muted": colors.muted, "color-border": colors.border, "color-success": colors.success, "color-warning": colors.warning, "color-error": colors.error }), [colors]);
  const value = useMemo(() => ({ theme, colors, setTheme, colorScheme, setColorScheme }), [theme, colors, setTheme, colorScheme, setColorScheme]);

  return <ThemeContext.Provider value={value}><View style={[{ flex: 1 }, themeVariables]}>{children}</View></ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useThemeContext must be used within ThemeProvider");
  return context;
}

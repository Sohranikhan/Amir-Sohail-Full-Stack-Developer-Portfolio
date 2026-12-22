import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type ThemeMode = "dark" | "light" | "system";
export type AccentName =
  | "blue"
  | "violet"
  | "purple"
  | "cyan"
  | "green"
  | "orange"
  | "rose"
  | "red";

export const ACCENTS: Record<AccentName, { accent: string; fg: string; accent2: string; swatch: string }> = {
  blue: { accent: "oklch(0.68 0.16 250)", fg: "oklch(0.99 0 0)", accent2: "oklch(0.78 0.13 200)", swatch: "#3b82f6" },
  violet: { accent: "oklch(0.66 0.19 290)", fg: "oklch(0.99 0 0)", accent2: "oklch(0.75 0.14 330)", swatch: "#8b5cf6" },
  purple: { accent: "oklch(0.62 0.21 305)", fg: "oklch(0.99 0 0)", accent2: "oklch(0.74 0.15 340)", swatch: "#a855f7" },
  cyan: { accent: "oklch(0.79 0.14 206)", fg: "oklch(0.16 0.012 265)", accent2: "oklch(0.77 0.16 70)", swatch: "#22d3ee" },
  green: { accent: "oklch(0.74 0.17 150)", fg: "oklch(0.16 0.012 265)", accent2: "oklch(0.8 0.15 110)", swatch: "#22c55e" },
  orange: { accent: "oklch(0.75 0.17 60)", fg: "oklch(0.16 0.012 265)", accent2: "oklch(0.72 0.18 30)", swatch: "#f97316" },
  rose: { accent: "oklch(0.68 0.19 12)", fg: "oklch(0.99 0 0)", accent2: "oklch(0.74 0.16 330)", swatch: "#f43f5e" },
  red: { accent: "oklch(0.62 0.23 27)", fg: "oklch(0.99 0 0)", accent2: "oklch(0.74 0.17 55)", swatch: "#ef4444" },
};

const MODE_KEY = "portfolio-theme";
const ACCENT_KEY = "portfolio-accent";

type Ctx = {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  accent: AccentName;
  setAccent: (a: AccentName) => void;
  resolved: "dark" | "light";
};

const ThemeContext = createContext<Ctx | null>(null);

export const themeInitScript = `(function(){try{
var m=localStorage.getItem('${MODE_KEY}')||'dark';
var a=localStorage.getItem('${ACCENT_KEY}')||'cyan';
var A=${JSON.stringify(ACCENTS)};
var sys=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
var r=m==='system'?sys:m;
document.documentElement.classList.toggle('dark',r==='dark');
var c=A[a]||A.cyan;var s=document.documentElement.style;
s.setProperty('--accent',c.accent);s.setProperty('--accent-foreground',c.fg);s.setProperty('--accent-2',c.accent2);
}catch(e){}})();`;

function applyAccent(a: AccentName) {
  const c = ACCENTS[a] ?? ACCENTS.cyan;
  const s = document.documentElement.style;
  s.setProperty("--accent", c.accent);
  s.setProperty("--accent-foreground", c.fg);
  s.setProperty("--accent-2", c.accent2);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [accent, setAccentState] = useState<AccentName>("cyan");
  const [resolved, setResolved] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const m = (localStorage.getItem(MODE_KEY) as ThemeMode) || "dark";
    const a = (localStorage.getItem(ACCENT_KEY) as AccentName) || "cyan";
    setModeState(m);
    setAccentState(a);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const r = mode === "system" ? (mq.matches ? "dark" : "light") : mode;
      document.documentElement.classList.toggle("dark", r === "dark");
      setResolved(r);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [mode]);

  useEffect(() => {
    applyAccent(accent);
  }, [accent]);

  const setMode = (m: ThemeMode) => {
    localStorage.setItem(MODE_KEY, m);
    setModeState(m);
  };
  const setAccent = (a: AccentName) => {
    localStorage.setItem(ACCENT_KEY, a);
    setAccentState(a);
  };

  return (
    <ThemeContext.Provider value={{ mode, setMode, accent, setAccent, resolved }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

import { createContext } from "react";

export type Theme = "dark" | "light" | "main";

export const isTheme = (value: unknown): value is Theme =>
  value === "dark" || value === "light" || value === "main";

export interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const ThemeProviderContext = createContext<
  ThemeProviderState | undefined
>(undefined);

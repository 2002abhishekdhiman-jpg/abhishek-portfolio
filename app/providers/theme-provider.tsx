"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

type ThemeProviderProps = {
  children: ReactNode;
};

/**
 * Theme setup:
 * - Dark is the default.
 * - The system theme is available and can be selected.
 * - The choice is saved in localStorage.
 * - next-themes applies the class before paint, so there is no flash.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
      storageKey="abhishek-theme"
    >
      {children}
    </NextThemesProvider>
  );
}

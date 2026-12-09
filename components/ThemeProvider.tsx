"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  React.useEffect(() => {
    try {
      if (localStorage.getItem("theme") === "light" && !localStorage.getItem("football-pulse-theme")) {
        localStorage.removeItem("theme");
      }
    } catch {}
  }, []);

  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

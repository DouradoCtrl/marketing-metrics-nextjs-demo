"use client";

import { SessionProvider } from "next-auth/react";
import { Session } from "next-auth";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import * as React from "react";

interface ProvidersProps {
  children: React.ReactNode;
  session: Session | null;
  attribute?: React.ComponentProps<typeof NextThemesProvider>["attribute"];
  defaultTheme?: string;
  enableSystem?: boolean;
  enableColorScheme?: boolean;
  disableTransitionOnChange?: boolean;
  forcedTheme?: string;
  storageKey?: string;
}

export function Providers({
  children,
  session,
  attribute = "class",
  defaultTheme = "system",
  enableSystem = true,
  enableColorScheme = true,
  disableTransitionOnChange = false,
  forcedTheme,
  storageKey = "theme",
}: ProvidersProps) {
  return (
    <NextThemesProvider
      attribute={attribute}
      defaultTheme={defaultTheme}
      enableSystem={enableSystem}
      enableColorScheme={enableColorScheme}
      disableTransitionOnChange={disableTransitionOnChange}
      forcedTheme={forcedTheme}
      storageKey={storageKey}
    >
      <SessionProvider session={session}>{children}</SessionProvider>
    </NextThemesProvider>
  );
}

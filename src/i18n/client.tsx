"use client";

import { createContext, useContext, useMemo } from "react";
import type { Locale } from "./config";
import type { Dict } from "./dict/fr";
import { fmt, makeFormat } from "./format";

const Ctx = createContext<{ locale: Locale; d: Dict; usd?: number } | null>(null);

export function I18nProvider({ locale, d, usd, children }: { locale: Locale; d: Dict; usd?: number; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, d, usd }), [locale, d, usd]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n hors de I18nProvider");
  return useMemo(() => ({ ...v, fmt, ...makeFormat(v.locale, v.d, v.usd) }), [v]);
}

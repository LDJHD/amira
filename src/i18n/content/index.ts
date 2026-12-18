import type { Locale } from "../config";
import type { Content } from "./types";
import ar from "./ar";
import en from "./en";
import de from "./de";
import it from "./it";
import es from "./es";
import pt from "./pt";
import ptBR from "./pt-BR";
import ru from "./ru";
import hi from "./hi";
import zh from "./zh";

const CONTENT: Partial<Record<Locale, Content>> = { ar, en, de, it, es, pt, "pt-BR": ptBR, ru, hi, zh };

/** Contenu traduit (undefined pour le français, langue de la base). */
export const contentFor = (l: Locale) => CONTENT[l];

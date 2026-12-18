import type { Locale } from "./config";
import type { Dict } from "./dict/fr";
import fr from "./dict/fr";
import ar from "./dict/ar";
import en from "./dict/en";
import de from "./dict/de";
import it from "./dict/it";
import es from "./dict/es";
import pt from "./dict/pt";
import ptBR from "./dict/pt-BR";
import ru from "./dict/ru";
import hi from "./dict/hi";
import zh from "./dict/zh";

export const DICTS: Record<Locale, Dict> = { fr, ar, en, de, it, es, pt, "pt-BR": ptBR, ru, hi, zh };

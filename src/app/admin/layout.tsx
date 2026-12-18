import { I18nProvider } from "@/i18n/client";
import fr from "@/i18n/dict/fr";

// L'espace d'administration reste en français, de gauche à droite, quelle que soit la langue du site.
export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return (
    <div lang="fr" dir="ltr" className="flex min-h-full flex-1 flex-col font-sans">
      <I18nProvider locale="fr" d={fr}>{children}</I18nProvider>
    </div>
  );
}

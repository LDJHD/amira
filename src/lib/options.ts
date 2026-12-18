// « Mesures » d'un produit au format texte, pour l'admin :
//   une mesure par ligne, « libellé = poids en grammes », par ex.
//   45 cm = 4,5
//   Taille 54 = 3,2

export type OptionInput = { label: string; weight: number };

export function parseOptionsText(text: string): { options: OptionInput[]; errors: string[] } {
  const options: OptionInput[] = [];
  const errors: string[] = [];
  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(.+?)\s*[=:]\s*([0-9]+(?:[.,][0-9]+)?)\s*g?$/i);
    if (!m) { errors.push(`Ligne ${i + 1} : « ${line} » — format attendu « 45 cm = 4,5 »`); continue; }
    const label = m[1].trim().slice(0, 60);
    const weight = Number(m[2].replace(",", "."));
    if (!(weight > 0)) { errors.push(`Ligne ${i + 1} : poids invalide`); continue; }
    if (options.some((o) => o.label === label)) { errors.push(`Ligne ${i + 1} : « ${label} » en double`); continue; }
    options.push({ label, weight });
  }
  return { options: options.slice(0, 20), errors };
}

export function optionsToText(options: OptionInput[]) {
  return options.map((o) => `${o.label} = ${String(o.weight).replace(".", ",")}`).join("\n");
}

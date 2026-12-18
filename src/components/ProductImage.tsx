import JewelArt from "./JewelArt";

type P = { art: string; sku?: string; id: number | string; name: string; image_url: string | null; weight_g?: number; karat?: number; className?: string; tone?: "cream" | "dark" };

export function artLabel(art: string, weight_g?: number, karat?: number) {
  if (art === "bar" && weight_g) return `${String(weight_g).replace(".", ",")} g`;
  if (art === "coin" && weight_g) return `${karat ?? 21}K · ${weight_g} g`;
  return undefined;
}

export default function ProductImage({ art, id, name, image_url, weight_g, karat, className, tone }: P) {
  if (image_url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={image_url} alt={name} className={`h-full w-full object-cover ${className ?? ""}`} loading="lazy" />;
  }
  return <JewelArt art={art} uid={`p${id}`} label={artLabel(art, weight_g, karat)} className={`h-full w-full ${className ?? ""}`} tone={tone} />;
}

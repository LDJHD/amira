// Données de démarrage — à ajuster depuis l'admin (/admin).
// Prix d'un bijou = poids × (cours du carat + façon/gramme).
// Les cours ci-dessous sont des valeurs de départ : mettez-les à jour chaque jour dans /admin/cours.
//
// « Mesures » (options) : pour une chaîne, un jonc ou une bague, le poids — donc le prix —
// dépend de la longueur ou de la taille. Chaque mesure a son propre poids ; le poids
// « weight » du produit est celui de la mesure proposée par défaut.
//
// Photos : /public/images — voir src/lib/photo-credits.ts (licences libres).
// Les articles sans photo utilisent l'illustration dorée (champ « art »).

export const goldRates = [
  { karat: 24, sell: 6400, buy: 6330 },
  { karat: 21, sell: 5600, buy: 5540 },
  { karat: 18, sell: 4800, buy: 4750 },
];

export const categories = [
  { slug: "colliers-dame", name: "Colliers dame", name_ar: "عقود حريمي", tagline: "Plastrons, kerdans, médailles et mailles pleines", art: "necklace-bib", image: "/images/categories/colliers-dame.jpg" },
  { slug: "colliers-jeune-fille", name: "Colliers jeune fille", name_ar: "سلاسل بناتي", tagline: "Chaînes fines, initiales, cœurs et pendentifs", art: "pendant-heart", image: "/images/categories/colliers-jeune-fille.jpg" },
  { slug: "bracelets-joncs", name: "Bracelets & joncs", name_ar: "غوايش وأساور", tagline: "Les fameuses ghawayesh, seules ou en accumulation", art: "bangle", image: "/images/categories/bracelets-joncs.jpg" },
  { slug: "bagues-alliances", name: "Bagues & alliances", name_ar: "خواتم ودبل", tagline: "Alliances, solitaires et chevalières", art: "ring", image: "/images/categories/bagues-alliances.jpg" },
  { slug: "boucles-oreilles", name: "Boucles d'oreilles", name_ar: "حلقان", tagline: "Créoles, pendants et puces", art: "earrings", image: null },
  { slug: "parures-shabka", name: "Parures & Shabka", name_ar: "أطقم وشبكة", tagline: "Ensembles de mariage et de fiançailles", art: "set", image: "/images/categories/parures-shabka.jpg" },
  { slug: "lingots-pieces", name: "Lingots & pièces", name_ar: "سبائك وجنيهات", tagline: "Investir dans l'or 24 et 21 carats", art: "bar", image: "/images/categories/lingots-pieces.jpg" },
];

export type SeedOption = { label: string; weight: number };

export type SeedProduct = {
  sku: string;
  name: string;
  name_ar: string;
  cat: string;
  karat: 24 | 21 | 18;
  weight: number;
  making: number;
  art: string;
  image?: string;
  /** courte vidéo de la pièce (public/videos, H.264) */
  video?: string;
  options?: SeedOption[];
  size?: string;
  desc: string;
  featured?: boolean;
  isNew?: boolean;
  stock?: number;
};

const img = (f: string) => `/images/produits/${f}.jpg`;
const vid = (f: string) => `/videos/${f}.mp4`;

/** Longueurs de chaîne : le poids suit la longueur (référence = 45 cm). */
function lengths(weight45: number, list = [40, 45, 50, 55]): SeedOption[] {
  return list.map((cm) => ({ label: `${cm} cm`, weight: Math.round((weight45 * cm) / 45 * 10) / 10 }));
}
/** Tours de doigt : ~2 % de métal en plus par taille. */
function ringSizes(weight54: number, list = [50, 52, 54, 56, 58, 60]): SeedOption[] {
  return list.map((t) => ({ label: `Taille ${t}`, weight: Math.round(weight54 * (1 + (t - 54) * 0.02) * 100) / 100 }));
}
/** Diamètres de jonc (référence = 6 cm). */
function bangleSizes(weight6: number, list = [5.6, 5.8, 6, 6.2, 6.5]): SeedOption[] {
  return list.map((d) => ({ label: `Ø ${String(d).replace(".", ",")} cm`, weight: Math.round((weight6 * d) / 6 * 10) / 10 }));
}

export const products: SeedProduct[] = [
  // ——— Colliers dame
  { sku: "COL-D01", name: "Plastron Cléopâtre", name_ar: "عقد كليوباترا", cat: "colliers-dame", karat: 21, weight: 48, making: 190, art: "necklace-bib", image: img("col-d01"), size: "Ajustable", desc: "Plastron d'apparat ciselé, volutes florales et pampilles en gouttes. La pièce maîtresse des grandes occasions.", featured: true, stock: 2 },
  { sku: "COL-D02", name: "Kerdan Phénix à franges", name_ar: "كردان العنقاء", cat: "colliers-dame", karat: 21, weight: 55, making: 195, art: "necklace-bib", image: img("col-d02"), size: "Ajustable", desc: "Kerdan traditionnel : phénix et fleur en relief, cascade de franges mobiles. Façonné et poli à la main.", featured: true, isNew: true, stock: 1 },
  { sku: "COL-D03", name: "Médaillon pièce filigrané", name_ar: "سلسلة ميدالية مخرمة", cat: "colliers-dame", karat: 21, weight: 14, making: 220, art: "pendant-coin", image: img("col-d03"), options: lengths(14, [45, 50, 55, 60]), size: "Médaillon 4 cm", desc: "Pièce d'or sertie au cœur d'un large médaillon filigrané, sur double chaîne. D'inspiration antique.", stock: 3 },
  { sku: "COL-D09", name: "Médaille Ayat al-Kursi", name_ar: "سلسلة آية الكرسي", cat: "colliers-dame", karat: 21, weight: 9, making: 230, art: "pendant-coin", options: lengths(9, [45, 50, 55, 60]), size: "Médaille 2,8 cm", desc: "Grande médaille au bord perlé, sur chaîne gourmette. Le verset du Trône gravé en calligraphie.", featured: true, stock: 5 },
  { sku: "COL-D04", name: "Collier médaillon impérial", name_ar: "عقد ميدالية ملكي", cat: "colliers-dame", karat: 21, weight: 26, making: 210, art: "pendant-coin", image: img("col-d04"), size: "Tour de cou rigide · médaillon 5 cm", desc: "Tour de cou rigide serti de pièces et d'un grand médaillon ajouré, d'inspiration byzantine. Un bijou statement.", stock: 2 },
  { sku: "COL-D05", name: "Chaîne maille marine pleine", name_ar: "سلسلة مارين مصمتة", cat: "colliers-dame", karat: 21, weight: 18, making: 160, art: "chain-heavy", image: img("col-d05"), options: lengths(18, [45, 50, 55, 60]), desc: "Maille marine pleine au poids généreux, fermoir mousqueton renforcé. Se porte seule ou avec une médaille.", stock: 4 },
  { sku: "COL-D06", name: "Sautoir double rang perles d'or", name_ar: "عقد كور دبل", cat: "colliers-dame", karat: 21, weight: 32, making: 200, art: "bracelet-beads", image: img("col-d06"), size: "2 rangs · 80 cm", desc: "Perles d'or ciselées montées en double rang. À porter long ou doublé en ras-de-cou.", stock: 2 },
  { sku: "COL-D07", name: "Collier goutte de jade", name_ar: "سلسلة نقطة يشم", cat: "colliers-dame", karat: 21, weight: 7.5, making: 240, art: "pendant-coin", image: img("col-d07"), options: lengths(7.5, [42, 45, 50]), desc: "Chaîne fine rythmée de pampilles et goutte de jade vert, pour une élégance discrète.", isNew: true, stock: 3 },
  { sku: "COL-D08", name: "Collier de gneihs", name_ar: "عقد جنيهات", cat: "colliers-dame", karat: 21, weight: 40, making: 120, art: "coin", size: "5 pièces · 50 cm", desc: "Cinq gneihs d'or montés sur chaîne : la parure d'épargne par excellence, revendable au poids.", stock: 2 },

  // ——— Colliers jeune fille
  { sku: "COL-J01", name: "Chaîne forçat fine", name_ar: "سلسلة فورسيه رفيعة", cat: "colliers-jeune-fille", karat: 18, weight: 2.6, making: 260, art: "chain", image: img("col-j01"), options: lengths(2.6), desc: "La chaîne du quotidien : maille forçat légère, idéale seule ou pour porter un pendentif.", stock: 15 },
  { sku: "COL-J02", name: "Collier cercle d'éternité", name_ar: "سلسلة دائرة", cat: "colliers-jeune-fille", karat: 18, weight: 2.8, making: 300, art: "pendant-coin", image: img("col-j02"), options: lengths(2.8, [40, 42, 45]), desc: "Un anneau d'or suspendu à une chaîne fine. Minimaliste, il ne se quitte plus.", featured: true, isNew: true, stock: 10 },
  { sku: "COL-J03", name: "Collier colombe", name_ar: "سلسلة حمامة", cat: "colliers-jeune-fille", karat: 18, weight: 2.5, making: 310, art: "pendant-butterfly", image: img("col-j03"), options: lengths(2.5, [40, 42, 45]), desc: "Petite colombe asymétrique sur chaîne forçat, symbole de paix et de liberté.", stock: 8 },
  { sku: "COL-J04", name: "Collier trois rangs pastilles", name_ar: "سلسلة ٣ طبقات", cat: "colliers-jeune-fille", karat: 18, weight: 4.8, making: 300, art: "chain", image: img("col-j04"), size: "40 / 45 / 50 cm", desc: "Trois chaînes superposées : pastille, barrette et maille fine. L'effet « layering » sans effort.", featured: true, stock: 6 },
  { sku: "COL-J05", name: "Collier double rang turquoise", name_ar: "سلسلة فيروز دبل", cat: "colliers-jeune-fille", karat: 18, weight: 4.2, making: 290, art: "bracelet-beads", image: img("col-j05"), size: "42 et 48 cm", desc: "Double rang de pampilles dorées et perles turquoise, la pierre porte-bonheur.", isNew: true, stock: 6 },
  { sku: "COL-J06", name: "Collier cœur saphir", name_ar: "سلسلة قلب أزرق", cat: "colliers-jeune-fille", karat: 18, weight: 3.2, making: 320, art: "pendant-heart", options: lengths(3.2, [40, 42, 45]), desc: "Cœur bombé serti d'une pierre bleue facettée. Le cadeau qui ne se trompe jamais.", featured: true, stock: 9 },
  { sku: "COL-J07", name: "Collier barrette & médaille", name_ar: "سلسلة بار وميدالية", cat: "colliers-jeune-fille", karat: 18, weight: 3.6, making: 300, art: "chain", image: img("col-j07"), size: "42 et 48 cm", desc: "Deux rangs : barrette gravable et petite médaille. Gravure d'un prénom ou d'une date offerte.", stock: 7 },
  { sku: "COL-J08", name: "Collier prénom en arabe", name_ar: "سلسلة اسم", cat: "colliers-jeune-fille", karat: 18, weight: 4, making: 350, art: "name", options: lengths(4, [40, 42, 45]), desc: "Votre prénom calligraphié en arabe, découpé et poli à la main. Délai de fabrication : 3 à 5 jours.", featured: true, stock: 99 },
  { sku: "COL-J09", name: "Collier initiale", name_ar: "سلسلة حرف", cat: "colliers-jeune-fille", karat: 18, weight: 2.4, making: 330, art: "name", options: lengths(2.4, [40, 42, 45]), desc: "Lettre de votre choix (latine ou arabe) sur chaîne fine. Précisez l'initiale en commentaire de commande.", isNew: true, stock: 99 },
  { sku: "COL-J10", name: "Collier Khamsa œil bleu", name_ar: "سلسلة كف وعين", cat: "colliers-jeune-fille", karat: 21, weight: 4.5, making: 240, art: "pendant-hand", options: lengths(4.5, [42, 45, 50]), desc: "Main de Fatma ajourée avec œil bleu émaillé, symbole de protection.", stock: 6 },
  { sku: "COL-J11", name: "Collier papillon", name_ar: "سلسلة فراشة", cat: "colliers-jeune-fille", karat: 18, weight: 3, making: 320, art: "pendant-butterfly", options: lengths(3, [40, 42, 45]), desc: "Papillon délicat serti de zircons, monté sur une chaîne fine.", stock: 7 },

  // ——— Bracelets & joncs
  { sku: "BRA-001", name: "Jonc égyptien ciselé", name_ar: "غويشة محفورة", cat: "bracelets-joncs", karat: 21, weight: 12, making: 140, art: "bangle", image: img("bra-001"), options: bangleSizes(12), desc: "La ghawesha traditionnelle, ciselée en pointe de diamant. Se porte seule ou en accumulation.", featured: true, stock: 10 },
  { sku: "BRA-002", name: "Lot de 4 joncs fins", name_ar: "طقم ٤ غوايش رفيعة", cat: "bracelets-joncs", karat: 21, weight: 22, making: 135, art: "bangle-set", image: img("bra-002"), options: bangleSizes(22), desc: "Quatre joncs fins ciselés à porter ensemble : le cliquetis qui fait la signature des mariées égyptiennes.", featured: true, stock: 6 },
  { sku: "BRA-003", name: "Paire de joncs pointe de diamant", name_ar: "جوز غوايش", cat: "bracelets-joncs", karat: 21, weight: 24, making: 140, art: "bangle-set", image: img("bra-003"), options: bangleSizes(24), desc: "Deux joncs pleins au ciselage pointe de diamant, au poids rassurant.", stock: 5 },
  { sku: "BRA-004", name: "Manchette ciselée large", name_ar: "اسورة عريضة محفورة", cat: "bracelets-joncs", karat: 21, weight: 30, making: 200, art: "cuff", image: img("bra-004"), size: "Ajustable", desc: "Manchette large gravée en relief de motifs floraux. Une pièce forte, travaillée à la main.", isNew: true, stock: 2 },
  { sku: "BRA-005", name: "Semainier 7 joncs", name_ar: "سبعة غوايش", cat: "bracelets-joncs", karat: 21, weight: 63, making: 130, art: "bangle-set", image: img("bra-005"), options: bangleSizes(63), desc: "Sept joncs ajourés et torsadés, un pour chaque jour. La shabka des grandes familles.", featured: true, stock: 2 },
  { sku: "BRA-006", name: "Jonc ouvert têtes ciselées", name_ar: "غويشة مفتوحة", cat: "bracelets-joncs", karat: 21, weight: 14, making: 170, art: "cuff", image: img("bra-006"), size: "Ajustable", desc: "Jonc ouvert martelé, extrémités ciselées. Moderne et facile à enfiler.", stock: 4 },
  { sku: "BRA-007", name: "Jonc fin jeune fille", name_ar: "غويشة بناتي رفيعة", cat: "bracelets-joncs", karat: 18, weight: 3.5, making: 280, art: "bangle", image: img("bra-007"), options: bangleSizes(3.5, [5.4, 5.6, 5.8, 6]), desc: "Fil d'or rond et poli, à empiler. Le premier jonc idéal.", stock: 12 },
  { sku: "BRA-008", name: "Bracelet jonc flèche", name_ar: "اسورة سهم", cat: "bracelets-joncs", karat: 18, weight: 3.8, making: 300, art: "bracelet", image: img("bra-008"), size: "Ajustable", desc: "Jonc ouvert en forme de flèche, ajustable au poignet.", isNew: true, stock: 8 },
  { sku: "BRA-009", name: "Jonc serti zircons", name_ar: "غويشة فصوص", cat: "bracelets-joncs", karat: 18, weight: 6, making: 320, art: "bangle", image: img("bra-009"), options: bangleSizes(6, [5.6, 5.8, 6]), desc: "Jonc fin serti d'une ligne de zircons, éclat garanti.", stock: 5 },
  { sku: "BRA-010", name: "Bracelet gourmette", name_ar: "انسيال جورميت", cat: "bracelets-joncs", karat: 21, weight: 9, making: 170, art: "bracelet", options: [{ label: "17 cm", weight: 8 }, { label: "19 cm", weight: 9 }, { label: "21 cm", weight: 10 }], desc: "Maille gourmette plate, fermoir sécurisé.", stock: 6 },
  { sku: "BRA-011", name: "Gourmette enfant gravable", name_ar: "انسيال أطفال", cat: "bracelets-joncs", karat: 18, weight: 3, making: 300, art: "bracelet", options: [{ label: "11 cm (bébé)", weight: 2.5 }, { label: "13 cm", weight: 3 }, { label: "15 cm", weight: 3.4 }], desc: "Plaque gravable au prénom de l'enfant (gravure offerte).", stock: 12 },

  // ——— Bagues & alliances
  { sku: "BAG-001", name: "Duo de fiançailles or rose", name_ar: "دبلة وخاتم روز", cat: "bagues-alliances", karat: 18, weight: 7, making: 330, art: "ring-pair", image: img("bag-001"), options: ringSizes(7), desc: "Solitaire fleur serti de zircons et alliance assortie en or rose 18 carats.", featured: true, stock: 6 },
  { sku: "BAG-002", name: "Alliance martelée large", name_ar: "دبلة عريضة مطفية", cat: "bagues-alliances", karat: 18, weight: 6, making: 280, art: "ring", image: img("bag-002"), options: ringSizes(6), desc: "Large anneau au fini martelé, gravure intérieure des prénoms offerte.", stock: 10 },
  { sku: "BAG-003", name: "Solitaire rubis", name_ar: "خاتم سوليتير أحمر", cat: "bagues-alliances", karat: 18, weight: 2.8, making: 380, art: "ring-stone", image: img("bag-003"), options: ringSizes(2.8, [50, 52, 54, 56, 58]), desc: "Pierre rouge taille ronde en serti clos sur anneau fin.", isNew: true, stock: 7 },
  { sku: "BAG-004", name: "Chevalière lapis-lazuli", name_ar: "خاتم شيفاليه لازورد", cat: "bagues-alliances", karat: 21, weight: 12, making: 200, art: "ring-signet", image: img("bag-004"), options: ringSizes(12, [56, 58, 60, 62, 64]), desc: "Plateau de lapis-lazuli, flancs gravés d'arabesques. La chevalière de caractère.", stock: 3 },
  { sku: "BAG-005", name: "Bague arc-en-ciel", name_ar: "خاتم ألوان", cat: "bagues-alliances", karat: 18, weight: 4.5, making: 360, art: "ring-stone", image: img("bag-005"), options: ringSizes(4.5, [50, 52, 54, 56, 58]), desc: "Chevron serti de pierres multicolores et motif ajouré. Joyeuse et précieuse.", stock: 4 },
  { sku: "BAG-006", name: "Alliance semi-pavée", name_ar: "دبلة فصوص", cat: "bagues-alliances", karat: 18, weight: 3.6, making: 340, art: "ring", image: img("bag-006"), options: ringSizes(3.6), desc: "Anneau demi-jonc serti de cinq petites pierres blanches.", stock: 8 },
  { sku: "BAG-007", name: "Solitaire couronne en écrin", name_ar: "خاتم سوليتير بعلبة", cat: "bagues-alliances", karat: 18, weight: 3.4, making: 390, art: "ring-stone", image: img("bag-007"), options: ringSizes(3.4, [50, 52, 54, 56, 58]), desc: "Pierre centrale entourée d'un halo de zircons, livrée dans son écrin.", featured: true, stock: 5 },
  { sku: "BAG-008", name: "Bague torsadée", name_ar: "خاتم مبروم", cat: "bagues-alliances", karat: 21, weight: 4.5, making: 200, art: "ring", options: ringSizes(4.5), desc: "Double fil torsadé, élégance discrète.", stock: 9 },
  { sku: "BAG-009", name: "Bague Néfertiti", name_ar: "خاتم نفرتيتي", cat: "bagues-alliances", karat: 21, weight: 6, making: 220, art: "ring-signet", options: ringSizes(6, [52, 54, 56, 58]), desc: "Profil de la reine Néfertiti en relief sur plateau ciselé.", stock: 3 },

  // ——— Boucles d'oreilles
  { sku: "BO-001", name: "Créoles fines", name_ar: "حلق دوائر رفيع", cat: "boucles-oreilles", karat: 18, weight: 2.4, making: 320, art: "earrings-hoop", options: [{ label: "Ø 1,5 cm", weight: 1.9 }, { label: "Ø 2 cm", weight: 2.4 }, { label: "Ø 3 cm", weight: 3.3 }], desc: "Créoles fines, fermoir à charnière.", stock: 14 },
  { sku: "BO-002", name: "Créoles larges", name_ar: "حلق دوائر عريض", cat: "boucles-oreilles", karat: 21, weight: 6, making: 200, art: "earrings-hoop", size: "Ø 3 cm", desc: "Créoles bombées, effet volume tout en restant légères.", featured: true, stock: 6 },
  { sku: "BO-003", name: "Pendants gouttes", name_ar: "حلق نقطة", cat: "boucles-oreilles", karat: 21, weight: 5, making: 230, art: "earrings-drop", size: "4 cm", desc: "Gouttes martelées qui bougent avec grâce.", stock: 5 },
  { sku: "BO-004", name: "Pendants à pièces", name_ar: "حلق جنيهات", cat: "boucles-oreilles", karat: 21, weight: 9, making: 210, art: "earrings-drop", size: "6 cm", desc: "Grands pendants ornés de petites pièces mobiles, l'esprit des bijoux de fête égyptiens.", isNew: true, stock: 4 },
  { sku: "BO-005", name: "Puces enfant", name_ar: "حلق أطفال", cat: "boucles-oreilles", karat: 18, weight: 1.2, making: 350, art: "earrings-stud", size: "4 mm", desc: "Puces avec fermoir à vis sécurisé pour les petites oreilles.", stock: 20 },

  // ——— Parures & Shabka
  { sku: "PAR-001", name: "Parure de mariée « Amira »", name_ar: "طقم عروسة أميرة", cat: "parures-shabka", karat: 21, weight: 65, making: 170, art: "set", image: img("par-001"), size: "Collier, boucles, bracelet et bague", desc: "Notre parure signature : collier plastron, pendants, bracelet et bague assortis. Présentée dans son coffret.", featured: true, stock: 2 },
  { sku: "PAR-002", name: "Shabka de fiançailles", name_ar: "شبكة خطوبة", cat: "parures-shabka", karat: 21, weight: 40, making: 175, art: "set", image: img("par-002"), options: [{ label: "Shabka 30 g", weight: 30 }, { label: "Shabka 40 g", weight: 40 }, { label: "Shabka 60 g", weight: 60 }, { label: "Shabka 80 g", weight: 80 }], size: "Collier, boucles et bague", desc: "La shabka complète, composée selon votre budget en grammes. Choix des modèles en boutique ou par WhatsApp.", featured: true, stock: 3 },
  { sku: "PAR-003", name: "Demi-parure Khamsa", name_ar: "نص طقم كف", cat: "parures-shabka", karat: 18, weight: 8, making: 300, art: "set-small", size: "Collier et boucles", desc: "Collier et boucles Main de Fatma assortis.", stock: 4 },

  // ——— Lingots & pièces (façon dégressive : plus le lingot est lourd, plus la façon au gramme est basse)
  { sku: "INV-001", name: "Lingot 1 g", name_ar: "سبيكة ١ جرام", cat: "lingots-pieces", karat: 24, weight: 1, making: 120, art: "bar", image: img("inv-1g"), size: "Or fin 999,9", desc: "Lingot scellé dans sa carte certificat. Le cadeau d'or le plus accessible.", stock: 50 },
  { sku: "INV-002", name: "Lingot 2,5 g", name_ar: "سبيكة ٢.٥ جرام", cat: "lingots-pieces", karat: 24, weight: 2.5, making: 90, art: "bar", image: img("inv-2-5g"), size: "Or fin 999,9", desc: "Lingot scellé sous blister avec certificat. Rachat garanti au cours du jour.", stock: 30 },
  { sku: "INV-003", name: "Lingot 5 g", name_ar: "سبيكة ٥ جرام", cat: "lingots-pieces", karat: 24, weight: 5, making: 75, art: "bar", image: img("inv-5g"), size: "Or fin 999,9", desc: "Lingot scellé sous blister avec certificat. Rachat garanti au cours du jour.", featured: true, stock: 25 },
  { sku: "INV-004", name: "Lingot 10 g", name_ar: "سبيكة ١٠ جرام", cat: "lingots-pieces", karat: 24, weight: 10, making: 60, art: "bar", image: img("inv-10g"), size: "Or fin 999,9", desc: "Le format le plus demandé pour épargner. Certificat inclus.", featured: true, stock: 20 },
  { sku: "INV-005", name: "Lingot 20 g", name_ar: "سبيكة ٢٠ جرام", cat: "lingots-pieces", karat: 24, weight: 20, making: 50, art: "bar", image: img("inv-20g"), size: "Or fin 999,9", desc: "Pour épargner plus vite, avec une façon au gramme réduite.", stock: 12 },
  { sku: "INV-006", name: "Lingot 1 once (31,1 g)", name_ar: "سبيكة أونصة", cat: "lingots-pieces", karat: 24, weight: 31.1, making: 45, art: "bar", image: img("inv-1oz"), size: "Or fin 999,9", desc: "Le standard international de l'investissement. Façon la plus basse au gramme.", stock: 8 },
  { sku: "INV-007", name: "Gneih d'or (8 g)", name_ar: "جنيه ذهب", cat: "lingots-pieces", karat: 21, weight: 8, making: 60, art: "coin", size: "21 carats · 8 g", desc: "La pièce d'or égyptienne traditionnelle, idéale pour offrir ou épargner.", featured: true, stock: 40 },
  { sku: "INV-008", name: "Demi-gneih (4 g)", name_ar: "نص جنيه ذهب", cat: "lingots-pieces", karat: 21, weight: 4, making: 75, art: "coin", size: "21 carats · 4 g", desc: "Demi-pièce d'or, cadeau de naissance ou de réussite.", stock: 40 },
  { sku: "INV-009", name: "Quart de gneih (2 g)", name_ar: "ربع جنيه ذهب", cat: "lingots-pieces", karat: 21, weight: 2, making: 90, art: "coin", size: "21 carats · 2 g", desc: "Le premier pas pour commencer à épargner en or.", stock: 40 },

  // ——— Nouveautés vues dans les vidéos de la boutique (photos et vidéos d'Amira)
  { sku: "COL-D10", name: "Sautoir soleil à franges", name_ar: "عقد شمس بشراشيب", cat: "colliers-dame", karat: 21, weight: 42, making: 190, art: "necklace-bib", image: img("col-d10"), video: vid("col-d10"), size: "Médaillon 9 cm · chaîne 70 cm", desc: "Grand médaillon soleil ciselé prolongé d'une cascade de franges, sur une longue chaîne gourmette. La pièce que l'on remarque de loin.", featured: true, isNew: true, stock: 2 },
  { sku: "COL-D11", name: "Sautoir pièces et pierres de couleur", name_ar: "عقد جنيهات بفصوص ملونة", cat: "colliers-dame", karat: 21, weight: 36, making: 200, art: "pendant-coin", image: img("col-d11"), size: "2 rangs · 75 cm", desc: "Médaillons ciselés ornés de pierres turquoise, rouges et vertes, montés en long sautoir. Esprit bédouin, finition brillante.", isNew: true, stock: 2 },
  { sku: "COL-J12", name: "Collier à breloques", name_ar: "سلسلة دلايات", cat: "colliers-jeune-fille", karat: 18, weight: 4.5, making: 330, art: "chain", image: img("col-j12"), video: vid("col-j12"), options: lengths(4.5, [42, 45, 50]), desc: "Chaîne fine rythmée de petites breloques : cadenas, clé, étoile, cœur… Le collier tendance des jeunes filles, seul ou superposé.", featured: true, isNew: true, stock: 10 },
  { sku: "BRA-012", name: "Bracelet chaînes multi-rangs", name_ar: "انسيال سلاسل متعدد", cat: "bracelets-joncs", karat: 18, weight: 3.6, making: 320, art: "bracelet", image: img("bra-012"), video: vid("bra-012"), options: [{ label: "16 cm", weight: 3.3 }, { label: "17 cm", weight: 3.6 }, { label: "18 cm", weight: 3.9 }], desc: "Quatre chaînes fines superposées sur un même fermoir : l'effet accumulation en un seul bracelet, léger et lumineux.", isNew: true, stock: 8 },
  { sku: "BRA-013", name: "Lot de 4 ghawayesh ciselées", name_ar: "طقم ٤ غوايش محفورة", cat: "bracelets-joncs", karat: 21, weight: 44, making: 145, art: "bangle-set", image: img("bra-013"), video: vid("bra-013"), options: bangleSizes(44), desc: "Quatre joncs larges ciselés en diagonale, la signature des mariées égyptiennes. À porter ensemble ou avec des joncs fins.", featured: true, stock: 4 },
  { sku: "BRA-014", name: "Bracelet lion", name_ar: "اسورة أسد", cat: "bracelets-joncs", karat: 21, weight: 38, making: 240, art: "cuff", image: img("bra-014"), video: vid("bra-014"), size: "Ajustable · pièce sculptée", desc: "Lion sculpté en ronde-bosse enroulé sur le poignet, finition mate et brillante. Une pièce de caractère, en exemplaire unique.", featured: true, isNew: true, stock: 1 },
  { sku: "BRA-015", name: "Bracelet fin à breloques", name_ar: "انسيال رفيع بدلايات", cat: "bracelets-joncs", karat: 18, weight: 3.2, making: 330, art: "bracelet", image: img("bra-015"), video: vid("bra-015"), options: [{ label: "16 cm", weight: 2.9 }, { label: "17 cm", weight: 3.2 }, { label: "18 cm", weight: 3.5 }], desc: "Chaîne fine ornée de breloques (cœur, infini, étoile, perles d'or). À l'unité, ou à collectionner pour un poignet accumulé.", isNew: true, stock: 15 },
  { sku: "BRA-016", name: "Coffret 6 ghawayesh « Amira »", name_ar: "علبة ٦ غوايش أميرة", cat: "bracelets-joncs", karat: 21, weight: 60, making: 140, art: "bangle-set", image: img("bra-016"), video: vid("bra-016"), options: bangleSizes(60), desc: "Six joncs ciselés assortis, présentés dans le coffret rose signé Amira. Le cadeau de shabka par excellence.", featured: true, stock: 3 },
  { sku: "BRA-017", name: "Bracelet-bague kaff", name_ar: "كف ذهب", cat: "bracelets-joncs", karat: 21, weight: 9, making: 260, art: "bracelet", image: img("bra-017"), size: "Ajustable · bracelet, chaîne de main et bague", desc: "Bracelet relié à une bague par une chaîne de main à pampilles : le « kaff » des mariées et des soirées de henné.", isNew: true, stock: 4 },
  { sku: "BRA-018", name: "Bracelet à gneihs", name_ar: "اسورة جنيهات", cat: "bracelets-joncs", karat: 21, weight: 28, making: 160, art: "bracelet", image: img("bra-018"), options: [{ label: "17 cm", weight: 26 }, { label: "19 cm", weight: 28 }, { label: "21 cm", weight: 30 }], desc: "Pièces d'or ciselées reliées en bracelet souple. Un bijou d'épargne qui se porte tous les jours.", stock: 3 },
  { sku: "BAG-010", name: "Bague fine empilable", name_ar: "دبلة رفيعة", cat: "bagues-alliances", karat: 18, weight: 1.8, making: 360, art: "ring", image: img("bag-010"), video: vid("bag-010"), options: ringSizes(1.8, [50, 52, 54, 56, 58]), desc: "Anneau fin lisse, torsadé ou serti, vendu à l'unité pour composer votre accumulation sur plusieurs doigts.", isNew: true, stock: 20 },
  { sku: "BAG-011", name: "Bague cocktail émaillée", name_ar: "خاتم مينا ملون", cat: "bagues-alliances", karat: 18, weight: 7, making: 380, art: "ring-stone", image: img("bag-011"), video: vid("bag-011"), options: ringSizes(7, [52, 54, 56, 58]), desc: "Étoile de mer, main et œil, crocodile… Bagues cocktail émaillées aux couleurs vives sur or 18 carats. Modèle au choix en commentaire.", stock: 4 },
  { sku: "BAG-012", name: "Bague nœud ciselée", name_ar: "خاتم فيونكة", cat: "bagues-alliances", karat: 21, weight: 6.5, making: 240, art: "ring-signet", image: img("bag-012"), video: vid("bag-012"), options: ringSizes(6.5, [52, 54, 56, 58, 60]), desc: "Nœud ciselé en relief sur un anneau large. Existe aussi en fleur et en papillon : précisez le modèle en commentaire.", isNew: true, stock: 6 },
  { sku: "BAG-013", name: "Bague serpent", name_ar: "خاتم ثعبان", cat: "bagues-alliances", karat: 21, weight: 11, making: 260, art: "ring-signet", image: img("bag-013"), options: ringSizes(11, [52, 54, 56, 58, 60]), desc: "Serpent sculpté enroulé sur le doigt, écailles ciselées et pierres serties. Une bague statement.", stock: 2 },
  { sku: "BAG-014", name: "Alliance large ciselée", name_ar: "دبلة عريضة محفورة", cat: "bagues-alliances", karat: 21, weight: 7, making: 210, art: "ring", image: img("bag-014"), options: ringSizes(7), desc: "Alliance large à motifs ciselés ou sertis, vendue à l'unité. Gravure intérieure offerte.", stock: 10 },
  { sku: "PAR-004", name: "Parure de mariée du Golfe", name_ar: "طقم عروسة خليجي", cat: "parures-shabka", karat: 21, weight: 320, making: 150, art: "set", image: img("par-004"), video: vid("par-004"), options: [{ label: "250 g", weight: 250 }, { label: "320 g", weight: 320 }, { label: "400 g", weight: 400 }], size: "Coiffe, plastron maille, manchettes et bagues", desc: "Ensemble de mariée d'inspiration khaleeji : coiffe à pampilles, plastron en maille d'or et pièces, manchettes. Réalisé sur commande selon le poids choisi.", featured: true, stock: 1 },
  { sku: "INV-010", name: "Lingot coulé 50 g", name_ar: "سبيكة ٥٠ جرام", cat: "lingots-pieces", karat: 24, weight: 50, making: 40, art: "bar", image: img("inv-50g"), size: "Or fin 999,9 · certificat", desc: "Lingot coulé livré avec son certificat d'essai. Le format préféré pour épargner en volume.", stock: 6 },
  { sku: "INV-011", name: "Lingot 100 g", name_ar: "سبيكة ١٠٠ جرام", cat: "lingots-pieces", karat: 24, weight: 100, making: 35, art: "bar", image: img("inv-100g"), size: "Or fin 999,9 · blister numéroté", desc: "Lingot scellé sous blister numéroté, avec certificat. La façon au gramme la plus basse de la boutique.", stock: 4 },
];


export const stores = [
  {
    name: "Boutique 6 Octobre — Zamzam Mall",
    name_ar: "فرع أكتوبر — زمزم مول",
    city: "6 Octobre, Gizeh",
    address: "Zamzam Mall, quartier El-Hosary",
    landmark: "À côté d'Étoile, face à la mosquée El-Hosary",
    hours: "Tous les jours · 11h00 – 23h00",
    phone: "+20 100 000 0000",
    map_url: "https://maps.google.com/?q=Zamzam+Mall+El+Hosary+6th+of+October",
  },
  {
    name: "Boutique Nasr City",
    name_ar: "فرع مدينة نصر",
    city: "Nasr City, Le Caire",
    address: "Rue Mostafa El-Nahas",
    landmark: "Près du restaurant Kentucky",
    hours: "Tous les jours · 11h00 – 23h00",
    phone: "+20 100 000 0001",
    map_url: "https://maps.google.com/?q=Mostafa+El+Nahas+Street+Nasr+City",
  },
];

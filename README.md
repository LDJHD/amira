# Amira Al Dahab — أميرة الدهب

Site e-commerce de bijouterie en or (18, 21 et 24 carats) : Next.js 16 (App Router) + MySQL/MariaDB.

## Démarrage

```bash
npm install
cp .env.example .env.local      # puis renseigner DATABASE_URL et NEXT_PUBLIC_WHATSAPP
npm run db:setup                # crée la base, les tables et les 75 produits de départ
npm run admin:local             # crée votre compte pour /admin
npm run dev                     # http://localhost:3000
```

Sans accès en ligne de commande : `npm run db:export` génère `db/amira_aldahab.sql`, à importer dans phpMyAdmin, HeidiSQL ou Laragon.

> ⚠ `npm run db:setup` **supprime puis recrée** les tables. Ne le lancez pas sur une base de production qui contient déjà des commandes.

## Mise en ligne (Netlify)

Netlify héberge le site, **pas la base MySQL** : il faut une base en ligne à part, accessible depuis Internet.

1. **Base de données.** Créer une base MySQL 8 ou MariaDB chez un hébergeur, puis y importer `base-de-donnees/amira_aldahab.sql` (HeidiSQL ou phpMyAdmin, base vide sélectionnée). `npm run db:backup` refait cet export à partir de la base définie dans `.env.local`. ⚠ L'import supprime et recrée les tables : ne jamais le relancer sur la base en ligne une fois qu'elle contient des commandes.
2. **Code.** Pousser le projet sur un dépôt GitHub privé. `.env.local`, `dedans/` et `base-de-donnees/` sont exclus de git.
3. **Netlify.** « Add new project » → « Import an existing project » → choisir le dépôt. `netlify.toml` règle déjà le build.
4. **Variables d'environnement**, à saisir dans Netlify avant le premier déploiement :

Le plus simple est d'importer le fichier `.env` (« Import from a .env file »). `.env` décrit la production ; `.env.local` garde la base locale et reste prioritaire sur ce PC. Une `DATABASE_URL` unique (avec `DATABASE_SSL` et `DATABASE_CA`) fonctionne aussi.

| Variable | Valeur |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_DATABASE` | accès à la base en ligne (mot de passe écrit tel quel) |
| `DB_SSL` | `true` pour une connexion chiffrée |
| `NEXT_PUBLIC_WHATSAPP` | numéro WhatsApp réel, sans + ni espaces |
| `NEXT_PUBLIC_SITE_URL` | adresse définitive du site, ex. `https://amira-aldahab.com` (référencement : sitemap, liens canoniques, partages). Sans elle, l'adresse Netlify est utilisée |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | facultatif : code de vérification Google Search Console (balise meta) |

Après avoir modifié une variable, relancer un déploiement. Les adresses IP de Netlify changent : l'hébergeur MySQL doit accepter les connexions de toutes les adresses. Choisir de préférence une région proche de celle des fonctions Netlify (États-Unis, côte est, par défaut).

5. **Compte admin.** `npm run admin:en-ligne` crée le compte dans la base décrite par `.env` (une seule fois).

## Mise en avant & référencement

- **Pièces d'Amira en premier.** Un article est « présenté par Amira » s'il a une vidéo ou une photo qui n'est pas une photo d'illustration (liste dans `src/lib/photo-credits.ts`). Ces articles passent en tête de l'accueil, de la boutique (tri par défaut) et des suggestions (sans badge particulier). Un produit ajouté dans l'admin avec ses propres photos est donc mis en avant automatiquement.
- **Vidéos d'accueil.** `public/videos/amira-presente-1.mp4` et `-2.mp4` (H.264, avec vignette `.jpg`), déclarées dans `src/app/(shop)/page.tsx`.
- **SEO.** `/sitemap.xml` (pages, catégories, produits avec images) et `/robots.txt` sont générés automatiquement ; chaque produit a son titre, sa description, son lien canonique, son image de partage et ses données structurées Google (Product, prix en EGP, disponibilité, fil d'Ariane, vidéo). L'accueil déclare la bijouterie (JewelryStore, boutiques, TikTok) et la recherche du site. Panier, commande et suivi ne sont pas indexés. Après la mise en ligne : ajouter le site dans Google Search Console et y soumettre `https://<adresse>/sitemap.xml`.

## Compte administrateur

- Le compte (identifiant + mot de passe) est dans la table `admin_users`, jamais dans un fichier. Seule l'empreinte scrypt du mot de passe est enregistrée : personne ne peut le relire.
- Nom, identifiant et mot de passe se changent dans **/admin/compte**. Mot de passe oublié : relancer `npm run admin:en-ligne` avec le même identifiant.
- Cinq mots de passe faux bloquent le compte 15 minutes. Une session dure 12 heures.
- Les comptes ne sont pas inclus dans `npm run db:backup`.

## Logique de prix

```
prix = poids (g) × (cours du jour du carat + façon « مصنعية » au gramme)   → arrondi aux 5 EGP supérieurs
```

- Les cours de vente et de rachat (24K, 21K, 18K) se mettent à jour dans **/admin/cours**. Tous les prix du site sont recalculés instantanément.
- Chaque produit a son poids, son carat et sa façon au gramme. Un « prix forfaitaire » optionnel remplace le calcul.
- Le panier est recalculé côté serveur au cours du jour. La commande enregistre un instantané des cours (`rates_snapshot`) et le détail de chaque ligne.
- **Mesures** : une chaîne, un jonc ou une bague peut avoir plusieurs mesures (longueur, diamètre, tour de doigt). Chaque mesure a son propre poids, donc son propre prix. Dans l'admin, on les saisit une par ligne : `45 cm = 4,5`. La fiche produit affiche le prix de chaque mesure, et le prix au gramme façon incluse. La mesure choisie est enregistrée sur la commande (`order_items.option_label`).
- Livraison : 150 EGP, offerte dès 20 000 EGP. Retrait en boutique gratuit. Ces valeurs se règlent dans `src/lib/pricing.ts`.

## Langues

Le site boutique est traduit en 11 langues : français (langue source), arabe (affiché de droite à gauche), anglais, allemand, italien, espagnol, portugais (Portugal), portugais (Brésil), russe, hindi et chinois. L'administration reste en français.

- Le visiteur choisit sa langue avec le globe de l'en-tête (ou dans le menu mobile). Le choix est gardé un an dans le cookie `aa_lang`. À la première visite, la langue du navigateur est utilisée si elle est disponible, sinon le français.
- Les URL ne changent pas d'une langue à l'autre.
- Textes de l'interface : `src/i18n/dict/<langue>.ts`. `fr.ts` sert de référence et TypeScript refuse un dictionnaire auquel il manque une clé.
- Catalogue (noms, descriptions et dimensions des produits, catégories, boutiques) : `src/i18n/content/<langue>.ts`, indexé par référence (SKU) et par slug de catégorie.
- Un produit créé dans l'admin s'affiche en français dans toutes les langues tant que sa traduction n'est pas ajoutée dans ces fichiers (en arabe, c'est le champ « nom arabe » qui est affiché).
- Ajouter une langue : la déclarer dans `src/i18n/config.ts`, créer ses deux fichiers, puis les référencer dans `src/i18n/dictionaries.ts` et `src/i18n/content/index.ts`.

## Photos & vidéos de la boutique

- Les photos et vidéos d'Amira (dossier `dedans/`) servent de visuels aux nouveautés : `public/images/produits/*.jpg` (recadrées en carré), `public/images/amira/` (page À propos) et `public/videos/*.mp4` (+ vignette `.jpg` du même nom).
- Les vidéos WhatsApp sont en HEVC (H.265), que Chrome et Firefox ne lisent pas toujours : elles ont été converties en **MP4 H.264**, 540 px de large, 30 s max. Pour en ajouter une : `ffmpeg -i source.mp4 -vf scale=540:-2 -c:v libx264 -crf 27 -c:a aac -b:a 64k -movflags +faststart public/videos/ref.mp4`, puis renseigner « URL de la vidéo » dans l'admin.
- `npm run db:sync` met à jour une base existante **sans l'effacer** : ajoute la colonne `video_url` et les produits du catalogue de départ qui manquent (repérés par leur SKU). `npm run db:setup`, lui, recrée tout.

## Pages

| Boutique | Admin (`/admin`, compte personnel) |
|---|---|
| `/` accueil, cours du jour, catégories, sélection | `/admin` tableau de bord (CA, commandes, stock faible) |
| `/boutique` filtres catégorie / carat / budget / tri / recherche | `/admin/cours` mise à jour des cours |
| `/produit/[slug]` détail du prix, panier, WhatsApp | `/admin/produits` création, édition, suppression, aperçu du prix |
| `/panier`, `/commande`, `/commande/confirmation/[ref]` | `/admin/commandes` statuts (l'annulation remet en stock) |
| `/suivi` suivi par n° de commande + téléphone | `/admin/messages` demandes de contact |
| `/cours-de-l-or` (calculateur), `/boutiques`, `/contact`, `/guide`, `/a-propos` (biographie d'Amira) | `/admin/compte` nom, identifiant et mot de passe |

## À compléter avec la cliente

- **Photos** : 37 des 57 articles ont une photo d'illustration sous licence libre (dossier `public/images/`). Les sources sont Wikimedia Commons et Shopify Burst. La liste et les auteurs sont dans `src/lib/photo-credits.ts`, et la page `/credits-photos` est obligatoire pour les licences CC BY et CC BY-SA. Ces photos montrent le style des pièces, pas le stock réel. Il faut les remplacer au fur et à mesure par ses propres photos : déposer le fichier dans `public/images/produits/`, puis renseigner `/images/produits/xxx.jpg` dans l'admin. Les lingots de 1 g et 10 g montrent des marques suisses (Goldas, PAMP) : remplacez-les en priorité par les lingots qu'elle vend réellement. Sans photo, une illustration dorée s'affiche. C'est le cas des gneihs, des boucles d'oreilles, du collier prénom, du collier cœur, de la Khamsa et de la médaille Ayat al-Kursi.
- **Cours de l'or** : les valeurs de départ sont indicatives. Il faut les mettre à jour chaque jour.
- **Catalogue et prix de façon** : les 57 articles de départ (colliers dame et jeune fille, joncs, bagues, boucles, shabka, lingots de 1 g à 1 once, gneihs) sont un assortiment type de bijouterie égyptienne. Il faut les ajuster au stock réel.
- **Téléphones des boutiques et WhatsApp** : ce sont des valeurs fictives dans `db/seed-data.ts`, `.env.local` et la table `stores`.
- **Adresses** : 6 Octobre (Zamzam Mall, El-Hosary) et Nasr City (rue Mostafa El-Nahas). Elles viennent de sources web non officielles et sont à confirmer.

## Structure

```
db/schema.sql, db/seed-data.ts   schéma MySQL + données de départ
scripts/db-setup.ts              installation / export SQL
src/lib/                         db (mysql2), data (requêtes), pricing, actions (commande), auth (admin)
src/app/(shop)/                  boutique publique
src/app/admin/                   back-office
src/components/JewelArt.tsx      illustrations SVG des bijoux
```

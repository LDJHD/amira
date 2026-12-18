CREATE DATABASE IF NOT EXISTS amira_aldahab CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE amira_aldahab;

-- =========================================================
--  Amira Al Dahab — أميرة الدهب
--  Schéma MySQL / MariaDB (utf8mb4)
-- =========================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS gold_rates;
DROP TABLE IF EXISTS stores;

SET FOREIGN_KEY_CHECKS = 1;

-- Cours de l'or par carat (prix au gramme, en EGP)
CREATE TABLE gold_rates (
  karat            TINYINT UNSIGNED NOT NULL PRIMARY KEY,   -- 24, 21, 18
  sell_per_gram    DECIMAL(12,2)    NOT NULL,                -- prix de vente du métal
  buy_per_gram     DECIMAL(12,2)    NOT NULL,                -- prix de rachat (or ancien)
  updated_at       TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug         VARCHAR(80)  NOT NULL UNIQUE,
  name         VARCHAR(120) NOT NULL,
  name_ar      VARCHAR(120) NULL,
  tagline      VARCHAR(255) NULL,
  art          VARCHAR(40)  NOT NULL DEFAULT 'necklace',
  image_url    VARCHAR(500) NULL,
  sort_order   INT          NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Prix d'un article = poids (g) × (cours du carat + façon au gramme)
-- ou fixed_price si renseigné (prix forfaitaire).
CREATE TABLE products (
  id                 INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug               VARCHAR(160) NOT NULL UNIQUE,
  sku                VARCHAR(40)  NOT NULL UNIQUE,
  name               VARCHAR(180) NOT NULL,
  name_ar            VARCHAR(180) NULL,
  category_id        INT UNSIGNED NOT NULL,
  karat              TINYINT UNSIGNED NOT NULL,
  weight_g           DECIMAL(8,2) NOT NULL,
  making_per_gram    DECIMAL(10,2) NOT NULL DEFAULT 0,   -- « مصنعية » : main d'œuvre au gramme
  fixed_price        DECIMAL(12,2) NULL,
  description        TEXT NULL,
  size_info          VARCHAR(160) NULL,                  -- longueur, tour de doigt…
  options            JSON         NULL,                  -- mesures : [{"label":"45 cm","weight":4.5}, …] ; le prix suit le poids de la mesure
  art                VARCHAR(40)  NOT NULL DEFAULT 'necklace',
  image_url          VARCHAR(500) NULL,
  video_url          VARCHAR(500) NULL,                  -- courte vidéo (MP4 H.264)
  stock              INT          NOT NULL DEFAULT 1,
  is_featured        TINYINT(1)   NOT NULL DEFAULT 0,
  is_new             TINYINT(1)   NOT NULL DEFAULT 0,
  active             TINYINT(1)   NOT NULL DEFAULT 1,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_products_cat (category_id),
  INDEX idx_products_karat (karat),
  INDEX idx_products_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stores (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(140) NOT NULL,
  name_ar     VARCHAR(140) NULL,
  city        VARCHAR(80)  NOT NULL,
  address     VARCHAR(255) NOT NULL,
  landmark    VARCHAR(255) NULL,
  hours       VARCHAR(160) NULL,
  phone       VARCHAR(40)  NULL,
  map_url     VARCHAR(500) NULL,
  sort_order  INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE orders (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reference        VARCHAR(20)  NOT NULL UNIQUE,
  customer_name    VARCHAR(140) NOT NULL,
  phone            VARCHAR(40)  NOT NULL,
  email            VARCHAR(160) NULL,
  delivery_method  ENUM('delivery','pickup') NOT NULL DEFAULT 'delivery',
  store_id         INT UNSIGNED NULL,
  city             VARCHAR(80)  NULL,
  address          VARCHAR(255) NULL,
  payment_method   ENUM('cod','store','instapay','transfer') NOT NULL DEFAULT 'cod',
  notes            TEXT NULL,
  subtotal         DECIMAL(12,2) NOT NULL,
  shipping         DECIMAL(12,2) NOT NULL DEFAULT 0,
  total            DECIMAL(12,2) NOT NULL,
  status           ENUM('pending','confirmed','preparing','shipped','ready','delivered','cancelled') NOT NULL DEFAULT 'pending',
  rates_snapshot   JSON NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL,
  INDEX idx_orders_status (status),
  INDEX idx_orders_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id         INT UNSIGNED NOT NULL,
  product_id       INT UNSIGNED NULL,
  name             VARCHAR(180) NOT NULL,
  sku              VARCHAR(40)  NOT NULL,
  karat            TINYINT UNSIGNED NOT NULL,
  option_label     VARCHAR(60)  NULL,                  -- mesure choisie (longueur, taille…)
  weight_g         DECIMAL(8,2) NOT NULL,
  rate_per_gram    DECIMAL(12,2) NOT NULL,
  making_per_gram  DECIMAL(10,2) NOT NULL,
  unit_price       DECIMAL(12,2) NOT NULL,
  quantity         INT NOT NULL DEFAULT 1,
  line_total       DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE contact_messages (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(140) NOT NULL,
  phone       VARCHAR(40)  NOT NULL,
  subject     VARCHAR(80)  NOT NULL DEFAULT 'info',
  message     TEXT NOT NULL,
  handled     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Données de départ
INSERT INTO gold_rates (karat, sell_per_gram, buy_per_gram) VALUES (24, 6400, 6330), (21, 5600, 5540), (18, 4800, 4750);

INSERT INTO categories (slug, name, name_ar, tagline, art, image_url, sort_order) VALUES
('colliers-dame', 'Colliers dame', 'عقود حريمي', 'Plastrons, kerdans, médailles et mailles pleines', 'necklace-bib', '/images/categories/colliers-dame.jpg', 1),
('colliers-jeune-fille', 'Colliers jeune fille', 'سلاسل بناتي', 'Chaînes fines, initiales, cœurs et pendentifs', 'pendant-heart', '/images/categories/colliers-jeune-fille.jpg', 2),
('bracelets-joncs', 'Bracelets & joncs', 'غوايش وأساور', 'Les fameuses ghawayesh, seules ou en accumulation', 'bangle', '/images/categories/bracelets-joncs.jpg', 3),
('bagues-alliances', 'Bagues & alliances', 'خواتم ودبل', 'Alliances, solitaires et chevalières', 'ring', '/images/categories/bagues-alliances.jpg', 4),
('boucles-oreilles', 'Boucles d''oreilles', 'حلقان', 'Créoles, pendants et puces', 'earrings', NULL, 5),
('parures-shabka', 'Parures & Shabka', 'أطقم وشبكة', 'Ensembles de mariage et de fiançailles', 'set', '/images/categories/parures-shabka.jpg', 6),
('lingots-pieces', 'Lingots & pièces', 'سبائك وجنيهات', 'Investir dans l''or 24 et 21 carats', 'bar', '/images/categories/lingots-pieces.jpg', 7);

INSERT INTO products (slug, sku, name, name_ar, category_id, karat, weight_g, making_per_gram, description, size_info, options, art, image_url, video_url, stock, is_featured, is_new) VALUES
('plastron-cleopatre', 'COL-D01', 'Plastron Cléopâtre', 'عقد كليوباترا', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 48, 190, 'Plastron d''apparat ciselé, volutes florales et pampilles en gouttes. La pièce maîtresse des grandes occasions.', 'Ajustable', NULL, 'necklace-bib', '/images/produits/col-d01.jpg', NULL, 2, 1, 0),
('kerdan-phenix-a-franges', 'COL-D02', 'Kerdan Phénix à franges', 'كردان العنقاء', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 55, 195, 'Kerdan traditionnel : phénix et fleur en relief, cascade de franges mobiles. Façonné et poli à la main.', 'Ajustable', NULL, 'necklace-bib', '/images/produits/col-d02.jpg', NULL, 1, 1, 1),
('medaillon-piece-filigrane', 'COL-D03', 'Médaillon pièce filigrané', 'سلسلة ميدالية مخرمة', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 14, 220, 'Pièce d''or sertie au cœur d''un large médaillon filigrané, sur double chaîne. D''inspiration antique.', 'Médaillon 4 cm', '[{"label":"45 cm","weight":14},{"label":"50 cm","weight":15.6},{"label":"55 cm","weight":17.1},{"label":"60 cm","weight":18.7}]', 'pendant-coin', '/images/produits/col-d03.jpg', NULL, 3, 0, 0),
('medaille-ayat-al-kursi', 'COL-D09', 'Médaille Ayat al-Kursi', 'سلسلة آية الكرسي', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 9, 230, 'Grande médaille au bord perlé, sur chaîne gourmette. Le verset du Trône gravé en calligraphie.', 'Médaille 2,8 cm', '[{"label":"45 cm","weight":9},{"label":"50 cm","weight":10},{"label":"55 cm","weight":11},{"label":"60 cm","weight":12}]', 'pendant-coin', NULL, NULL, 5, 1, 0),
('collier-medaillon-imperial', 'COL-D04', 'Collier médaillon impérial', 'عقد ميدالية ملكي', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 26, 210, 'Tour de cou rigide serti de pièces et d''un grand médaillon ajouré, d''inspiration byzantine. Un bijou statement.', 'Tour de cou rigide · médaillon 5 cm', NULL, 'pendant-coin', '/images/produits/col-d04.jpg', NULL, 2, 0, 0),
('chaine-maille-marine-pleine', 'COL-D05', 'Chaîne maille marine pleine', 'سلسلة مارين مصمتة', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 18, 160, 'Maille marine pleine au poids généreux, fermoir mousqueton renforcé. Se porte seule ou avec une médaille.', NULL, '[{"label":"45 cm","weight":18},{"label":"50 cm","weight":20},{"label":"55 cm","weight":22},{"label":"60 cm","weight":24}]', 'chain-heavy', '/images/produits/col-d05.jpg', NULL, 4, 0, 0),
('sautoir-double-rang-perles-dor', 'COL-D06', 'Sautoir double rang perles d''or', 'عقد كور دبل', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 32, 200, 'Perles d''or ciselées montées en double rang. À porter long ou doublé en ras-de-cou.', '2 rangs · 80 cm', NULL, 'bracelet-beads', '/images/produits/col-d06.jpg', NULL, 2, 0, 0),
('collier-goutte-de-jade', 'COL-D07', 'Collier goutte de jade', 'سلسلة نقطة يشم', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 7.5, 240, 'Chaîne fine rythmée de pampilles et goutte de jade vert, pour une élégance discrète.', NULL, '[{"label":"42 cm","weight":7},{"label":"45 cm","weight":7.5},{"label":"50 cm","weight":8.3}]', 'pendant-coin', '/images/produits/col-d07.jpg', NULL, 3, 0, 1),
('collier-de-gneihs', 'COL-D08', 'Collier de gneihs', 'عقد جنيهات', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 40, 120, 'Cinq gneihs d''or montés sur chaîne : la parure d''épargne par excellence, revendable au poids.', '5 pièces · 50 cm', NULL, 'coin', NULL, NULL, 2, 0, 0),
('chaine-forcat-fine', 'COL-J01', 'Chaîne forçat fine', 'سلسلة فورسيه رفيعة', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 2.6, 260, 'La chaîne du quotidien : maille forçat légère, idéale seule ou pour porter un pendentif.', NULL, '[{"label":"40 cm","weight":2.3},{"label":"45 cm","weight":2.6},{"label":"50 cm","weight":2.9},{"label":"55 cm","weight":3.2}]', 'chain', '/images/produits/col-j01.jpg', NULL, 15, 0, 0),
('collier-cercle-deternite', 'COL-J02', 'Collier cercle d''éternité', 'سلسلة دائرة', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 2.8, 300, 'Un anneau d''or suspendu à une chaîne fine. Minimaliste, il ne se quitte plus.', NULL, '[{"label":"40 cm","weight":2.5},{"label":"42 cm","weight":2.6},{"label":"45 cm","weight":2.8}]', 'pendant-coin', '/images/produits/col-j02.jpg', NULL, 10, 1, 1),
('collier-colombe', 'COL-J03', 'Collier colombe', 'سلسلة حمامة', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 2.5, 310, 'Petite colombe asymétrique sur chaîne forçat, symbole de paix et de liberté.', NULL, '[{"label":"40 cm","weight":2.2},{"label":"42 cm","weight":2.3},{"label":"45 cm","weight":2.5}]', 'pendant-butterfly', '/images/produits/col-j03.jpg', NULL, 8, 0, 0),
('collier-trois-rangs-pastilles', 'COL-J04', 'Collier trois rangs pastilles', 'سلسلة ٣ طبقات', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 4.8, 300, 'Trois chaînes superposées : pastille, barrette et maille fine. L''effet « layering » sans effort.', '40 / 45 / 50 cm', NULL, 'chain', '/images/produits/col-j04.jpg', NULL, 6, 1, 0),
('collier-double-rang-turquoise', 'COL-J05', 'Collier double rang turquoise', 'سلسلة فيروز دبل', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 4.2, 290, 'Double rang de pampilles dorées et perles turquoise, la pierre porte-bonheur.', '42 et 48 cm', NULL, 'bracelet-beads', '/images/produits/col-j05.jpg', NULL, 6, 0, 1),
('collier-coeur-saphir', 'COL-J06', 'Collier cœur saphir', 'سلسلة قلب أزرق', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 3.2, 320, 'Cœur bombé serti d''une pierre bleue facettée. Le cadeau qui ne se trompe jamais.', NULL, '[{"label":"40 cm","weight":2.8},{"label":"42 cm","weight":3},{"label":"45 cm","weight":3.2}]', 'pendant-heart', NULL, NULL, 9, 1, 0),
('collier-barrette-medaille', 'COL-J07', 'Collier barrette & médaille', 'سلسلة بار وميدالية', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 3.6, 300, 'Deux rangs : barrette gravable et petite médaille. Gravure d''un prénom ou d''une date offerte.', '42 et 48 cm', NULL, 'chain', '/images/produits/col-j07.jpg', NULL, 7, 0, 0),
('collier-prenom-en-arabe', 'COL-J08', 'Collier prénom en arabe', 'سلسلة اسم', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 4, 350, 'Votre prénom calligraphié en arabe, découpé et poli à la main. Délai de fabrication : 3 à 5 jours.', NULL, '[{"label":"40 cm","weight":3.6},{"label":"42 cm","weight":3.7},{"label":"45 cm","weight":4}]', 'name', NULL, NULL, 99, 1, 0),
('collier-initiale', 'COL-J09', 'Collier initiale', 'سلسلة حرف', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 2.4, 330, 'Lettre de votre choix (latine ou arabe) sur chaîne fine. Précisez l''initiale en commentaire de commande.', NULL, '[{"label":"40 cm","weight":2.1},{"label":"42 cm","weight":2.2},{"label":"45 cm","weight":2.4}]', 'name', NULL, NULL, 99, 0, 1),
('collier-khamsa-oeil-bleu', 'COL-J10', 'Collier Khamsa œil bleu', 'سلسلة كف وعين', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 21, 4.5, 240, 'Main de Fatma ajourée avec œil bleu émaillé, symbole de protection.', NULL, '[{"label":"42 cm","weight":4.2},{"label":"45 cm","weight":4.5},{"label":"50 cm","weight":5}]', 'pendant-hand', NULL, NULL, 6, 0, 0),
('collier-papillon', 'COL-J11', 'Collier papillon', 'سلسلة فراشة', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 3, 320, 'Papillon délicat serti de zircons, monté sur une chaîne fine.', NULL, '[{"label":"40 cm","weight":2.7},{"label":"42 cm","weight":2.8},{"label":"45 cm","weight":3}]', 'pendant-butterfly', NULL, NULL, 7, 0, 0),
('jonc-egyptien-cisele', 'BRA-001', 'Jonc égyptien ciselé', 'غويشة محفورة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 12, 140, 'La ghawesha traditionnelle, ciselée en pointe de diamant. Se porte seule ou en accumulation.', NULL, '[{"label":"Ø 5,6 cm","weight":11.2},{"label":"Ø 5,8 cm","weight":11.6},{"label":"Ø 6 cm","weight":12},{"label":"Ø 6,2 cm","weight":12.4},{"label":"Ø 6,5 cm","weight":13}]', 'bangle', '/images/produits/bra-001.jpg', NULL, 10, 1, 0),
('lot-de-4-joncs-fins', 'BRA-002', 'Lot de 4 joncs fins', 'طقم ٤ غوايش رفيعة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 22, 135, 'Quatre joncs fins ciselés à porter ensemble : le cliquetis qui fait la signature des mariées égyptiennes.', NULL, '[{"label":"Ø 5,6 cm","weight":20.5},{"label":"Ø 5,8 cm","weight":21.3},{"label":"Ø 6 cm","weight":22},{"label":"Ø 6,2 cm","weight":22.7},{"label":"Ø 6,5 cm","weight":23.8}]', 'bangle-set', '/images/produits/bra-002.jpg', NULL, 6, 1, 0),
('paire-de-joncs-pointe-de-diamant', 'BRA-003', 'Paire de joncs pointe de diamant', 'جوز غوايش', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 24, 140, 'Deux joncs pleins au ciselage pointe de diamant, au poids rassurant.', NULL, '[{"label":"Ø 5,6 cm","weight":22.4},{"label":"Ø 5,8 cm","weight":23.2},{"label":"Ø 6 cm","weight":24},{"label":"Ø 6,2 cm","weight":24.8},{"label":"Ø 6,5 cm","weight":26}]', 'bangle-set', '/images/produits/bra-003.jpg', NULL, 5, 0, 0),
('manchette-ciselee-large', 'BRA-004', 'Manchette ciselée large', 'اسورة عريضة محفورة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 30, 200, 'Manchette large gravée en relief de motifs floraux. Une pièce forte, travaillée à la main.', 'Ajustable', NULL, 'cuff', '/images/produits/bra-004.jpg', NULL, 2, 0, 1),
('semainier-7-joncs', 'BRA-005', 'Semainier 7 joncs', 'سبعة غوايش', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 63, 130, 'Sept joncs ajourés et torsadés, un pour chaque jour. La shabka des grandes familles.', NULL, '[{"label":"Ø 5,6 cm","weight":58.8},{"label":"Ø 5,8 cm","weight":60.9},{"label":"Ø 6 cm","weight":63},{"label":"Ø 6,2 cm","weight":65.1},{"label":"Ø 6,5 cm","weight":68.3}]', 'bangle-set', '/images/produits/bra-005.jpg', NULL, 2, 1, 0),
('jonc-ouvert-tetes-ciselees', 'BRA-006', 'Jonc ouvert têtes ciselées', 'غويشة مفتوحة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 14, 170, 'Jonc ouvert martelé, extrémités ciselées. Moderne et facile à enfiler.', 'Ajustable', NULL, 'cuff', '/images/produits/bra-006.jpg', NULL, 4, 0, 0),
('jonc-fin-jeune-fille', 'BRA-007', 'Jonc fin jeune fille', 'غويشة بناتي رفيعة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 18, 3.5, 280, 'Fil d''or rond et poli, à empiler. Le premier jonc idéal.', NULL, '[{"label":"Ø 5,4 cm","weight":3.2},{"label":"Ø 5,6 cm","weight":3.3},{"label":"Ø 5,8 cm","weight":3.4},{"label":"Ø 6 cm","weight":3.5}]', 'bangle', '/images/produits/bra-007.jpg', NULL, 12, 0, 0),
('bracelet-jonc-fleche', 'BRA-008', 'Bracelet jonc flèche', 'اسورة سهم', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 18, 3.8, 300, 'Jonc ouvert en forme de flèche, ajustable au poignet.', 'Ajustable', NULL, 'bracelet', '/images/produits/bra-008.jpg', NULL, 8, 0, 1),
('jonc-serti-zircons', 'BRA-009', 'Jonc serti zircons', 'غويشة فصوص', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 18, 6, 320, 'Jonc fin serti d''une ligne de zircons, éclat garanti.', NULL, '[{"label":"Ø 5,6 cm","weight":5.6},{"label":"Ø 5,8 cm","weight":5.8},{"label":"Ø 6 cm","weight":6}]', 'bangle', '/images/produits/bra-009.jpg', NULL, 5, 0, 0),
('bracelet-gourmette', 'BRA-010', 'Bracelet gourmette', 'انسيال جورميت', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 9, 170, 'Maille gourmette plate, fermoir sécurisé.', NULL, '[{"label":"17 cm","weight":8},{"label":"19 cm","weight":9},{"label":"21 cm","weight":10}]', 'bracelet', NULL, NULL, 6, 0, 0),
('gourmette-enfant-gravable', 'BRA-011', 'Gourmette enfant gravable', 'انسيال أطفال', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 18, 3, 300, 'Plaque gravable au prénom de l''enfant (gravure offerte).', NULL, '[{"label":"11 cm (bébé)","weight":2.5},{"label":"13 cm","weight":3},{"label":"15 cm","weight":3.4}]', 'bracelet', NULL, NULL, 12, 0, 0),
('duo-de-fiancailles-or-rose', 'BAG-001', 'Duo de fiançailles or rose', 'دبلة وخاتم روز', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 7, 330, 'Solitaire fleur serti de zircons et alliance assortie en or rose 18 carats.', NULL, '[{"label":"Taille 50","weight":6.44},{"label":"Taille 52","weight":6.72},{"label":"Taille 54","weight":7},{"label":"Taille 56","weight":7.28},{"label":"Taille 58","weight":7.56},{"label":"Taille 60","weight":7.84}]', 'ring-pair', '/images/produits/bag-001.jpg', NULL, 6, 1, 0),
('alliance-martelee-large', 'BAG-002', 'Alliance martelée large', 'دبلة عريضة مطفية', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 6, 280, 'Large anneau au fini martelé, gravure intérieure des prénoms offerte.', NULL, '[{"label":"Taille 50","weight":5.52},{"label":"Taille 52","weight":5.76},{"label":"Taille 54","weight":6},{"label":"Taille 56","weight":6.24},{"label":"Taille 58","weight":6.48},{"label":"Taille 60","weight":6.72}]', 'ring', '/images/produits/bag-002.jpg', NULL, 10, 0, 0),
('solitaire-rubis', 'BAG-003', 'Solitaire rubis', 'خاتم سوليتير أحمر', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 2.8, 380, 'Pierre rouge taille ronde en serti clos sur anneau fin.', NULL, '[{"label":"Taille 50","weight":2.58},{"label":"Taille 52","weight":2.69},{"label":"Taille 54","weight":2.8},{"label":"Taille 56","weight":2.91},{"label":"Taille 58","weight":3.02}]', 'ring-stone', '/images/produits/bag-003.jpg', NULL, 7, 0, 1),
('chevaliere-lapis-lazuli', 'BAG-004', 'Chevalière lapis-lazuli', 'خاتم شيفاليه لازورد', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 21, 12, 200, 'Plateau de lapis-lazuli, flancs gravés d''arabesques. La chevalière de caractère.', NULL, '[{"label":"Taille 56","weight":12.48},{"label":"Taille 58","weight":12.96},{"label":"Taille 60","weight":13.44},{"label":"Taille 62","weight":13.92},{"label":"Taille 64","weight":14.4}]', 'ring-signet', '/images/produits/bag-004.jpg', NULL, 3, 0, 0),
('bague-arc-en-ciel', 'BAG-005', 'Bague arc-en-ciel', 'خاتم ألوان', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 4.5, 360, 'Chevron serti de pierres multicolores et motif ajouré. Joyeuse et précieuse.', NULL, '[{"label":"Taille 50","weight":4.14},{"label":"Taille 52","weight":4.32},{"label":"Taille 54","weight":4.5},{"label":"Taille 56","weight":4.68},{"label":"Taille 58","weight":4.86}]', 'ring-stone', '/images/produits/bag-005.jpg', NULL, 4, 0, 0),
('alliance-semi-pavee', 'BAG-006', 'Alliance semi-pavée', 'دبلة فصوص', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 3.6, 340, 'Anneau demi-jonc serti de cinq petites pierres blanches.', NULL, '[{"label":"Taille 50","weight":3.31},{"label":"Taille 52","weight":3.46},{"label":"Taille 54","weight":3.6},{"label":"Taille 56","weight":3.74},{"label":"Taille 58","weight":3.89},{"label":"Taille 60","weight":4.03}]', 'ring', '/images/produits/bag-006.jpg', NULL, 8, 0, 0),
('solitaire-couronne-en-ecrin', 'BAG-007', 'Solitaire couronne en écrin', 'خاتم سوليتير بعلبة', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 3.4, 390, 'Pierre centrale entourée d''un halo de zircons, livrée dans son écrin.', NULL, '[{"label":"Taille 50","weight":3.13},{"label":"Taille 52","weight":3.26},{"label":"Taille 54","weight":3.4},{"label":"Taille 56","weight":3.54},{"label":"Taille 58","weight":3.67}]', 'ring-stone', '/images/produits/bag-007.jpg', NULL, 5, 1, 0),
('bague-torsadee', 'BAG-008', 'Bague torsadée', 'خاتم مبروم', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 21, 4.5, 200, 'Double fil torsadé, élégance discrète.', NULL, '[{"label":"Taille 50","weight":4.14},{"label":"Taille 52","weight":4.32},{"label":"Taille 54","weight":4.5},{"label":"Taille 56","weight":4.68},{"label":"Taille 58","weight":4.86},{"label":"Taille 60","weight":5.04}]', 'ring', NULL, NULL, 9, 0, 0),
('bague-nefertiti', 'BAG-009', 'Bague Néfertiti', 'خاتم نفرتيتي', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 21, 6, 220, 'Profil de la reine Néfertiti en relief sur plateau ciselé.', NULL, '[{"label":"Taille 52","weight":5.76},{"label":"Taille 54","weight":6},{"label":"Taille 56","weight":6.24},{"label":"Taille 58","weight":6.48}]', 'ring-signet', NULL, NULL, 3, 0, 0),
('creoles-fines', 'BO-001', 'Créoles fines', 'حلق دوائر رفيع', (SELECT id FROM categories WHERE slug = 'boucles-oreilles'), 18, 2.4, 320, 'Créoles fines, fermoir à charnière.', NULL, '[{"label":"Ø 1,5 cm","weight":1.9},{"label":"Ø 2 cm","weight":2.4},{"label":"Ø 3 cm","weight":3.3}]', 'earrings-hoop', NULL, NULL, 14, 0, 0),
('creoles-larges', 'BO-002', 'Créoles larges', 'حلق دوائر عريض', (SELECT id FROM categories WHERE slug = 'boucles-oreilles'), 21, 6, 200, 'Créoles bombées, effet volume tout en restant légères.', 'Ø 3 cm', NULL, 'earrings-hoop', NULL, NULL, 6, 1, 0),
('pendants-gouttes', 'BO-003', 'Pendants gouttes', 'حلق نقطة', (SELECT id FROM categories WHERE slug = 'boucles-oreilles'), 21, 5, 230, 'Gouttes martelées qui bougent avec grâce.', '4 cm', NULL, 'earrings-drop', NULL, NULL, 5, 0, 0),
('pendants-a-pieces', 'BO-004', 'Pendants à pièces', 'حلق جنيهات', (SELECT id FROM categories WHERE slug = 'boucles-oreilles'), 21, 9, 210, 'Grands pendants ornés de petites pièces mobiles, l''esprit des bijoux de fête égyptiens.', '6 cm', NULL, 'earrings-drop', NULL, NULL, 4, 0, 1),
('puces-enfant', 'BO-005', 'Puces enfant', 'حلق أطفال', (SELECT id FROM categories WHERE slug = 'boucles-oreilles'), 18, 1.2, 350, 'Puces avec fermoir à vis sécurisé pour les petites oreilles.', '4 mm', NULL, 'earrings-stud', NULL, NULL, 20, 0, 0),
('parure-de-mariee-amira', 'PAR-001', 'Parure de mariée « Amira »', 'طقم عروسة أميرة', (SELECT id FROM categories WHERE slug = 'parures-shabka'), 21, 65, 170, 'Notre parure signature : collier plastron, pendants, bracelet et bague assortis. Présentée dans son coffret.', 'Collier, boucles, bracelet et bague', NULL, 'set', '/images/produits/par-001.jpg', NULL, 2, 1, 0),
('shabka-de-fiancailles', 'PAR-002', 'Shabka de fiançailles', 'شبكة خطوبة', (SELECT id FROM categories WHERE slug = 'parures-shabka'), 21, 40, 175, 'La shabka complète, composée selon votre budget en grammes. Choix des modèles en boutique ou par WhatsApp.', 'Collier, boucles et bague', '[{"label":"Shabka 30 g","weight":30},{"label":"Shabka 40 g","weight":40},{"label":"Shabka 60 g","weight":60},{"label":"Shabka 80 g","weight":80}]', 'set', '/images/produits/par-002.jpg', NULL, 3, 1, 0),
('demi-parure-khamsa', 'PAR-003', 'Demi-parure Khamsa', 'نص طقم كف', (SELECT id FROM categories WHERE slug = 'parures-shabka'), 18, 8, 300, 'Collier et boucles Main de Fatma assortis.', 'Collier et boucles', NULL, 'set-small', NULL, NULL, 4, 0, 0),
('lingot-1-g', 'INV-001', 'Lingot 1 g', 'سبيكة ١ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 1, 120, 'Lingot scellé dans sa carte certificat. Le cadeau d''or le plus accessible.', 'Or fin 999,9', NULL, 'bar', '/images/produits/inv-1g.jpg', NULL, 50, 0, 0),
('lingot-25-g', 'INV-002', 'Lingot 2,5 g', 'سبيكة ٢.٥ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 2.5, 90, 'Lingot scellé sous blister avec certificat. Rachat garanti au cours du jour.', 'Or fin 999,9', NULL, 'bar', '/images/produits/inv-2-5g.jpg', NULL, 30, 0, 0),
('lingot-5-g', 'INV-003', 'Lingot 5 g', 'سبيكة ٥ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 5, 75, 'Lingot scellé sous blister avec certificat. Rachat garanti au cours du jour.', 'Or fin 999,9', NULL, 'bar', '/images/produits/inv-5g.jpg', NULL, 25, 1, 0),
('lingot-10-g', 'INV-004', 'Lingot 10 g', 'سبيكة ١٠ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 10, 60, 'Le format le plus demandé pour épargner. Certificat inclus.', 'Or fin 999,9', NULL, 'bar', '/images/produits/inv-10g.jpg', NULL, 20, 1, 0),
('lingot-20-g', 'INV-005', 'Lingot 20 g', 'سبيكة ٢٠ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 20, 50, 'Pour épargner plus vite, avec une façon au gramme réduite.', 'Or fin 999,9', NULL, 'bar', '/images/produits/inv-20g.jpg', NULL, 12, 0, 0),
('lingot-1-once-311-g', 'INV-006', 'Lingot 1 once (31,1 g)', 'سبيكة أونصة', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 31.1, 45, 'Le standard international de l''investissement. Façon la plus basse au gramme.', 'Or fin 999,9', NULL, 'bar', '/images/produits/inv-1oz.jpg', NULL, 8, 0, 0),
('gneih-dor-8-g', 'INV-007', 'Gneih d''or (8 g)', 'جنيه ذهب', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 21, 8, 60, 'La pièce d''or égyptienne traditionnelle, idéale pour offrir ou épargner.', '21 carats · 8 g', NULL, 'coin', NULL, NULL, 40, 1, 0),
('demi-gneih-4-g', 'INV-008', 'Demi-gneih (4 g)', 'نص جنيه ذهب', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 21, 4, 75, 'Demi-pièce d''or, cadeau de naissance ou de réussite.', '21 carats · 4 g', NULL, 'coin', NULL, NULL, 40, 0, 0),
('quart-de-gneih-2-g', 'INV-009', 'Quart de gneih (2 g)', 'ربع جنيه ذهب', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 21, 2, 90, 'Le premier pas pour commencer à épargner en or.', '21 carats · 2 g', NULL, 'coin', NULL, NULL, 40, 0, 0),
('sautoir-soleil-a-franges', 'COL-D10', 'Sautoir soleil à franges', 'عقد شمس بشراشيب', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 42, 190, 'Grand médaillon soleil ciselé prolongé d''une cascade de franges, sur une longue chaîne gourmette. La pièce que l''on remarque de loin.', 'Médaillon 9 cm · chaîne 70 cm', NULL, 'necklace-bib', '/images/produits/col-d10.jpg', '/videos/col-d10.mp4', 2, 1, 1),
('sautoir-pieces-et-pierres-de-couleur', 'COL-D11', 'Sautoir pièces et pierres de couleur', 'عقد جنيهات بفصوص ملونة', (SELECT id FROM categories WHERE slug = 'colliers-dame'), 21, 36, 200, 'Médaillons ciselés ornés de pierres turquoise, rouges et vertes, montés en long sautoir. Esprit bédouin, finition brillante.', '2 rangs · 75 cm', NULL, 'pendant-coin', '/images/produits/col-d11.jpg', NULL, 2, 0, 1),
('collier-a-breloques', 'COL-J12', 'Collier à breloques', 'سلسلة دلايات', (SELECT id FROM categories WHERE slug = 'colliers-jeune-fille'), 18, 4.5, 330, 'Chaîne fine rythmée de petites breloques : cadenas, clé, étoile, cœur… Le collier tendance des jeunes filles, seul ou superposé.', NULL, '[{"label":"42 cm","weight":4.2},{"label":"45 cm","weight":4.5},{"label":"50 cm","weight":5}]', 'chain', '/images/produits/col-j12.jpg', '/videos/col-j12.mp4', 10, 1, 1),
('bracelet-chaines-multi-rangs', 'BRA-012', 'Bracelet chaînes multi-rangs', 'انسيال سلاسل متعدد', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 18, 3.6, 320, 'Quatre chaînes fines superposées sur un même fermoir : l''effet accumulation en un seul bracelet, léger et lumineux.', NULL, '[{"label":"16 cm","weight":3.3},{"label":"17 cm","weight":3.6},{"label":"18 cm","weight":3.9}]', 'bracelet', '/images/produits/bra-012.jpg', '/videos/bra-012.mp4', 8, 0, 1),
('lot-de-4-ghawayesh-ciselees', 'BRA-013', 'Lot de 4 ghawayesh ciselées', 'طقم ٤ غوايش محفورة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 44, 145, 'Quatre joncs larges ciselés en diagonale, la signature des mariées égyptiennes. À porter ensemble ou avec des joncs fins.', NULL, '[{"label":"Ø 5,6 cm","weight":41.1},{"label":"Ø 5,8 cm","weight":42.5},{"label":"Ø 6 cm","weight":44},{"label":"Ø 6,2 cm","weight":45.5},{"label":"Ø 6,5 cm","weight":47.7}]', 'bangle-set', '/images/produits/bra-013.jpg', '/videos/bra-013.mp4', 4, 1, 0),
('bracelet-lion', 'BRA-014', 'Bracelet lion', 'اسورة أسد', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 38, 240, 'Lion sculpté en ronde-bosse enroulé sur le poignet, finition mate et brillante. Une pièce de caractère, en exemplaire unique.', 'Ajustable · pièce sculptée', NULL, 'cuff', '/images/produits/bra-014.jpg', '/videos/bra-014.mp4', 1, 1, 1),
('bracelet-fin-a-breloques', 'BRA-015', 'Bracelet fin à breloques', 'انسيال رفيع بدلايات', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 18, 3.2, 330, 'Chaîne fine ornée de breloques (cœur, infini, étoile, perles d''or). À l''unité, ou à collectionner pour un poignet accumulé.', NULL, '[{"label":"16 cm","weight":2.9},{"label":"17 cm","weight":3.2},{"label":"18 cm","weight":3.5}]', 'bracelet', '/images/produits/bra-015.jpg', '/videos/bra-015.mp4', 15, 0, 1),
('coffret-6-ghawayesh-amira', 'BRA-016', 'Coffret 6 ghawayesh « Amira »', 'علبة ٦ غوايش أميرة', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 60, 140, 'Six joncs ciselés assortis, présentés dans le coffret rose signé Amira. Le cadeau de shabka par excellence.', NULL, '[{"label":"Ø 5,6 cm","weight":56},{"label":"Ø 5,8 cm","weight":58},{"label":"Ø 6 cm","weight":60},{"label":"Ø 6,2 cm","weight":62},{"label":"Ø 6,5 cm","weight":65}]', 'bangle-set', '/images/produits/bra-016.jpg', '/videos/bra-016.mp4', 3, 1, 0),
('bracelet-bague-kaff', 'BRA-017', 'Bracelet-bague kaff', 'كف ذهب', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 9, 260, 'Bracelet relié à une bague par une chaîne de main à pampilles : le « kaff » des mariées et des soirées de henné.', 'Ajustable · bracelet, chaîne de main et bague', NULL, 'bracelet', '/images/produits/bra-017.jpg', NULL, 4, 0, 1),
('bracelet-a-gneihs', 'BRA-018', 'Bracelet à gneihs', 'اسورة جنيهات', (SELECT id FROM categories WHERE slug = 'bracelets-joncs'), 21, 28, 160, 'Pièces d''or ciselées reliées en bracelet souple. Un bijou d''épargne qui se porte tous les jours.', NULL, '[{"label":"17 cm","weight":26},{"label":"19 cm","weight":28},{"label":"21 cm","weight":30}]', 'bracelet', '/images/produits/bra-018.jpg', NULL, 3, 0, 0),
('bague-fine-empilable', 'BAG-010', 'Bague fine empilable', 'دبلة رفيعة', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 1.8, 360, 'Anneau fin lisse, torsadé ou serti, vendu à l''unité pour composer votre accumulation sur plusieurs doigts.', NULL, '[{"label":"Taille 50","weight":1.66},{"label":"Taille 52","weight":1.73},{"label":"Taille 54","weight":1.8},{"label":"Taille 56","weight":1.87},{"label":"Taille 58","weight":1.94}]', 'ring', '/images/produits/bag-010.jpg', '/videos/bag-010.mp4', 20, 0, 1),
('bague-cocktail-emaillee', 'BAG-011', 'Bague cocktail émaillée', 'خاتم مينا ملون', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 18, 7, 380, 'Étoile de mer, main et œil, crocodile… Bagues cocktail émaillées aux couleurs vives sur or 18 carats. Modèle au choix en commentaire.', NULL, '[{"label":"Taille 52","weight":6.72},{"label":"Taille 54","weight":7},{"label":"Taille 56","weight":7.28},{"label":"Taille 58","weight":7.56}]', 'ring-stone', '/images/produits/bag-011.jpg', '/videos/bag-011.mp4', 4, 0, 0),
('bague-noeud-ciselee', 'BAG-012', 'Bague nœud ciselée', 'خاتم فيونكة', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 21, 6.5, 240, 'Nœud ciselé en relief sur un anneau large. Existe aussi en fleur et en papillon : précisez le modèle en commentaire.', NULL, '[{"label":"Taille 52","weight":6.24},{"label":"Taille 54","weight":6.5},{"label":"Taille 56","weight":6.76},{"label":"Taille 58","weight":7.02},{"label":"Taille 60","weight":7.28}]', 'ring-signet', '/images/produits/bag-012.jpg', '/videos/bag-012.mp4', 6, 0, 1),
('bague-serpent', 'BAG-013', 'Bague serpent', 'خاتم ثعبان', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 21, 11, 260, 'Serpent sculpté enroulé sur le doigt, écailles ciselées et pierres serties. Une bague statement.', NULL, '[{"label":"Taille 52","weight":10.56},{"label":"Taille 54","weight":11},{"label":"Taille 56","weight":11.44},{"label":"Taille 58","weight":11.88},{"label":"Taille 60","weight":12.32}]', 'ring-signet', '/images/produits/bag-013.jpg', NULL, 2, 0, 0),
('alliance-large-ciselee', 'BAG-014', 'Alliance large ciselée', 'دبلة عريضة محفورة', (SELECT id FROM categories WHERE slug = 'bagues-alliances'), 21, 7, 210, 'Alliance large à motifs ciselés ou sertis, vendue à l''unité. Gravure intérieure offerte.', NULL, '[{"label":"Taille 50","weight":6.44},{"label":"Taille 52","weight":6.72},{"label":"Taille 54","weight":7},{"label":"Taille 56","weight":7.28},{"label":"Taille 58","weight":7.56},{"label":"Taille 60","weight":7.84}]', 'ring', '/images/produits/bag-014.jpg', NULL, 10, 0, 0),
('parure-de-mariee-du-golfe', 'PAR-004', 'Parure de mariée du Golfe', 'طقم عروسة خليجي', (SELECT id FROM categories WHERE slug = 'parures-shabka'), 21, 320, 150, 'Ensemble de mariée d''inspiration khaleeji : coiffe à pampilles, plastron en maille d''or et pièces, manchettes. Réalisé sur commande selon le poids choisi.', 'Coiffe, plastron maille, manchettes et bagues', '[{"label":"Composition 250 g","weight":250},{"label":"Composition 320 g","weight":320},{"label":"Composition 400 g","weight":400}]', 'set', '/images/produits/par-004.jpg', '/videos/par-004.mp4', 1, 1, 0),
('lingot-coule-50-g', 'INV-010', 'Lingot coulé 50 g', 'سبيكة ٥٠ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 50, 40, 'Lingot coulé livré avec son certificat d''essai. Le format préféré pour épargner en volume.', 'Or fin 999,9 · certificat', NULL, 'bar', '/images/produits/inv-50g.jpg', NULL, 6, 0, 0),
('lingot-100-g', 'INV-011', 'Lingot 100 g', 'سبيكة ١٠٠ جرام', (SELECT id FROM categories WHERE slug = 'lingots-pieces'), 24, 100, 35, 'Lingot scellé sous blister numéroté, avec certificat. La façon au gramme la plus basse de la boutique.', 'Or fin 999,9 · blister numéroté', NULL, 'bar', '/images/produits/inv-100g.jpg', NULL, 4, 0, 0);

INSERT INTO stores (name, name_ar, city, address, landmark, hours, phone, map_url, sort_order) VALUES
('Boutique 6 Octobre — Zamzam Mall', 'فرع أكتوبر — زمزم مول', '6 Octobre, Gizeh', 'Zamzam Mall, quartier El-Hosary', 'À côté d''Étoile, face à la mosquée El-Hosary', 'Tous les jours · 11h00 – 23h00', '+20 100 000 0000', 'https://maps.google.com/?q=Zamzam+Mall+El+Hosary+6th+of+October', 1),
('Boutique Nasr City', 'فرع مدينة نصر', 'Nasr City, Le Caire', 'Rue Mostafa El-Nahas', 'Près du restaurant Kentucky', 'Tous les jours · 11h00 – 23h00', '+20 100 000 0001', 'https://maps.google.com/?q=Mostafa+El+Nahas+Street+Nasr+City', 2);

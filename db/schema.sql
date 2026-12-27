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
DROP TABLE IF EXISTS settings;

SET FOREIGN_KEY_CHECKS = 1;

-- Réglages du site (clé / valeur) : usd_egp = livres égyptiennes pour 1 dollar (prix affichés en dollars)
CREATE TABLE settings (
  k                VARCHAR(50)      NOT NULL PRIMARY KEY,
  v                VARCHAR(255)     NOT NULL,
  updated_at       TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO settings (k, v) VALUES ('usd_egp', '53.88');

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

-- Comptes de l'espace d'administration (créés par scripts/admin-create.ts).
-- À part de schema.sql : db:setup et les imports ne les effacent pas, et db:backup ne les exporte pas.

-- Le mot de passe n'est jamais enregistré : seulement son empreinte scrypt, irréversible.
CREATE TABLE IF NOT EXISTS admin_users (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  login            VARCHAR(120) NOT NULL UNIQUE,
  name             VARCHAR(120) NOT NULL,
  password_hash    VARCHAR(255) NOT NULL,
  failed_attempts  INT          NOT NULL DEFAULT 0,
  locked_until     DATETIME     NULL,
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash       CHAR(64)     NOT NULL PRIMARY KEY,   -- SHA-256 du jeton gardé dans le cookie
  user_id          INT UNSIGNED NOT NULL,
  expires_at       DATETIME     NOT NULL,
  CONSTRAINT fk_admin_sessions_user FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

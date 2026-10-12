-- ============================================
-- ENUMS
-- ============================================
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE ad_condition AS ENUM ('nouveau', 'bon_etat', 'use');
CREATE TYPE ad_status AS ENUM ('active', 'vendue', 'en_attente');

-- ============================================
-- TABLE: users
-- ============================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  picture VARCHAR(500),
  name VARCHAR(255),
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255),
  phone VARCHAR(20),
  role user_role DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL
);

-- ============================================
-- TABLE: categories
-- ============================================
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL
);

-- ============================================
-- TABLE: locations
-- ============================================
CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  ville VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL
);

-- ============================================
-- TABLE: ads
-- Un utilisateur peut publier 0, 1 ou plusieurs annonces
-- ============================================
CREATE TABLE ads (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  category_id INTEGER NOT NULL,
  location_id INTEGER NOT NULL,
  title VARCHAR(255),
  price INTEGER,
  description VARCHAR(2000),
  condition ad_condition,
  status ad_status DEFAULT 'en_attente',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (location_id) REFERENCES locations(id)
);

CREATE INDEX idx_ads_user_id ON ads(user_id);
CREATE INDEX idx_ads_category_id ON ads(category_id);
CREATE INDEX idx_ads_location_id ON ads(location_id);

-- ============================================
-- TABLE: photos
-- Plusieurs photos par annonce
-- ============================================
CREATE TABLE photos (
  id SERIAL PRIMARY KEY,
  ad_id INTEGER NOT NULL,
  url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (ad_id) REFERENCES ads(id) ON DELETE CASCADE
);

CREATE INDEX idx_photos_ad_id ON photos(ad_id);

-- ============================================
-- TABLE: favorites
-- Empêche un utilisateur de liker deux fois la même annonce
-- ============================================
CREATE TABLE favorites (
  user_id INTEGER NOT NULL,
  ad_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL,
  PRIMARY KEY (user_id, ad_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (ad_id) REFERENCES ads(id) ON DELETE CASCADE
);

-- ============================================
-- TABLE: conversations
-- Une conversation concerne une annonce et deux utilisateurs
-- ============================================
CREATE TABLE conversations (
  id SERIAL PRIMARY KEY,
  ad_id INTEGER,  -- nullable : voir note ci-dessous (ON DELETE SET NULL)
  user1_id INTEGER NOT NULL,
  user2_id INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (ad_id) REFERENCES ads(id) ON DELETE SET NULL,
  FOREIGN KEY (user1_id) REFERENCES users(id),
  FOREIGN KEY (user2_id) REFERENCES users(id),
  CONSTRAINT uq_conversation UNIQUE (ad_id, user1_id, user2_id),
  CONSTRAINT chk_different_users CHECK (user1_id <> user2_id)
);

CREATE INDEX idx_conversations_user1 ON conversations(user1_id);
CREATE INDEX idx_conversations_user2 ON conversations(user2_id);

-- ============================================
-- TABLE: messages
-- ============================================
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL,
  sender_id INTEGER NOT NULL,
  content VARCHAR(2000),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL,
  FOREIGN KEY (sender_id) REFERENCES users(id),
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
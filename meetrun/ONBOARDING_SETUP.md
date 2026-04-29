# Setup Supabase pour l'Onboarding

## Migration SQL requise

Exécute cette query dans l'éditeur SQL de Supabase pour créer la structure complète :

```sql
-- Créer la table users (si elle n'existe pas)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email VARCHAR NOT NULL UNIQUE,
  name VARCHAR NOT NULL,
  avatar_url VARCHAR,
  bio TEXT,
  city VARCHAR,
  gender VARCHAR,
  birth_year INTEGER,
  verified BOOLEAN DEFAULT FALSE,
  onboarded BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Créer un index sur l'email pour les recherches
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Créer la table user_sports
CREATE TABLE IF NOT EXISTS user_sports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sport VARCHAR NOT NULL,
  skill_level VARCHAR NOT NULL,
  pace_min_per_km NUMERIC,
  avg_speed_kmh NUMERIC,
  weekly_km NUMERIC,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, sport)
);

-- Créer un index pour les performances
CREATE INDEX IF NOT EXISTS idx_user_sports_user_id ON user_sports(user_id);
```

## What happens after setup?

1. **Utilisateur se connecte via Google** → Crée un nouveau compte (si nouveau)
2. **Redirection vers `/auth-callback`** → Vérifie si l'utilisateur a complété l'onboarding
3. **Si non complété** → Redirection vers `/onboarding`
4. **Onboarding complet** → Données sauvegardées, redirection vers `/feed`
5. **Si complété** → Redirection directe vers `/feed`

## Variables d'environnement

Assure-toi que ces variables sont configurées dans `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (pour les API routes)
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

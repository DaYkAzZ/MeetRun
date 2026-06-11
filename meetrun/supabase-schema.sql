-- ============================================================
-- MeetRun — Migration Supabase COMPLÈTE
-- Exécute dans : Supabase Dashboard > SQL Editor > New query
-- ============================================================

-- ── NETTOYAGE (safe) ────────────────────────────────────────
-- DROP dans le bon ordre pour respecter les FK
DROP TABLE IF EXISTS public.reviews      CASCADE;
DROP TABLE IF EXISTS public.matches      CASCADE;
DROP TABLE IF EXISTS public.outings      CASCADE;
DROP TABLE IF EXISTS public.user_sports  CASCADE;
DROP TABLE IF EXISTS public.users        CASCADE;

-- Supprime les fonctions si elles existent
DROP FUNCTION IF EXISTS update_user_rating() CASCADE;
DROP FUNCTION IF EXISTS increment_outings_count(TEXT) CASCADE;

-- ── TABLE USERS ─────────────────────────────────────────────
CREATE TABLE public.users (
  -- ID = providerAccountId Google (ex: "117382910283746372819")
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  name          TEXT        NOT NULL DEFAULT 'Utilisateur',
  avatar_url    TEXT,
  bio           TEXT,
  city          TEXT,
  gender        TEXT CHECK (gender IN ('male','female','other','prefer_not_to_say')),
  birth_year    INTEGER,
  verified      BOOLEAN     NOT NULL DEFAULT FALSE,
  onboarded     BOOLEAN     NOT NULL DEFAULT FALSE,

  -- Notation
  rating_avg    NUMERIC(3,2) NOT NULL DEFAULT 0,
  rating_count  INTEGER      NOT NULL DEFAULT 0,
  outings_count INTEGER      NOT NULL DEFAULT 0,

  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Vue calculée badge confiance (5+ sorties notées, note >= 4.5)
-- On utilise une colonne normale mise à jour par trigger (GENERATED n'accepte pas des subqueries)
ALTER TABLE public.users ADD COLUMN trust_badge BOOLEAN NOT NULL DEFAULT FALSE;

-- ── TABLE USER_SPORTS ────────────────────────────────────────
CREATE TABLE public.user_sports (
  id              UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         TEXT    NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  sport           TEXT    NOT NULL CHECK (sport IN ('running','cycling','hiking','walking','swimming')),
  skill_level     TEXT    NOT NULL CHECK (skill_level IN ('beginner','intermediate','advanced','expert')),
  pace_min_per_km NUMERIC,
  avg_speed_kmh   NUMERIC,
  weekly_km       NUMERIC,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, sport)
);

-- ── TABLE OUTINGS ────────────────────────────────────────────
CREATE TABLE public.outings (
  id                   UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id           TEXT    NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  sport                TEXT    NOT NULL CHECK (sport IN ('running','cycling','hiking','walking','swimming')),
  title                TEXT    NOT NULL,
  description          TEXT,
  date                 DATE    NOT NULL,
  time                 TIME    NOT NULL,
  duration_minutes     INTEGER NOT NULL DEFAULT 60,
  distance_km          NUMERIC,
  meeting_point        TEXT    NOT NULL,
  meeting_point_lat    NUMERIC,
  meeting_point_lng    NUMERIC,
  max_participants     INTEGER NOT NULL DEFAULT 4,
  current_participants INTEGER NOT NULL DEFAULT 1,
  skill_level          TEXT    CHECK (skill_level IN ('beginner','intermediate','advanced','expert')),
  gender_filter        TEXT    CHECK (gender_filter IN ('male','female','other','prefer_not_to_say')),
  status               TEXT    NOT NULL DEFAULT 'open' CHECK (status IN ('open','full','cancelled','completed')),
  cover_photo_url      TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── TABLE MATCHES ────────────────────────────────────────────
CREATE TABLE public.matches (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  outing_id   UUID    NOT NULL REFERENCES public.outings(id) ON DELETE CASCADE,
  user_id     TEXT    NOT NULL REFERENCES public.users(id)   ON DELETE CASCADE,
  status      TEXT    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(outing_id, user_id)
);

-- ── TABLE REVIEWS ────────────────────────────────────────────
CREATE TABLE public.reviews (
  id           UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  outing_id    UUID    NOT NULL REFERENCES public.outings(id) ON DELETE CASCADE,
  reviewer_id  TEXT    NOT NULL REFERENCES public.users(id)   ON DELETE CASCADE,
  reviewed_id  TEXT    NOT NULL REFERENCES public.users(id)   ON DELETE CASCADE,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(outing_id, reviewer_id, reviewed_id)
);

-- ── TRIGGER: mettre à jour rating + trust_badge ──────────────
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
DECLARE
  new_avg     NUMERIC(3,2);
  new_count   INTEGER;
  new_badge   BOOLEAN;
BEGIN
  SELECT
    COALESCE(AVG(rating), 0),
    COUNT(*)
  INTO new_avg, new_count
  FROM public.reviews
  WHERE reviewed_id = NEW.reviewed_id;

  -- Badge confiance : 5+ reviews ET note >= 4.5
  new_badge := (new_count >= 5 AND new_avg >= 4.5);

  UPDATE public.users
  SET
    rating_avg   = new_avg,
    rating_count = new_count,
    trust_badge  = new_badge,
    updated_at   = NOW()
  WHERE id = NEW.reviewed_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_rating ON public.reviews;
CREATE TRIGGER trigger_update_rating
  AFTER INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION update_user_rating();

-- ── FONCTION: incrémenter outings_count ─────────────────────
CREATE OR REPLACE FUNCTION increment_outings_count(p_user_id TEXT)
RETURNS VOID AS $$
BEGIN
  UPDATE public.users
  SET outings_count = outings_count + 1, updated_at = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- ── RLS désactivé pour le dev ────────────────────────────────
ALTER TABLE public.users       DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sports DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.outings     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews     DISABLE ROW LEVEL SECURITY;

-- ── Vérification ─────────────────────────────────────────────
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

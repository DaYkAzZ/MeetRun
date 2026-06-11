-- ================================================================
-- MEETRUN — SUPABASE SETUP FINAL (v3)
-- Colle dans : Supabase > SQL Editor > New query > Run
-- ================================================================

-- ── NETTOYAGE ───────────────────────────────────────────────────
DROP TABLE IF EXISTS public.reviews      CASCADE;
DROP TABLE IF EXISTS public.matches      CASCADE;
DROP TABLE IF EXISTS public.outings      CASCADE;
DROP TABLE IF EXISTS public.user_sports  CASCADE;
DROP TABLE IF EXISTS public.users        CASCADE;
DROP FUNCTION IF EXISTS public.update_user_rating()          CASCADE;
DROP FUNCTION IF EXISTS public.increment_outings_count(TEXT) CASCADE;

-- ── TABLE: users ─────────────────────────────────────────────────
-- id = UUID auto-généré (stable, indépendant de Google)
-- email = clé fonctionnelle unique (utilisé par le code pour retrouver l'user)
-- google_id = providerAccountId Google (stocké pour référence)
CREATE TABLE public.users (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT         NOT NULL UNIQUE,
  google_id     TEXT         UNIQUE,             -- providerAccountId Google
  name          TEXT         NOT NULL DEFAULT 'Utilisateur',
  avatar_url    TEXT,
  bio           TEXT,
  city          TEXT,
  gender        TEXT         CHECK (gender IN ('male','female','other','prefer_not_to_say')),
  birth_year    INTEGER,
  verified      BOOLEAN      NOT NULL DEFAULT FALSE,
  onboarded     BOOLEAN      NOT NULL DEFAULT FALSE,
  rating_avg    NUMERIC(3,2) NOT NULL DEFAULT 0,
  rating_count  INTEGER      NOT NULL DEFAULT 0,
  outings_count INTEGER      NOT NULL DEFAULT 0,
  trust_badge   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── TABLE: user_sports ───────────────────────────────────────────
CREATE TABLE public.user_sports (
  id               UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  sport            TEXT        NOT NULL CHECK (sport IN ('running','cycling','hiking','walking','swimming')),
  skill_level      TEXT        NOT NULL CHECK (skill_level IN ('beginner','intermediate','advanced','expert')),
  pace_min_per_km  NUMERIC,
  avg_speed_kmh    NUMERIC,
  weekly_km        NUMERIC,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, sport)
);

-- ── TABLE: outings ───────────────────────────────────────────────
CREATE TABLE public.outings (
  id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id           UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  sport                TEXT        NOT NULL CHECK (sport IN ('running','cycling','hiking','walking','swimming')),
  title                TEXT        NOT NULL,
  description          TEXT,
  date                 DATE        NOT NULL,
  time                 TIME        NOT NULL,
  duration_minutes     INTEGER     NOT NULL DEFAULT 60,
  distance_km          NUMERIC,
  meeting_point        TEXT        NOT NULL,
  meeting_point_lat    NUMERIC,
  meeting_point_lng    NUMERIC,
  max_participants     INTEGER     NOT NULL DEFAULT 4,
  current_participants INTEGER     NOT NULL DEFAULT 1,
  skill_level          TEXT        CHECK (skill_level IN ('beginner','intermediate','advanced','expert')),
  gender_filter        TEXT        CHECK (gender_filter IN ('male','female','other','prefer_not_to_say')),
  status               TEXT        NOT NULL DEFAULT 'open' CHECK (status IN ('open','full','cancelled','completed')),
  cover_photo_url      TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── TABLE: matches ───────────────────────────────────────────────
CREATE TABLE public.matches (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  outing_id   UUID        NOT NULL REFERENCES public.outings(id) ON DELETE CASCADE,
  user_id     UUID        NOT NULL REFERENCES public.users(id)   ON DELETE CASCADE,
  status      TEXT        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','rejected')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(outing_id, user_id)
);

-- ── TABLE: reviews ───────────────────────────────────────────────
CREATE TABLE public.reviews (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  outing_id    UUID        NOT NULL REFERENCES public.outings(id) ON DELETE CASCADE,
  reviewer_id  UUID        NOT NULL REFERENCES public.users(id)   ON DELETE CASCADE,
  reviewed_id  UUID        NOT NULL REFERENCES public.users(id)   ON DELETE CASCADE,
  rating       INTEGER     NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(outing_id, reviewer_id, reviewed_id)
);

-- ── TRIGGER: recalcule rating + trust_badge après chaque review ──
CREATE OR REPLACE FUNCTION public.update_user_rating()
RETURNS TRIGGER AS $$
DECLARE
  v_avg   NUMERIC(3,2);
  v_count INTEGER;
BEGIN
  SELECT COALESCE(ROUND(AVG(rating)::NUMERIC, 2), 0), COUNT(*)
  INTO v_avg, v_count
  FROM public.reviews
  WHERE reviewed_id = NEW.reviewed_id;

  UPDATE public.users SET
    rating_avg   = v_avg,
    rating_count = v_count,
    trust_badge  = (v_count >= 5 AND v_avg >= 4.50),
    updated_at   = NOW()
  WHERE id = NEW.reviewed_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_update_rating
  AFTER INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_user_rating();

-- ── FONCTION RPC: incrémenter outings_count ──────────────────────
CREATE OR REPLACE FUNCTION public.increment_outings_count(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.users SET
    outings_count = outings_count + 1,
    updated_at    = NOW()
  WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ── RLS désactivé pour le dev ────────────────────────────────────
ALTER TABLE public.users       DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sports DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.outings     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews     DISABLE ROW LEVEL SECURITY;

-- ── INDEXES ──────────────────────────────────────────────────────
CREATE INDEX idx_users_email      ON public.users(email);
CREATE INDEX idx_users_google_id  ON public.users(google_id);
CREATE INDEX idx_users_onboarded  ON public.users(onboarded);
CREATE INDEX idx_outings_status   ON public.outings(status);
CREATE INDEX idx_outings_creator  ON public.outings(creator_id);
CREATE INDEX idx_outings_date     ON public.outings(date);
CREATE INDEX idx_matches_outing   ON public.matches(outing_id);
CREATE INDEX idx_matches_user     ON public.matches(user_id);
CREATE INDEX idx_reviews_reviewed ON public.reviews(reviewed_id);
CREATE INDEX idx_user_sports_user ON public.user_sports(user_id);

-- ── VÉRIFICATION ─────────────────────────────────────────────────
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

"use client";

import { useState, useRef, useEffect } from "react";
import { Sport, SkillLevel, Gender } from "@/lib/types";
import CreateOutingModal from "./CreateOutingModal";

interface CreatorInfo {
  name: string;
  avatar_url: string | null;
  verified: boolean;
  gender: Gender;
  rating_avg?: number;
  rating_count?: number;
  trust_badge?: boolean;
}

interface OutingCard {
  id: string;
  sport: Sport;
  title: string;
  creator: CreatorInfo;
  date: string;
  time: string;
  duration_minutes: number;
  distance_km?: number;
  meeting_point: string;
  skill_level: SkillLevel;
  gender_filter?: Gender;
  current_participants: number;
  max_participants: number;
  cover_photo_url?: string;
}

const SPORT_CONFIG: Record<Sport, { emoji: string; label: string; color: string; unsplashQuery: string }> = {
  running:  { emoji: "🏃", label: "Course",   color: "#C8F135", unsplashQuery: "trail running forest nature" },
  cycling:  { emoji: "🚴", label: "Vélo",     color: "#4A90D9", unsplashQuery: "cycling road mountain landscape" },
  hiking:   { emoji: "🥾", label: "Rando",    color: "#E8A23A", unsplashQuery: "hiking mountain trail nature" },
  walking:  { emoji: "🚶", label: "Marche",   color: "#A8E6CF", unsplashQuery: "walking countryside village path" },
  swimming: { emoji: "🏊", label: "Natation", color: "#64B6E7", unsplashQuery: "open water swimming lake" },
};

const LEVEL_LABEL: Record<SkillLevel, string> = {
  beginner:     "Débutant",
  intermediate: "Intermédiaire",
  advanced:     "Avancé",
  expert:       "Expert",
};

// Unsplash source API (pas de clé requise pour les photos aléatoires par query)
function getUnsplashUrl(query: string, seed: string) {
  return `https://source.unsplash.com/800x600/?${encodeURIComponent(query)}&sig=${seed}`;
}

function StarRating({ rating, count }: { rating?: number; count?: number }) {
  if (!rating || !count) return null;
  const stars = Math.round(rating);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width="10" height="10" viewBox="0 0 24 24" fill={s <= stars ? "#C8F135" : "none"} stroke="#C8F135" strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      <span className="text-xs ml-0.5" style={{ color: "rgba(255,255,255,0.7)" }}>{rating.toFixed(1)} ({count})</span>
    </div>
  );
}

export default function SwipeFeed({ outings: initialOutings }: { outings: OutingCard[] }) {
  const [cards, setCards] = useState(initialOutings);
  const [dragging, setDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [decision, setDecision] = useState<"left" | "right" | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const startX = useRef(0);
  const startY = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  // Pré-charge les photos Unsplash pour chaque carte
  useEffect(() => {
    const urls: Record<string, string> = {};
    initialOutings.forEach((o) => {
      if (o.cover_photo_url) {
        urls[o.id] = o.cover_photo_url;
      } else {
        const config = SPORT_CONFIG[o.sport];
        urls[o.id] = getUnsplashUrl(config.unsplashQuery, o.id);
      }
    });
    setPhotoUrls(urls);
  }, [initialOutings]);

  const topCard = cards[0];
  const secondCard = cards[1];

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setDragging(true);
    const x = "touches" in e ? e.touches[0].clientX : e.clientX;
    const y = "touches" in e ? e.touches[0].clientY : e.clientY;
    startX.current = x;
    startY.current = y;
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging) return;
    const x = "touches" in e ? e.touches[0].clientX : e.clientX;
    const y = "touches" in e ? e.touches[0].clientY : e.clientY;
    setDragX(x - startX.current);
    setDragY(y - startY.current);
    const dx = x - startX.current;
    setDecision(Math.abs(dx) > 40 ? (dx > 0 ? "right" : "left") : null);
  };

  const handleDragEnd = () => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(dragX) > 110) {
      setTimeout(() => {
        setCards((prev) => prev.slice(1));
        setDragX(0); setDragY(0); setDecision(null);
      }, 220);
    } else {
      setDragX(0); setDragY(0); setDecision(null);
    }
  };

  const swipe = (dir: "left" | "right") => {
    setDragX(dir === "right" ? 500 : -500);
    setDecision(dir);
    setTimeout(() => {
      setCards((prev) => prev.slice(1));
      setDragX(0); setDecision(null);
    }, 300);
  };

  if (cards.length === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
          <span className="text-5xl mb-4">🎉</span>
          <h3 className="font-display text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
            C&apos;est tout pour l&apos;instant !
          </h3>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            Tu as vu toutes les sorties. Crée la tienne ou reviens bientôt !
          </p>
          <button onClick={() => setShowCreate(true)} className="btn-primary h-12 px-6 text-sm">
            + Créer une sortie
          </button>
        </div>
        {showCreate && <CreateOutingModal onClose={() => setShowCreate(false)} onCreated={() => setShowCreate(false)} />}
      </>
    );
  }

  const rotation = (dragX / 320) * 14;
  const bgPhoto = photoUrls[topCard.id];
  const sportColor = SPORT_CONFIG[topCard.sport].color;

  return (
    <>
      {/* Bouton créer en haut */}
      <div className="flex justify-end px-5 mb-3">
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 h-9 px-4 rounded-full text-xs font-bold transition-all active:scale-95"
          style={{ background: "var(--brand-green)", color: "#0F0F0F" }}
        >
          + Créer une sortie
        </button>
      </div>

      <div className="relative px-4" style={{ height: 490 }}>
        {/* Carte derrière */}
        {secondCard && (
          <div
            className="absolute inset-x-4 top-4 rounded-3xl overflow-hidden pointer-events-none"
            style={{
              height: 445,
              background: "var(--dark-card)",
              border: "1px solid var(--dark-border)",
              transform: "scale(0.94) translateY(10px)",
              opacity: 0.5,
            }}
          />
        )}

        {/* Carte principale */}
        <div
          ref={cardRef}
          className="absolute inset-x-4 top-0 rounded-3xl overflow-hidden select-none"
          style={{
            height: 445,
            border: `1.5px solid ${decision === "right" ? "rgba(200,241,53,0.6)" : decision === "left" ? "rgba(255,68,68,0.5)" : "var(--dark-border)"}`,
            transform: `translateX(${dragX}px) translateY(${dragY * 0.25}px) rotate(${rotation}deg)`,
            transition: dragging ? "none" : "transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94), border-color 0.15s",
            opacity: dragging ? Math.max(0.7, 1 - Math.abs(dragX) / 500) : 1,
            cursor: "grab",
            boxShadow: decision === "right"
              ? "0 0 40px rgba(200,241,53,0.2), 0 20px 60px rgba(0,0,0,0.5)"
              : decision === "left"
              ? "0 0 40px rgba(255,68,68,0.15), 0 20px 60px rgba(0,0,0,0.5)"
              : "0 20px 60px rgba(0,0,0,0.5)",
          }}
          onMouseDown={handleDragStart}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        >
          {/* PHOTO DE FOND — Unsplash */}
          <div className="absolute inset-0">
            {bgPhoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bgPhoto}
                alt="sortie"
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.45) saturate(1.1)" }}
                draggable={false}
              />
            )}
            {/* Gradient overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.85) 100%)",
              }}
            />
          </div>

          {/* Decision badges */}
          {decision === "right" && (
            <div
              className="absolute top-5 left-5 font-display font-black text-xl px-4 py-1.5 rounded-xl z-20"
              style={{ border: "3px solid #C8F135", color: "#C8F135", transform: "rotate(-12deg)" }}
            >
              JOIN ✓
            </div>
          )}
          {decision === "left" && (
            <div
              className="absolute top-5 right-5 font-display font-black text-xl px-4 py-1.5 rounded-xl z-20"
              style={{ border: "3px solid #FF4444", color: "#FF4444", transform: "rotate(12deg)" }}
            >
              SKIP ✗
            </div>
          )}

          {/* Top badges */}
          <div className="absolute top-4 left-0 right-0 flex items-center justify-between px-4 z-10">
            <span
              className="text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5"
              style={{
                background: `${sportColor}25`,
                color: sportColor,
                border: `1px solid ${sportColor}50`,
                backdropFilter: "blur(8px)",
              }}
            >
              {SPORT_CONFIG[topCard.sport].emoji} {SPORT_CONFIG[topCard.sport].label}
            </span>
            <span
              className="text-xs px-2.5 py-1 rounded-xl font-medium"
              style={{ background: "rgba(0,0,0,0.5)", color: "rgba(255,255,255,0.8)", backdropFilter: "blur(8px)" }}
            >
              {topCard.current_participants}/{topCard.max_participants} 👥
            </span>
          </div>

          {/* Bottom content */}
          <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
            {/* Creator info */}
            <div className="flex items-center gap-2.5 mb-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 overflow-hidden"
                style={{ background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)", backdropFilter: "blur(4px)" }}
              >
                {topCard.creator.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={topCard.creator.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-sm text-white">{topCard.creator.name[0]}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm text-white truncate">{topCard.creator.name}</span>
                  {topCard.creator.verified && (
                    <span className="text-xs px-1.5 py-0.5 rounded-full shrink-0" style={{ background: "rgba(200,241,53,0.2)", color: "#C8F135" }}>
                      ✓
                    </span>
                  )}
                  {topCard.creator.trust_badge && (
                    <span className="text-xs px-1.5 py-0.5 rounded-full shrink-0 flex items-center gap-0.5" style={{ background: "rgba(255,215,0,0.2)", color: "#FFD700" }}>
                      🏅 Confiance
                    </span>
                  )}
                </div>
                <StarRating rating={topCard.creator.rating_avg} count={topCard.creator.rating_count} />
              </div>
              {topCard.gender_filter && (
                <span className="text-xs px-2 py-1 rounded-xl shrink-0" style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)" }}>
                  {topCard.gender_filter === "female" ? "♀ Only" : "♂ Only"}
                </span>
              )}
            </div>

            {/* Title + infos */}
            <h2 className="font-display text-xl font-bold text-white mb-2 leading-tight">{topCard.title}</h2>

            <div className="flex flex-wrap gap-1.5 mb-0">
              {[
                { icon: "📅", val: `${topCard.date} · ${topCard.time}` },
                { icon: "⏱", val: `${topCard.duration_minutes}min` },
                ...(topCard.distance_km ? [{ icon: "📏", val: `${topCard.distance_km}km` }] : []),
                { icon: "⚡", val: LEVEL_LABEL[topCard.skill_level] },
                { icon: "📍", val: topCard.meeting_point },
              ].map((info) => (
                <span
                  key={info.icon}
                  className="text-xs px-2.5 py-1 rounded-xl"
                  style={{ background: "rgba(0,0,0,0.45)", color: "rgba(255,255,255,0.85)", backdropFilter: "blur(4px)" }}
                >
                  {info.icon} {info.val}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-5 pb-1">
          <button
            onClick={() => swipe("left")}
            className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90"
            style={{ background: "rgba(255,68,68,0.12)", border: "1.5px solid rgba(255,68,68,0.4)" }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="#FF4444" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>

          <button
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
              <path d="M12 8v4M12 16h.01" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <button
            onClick={() => swipe("right")}
            className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90"
            style={{ background: "var(--brand-green)" }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M20 6L9 17l-5-5" stroke="#0F0F0F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {showCreate && (
        <CreateOutingModal onClose={() => setShowCreate(false)} onCreated={() => setShowCreate(false)} />
      )}
    </>
  );
}

"use client";

import { useState, useRef } from "react";
import { Sport, SkillLevel, Gender } from "@/lib/types";

interface OutingCard {
  id: string;
  sport: Sport;
  title: string;
  creator: {
    name: string;
    avatar_url: string | null;
    verified: boolean;
    gender: Gender;
  };
  date: string;
  time: string;
  duration_minutes: number;
  distance_km?: number;
  meeting_point: string;
  skill_level: SkillLevel;
  gender_filter?: Gender;
  current_participants: number;
  max_participants: number;
}

const SPORT_CONFIG: Record<Sport, { emoji: string; label: string; color: string }> = {
  running: { emoji: "🏃", label: "Course", color: "#C8F135" },
  cycling: { emoji: "🚴", label: "Vélo", color: "#4A90D9" },
  hiking: { emoji: "🥾", label: "Rando", color: "#E8A23A" },
  walking: { emoji: "🚶", label: "Marche", color: "#A8E6CF" },
  swimming: { emoji: "🏊", label: "Natation", color: "#64B6E7" },
};

const LEVEL_LABEL: Record<SkillLevel, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  advanced: "Avancé",
  expert: "Expert",
};

export default function SwipeFeed({ outings }: { outings: OutingCard[] }) {
  const [cards, setCards] = useState(outings);
  const [dragging, setDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [decision, setDecision] = useState<"left" | "right" | null>(null);
  const startX = useRef(0);
  const startY = useRef(0);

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
    const dx = x - startX.current;
    const dy = y - startY.current;
    setDragX(dx);
    setDragY(dy);

    if (Math.abs(dx) > 40) {
      setDecision(dx > 0 ? "right" : "left");
    } else {
      setDecision(null);
    }
  };

  const handleDragEnd = () => {
    if (!dragging) return;
    setDragging(false);

    if (Math.abs(dragX) > 100) {
      // Swipe validé
      setTimeout(() => {
        setCards((prev) => prev.slice(1));
        setDragX(0);
        setDragY(0);
        setDecision(null);
      }, 200);
    } else {
      setDragX(0);
      setDragY(0);
      setDecision(null);
    }
  };

  const swipeLeft = () => {
    setDragX(-400);
    setDecision("left");
    setTimeout(() => {
      setCards((prev) => prev.slice(1));
      setDragX(0);
      setDecision(null);
    }, 300);
  };

  const swipeRight = () => {
    setDragX(400);
    setDecision("right");
    setTimeout(() => {
      setCards((prev) => prev.slice(1));
      setDragX(0);
      setDecision(null);
    }, 300);
  };

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
        <span className="text-5xl mb-4">🎉</span>
        <h3
          className="font-display text-xl font-bold mb-2"
          style={{ color: "var(--text-primary)" }}
        >
          C&apos;est tout pour l&apos;instant !
        </h3>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Tu as vu toutes les sorties près de chez toi. Reviens bientôt ou crée la tienne !
        </p>
      </div>
    );
  }

  const rotation = (dragX / 300) * 12;
  const opacity = 1 - Math.abs(dragX) / 400;

  return (
    <div className="relative px-4" style={{ height: 480 }}>
      {/* Second card (fond) */}
      {secondCard && (
        <div
          className="absolute inset-x-4 top-4 rounded-3xl overflow-hidden pointer-events-none"
          style={{
            height: 440,
            background: "var(--dark-card)",
            border: "1px solid var(--dark-border)",
            transform: `scale(0.95) translateY(8px)`,
            opacity: 0.6,
          }}
        />
      )}

      {/* Top card */}
      <div
        className="absolute inset-x-4 top-0 rounded-3xl overflow-hidden select-none"
        style={{
          height: 440,
          background: "var(--dark-card)",
          border: `1px solid ${decision === "right" ? "rgba(200,241,53,0.5)" : decision === "left" ? "rgba(255,68,68,0.5)" : "var(--dark-border)"}`,
          transform: `translateX(${dragX}px) translateY(${dragY * 0.3}px) rotate(${rotation}deg)`,
          transition: dragging ? "none" : "transform 0.3s ease, border-color 0.15s ease",
          opacity: dragging ? opacity : 1,
          cursor: "grab",
          boxShadow: decision === "right"
            ? "0 0 30px rgba(200,241,53,0.15)"
            : decision === "left"
            ? "0 0 30px rgba(255,68,68,0.15)"
            : "0 8px 40px rgba(0,0,0,0.4)",
        }}
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
      >
        {/* Sport header */}
        <div
          className="px-5 pt-5 pb-4"
          style={{
            background: `linear-gradient(135deg, var(--dark-card-2) 0%, var(--dark-card) 100%)`,
          }}
        >
          {/* Decision overlays */}
          {decision === "right" && (
            <div
              className="absolute top-6 left-5 font-display font-bold text-2xl px-4 py-1 rounded-xl rotate-[-12deg]"
              style={{ border: "3px solid var(--brand-green)", color: "var(--brand-green)" }}
            >
              JOIN ✓
            </div>
          )}
          {decision === "left" && (
            <div
              className="absolute top-6 right-5 font-display font-bold text-2xl px-4 py-1 rounded-xl rotate-[12deg]"
              style={{ border: "3px solid var(--accent-red)", color: "var(--accent-red)" }}
            >
              SKIP ✗
            </div>
          )}

          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5"
              style={{
                background: `${SPORT_CONFIG[topCard.sport].color}20`,
                color: SPORT_CONFIG[topCard.sport].color,
                border: `1px solid ${SPORT_CONFIG[topCard.sport].color}40`,
              }}
            >
              {SPORT_CONFIG[topCard.sport].emoji} {SPORT_CONFIG[topCard.sport].label}
            </span>
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {topCard.current_participants}/{topCard.max_participants} spots
            </span>
          </div>

          <h2
            className="font-display text-xl font-bold mb-1"
            style={{ color: "var(--text-primary)" }}
          >
            {topCard.title}
          </h2>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            {topCard.date} · {topCard.time} · {topCard.duration_minutes}min
          </p>
        </div>

        <div className="px-5 py-4 flex flex-col gap-3">
          {/* Creator */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{ background: "var(--dark-card-2)", border: "1px solid var(--dark-border)" }}
            >
              <span className="font-bold text-sm" style={{ color: "var(--brand-green)" }}>
                {topCard.creator.name[0]}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {topCard.creator.name}
                </span>
                {topCard.creator.verified && (
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full"
                    style={{ background: "rgba(200,241,53,0.1)", color: "var(--brand-green)" }}
                  >
                    ✓
                  </span>
                )}
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                Organisateur
              </span>
            </div>
          </div>

          {/* Infos grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: "📍", value: topCard.meeting_point },
              { icon: "⚡", value: LEVEL_LABEL[topCard.skill_level] },
              ...(topCard.distance_km ? [{ icon: "📏", value: `${topCard.distance_km} km` }] : []),
              ...(topCard.gender_filter
                ? [{ icon: "👤", value: topCard.gender_filter === "female" ? "Femmes uniquement" : "Hommes uniquement" }]
                : []),
            ].map((info) => (
              <div
                key={info.icon}
                className="flex items-center gap-2 p-2.5 rounded-xl"
                style={{ background: "var(--dark-card-2)" }}
              >
                <span className="text-sm">{info.icon}</span>
                <span className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
                  {info.value}
                </span>
              </div>
            ))}
          </div>

          {/* Participants dots */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: topCard.max_participants }).map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{
                  background:
                    i < topCard.current_participants
                      ? "var(--brand-green)"
                      : "var(--dark-border)",
                }}
              />
            ))}
            <span className="text-xs ml-1" style={{ color: "var(--text-muted)" }}>
              {topCard.max_participants - topCard.current_participants} place
              {topCard.max_participants - topCard.current_participants > 1 ? "s" : ""} restante
              {topCard.max_participants - topCard.current_participants > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-6 pb-2"
      >
        {/* Skip */}
        <button
          onClick={swipeLeft}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90"
          style={{
            background: "var(--dark-card)",
            border: "1px solid var(--dark-border)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="#FF4444" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Info */}
        <button
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ background: "var(--dark-card-2)", border: "1px solid var(--dark-border)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#8A8A8A" strokeWidth="2" />
            <path d="M12 8v4M12 16h.01" stroke="#8A8A8A" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {/* Join */}
        <button
          onClick={swipeRight}
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90"
          style={{
            background: "var(--brand-green)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17l-5-5" stroke="#0F0F0F" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

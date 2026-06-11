"use client";

import { useState } from "react";
import type { Sport, SkillLevel, Gender } from "@/lib/types";

const SPORTS: { key: Sport; emoji: string; label: string }[] = [
  { key: "running",  emoji: "🏃", label: "Course" },
  { key: "cycling",  emoji: "🚴", label: "Vélo" },
  { key: "hiking",   emoji: "🥾", label: "Rando" },
  { key: "walking",  emoji: "🚶", label: "Marche" },
  { key: "swimming", emoji: "🏊", label: "Natation" },
];

const LEVELS: { key: SkillLevel; label: string }[] = [
  { key: "beginner",     label: "Débutant" },
  { key: "intermediate", label: "Intermédiaire" },
  { key: "advanced",     label: "Avancé" },
  { key: "expert",       label: "Expert" },
];

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function CreateOutingModal({ onClose, onCreated }: Props) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    sport: "" as Sport | "",
    title: "",
    description: "",
    date: "",
    time: "",
    duration_minutes: 60,
    distance_km: "" as number | "",
    meeting_point: "",
    max_participants: 4,
    skill_level: "" as SkillLevel | "",
    gender_filter: "" as Gender | "",
  });

  const set = (key: keyof typeof form, val: unknown) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.sport || !form.title || !form.date || !form.time || !form.meeting_point) return;
    setLoading(true);
    try {
      const res = await fetch("/api/outings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          distance_km: form.distance_km === "" ? null : Number(form.distance_km),
          skill_level: form.skill_level || null,
          gender_filter: form.gender_filter || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      onCreated();
    } catch {
      alert("Erreur lors de la création. Réessaie.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: "var(--dark-card-2)",
    border: "1px solid var(--dark-border)",
    color: "var(--text-primary)",
    borderRadius: "14px",
    padding: "12px 16px",
    fontSize: "14px",
    width: "100%",
    outline: "none",
  };

  const labelStyle = {
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--text-secondary)",
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
    marginBottom: "6px",
    display: "block",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-[480px] rounded-t-3xl overflow-hidden flex flex-col"
        style={{
          background: "var(--dark-bg)",
          border: "1px solid var(--dark-border)",
          maxHeight: "92dvh",
        }}
      >
        {/* Handle + Header */}
        <div className="px-5 pt-4 pb-0 shrink-0">
          <div className="w-10 h-1 rounded-full mx-auto mb-4" style={{ background: "var(--dark-border)" }} />
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold" style={{ color: "var(--text-primary)" }}>
              Créer une sortie
            </h2>
            <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "var(--dark-card)" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {/* Progress */}
          <div className="flex gap-1.5 mb-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className="flex-1 h-1 rounded-full transition-all duration-300"
                style={{ background: s <= step ? "var(--brand-green)" : "var(--dark-border)" }}
              />
            ))}
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 pb-6">

          {/* STEP 1 — Sport + titre */}
          {step === 1 && (
            <div className="flex flex-col gap-4 animate-slide-up">
              <div>
                <span style={labelStyle}>Sport</span>
                <div className="grid grid-cols-3 gap-2">
                  {SPORTS.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => set("sport", s.key)}
                      className="p-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all"
                      style={{
                        background: form.sport === s.key ? "var(--brand-green)" : "var(--dark-card)",
                        border: form.sport === s.key ? "2px solid var(--brand-green)" : "1px solid var(--dark-border)",
                        color: form.sport === s.key ? "#0F0F0F" : "var(--text-secondary)",
                      }}
                    >
                      <span className="text-2xl">{s.emoji}</span>
                      <span className="text-xs font-semibold">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={labelStyle}>Titre de la sortie</label>
                <input
                  style={inputStyle}
                  placeholder="Ex: Trail matinal en forêt de Fontainebleau"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  maxLength={80}
                />
              </div>

              <div>
                <label style={labelStyle}>Description (optionnel)</label>
                <textarea
                  style={{ ...inputStyle, height: 80, resize: "none" }}
                  placeholder="Raconte l'ambiance, les points d'intérêt..."
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!form.sport || !form.title}
                className="w-full h-12 rounded-2xl font-semibold transition-all active:scale-95 disabled:opacity-50"
                style={{ background: form.sport && form.title ? "var(--brand-green)" : "var(--dark-border)", color: form.sport && form.title ? "#0F0F0F" : "var(--text-muted)" }}
              >
                Continuer →
              </button>
            </div>
          )}

          {/* STEP 2 — Date/heure/lieu */}
          {step === 2 && (
            <div className="flex flex-col gap-4 animate-slide-up">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={labelStyle}>Date</label>
                  <input type="date" style={inputStyle} value={form.date} onChange={(e) => set("date", e.target.value)} min={new Date().toISOString().split("T")[0]} />
                </div>
                <div>
                  <label style={labelStyle}>Heure</label>
                  <input type="time" style={inputStyle} value={form.time} onChange={(e) => set("time", e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={labelStyle}>Durée (min)</label>
                  <input type="number" style={inputStyle} value={form.duration_minutes} onChange={(e) => set("duration_minutes", Number(e.target.value))} min={15} max={600} step={15} />
                </div>
                <div>
                  <label style={labelStyle}>Distance (km)</label>
                  <input type="number" style={inputStyle} placeholder="Optionnel" value={form.distance_km} onChange={(e) => set("distance_km", e.target.value === "" ? "" : Number(e.target.value))} min={0} max={500} step={0.5} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Point de rendez-vous</label>
                <input style={inputStyle} placeholder="Ex: Parking de la forêt, entrée nord" value={form.meeting_point} onChange={(e) => set("meeting_point", e.target.value)} />
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="flex-1 h-12 rounded-2xl font-semibold" style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)", color: "var(--text-primary)" }}>
                  ← Retour
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!form.date || !form.time || !form.meeting_point}
                  className="flex-1 h-12 rounded-2xl font-semibold disabled:opacity-50 active:scale-95"
                  style={{ background: form.date && form.time && form.meeting_point ? "var(--brand-green)" : "var(--dark-border)", color: form.date && form.time && form.meeting_point ? "#0F0F0F" : "var(--text-muted)" }}
                >
                  Continuer →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — Préférences */}
          {step === 3 && (
            <div className="flex flex-col gap-4 animate-slide-up">
              <div>
                <span style={labelStyle}>Niveau requis</span>
                <div className="grid grid-cols-2 gap-2">
                  {LEVELS.map((l) => (
                    <button
                      key={l.key}
                      onClick={() => set("skill_level", form.skill_level === l.key ? "" : l.key)}
                      className="p-3 rounded-2xl text-sm font-semibold transition-all"
                      style={{
                        background: form.skill_level === l.key ? "var(--brand-green)" : "var(--dark-card)",
                        border: form.skill_level === l.key ? "2px solid var(--brand-green)" : "1px solid var(--dark-border)",
                        color: form.skill_level === l.key ? "#0F0F0F" : "var(--text-secondary)",
                      }}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span style={labelStyle}>Participants max</span>
                <div className="flex items-center gap-3">
                  <button onClick={() => set("max_participants", Math.max(2, form.max_participants - 1))} className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold" style={{ background: "var(--dark-card)", color: "var(--text-primary)" }}>−</button>
                  <span className="flex-1 text-center font-display font-bold text-2xl" style={{ color: "var(--brand-green)" }}>{form.max_participants}</span>
                  <button onClick={() => set("max_participants", Math.min(20, form.max_participants + 1))} className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold" style={{ background: "var(--dark-card)", color: "var(--text-primary)" }}>+</button>
                </div>
              </div>

              <div>
                <span style={labelStyle}>Filtre par genre (optionnel)</span>
                <div className="flex gap-2">
                  {[
                    { key: "", label: "Tout le monde" },
                    { key: "female", label: "♀ Femmes" },
                    { key: "male", label: "♂ Hommes" },
                  ].map((g) => (
                    <button
                      key={g.key}
                      onClick={() => set("gender_filter", g.key)}
                      className="flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all"
                      style={{
                        background: form.gender_filter === g.key ? "var(--brand-green)" : "var(--dark-card)",
                        border: form.gender_filter === g.key ? "2px solid var(--brand-green)" : "1px solid var(--dark-border)",
                        color: form.gender_filter === g.key ? "#0F0F0F" : "var(--text-secondary)",
                      }}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Récap */}
              <div className="p-4 rounded-2xl" style={{ background: "rgba(200,241,53,0.06)", border: "1px solid rgba(200,241,53,0.2)" }}>
                <p className="text-xs font-semibold mb-2" style={{ color: "var(--brand-green)" }}>Récapitulatif</p>
                <p className="text-sm font-bold mb-1" style={{ color: "var(--text-primary)" }}>{form.title}</p>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {SPORTS.find(s => s.key === form.sport)?.emoji} {form.date} à {form.time} · {form.meeting_point}
                </p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="flex-1 h-12 rounded-2xl font-semibold" style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)", color: "var(--text-primary)" }}>
                  ← Retour
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 h-12 rounded-2xl font-bold active:scale-95 disabled:opacity-60"
                  style={{ background: "var(--brand-green)", color: "#0F0F0F" }}
                >
                  {loading ? "Création..." : "🚀 Publier"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

interface Props {
  outingId: string;
  reviewedId: string;
  reviewedName: string;
  onClose: () => void;
  onDone: () => void;
}

export default function RatingModal({ outingId, reviewedId, reviewedName, onClose, onDone }: Props) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const labels = ["", "Décevant", "Moyen", "Bien", "Super", "Excellent !"];

  const handleSubmit = async () => {
    if (rating === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outing_id: outingId, reviewed_id: reviewedId, rating, comment }),
      });
      if (!res.ok) throw new Error();
      onDone();
    } catch {
      alert("Erreur lors de la notation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-[480px] rounded-t-3xl p-5 pb-10"
        style={{ background: "var(--dark-bg)", border: "1px solid var(--dark-border)" }}
      >
        <div className="w-10 h-1 rounded-full mx-auto mb-5" style={{ background: "var(--dark-border)" }} />

        <div className="text-center mb-6">
          <p className="text-sm mb-1" style={{ color: "var(--text-secondary)" }}>
            Comment était ta sortie avec
          </p>
          <h3 className="font-display text-xl font-bold" style={{ color: "var(--text-primary)" }}>
            {reviewedName} ?
          </h3>
        </div>

        {/* Stars */}
        <div className="flex justify-center gap-3 mb-3">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              onMouseEnter={() => setHover(s)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(s)}
              className="transition-transform active:scale-90"
              style={{ transform: (hover || rating) >= s ? "scale(1.2)" : "scale(1)" }}
            >
              <svg width="36" height="36" viewBox="0 0 24 24"
                fill={(hover || rating) >= s ? "#C8F135" : "none"}
                stroke={(hover || rating) >= s ? "#C8F135" : "var(--dark-border)"}
                strokeWidth="1.5"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </button>
          ))}
        </div>

        <p className="text-center text-sm font-semibold mb-5 h-5" style={{ color: "var(--brand-green)" }}>
          {labels[hover || rating]}
        </p>

        {/* Badge info */}
        <div className="flex items-start gap-2.5 p-3 rounded-2xl mb-4" style={{ background: "rgba(200,241,53,0.06)", border: "1px solid rgba(200,241,53,0.15)" }}>
          <span className="text-lg shrink-0">🏅</span>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Les utilisateurs avec <strong style={{ color: "var(--brand-green)" }}>5+ sorties et une note ≥ 4.5★</strong> obtiennent le badge <strong style={{ color: "#FFD700" }}>Confiance</strong>.
          </p>
        </div>

        <textarea
          placeholder="Un commentaire ? (optionnel)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full mb-4 p-3 rounded-2xl text-sm resize-none"
          rows={3}
          style={{
            background: "var(--dark-card)",
            border: "1px solid var(--dark-border)",
            color: "var(--text-primary)",
            outline: "none",
          }}
        />

        <button
          onClick={handleSubmit}
          disabled={rating === 0 || loading}
          className="w-full h-12 rounded-2xl font-bold transition-all active:scale-95 disabled:opacity-50"
          style={{ background: rating > 0 ? "var(--brand-green)" : "var(--dark-border)", color: rating > 0 ? "#0F0F0F" : "var(--text-muted)" }}
        >
          {loading ? "Envoi..." : "Valider ma note ✓"}
        </button>
      </div>
    </div>
  );
}

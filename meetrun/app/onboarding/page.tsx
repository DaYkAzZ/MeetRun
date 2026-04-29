"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Sport, SkillLevel } from "@/lib/types";

const SPORTS: {
  key: Sport;
  emoji: string;
  label: string;
  description: string;
}[] = [
  {
    key: "running",
    emoji: "🏃",
    label: "Course à pied",
    description: "Sprint, trail, route",
  },
  {
    key: "cycling",
    emoji: "🚴",
    label: "Vélo",
    description: "Route, VTT, gravel",
  },
  {
    key: "hiking",
    emoji: "🥾",
    label: "Randonnée",
    description: "Montagne, sentiers",
  },
  {
    key: "walking",
    emoji: "🚶",
    label: "Marche",
    description: "Balade, citywalking",
  },
  {
    key: "swimming",
    emoji: "🏊",
    label: "Natation",
    description: "Piscine, eau libre",
  },
];

const LEVELS: {
  key: SkillLevel;
  emoji: string;
  label: string;
  description: string;
}[] = [
  {
    key: "beginner",
    emoji: "🌱",
    label: "Débutant",
    description: "Je commence tout juste",
  },
  {
    key: "intermediate",
    emoji: "🔥",
    label: "Intermédiaire",
    description: "Je pratique régulièrement",
  },
  {
    key: "advanced",
    emoji: "⚡",
    label: "Avancé",
    description: "Je maîtrise bien",
  },
  {
    key: "expert",
    emoji: "🏆",
    label: "Expert",
    description: "Je suis très compétitif",
  },
];

interface AddressSuggestion {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [sport, setSport] = useState<Sport | null>(null);
  const [level, setLevel] = useState<SkillLevel | null>(null);
  const [city, setCity] = useState("");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout>();

  const handleCityChange = async (value: string) => {
    setCity(value);
    setShowSuggestions(true);

    // Clear existing timeout
    if (searchTimeout) clearTimeout(searchTimeout);

    // Debounce the search
    const timeout = setTimeout(async () => {
      if (value.length < 2) {
        setSuggestions([]);
        return;
      }

      try {
        const res = await fetch(
          `/api/address-suggestions?q=${encodeURIComponent(value)}`,
        );
        const data = await res.json();
        setSuggestions(data.suggestions || []);
      } catch (error) {
        console.error("Address search error:", error);
        setSuggestions([]);
      }
    }, 300);

    setSearchTimeout(timeout);
  };

  const selectSuggestion = (suggestion: AddressSuggestion) => {
    setCity(suggestion.name);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleComplete = async () => {
    if (!sport || !level || !city.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sport, level, city: city.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save onboarding");
      }

      router.push("/feed");
    } catch (error) {
      console.error("Onboarding error:", error);
      alert(
        `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
      setLoading(false);
    }
  };

  const progress = (step / 3) * 100;

  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ background: "var(--dark-bg)" }}
    >
      {/* Header avec progress bar */}
      <div className="sticky top-0 z-50 pt-6 px-5 pb-4">
        <div className="mb-3 flex items-center justify-between">
          <h2
            className="font-display font-bold text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            Customize your experience
          </h2>
          <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
            {step}/3
          </span>
        </div>
        <div className="h-1.5 bg-black/30 rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, background: "var(--brand-green)" }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-5 py-6 overflow-y-auto">
        {/* Step 1: Sport Selection */}
        {step === 1 && (
          <div className="animate-slide-up">
            <div className="mb-8">
              <p
                className="text-sm font-medium mb-2"
                style={{ color: "var(--brand-green)" }}
              >
                Étape 1
              </p>
              <h1
                className="font-display text-3xl font-bold leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Quel est ton sport préféré?
              </h1>
              <p
                className="text-sm mt-2"
                style={{ color: "var(--text-secondary)" }}
              >
                Sélectionne celui qui te correspond le plus
              </p>
            </div>

            <div className="space-y-3 mb-8">
              {SPORTS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSport(s.key)}
                  className="w-full p-4 rounded-2xl transition-all duration-200 flex items-center gap-3 group cursor-pointer"
                  style={{
                    background:
                      sport === s.key
                        ? "var(--brand-green)"
                        : "var(--dark-card)",
                    border:
                      sport === s.key
                        ? "2px solid var(--brand-green)"
                        : "1px solid var(--dark-border)",
                    color: sport === s.key ? "#0F0F0F" : "var(--text-primary)",
                  }}
                >
                  <span className="text-3xl">{s.emoji}</span>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-sm">{s.label}</div>
                    <div className="text-xs opacity-75">{s.description}</div>
                  </div>
                  {sport === s.key && <span className="text-lg">✓</span>}
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!sport}
              className="w-full h-12 rounded-2xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50"
              style={{
                background: sport ? "var(--brand-green)" : "var(--dark-border)",
                color: sport ? "#0F0F0F" : "var(--text-muted)",
              }}
            >
              Continuer
            </button>
          </div>
        )}

        {/* Step 2: Level Selection */}
        {step === 2 && (
          <div className="animate-slide-up">
            <div className="mb-8">
              <p
                className="text-sm font-medium mb-2"
                style={{ color: "var(--brand-green)" }}
              >
                Étape 2
              </p>
              <h1
                className="font-display text-3xl font-bold leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Quel est ton niveau?
              </h1>
              <p
                className="text-sm mt-2"
                style={{ color: "var(--text-secondary)" }}
              >
                Cela aide à te proposer des sorties adaptées
              </p>
            </div>

            <div className="space-y-3 mb-8">
              {LEVELS.map((l) => (
                <button
                  key={l.key}
                  onClick={() => setLevel(l.key)}
                  className="w-full p-4 rounded-2xl transition-all duration-200 flex items-center gap-3 cursor-pointer"
                  style={{
                    background:
                      level === l.key
                        ? "var(--brand-green)"
                        : "var(--dark-card)",
                    border:
                      level === l.key
                        ? "2px solid var(--brand-green)"
                        : "1px solid var(--dark-border)",
                    color: level === l.key ? "#0F0F0F" : "var(--text-primary)",
                  }}
                >
                  <span className="text-3xl">{l.emoji}</span>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-sm">{l.label}</div>
                    <div className="text-xs opacity-75">{l.description}</div>
                  </div>
                  {level === l.key && <span className="text-lg">✓</span>}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 h-12 rounded-2xl font-semibold transition-all"
                style={{
                  background: "var(--dark-card)",
                  border: "1px solid var(--dark-border)",
                  color: "var(--text-primary)",
                }}
              >
                Retour
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!level}
                className="flex-1 h-12 rounded-2xl font-semibold transition-all active:scale-95 disabled:opacity-50"
                style={{
                  background: level
                    ? "var(--brand-green)"
                    : "var(--dark-border)",
                  color: level ? "#0F0F0F" : "var(--text-muted)",
                }}
              >
                Continuer
              </button>
            </div>
          </div>
        )}

        {/* Step 3: City Selection */}
        {step === 3 && (
          <div className="animate-slide-up">
            <div className="mb-8">
              <p
                className="text-sm font-medium mb-2"
                style={{ color: "var(--brand-green)" }}
              >
                Étape 3
              </p>
              <h1
                className="font-display text-3xl font-bold leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Où pratiques-tu?
              </h1>
              <p
                className="text-sm mt-2"
                style={{ color: "var(--text-secondary)" }}
              >
                Dis-nous ta ville ou région
              </p>
            </div>

            <div className="mb-8 relative">
              <input
                type="text"
                placeholder="Paris, Lyon, Alpes..."
                value={city}
                onChange={(e) => handleCityChange(e.target.value)}
                onFocus={() => city.length >= 2 && setShowSuggestions(true)}
                className="w-full px-4 py-3 rounded-2xl text-sm transition-all"
                style={{
                  background: "var(--dark-card)",
                  border: city
                    ? "2px solid var(--brand-green)"
                    : "1px solid var(--dark-border)",
                  color: "var(--text-primary)",
                }}
              />

              {/* Autocomplete suggestions */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-50"
                  style={{
                    background: "var(--dark-card)",
                    border: "1px solid var(--dark-border)",
                  }}
                >
                  {suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectSuggestion(suggestion)}
                      className="w-full px-4 py-3 text-left text-sm hover:opacity-80 transition-opacity border-b border-black/20 last:border-b-0"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <div className="font-semibold">{suggestion.name}</div>
                      <div
                        className="text-xs mt-0.5"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {suggestion.displayName}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <p
                className="text-xs mt-3"
                style={{ color: "var(--text-secondary)" }}
              >
                💡 Astuce: Plus tu seras précis, meilleures seront tes
                suggestions!
              </p>
            </div>

            {/* Info cards */}
            <div className="space-y-3 mb-8">
              <div
                className="p-4 rounded-2xl flex gap-3"
                style={{
                  background: "rgba(200, 241, 53, 0.08)",
                  border: "1px solid rgba(200, 241, 53, 0.2)",
                }}
              >
                <span className="text-xl shrink-0">🎯</span>
                <div
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <div
                    className="font-semibold"
                    style={{ color: "var(--brand-green)" }}
                  >
                    Sorties pertinentes
                  </div>
                  <div className="text-xs mt-1">
                    On te proposera les meilleures sorties près de toi
                  </div>
                </div>
              </div>
              <div
                className="p-4 rounded-2xl flex gap-3"
                style={{
                  background: "rgba(200, 241, 53, 0.08)",
                  border: "1px solid rgba(200, 241, 53, 0.2)",
                }}
              >
                <span className="text-xl shrink-0">👥</span>
                <div
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <div
                    className="font-semibold"
                    style={{ color: "var(--brand-green)" }}
                  >
                    Sportifs de ton niveau
                  </div>
                  <div className="text-xs mt-1">
                    Connecte-toi avec des gens comme toi
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 h-12 rounded-2xl font-semibold transition-all"
                style={{
                  background: "var(--dark-card)",
                  border: "1px solid var(--dark-border)",
                  color: "var(--text-primary)",
                }}
              >
                Retour
              </button>
              <button
                onClick={handleComplete}
                disabled={!city.trim() || loading}
                className="flex-1 h-12 rounded-2xl font-semibold transition-all active:scale-95 disabled:opacity-50"
                style={{
                  background:
                    city.trim() && !loading
                      ? "var(--brand-green)"
                      : "var(--dark-border)",
                  color:
                    city.trim() && !loading ? "#0F0F0F" : "var(--text-muted)",
                }}
              >
                {loading ? "Sauvegarde..." : "Commencer l'aventure 🚀"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

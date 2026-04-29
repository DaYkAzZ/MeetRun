import { auth } from "@/lib/auth";
import SwipeFeed from "@/components/ui/SwipeFeed";

export default async function FeedPage() {
  const session = await auth();

  // Données mock pour la V1
  const mockOutings = [
    {
      id: "1",
      sport: "running" as const,
      title: "Trail matinal en forêt",
      creator: {
        name: "Sophie M.",
        avatar_url: null,
        verified: true,
        gender: "female" as const,
      },
      date: "Demain",
      time: "07:00",
      duration_minutes: 60,
      distance_km: 8,
      meeting_point: "Forêt de Saint-Germain",
      skill_level: "intermediate" as const,
      gender_filter: "female" as const,
      current_participants: 1,
      max_participants: 3,
    },
    {
      id: "2",
      sport: "cycling" as const,
      title: "Sortie vélo route — cols du Vercors",
      creator: {
        name: "Thomas R.",
        avatar_url: null,
        verified: true,
        gender: "male" as const,
      },
      date: "Samedi",
      time: "08:30",
      duration_minutes: 180,
      distance_km: 65,
      meeting_point: "Place de la mairie, Villard",
      skill_level: "advanced" as const,
      gender_filter: undefined,
      current_participants: 2,
      max_participants: 5,
    },
    {
      id: "3",
      sport: "hiking" as const,
      title: "Rando familiale — tour du lac",
      creator: {
        name: "Marie & Luc",
        avatar_url: null,
        verified: false,
        gender: "other" as const,
      },
      date: "Dimanche",
      time: "09:00",
      duration_minutes: 120,
      distance_km: 12,
      meeting_point: "Parking du lac de Paladru",
      skill_level: "beginner" as const,
      gender_filter: undefined,
      current_participants: 3,
      max_participants: 8,
    },
  ];

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-8 pb-4">
        <div>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Bonjour,{" "}
            <span style={{ color: "var(--brand-green)" }}>
              {session?.user?.name?.split(" ")[0] ?? "Sportif"} 👋
            </span>
          </p>
          <h1
            className="font-display text-2xl font-bold mt-0.5"
            style={{ color: "var(--text-primary)" }}
          >
            Sorties près de toi
          </h1>
        </div>
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
          style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
        >
          {session?.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <span style={{ color: "var(--text-secondary)" }} className="text-sm font-bold">
              {session?.user?.name?.[0] ?? "?"}
            </span>
          )}
        </div>
      </div>

      {/* Filtres sports */}
      <div className="flex gap-2 px-5 pb-4 overflow-x-auto no-scrollbar">
        {[
          { emoji: "🔥", label: "Tout" },
          { emoji: "🏃", label: "Course" },
          { emoji: "🚴", label: "Vélo" },
          { emoji: "🥾", label: "Rando" },
          { emoji: "🏊", label: "Natation" },
        ].map((f, i) => (
          <button
            key={f.label}
            className="sport-badge shrink-0 transition-all"
            style={
              i === 0
                ? {
                    background: "var(--brand-green)",
                    color: "#0F0F0F",
                    borderColor: "var(--brand-green)",
                    fontWeight: 700,
                  }
                : {}
            }
          >
            {f.emoji} {f.label}
          </button>
        ))}
      </div>

      {/* Swipe zone */}
      <SwipeFeed outings={mockOutings} />
    </div>
  );
}

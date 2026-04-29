export default function SortiesPage() {
  const mockSorties = [
    {
      id: "1",
      sport: "🏃",
      title: "Trail matinal en forêt",
      date: "Demain · 07:00",
      participants: "1/3",
      status: "open",
      role: "creator",
    },
  ];

  return (
    <div className="px-5 pt-8 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1
          className="font-display text-2xl font-bold"
          style={{ color: "var(--text-primary)" }}
        >
          Mes sorties
        </h1>
        <button
          className="btn-primary h-9 px-4 text-sm gap-1.5"
        >
          + Créer
        </button>
      </div>

      {/* Tabs */}
      <div
        className="flex p-1 rounded-xl mb-5 gap-1"
        style={{ background: "var(--dark-card)" }}
      >
        {["À venir", "En attente", "Passées"].map((tab, i) => (
          <button
            key={tab}
            className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
            style={
              i === 0
                ? { background: "var(--brand-green)", color: "#0F0F0F" }
                : { color: "var(--text-secondary)" }
            }
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Empty state ou liste */}
      {mockSorties.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <span className="text-4xl mb-4">🏃</span>
          <h3
            className="font-display text-lg font-bold mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            Pas encore de sortie
          </h3>
          <p className="text-sm max-w-xs" style={{ color: "var(--text-secondary)" }}>
            Crée ta première sortie ou swipe pour rejoindre celle d&apos;un autre sportif.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {mockSorties.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-2xl"
              style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{s.sport}</span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-semibold"
                    style={{
                      background: "rgba(200,241,53,0.1)",
                      color: "var(--brand-green)",
                      border: "1px solid rgba(200,241,53,0.2)",
                    }}
                  >
                    {s.role === "creator" ? "Organisateur" : "Participant"}
                  </span>
                </div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {s.participants} participants
                </span>
              </div>
              <h3
                className="font-display font-semibold mb-1"
                style={{ color: "var(--text-primary)" }}
              >
                {s.title}
              </h3>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                {s.date}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

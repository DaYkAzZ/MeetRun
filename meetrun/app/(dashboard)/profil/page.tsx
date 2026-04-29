import { auth } from "@/lib/auth";

export default async function ProfilPage() {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="px-5 pt-8 pb-6">
      {/* Header */}
      <h1
        className="font-display text-2xl font-bold mb-6"
        style={{ color: "var(--text-primary)" }}
      >
        Mon profil
      </h1>

      {/* Avatar + Infos */}
      <div
        className="flex items-center gap-4 p-5 rounded-2xl mb-4"
        style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
      >
        <div
          className="w-16 h-16 rounded-full overflow-hidden shrink-0 flex items-center justify-center"
          style={{ background: "var(--dark-card-2)", border: "2px solid var(--brand-green)" }}
        >
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="font-display text-2xl font-bold" style={{ color: "var(--brand-green)" }}>
              {user?.name?.[0] ?? "?"}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h2
              className="font-display font-bold text-lg truncate"
              style={{ color: "var(--text-primary)" }}
            >
              {user?.name ?? "Sportif MeetRun"}
            </h2>
            <span
              className="text-xs px-2 py-0.5 rounded-full shrink-0"
              style={{ background: "rgba(200,241,53,0.1)", color: "var(--brand-green)", border: "1px solid rgba(200,241,53,0.3)" }}
            >
              ✓ Google
            </span>
          </div>
          <p className="text-sm truncate" style={{ color: "var(--text-secondary)" }}>
            {user?.email}
          </p>
        </div>
      </div>

      {/* Verification banner */}
      <div
        className="flex items-center gap-3 p-4 rounded-2xl mb-6"
        style={{ background: "rgba(200,241,53,0.06)", border: "1px solid rgba(200,241,53,0.2)" }}
      >
        <span className="text-2xl">🛡️</span>
        <div className="flex-1">
          <p className="text-sm font-semibold" style={{ color: "var(--brand-green)" }}>
            Vérifie ton identité
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
            Augmente la confiance et l&apos;accès aux sorties privées
          </p>
        </div>
        <button
          className="text-xs font-bold px-3 py-1.5 rounded-xl shrink-0"
          style={{ background: "var(--brand-green)", color: "#0F0F0F" }}
        >
          Vérifier
        </button>
      </div>

      {/* Sports section */}
      <h3
        className="font-display font-semibold text-sm mb-3 uppercase tracking-wider"
        style={{ color: "var(--text-muted)" }}
      >
        Mes sports
      </h3>
      <div
        className="p-4 rounded-2xl mb-4 flex items-center justify-between"
        style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏃</span>
          <div>
            <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
              Course à pied
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Intermédiaire · ~5:30/km
            </p>
          </div>
        </div>
        <span style={{ color: "var(--text-muted)" }}>›</span>
      </div>

      <button
        className="w-full h-12 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 mb-6"
        style={{ background: "var(--dark-card)", border: "1px dashed var(--dark-border)", color: "var(--text-secondary)" }}
      >
        + Ajouter un sport
      </button>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { value: "0", label: "Sorties" },
          { value: "0", label: "km parcourus" },
          { value: "–", label: "Note moy." },
        ].map((s) => (
          <div
            key={s.label}
            className="p-3 rounded-2xl text-center"
            style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
          >
            <div className="font-display font-bold text-lg" style={{ color: "var(--brand-green)" }}>
              {s.value}
            </div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Settings */}
      <h3
        className="font-display font-semibold text-sm mb-3 uppercase tracking-wider"
        style={{ color: "var(--text-muted)" }}
      >
        Paramètres
      </h3>
      <div
        className="rounded-2xl overflow-hidden mb-6"
        style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
      >
        {[
          { icon: "📍", label: "Ma zone géographique" },
          { icon: "🔔", label: "Notifications" },
          { icon: "🔒", label: "Confidentialité & Sécurité" },
          { icon: "❓", label: "Aide & Support" },
        ].map((item, i, arr) => (
          <button
            key={item.label}
            className="w-full flex items-center gap-3 px-4 py-3.5 text-left"
            style={{
              borderBottom: i < arr.length - 1 ? "1px solid var(--dark-border)" : "none",
              color: "var(--text-primary)",
            }}
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-sm flex-1">{item.label}</span>
            <span style={{ color: "var(--text-muted)" }}>›</span>
          </button>
        ))}
      </div>

      {/* Logout */}
      <form action="/api/auth/signout" method="POST">
        <button
          type="submit"
          className="w-full h-12 rounded-2xl text-sm font-semibold"
          style={{ background: "var(--dark-card)", color: "var(--accent-red)", border: "1px solid var(--dark-border)" }}
        >
          Se déconnecter
        </button>
      </form>
    </div>
  );
}

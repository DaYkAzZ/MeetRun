import Link from "next/link";

const sports = [
  { emoji: "🏃", label: "Course" },
  { emoji: "🚴", label: "Vélo" },
  { emoji: "🥾", label: "Rando" },
  { emoji: "🏊", label: "Natation" },
];

export default function LandingPage() {
  return (
    <div className="app-container">
      {/* Hero */}
      <section className="relative min-h-dvh flex flex-col overflow-hidden">
        {/* Background gradient orb */}
        <div
          className="absolute top-[-80px] right-[-80px] w-[300px] h-[300px] rounded-full opacity-20 blur-3xl pointer-events-none"
          style={{ background: "var(--brand-green)" }}
        />
        <div
          className="absolute bottom-[200px] left-[-60px] w-[200px] h-[200px] rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: "var(--brand-green)" }}
        />

        {/* Nav */}
        <header className="flex items-center justify-between px-6 pt-8 pb-4">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full animate-pulse-green"
              style={{ background: "var(--brand-green)" }}
            />
            <span
              className="font-display text-xl font-800 tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              MeetRun
            </span>
          </div>
          <Link
            href="/login"
            className="text-sm font-medium px-4 py-2 rounded-full border"
            style={{ borderColor: "var(--dark-border)", color: "var(--text-secondary)" }}
          >
            Se connecter
          </Link>
        </header>

        {/* Hero content */}
        <div className="flex-1 flex flex-col justify-center px-6 pb-8 animate-slide-up">
          {/* Sport tags */}
          <div className="flex gap-2 mb-8 flex-wrap">
            {sports.map((s) => (
              <span key={s.label} className="sport-badge">
                {s.emoji} {s.label}
              </span>
            ))}
          </div>

          {/* Headline */}
          <h1
            className="font-display text-5xl font-bold leading-tight mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Trouve tes
            <br />
            <span style={{ color: "var(--brand-green)" }}>partenaires</span>
            <br />
            de sport.
          </h1>

          <p className="text-base leading-relaxed mb-10 max-w-xs" style={{ color: "var(--text-secondary)" }}>
            La première app pour connecter les sportifs ruraux. Pas de club, pas de piste — juste toi, la nature et les bonnes personnes.
          </p>

          {/* CTA */}
          <Link href="/login" className="btn-primary h-14 text-base font-bold w-full mb-4">
            Commencer gratuitement
          </Link>

          <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
            Connexion en 10 secondes via Google
          </p>
        </div>

        {/* Stats strip */}
        <div
          className="mx-4 mb-6 rounded-2xl p-5 grid grid-cols-3 gap-4"
          style={{ background: "var(--dark-card)" }}
        >
          {[
            { value: "100%", label: "Gratuit" },
            { value: "Vérifiés", label: "Profils" },
            { value: "Rural", label: "Focus" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div
                className="font-display text-lg font-bold"
                style={{ color: "var(--brand-green)" }}
              >
                {stat.value}
              </div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-12">
        <h2
          className="font-display text-2xl font-bold mb-8"
          style={{ color: "var(--text-primary)" }}
        >
          Comment ça marche ?
        </h2>

        <div className="flex flex-col gap-4">
          {[
            {
              step: "01",
              title: "Crée ton profil",
              desc: "Ton sport, ton niveau, ta zone — prêt en 2 minutes.",
            },
            {
              step: "02",
              title: "Swipe les sorties",
              desc: "Des sorties près de chez toi apparaissent. Swipe à droite pour rejoindre.",
            },
            {
              step: "03",
              title: "Confirme & pars",
              desc: "La personne accepte. Vous recevez les détails. You go.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="flex gap-4 p-4 rounded-2xl"
              style={{ background: "var(--dark-card)" }}
            >
              <span
                className="font-display text-3xl font-bold leading-none shrink-0"
                style={{ color: "var(--brand-green)", opacity: 0.6 }}
              >
                {item.step}
              </span>
              <div>
                <h3
                  className="font-display font-semibold mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Safety section */}
      <section
        className="mx-4 mb-8 rounded-2xl p-6"
        style={{ background: "var(--dark-card)", border: "1px solid var(--dark-border)" }}
      >
        <div
          className="text-2xl mb-3"
          style={{ color: "var(--brand-green)" }}
        >
          🛡️
        </div>
        <h3
          className="font-display text-lg font-bold mb-2"
          style={{ color: "var(--text-primary)" }}
        >
          Ta sécurité, notre priorité
        </h3>
        <ul className="flex flex-col gap-2">
          {[
            "Profils vérifiés avec photo d'identité",
            "Filtre par genre pour les sorties",
            "Système de notation après chaque sortie",
            "Signalement et modération active",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              <span style={{ color: "var(--brand-green)" }}>✓</span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Final CTA */}
      <div className="px-6 pb-16 text-center">
        <Link href="/login" className="btn-primary h-14 text-base w-full mb-4">
          Rejoindre MeetRun →
        </Link>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Disponible sur navigateur · iOS et Android bientôt
        </p>
      </div>
    </div>
  );
}

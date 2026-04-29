"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    await signIn("google", { callbackUrl: "/auth-callback" });
  };

  return (
    <div className="app-container min-h-dvh flex flex-col relative overflow-hidden">
      {/* Background orbs */}
      <div
        className="absolute top-[-100px] right-[-80px] w-[280px] h-[280px] rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: "var(--brand-green)" }}
      />
      <div
        className="absolute bottom-[100px] left-[-60px] w-[200px] h-[200px] rounded-full opacity-8 blur-3xl pointer-events-none"
        style={{ background: "var(--brand-green)" }}
      />

      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-8 pb-4">
        <Link href="/" className="flex items-center gap-2">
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
        </Link>
      </header>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center px-6 pb-12 animate-slide-up">
        <div className="mb-10">
          <p
            className="text-sm font-medium mb-3"
            style={{ color: "var(--brand-green)" }}
          >
            Bienvenue 👋
          </p>
          <h1
            className="font-display text-4xl font-bold leading-tight mb-3"
            style={{ color: "var(--text-primary)" }}
          >
            Rejoins la
            <br />
            communauté
          </h1>
          <p className="text-base" style={{ color: "var(--text-secondary)" }}>
            Connecte-toi pour trouver tes partenaires de sport près de chez toi.
          </p>
        </div>

        {/* OAuth Button */}
        <div className="flex flex-col gap-3">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="relative flex items-center justify-center gap-3 h-14 rounded-2xl font-semibold text-base transition-all duration-200 active:scale-95 disabled:opacity-60"
            style={{
              background: "var(--dark-card)",
              border: "1px solid var(--dark-border)",
              color: "var(--text-primary)",
            }}
          >
            {loading ? (
              <svg
                className="animate-spin w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            ) : (
              <>
                <GoogleIcon />
                Continuer avec Google
              </>
            )}
          </button>
        </div>

        {/* Divider + info */}
        <div
          className="mt-8 pt-6"
          style={{ borderTop: "1px solid var(--dark-border)" }}
        >
          <p
            className="text-xs text-center leading-relaxed"
            style={{ color: "var(--text-muted)" }}
          >
            En continuant, tu acceptes nos{" "}
            <span
              className="underline cursor-pointer"
              style={{ color: "var(--text-secondary)" }}
            >
              Conditions d&apos;utilisation
            </span>{" "}
            et notre{" "}
            <span
              className="underline cursor-pointer"
              style={{ color: "var(--text-secondary)" }}
            >
              Politique de confidentialité
            </span>
            .
          </p>
        </div>

        {/* Safety badge */}
        <div
          className="mt-6 flex items-center gap-3 p-4 rounded-2xl"
          style={{
            background: "var(--dark-card-2)",
            border: "1px solid var(--dark-border)",
          }}
        >
          <span className="text-xl">🛡️</span>
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Sécurité avant tout
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: "var(--text-secondary)" }}
            >
              Profils vérifiés · Filtre par genre · Notation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

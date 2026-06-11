"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn("google", {
        callbackUrl: "/auth-callback",
      });
    } catch (error) {
      console.error("Login error:", error);
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-dvh flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--dark-bg)" }}
    >
      <div className="text-center">
        <div className="mb-8">
          <h1
            className="text-3xl font-bold font-display mb-2"
            style={{ color: "var(--brand-green)" }}
          >
            MeetRun
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Trouve des sportifs près de chez toi
          </p>
        </div>

        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="btn-primary px-8 py-3 text-lg font-semibold w-full max-w-sm"
        >
          {isLoading ? "Connexion en cours..." : "Se connecter avec Google"}
        </button>

        <p className="mt-6 text-sm" style={{ color: "var(--text-muted)" }}>
          En continuant, tu acceptes nos conditions d'utilisation
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function AuthCallbackPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
      return;
    }

    const checkAndRedirect = async () => {
      try {
        const res = await fetch("/api/check-onboarding");
        if (!res.ok) throw new Error("Failed to check onboarding");

        const { onboarded } = await res.json();
        router.push(onboarded ? "/feed" : "/onboarding");
      } catch (error) {
        console.error("Redirect error:", error);
        // Default to onboarding for safety
        router.push("/onboarding");
      }
    };

    checkAndRedirect();
  }, [session, status, router]);

  return (
    <div
      className="min-h-dvh flex items-center justify-center"
      style={{ background: "var(--dark-bg)" }}
    >
      <div className="text-center">
        <div className="mb-4 flex justify-center">
          <svg
            className="animate-spin w-8 h-8"
            style={{ color: "var(--brand-green)" }}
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
        </div>
        <p style={{ color: "var(--text-secondary)" }}>
          Redirection en cours...
        </p>
      </div>
    </div>
  );
}

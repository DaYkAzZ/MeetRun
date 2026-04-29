"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function AuthRedirectWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user) {
      const checkOnboarding = async () => {
        try {
          const res = await fetch("/api/check-onboarding");
          const data = await res.json();

          if (data.onboarded) {
            router.push("/feed");
          } else {
            router.push("/onboarding");
          }
        } catch (error) {
          console.error("Failed to check onboarding:", error);
          router.push("/onboarding");
        }
      };

      // Small delay to let session fully settle
      const timer = setTimeout(checkOnboarding, 1000);
      return () => clearTimeout(timer);
    }
  }, [session, router]);

  return <>{children}</>;
}

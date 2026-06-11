import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import type { Sport, SkillLevel } from "@/lib/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // ── 1. Session ──────────────────────────────────────────────
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userEmail = session.user.email;

    // ── 2. Body ─────────────────────────────────────────────────
    const body = await request.json();
    const { sport, level, city } = body as {
      sport: Sport;
      level: SkillLevel;
      city: string;
    };

    if (!sport || !level || !city?.trim()) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const client = supabaseAdmin();

    // ── 3. UPDATE user par email ─────────────────────────────────
    // L'user a déjà été créé dans le signIn callback de auth.ts.
    // Ici on met juste à jour city + onboarded.
    const { data: updatedUser, error: updateErr } = await client
      .from("users")
      .update({
        city: city.trim(),
        onboarded: true,
        updated_at: new Date().toISOString(),
      })
      .eq("email", userEmail)
      .select("id")
      .single();

    if (updateErr || !updatedUser) {
      console.error("[Onboarding] Update error:", updateErr?.message);

      // L'user n'existe pas encore (edge case: signIn callback a échoué)
      // On fait un insert complet en fallback
      const { data: insertedUser, error: insertErr } = await client
        .from("users")
        .insert({
          email: userEmail,
          name: session.user.name ?? "Utilisateur",
          avatar_url: session.user.image ?? null,
          city: city.trim(),
          onboarded: true,
        })
        .select("id")
        .single();

      if (insertErr || !insertedUser) {
        console.error("[Onboarding] Insert fallback error:", insertErr?.message);
        return NextResponse.json(
          { error: "Failed to save user", details: insertErr?.message },
          { status: 500 }
        );
      }

      // Upsert sport avec l'id du nouvel user
      await client.from("user_sports").upsert(
        { user_id: insertedUser.id, sport, skill_level: level },
        { onConflict: "user_id,sport" }
      );

      return NextResponse.json({ success: true });
    }

    // ── 4. Upsert sport ─────────────────────────────────────────
    const { error: sportErr } = await client.from("user_sports").upsert(
      { user_id: updatedUser.id, sport, skill_level: level },
      { onConflict: "user_id,sport" }
    );

    if (sportErr) {
      // Non bloquant — on log juste
      console.warn("[Onboarding] Sport upsert:", sportErr.code, sportErr.message);
    }

    console.log("[Onboarding] ✅ Success:", userEmail);
    return NextResponse.json({ success: true });

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[Onboarding] Unexpected:", msg);
    return NextResponse.json(
      { error: "Internal server error", details: msg },
      { status: 500 }
    );
  }
}

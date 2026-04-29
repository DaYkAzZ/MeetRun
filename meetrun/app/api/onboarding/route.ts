import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import type { Sport, SkillLevel } from "@/lib/types";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || !session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sport, level, city } = (await request.json()) as {
      sport: Sport;
      level: SkillLevel;
      city: string;
    };

    if (!sport || !level || !city) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const client = supabaseAdmin();

    // First, ensure user exists (create if not)
    const { error: upsertError } = await client.from("users").upsert(
      {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name || "User",
        avatar_url: session.user.image,
        city,
        onboarded: true,
      },
      { onConflict: "id" },
    );

    if (upsertError) {
      console.error("Upsert user error:", upsertError);
      throw upsertError;
    }

    // Create user_sport entry
    const { error: sportError } = await client.from("user_sports").insert({
      user_id: session.user.id,
      sport,
      skill_level: level,
    });

    if (sportError && sportError.code !== "23505") {
      // 23505 = unique violation, which is fine if already exists
      console.error("Insert sport error:", sportError);
      throw sportError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: String(error) },
      { status: 500 },
    );
  }
}

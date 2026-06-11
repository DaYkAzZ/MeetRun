import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      sport, title, description, date, time,
      duration_minutes, distance_km, meeting_point,
      max_participants, skill_level, gender_filter, cover_photo_url,
    } = body;

    if (!sport || !title || !date || !time || !meeting_point) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const client = supabaseAdmin();

    // Récupère l'id user depuis Supabase
    const { data: user, error: userErr } = await client
      .from("users")
      .select("id")
      .eq("email", session.user.email)
      .single();

    if (userErr || !user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { data: outing, error } = await client
      .from("outings")
      .insert({
        creator_id: user.id,
        sport, title, description, date, time,
        duration_minutes: duration_minutes ?? 60,
        distance_km: distance_km ?? null,
        meeting_point,
        max_participants: max_participants ?? 4,
        current_participants: 1,
        skill_level: skill_level ?? null,
        gender_filter: gender_filter ?? null,
        cover_photo_url: cover_photo_url ?? null,
        status: "open",
      })
      .select()
      .single();

    if (error) {
      console.error("[Outings] Insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, outing });
  } catch (error) {
    console.error("[Outings] Unexpected:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const client = supabaseAdmin();
    const { data, error } = await client
      .from("outings")
      .select(`
        *,
        creator:users(id, name, avatar_url, verified, gender, rating_avg, rating_count, trust_badge)
      `)
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) throw error;
    return NextResponse.json({ outings: data ?? [] });
  } catch (error) {
    console.error("[Outings GET] Error:", error);
    return NextResponse.json({ outings: [] });
  }
}

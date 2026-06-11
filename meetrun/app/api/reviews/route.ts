import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { outing_id, reviewed_id, rating, comment } = await request.json();

    if (!outing_id || !reviewed_id || !rating) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const client = supabaseAdmin();

    // Récupère l'UUID de l'utilisateur connecté
    const { data: reviewer } = await client
      .from("users")
      .select("id")
      .eq("email", session.user.email)
      .maybeSingle();

    if (!reviewer) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { error } = await client.from("reviews").upsert(
      {
        outing_id,
        reviewer_id: reviewer.id,  // UUID
        reviewed_id,               // UUID (passé par le client)
        rating,
        comment: comment ?? null,
      },
      { onConflict: "outing_id,reviewer_id,reviewed_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Incrémente outings_count via RPC
    await client
      .rpc("increment_outings_count", { p_user_id: reviewed_id })
      .maybeSingle();

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("[reviews POST]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

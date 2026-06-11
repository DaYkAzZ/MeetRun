import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sport, level, city } = await req.json();

    const client = supabaseAdmin();
    const userId = session.user.id;

    // profile
    const { error: profileError } = await client.from("profiles").upsert({
      id: userId,
      email: session.user.email,
      city,
      onboarded: true,
    });

    if (profileError) throw profileError;

    // sport
    const { error: sportError } = await client.from("user_sports").upsert({
      user_id: userId,
      sport,
      skill_level: level,
    });

    if (sportError) throw sportError;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

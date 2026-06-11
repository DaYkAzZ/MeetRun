import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ onboarded: false });
    }

    const client = supabaseAdmin();

    const { data } = await client
      .from("users")
      .select("onboarded")
      .eq("email", session.user.email)
      .maybeSingle();

    return NextResponse.json({ onboarded: data?.onboarded ?? false });

  } catch (error) {
    console.error("[check-onboarding]", error);
    return NextResponse.json({ onboarded: false });
  }
}

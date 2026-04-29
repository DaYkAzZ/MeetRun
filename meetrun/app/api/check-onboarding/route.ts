import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = supabaseAdmin();
    const { data, error } = await client
      .from("users")
      .select("onboarded")
      .eq("id", session.user.id)
      .single();

    if (error) throw error;

    return NextResponse.json({
      onboarded: data?.onboarded ?? false,
    });
  } catch (error) {
    console.error("Check onboarding status error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

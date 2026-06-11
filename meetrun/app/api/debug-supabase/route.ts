import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = supabaseAdmin();

    // Test: Check if users table is accessible
    const { data: users, error: usersError } = await client
      .from("users")
      .select("id")
      .limit(1);

    if (usersError) {
      return NextResponse.json({
        status: "error",
        message: "Users table not accessible",
        error: usersError.message,
        code: usersError.code,
      });
    }

    return NextResponse.json({
      status: "ok",
      message: "Supabase connection working",
      usersTableAccessible: true,
      userCount: users?.length ?? 0,
    });
  } catch (error) {
    return NextResponse.json({
      status: "error",
      message: "Unexpected error",
      error: String(error),
    });
  }
}

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/utils";

/**
 * OAuth / email-confirmation landing point. Exchanges the code Supabase puts on
 * the URL for a real session cookie, then forwards to the requested page.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"), "/");
  const failed = searchParams.get("error");

  if (failed) {
    return NextResponse.redirect(
      `${origin}/login?error=auth&next=${encodeURIComponent(next)}`,
    );
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=auth&next=${encodeURIComponent(next)}`,
  );
}

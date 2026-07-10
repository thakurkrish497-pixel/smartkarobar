// ============================================================================
// OAuth Initiation – Instagram
// GET /api/auth/instagram → Redirects to Facebook OAuth for IG permissions
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { getInstagramAuthUrl } from "@/lib/instagram";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") || "demo-user";
  const profileId = request.nextUrl.searchParams.get("profileId") || "demo-profile";

  // State encodes user context for the callback
  const state = `${userId}:${profileId}`;

  const authUrl = getInstagramAuthUrl(state);
  return NextResponse.redirect(authUrl);
}

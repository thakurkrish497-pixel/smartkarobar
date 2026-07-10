// ============================================================================
// OAuth Initiation – Google Business Profile
// GET /api/auth/google → Redirects to Google OAuth consent screen
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { getGoogleAuthUrl } from "@/lib/googleBusiness";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") || "demo-user";
  const profileId = request.nextUrl.searchParams.get("profileId") || "demo-profile";

  const state = `${userId}:${profileId}`;

  const authUrl = getGoogleAuthUrl(state);
  return NextResponse.redirect(authUrl);
}

// ============================================================================
// OAuth Initiation – Facebook Pages
// GET /api/auth/facebook → Redirects to Facebook OAuth for Page permissions
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { getFacebookAuthUrl } from "@/lib/facebook";

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId") || "demo-user";
  const profileId = request.nextUrl.searchParams.get("profileId") || "demo-profile";

  const state = `${userId}:${profileId}`;

  const authUrl = getFacebookAuthUrl(state);
  return NextResponse.redirect(authUrl);
}

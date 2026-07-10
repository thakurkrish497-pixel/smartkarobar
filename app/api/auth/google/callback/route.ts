// ============================================================================
// OAuth Callback – Google Business Profile
// Handles the redirect after user authorizes GBP access.
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { exchangeGoogleCode, getBusinessLocations } from "@/lib/googleBusiness";
import { encrypt } from "@/lib/encryption";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state"); // Contains userId:businessProfileId
  const error = searchParams.get("error");

  if (error || !code || !state) {
    return NextResponse.redirect(
      new URL(
        `/dashboard?error=${encodeURIComponent(error || "Missing authorization code")}`,
        process.env.NEXT_PUBLIC_APP_URL!
      )
    );
  }

  try {
    const [userId, businessProfileId] = state.split(":");
    if (!userId || !businessProfileId) {
      throw new Error("Invalid state parameter");
    }

    // Exchange code for tokens
    const { accessToken, refreshToken, expiresIn } =
      await exchangeGoogleCode(code);

    // Get the first business location
    const locations = await getBusinessLocations(accessToken);
    const primaryLocation = locations[0];

    if (!primaryLocation) {
      throw new Error("No business locations found in your Google account");
    }

    // Encrypt tokens before storing
    const encryptedAccess = encrypt(accessToken);
    const encryptedRefresh = encrypt(refreshToken);
    const tokenExpiry = new Date(Date.now() + expiresIn * 1000);

    // Update the business profile with Google credentials
    await prisma.businessProfile.update({
      where: { id: businessProfileId, userId },
      data: {
        googleAccountId: primaryLocation.locationName,
        googleAccessToken: encryptedAccess,
        googleRefreshToken: encryptedRefresh,
        googleTokenExpiry: tokenExpiry,
        googleConnected: true,
      },
    });

    return NextResponse.redirect(
      new URL("/dashboard?google=connected", process.env.NEXT_PUBLIC_APP_URL!)
    );
  } catch (err) {
    console.error("Google OAuth error:", err);
    return NextResponse.redirect(
      new URL(
        `/dashboard?error=${encodeURIComponent("Failed to connect Google Business")}`,
        process.env.NEXT_PUBLIC_APP_URL!
      )
    );
  }
}

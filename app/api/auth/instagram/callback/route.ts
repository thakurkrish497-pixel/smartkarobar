// ============================================================================
// OAuth Callback – Instagram / Facebook
// Handles the redirect after user authorizes Instagram access.
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { exchangeInstagramCode, getInstagramAccountId } from "@/lib/instagram";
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

    // Exchange code for long-lived token
    const { accessToken, expiresIn } = await exchangeInstagramCode(code);

    // Get the IG Professional Account ID
    const igAccountId = await getInstagramAccountId(accessToken);

    // Encrypt the token before storing
    const encryptedToken = encrypt(accessToken);
    const tokenExpiry = new Date(Date.now() + expiresIn * 1000);

    // Update the business profile with IG credentials
    await prisma.businessProfile.update({
      where: { id: businessProfileId, userId },
      data: {
        instagramAccountId: igAccountId,
        instagramAccessToken: encryptedToken,
        instagramTokenExpiry: tokenExpiry,
        instagramConnected: true,
      },
    });

    return NextResponse.redirect(
      new URL("/dashboard?instagram=connected", process.env.NEXT_PUBLIC_APP_URL!)
    );
  } catch (err) {
    console.error("Instagram OAuth error:", err);
    return NextResponse.redirect(
      new URL(
        `/dashboard?error=${encodeURIComponent("Failed to connect Instagram")}`,
        process.env.NEXT_PUBLIC_APP_URL!
      )
    );
  }
}

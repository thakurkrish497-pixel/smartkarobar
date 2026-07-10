// ============================================================================
// OAuth Callback – Facebook Pages
// Handles the redirect after user authorizes Facebook Page access.
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { exchangeFacebookCode, getFacebookPages } from "@/lib/facebook";
import { encrypt } from "@/lib/encryption";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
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

    // Exchange code for long-lived user token
    const { userAccessToken, expiresIn } = await exchangeFacebookCode(code);

    // Get Facebook Pages
    const pages = await getFacebookPages(userAccessToken);
    const primaryPage = pages[0];

    if (!primaryPage) {
      throw new Error("No Facebook Pages found");
    }

    // Encrypt tokens before storing
    const encryptedPageToken = encrypt(primaryPage.pageAccessToken);
    const tokenExpiry = new Date(Date.now() + expiresIn * 1000);

    // Update the business profile with Facebook credentials
    await prisma.businessProfile.update({
      where: { id: businessProfileId, userId },
      data: {
        facebookPageId: primaryPage.pageId,
        facebookPageName: primaryPage.pageName,
        facebookAccessToken: encryptedPageToken,
        facebookTokenExpiry: tokenExpiry,
        facebookConnected: true,
      },
    });

    return NextResponse.redirect(
      new URL("/dashboard?facebook=connected", process.env.NEXT_PUBLIC_APP_URL!)
    );
  } catch (err) {
    console.error("Facebook OAuth error:", err);
    return NextResponse.redirect(
      new URL(
        `/dashboard?error=${encodeURIComponent("Failed to connect Facebook")}`,
        process.env.NEXT_PUBLIC_APP_URL!
      )
    );
  }
}

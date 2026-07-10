// ============================================================================
// Campaign API – Publish to Platforms
// POST /api/campaigns/publish
// Takes a campaign ID, decrypts tokens, and publishes to connected platforms.
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { publishToInstagram } from "@/lib/instagram";
import { publishLocalPost, toGoogleDate } from "@/lib/googleBusiness";
import { decrypt } from "@/lib/encryption";
import { prisma } from "@/lib/prisma";

interface PublishRequestBody {
  campaignId: string;
  scheduledAt?: string; // ISO string; if provided, schedule instead of publish now
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PublishRequestBody;

    if (!body.campaignId) {
      return NextResponse.json(
        { error: "Missing required field: campaignId" },
        { status: 400 }
      );
    }

    // Fetch campaign with business profile and media
    const campaign = await prisma.campaign.findUnique({
      where: { id: body.campaignId },
      include: {
        businessProfile: true,
        media: { include: { mediaAsset: true }, orderBy: { sortOrder: "asc" } },
      },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 }
      );
    }

    if (!campaign.generatedCaption) {
      return NextResponse.json(
        { error: "Campaign has no generated caption. Generate copy first." },
        { status: 400 }
      );
    }

    // If scheduling for later, just update the record
    if (body.scheduledAt) {
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: {
          scheduledAt: new Date(body.scheduledAt),
          status: "SCHEDULED",
        },
      });
      return NextResponse.json({ status: "scheduled", scheduledAt: body.scheduledAt });
    }

    // ── Publish Now ──
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { status: "PUBLISHING" },
    });

    const profile = campaign.businessProfile;
    const primaryMedia = campaign.media[0]?.mediaAsset;
    const results: Record<string, string> = {};

    try {
      // ── Instagram ──
      if (
        (campaign.platform === "INSTAGRAM" || campaign.platform === "BOTH") &&
        profile.instagramConnected &&
        profile.instagramAccessToken &&
        profile.instagramAccountId
      ) {
        const igToken = decrypt(profile.instagramAccessToken);
        const caption = `${campaign.generatedCaption}\n\n${campaign.generatedHashtags.map((h) => `#${h}`).join(" ")}`;

        const igPostId = await publishToInstagram({
          accessToken: igToken,
          igUserId: profile.instagramAccountId,
          mediaUrl: primaryMedia?.fileUrl || "",
          caption,
          mediaType: primaryMedia?.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        });

        results.instagram = igPostId;
      }

      // ── Google Business Profile ──
      if (
        (campaign.platform === "GOOGLE_BUSINESS" || campaign.platform === "BOTH") &&
        profile.googleConnected &&
        profile.googleAccessToken &&
        profile.googleAccountId
      ) {
        const googleToken = decrypt(profile.googleAccessToken);

        const gbpPostId = await publishLocalPost({
          accessToken: googleToken,
          locationName: profile.googleAccountId,
          summary: campaign.generatedCaption,
          mediaUrl: primaryMedia?.fileUrl,
          topicType: campaign.promotionType === "discount" || campaign.promotionType === "flash_sale"
            ? "OFFER"
            : "STANDARD",
          callToAction: campaign.generatedCtaText
            ? { actionType: "LEARN_MORE", url: profile.website || undefined }
            : undefined,
          offer: campaign.discountValue
            ? {
                couponCode: campaign.promoCode || undefined,
                termsConditions: campaign.endDate
                  ? `Valid until ${campaign.endDate.toLocaleDateString()}`
                  : undefined,
              }
            : undefined,
          eventSchedule: campaign.startDate && campaign.endDate
            ? {
                startDate: toGoogleDate(campaign.startDate),
                endDate: toGoogleDate(campaign.endDate),
              }
            : undefined,
        });

        results.google = gbpPostId;
      }

      // Update campaign with published IDs
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: {
          status: "PUBLISHED",
          publishedAt: new Date(),
          instagramPostId: results.instagram || null,
          googlePostId: results.google || null,
        },
      });

      return NextResponse.json({ status: "published", results });
    } catch (publishErr) {
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: {
          status: "FAILED",
          errorMessage: publishErr instanceof Error ? publishErr.message : "Unknown publish error",
        },
      });
      throw publishErr;
    }
  } catch (err) {
    console.error("Campaign publish error:", err);
    return NextResponse.json(
      { error: "Failed to publish campaign" },
      { status: 500 }
    );
  }
}

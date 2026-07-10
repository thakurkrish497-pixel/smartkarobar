// ============================================================================
// Campaign API – Generate AI Copy
// POST /api/campaigns/generate
// Takes campaign parameters, calls Claude, stores the generated copy.
// ============================================================================

import { NextRequest, NextResponse } from "next/server";
import { generateCampaignCopy, type CampaignContext } from "@/lib/claude";
import { prisma } from "@/lib/prisma";

interface GenerateRequestBody {
  campaignId?: string; // If updating an existing campaign
  businessProfileId: string;
  userId: string;
  title: string;
  promotionType?: string;
  discountValue?: string;
  promoCode?: string;
  startDate?: string;
  endDate?: string;
  targetAudience?: string;
  additionalContext?: string;
  platform: "instagram" | "google_business" | "both";
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateRequestBody;

    // Validate required fields
    if (!body.businessProfileId || !body.userId || !body.title) {
      return NextResponse.json(
        { error: "Missing required fields: businessProfileId, userId, title" },
        { status: 400 }
      );
    }

    // Fetch business context from the profile
    const profile = await prisma.businessProfile.findUnique({
      where: { id: body.businessProfileId },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Business profile not found" },
        { status: 404 }
      );
    }

    // Build the context for Claude
    const ctx: CampaignContext = {
      businessName: profile.businessName,
      businessType: profile.businessType || undefined,
      address: profile.address || undefined,
      title: body.title,
      promotionType: body.promotionType,
      discountValue: body.discountValue,
      promoCode: body.promoCode,
      startDate: body.startDate,
      endDate: body.endDate,
      targetAudience: body.targetAudience,
      additionalContext: body.additionalContext,
      platform: body.platform,
    };

    // Generate AI copy
    const generated = await generateCampaignCopy(ctx);

    // Upsert the campaign record
    const campaign = body.campaignId
      ? await prisma.campaign.update({
          where: { id: body.campaignId },
          data: {
            title: body.title,
            promotionType: body.promotionType,
            discountValue: body.discountValue,
            promoCode: body.promoCode,
            startDate: body.startDate ? new Date(body.startDate) : null,
            endDate: body.endDate ? new Date(body.endDate) : null,
            targetAudience: body.targetAudience,
            additionalContext: body.additionalContext,
            generatedCaption: generated.caption,
            generatedHashtags: generated.hashtags,
            generatedCtaText: generated.ctaText,
            promptUsed: generated.promptUsed,
            platform: body.platform === "instagram"
              ? "INSTAGRAM"
              : body.platform === "google_business"
                ? "GOOGLE_BUSINESS"
                : "BOTH",
            status: "REVIEW",
          },
        })
      : await prisma.campaign.create({
          data: {
            userId: body.userId,
            businessProfileId: body.businessProfileId,
            title: body.title,
            promotionType: body.promotionType,
            discountValue: body.discountValue,
            promoCode: body.promoCode,
            startDate: body.startDate ? new Date(body.startDate) : null,
            endDate: body.endDate ? new Date(body.endDate) : null,
            targetAudience: body.targetAudience,
            additionalContext: body.additionalContext,
            generatedCaption: generated.caption,
            generatedHashtags: generated.hashtags,
            generatedCtaText: generated.ctaText,
            promptUsed: generated.promptUsed,
            platform: body.platform === "instagram"
              ? "INSTAGRAM"
              : body.platform === "google_business"
                ? "GOOGLE_BUSINESS"
                : "BOTH",
            status: "REVIEW",
          },
        });

    return NextResponse.json({
      campaign,
      generated: {
        caption: generated.caption,
        hashtags: generated.hashtags,
        ctaText: generated.ctaText,
      },
    });
  } catch (err) {
    console.error("Campaign generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate campaign copy" },
      { status: 500 }
    );
  }
}

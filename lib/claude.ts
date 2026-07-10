// ============================================================================
// Claude API – AI Copy Generation Service
// Generates high-converting social media captions from business context
// and promotional parameters. NO image generation – text only.
// ============================================================================

import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CampaignContext {
  businessName: string;
  businessType?: string;
  address?: string;

  // Promotional hooks
  title: string;
  promotionType?: string; // "discount", "flash_sale", "new_arrival", "event"
  discountValue?: string; // "30%", "$15 off", "BOGO"
  promoCode?: string;
  startDate?: string;
  endDate?: string; // urgency driver
  targetAudience?: string;
  additionalContext?: string;

  // Platform target
  platform: "instagram" | "google_business" | "both";
}

export interface GeneratedCopy {
  caption: string;
  hashtags: string[];
  ctaText: string;
  promptUsed: string;
}

// ─── Prompt Template ────────────────────────────────────────────────────────

function buildPrompt(ctx: CampaignContext): string {
  const urgencyBlock = ctx.endDate
    ? `⏰ URGENCY: This offer expires on ${ctx.endDate}. Create urgency without sounding desperate.`
    : "";

  const discountBlock = ctx.discountValue
    ? `💰 OFFER: ${ctx.discountValue}${ctx.promoCode ? ` (use code: ${ctx.promoCode})` : ""}`
    : "";

  const audienceBlock = ctx.targetAudience
    ? `🎯 TARGET AUDIENCE: ${ctx.targetAudience}`
    : "";

  const platformGuidance =
    ctx.platform === "instagram"
      ? `Platform: Instagram. Write for Reels/Feed. Use emojis tastefully. Max 2200 chars. Include a line break after the hook sentence.`
      : ctx.platform === "google_business"
        ? `Platform: Google Business Profile. Write a concise local post (150-300 words). Professional tone. Include a clear CTA button text.`
        : `Write TWO versions: one for Instagram (with emojis, hashtags) and one for Google Business Profile (professional, concise). Separate them with "---".`;

  return `You are an expert social media copywriter for local, small businesses. Your job is to write highly engaging, conversion-focused promotional copy.

STRICT RULES:
- Write ONLY text copy. Never suggest AI-generated images or synthetic visuals.
- The business will provide their own authentic photos/videos.
- Be genuine – do not invent facts about the business.
- Focus on the specific promotion and create urgency where applicable.
- Include a compelling hook in the first line.
- End with a clear call-to-action.

BUSINESS CONTEXT:
📍 Business: ${ctx.businessName}
${ctx.businessType ? `🏪 Type: ${ctx.businessType}` : ""}
${ctx.address ? `📌 Location: ${ctx.address}` : ""}

CAMPAIGN: "${ctx.title}"
${ctx.promotionType ? `📢 Promotion Type: ${ctx.promotionType}` : ""}
${discountBlock}
${urgencyBlock}
${audienceBlock}
${ctx.additionalContext ? `📝 Additional Context: ${ctx.additionalContext}` : ""}

${platformGuidance}

Respond in this exact JSON format:
{
  "caption": "The full post caption text",
  "hashtags": ["hashtag1", "hashtag2", "...up to 15 relevant hashtags"],
  "ctaText": "Short CTA button text (e.g., 'Book Now', 'Shop Today', 'Visit Us')"
}`;
}

// ─── Generate Copy ──────────────────────────────────────────────────────────

export async function generateCampaignCopy(
  ctx: CampaignContext
): Promise<GeneratedCopy> {
  const prompt = buildPrompt(ctx);

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  // Extract text from response
  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude returned no text content");
  }

  // Parse the JSON response
  const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not parse JSON from Claude response");
  }

  const parsed = JSON.parse(jsonMatch[0]) as {
    caption: string;
    hashtags: string[];
    ctaText: string;
  };

  return {
    caption: parsed.caption,
    hashtags: parsed.hashtags || [],
    ctaText: parsed.ctaText || "Learn More",
    promptUsed: prompt,
  };
}

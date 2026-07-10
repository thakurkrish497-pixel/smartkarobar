// ============================================================================
// CampaignForm – Input promotional hooks and generate AI copy
// ============================================================================

"use client";

import { useState } from "react";

interface CampaignFormData {
  title: string;
  promotionType: string;
  discountValue: string;
  promoCode: string;
  startDate: string;
  endDate: string;
  targetAudience: string;
  additionalContext: string;
  platform: "instagram" | "google_business" | "both";
}

const promotionTypes = [
  { value: "discount", label: "💰 Discount" },
  { value: "flash_sale", label: "⚡ Flash Sale" },
  { value: "new_arrival", label: "🆕 New Arrival" },
  { value: "event", label: "🎉 Event" },
  { value: "seasonal", label: "🌸 Seasonal" },
  { value: "loyalty", label: "💎 Loyalty Reward" },
];

const platformOptions = [
  {
    value: "both" as const,
    label: "Both Platforms",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  {
    value: "instagram" as const,
    label: "Instagram",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
  },
  {
    value: "google_business" as const,
    label: "Google Business",
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
];

export default function CampaignForm() {
  const [form, setForm] = useState<CampaignFormData>({
    title: "",
    promotionType: "discount",
    discountValue: "",
    promoCode: "",
    startDate: "",
    endDate: "",
    targetAudience: "",
    additionalContext: "",
    platform: "both",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCopy, setGeneratedCopy] = useState<{
    caption: string;
    hashtags: string[];
    ctaText: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGenerate = async () => {
    if (!form.title) return;
    setIsGenerating(true);
    setGeneratedCopy(null);

    try {
      const res = await fetch("/api/campaigns/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          // TODO: Pull from session
          userId: "demo-user",
          businessProfileId: "demo-profile",
        }),
      });

      const data = await res.json();
      if (data.generated) {
        setGeneratedCopy(data.generated);
      }
    } catch (err) {
      console.error("Generation failed:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section id="campaign-form">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Create Campaign
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Define your promotion — AI generates the copy
          </p>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campaign Title */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Campaign Title *
            </label>
            <input
              id="campaign-title"
              name="title"
              type="text"
              className="form-input"
              placeholder="e.g. Summer Weekend Special"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          {/* Promotion Type */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Promotion Type
            </label>
            <select
              id="promotion-type"
              name="promotionType"
              className="form-input cursor-pointer"
              value={form.promotionType}
              onChange={handleChange}
            >
              {promotionTypes.map((pt) => (
                <option key={pt.value} value={pt.value}>
                  {pt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Discount Value */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Discount / Offer
            </label>
            <input
              id="discount-value"
              name="discountValue"
              type="text"
              className="form-input"
              placeholder="e.g. 30%, $15 off, BOGO"
              value={form.discountValue}
              onChange={handleChange}
            />
          </div>

          {/* Promo Code */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Promo Code
            </label>
            <input
              id="promo-code"
              name="promoCode"
              type="text"
              className="form-input font-mono tracking-wider"
              placeholder="e.g. SUMMER30"
              value={form.promoCode}
              onChange={handleChange}
            />
          </div>

          {/* Target Audience */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Target Audience
            </label>
            <input
              id="target-audience"
              name="targetAudience"
              type="text"
              className="form-input"
              placeholder="e.g. local families, young professionals"
              value={form.targetAudience}
              onChange={handleChange}
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Start Date
            </label>
            <input
              id="start-date"
              name="startDate"
              type="date"
              className="form-input"
              value={form.startDate}
              onChange={handleChange}
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Expiration Date
            </label>
            <input
              id="end-date"
              name="endDate"
              type="date"
              className="form-input"
              value={form.endDate}
              onChange={handleChange}
            />
          </div>

          {/* Additional Context */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
              Additional Context
            </label>
            <textarea
              id="additional-context"
              name="additionalContext"
              rows={3}
              className="form-input resize-none"
              placeholder="Tell the AI more about your business, what makes this offer special..."
              value={form.additionalContext}
              onChange={handleChange}
            />
          </div>

          {/* Platform Selector */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
              Target Platform
            </label>
            <div className="flex gap-2">
              {platformOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, platform: opt.value }))}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer"
                  style={
                    form.platform === opt.value
                      ? {
                          background: "var(--accent-primary)",
                          color: "white",
                          border: "1px solid var(--accent-primary)",
                        }
                      : {
                          background: "var(--bg-secondary)",
                          color: "var(--text-secondary)",
                          border: "1px solid var(--border-default)",
                        }
                  }
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          id="generate-copy-btn"
          onClick={handleGenerate}
          disabled={!form.title || isGenerating}
          className="btn-primary w-full mt-6 justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Generating with Claude...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              Generate AI Copy
            </>
          )}
        </button>
      </div>

      {/* Generated Copy Preview */}
      {generatedCopy && (
        <div className="glass-card p-6 mt-4 animate-slide-in-right">
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ background: "rgba(52, 211, 153, 0.15)" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-success)" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Generated Copy
            </h3>
          </div>

          {/* Caption */}
          <div className="p-4 rounded-xl mb-3" style={{ background: "var(--bg-secondary)" }}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--text-primary)" }}>
              {generatedCopy.caption}
            </p>
          </div>

          {/* Hashtags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {generatedCopy.hashtags.map((tag, i) => (
              <span
                key={i}
                className="text-[11px] font-medium px-2 py-1 rounded-lg"
                style={{
                  background: "rgba(99, 102, 241, 0.1)",
                  color: "var(--accent-primary)",
                }}
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* CTA */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>CTA:</span>
              <span
                className="text-xs font-semibold px-3 py-1 rounded-lg"
                style={{
                  background: "var(--gradient-brand)",
                  color: "white",
                }}
              >
                {generatedCopy.ctaText}
              </span>
            </div>

            <div className="flex gap-2">
              <button className="btn-secondary text-xs py-2 px-4 cursor-pointer">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                Edit
              </button>
              <button className="btn-primary text-xs py-2 px-4 cursor-pointer">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

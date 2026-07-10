// ============================================================================
// Dashboard – Primary view assembling all panels
// /app/dashboard/page.tsx
// ============================================================================

"use client";

import { useState } from "react";
import Sidebar from "./components/Sidebar";
import ConnectionStatusPanel from "./components/ConnectionStatusPanel";
import MediaUploadZone from "./components/MediaUploadZone";
import CampaignForm from "./components/CampaignForm";
import ScheduleTimeline from "./components/ScheduleTimeline";

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />

      {/* Main Content – offset by sidebar width */}
      <main className="flex-1 ml-[240px] transition-all duration-300">
        {/* Top Bar */}
        <header
          className="sticky top-0 z-20 h-[72px] flex items-center justify-between px-8 backdrop-blur-xl"
          style={{
            background: "rgba(11, 15, 26, 0.8)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div>
            <h1 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              Dashboard
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Manage campaigns, media, and platform connections
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button
              id="notifications-btn"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-[var(--bg-card)] cursor-pointer relative"
              style={{ color: "var(--text-secondary)" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <div
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ background: "var(--accent-danger)" }}
              />
            </button>

            {/* User Avatar */}
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold cursor-pointer"
              style={{
                background: "var(--gradient-brand)",
                color: "white",
              }}
            >
              S
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8 max-w-[1400px] mx-auto">
          {/* Quick Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 stagger-children">
            <StatCard
              label="Active Campaigns"
              value="3"
              change="+1 this week"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              }
              accentColor="var(--accent-primary)"
            />
            <StatCard
              label="Scheduled Posts"
              value="7"
              change="Next: Jul 12"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              }
              accentColor="var(--accent-info)"
            />
            <StatCard
              label="Media Assets"
              value="24"
              change="12 images · 12 videos"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              }
              accentColor="var(--accent-secondary)"
            />
            <StatCard
              label="Published"
              value="18"
              change="92% success rate"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              }
              accentColor="var(--accent-success)"
            />
          </div>

          {/* Two-Column Layout */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Left column – wider */}
            <div className="xl:col-span-2 space-y-8">
              <ConnectionStatusPanel />
              <CampaignForm />
              <MediaUploadZone />
            </div>

            {/* Right column – timeline */}
            <div>
              <ScheduleTimeline />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ─── Stat Card ──────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  change,
  icon,
  accentColor,
}: {
  label: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  accentColor: string;
}) {
  return (
    <div className="glass-card p-5 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-[0.07] blur-2xl"
        style={{ background: accentColor }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            {label}
          </p>
          <p className="text-2xl font-bold mt-1 tracking-tight" style={{ color: "var(--text-primary)" }}>
            {value}
          </p>
          <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
            {change}
          </p>
        </div>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: `${accentColor}15`,
            color: accentColor,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

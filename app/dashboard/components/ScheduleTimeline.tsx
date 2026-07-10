// ============================================================================
// ScheduleTimeline – Visual timeline of upcoming scheduled posts
// ============================================================================

"use client";

type TimelinePost = {
  id: string;
  title: string;
  platform: "instagram" | "google_business" | "both";
  status: "scheduled" | "published" | "draft" | "failed";
  scheduledAt: string;
  caption: string;
  thumbnailEmoji: string;
};

// Demo data
const demoPosts: TimelinePost[] = [
  {
    id: "1",
    title: "Summer Flash Sale",
    platform: "both",
    status: "scheduled",
    scheduledAt: "2026-07-12T10:00:00",
    caption: "🌞 Beat the heat with 30% off all cold drinks this weekend only! Walk in or order ahead...",
    thumbnailEmoji: "☀️",
  },
  {
    id: "2",
    title: "New Menu Launch",
    platform: "instagram",
    status: "scheduled",
    scheduledAt: "2026-07-14T14:30:00",
    caption: "Something NEW is cooking! 👨‍🍳 Our brand new summer menu drops this Monday...",
    thumbnailEmoji: "🍽️",
  },
  {
    id: "3",
    title: "Weekend Brunch Special",
    platform: "google_business",
    status: "draft",
    scheduledAt: "2026-07-19T09:00:00",
    caption: "Your Saturday mornings just got an upgrade. Introducing our bottomless brunch...",
    thumbnailEmoji: "🥂",
  },
  {
    id: "4",
    title: "Customer Appreciation Day",
    platform: "both",
    status: "published",
    scheduledAt: "2026-07-08T11:00:00",
    caption: "Thank YOU for 5 amazing years! 🎉 Join us this Friday for free samples, giveaways...",
    thumbnailEmoji: "🎉",
  },
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

const statusConfig = {
  scheduled: {
    label: "Scheduled",
    color: "var(--accent-info)",
    bg: "rgba(56, 189, 248, 0.1)",
  },
  published: {
    label: "Published",
    color: "var(--accent-success)",
    bg: "rgba(52, 211, 153, 0.1)",
  },
  draft: {
    label: "Draft",
    color: "var(--text-muted)",
    bg: "rgba(100, 116, 139, 0.1)",
  },
  failed: {
    label: "Failed",
    color: "var(--accent-danger)",
    bg: "rgba(248, 113, 113, 0.1)",
  },
};

const platformLabel: Record<string, string> = {
  instagram: "Instagram",
  google_business: "Google Business",
  both: "IG + Google",
};

export default function ScheduleTimeline() {
  const sorted = [...demoPosts].sort(
    (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  );

  return (
    <section id="schedule-timeline">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Upcoming Schedule
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Your scheduled and recent campaign posts
          </p>
        </div>
        <button className="btn-secondary text-xs py-1.5 px-3 cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          Calendar View
        </button>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div
          className="absolute left-[19px] top-0 bottom-0 w-px"
          style={{ background: "var(--border-default)" }}
        />

        <div className="space-y-3 stagger-children">
          {sorted.map((post) => {
            const status = statusConfig[post.status];
            const isPast = new Date(post.scheduledAt) < new Date();

            return (
              <div key={post.id} className="relative flex gap-4 pl-2">
                {/* Timeline dot */}
                <div className="relative z-10 flex-shrink-0 mt-4">
                  <div
                    className="w-[14px] h-[14px] rounded-full border-[3px] flex-shrink-0"
                    style={{
                      borderColor: status.color,
                      background: post.status === "published" ? status.color : "var(--bg-primary)",
                    }}
                  />
                </div>

                {/* Card */}
                <div className={`glass-card p-4 flex-1 ${isPast ? "opacity-60" : ""}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Emoji thumbnail */}
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                        style={{ background: "var(--bg-secondary)" }}
                      >
                        {post.thumbnailEmoji}
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                          {post.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                            {formatDate(post.scheduledAt)} · {formatTime(post.scheduledAt)}
                          </span>
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded"
                            style={{ background: "var(--bg-secondary)", color: "var(--text-muted)" }}
                          >
                            {platformLabel[post.platform]}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status badge */}
                    <span
                      className="text-[10px] font-semibold px-2 py-1 rounded-lg flex-shrink-0"
                      style={{ background: status.bg, color: status.color }}
                    >
                      {status.label}
                    </span>
                  </div>

                  {/* Caption preview */}
                  <p
                    className="text-xs mt-3 leading-relaxed line-clamp-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {post.caption}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// ConnectionStatusPanel – Shows OAuth connection status for IG, Google, Facebook
// ============================================================================

"use client";

import { useState } from "react";

interface ConnectionCardProps {
  platform: string;
  icon: React.ReactNode;
  connected: boolean;
  accountName?: string;
  tokenExpiry?: string;
  onConnect: () => void;
  onDisconnect: () => void;
  gradientFrom: string;
  gradientTo: string;
  isConnecting?: boolean;
  helperText?: string;
}

function ConnectionCard({
  platform,
  icon,
  connected,
  accountName,
  tokenExpiry,
  onConnect,
  onDisconnect,
  gradientFrom,
  gradientTo,
  isConnecting,
  helperText,
}: ConnectionCardProps) {
  return (
    <div className="glass-card p-5 relative overflow-hidden group">
      {/* Gradient accent strip */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] opacity-60 group-hover:opacity-100 transition-opacity"
        style={{
          background: `linear-gradient(90deg, ${gradientFrom}, ${gradientTo})`,
        }}
      />

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {/* Platform icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${gradientFrom}20, ${gradientTo}20)`,
              color: gradientFrom,
            }}
          >
            {icon}
          </div>
          <div>
            <h3 className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
              {platform}
            </h3>
            {connected && accountName ? (
              <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                {accountName}
              </p>
            ) : (
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                Not connected
              </p>
            )}
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <div className={`status-dot ${connected ? "status-connected" : "status-disconnected"}`} />
          <span
            className="text-xs font-medium"
            style={{ color: connected ? "var(--accent-success)" : "var(--text-muted)" }}
          >
            {connected ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      {/* Token expiry notice */}
      {connected && tokenExpiry && (
        <div
          className="mt-3 flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg"
          style={{ background: "var(--bg-secondary)", color: "var(--text-muted)" }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Token expires: {tokenExpiry}
        </div>
      )}

      {/* Action button */}
      <button
        id={`connect-${platform.toLowerCase().replace(/\s/g, "-")}`}
        onClick={connected ? onDisconnect : onConnect}
        disabled={isConnecting}
        className={`mt-4 w-full py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-wait ${
          connected
            ? "hover:bg-[var(--bg-card-hover)]"
            : ""
        }`}
        style={
          connected
            ? {
                background: "var(--bg-secondary)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border-default)",
              }
            : {
                background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})`,
                color: "white",
                border: "none",
              }
        }
      >
        {isConnecting ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            Connecting...
          </span>
        ) : connected ? (
          "Disconnect"
        ) : (
          `Connect ${platform}`
        )}
      </button>

      {/* Helper Text */}
      {helperText && !connected && (
        <p className="mt-3 text-[11px] text-center opacity-70 leading-tight" style={{ color: "var(--text-secondary)" }}>
          {helperText}
        </p>
      )}
    </div>
  );
}

// ─── SVG Icons ──

const InstagramIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const GoogleIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
    <path d="M2 12h20" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const FacebookIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

export default function ConnectionStatusPanel() {
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);

  // Demo state – in production, fetch from API / session
  const igConnected = false;
  const googleConnected = false;
  const fbConnected = false;

  const handleConnect = (platform: string, authPath: string) => {
    setConnectingPlatform(platform);
    // Redirect to the OAuth initiation route
    window.location.href = authPath;
  };

  const handleDisconnect = (platform: string) => {
    // TODO: Call disconnect API endpoint
    console.log(`Disconnecting ${platform}...`);
  };

  const connectedCount = [igConnected, googleConnected, fbConnected].filter(Boolean).length;
  const totalPlatforms = 3;

  return (
    <section id="connection-status-panel">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Platform Connections
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Connect your accounts to start publishing
          </p>
        </div>
        <div
          className="text-xs px-3 py-1.5 rounded-full font-medium"
          style={{
            background: connectedCount === totalPlatforms
              ? "rgba(52, 211, 153, 0.1)"
              : connectedCount > 0
                ? "rgba(56, 189, 248, 0.1)"
                : "rgba(251, 191, 36, 0.1)",
            color: connectedCount === totalPlatforms
              ? "var(--accent-success)"
              : connectedCount > 0
                ? "var(--accent-info)"
                : "var(--accent-warning)",
          }}
        >
          {connectedCount === totalPlatforms
            ? "All Connected"
            : connectedCount > 0
              ? `${connectedCount} of ${totalPlatforms} Connected`
              : "Setup Required"}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ConnectionCard
          platform="Instagram"
          icon={InstagramIcon}
          connected={igConnected}
          onConnect={() => handleConnect("instagram", "/api/auth/instagram")}
          onDisconnect={() => handleDisconnect("instagram")}
          gradientFrom="#E1306C"
          gradientTo="#F77737"
          isConnecting={connectingPlatform === "instagram"}
          helperText="Requires a linked Facebook Page. You can create one during login."
        />
        <ConnectionCard
          platform="Google Business"
          icon={GoogleIcon}
          connected={googleConnected}
          onConnect={() => handleConnect("google", "/api/auth/google")}
          onDisconnect={() => handleDisconnect("google")}
          gradientFrom="#4285F4"
          gradientTo="#34A853"
          isConnecting={connectingPlatform === "google"}
        />
        <ConnectionCard
          platform="Facebook"
          icon={FacebookIcon}
          connected={fbConnected}
          onConnect={() => handleConnect("facebook", "/api/auth/facebook")}
          onDisconnect={() => handleDisconnect("facebook")}
          gradientFrom="#1877F2"
          gradientTo="#42B72A"
          isConnecting={connectingPlatform === "facebook"}
        />
      </div>
    </section>
  );
}

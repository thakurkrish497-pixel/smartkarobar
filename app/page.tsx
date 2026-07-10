import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: "var(--bg-app)" }}>
      {/* Background ambient glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full blur-[150px] opacity-20 pointer-events-none" style={{ background: "var(--accent-primary)" }} />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[150px] opacity-20 pointer-events-none" style={{ background: "var(--accent-secondary)" }} />

      {/* Navbar */}
      <nav className="w-full flex items-center justify-between px-8 py-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style={{ background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <span className="font-bold text-xl tracking-tight" style={{ color: "var(--text-primary)" }}>
            SmartKarobar
          </span>
        </div>
        <div>
          <Link
            href="/dashboard"
            className="px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105 shadow-[0_0_20px_rgba(110,86,207,0.3)]"
            style={{
              background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
              color: "white"
            }}
          >
            Go to Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center z-10 mt-[-5vh]">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 glass-card animate-fade-in border border-white/5">
          <span className="flex h-2 w-2 rounded-full" style={{ background: "var(--accent-success)" }}></span>
          <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>SmartKarobar V1 is Live</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl animate-fade-in" style={{ color: "var(--text-primary)", animationDelay: "0.1s" }}>
          AI-Powered Marketing for{" "}
          <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))" }}>
            Local Businesses
          </span>
        </h1>

        <p className="mt-6 text-lg md:text-xl max-w-2xl animate-fade-in" style={{ color: "var(--text-secondary)", animationDelay: "0.2s" }}>
          Upload your raw photos and videos. Our AI generates perfect promotional copy, handles your schedules, and posts directly to Instagram, Facebook, and Google Business.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <Link
            href="/dashboard"
            className="px-8 py-4 rounded-xl text-base font-bold transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(110,86,207,0.4)]"
            style={{
              background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
              color: "white"
            }}
          >
            Launch App
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
          <a
            href="#features"
            className="px-8 py-4 rounded-xl text-base font-bold transition-all duration-300 hover:bg-white/5 flex items-center justify-center"
            style={{
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)"
            }}
          >
            Learn More
          </a>
        </div>

        {/* Feature Highlights */}
        <div id="features" className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-4 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <FeatureCard 
            title="Authentic Media Only" 
            description="We strictly use your real business photos. No hallucinated AI imagery, ever."
            icon="📸"
          />
          <FeatureCard 
            title="Claude-Powered Copy" 
            description="Generate high-converting, context-aware promotional captions instantly."
            icon="✨"
          />
          <FeatureCard 
            title="Multi-Platform Publish" 
            description="Sync and schedule posts across Meta and Google Business profiles with one click."
            icon="🚀"
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-8 border-t z-10" style={{ borderColor: "var(--border-default)" }}>
        <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
          © {new Date().getFullYear()} SmartKarobar. Built for local businesses.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description, icon }: { title: string, description: string, icon: string }) {
  return (
    <div className="glass-card p-6 flex flex-col items-start text-left hover:border-white/10 transition-colors">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-default)" }}>
        {icon}
      </div>
      <h3 className="text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>{title}</h3>
      <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{description}</p>
    </div>
  );
}

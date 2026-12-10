export function Header({ role }: { role: string }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0c1a13]/70 backdrop-blur-xl border-b border-white/10 shadow-lg">
      <div className="h-16 w-full max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 glow-emerald">
              <span className="material-symbols-outlined text-xl">potted_plant</span>
            </div>
            <span className="font-headline text-lg font-bold text-white tracking-tight">Agri<span className="text-emerald-400">Connect</span></span>
          </div>
          <nav className="hidden md:flex items-center p-1 rounded-full bg-black/30 border border-white/10">
            {role === "farmer" && (
              <>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Dashboard</a>
                <a className="px-4 py-1 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-300 border border-emerald-500/30" href="#">My Farm</a>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Workers</a>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Sales</a>
              </>
            )}
            {role === "worker" && (
              <>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Feed</a>
                <a className="px-4 py-1 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-300 border border-emerald-500/30" href="#">Active Jobs</a>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Schedule</a>
              </>
            )}
            {role === "buyer" && (
              <>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Browse</a>
                <a className="px-4 py-1 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-300 border border-emerald-500/30" href="#">My Orders</a>
                <a className="px-4 py-1 rounded-full text-xs font-medium text-slate-300 hover:text-white transition-all" href="#">Offers</a>
              </>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-emerald-300 font-semibold">LIVE</span>
          </div>
          <button className="relative p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors">
            <span className="material-symbols-outlined text-lg">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 shadow-sm"></span>
          </button>
          <button className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 font-semibold text-xs text-slate-950 shadow-[0_4px_16px_rgba(16,185,129,0.35)] transition-all">
            <span className="material-symbols-outlined text-base">add_circle</span>
            {role === "farmer" ? "Post Listing" : role === "worker" ? "Set Availability" : "Browse Crops"}
          </button>
          <div className="flex items-center pl-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-400 flex items-center justify-center text-stone-950 font-bold text-xs ring-2 ring-emerald-500/40">JD</div>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="w-full bg-[#08120d]/80 backdrop-blur-lg border-t border-white/10 py-6 mt-12">
      <div className="w-full max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-slate-200 font-semibold">AgriConnect</span>
          <span>© 2025 Precision Field Intelligence</span>
        </div>
        <div className="flex items-center gap-6">
          <a className="hover:text-emerald-300 transition-colors" href="#">Mandi Benchmarks</a>
          <a className="hover:text-emerald-300 transition-colors" href="#">FPO Registry</a>
          <a className="hover:text-emerald-300 transition-colors" href="#">Smart Contracts</a>
          <a className="hover:text-emerald-300 transition-colors" href="#">Security &amp; Trust</a>
        </div>
      </div>
    </footer>
  );
}

export function GlassCard({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-2xl bg-[#0e1a14]/65 backdrop-blur-xl border border-white/10 shadow-xl transition-all hover:border-emerald-500/40 ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon: string; color?: string }) {
  return (
    <div className="p-5 rounded-2xl bg-black/25 border border-white/10 backdrop-blur-md hover:border-emerald-500/30 transition-all">
      <div className="flex items-center justify-between text-white/70 mb-3">
        <span className="font-label text-xs font-semibold uppercase tracking-wider text-emerald-300/90">{label}</span>
        <span className="material-symbols-outlined text-lg text-emerald-400">{icon}</span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
      {sub && <div className="text-xs text-emerald-400/80 flex items-center gap-1 mt-1">{sub}</div>}
    </div>
  );
}

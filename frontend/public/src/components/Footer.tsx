export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-surface-container-low">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
                <svg aria-hidden="true" className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20V10" />
                  <path d="M12 13c-4 0-6-2.5-6-6 3.5 0 6 2 6 6Z" />
                  <path d="M12 10c0-3.5 2.5-6 6-6 0 4-2 6-6 6Z" />
                </svg>
              </div>
              <span className="font-display-lg font-bold text-white">AgriFarm</span>
            </div>
            <p className="text-sm text-[#bbcabf] leading-relaxed">
              Connecting farmers, workers, and crop buyers in a transparent, efficient marketplace.
            </p>
          </div>
          <div>
            <h3 className="font-headline-sm font-semibold text-white mb-3">Platform</h3>
            <ul className="space-y-2 text-sm text-[#bbcabf]">
              <li><a href="/farmer" className="hover:text-[#4edea3] transition-colors">For Farmers</a></li>
              <li><a href="/worker" className="hover:text-[#4edea3] transition-colors">For Workers</a></li>
              <li><a href="/buyer" className="hover:text-[#4edea3] transition-colors">For Buyers</a></li>
              <li><a href="/kisanai" className="hover:text-[#4edea3] transition-colors">KisanAI</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-headline-sm font-semibold text-white mb-3">Resources</h3>
            <ul className="space-y-2 text-sm text-[#bbcabf]">
              <li><a href="#" className="hover:text-[#4edea3] transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-[#4edea3] transition-colors">API Reference</a></li>
              <li><a href="#" className="hover:text-[#4edea3] transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-[#4edea3] transition-colors">Support</a></li>
            </ul>
          </div>
          <div className="self-start">
            <h3 className="font-headline-sm font-semibold text-white mb-3">Connect</h3>
            <div className="flex items-start gap-3">
              <a href="#" aria-label="AgriFarm forum" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                <span className="material-symbols-outlined text-[#bbcabf]">forum</span>
              </a>
              <a href="#" aria-label="AgriFarm chat" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                <span className="material-symbols-outlined text-[#bbcabf]">chat</span>
              </a>
              <a href="#" aria-label="Email AgriFarm" className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                <span className="material-symbols-outlined text-[#bbcabf]">email</span>
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-[#bbcabf]">2025 AgriFarm. All rights reserved.</p>
          <p className="text-xs text-[#bbcabf]">Built with AgriConnect Glass Modern Design</p>
        </div>
      </div>
    </footer>
  );
}

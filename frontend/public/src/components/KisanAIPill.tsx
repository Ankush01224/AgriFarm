"use client";

import { useState } from "react";

export function KisanAIPill() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open KisanAI Copilot"
          title="KisanAI Copilot"
          className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg hover:shadow-emerald-500/30 transition-all hover:scale-105"
        >
          <span className="text-lg" aria-hidden="true">✦</span>
        </button>
        {isOpen && (
          <div className="absolute bottom-16 right-0 w-72 glass-panel rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                <span className="material-symbols-outlined fill text-white text-sm">auto_awesome</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-white">KisanAI Copilot</p>
                <p className="text-[10px] text-emerald-400">● Online</p>
              </div>
            </div>
            <div className="space-y-2 mb-3">
              <div className="p-2 rounded-lg bg-white/5 text-sm text-[#bbcabf]">
                &quot;What&apos;s the current MSP for wheat?&quot;
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-sm text-emerald-300">
                Current MSP for wheat is ₹2,275/quintal. Market prices are trending upward.
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask KisanAI..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder-[#5c6b62] focus:outline-none focus:border-emerald-500/50"
              />
              <button className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-500 transition-colors">
                <span className="material-symbols-outlined text-base">send</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

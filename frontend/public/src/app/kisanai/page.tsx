"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import { useToast } from "@/components/Toast";
import { useApi } from "@/hooks/useApi";

export default function KisanAIPage() {
  const { addToast } = useToast();
  const { post: sendMessage, loading: chatLoading } = useApi();
  const [activeRole, setActiveRole] = useState("farmer");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "ai", text: "Welcome to KisanAI Copilot! How can I assist you today?", time: "10:42 AM" },
    { role: "user", text: "What's the current MSP for wheat?", time: "10:43 AM" },
    { role: "ai", text: "Current MSP for wheat is ₹2,275/quintal. Market prices are trending upward across Punjab and Haryana mandis.", time: "10:43 AM" },
  ]);

  const handleSend = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg, time: "Now" }]);
    await sendMessage("/api/chat", { message: userMsg });
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "ai", text: "Analyzing market data... Here's my recommendation based on real-time mandi prices.", time: "Now" }]);
    }, 1000);
  };

  const alerts = [
    { title: "High Spoilage Risk", crop: "Tomato", severity: "High", color: "text-red-400" },
    { title: "MSP Price Surge", crop: "Wheat", severity: "Medium", color: "text-amber-400" },
    { title: "Rain Forecast", crop: "All", severity: "Low", color: "text-blue-400" },
  ];

  const caseResolvers = [
    { name: "Market Price", cases: 142, resolved: 138, color: "bg-emerald-500/15 text-emerald-300" },
    { name: "Dispute Resolution", cases: 56, resolved: 52, color: "bg-blue-500/15 text-blue-300" },
    { name: "Quality Claims", cases: 23, resolved: 21, color: "bg-amber-500/15 text-amber-300" },
    { name: "Logistics", cases: 34, resolved: 31, color: "bg-purple-500/15 text-purple-300" },
  ];

  const telemetry = [
    { icon: "potted_plant", label: "Farms Online", value: "12,480" },
    { icon: "swap_horiz", label: "Transactions/hr", value: "1,247" },
    { icon: "speed", label: "AI Uptime", value: "99.97%" },
    { icon: "database", label: "Data Sources", value: "342" },
  ];

  const badges = [
    { label: "APMC Live", color: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/20" },
    { label: "12,480 Farms Connected", color: "bg-blue-500/15 text-blue-300 border border-blue-500/20" },
    { label: "Real-time Data", color: "bg-amber-500/15 text-amber-300 border border-amber-500/20" },
    { label: "NPA: ₹2,275", color: "bg-purple-500/15 text-purple-300 border border-purple-500/20" },
  ];

  const chatActions = [
    { icon: "trending_up", label: "Market Trends" },
    { icon: "analytics", label: "Yield Prediction" },
    { icon: "payment", label: "Fair Price" },
    { icon: "weather_sunny", label: "Weather Advisory" },
    { icon: "security", label: "Risk Assessment" },
  ];

  return (
    <Layout>
      <div className="relative">
        <div className="bg-radial-emerald">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/20 to-transparent" />
          <div className="relative max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center"><span className="material-symbols-outlined fill text-white text-xl">auto_awesome</span></div>
                <div>
                  <h1 className="font-display-lg font-bold text-xl text-white">KisanAI Copilot</h1>
                  <p className="text-xs text-emerald-400">● Intelligence Layer Active</p>
                </div>
              </div>
              <div className="flex-1"></div>
              <div className="flex items-center gap-2">
                {["farmer", "worker", "buyer"].map((role) => (
                  <button key={role} onClick={() => setActiveRole(role)} className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${activeRole === role ? "bg-emerald-600 text-white" : "bg-white/5 text-[#bbcabf] hover:text-white"}`}>{role}</button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {badges.map((badge, i) => (
                <span key={i} className={`px-3 py-1 rounded-full border text-xs font-medium ${badge.color}`}>{badge.label}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <div className="glass-panel rounded-2xl p-6 border-l-4 border-l-amber-500">
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined fill text-amber-400 text-lg">warning</span>
                  <h3 className="font-headline-sm font-semibold text-white">Active Alerts</h3>
                </div>
                <div className="space-y-3">
                  {alerts.map((alert, i) => (
                    <div key={i} className="p-3 rounded-lg bg-white/5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-white">{alert.title}</span>
                        <span className={`text-xs font-medium ${alert.color}`}>{alert.severity}</span>
                      </div>
                      <p className="text-xs text-[#bbcabf]">Crop: {alert.crop}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined fill text-emerald-400 text-lg">scale</span>
                  <h3 className="font-headline-sm font-semibold text-white">Case Resolvers</h3>
                </div>
                <div className="space-y-3">
                  {caseResolvers.map((resolver, i) => (
                    <div key={i} className="p-3 rounded-lg bg-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">{resolver.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${resolver.color}`}>Active</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(resolver.resolved / resolver.cases) * 100}%` }}></div>
                        </div>
                        <span className="text-xs text-[#bbcabf]">{resolver.resolved}/{resolver.cases}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined fill text-emerald-400 text-lg">analytics</span>
                  <h3 className="font-headline-sm font-semibold text-white">Live Telemetry</h3>
                </div>
                <div className="space-y-2">
                  {telemetry.map((t, i) => (
                    <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/5">
                      <span className="material-symbols-outlined text-emerald-400 text-lg">{t.icon}</span>
                      <div className="flex-1">
                        <p className="text-xs text-[#bbcabf]">{t.label}</p>
                        <p className="text-sm font-semibold text-white font-metric-number">{t.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="glass-panel rounded-2xl overflow-hidden flex flex-col" style={{ height: "600px" }}>
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center"><span className="material-symbols-outlined fill text-white text-lg">auto_awesome</span></div>
                    <div>
                      <h3 className="font-headline-sm font-semibold text-white">KisanAI Copilot</h3>
                      <p className="text-xs text-emerald-400">● Online — {messages.length} conversations today</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-white/5 transition-colors"><span className="material-symbols-outlined text-[#bbcabf]">translate</span></button>
                    <button onClick={() => addToast("Notification settings opened", "info")} className="p-2 rounded-lg hover:bg-white/5 transition-colors"><span className="material-symbols-outlined text-[#bbcabf]">notifications</span></button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "ai" ? "" : "justify-end"}`}>
                      <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === "ai" ? "bg-white/5 text-white" : "bg-emerald-600/20 text-emerald-300"}`}>
                        <p className="text-sm leading-relaxed">{msg.text}</p>
                        <p className="text-[10px] text-[#5c6b62] mt-1 text-right">{msg.time}</p>
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] rounded-2xl p-4 bg-white/5 text-white">
                        <p className="text-sm leading-relaxed animate-pulse">Analyzing...</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="px-6 py-3 border-t border-white/5">
                  <div className="flex gap-2 overflow-x-auto">
                    {chatActions.map((action, i) => (
                      <button key={i} onClick={() => addToast(`Fetching ${action.label} data...`, "info")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-[#bbcabf] hover:bg-emerald-500/10 hover:border-emerald-500/20 hover:text-emerald-300 transition-colors whitespace-nowrap">
                        <span className="material-symbols-outlined text-base">{action.icon}</span>
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 relative">
                      <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder="Ask KisanAI anything..." className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-[#5c6b62] focus:outline-none focus:border-emerald-500/50 transition-colors" />
                    </div>
                    <button onClick={() => addToast("Voice input activated", "info")} className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"><span className="material-symbols-outlined text-[#bbcabf]">mic</span></button>
                    <button onClick={handleSend} disabled={chatLoading} className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-emerald-500/30 transition-all disabled:opacity-50"><span className="material-symbols-outlined text-lg">send</span></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-20 left-0 right-0 z-40 bg-radial-amber">
          <div className="max-w-7xl mx-auto px-4 py-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-4 text-[#bbcabf]">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot"></span>System Operational</span>
                <span>|</span><span>Latency: 12ms</span>
                <span>|</span><span>Uptime: 99.97%</span>
              </div>
              <div className="flex items-center gap-3">
                <span>Model: AgriGPT-v4</span>
                <span>|</span>
                <span className="text-emerald-400">All services healthy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Role } from "@/lib/auth";

const roles: { id: Role; name: string; detail: string; icon: string; image: string }[] = [
  { id: "farmer", name: "Farmer", detail: "Protect and sell your harvest", icon: "🌾", image: "/farm-tractor-v2.jpg" },
  { id: "worker", name: "Worker", detail: "Find trusted work nearby", icon: "🧑‍🌾", image: "/farm-worker-v2.jpg" },
  { id: "buyer", name: "Crop buyer", detail: "Source directly from farms", icon: "🌱", image: "/farm-buyer-v2.jpg" },
];

export default function AuthPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("farmer");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedRole = roles.find((option) => option.id === role)!;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode === "register" ? "register" : "login", role, name: form.name, phone: form.phone, password: form.password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Authentication failed.");
      router.replace(role === "farmer" ? "/farmer" : role === "worker" ? "/worker" : "/buyer");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main key={role} className="relative min-h-screen overflow-hidden bg-[#07120f] bg-cover bg-center text-white transition-all duration-700" style={{ backgroundImage: `url('${selectedRole.image}')` }}>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,13,9,.12)_0%,rgba(3,13,9,.30)_48%,rgba(3,13,9,.48)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(4,13,9,.32),transparent_48%,rgba(4,13,9,.08))]" />

      <header className="relative z-10 flex items-center justify-between border-b border-white/15 bg-slate-950/25 px-5 py-4 backdrop-blur-md lg:px-10">
        <Link href="/auth" className="flex items-center gap-3" aria-label="AgriFarm sign in">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200/25 bg-emerald-300/15 text-xl">🌱</span>
          <span><strong className="text-lg font-bold tracking-tight">Khet<span className="text-emerald-300">Connect</span></strong><small className="block text-[9px] tracking-[.18em] text-emerald-100/75">FARM TO MARKET, TOGETHER</small></span>
        </Link>
        <span className="hidden items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-300/10 px-3 py-2 text-xs text-emerald-100 sm:flex"><i className="h-2 w-2 rounded-full bg-emerald-300"/> Secure role-based access</span>
      </header>

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-73px)] max-w-[1400px] items-center gap-8 px-5 py-8 lg:grid-cols-[1fr_470px] lg:gap-16 lg:px-10 lg:py-12">
        <section className="max-w-2xl py-3 lg:py-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200/25 bg-slate-950/25 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-100"><i className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> HARVEST · CREW · MARKETPLACE</div>
          <h1 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-white md:text-5xl lg:text-6xl">A better season starts with the right connection.</h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-white/80 md:text-base">One trusted place to find farm crews, protect your crops from the weather, and reach fair mandi prices.</p>

          <div className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
            {roles.map((option) => <button key={option.id} type="button" onClick={() => { setRole(option.id); setError(""); }} aria-pressed={role === option.id} className={`group rounded-2xl border p-4 text-left transition duration-200 ${role === option.id ? "border-emerald-200/70 bg-emerald-950/50 shadow-[0_12px_40px_rgba(16,185,129,.16)]" : "border-white/25 bg-slate-950/45 hover:border-white/50 hover:bg-slate-950/55"}`}><span className="text-2xl">{option.icon}</span><strong className="mt-3 block text-sm">{option.name}</strong><span className="mt-1 block text-[11px] leading-4 text-white/80">{option.detail}</span></button>)}
          </div>
          <div className="mt-6 flex items-center gap-3 text-xs text-white/75"><span className="text-emerald-300">✓</span> Your {selectedRole.name.toLowerCase()} workspace is tailored to what you do.</div>
        </section>

        <section className="w-full rounded-3xl border border-white/25 bg-slate-950/70 p-6 shadow-[0_28px_90px_rgba(0,0,0,.38)] backdrop-blur-[3px] sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div><div className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-200">{selectedRole.icon} {selectedRole.name} access</div><h2 className="mt-2 text-2xl font-bold">{mode === "login" ? "Welcome back" : "Join AgriFarm"}</h2><p className="mt-1 text-xs text-white/65">{mode === "login" ? "Sign in to continue to your workspace." : "Create your secure account to get started."}</p></div>
          </div>

          <div className="mb-5 grid grid-cols-2 rounded-xl border border-white/10 bg-black/20 p-1" role="tablist" aria-label="Account access">
            {(["login", "register"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={mode === item} onClick={() => { setMode(item); setError(""); }} className={`rounded-lg px-3 py-2.5 text-sm font-semibold capitalize transition ${mode === item ? "bg-emerald-400 text-[#052117] shadow" : "text-white/65 hover:text-white"}`}>{item === "login" ? "Sign in" : "Create account"}</button>)}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && <label className="block text-xs font-medium text-white/75">Full name<input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-emerald-300/60"/></label>}
            <label className="block text-xs font-medium text-white/75">Phone number<input required type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 43210" className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-emerald-300/60"/><span className="mt-1 block text-[10px] text-white/45">7–15 digits; spaces, +, and country codes are accepted.</span></label>
            <label className="block text-xs font-medium text-white/75">Password<input required type="password" minLength={8} maxLength={128} autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/25 px-4 py-3.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-emerald-300/60"/></label>
            {error && <p role="alert" className="rounded-lg border border-rose-300/25 bg-rose-400/10 px-3 py-2.5 text-xs leading-5 text-rose-100">{error}</p>}
            <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-emerald-300 px-4 py-3.5 text-sm font-bold text-[#062117] shadow-[0_10px_30px_rgba(16,185,129,.2)] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60">{loading ? "Please wait…" : mode === "login" ? `Sign in as ${selectedRole.name}` : `Create ${selectedRole.name} account`}<span aria-hidden="true">→</span></button>
          </form>
          <p className="mt-5 text-center text-[11px] leading-5 text-white/50">Your password is stored securely. Phone verification can be connected when an SMS provider is configured.</p>
        </section>
      </div>
    </main>
  );
}

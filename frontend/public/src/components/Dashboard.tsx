"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Role = "farmer" | "worker" | "buyer";
type CropListing = { id: string; farmer_id: string; crop: string; grade: string; price: string; quantity: string; status: string; bids: number };
type WorkRequest = { id: string; farmer_id: string; title: string; location: string; pay: string; duration: string; status: string };
type Offer = { id: string; buyer_id: string; listing_id: string; crop: string; quantity: string; price: string; status: string };
type SignedInUser = { id: string; name: string; phone: string; role: Role };
const roleBackground: Record<Role, string> = { farmer: "/farm-tractor-v2.jpg", worker: "/farm-worker-v2.jpg", buyer: "/farm-buyer-v2.jpg" };

const roleLabel: Record<Role, string> = { farmer: "Farmer Portal", worker: "Worker Portal", buyer: "Buyer Portal" };

const initialLots: CropListing[] = [
  { id: "LOT-2847", farmer_id: "USR-001", crop: "Sharbati Golden Wheat", grade: "Grade A", quantity: "220 quintal", price: "₹2,480 / qtl", status: "active", bids: 12 },
  { id: "LOT-2848", farmer_id: "USR-002", crop: "Pusa 1121 Basmati", grade: "Premium", quantity: "150 quintal", price: "₹4,120 / qtl", status: "active", bids: 8 },
  { id: "LOT-2849", farmer_id: "USR-003", crop: "Yellow Mustard Seed", grade: "42% oil", quantity: "90 quintal", price: "₹5,750 / qtl", status: "active", bids: 15 },
];
const initialWork: WorkRequest[] = [
  { id: "WR-001", farmer_id: "USR-001", title: "Wheat harvest · 1 acre", location: "Karnal, Haryana · 2.4 km", pay: "₹650 / day", duration: "3 days", status: "pending" },
  { id: "WR-002", farmer_id: "USR-002", title: "Bagging & tarping crew", location: "Panipat, Haryana · 7 km", pay: "₹540 / day", duration: "1 day", status: "pending" },
];

export default function Dashboard({ initialRole = "farmer" }: { initialRole?: Role }) {
  const router = useRouter();
  const role = initialRole;
  const [tab, setTab] = useState(initialRole === "farmer" ? "Overview" : initialRole === "worker" ? "My work" : "My purchases");
  const [lots, setLots] = useState(initialLots);
  const [jobs, setJobs] = useState(initialWork);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [signedInUser, setSignedInUser] = useState<SignedInUser | null>(null);
  const [form, setForm] = useState({ crop: "Wheat", quantity: "", price: "", title: "", location: "Karnal, Haryana", pay: "650", duration: "3 days" });

  const refresh = useCallback(async () => {
    try {
      const [cropRes, workRes, offerRes] = await Promise.all([
        fetch("/api/crops?type=listings", { cache: "no-store" }),
        fetch("/api/work", { cache: "no-store" }),
        fetch("/api/offers", { cache: "no-store" }),
      ]);
      if (cropRes.ok) { const data = await cropRes.json(); if (data.length) setLots(data); }
      if (workRes.ok) { const data = await workRes.json(); if (data.length) setJobs(data); }
      if (offerRes.ok) setOffers(await offerRes.json());
    } catch { /* Keep the locally rendered sample market available while offline. */ }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadMarket() {
      try {
        const [cropRes, workRes, offerRes] = await Promise.all([
          fetch("/api/crops?type=listings", { cache: "no-store" }),
          fetch("/api/work", { cache: "no-store" }),
          fetch("/api/offers", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (cropRes.ok) { const data = await cropRes.json(); if (active && data.length) setLots(data); }
        if (workRes.ok) { const data = await workRes.json(); if (active && data.length) setJobs(data); }
        if (offerRes.ok) { const data = await offerRes.json(); if (active) setOffers(data); }
      } catch { /* Keep the locally rendered sample market available while offline. */ }
    }
    void loadMarket();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    fetch("/api/auth", { cache: "no-store" }).then((response) => response.json()).then((result) => {
      if (result.authenticated && result.user) setSignedInUser(result.user);
    }).catch(() => undefined);
  }, []);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(""), 3200); return () => window.clearTimeout(timer); }, [notice]);

  const visibleLots = useMemo(() => lots.filter((lot) => {
    if (role === "farmer" && tab === "My harvest" && lot.farmer_id !== signedInUser?.id) return false;
    return `${lot.crop} ${lot.grade} ${lot.id}`.toLowerCase().includes(search.toLowerCase());
  }), [lots, role, signedInUser?.id, tab, search]);
  const navTabs = role === "farmer" ? ["Overview", "Farm & Crew", "My harvest"] : role === "worker" ? ["My work", "Find work"] : ["My purchases", "Browse crops"];

  async function signOut() {
    await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
    router.replace("/auth");
    router.refresh();
  }

  async function submitListing(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    const isWork = role === "farmer" && tab === "Farm & Crew";
    const endpoint = isWork ? "/api/work" : "/api/crops";
    const payload = isWork
      ? { title: form.title, location: form.location, pay: `₹${form.pay}/day`, duration: form.duration }
      : { name: form.crop, crop: form.crop, grade: "Grade A", quantity: `${form.quantity} quintal`, price: `₹${form.price}/qtl`, location: form.location };
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("Could not save your listing. Please try again.");
      setNotice(isWork ? "Your crew request is live." : "Your harvest is now listed for buyers.");
      setShowForm(false); setForm((current) => ({ ...current, title: "", quantity: "", price: "" })); await refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not save your listing."); }
    finally { setBusy(false); }
  }

  async function placeOffer(lot: CropListing) {
    setBusy(true);
    try {
      const response = await fetch("/api/offers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ listing_id: lot.id }) });
      if (!response.ok) throw new Error("Offer could not be placed.");
      const created = await response.json();
      setOffers((current) => [created, ...current]);
      setNotice(`Offer sent for ${lot.crop}. The farmer will review it shortly.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : "Offer could not be placed."); }
    finally { setBusy(false); }
  }

  async function applyForWork(job: WorkRequest) {
    try {
      const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ work_id: job.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Application could not be submitted.");
      setNotice("Application sent. The farmer will contact you shortly.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Application could not be submitted."); }
  }

  const pageTitle = role === "farmer" ? "Your farm, moving forward." : role === "worker" ? "Find your next field job." : "Source direct from the farm.";
  const pageSubtitle = role === "farmer" ? "Harvest planning, trusted crews and fair mandi prices — all in one place." : role === "worker" ? "Verified local jobs, fair wages and clear schedules. Work when it suits you." : "Fresh, verified produce with transparent prices and direct farmer connections.";

  return (
    <div className="min-h-screen bg-[#07120f] bg-cover bg-fixed bg-center text-[#e5f1eb]" style={{ backgroundImage: `linear-gradient(180deg, rgba(4,13,9,.18) 0%, rgba(4,13,9,.28) 48%, rgba(4,13,9,.4) 100%), url('${roleBackground[role]}')` }}>
      <header className="sticky top-0 z-40 border-b border-white/[.12] bg-[#07140f]/45 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-3 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="AgriFarm home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-300/20 bg-emerald-400/10 text-emerald-300"><span aria-hidden="true" className="text-xl">🌱</span></span>
            <span><strong className="block text-[18px] font-bold tracking-tight">Khet<span className="text-emerald-300">Connect</span></strong><small className="block text-[10px] tracking-[.15em] text-[#8fa79a]">FARM TO MARKET, TOGETHER</small></span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-lg border border-emerald-300/15 bg-emerald-400/[.06] px-3 py-2 text-xs text-emerald-200 sm:flex"><i className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#34d399]"/> Mandi live</span>
            {signedInUser ? <><span className="hidden max-w-36 truncate text-xs text-white/80 sm:inline">{signedInUser.name}</span><button onClick={() => void signOut()} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#c1d1c8] hover:border-emerald-300/30 hover:text-white">Sign out</button></> : <Link href="/auth" className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#c1d1c8] hover:border-emerald-300/30 hover:text-white">Sign in</Link>}
            <span className="flex flex-col items-center gap-1"><span className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-300/20 bg-gradient-to-br from-emerald-300/20 to-lime-200/10 text-sm font-bold uppercase text-emerald-100" aria-label={`${roleLabel[role]} profile`}>{signedInUser?.name?.charAt(0) || "A"}</span><span className="text-[9px] font-semibold text-emerald-100">{roleLabel[role]}</span></span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 pb-20 pt-7 lg:px-8">
        <section className="relative overflow-hidden rounded-2xl border border-white/[.14] bg-[#10231a]/24 px-6 py-7 shadow-[0_18px_55px_rgba(0,0,0,.18)] backdrop-blur-md md:px-9 md:py-9">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_88%_5%,rgba(45,212,150,.17),transparent_36%),radial-gradient(ellipse_at_5%_110%,rgba(202,178,69,.1),transparent_42%)]"/>
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[.07] px-3 py-1 text-[11px] font-semibold tracking-wide text-emerald-200"><i className="h-1.5 w-1.5 rounded-full bg-emerald-300"/> NORTH GRID · HARYANA</div>
              <h1 className="text-3xl font-bold tracking-tight text-white md:text-[38px]">{pageTitle}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#a9bdb1] md:text-[15px]">{pageSubtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-xl border border-white/[.08] bg-black/20 px-4 py-3"><span className="block text-[10px] uppercase tracking-wider text-[#82988b]">Rain window</span><b className="mt-1 block text-sm text-amber-200">Today · 4:30 PM</b></div>
              <div className="rounded-xl border border-white/[.08] bg-black/20 px-4 py-3"><span className="block text-[10px] uppercase tracking-wider text-[#82988b]">Wheat spot</span><b className="mt-1 block text-sm text-emerald-200">₹2,480 <small className="font-normal text-[#92a89b]">/ quintal</small></b></div>
              <button onClick={() => role === "farmer" ? setShowForm(true) : role === "worker" ? setTab("Find work") : setTab("Browse crops")} className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-[#062117] shadow-[0_8px_30px_rgba(52,211,153,.15)] transition hover:bg-emerald-300"><span className="inline-flex h-5 w-5 items-center justify-center text-base font-bold leading-none">{role === "farmer" ? "+" : role === "worker" ? "⌕" : "🏪"}</span>{role === "farmer" ? "Create listing" : role === "worker" ? "Find a job" : "Find produce"}</button>
            </div>
          </div>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(role === "farmer" ? [
            ["Field crew", "18 / 24", "6 roles open", "👥"], ["Protected yield", "74.2%", "275 quintal", "🛡️"], ["Sales this season", "₹1.48L", "+12.4% vs MSP", "₹"], ["Rain readiness", "Good", "2 fields need cover", "☔"],
          ] : role === "worker" ? [
            ["Nearby openings", String(jobs.length + 7), "Within 15 km", "🧤"], ["Average day rate", "₹620", "+8% this month", "₹"], ["Days worked", "18", "This month", "📅"], ["Your rating", "4.8 ★", "12 verified jobs", "★"],
          ] : [
            ["Active listings", String(lots.length), "Verified farms", "🌾"], ["Wheat spot", "₹2,480", "+3.8% today", "↗"], ["Open offers", String(offers.length), "Awaiting farmer", "▤"], ["Protected orders", "₹84.2k", "Escrow secured", "✓"],
          ]).map(([label, value, note, icon]) => <div key={label} className="rounded-xl border border-white/[.14] bg-slate-950/40 p-4 shadow-[0_10px_30px_rgba(0,0,0,.12)] backdrop-blur-md md:p-5"><div className="flex items-center justify-between"><span className="text-xs text-[#c0d0c6]">{label}</span><span className="material-symbols-outlined text-[18px] text-emerald-300">{icon}</span></div><b className="mt-2 block text-2xl tracking-tight text-white">{value}</b><small className="mt-1 block text-[11px] text-emerald-200/90">{note}</small></div>)}
        </section>

        <div className="mt-7 flex items-center justify-between gap-4 border-b border-white/[.08] pb-3">
          <div className="flex gap-1 overflow-x-auto">{navTabs.map((name) => <button key={name} onClick={() => setTab(name)} className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${tab === name ? "bg-emerald-300/10 text-emerald-200" : "text-[#8fa397] hover:text-white"}`}>{name}</button>)}</div>
          {(role === "buyer" || tab === "My harvest") && <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-slate-950/50 backdrop-blur-md px-3 py-2 sm:flex"><span className="material-symbols-outlined text-[17px] text-[#8fa397]">⌕</span><input aria-label="Search crops" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search crops or lot…" className="w-44 bg-transparent text-xs text-white outline-none placeholder:text-[#74887c]"/></div>}
        </div>

        {role === "farmer" && <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <section className="rounded-2xl border border-white/[.14] bg-slate-950/40 p-5 shadow-[0_18px_45px_rgba(0,0,0,.18)] backdrop-blur-md md:p-6">
            <div className="mb-5 flex items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-300">{tab === "Farm & Crew" ? "Harvest labor" : "Price discovery · APMC"}</p><h2 className="mt-1 text-xl font-bold text-white">{tab === "Farm & Crew" ? "Crew requests near your farm" : tab === "My harvest" ? "Your crop listings" : "Mandi prices & direct bids"}</h2></div><span className="rounded-full border border-emerald-300/20 bg-emerald-300/[.06] px-2.5 py-1 text-[10px] text-emerald-200">● Live market</span></div>
            {tab === "Farm & Crew" ? <div className="space-y-3">{jobs.filter((job) => job.farmer_id === signedInUser?.id).map((job) => <div key={job.id} className="flex flex-col justify-between gap-4 rounded-xl border border-white/[.07] bg-slate-900/38 backdrop-blur-sm p-4 sm:flex-row sm:items-center"><div><b className="text-sm text-white">{job.title}</b><p className="mt-1 text-xs text-[#92a89b]">{job.location} · {job.duration}</p></div><div className="flex items-center gap-3"><b className="text-sm text-emerald-200">{job.pay}</b><span className="rounded-full bg-amber-300/10 px-2 py-1 text-[10px] text-amber-200">{job.status}</span></div></div>)}<button onClick={() => setShowForm(true)} className="w-full rounded-xl border border-dashed border-emerald-300/25 py-3 text-sm font-semibold text-emerald-200 hover:bg-emerald-300/[.05]">+ Post a harvest crew request</button></div> : <div className="space-y-3">{visibleLots.map((lot) => <article key={lot.id} className="grid gap-4 rounded-xl border border-white/[.07] bg-slate-900/38 backdrop-blur-sm p-4 md:grid-cols-[1fr_auto] md:items-center"><div className="flex items-start gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-lime-200/10 bg-lime-300/[.07] text-xl">🌾</div><div><div className="flex flex-wrap items-center gap-2"><b className="text-sm text-white">{lot.crop}</b><span className="rounded bg-emerald-300/10 px-2 py-0.5 text-[10px] text-emerald-200">{lot.grade}</span></div><p className="mt-1 text-xs text-[#91a69a]">{lot.id} · {lot.quantity} · {lot.bids} buyer bids</p><p className="mt-2 text-[11px] text-[#82988b]">Govt. MSP <b className="text-[#cad8cf]">₹2,275/qtl</b><span className="mx-2 text-[#4f6859]">·</span><span className="text-emerald-200">+₹205 premium</span></p></div></div><div className="flex items-center justify-between gap-3 md:flex-col md:items-end"><b className="text-lg text-emerald-200">{lot.price}</b><button onClick={() => setNotice(`Top bid for ${lot.crop}: ₹2,520/qtl · 4 verified buyers`)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-[#c8d7cf] hover:border-emerald-300/30">Compare bids →</button></div></article>)}{visibleLots.length === 0 && <p className="py-12 text-center text-sm text-[#91a69a]">No listings match “{search}”.</p>}</div>}
          </section>
          <aside className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-amber-200/15 bg-[#171b12]/50 backdrop-blur-md p-5"><div className="flex items-center justify-between"><p className="text-[10px] font-bold uppercase tracking-[.17em] text-amber-200">Weather alert · Karnal</p><span className="rounded-full bg-rose-300/10 px-2 py-1 text-[9px] font-bold text-rose-200">ACT SOON</span></div><h3 className="mt-3 text-lg font-bold text-white">Rain expected in 4 hours</h3><p className="mt-2 text-xs leading-5 text-[#b2b6a5]">A rainfall front is approaching Sector 4. Move cut wheat under cover and confirm your field crew before the evening.</p><div className="mt-4 flex items-center justify-between rounded-lg bg-black/20 px-3 py-2 text-xs"><span className="text-[#92a89b]">Nearby verified crews</span><b className="text-emerald-200">12 within 8 km</b></div><button onClick={() => { setTab("Farm & Crew"); setShowForm(true); }} className="mt-3 w-full rounded-lg bg-amber-300 px-3 py-2.5 text-xs font-bold text-[#2b250f] hover:bg-amber-200">Post urgent crew request</button></section>
            <section className="rounded-2xl border border-white/[.08] bg-slate-950/40 backdrop-blur-md p-5"><div className="flex items-center justify-between"><h3 className="text-sm font-bold text-white">Farm at a glance</h3><button onClick={() => setTab("My harvest")} className="text-[11px] text-emerald-200">Details →</button></div><div className="mt-4 space-y-4">{[["Land under cultivation", "12.5 acres", 78], ["Harvest protected", "74% ready", 74], ["Crew confirmed", "18 of 24 workers", 75]].map(([name, value, amount]) => <div key={String(name)}><div className="mb-2 flex justify-between text-xs"><span className="text-[#96aa9e]">{name}</span><b className="text-[#d9e5dd]">{value}</b></div><div className="h-1.5 rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-emerald-300" style={{ width: `${amount}%` }}/></div></div>)}</div></section>
          </aside>
        </div>}

        {role === "worker" && <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_1fr]"><section className="rounded-2xl border border-white/[.08] bg-slate-950/40 backdrop-blur-md p-5 md:p-6"><div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-300">{tab === "Find work" ? "Open dispatch" : "Your activity"}</p><h2 className="mt-1 text-xl font-bold text-white">{tab === "Find work" ? "Jobs near you" : "Currently on the field"}</h2></div><span className="rounded-full bg-emerald-300/10 px-2.5 py-1 text-[10px] text-emerald-200">12 nearby crews</span></div>{tab === "My work" && <div className="mb-3 rounded-xl border border-emerald-300/10 bg-emerald-300/[.04] p-4"><b className="text-sm text-white">Sharbati wheat harvest</b><p className="mt-1 text-xs text-[#96aa9e]">Karnal · Day 2 of 3 · ₹650/day</p><div className="mt-3 h-1.5 rounded-full bg-white/[.07]"><div className="h-full w-2/3 rounded-full bg-emerald-300"/></div></div>}{jobs.filter((job) => job.status === "pending").map((job) => <div key={job.id} className="mb-3 flex flex-col justify-between gap-3 rounded-xl border border-white/[.07] bg-slate-900/38 backdrop-blur-sm p-4 sm:flex-row sm:items-center"><div><b className="text-sm text-white">{job.title}</b><p className="mt-1 text-xs text-[#91a69a]">{job.location} · {job.duration}</p></div><div className="flex items-center justify-between gap-4"><b className="text-sm text-emerald-200">{job.pay}</b><button onClick={() => void applyForWork(job)} className="rounded-lg bg-emerald-300 px-3 py-2 text-xs font-bold text-[#062117]">Apply</button></div></div>)}</section><aside className="space-y-5"><section className="rounded-2xl border border-white/[.08] bg-slate-950/40 backdrop-blur-md p-5"><h3 className="text-sm font-bold text-white">Recent work & earnings</h3><div className="mt-4 space-y-3">{[["Rice transplanting · Day 4", "Paid · ₹2,400", "emerald"], ["Field irrigation · Day 2", "In progress", "amber"], ["Mustard harvest · 3 days", "Paid · ₹1,950", "emerald"]].map(([title, state, color]) => <div key={title} className="flex items-center justify-between rounded-lg bg-white/[.03] p-3"><span className="text-xs text-[#c2d0c8]">{title}</span><span className={`text-[10px] ${color === "emerald" ? "text-emerald-200" : "text-amber-200"}`}>{state}</span></div>)}</div></section><section className="rounded-2xl border border-emerald-300/10 bg-emerald-300/[.04] p-5"><p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Fair wage guide</p><h3 className="mt-2 text-xl font-bold text-white">₹540 <small className="text-sm font-normal text-[#91a69a]">typical day rate</small></h3><p className="mt-2 text-xs leading-5 text-[#96aa9e]">Karnal district · Emergency harvest work typically pays ₹600–700/day.</p><button onClick={() => setTab("Find work")} className="mt-4 text-xs font-semibold text-emerald-200">Browse urgent jobs →</button></section></aside></div>}

        {role === "buyer" && <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]"><section className="rounded-2xl border border-white/[.08] bg-slate-950/40 backdrop-blur-md p-5 md:p-6"><div className="mb-5 flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-300">{tab === "Browse crops" ? "Direct farm sourcing" : "Your account"}</p><h2 className="mt-1 text-xl font-bold text-white">{tab === "Browse crops" ? "Available harvests" : "Purchases & saved lots"}</h2></div><span className="rounded-full border border-emerald-300/20 bg-emerald-300/[.06] px-2.5 py-1 text-[10px] text-emerald-200">Verified farm gate</span></div>{tab === "My purchases" && <div className="mb-4 rounded-xl border border-emerald-300/10 bg-emerald-300/[.04] p-4"><b className="text-sm text-white">Recent orders</b><p className="mt-1 text-xs text-[#96aa9e]">Your accepted and in-progress crop purchases appear here.</p>{offers.filter((offer) => offer.buyer_id === signedInUser?.id).map((offer) => <div key={offer.id} className="mt-3 flex justify-between rounded-lg bg-black/20 p-3 text-xs"><span>{offer.crop} · {offer.quantity}</span><span className="text-emerald-200">{offer.status}</span></div>)}</div>}<div className="space-y-3">{visibleLots.map((lot, index) => <article key={lot.id} className="overflow-hidden rounded-xl border border-white/[.07] bg-slate-900/38 backdrop-blur-sm"><div className={`flex min-h-28 items-end bg-gradient-to-br ${index === 1 ? "from-sky-900/70 via-green-950 to-[#14271a]" : "from-amber-900/60 via-green-950 to-[#14271a]"} p-4`}><span className="rounded-md border border-white/10 bg-black/35 px-2 py-1 text-[10px] font-semibold text-emerald-100">{lot.grade} verified</span></div><div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"><div><b className="text-sm text-white">{lot.crop}</b><p className="mt-1 text-xs text-[#91a69a]">North grid farm · {lot.quantity} · Harvest ready</p><p className="mt-2 text-xs text-[#adc0b4]">Moisture 10.8% <span className="mx-2 text-[#4f6859]">·</span> Dispatch immediate</p></div><div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end"><b className="text-lg text-emerald-200">{lot.price}</b><button disabled={busy} onClick={() => void placeOffer(lot)} className="rounded-lg bg-emerald-300 px-4 py-2.5 text-xs font-bold text-[#062117] transition hover:bg-emerald-200 disabled:opacity-50">Place direct offer ↗</button></div></div></article>)}</div></section><aside className="space-y-5"><section className="rounded-2xl border border-white/[.08] bg-slate-950/40 backdrop-blur-md p-5"><h3 className="text-sm font-bold text-white">Live mandi benchmarks</h3><p className="mt-1 text-xs text-[#91a69a]">Today · Karnal APMC</p><div className="mt-4 space-y-3">{[["Sharbati wheat", "₹2,480", "+3.8%"], ["Basmati 1121", "₹4,120", "+5.2%"], ["Mustard seed", "₹5,750", "steady"]].map(([name, value, change]) => <div key={name} className="flex items-center justify-between border-b border-white/[.06] pb-3"><span className="text-xs text-[#c1d0c7]">{name}</span><span className="text-xs font-semibold text-white">{value} <small className="font-normal text-emerald-200">{change}</small></span></div>)}</div></section><section className="flex items-start gap-3 rounded-2xl border border-emerald-300/10 bg-emerald-300/[.04] p-5"><span className="material-symbols-outlined text-emerald-300">🛡️</span><div><h3 className="text-sm font-bold text-white">Direct Kisan escrow</h3><p className="mt-1 text-xs leading-5 text-[#96aa9e]">Funds stay protected until weighbridge quality checks pass at delivery.</p></div></section></aside></div>}
      </main>

      <footer className="border-t border-white/[.07] bg-[#07140f]/55 backdrop-blur-xl"><div className="mx-auto flex max-w-[1500px] flex-wrap justify-between gap-3 px-5 py-5 text-[11px] text-[#82988b] lg:px-8"><span><i className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-300"/> AgriFarm intelligent farm network · © 2026</span><span>Fair prices · Verified crews · Protected harvests</span></div></footer>

      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-emerald-200/20 bg-[#10241a] px-5 py-3 text-sm text-emerald-100 shadow-xl">{notice}</div>}
      {showForm && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><section role="dialog" aria-modal="true" aria-labelledby="form-title" className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-950/50 backdrop-blur-md p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">AgriFarm marketplace</p><h2 id="form-title" className="mt-1 text-xl font-bold text-white">{role === "farmer" ? tab === "Farm & Crew" ? "Find your harvest crew" : "List your harvest" : role === "worker" ? "Set your availability" : "Find local produce"}</h2></div><button onClick={() => setShowForm(false)} aria-label="Close" className="rounded-lg p-1 text-[#9aaca1] hover:bg-white/5"><span className="material-symbols-outlined">×</span></button></div><form onSubmit={submitListing} className="mt-5 space-y-4">{role === "farmer" && tab === "Farm & Crew" ? <><label className="block text-xs text-[#a8b9af]">Work needed<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Wheat harvest · 1 acre" className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label><label className="block text-xs text-[#a8b9af]">Location<input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label><div className="grid grid-cols-2 gap-3"><label className="block text-xs text-[#a8b9af]">Fair rate per day<input required type="number" min="1" value={form.pay} onChange={(e) => setForm({ ...form, pay: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label><label className="block text-xs text-[#a8b9af]">Duration<input required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label></div></> : <><label className="block text-xs text-[#a8b9af]">Crop<input required value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label><div className="grid grid-cols-2 gap-3"><label className="block text-xs text-[#a8b9af]">Quantity (quintals)<input required type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label><label className="block text-xs text-[#a8b9af]">Ask price (₹/qtl)<input required type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label></div><label className="block text-xs text-[#a8b9af]">Farm location<input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/20 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40"/></label></>}<div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-white/10 px-4 py-2.5 text-xs text-[#c4d1ca]">Cancel</button><button disabled={busy} className="rounded-lg bg-emerald-300 px-5 py-2.5 text-xs font-bold text-[#062117] disabled:opacity-50">{busy ? "Saving…" : "Publish"}</button></div></form></section></div>}
    </div>
  );
}

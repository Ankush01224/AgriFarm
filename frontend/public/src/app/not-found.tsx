import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found — AgriFarm",
  description: "The page you&apos;re looking for doesn&apos;t exist.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0f1412] flex items-center justify-center">
      <div className="text-center">
        <h1 className="font-headline text-6xl font-extrabold text-emerald-400 mb-4">404</h1>
        <h2 className="font-headline text-2xl text-white font-bold mb-2">Page Not Found</h2>
        <p className="text-[#bbcabf] text-sm mb-6">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
        <a href="/auth" className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-stone-950 font-bold text-sm shadow-[0_4px_16px_rgba(16,185,129,0.35)] transition-all">
          Go to Login
        </a>
      </div>
    </div>
  );
}


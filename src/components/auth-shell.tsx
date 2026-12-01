import Link from "next/link";

export function AuthShell({
  chip,
  quote,
  quoteSub,
  children,
}: {
  chip: string;
  quote: string;
  quoteSub: string;
  children: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen flex-1 lg:grid-cols-2">
      {/* Left hero panel — warm night-market gradient + serif quote */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r-2 border-ink bg-gradient-to-br from-[#2b1a5e] via-[#7047eb] to-[#a78bfa] p-10 text-white lg:flex">
        <div className="text-6xl tracking-widest drop-shadow-lg">🏮🛒🍜</div>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-black/30 px-3 py-1.5 text-xs font-bold uppercase tracking-wide">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {chip}
          </span>
          <h2 className="font-serif-display mt-4 max-w-md text-4xl font-bold leading-tight">
            &ldquo;{quote}&rdquo;
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
            {quoteSub}
          </p>
        </div>
        <p className="text-xs text-white/60">
          JomOrder — order management for home food businesses
        </p>
      </section>

      {/* Right form panel — clean cream background */}
      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}

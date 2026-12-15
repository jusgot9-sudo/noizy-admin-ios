import { ArrowLeft, ArrowUpRight, LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { startGoogleLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { safeSrc } from "@/lib/format";
import { btnGhost, btnPrimary } from "./ui";

function GateFrame({
  children,
  logoUrl,
  storeName,
}: {
  children: React.ReactNode;
  logoUrl: string;
  storeName: string;
}) {
  const logo = safeSrc(logoUrl);
  return (
    <div className="grid min-h-screen bg-ink lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-black lg:flex lg:flex-col lg:justify-between lg:p-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(circle at 40% 40%, black, transparent 75%)",
          }}
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-3">
          {logo ? <img src={logo} alt={storeName} className="h-11 w-11 rounded-md border border-line object-cover" /> : null}
          <span className="font-display text-sm font-bold tracking-[0.18em] text-white">
            NOIZY <span className="text-brand">CHEAT</span>
          </span>
        </div>

        <div className="relative">
          {logo ? (
            <img src={logo} alt="" className="brush-logo w-full max-w-md rounded-xl" />
          ) : (
            <div className="font-display text-7xl font-bold text-brand">N</div>
          )}
          <p className="mt-8 max-w-sm font-mono text-[10px] uppercase leading-relaxed tracking-[0.22em] text-fg-muted">
            Admin control · panels · prices · orders
          </p>
        </div>

        <p className="relative font-mono text-[9px] uppercase tracking-[0.18em] text-fg-muted">
          {storeName} · Sri Lanka · LKR store
        </p>
      </aside>

      <div className="grid place-items-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}

export function AdminGate({
  logoUrl,
  storeName,
}: {
  logoUrl: string;
  storeName: string;
}) {
  const authError = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("authError")
    : null;
  return (
    <GateFrame logoUrl={logoUrl} storeName={storeName}>
      <div className="kicker">Secure area</div>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">Admin control</h1>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">
        Sign in with an approved Google account to manage panels, prices, home page content and orders.
      </p>

      {authError ? (
        <p role="alert" className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
          {authError === "cancelled" ? "Google sign-in was cancelled." : "Google sign-in could not be completed. Please try again."}
        </p>
      ) : null}
      <button type="button" onClick={startGoogleLogin} className={`${btnPrimary} mt-7 w-full`}>
        Continue with Google
        <ArrowUpRight className="h-4 w-4" />
      </button>

      <div className="mt-4 flex items-start gap-2 rounded-md border border-line bg-surface p-3 text-[11px] leading-relaxed text-fg-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 flex-none text-brand" />
        Only the configured primary owner is bootstrapped automatically. Other accounts must be approved by the owner under Account / Access.
      </div>

      <a href="/" className={`${btnGhost} mt-6 w-full`}>
        <ArrowLeft className="h-4 w-4" />
        Back to the store
      </a>
    </GateFrame>
  );
}

export function AdminNotApproved({
  email,
  logoUrl,
  storeName,
}: {
  email: string;
  logoUrl: string;
  storeName: string;
}) {
  const logout = trpc.auth.logout.useMutation();

  return (
    <GateFrame logoUrl={logoUrl} storeName={storeName}>
      <div className="kicker text-brand">Access denied</div>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">Account not approved</h1>
      <p className="mt-3 text-sm leading-relaxed text-fg-muted">
        You are signed in as <strong className="text-white">{email || "this account"}</strong>, but this account
        is not on the store's admin list.
      </p>
      <div className="mt-4 flex items-start gap-2 rounded-md border border-brand/30 bg-brand/10 p-3 text-[11px] leading-relaxed text-brand-soft">
        <ShieldAlert className="mt-0.5 h-4 w-4 flex-none" />
        Ask the owner to add this exact email under Account / Access, then reload this page.
      </div>

      <button
        type="button"
        onClick={async () => {
          await logout.mutateAsync();
          window.location.href = "/admin2010";
        }}
        className={`${btnGhost} mt-6 w-full`}
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
      <a href="/" className={`${btnGhost} mt-2 w-full`}>
        <ArrowLeft className="h-4 w-4" />
        Back to the store
      </a>
    </GateFrame>
  );
}

export function AdminLoading({ label = "Checking your session…" }: { label?: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">{label}</p>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  Gift,
  KeyRound,
  HelpCircle,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Power,
  Search,
  Wallet,
  Settings,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { hasFullAccess, type AdminRole } from "@shared/store";
import { Link } from "wouter";
import { safeSrc } from "@/lib/format";

export type AdminSection =
  | "overview"
  | "products"
  | "prices"
  | "home"
  | "ai"
  | "reviews"
  | "faq"
  | "orders"
  | "messages"
  | "freepanels"
  | "manual"
  | "maintenance"
  | "settings"
  | "seo"
  | "wallet"
  | "customers"
  | "access";

const items: { id: AdminSection; label: string; icon: typeof LayoutDashboard; ownerOnly?: boolean; staffAllowed?: boolean }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Panels", icon: Package },
  { id: "prices", label: "Price list", icon: ClipboardList },
  { id: "home", label: "Home page", icon: House },
  { id: "ai", label: "AI copy desk", icon: Sparkles },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "faq", label: "FAQ", icon: HelpCircle },
  { id: "orders", label: "Orders", icon: ClipboardList, staffAllowed: true },
  { id: "messages", label: "Messages", icon: MessageSquare, staffAllowed: true },
  { id: "freepanels", label: "Free panels", icon: Gift },
  { id: "maintenance", label: "Maintenance", icon: Power },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "seo", label: "SEO", icon: Search },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "customers", label: "Customer recovery", icon: KeyRound },
  { id: "access", label: "Account / Access", icon: Users, ownerOnly: true },
  { id: "manual", label: "User manual", icon: BookOpen, staffAllowed: true },
];

const titles: Record<AdminSection, string> = {
  overview: "Overview",
  products: "Panels",
  prices: "Price list",
  home: "Home page",
  ai: "AI copy desk",
  reviews: "Reviews",
  faq: "FAQ",
  orders: "Orders",
  messages: "Messages",
  freepanels: "Free panels",
  manual: "User manual",
  maintenance: "Maintenance",
  settings: "Settings",
  seo: "SEO",
  wallet: "Wallet",
  customers: "Customer recovery",
  access: "Account / Access",
};

export function AdminShell({
  role,
  email,
  name,
  section,
  onSection,
  newOrders,
  live,
  logoUrl,
  children,
}: {
  role: AdminRole;
  email: string;
  name: string;
  section: AdminSection;
  onSection: (section: AdminSection) => void;
  newOrders: number;
  live: boolean;
  logoUrl: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const fallbackLogo = "/assets/noizy-logo.jpg";
  const requestedLogo = safeSrc(logoUrl);
  const [logo, setLogo] = useState(requestedLogo || fallbackLogo);
  const logout = trpc.auth.logout.useMutation();
  useEffect(() => {
    setLogo(requestedLogo || fallbackLogo);
    setLogoFailed(false);
  }, [requestedLogo]);

  const visibleItems = items.filter(item => {
    if (role === "staff") return item.staffAllowed;
    if (item.ownerOnly) return hasFullAccess(role);
    return true;
  });

  const roleLabel = role === "owner" ? "Owner" : role === "developer" ? "Developer" : role === "admin" ? "Admin" : "Staff";

  async function signOut() {
    await logout.mutateAsync();
    window.location.href = "/admin2010";
  }

  return (
    <div className="cyber-grid min-h-screen">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-[#070707] transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4">
          <Link href="/admin2010" className="flex items-center gap-2.5">
            {logoFailed ? (
              <span className="grid h-9 w-9 place-items-center rounded-md border border-brand/40 bg-black font-display text-sm font-bold text-brand">N</span>
            ) : (
              <img src={logo} alt="NOIZY CHEAT logo" onError={() => {
                if (logo !== fallbackLogo) setLogo(fallbackLogo);
                else setLogoFailed(true);
              }} className="h-9 w-9 flex-none rounded-md border border-brand/40 bg-black object-cover" />
            )}
            <span>
              <span className="block font-display text-[13px] font-bold leading-none tracking-[0.12em] text-white">
                NOIZY <span className="text-brand">CHEAT</span>
              </span>
              <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.18em] text-fg-muted">
                Admin control
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-8 w-8 place-items-center rounded text-fg-muted hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin sections">
          <p className="px-3 pb-2 pt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-fg-muted">
            {role === "staff" ? "Orders" : "Manage store"}
          </p>
          {visibleItems.map(item => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSection(item.id);
                  setOpen(false);
                }}
                className={`flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm transition ${
                  active
                    ? "bg-brand text-white shadow-[0_0_22px_rgba(255,43,28,0.28)]"
                    : "text-fg-muted hover:bg-raised hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 flex-none" />
                <span className="flex-1">{item.label}</span>
                {item.id === "orders" && newOrders > 0 ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                      active ? "bg-black/30 text-white" : "bg-brand text-white"
                    }`}
                  >
                    {newOrders}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">{name || email}</p>
              <p className="truncate font-mono text-[9px] text-fg-muted">{email}</p>
            </div>
            <span className="flex-none rounded-full border border-brand/40 bg-brand/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-brand-soft">
              {roleLabel}
            </span>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-9 items-center gap-2 rounded-md px-2 text-xs text-fg-muted transition hover:bg-raised hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View store
          </a>
          <button
            type="button"
            onClick={signOut}
            className="flex min-h-9 w-full items-center gap-2 rounded-md px-2 text-xs text-fg-muted transition hover:bg-raised hover:text-brand"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-black/90 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-md border border-line text-white lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-muted">Admin</p>
              <p className="font-display text-sm font-semibold text-white">{titles[section]}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] sm:inline-flex ${
                live
                  ? "border-ok/40 bg-ok/10 text-ok"
                  : "border-brand/40 bg-brand/10 text-brand-soft"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${live ? "animate-pulse bg-ok" : "bg-brand"}`} />
              {live ? "Store live" : "Store paused"}
            </span>
            <span className="hidden rounded-full border border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-fg-muted sm:inline">
              {roleLabel}
            </span>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-xs font-medium text-white transition hover:border-brand/50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Store
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

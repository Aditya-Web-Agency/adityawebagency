import { useState } from "react";
import { NavLink, Outlet, Navigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  PhoneCall,
  Briefcase,
  UserCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import SeoHead from "../../components/common/SeoHead";

const SALES_MENU = [
  { to: "/sales", end: true, label: "Sales Desk", icon: LayoutDashboard },
  { to: "/sales/leads", label: "Leads & Outreach", icon: PhoneCall },
  { to: "/sales/deals", label: "Passed Deals", icon: Briefcase },
  { to: "/sales/profile", label: "Scripts & Account", icon: UserCheck },
];

export default function SalesLayout() {
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center text-zinc-400 font-mono text-sm">
        Checking sales session...
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
        <div>
          <div className="font-display font-bold text-white text-base">
            Aditya <span className="text-emerald-400">Sales Desk</span>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Outreach &amp; Deals Portal
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {SALES_MENU.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-emerald-400 text-black font-bold"
                    : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {user.isDeveloper && (
          <Link
            to="/admin"
            className="mt-4 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300 text-xs font-bold hover:bg-amber-400/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Developer Admin
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-white/[0.08] space-y-2.5">
        <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 flex items-center justify-between text-xs">
          <span className="text-zinc-300">Commission Rate</span>
          <span className="font-mono font-bold text-emerald-300">
            {user.commissionRate ?? 15}%
          </span>
        </div>

        <Link
          to="/works"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-zinc-200 text-xs font-semibold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Show Portfolio to Client
        </Link>

        <div className="flex items-center justify-between pt-1.5 px-1">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user.name}</div>
            <div className="text-[11px] text-zinc-500 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F3EE] flex">
      <SeoHead title="Sales Partner Portal | Aditya Web Agency" path="/sales" noindex />

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#0b0b0f] border-r border-white/[0.08] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/70"
          />
          <aside className="relative z-10 w-64 bg-[#0b0b0f] border-r border-white/10 h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#0b0b0f]/95 border-b border-white/[0.08] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg border border-white/10 text-white"
            aria-label="Open sales menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm">
            Aditya <span className="text-emerald-400">Sales Desk</span>
          </span>
          <Link to="/sales/leads" className="text-xs text-emerald-400 font-semibold">
            + Lead
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

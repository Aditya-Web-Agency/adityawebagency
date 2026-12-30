import { useState } from "react";
import { NavLink, Outlet, Navigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  IndianRupee,
  Inbox,
  Briefcase,
  Package,
  FileText,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  UserCheck,
  PhoneCall,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import SeoHead from "../../components/common/SeoHead";

const OPERATIONS_MENU = [
  { to: "/admin", end: true, label: "Overview", icon: LayoutDashboard },
  { to: "/admin/clients", label: "Clients & Vault", icon: Users },
  { to: "/admin/team", label: "Sales Team & IDs", icon: UserCheck },
  { to: "/admin/maintenance", label: "Monthly Rentals", icon: CalendarClock },
  { to: "/admin/payments", label: "Revenue & Ledger", icon: IndianRupee },
  { to: "/admin/inquiries", label: "Website Leads", icon: Inbox },
];

const CMS_MENU = [
  { to: "/admin/projects", label: "Portfolio Projects", icon: Briefcase },
  { to: "/admin/packages", label: "Pricing & Rentals", icon: Package },
  { to: "/admin/content", label: "Site Content", icon: FileText },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070709] flex items-center justify-center text-zinc-400 font-mono text-sm">
        Checking admin session...
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.role === "sales") return <Navigate to="/sales" replace />;

  const renderLink = (item) => {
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
              ? "bg-amber-400 text-black font-bold"
              : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
          }`
        }
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
        <div>
          <div className="font-display font-bold text-white text-base">
            Aditya <span className="text-amber-400">Developer</span>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Agency Control OS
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

      <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
        <div className="space-y-1">
          <div className="px-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Agency Operations
          </div>
          {OPERATIONS_MENU.map(renderLink)}
        </div>

        <div className="space-y-1 pt-2 border-t border-white/[0.06]">
          <div className="px-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Website CMS
          </div>
          {CMS_MENU.map(renderLink)}
        </div>

        <Link
          to="/sales"
          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 text-xs font-bold hover:bg-emerald-500/20 transition-colors"
        >
          <PhoneCall className="w-3.5 h-3.5" /> View Sales Portal
        </Link>
      </nav>

      <div className="p-4 border-t border-white/[0.08] space-y-2">
        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-zinc-200 text-xs font-semibold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" /> View Live Site
        </Link>
        <div className="flex items-center justify-between pt-2 px-1">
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
      <SeoHead title="Developer Admin Panel | Aditya Web Agency" path="/admin" noindex />

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#0b0b0f] border-r border-white/[0.08] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar drawer */}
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

      {/* Main content area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-[#0b0b0f]/95 border-b border-white/[0.08] flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg border border-white/10 text-white"
            aria-label="Open admin menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm">
            Aditya <span className="text-amber-400">Developer OS</span>
          </span>
          <Link to="/" className="text-xs text-amber-400 font-semibold">
            Site ↗
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

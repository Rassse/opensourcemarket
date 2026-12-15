import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Map, Settings, Plus, Package, LogOut } from "lucide-react";
import { useApp } from "../services/AppContext";

export function AppShell() {
  const { user } = useApp();
  const navigate = useNavigate();
  const navItems = [
    { to: "/feed", label: "Delivery feed", icon: LayoutDashboard },
    { to: "/map", label: "Map", icon: Map },
    { to: "/settings", label: "Profile settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <button className="flex items-center gap-2 font-extrabold tracking-tight" onClick={() => navigate("/feed")}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400 text-slate-950"><Package size={20}/></span>
            <span>Open Courier <span className="text-amber-600">Service</span></span>
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`}>
                <Icon size={17}/>{label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user.username}</p>
              <p className="text-xs capitalize text-slate-500">{user.role}</p>
            </div>
            <button title="Sign out" className="icon-button" onClick={() => navigate("/login")}><LogOut size={18}/></button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">Workspace</p>
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}>
                <Icon size={18}/>{label}
              </NavLink>
            ))}
            <button className="sidebar-link mt-2 w-full" onClick={() => navigate("/feed?new=1")}>
              <Plus size={18}/>Create delivery
            </button>
          </div>
        </aside>
        <main className="min-w-0"><Outlet/></main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-slate-200 bg-white p-2 md:hidden">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-3 py-1 text-xs ${isActive ? "text-amber-700" : "text-slate-500"}`}>
            <Icon size={19}/>{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
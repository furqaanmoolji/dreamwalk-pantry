import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Coffee,
  PanelLeftClose,
  PanelLeft,
  Moon,
  Sun,
  ChevronRight,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { DemoBanner } from './DemoBanner';

interface NavItemDef {
  to: string;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const NAV_ITEMS: NavItemDef[] = [
  { to: '/', label: 'Board', description: 'Stock & requests', icon: LayoutDashboard, end: true },
  { to: '/order', label: "This week's order", description: 'Review & place', icon: ShoppingCart },
  { to: '/r', label: 'Kitchen view', description: 'Report from the kitchen', icon: Coffee },
];

const PAGE_TITLES: Record<string, string> = {
  '/': 'Board',
  '/order': "This week's order",
};

export function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Dreamwalk Pantry';

  return (
    <div
      className={`flex min-h-dvh overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#0a0a0f]' : 'bg-slate-50'
      }`}
    >
      {/* ---- Sidebar (§20) ---- */}
      <aside
        className={`${collapsed ? 'w-20' : 'w-72'} ${
          isDark
            ? 'bg-gradient-to-b from-[#12121a] to-[#0d0d14] border-white/[0.06]'
            : 'bg-white border-slate-200'
        } border-r flex flex-col transition-all duration-300 ease-out relative z-20`}
      >
        {/* Ambient glow — dark only */}
        {isDark && (
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.02] via-transparent to-purple-500/[0.02] pointer-events-none" />
        )}

        {/* Logo / brand — h-16, border-b */}
        <div
          className={`h-16 flex items-center gap-3 px-4 border-b ${
            isDark ? 'border-white/[0.06]' : 'border-slate-200'
          }`}
        >
          <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col justify-center min-w-0">
              <span
                className={`text-[10px] tracking-widest uppercase leading-none ${
                  isDark ? 'text-white/40' : 'text-slate-400'
                }`}
              >
                Dreamwalk
              </span>
              <span
                className={`text-2xl font-bold tracking-tight leading-tight -mt-px ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Pantry
              </span>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-3 space-y-1 relative">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} title={item.label}>
                {({ isActive }) => (
                  <span
                    className={`w-full relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl transition-all duration-200 ease-out group text-left focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                      isActive
                        ? isDark
                          ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/10 text-white'
                          : 'bg-gradient-to-r from-indigo-500/10 to-purple-500/5 text-indigo-600'
                        : isDark
                          ? 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-indigo-400 to-purple-500 rounded-r-full" />
                    )}
                    <span
                      className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                          : isDark
                            ? 'bg-white/[0.04] text-white/50 group-hover:text-white group-hover:bg-white/[0.08]'
                            : 'bg-slate-100 text-slate-400 group-hover:text-slate-600 group-hover:bg-slate-200'
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    {!collapsed && (
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium text-sm">{item.label}</span>
                        <span
                          className={`block text-[11px] truncate ${
                            isDark ? 'text-white/30' : 'text-slate-400'
                          }`}
                        >
                          {item.description}
                        </span>
                      </span>
                    )}
                    {isActive && !collapsed && (
                      <ChevronRight
                        size={16}
                        className={isDark ? 'text-white/30' : 'text-slate-400'}
                      />
                    )}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer: collapse + theme toggle */}
        <div
          className={`p-3 border-t space-y-1 relative ${
            isDark ? 'border-white/[0.06]' : 'border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle theme"
            className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-indigo-500 ${
              isDark
                ? 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center bg-white/[0.04]">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </span>
            {!collapsed && (
              <span className="font-medium text-sm">{isDark ? 'Light mode' : 'Dark mode'}</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-indigo-500 ${
              isDark
                ? 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center bg-white/[0.04]">
              {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
            </span>
            {!collapsed && <span className="font-medium text-sm">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ---- Main content ---- */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Decorative background (§10) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
          <div
            className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]"
            style={{ animation: 'pulse-glow 8s ease-in-out infinite' }}
          />
        </div>

        <DemoBanner />

        {/* Sticky header */}
        <header
          className={`h-16 border-b backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-10 ${
            isDark ? 'border-white/[0.06] bg-[#0a0a0f]/80' : 'border-slate-200 bg-slate-50/80'
          }`}
        >
          <h1 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {pageTitle}
          </h1>
        </header>

        {/* Scrollable page content */}
        <div className="flex-1 overflow-y-scroll relative z-[1]" style={{ scrollbarGutter: 'stable' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AppShell;

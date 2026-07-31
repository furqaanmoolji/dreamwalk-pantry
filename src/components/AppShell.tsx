import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Coffee,
  Smartphone,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';
import { DemoBanner } from './DemoBanner';
import { useEasterEgg, useTripleTap } from './EasterEgg';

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
  { to: '/devices', label: 'Devices', description: 'Sign-out & history', icon: Smartphone },
  { to: '/r', label: 'Kitchen view', description: 'Report from the kitchen', icon: Coffee },
];

const PAGE_TITLES: Record<string, string> = {
  '/': 'Board',
  '/order': "This week's order",
  '/devices': 'Devices',
};

export function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'Dreamwalk Pantry';
  const { open } = useEasterEgg();
  const onWordmarkTap = useTripleTap(open);

  return (
    <div className="flex min-h-dvh overflow-hidden bg-[#faf9f7]">
      {/* ---- Sidebar ---- */}
      <aside
        className={`${collapsed ? 'w-20' : 'w-64'} bg-white border-r border-[rgba(27,39,66,0.07)] flex flex-col transition-all duration-300 ease-out relative z-20`}
      >
        {/* Brand wordmark */}
        <div className="h-16 flex items-center gap-3 px-4 border-b border-[rgba(27,39,66,0.07)]">
          <div className="w-10 h-10 shrink-0 rounded-2xl bg-[#ff0a5f] flex items-center justify-center shadow-[0_6px_18px_rgba(255,10,95,0.28)]">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col justify-center min-w-0">
              <span className="text-[10px] tracking-[0.2em] uppercase leading-none text-[rgba(27,39,66,0.45)]">
                Dreamwalk
              </span>
              <span
                onClick={onWordmarkTap}
                className="font-display text-2xl font-semibold tracking-tight leading-tight text-[#1b2742] flex items-center gap-1 cursor-pointer select-none"
              >
                Pantry
                <span className="w-1.5 h-1.5 rounded-full bg-[#ff0a5f] inline-block mb-2.5" />
              </span>
            </div>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.end} title={item.label}>
                {({ isActive }) => (
                  <span
                    className={`w-full relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-full transition-all duration-200 ease-out group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f] ${
                      isActive
                        ? 'bg-[rgba(255,10,95,0.1)] text-[#ff0a5f]'
                        : 'text-[rgba(27,39,66,0.6)] hover:text-[#1b2742] hover:bg-[rgba(27,39,66,0.05)]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center transition-all duration-200 ${
                        isActive
                          ? 'bg-[#ff0a5f] text-white shadow-[0_6px_16px_rgba(255,10,95,0.3)]'
                          : 'bg-[rgba(27,39,66,0.05)] text-[rgba(27,39,66,0.5)] group-hover:text-[#1b2742] group-hover:bg-[rgba(27,39,66,0.09)]'
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    {!collapsed && (
                      <span className="flex-1 min-w-0">
                        <span className="block font-medium text-sm">{item.label}</span>
                        <span
                          className={`block text-[11px] truncate ${
                            isActive ? 'text-[rgba(255,10,95,0.7)]' : 'text-[rgba(27,39,66,0.4)]'
                          }`}
                        >
                          {item.description}
                        </span>
                      </span>
                    )}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer: collapse toggle */}
        <div className="p-3 border-t border-[rgba(27,39,66,0.07)]">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-full text-[rgba(27,39,66,0.6)] hover:text-[#1b2742] hover:bg-[rgba(27,39,66,0.05)] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff0a5f]"
          >
            <span className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center bg-[rgba(27,39,66,0.05)]">
              {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
            </span>
            {!collapsed && <span className="font-medium text-sm">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ---- Main content ---- */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-[#faf9f7]">
        {/* Prototype banner sits above the header */}
        <DemoBanner />

        {/* Sticky header — white, hairline bottom border, no glass blur */}
        <header className="h-16 border-b border-[rgba(27,39,66,0.07)] bg-white flex items-center justify-between px-6 sticky top-0 z-10">
          <h1 className="font-display text-xl font-semibold text-[#1b2742]">{pageTitle}</h1>
        </header>

        {/* Scrollable page content */}
        <div
          className="flex-1 overflow-y-scroll relative z-[1]"
          style={{ scrollbarGutter: 'stable' }}
        >
          <div className="mx-auto w-full max-w-6xl px-6 py-8">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}

export default AppShell;

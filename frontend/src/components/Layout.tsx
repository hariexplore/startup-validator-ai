import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Zap,
  MessageSquare,
  BarChart3,
  History,
  Rocket,
  Menu,
  X,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BASE = "/startup";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: `${BASE}/` },
  { label: "Validate Idea", icon: Zap, path: `${BASE}/validate` },
  { label: "Agent Discussion", icon: MessageSquare, path: `${BASE}/discussion` },
  { label: "Analytics", icon: BarChart3, path: `${BASE}/analytics` },
  { label: "History", icon: History, path: `${BASE}/history` },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-surface bg-grid-pattern">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-surface-border bg-surface/80 backdrop-blur-xl fixed top-0 left-0 h-full z-30">
        <SidebarContent location={location} />
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed left-0 top-0 h-full w-72 bg-surface border-r border-surface-border z-50 lg:hidden"
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: "spring", damping: 20 }}
            >
              <button
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
                onClick={() => setMobileOpen(false)}
              >
                <X size={20} />
              </button>
              <SidebarContent location={location} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-surface-border bg-surface/80 backdrop-blur-xl sticky top-0 z-20">
          <button onClick={() => setMobileOpen(true)} className="text-slate-400 hover:text-white">
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Rocket size={18} className="text-brand-500" />
            <span className="font-bold text-white text-sm">Startup Validator AI</span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ location }: { location: ReturnType<typeof useLocation> }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center glow-indigo">
            <Rocket size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-tight">Startup Validator</p>
            <p className="text-[10px] text-slate-500">AI Advisory Board</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            item.path === `${BASE}/`
              ? location.pathname === item.path || location.pathname === `${BASE}`
              : location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                active
                  ? "bg-brand-500/15 text-brand-400 border border-brand-500/20"
                  : "text-slate-400 hover:text-white hover:bg-glass"
              )}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
              {active && <ChevronRight size={12} className="ml-auto opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-surface-border space-y-3">
        <div className="rounded-xl bg-gradient-to-br from-brand-500/15 to-purple-500/10 border border-brand-500/20 p-3">
          <p className="text-xs font-semibold text-brand-400 mb-1">🇮🇳 India-First Platform</p>
          <p className="text-[10px] text-slate-500 leading-relaxed">
            Designed for the Indian startup ecosystem with DPIIT, state schemes & VC insights
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-600">
          <span>Powered by AutoGen × GPT-4o</span>
          <ExternalLink size={9} />
        </div>
      </div>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  FileSignature,
  ClipboardList,
  AlertTriangle,
  Package,
  BarChart3,
  Calendar,
  Truck,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Főoldal" },
  {
    label: "Értékesítés",
    icon: FileText,
    children: [
      { to: "/ugyfelek", icon: Users, label: "Ügyfelek / CRM" },
      { to: "/ajanlatok", icon: FileText, label: "Ajánlatok" },
      { to: "/szerzdesek", icon: FileSignature, label: "Szerződések" },
    ],
  },
  {
    label: "Bérlés",
    icon: Calendar,
    children: [
      { to: "/berles", icon: Calendar, label: "Foglalások" },
      { to: "/flotta", icon: Truck, label: "Flotta" },
    ],
  },
  {
    label: "Műhely",
    icon: ClipboardList,
    children: [
      { to: "/munkalapok", icon: ClipboardList, label: "Munkalapok" },
      { to: "/valtozasok", icon: AlertTriangle, label: "Változások" },
    ],
  },
  { to: "/raktar", icon: Package, label: "Raktár" },
  { to: "/riportok", icon: BarChart3, label: "Riportok" },
  { to: "/beallitasok", icon: Settings, label: "Beállítások" },
];

function DropdownNav({ item }: { item: (typeof navItems)[number] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const isActive = "children" in item && item.children?.some((c) => location.pathname === c.to);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!("children" in item) || !item.children) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
          isActive
            ? "text-accent"
            : "text-sidebar-foreground hover:text-accent"
        }`}
      >
        {item.label}
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-52 bg-[hsl(220,40%,16%)] border border-sidebar-border rounded-lg shadow-xl py-1 z-50">
          {item.children.map((child) => (
            <NavLink
              key={child.to}
              to={child.to}
              onClick={() => setOpen(false)}
              className={({ isActive: active }) =>
                `flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                  active
                    ? "text-accent bg-sidebar-hover"
                    : "text-sidebar-foreground hover:bg-sidebar-hover hover:text-accent"
                }`
              }
            >
              <child.icon size={16} />
              {child.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 sidebar-gradient border-b border-sidebar-border">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <NavLink to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
                <Truck size={18} className="text-accent-foreground" />
              </div>
              <div className="leading-none">
                <span className="text-base font-bold text-accent tracking-tight">Auto</span>
                <span className="text-base font-bold text-sidebar-foreground tracking-tight">Manager</span>
              </div>
            </NavLink>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 ml-8">
              {navItems.map((item) =>
                "children" in item && item.children ? (
                  <DropdownNav key={item.label} item={item} />
                ) : "to" in item ? (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? "text-accent"
                          : "text-sidebar-foreground hover:text-accent"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : null
              )}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <div className="relative hidden sm:block">
                <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sidebar-muted" />
                <input
                  type="text"
                  placeholder="Keresés..."
                  className="h-8 w-44 pl-8 pr-3 rounded-md bg-sidebar-hover border border-sidebar-border text-sm text-sidebar-foreground placeholder:text-sidebar-muted focus:outline-none focus:ring-1 focus:ring-accent/50"
                />
              </div>
              <button className="relative p-2 rounded-md text-sidebar-foreground hover:bg-sidebar-hover transition-colors">
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
              </button>
              <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-semibold">
                KA
              </div>
              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-md text-sidebar-foreground hover:bg-sidebar-hover transition-colors"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-sidebar-border bg-[hsl(220,40%,11%)] max-h-[70vh] overflow-y-auto">
            <nav className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                if ("children" in item && item.children) {
                  return (
                    <div key={item.label}>
                      <p className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-sidebar-muted">
                        {item.label}
                      </p>
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                              isActive
                                ? "bg-accent text-accent-foreground"
                                : "text-sidebar-foreground hover:bg-sidebar-hover"
                            }`
                          }
                        >
                          <child.icon size={16} />
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  );
                }
                if ("to" in item) {
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-accent text-accent-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-hover"
                        }`
                      }
                    >
                      <item.icon size={16} />
                      {item.label}
                    </NavLink>
                  );
                }
                return null;
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Content */}
      <main className="max-w-[1400px] mx-auto p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}

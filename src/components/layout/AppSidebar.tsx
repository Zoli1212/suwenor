import { NavLink, useLocation } from "react-router-dom";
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
  Settings,
  Truck,
  X,
} from "lucide-react";

const navGroups = [
  {
    label: "Áttekintés",
    items: [
      { to: "/", icon: LayoutDashboard, label: "Vezérlőpult" },
    ],
  },
  {
    label: "Értékesítés",
    items: [
      { to: "/ugyfelek", icon: Users, label: "Ügyfelek / CRM" },
      { to: "/ajanlatok", icon: FileText, label: "Ajánlatok" },
      { to: "/szerzdesek", icon: FileSignature, label: "Szerződések" },
    ],
  },
  {
    label: "Bérlés",
    items: [
      { to: "/berles", icon: Calendar, label: "Foglalások" },
      { to: "/flotta", icon: Truck, label: "Flotta" },
    ],
  },
  {
    label: "Műhely",
    items: [
      { to: "/munkalapok", icon: ClipboardList, label: "Munkalapok" },
      { to: "/valtozasok", icon: AlertTriangle, label: "Változások" },
    ],
  },
  {
    label: "Raktár & Pénzügy",
    items: [
      { to: "/raktar", icon: Package, label: "Raktár" },
      { to: "/riportok", icon: BarChart3, label: "Riportok" },
    ],
  },
];

interface AppSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function AppSidebar({ open, onClose }: AppSidebarProps) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 sidebar-gradient flex flex-col z-50 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo + Close button */}
        <div className="px-6 py-5 border-b border-sidebar-border flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-sidebar-foreground">
              <span className="text-accent">Auto</span>Manager
            </h1>
            <p className="text-xs text-sidebar-muted mt-0.5">Járműkereskedés ERP</p>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-md text-sidebar-foreground hover:bg-sidebar-hover transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-muted">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.to;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-accent text-accent-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-hover"
                        }`}
                      >
                        <item.icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                        {item.label}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-sidebar-border">
          <NavLink
            to="/beallitasok"
            onClick={onClose}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-hover transition-colors"
          >
            <Settings size={18} strokeWidth={1.8} />
            Beállítások
          </NavLink>
        </div>
      </aside>
    </>
  );
}

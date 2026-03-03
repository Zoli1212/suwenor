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
          className="fixed inset-0 bg-black/60 z-40"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 w-72 flex flex-col z-50 transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background: "linear-gradient(180deg, hsl(200, 18%, 26%) 0%, hsl(200, 22%, 18%) 100%)",
        }}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[hsl(200,60%,45%)] flex items-center justify-center shadow-md">
              <Truck size={20} className="text-white" />
            </div>
            <div className="leading-tight">
              <h1 className="text-lg font-bold tracking-tight">
                <span className="text-[hsl(200,60%,55%)]">Auto</span>
                <span className="text-white/90">Manager</span>
              </h1>
              <p className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5">Járműkereskedés ERP</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/35">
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
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? "bg-[hsl(200,60%,45%)] text-white shadow-md shadow-[hsl(200,60%,45%)]/25"
                            : "text-white/70 hover:bg-white/8 hover:text-white"
                        }`}
                      >
                        <item.icon size={18} strokeWidth={isActive ? 2.2 : 1.6} />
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
        <div className="px-3 py-3 border-t border-white/10">
          <NavLink
            to="/beallitasok"
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              location.pathname === "/beallitasok"
                ? "bg-[hsl(200,60%,45%)] text-white shadow-md"
                : "text-white/60 hover:bg-white/8 hover:text-white"
            }`}
          >
            <Settings size={18} strokeWidth={1.6} />
            Beállítások
          </NavLink>
        </div>
      </aside>
    </>
  );
}

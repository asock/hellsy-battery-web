import type { BatteryData } from "../hooks/useBattery";
import type { TabId } from "../App";
import {
  LayoutDashboard, Cpu, History, BarChart3, Activity,
  Zap, DollarSign, Smartphone, BookOpen, Settings,
  Target, X, Battery, BatteryCharging
} from "lucide-react";

const NAV_ITEMS: { id: TabId; label: string; icon: React.ElementType; group: string }[] = [
  { id: "dashboard",  label: "Dashboard",      icon: LayoutDashboard, group: "Monitor" },
  { id: "technical",  label: "Technical",       icon: Cpu,             group: "Monitor" },
  { id: "history",    label: "History",         icon: History,         group: "Monitor" },
  { id: "analytics",  label: "Analytics",       icon: BarChart3,       group: "Analysis" },
  { id: "curve",      label: "Charging Curve",  icon: Activity,        group: "Analysis" },
  { id: "power",      label: "Power Usage",     icon: Zap,             group: "Analysis" },
  { id: "cost",       label: "Cost Estimator",  icon: DollarSign,      group: "Analysis" },
  { id: "device",     label: "Device Info",     icon: Smartphone,      group: "Tools" },
  { id: "guide",      label: "Battery Guide",   icon: BookOpen,        group: "Tools" },
  { id: "calibrate",  label: "Calibrate",       icon: Target,          group: "Tools" },
  { id: "settings",   label: "Settings",        icon: Settings,        group: "Tools" },
];

interface Props {
  activeTab: TabId;
  setActiveTab: (t: TabId) => void;
  isOpen: boolean;
  onClose: () => void;
  battery: BatteryData | null;
}

function getBatteryColor(level: number, isCharging: boolean) {
  if (isCharging) return "#34D399";
  if (level >= 60) return "#4ADE80";
  if (level >= 30) return "#FBBF24";
  if (level >= 15) return "#F97316";
  return "#F87171";
}

export function Sidebar({ activeTab, setActiveTab, isOpen, onClose, battery }: Props) {
  const groups = ["Monitor", "Analysis", "Tools"];
  const level = battery?.level ?? 0;
  const isCharging = battery?.isCharging ?? false;
  const barColor = getBatteryColor(level, isCharging);

  return (
    <aside
      className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 flex flex-col bg-surface border-r border-border
        transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-tint/20 border border-tint/40 flex items-center justify-center">
            {isCharging
              ? <BatteryCharging size={16} className="text-charging" />
              : <Battery size={16} className="text-tint" />
            }
          </div>
          <div>
            <div className="text-sm font-bold text-fg leading-none">Battery Monitor</div>
            <div className="text-[10px] text-tint font-semibold tracking-widest uppercase mt-0.5">hellsy.net</div>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-muted hover:text-fg p-1">
          <X size={18} />
        </button>
      </div>

      {/* Battery mini-bar */}
      {battery && (
        <div className="px-5 py-3 border-b border-border">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-muted">Battery</span>
            <span className="text-xs font-bold" style={{ color: barColor }}>
              {battery.level.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${battery.level}%`, backgroundColor: barColor }}
            />
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <span className="text-[10px] text-muted">{battery.state}</span>
            <span className="text-[10px] text-muted">{battery.voltage} mV</span>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        {groups.map(group => {
          const items = NAV_ITEMS.filter(i => i.group === group);
          return (
            <div key={group} className="mb-4">
              <div className="px-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted/60">{group}</span>
              </div>
              {items.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                      transition-all duration-150 mb-0.5
                      ${active
                        ? "bg-tint/15 text-tint border border-tint/30"
                        : "text-muted hover:text-fg hover:bg-surface2"
                      }
                    `}
                  >
                    <Icon size={16} className={active ? "text-tint" : ""} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-border">
        <div className="text-[10px] text-muted/60 text-center">
          © 2026 <a href="https://hellsy.net" target="_blank" rel="noopener noreferrer" className="text-tint hover:underline">hellsy.net</a>
        </div>
      </div>
    </aside>
  );
}

import { Menu, RefreshCw, Zap, Thermometer, BatteryCharging, Battery } from "lucide-react";
import type { BatteryData } from "../hooks/useBattery";
import type { AppSettings } from "../App";
import type { TabId } from "../App";

const TAB_TITLES: Record<TabId, string> = {
  dashboard:  "Dashboard",
  technical:  "Technical Info",
  history:    "Charge History",
  analytics:  "Analytics",
  curve:      "Charging Curve",
  power:      "Power Usage",
  cost:       "Cost Estimator",
  device:     "Device Info",
  guide:      "Battery Guide",
  calibrate:  "Calibrate",
  settings:   "Settings",
};

interface Props {
  activeTab: TabId;
  battery: BatteryData | null;
  settings: AppSettings;
  onMenuClick: () => void;
}

export function TopBar({ activeTab, battery, settings, onMenuClick }: Props) {
  const d = battery;
  const tempStr = d
    ? settings.temperatureUnit === "C"
      ? `${d.temperature}°C`
      : `${(d.temperature * 9/5 + 32).toFixed(1)}°F`
    : "—";

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-surface border-b border-border shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 rounded-lg text-muted hover:text-fg hover:bg-surface2 transition-colors"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-base font-bold text-fg">{TAB_TITLES[activeTab]}</h1>
      </div>

      {d && (
        <div className="flex items-center gap-4">
          {/* Charging state */}
          <div className="hidden sm:flex items-center gap-1.5">
            {d.isCharging
              ? <BatteryCharging size={14} className="text-charging" />
              : <Battery size={14} className="text-tint" />
            }
            <span className={`text-sm font-bold ${d.isCharging ? "text-charging" : "text-fg"}`}>
              {d.level.toFixed(1)}%
            </span>
          </div>

          {/* Voltage */}
          <div className="hidden md:flex items-center gap-1.5">
            <Zap size={13} className="text-warning" />
            <span className="text-xs text-muted font-mono">{d.voltage} mV</span>
          </div>

          {/* Temperature */}
          <div className="hidden md:flex items-center gap-1.5">
            <Thermometer size={13} className={d.temperature > 40 ? "text-error" : "text-muted"} />
            <span className={`text-xs font-mono ${d.temperature > 40 ? "text-error" : "text-muted"}`}>
              {tempStr}
            </span>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse-slow" />
            <span className="text-xs text-muted hidden sm:inline">Live</span>
          </div>

          {/* Health badge */}
          {d.healthScore && (
            <div className="hidden lg:flex items-center gap-1">
              <RefreshCw size={12} className="text-muted" />
              <span className="text-xs font-bold text-tint">{d.healthScore.grade}</span>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

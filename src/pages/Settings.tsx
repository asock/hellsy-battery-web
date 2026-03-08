import { useState } from "react";
import { Trash2, ExternalLink, Info } from "lucide-react";
import { SectionCard, PageHeader, InfoRow } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

const REFRESH_OPTIONS = [
  { label: "1 second", value: 1000 },
  { label: "5 seconds", value: 5000 },
  { label: "10 seconds", value: 10000 },
  { label: "30 seconds", value: 30000 },
];

const CURRENCY_OPTIONS = ["USD", "EUR", "GBP", "AUD", "CAD", "INR", "JPY"];

const REGION_PRESETS = [
  { label: "United States", rate: 0.13, currency: "USD" },
  { label: "United Kingdom", rate: 0.34, currency: "GBP" },
  { label: "European Union", rate: 0.28, currency: "EUR" },
  { label: "Australia", rate: 0.30, currency: "AUD" },
  { label: "Canada", rate: 0.14, currency: "CAD" },
  { label: "India", rate: 0.08, currency: "INR" },
  { label: "Japan", rate: 0.26, currency: "JPY" },
];

export function Settings({ battery, settings, updateSettings }: Props) {
  const [cleared, setCleared] = useState(false);
  const { clearHistory } = battery;

  const handleClear = () => {
    clearHistory();
    setCleared(true);
    setTimeout(() => setCleared(false), 2000);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Settings"
        subtitle="Configure monitoring preferences and app behaviour"
       
      />

      <div className="p-4 md:p-6 space-y-5">

        {/* Monitoring */}
        <SectionCard title="📡 Monitoring">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted block mb-2">Refresh Interval</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {REFRESH_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => updateSettings({ refreshInterval: opt.value })}
                    className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
                      settings.refreshInterval === opt.value
                        ? "bg-tint/20 border-tint/50 text-tint"
                        : "bg-surface2 border-border text-muted hover:text-fg hover:border-tint/30"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Temperature */}
        <SectionCard title="🌡 Temperature">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted block mb-2">Temperature Unit</label>
              <div className="flex gap-2">
                {(["C", "F"] as const).map(unit => (
                  <button
                    key={unit}
                    onClick={() => updateSettings({ temperatureUnit: unit })}
                    className={`px-6 py-2 rounded-xl text-sm font-bold border transition-all ${
                      settings.temperatureUnit === unit
                        ? "bg-tint/20 border-tint/50 text-tint"
                        : "bg-surface2 border-border text-muted hover:text-fg"
                    }`}
                  >
                    °{unit}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-muted block mb-2">
                High Temperature Alert: <span className="text-tint font-bold">{settings.highTempThreshold}°C</span>
              </label>
              <input
                type="range"
                min={35}
                max={55}
                step={1}
                value={settings.highTempThreshold}
                onChange={e => updateSettings({ highTempThreshold: Number(e.target.value) })}
                className="w-full accent-tint"
              />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>35°C</span>
                <span>55°C</span>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Battery Alerts */}
        <SectionCard title="🔋 Battery Alerts">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted block mb-2">
                Low Battery Threshold: <span className="text-tint font-bold">{settings.lowBatteryThreshold}%</span>
              </label>
              <input
                type="range"
                min={5}
                max={40}
                step={5}
                value={settings.lowBatteryThreshold}
                onChange={e => updateSettings({ lowBatteryThreshold: Number(e.target.value) })}
                className="w-full accent-tint"
              />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>5%</span>
                <span>40%</span>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Battery Specs */}
        <SectionCard title="⚡ Battery Specifications">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted block mb-2">
                Design Capacity: <span className="text-tint font-bold">{settings.designCapacity} mAh</span>
              </label>
              <input
                type="range"
                min={1000}
                max={10000}
                step={100}
                value={settings.designCapacity}
                onChange={e => updateSettings({ designCapacity: Number(e.target.value) })}
                className="w-full accent-tint"
              />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>1,000 mAh</span>
                <span>10,000 mAh</span>
              </div>
            </div>
            <div>
              <label className="text-sm text-muted block mb-2">
                Battery Replacement Cost: <span className="text-tint font-bold">{settings.currency} {settings.batteryReplacementCost}</span>
              </label>
              <input
                type="range"
                min={10}
                max={300}
                step={5}
                value={settings.batteryReplacementCost}
                onChange={e => updateSettings({ batteryReplacementCost: Number(e.target.value) })}
                className="w-full accent-tint"
              />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>10</span>
                <span>300</span>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Cost Settings */}
        <SectionCard title="💰 Cost & Region">
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted block mb-2">Region Preset</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {REGION_PRESETS.map(preset => (
                  <button
                    key={preset.label}
                    onClick={() => updateSettings({ electricityRate: preset.rate, currency: preset.currency })}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-left ${
                      settings.currency === preset.currency && Math.abs(settings.electricityRate - preset.rate) < 0.01
                        ? "bg-tint/20 border-tint/50 text-tint"
                        : "bg-surface2 border-border text-muted hover:text-fg hover:border-tint/30"
                    }`}
                  >
                    <div className="font-bold">{preset.label}</div>
                    <div className="text-[10px] opacity-70">{preset.currency} {preset.rate}/kWh</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm text-muted block mb-2">
                Electricity Rate: <span className="text-tint font-bold">{settings.electricityRate.toFixed(3)}/kWh</span>
              </label>
              <input
                type="range"
                min={0.01}
                max={0.80}
                step={0.01}
                value={settings.electricityRate}
                onChange={e => updateSettings({ electricityRate: Number(e.target.value) })}
                className="w-full accent-tint"
              />
            </div>
            <div>
              <label className="text-sm text-muted block mb-2">Currency</label>
              <div className="flex flex-wrap gap-2">
                {CURRENCY_OPTIONS.map(c => (
                  <button
                    key={c}
                    onClick={() => updateSettings({ currency: c })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      settings.currency === c
                        ? "bg-tint/20 border-tint/50 text-tint"
                        : "bg-surface2 border-border text-muted hover:text-fg"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Current Settings Summary */}
        <SectionCard title="📋 Current Configuration">
          <div className="-mx-5 -mb-5">
            <InfoRow label="Refresh Interval" value={`${settings.refreshInterval / 1000}s`} />
            <InfoRow label="Temperature Unit" value={`°${settings.temperatureUnit}`} />
            <InfoRow label="Low Battery Alert" value={`${settings.lowBatteryThreshold}%`} />
            <InfoRow label="High Temp Alert" value={`${settings.highTempThreshold}°C`} />
            <InfoRow label="Design Capacity" value={`${settings.designCapacity} mAh`} />
            <InfoRow label="Electricity Rate" value={`${settings.currency} ${settings.electricityRate}/kWh`} />
            <InfoRow label="Replacement Cost" value={`${settings.currency} ${settings.batteryReplacementCost}`} />
          </div>
        </SectionCard>

        {/* Data Management */}
        <SectionCard title="🗑 Data Management">
          <div className="space-y-3">
            <p className="text-sm text-muted">All data is stored locally in your browser. No data is ever sent to any server.</p>
            <button
              onClick={handleClear}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                cleared
                  ? "bg-success/10 border-success/30 text-success"
                  : "bg-error/10 border-error/30 text-error hover:bg-error/20"
              }`}
            >
              <Trash2 size={15} />
              {cleared ? "History Cleared!" : "Clear All History Data"}
            </button>
          </div>
        </SectionCard>

        {/* About */}
        <SectionCard title="ℹ About">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-tint/5 border border-tint/20">
              <Info size={16} className="text-tint mt-0.5 shrink-0" />
              <div className="text-sm text-muted leading-relaxed">
                <strong className="text-fg">Hellsy Battery Monitor</strong> uses the Web Battery API (available on Android Chrome) for real data. On unsupported browsers, a realistic simulation runs for demonstration purposes.
              </div>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted">Version</span>
              <span className="text-sm font-bold text-fg">2.0.0</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted">Built by</span>
              <a
                href="https://hellsy.net"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-bold text-tint hover:underline"
              >
                hellsy.net <ExternalLink size={12} />
              </a>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted">Data Storage</span>
              <span className="text-sm font-bold text-fg">Local (localStorage)</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted">Privacy</span>
              <span className="text-sm font-bold text-success">100% On-Device</span>
            </div>
          </div>
        </SectionCard>

      </div>
    </div>
  );
}

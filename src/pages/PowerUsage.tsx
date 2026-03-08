import { useState } from "react";
import { Zap, ChevronDown, ChevronUp } from "lucide-react";
import { SectionCard, PageHeader, ProgressBar } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

interface PowerComponent {
  name: string;
  mw: number;
  color: string;
  icon: string;
  description: string;
  tips: string[];
}

function getPowerComponents(powerWatts: number): PowerComponent[] {
  const total = powerWatts * 1000; // mW
  return [
    { name: "Display", mw: Math.round(total * 0.32), color: "#A855F7", icon: "🖥", description: "Screen backlight and pixel rendering", tips: ["Reduce brightness to 50% to save ~15% battery", "Enable auto-brightness", "Use dark mode to reduce OLED power"] },
    { name: "CPU", mw: Math.round(total * 0.18), color: "#60A5FA", icon: "⚙️", description: "Processor and system tasks", tips: ["Close background apps", "Avoid heavy tasks on battery", "Enable battery saver mode"] },
    { name: "Cellular/WiFi", mw: Math.round(total * 0.14), color: "#34D399", icon: "📶", description: "Network radios and data transfer", tips: ["Use WiFi instead of cellular when available", "Disable WiFi/BT when not needed", "Airplane mode in low-signal areas"] },
    { name: "GPU", mw: Math.round(total * 0.10), color: "#F97316", icon: "🎮", description: "Graphics rendering and animations", tips: ["Reduce animation speed in settings", "Avoid GPU-intensive apps on battery"] },
    { name: "Location", mw: Math.round(total * 0.07), color: "#FBBF24", icon: "📍", description: "GPS and location services", tips: ["Use battery-saving location mode", "Disable location for unused apps"] },
    { name: "Camera", mw: Math.round(total * 0.05), color: "#F87171", icon: "📷", description: "Camera sensor and processing", tips: ["Close camera app when not in use"] },
    { name: "Audio", mw: Math.round(total * 0.04), color: "#C084FC", icon: "🔊", description: "Speaker, mic, and audio processing", tips: ["Lower media volume", "Use headphones instead of speakers"] },
    { name: "Bluetooth", mw: Math.round(total * 0.03), color: "#818CF8", icon: "🔵", description: "Bluetooth radio and connected devices", tips: ["Disable Bluetooth when not in use"] },
    { name: "Sensors", mw: Math.round(total * 0.03), color: "#6EE7B7", icon: "🧭", description: "Accelerometer, gyroscope, barometer", tips: ["Disable unused sensor apps"] },
    { name: "Storage", mw: Math.round(total * 0.02), color: "#FCD34D", icon: "💾", description: "Flash storage read/write operations", tips: ["Avoid large file transfers on battery"] },
    { name: "System", mw: Math.round(total * 0.01), color: "#9D8FC0", icon: "🔧", description: "OS services and background tasks", tips: ["Keep OS updated for power optimizations"] },
    { name: "Other", mw: Math.round(total * 0.01), color: "#4B5563", icon: "⚡", description: "Miscellaneous components", tips: [] },
  ].sort((a, b) => b.mw - a.mw);
}

export function PowerUsage({ battery }: Props) {
  const { batteryData: d } = battery;
  const [expanded, setExpanded] = useState<string | null>(null);

  const components = getPowerComponents(d?.powerWatts ?? 1.5);
  const totalMw = components.reduce((a, c) => a + c.mw, 0);

  const chartData = components.slice(0, 8).map(c => ({ name: c.name, mw: c.mw, color: c.color }));

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Power Usage"
        subtitle="Estimated breakdown of battery consumption by component"
        icon={<Zap size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Total power */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Power Draw", value: `${d?.powerWatts ?? "—"} W`, color: "#A855F7" },
            { label: "Current", value: `${d ? Math.abs(d.currentNow) : "—"} mA`, color: "#34D399" },
            { label: "Voltage", value: `${d?.voltage ?? "—"} mV`, color: "#FBBF24" },
            { label: "Est. Total mW", value: `${totalMw} mW`, color: "#60A5FA" },
          ].map(item => (
            <div key={item.label} className="card2 p-3 text-center">
              <div className="text-base font-bold" style={{ color: item.color }}>{item.value}</div>
              <div className="text-xs text-muted">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <SectionCard title="📊 Power by Component (mW)">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#9D8FC0", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#9D8FC0", fontSize: 11 }} width={72} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [`${v} mW`, "Power"]}
              />
              <Bar dataKey="mw" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* Component list */}
        <SectionCard title="🔋 Component Breakdown">
          <div className="-mx-5 -mb-5">
            {components.map(comp => {
              const pct = Math.round((comp.mw / totalMw) * 100);
              const isOpen = expanded === comp.name;
              return (
                <div key={comp.name} className="border-b border-border/40 last:border-0">
                  <button
                    className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-surface2 transition-colors text-left"
                    onClick={() => setExpanded(isOpen ? null : comp.name)}
                  >
                    <span className="text-lg">{comp.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-semibold text-fg">{comp.name}</span>
                        <span className="text-sm font-bold" style={{ color: comp.color }}>{comp.mw} mW</span>
                      </div>
                      <ProgressBar value={pct} color={comp.color} height={4} animated={false} />
                    </div>
                    <span className="text-xs text-muted w-8 text-right">{pct}%</span>
                    {isOpen ? <ChevronUp size={14} className="text-muted shrink-0" /> : <ChevronDown size={14} className="text-muted shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 bg-surface2/50">
                      <p className="text-xs text-muted mb-3">{comp.description}</p>
                      {comp.tips.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-tint mb-1">💡 Saving Tips</div>
                          {comp.tips.map((tip, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs text-muted">
                              <span className="text-success mt-0.5">•</span>
                              {tip}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Quick savings */}
        <SectionCard title="💡 Quick Savings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { action: "Reduce brightness 50%", saving: "~150 mW", color: "#A855F7" },
              { action: "Disable WiFi scanning", saving: "~40 mW", color: "#34D399" },
              { action: "Enable dark mode", saving: "~80 mW", color: "#60A5FA" },
              { action: "Disable location", saving: "~60 mW", color: "#FBBF24" },
              { action: "Close background apps", saving: "~100 mW", color: "#F97316" },
              { action: "Enable battery saver", saving: "~200 mW", color: "#4ADE80" },
            ].map(item => (
              <div key={item.action} className="card2 p-3 flex items-center justify-between gap-3">
                <span className="text-sm text-fg">{item.action}</span>
                <span className="text-xs font-bold shrink-0" style={{ color: item.color }}>Save {item.saving}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

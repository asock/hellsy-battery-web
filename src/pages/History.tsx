import { useState, useMemo } from "react";
import { History as HistoryIcon, Trash2, Download } from "lucide-react";
import { SectionCard, PageHeader, Badge } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { ChargeSession } from "../hooks/useBattery";
import type { AppSettings } from "../App";
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, AreaChart, Area
} from "recharts";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

type ChartMode = "level" | "temperature" | "voltage" | "current";

function fmtDuration(secs: number) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function fmtTemp(c: number, unit: "C" | "F") {
  return unit === "C" ? `${c.toFixed(1)}°C` : `${(c * 9/5 + 32).toFixed(1)}°F`;
}

function SessionRow({ session, settings, onClick }: { session: ChargeSession; settings: AppSettings; onClick: () => void }) {
  const gained = session.endLevel - session.startLevel;
  const eff = Math.round(session.efficiency * 100);
  const effColor = eff >= 80 ? "#4ADE80" : eff >= 60 ? "#FBBF24" : "#F87171";
  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 border-b border-border/40 hover:bg-surface2 transition-colors last:border-0"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-fg">
              {session.startLevel.toFixed(0)}% → {session.endLevel.toFixed(0)}%
            </span>
            <Badge color="#34D399">+{gained.toFixed(0)}%</Badge>
          </div>
          <div className="text-xs text-muted">
            {new Date(session.startTime).toLocaleDateString()} · {new Date(session.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-bold" style={{ color: effColor }}>{eff}% eff.</div>
          <div className="text-xs text-muted">{fmtDuration(session.duration)}</div>
        </div>
      </div>
      <div className="flex gap-3 mt-2 text-xs text-muted">
        <span>Peak: {session.peakCurrent} mA</span>
        <span>Avg temp: {fmtTemp(session.avgTemp, settings.temperatureUnit)}</span>
      </div>
    </button>
  );
}

function SessionModal({ session, settings, onClose }: { session: ChargeSession; settings: AppSettings; onClose: () => void }) {
  const gained = session.endLevel - session.startLevel;
  const eff = Math.round(session.efficiency * 100);
  const effColor = eff >= 80 ? "#4ADE80" : eff >= 60 ? "#FBBF24" : "#F87171";

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <span className="font-bold text-fg">Session Detail</span>
          <button onClick={onClose} className="text-muted hover:text-fg text-xl leading-none">×</button>
        </div>
        <div className="p-5 space-y-4">
          {/* Level bar */}
          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="text-muted">Level Gained</span>
              <span className="font-bold text-success">+{gained.toFixed(1)}%</span>
            </div>
            <div className="relative h-6 bg-surface2 rounded-full overflow-hidden">
              <div className="absolute left-0 top-0 h-full bg-tint/30 rounded-full" style={{ width: `${session.startLevel}%` }} />
              <div className="absolute top-0 h-full bg-charging rounded-full" style={{ left: `${session.startLevel}%`, width: `${gained}%` }} />
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-fg">
                {session.startLevel.toFixed(0)}% → {session.endLevel.toFixed(0)}%
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Duration", value: fmtDuration(session.duration) },
              { label: "Efficiency", value: `${eff}%`, color: effColor },
              { label: "Peak Current", value: `${session.peakCurrent} mA` },
              { label: "Avg Temp", value: fmtTemp(session.avgTemp, settings.temperatureUnit) },
              { label: "Start Time", value: new Date(session.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
              { label: "End Time", value: new Date(session.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
            ].map(item => (
              <div key={item.label} className="card2 p-3 text-center">
                <div className="text-sm font-bold" style={{ color: item.color ?? "#F3F0FF" }}>{item.value}</div>
                <div className="text-xs text-muted">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function History({ battery, settings }: Props) {
  const { historyPoints, sessions, clearHistory, clearSessions } = battery;
  const [chartMode, setChartMode] = useState<ChartMode>("level");
  const [selectedSession, setSelectedSession] = useState<ChargeSession | null>(null);

  const chartData = useMemo(() =>
    historyPoints.map((p, i) => ({
      i,
      level: parseFloat(p.level.toFixed(1)),
      temperature: parseFloat(p.temperature.toFixed(1)),
      voltage: p.voltage,
      current: p.current,
      time: new Date(p.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    })),
    [historyPoints]
  );

  const stats = useMemo(() => {
    if (!historyPoints.length) return null;
    const levels = historyPoints.map(p => p.level);
    const temps = historyPoints.map(p => p.temperature);
    return {
      minLevel: Math.min(...levels).toFixed(1),
      maxLevel: Math.max(...levels).toFixed(1),
      avgLevel: (levels.reduce((a, b) => a + b, 0) / levels.length).toFixed(1),
      avgTemp: (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1),
      totalSessions: sessions.length,
      totalChargeTime: fmtDuration(sessions.reduce((a, s) => a + s.duration, 0)),
    };
  }, [historyPoints, sessions]);

  const handleExport = () => {
    const rows = [
      ["Timestamp", "Level %", "Voltage mV", "Temperature °C", "Current mA"],
      ...historyPoints.map(p => [
        new Date(p.ts).toISOString(), p.level.toFixed(2), p.voltage, p.temperature.toFixed(1), p.current
      ])
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `battery-history-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const CHART_CONFIGS: Record<ChartMode, { key: string; color: string; unit: string; label: string }> = {
    level:       { key: "level",       color: "#A855F7", unit: "%",  label: "Level %" },
    temperature: { key: "temperature", color: "#F97316", unit: "°C", label: "Temperature" },
    voltage:     { key: "voltage",     color: "#FBBF24", unit: " mV", label: "Voltage" },
    current:     { key: "current",     color: "#34D399", unit: " mA", label: "Current" },
  };

  const cfg = CHART_CONFIGS[chartMode];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Charge History"
        subtitle={`${historyPoints.length} data points · ${sessions.length} sessions`}
        icon={<HistoryIcon size={20} />}
        action={
          <div className="flex gap-2">
            <button onClick={handleExport} className="btn-ghost text-xs gap-1.5">
              <Download size={13} /> CSV
            </button>
          </div>
        }
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Stats summary */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { label: "Min Level", value: `${stats.minLevel}%`, color: "#F87171" },
              { label: "Max Level", value: `${stats.maxLevel}%`, color: "#4ADE80" },
              { label: "Avg Level", value: `${stats.avgLevel}%`, color: "#A855F7" },
              { label: "Avg Temp", value: `${stats.avgTemp}°C`, color: "#F97316" },
              { label: "Sessions", value: stats.totalSessions, color: "#60A5FA" },
              { label: "Charge Time", value: stats.totalChargeTime, color: "#34D399" },
            ].map(item => (
              <div key={item.label} className="card2 p-3 text-center">
                <div className="text-base font-bold" style={{ color: item.color }}>{item.value}</div>
                <div className="text-xs text-muted">{item.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Chart */}
        <SectionCard
          title="📊 Battery Chart"
          action={
            <div className="flex gap-1">
              {(["level", "temperature", "voltage", "current"] as ChartMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => setChartMode(m)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${chartMode === m ? "bg-tint text-white" : "bg-surface2 text-muted hover:text-fg"}`}
                >
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          }
        >
          {chartData.length < 2 ? (
            <div className="text-center text-muted py-8">Collecting data… check back in a moment.</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={cfg.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={cfg.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="time" tick={{ fill: "#9D8FC0", fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis domain={["auto", "auto"]} tick={{ fill: "#9D8FC0", fontSize: 10 }} width={44} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  formatter={(v: unknown) => [`${(v as number).toFixed(1)}${cfg.unit}`, cfg.label]}
                />
                {chartMode === "level" && <ReferenceLine y={20} stroke="#F87171" strokeDasharray="4 4" />}
                <Area type="monotone" dataKey={cfg.key} stroke={cfg.color} fill="url(#chartGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </SectionCard>

        {/* Sessions */}
        <SectionCard
          title="🔌 Charge Sessions"
          action={
            sessions.length > 0 && (
              <button onClick={clearSessions} className="btn-ghost text-xs gap-1.5 text-error border-error/30 hover:border-error">
                <Trash2 size={12} /> Clear
              </button>
            )
          }
        >
          {sessions.length === 0 ? (
            <div className="text-center text-muted py-6">No charge sessions recorded yet.</div>
          ) : (
            <div className="-mx-5 -mb-5">
              {sessions.slice(0, 20).map(s => (
                <SessionRow key={s.id} session={s} settings={settings} onClick={() => setSelectedSession(s)} />
              ))}
            </div>
          )}
        </SectionCard>

        {/* Clear history */}
        {historyPoints.length > 0 && (
          <div className="flex justify-end">
            <button onClick={clearHistory} className="btn-ghost text-xs gap-1.5 text-error border-error/30 hover:border-error">
              <Trash2 size={12} /> Clear All History
            </button>
          </div>
        )}
      </div>

      {selectedSession && (
        <SessionModal session={selectedSession} settings={settings} onClose={() => setSelectedSession(null)} />
      )}
    </div>
  );
}

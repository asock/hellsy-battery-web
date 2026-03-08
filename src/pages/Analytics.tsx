import { useMemo } from "react";
import { BarChart3, TrendingDown, TrendingUp, Clock, Zap } from "lucide-react";
import { SectionCard, PageHeader, StatCard } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, ScatterChart, Scatter, Cell
} from "recharts";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

export function Analytics({ battery }: Props) {
  const { historyPoints, sessions, batteryData: d } = battery;

  // Daily drain stats
  const dailyStats = useMemo(() => {
    const byDay: Record<string, { levels: number[]; temps: number[]; date: string }> = {};
    historyPoints.forEach(p => {
      const day = new Date(p.ts).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
      if (!byDay[day]) byDay[day] = { levels: [], temps: [], date: day };
      byDay[day].levels.push(p.level);
      byDay[day].temps.push(p.temperature);
    });
    return Object.values(byDay).slice(-7).map(d => ({
      date: d.date,
      minLevel: parseFloat(Math.min(...d.levels).toFixed(1)),
      maxLevel: parseFloat(Math.max(...d.levels).toFixed(1)),
      drain: parseFloat((Math.max(...d.levels) - Math.min(...d.levels)).toFixed(1)),
      avgTemp: parseFloat((d.temps.reduce((a, b) => a + b, 0) / d.temps.length).toFixed(1)),
    }));
  }, [historyPoints]);

  // Hourly temperature heatmap
  const hourlyTemp = useMemo(() => {
    const byHour: Record<number, number[]> = {};
    for (let i = 0; i < 24; i++) byHour[i] = [];
    historyPoints.forEach(p => {
      const h = new Date(p.ts).getHours();
      byHour[h].push(p.temperature);
    });
    return Array.from({ length: 24 }, (_, h) => ({
      hour: h,
      label: h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`,
      avgTemp: byHour[h].length
        ? parseFloat((byHour[h].reduce((a, b) => a + b, 0) / byHour[h].length).toFixed(1))
        : null,
    }));
  }, [historyPoints]);

  // Session efficiency trend
  const sessionTrend = useMemo(() =>
    sessions.slice(0, 10).reverse().map((s, i) => ({
      i: i + 1,
      efficiency: Math.round(s.efficiency * 100),
      gained: parseFloat((s.endLevel - s.startLevel).toFixed(1)),
      peakCurrent: s.peakCurrent,
    })),
    [sessions]
  );

  // Summary stats
  const summary = useMemo(() => {
    if (!historyPoints.length) return null;
    const levels = historyPoints.map(p => p.level);
    const avgDrain = sessions.length
      ? sessions.reduce((a, s) => a + (s.endLevel - s.startLevel), 0) / sessions.length
      : 0;
    const avgEff = sessions.length
      ? sessions.reduce((a, s) => a + s.efficiency, 0) / sessions.length * 100
      : 0;
    const totalChargeTime = sessions.reduce((a, s) => a + s.duration, 0);
    return {
      avgLevel: (levels.reduce((a, b) => a + b, 0) / levels.length).toFixed(1),
      avgDrain: avgDrain.toFixed(1),
      avgEff: avgEff.toFixed(0),
      totalChargeHours: (totalChargeTime / 3600).toFixed(1),
      bestSession: sessions.length ? Math.max(...sessions.map(s => s.endLevel - s.startLevel)).toFixed(0) : "—",
      worstSession: sessions.length ? Math.min(...sessions.map(s => s.endLevel - s.startLevel)).toFixed(0) : "—",
    };
  }, [historyPoints, sessions]);

  const tempHeatColor = (t: number | null) => {
    if (t === null) return "#231B33";
    if (t >= 45) return "#F87171";
    if (t >= 40) return "#F97316";
    if (t >= 35) return "#FBBF24";
    if (t >= 30) return "#A855F7";
    return "#3D2F5A";
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle="Usage patterns, drain analysis, and efficiency metrics"
        icon={<BarChart3 size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Summary stats */}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <StatCard label="Avg Level" value={`${summary.avgLevel}%`} icon={<Zap size={14} />} color="#A855F7" />
            <StatCard label="Avg Gain/Session" value={`+${summary.avgDrain}%`} icon={<TrendingUp size={14} />} color="#34D399" />
            <StatCard label="Avg Efficiency" value={`${summary.avgEff}%`} icon={<BarChart3 size={14} />} color="#60A5FA" />
            <StatCard label="Total Charge Time" value={`${summary.totalChargeHours}h`} icon={<Clock size={14} />} color="#FBBF24" />
            <StatCard label="Best Session" value={`+${summary.bestSession}%`} icon={<TrendingUp size={14} />} color="#4ADE80" />
            <StatCard label="Worst Session" value={`+${summary.worstSession}%`} icon={<TrendingDown size={14} />} color="#F87171" />
          </div>
        )}

        {/* Daily drain */}
        <SectionCard title="📅 Daily Battery Drain (Last 7 Days)">
          {dailyStats.length < 1 ? (
            <div className="text-center text-muted py-8">Not enough data yet. Keep the app open to collect history.</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dailyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="date" tick={{ fill: "#9D8FC0", fontSize: 10 }} />
                <YAxis tick={{ fill: "#9D8FC0", fontSize: 10 }} width={32} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  formatter={(v: unknown) => [`${v}%`, "Drain"]}
                />
                <Bar dataKey="drain" fill="#A855F7" radius={[4, 4, 0, 0]} name="Drain %" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </SectionCard>

        {/* Daily temp */}
        <SectionCard title="🌡 Daily Average Temperature">
          {dailyStats.length < 1 ? (
            <div className="text-center text-muted py-6">No data yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={dailyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="date" tick={{ fill: "#9D8FC0", fontSize: 10 }} />
                <YAxis domain={["auto", "auto"]} tick={{ fill: "#9D8FC0", fontSize: 10 }} width={32} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  formatter={(v: unknown) => [`${v}°C`, "Avg Temp"]}
                />
                <Line type="monotone" dataKey="avgTemp" stroke="#F97316" strokeWidth={2} dot={{ fill: "#F97316", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </SectionCard>

        {/* Hourly heatmap */}
        <SectionCard title="🕐 Hourly Temperature Heatmap">
          <div className="grid grid-cols-12 gap-1">
            {hourlyTemp.map(h => (
              <div key={h.hour} className="text-center">
                <div
                  className="w-full aspect-square rounded-md mb-1 transition-colors"
                  style={{ backgroundColor: tempHeatColor(h.avgTemp) }}
                  title={h.avgTemp !== null ? `${h.label}: ${h.avgTemp}°C` : `${h.label}: no data`}
                />
                <div className="text-[9px] text-muted">{h.label}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-muted">
            <span>Cool</span>
            {["#3D2F5A", "#A855F7", "#FBBF24", "#F97316", "#F87171"].map(c => (
              <div key={c} className="w-5 h-3 rounded" style={{ backgroundColor: c }} />
            ))}
            <span>Hot</span>
          </div>
        </SectionCard>

        {/* Session efficiency trend */}
        {sessionTrend.length >= 2 && (
          <SectionCard title="⚡ Session Efficiency Trend">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={sessionTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="i" tick={{ fill: "#9D8FC0", fontSize: 10 }} label={{ value: "Session #", position: "insideBottom", fill: "#9D8FC0", fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "#9D8FC0", fontSize: 10 }} width={32} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  formatter={(v: unknown) => [`${v}%`, "Efficiency"]}
                />
                <Line type="monotone" dataKey="efficiency" stroke="#34D399" strokeWidth={2} dot={{ fill: "#34D399", r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        {/* Peak current scatter */}
        {sessionTrend.length >= 2 && (
          <SectionCard title="🔋 Charge Gain vs Peak Current">
            <ResponsiveContainer width="100%" height={160}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="peakCurrent" name="Peak mA" tick={{ fill: "#9D8FC0", fontSize: 10 }} label={{ value: "Peak Current (mA)", position: "insideBottom", fill: "#9D8FC0", fontSize: 10 }} />
                <YAxis dataKey="gained" name="Gained %" tick={{ fill: "#9D8FC0", fontSize: 10 }} width={32} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  formatter={(v: unknown, name: unknown) => [name === "peakCurrent" ? `${v} mA` : `${v}%`, name === "peakCurrent" ? "Peak Current" : "Gained"]}
                />
                <Scatter data={sessionTrend} fill="#A855F7">
                  {sessionTrend.map((_, i) => (
                    <Cell key={i} fill={`hsl(${270 + i * 10}, 70%, 65%)`} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        {/* Current battery state card */}
        {d && (
          <SectionCard title="📡 Live State">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Current Level", value: `${d.level.toFixed(1)}%`, color: "#A855F7" },
                { label: "Drain Rate", value: d.isCharging ? "Charging" : `${d.drainRatePerHour}%/hr`, color: d.isCharging ? "#34D399" : "#F97316" },
                { label: "Est. Screen-On", value: d.isCharging ? "—" : `${(d.level / Math.max(0.1, d.drainRatePerHour)).toFixed(1)}h`, color: "#60A5FA" },
                { label: "Est. Standby", value: d.isCharging ? "—" : `${(d.level / Math.max(0.1, d.drainRatePerHour / 8)).toFixed(0)}h`, color: "#9D8FC0" },
              ].map(item => (
                <div key={item.label} className="card2 p-3 text-center">
                  <div className="text-base font-bold" style={{ color: item.color }}>{item.value}</div>
                  <div className="text-xs text-muted">{item.label}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}

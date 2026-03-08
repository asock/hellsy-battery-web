import { useMemo } from "react";
import { BatteryCharging, Zap, Thermometer, Activity, Clock, Shield, TrendingDown, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { BatteryGauge, StatCard, SectionCard, ProgressBar, Badge } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { BatteryData } from "../hooks/useBattery";
import type { AppSettings } from "../App";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

function fmtTime(secs: number): string {
  if (!secs || secs <= 0) return "—";
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function fmtTemp(c: number, unit: "C" | "F") {
  return unit === "C" ? `${c}°C` : `${(c * 9/5 + 32).toFixed(1)}°F`;
}

function levelColor(level: number, isCharging: boolean) {
  if (isCharging) return "#34D399";
  if (level >= 60) return "#4ADE80";
  if (level >= 30) return "#FBBF24";
  if (level >= 15) return "#F97316";
  return "#F87171";
}

function getTips(d: BatteryData): { icon: React.ElementType; text: string; color: string }[] {
  const tips = [];
  if (d.level < 20) tips.push({ icon: AlertTriangle, text: "Charge soon — battery below 20%", color: "#F87171" });
  if (d.temperature > 40) tips.push({ icon: AlertTriangle, text: "Battery is overheating. Avoid charging.", color: "#F87171" });
  if (d.level > 95 && d.isCharging) tips.push({ icon: Info, text: "Consider stopping at 80–90% for longevity.", color: "#FBBF24" });
  if (d.cycleCount > 400) tips.push({ icon: Info, text: "High cycle count. Consider a battery replacement.", color: "#FBBF24" });
  if (d.capacityRetention < 0.8) tips.push({ icon: AlertTriangle, text: "Capacity below 80%. Battery health is degraded.", color: "#F97316" });
  if (d.healthScore.score >= 90) tips.push({ icon: CheckCircle, text: "Battery health is excellent. Keep it up!", color: "#4ADE80" });
  if (d.isCharging && d.chargeSpeed === "Slow") tips.push({ icon: Info, text: "Slow charging detected. Check your cable/adapter.", color: "#60A5FA" });
  if (tips.length === 0) tips.push({ icon: CheckCircle, text: "All systems nominal. Battery is in good condition.", color: "#4ADE80" });
  return tips.slice(0, 3);
}

export function Dashboard({ battery, settings }: Props) {
  const { batteryData: d, historyPoints } = battery;

  const sparkData = useMemo(() => historyPoints.slice(-20), [historyPoints]);
  const drainTrend = useMemo(() => {
    if (sparkData.length < 2) return 0;
    const first = sparkData[0].level;
    const last = sparkData[sparkData.length - 1].level;
    return parseFloat((last - first).toFixed(1));
  }, [sparkData]);

  if (!d) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-tint/10 border border-tint/20 flex items-center justify-center mx-auto mb-4">
            <BatteryCharging size={32} className="text-tint animate-pulse" />
          </div>
          <p className="text-muted">Initializing battery monitor…</p>
        </div>
      </div>
    );
  }

  const color = levelColor(d.level, d.isCharging);
  const tips = getTips(d);
  const healthColor = d.healthScore.score >= 85 ? "#4ADE80" : d.healthScore.score >= 70 ? "#A855F7" : d.healthScore.score >= 50 ? "#FBBF24" : "#F87171";

  return (
    <div className="p-4 md:p-6 space-y-5 animate-fade-in">
      {/* Alerts */}
      {d.level < settings.lowBatteryThreshold && !d.isCharging && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-error/10 border border-error/30 text-error text-sm font-medium">
          <AlertTriangle size={16} />
          Battery low ({d.level.toFixed(0)}%) — plug in to charge
        </div>
      )}
      {d.temperature > settings.highTempThreshold && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-warning/10 border border-warning/30 text-warning text-sm font-medium">
          <Thermometer size={16} />
          High temperature detected: {fmtTemp(d.temperature, settings.temperatureUnit)}
        </div>
      )}

      {/* Hero row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Gauge */}
        <div className="card p-6 flex flex-col items-center justify-center lg:col-span-1">
          <div className="relative">
            <BatteryGauge level={d.level} isCharging={d.isCharging} size={200} />
            {d.isCharging && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="mt-16">
                  <BatteryCharging size={20} className="text-charging charge-pulse mx-auto" />
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge color={color}>{d.state.toUpperCase()}</Badge>
            {d.isCharging && <Badge color="#34D399">{d.chargeSpeed}</Badge>}
            {d.lowPowerMode && <Badge color="#FBBF24">LOW POWER</Badge>}
          </div>
          <div className="mt-3 text-center">
            <div className="text-xs text-muted">
              {d.isCharging
                ? `Full in ${fmtTime(d.estimatedTimeSeconds)}`
                : `Empty in ${fmtTime(d.estimatedTimeSeconds)}`
              }
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard
            label="Voltage"
            value={`${d.voltage}`}
            sub="millivolts"
            icon={<Zap size={16} />}
            color="#FBBF24"
          />
          <StatCard
            label="Temperature"
            value={fmtTemp(d.temperature, settings.temperatureUnit)}
            sub={d.temperature > 40 ? "⚠ High" : "Normal range"}
            icon={<Thermometer size={16} />}
            color={d.temperature > 40 ? "#F87171" : d.temperature > 35 ? "#FBBF24" : "#34D399"}
          />
          <StatCard
            label="Current"
            value={`${d.currentNow > 0 ? "+" : ""}${d.currentNow}`}
            sub="milliamps"
            icon={<Activity size={16} />}
            color={d.isCharging ? "#34D399" : "#F87171"}
          />
          <StatCard
            label="Power Draw"
            value={`${d.powerWatts}`}
            sub="watts"
            icon={<Zap size={16} />}
            color="#A855F7"
          />
          <StatCard
            label="Health Score"
            value={`${d.healthScore.score}`}
            sub={`Grade ${d.healthScore.grade}`}
            icon={<Shield size={16} />}
            color={healthColor}
          />
          <StatCard
            label="Drain Rate"
            value={d.isCharging ? "—" : `${d.drainRatePerHour}%`}
            sub={d.isCharging ? "Charging" : "per hour"}
            icon={<TrendingDown size={16} />}
            color={d.isCharging ? "#34D399" : "#F97316"}
          />
        </div>
      </div>

      {/* Health score breakdown */}
      <SectionCard title="🛡 Health Score Breakdown">
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-4xl font-black" style={{ color: healthColor }}>{d.healthScore.score}</span>
              <span className="text-lg text-muted ml-1">/100</span>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black" style={{ color: healthColor }}>{d.healthScore.grade}</div>
              <div className="text-xs text-muted">Overall Grade</div>
            </div>
          </div>
          {d.healthScore.factors.map(f => (
            <div key={f.label}>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted">{f.label}</span>
                <span className="font-bold text-fg">{f.score}/100 <span className="text-muted font-normal">({f.weight}% weight)</span></span>
              </div>
              <ProgressBar
                value={f.score}
                color={f.score >= 85 ? "#4ADE80" : f.score >= 65 ? "#FBBF24" : "#F87171"}
                animated={false}
              />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Capacity & Cycle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <SectionCard title="🔋 Capacity">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted">Current Capacity</span>
                <span className="font-bold text-fg">{d.currentCapacity} / {d.designCapacity} mAh</span>
              </div>
              <ProgressBar
                value={d.capacityRetention * 100}
                color={d.capacityRetention > 0.85 ? "#4ADE80" : "#FBBF24"}
                animated={false}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="card2 p-3 text-center">
                <div className="text-lg font-bold text-tint">{Math.round(d.capacityRetention * 100)}%</div>
                <div className="text-xs text-muted">Retention</div>
              </div>
              <div className="card2 p-3 text-center">
                <div className="text-lg font-bold text-fg">{d.cycleCount}</div>
                <div className="text-xs text-muted">Cycles</div>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="⏱ Time Estimates">
          <div className="space-y-3">
            <div className="card2 p-4 flex items-center gap-3">
              <Clock size={20} className="text-tint" />
              <div>
                <div className="text-xs text-muted">{d.isCharging ? "Time to Full" : "Time Remaining"}</div>
                <div className="text-xl font-bold text-fg">{fmtTime(d.estimatedTimeSeconds)}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="card2 p-3 text-center">
                <div className="text-sm font-bold text-fg">{d.pluggedType}</div>
                <div className="text-xs text-muted">Plug Type</div>
              </div>
              <div className="card2 p-3 text-center">
                <div className="text-sm font-bold text-fg">{d.technology}</div>
                <div className="text-xs text-muted">Chemistry</div>
              </div>
            </div>
            {/* Level bar */}
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted">Current Level</span>
                <span className="font-bold" style={{ color }}>{d.level.toFixed(1)}%</span>
              </div>
              <ProgressBar value={d.level} color={color} animated={false} height={8} />
            </div>
          </div>
        </SectionCard>
      </div>

      {/* Trend & Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Mini sparkline trend */}
        <SectionCard title="📉 Level Trend (Last 20 readings)">
          <div className="flex items-end gap-px h-16">
            {sparkData.map((pt, i) => {
              const h = Math.max(4, (pt.level / 100) * 64);
              const c = levelColor(pt.level, false);
              return (
                <div
                  key={i}
                  className="flex-1 rounded-sm transition-all"
                  style={{ height: h, backgroundColor: c + "99", minWidth: 2 }}
                  title={`${pt.level.toFixed(1)}%`}
                />
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted">
            <span>Older</span>
            <span className={drainTrend >= 0 ? "text-success" : "text-error"}>
              {drainTrend >= 0 ? "+" : ""}{drainTrend}% change
            </span>
            <span>Now</span>
          </div>
        </SectionCard>

        {/* Tips */}
        <SectionCard title="💡 Recommendations">
          <div className="space-y-3">
            {tips.map((tip, i) => {
              const Icon = tip.icon;
              return (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ backgroundColor: tip.color + "11", border: `1px solid ${tip.color}33` }}>
                  <Icon size={15} style={{ color: tip.color, marginTop: 1, flexShrink: 0 }} />
                  <span className="text-sm text-fg leading-relaxed">{tip.text}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Power breakdown */}
      <SectionCard title="⚡ Power State">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Charge Counter", value: `${d.chargeCounter} mAh`, color: "#A855F7" },
            { label: "Health Status", value: d.health, color: d.health === "Good" ? "#4ADE80" : "#F87171" },
            { label: "Low Power Mode", value: d.lowPowerMode ? "ON" : "OFF", color: d.lowPowerMode ? "#FBBF24" : "#4ADE80" },
            { label: "Last Updated", value: d.lastUpdated.toLocaleTimeString(), color: "#9D8FC0" },
          ].map(item => (
            <div key={item.label} className="card2 p-3 text-center">
              <div className="text-sm font-bold" style={{ color: item.color }}>{item.value}</div>
              <div className="text-xs text-muted mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

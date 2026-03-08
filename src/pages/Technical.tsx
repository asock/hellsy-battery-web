import { useMemo } from "react";
import { Cpu, Share2 } from "lucide-react";
import { SectionCard, InfoRow, PageHeader, Badge } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

function fmtTemp(c: number, unit: "C" | "F") {
  return unit === "C" ? `${c}°C` : `${(c * 9/5 + 32).toFixed(1)}°F`;
}

function stateColor(state: string) {
  if (state === "charging") return "#34D399";
  if (state === "full") return "#4ADE80";
  if (state === "discharging") return "#A855F7";
  return "#9D8FC0";
}

export function Technical({ battery, settings }: Props) {
  const { batteryData: d, historyPoints, isNativeApi } = battery;

  const voltageData = useMemo(() =>
    historyPoints.slice(-30).map((p, i) => ({
      i,
      voltage: p.voltage,
      current: p.current,
      temp: p.temperature,
      level: p.level,
    })),
    [historyPoints]
  );

  const handleShare = () => {
    if (!d) return;
    const text = [
      "=== Hellsy Battery Monitor Report ===",
      `Generated: ${new Date().toLocaleString()}`,
      "",
      `Level: ${d.level.toFixed(1)}%`,
      `State: ${d.state}`,
      `Voltage: ${d.voltage} mV`,
      `Current: ${d.currentNow} mA`,
      `Temperature: ${fmtTemp(d.temperature, settings.temperatureUnit)}`,
      `Power: ${d.powerWatts} W`,
      `Health Score: ${d.healthScore.score}/100 (${d.healthScore.grade})`,
      `Capacity: ${d.currentCapacity}/${d.designCapacity} mAh (${Math.round(d.capacityRetention * 100)}%)`,
      `Cycle Count: ${d.cycleCount}`,
      `Technology: ${d.technology}`,
      `Charge Speed: ${d.chargeSpeed}`,
      "",
      "hellsy.net Battery Monitor",
    ].join("\n");

    if (navigator.share) {
      navigator.share({ title: "Battery Report", text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => alert("Report copied to clipboard!")).catch(() => {});
    }
  };

  if (!d) return <div className="p-6 text-muted">Loading battery data…</div>;

  const hColor = d.healthScore.score >= 85 ? "#4ADE80" : d.healthScore.score >= 70 ? "#A855F7" : d.healthScore.score >= 50 ? "#FBBF24" : "#F87171";
  const tempColor = d.temperature > 40 ? "#F87171" : d.temperature > 35 ? "#FBBF24" : "#4ADE80";

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Technical Info"
        subtitle="Full battery parameters and raw sensor data"
        icon={<Cpu size={20} />}
        action={
          <button onClick={handleShare} className="btn-ghost text-xs gap-1.5">
            <Share2 size={13} /> Share Report
          </button>
        }
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Voltage trend chart */}
        {voltageData.length >= 3 && (
          <SectionCard title="📈 Voltage Trend (Last 30 readings)">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={voltageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="i" hide />
                <YAxis domain={["auto", "auto"]} tick={{ fill: "#9D8FC0", fontSize: 10 }} width={48} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  labelStyle={{ color: "#9D8FC0" }}
                  formatter={(v: unknown) => [`${v} mV`, "Voltage"]}
                />
                <Line type="monotone" dataKey="voltage" stroke="#A855F7" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        {/* Current trend */}
        {voltageData.length >= 3 && (
          <SectionCard title="⚡ Current Trend (mA)">
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={voltageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
                <XAxis dataKey="i" hide />
                <YAxis tick={{ fill: "#9D8FC0", fontSize: 10 }} width={48} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                  formatter={(v: unknown) => [`${v} mA`, "Current"]}
                />
                <Line type="monotone" dataKey="current" stroke="#34D399" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </SectionCard>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Electrical */}
          <SectionCard title="⚡ Electrical">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Battery Level" value={`${d.level.toFixed(2)}%`} valueColor="#A855F7" />
              <InfoRow label="State" value={d.state.toUpperCase()} valueColor={stateColor(d.state)} badge />
              <InfoRow label="Voltage" value={`${d.voltage} mV`} mono />
              <InfoRow label="Current Now" value={`${d.currentNow > 0 ? "+" : ""}${d.currentNow} mA`} valueColor={d.isCharging ? "#34D399" : "#F87171"} mono />
              <InfoRow label="Power Draw" value={`${d.powerWatts} W`} mono />
              <InfoRow label="Charge Speed" value={d.chargeSpeed} valueColor={d.isCharging ? "#34D399" : "#9D8FC0"} badge />
              <InfoRow label="Plug Type" value={d.pluggedType} />
            </div>
          </SectionCard>

          {/* Thermal */}
          <SectionCard title="🌡 Thermal">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Temperature" value={fmtTemp(d.temperature, settings.temperatureUnit)} valueColor={tempColor} />
              <InfoRow label="Temp (raw °C)" value={`${d.temperature}°C`} mono />
              <InfoRow label="Temp (°F)" value={`${(d.temperature * 9/5 + 32).toFixed(1)}°F`} mono />
              <InfoRow label="Thermal Status" value={d.temperature > 45 ? "OVERHEAT" : d.temperature > 40 ? "WARM" : d.temperature > 35 ? "ELEVATED" : "NORMAL"} valueColor={tempColor} badge />
              <InfoRow label="Safe Range" value="15°C – 35°C" />
              <InfoRow label="Max Charge Temp" value="45°C" />
            </div>
          </SectionCard>

          {/* Health & Chemistry */}
          <SectionCard title="🔋 Health & Chemistry">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Health Status" value={d.health} valueColor={d.health === "Good" ? "#4ADE80" : "#F87171"} badge />
              <InfoRow label="Health Score" value={`${d.healthScore.score}/100 (${d.healthScore.grade})`} valueColor={hColor} />
              <InfoRow label="Technology" value={d.technology} />
              <InfoRow label="Design Capacity" value={`${d.designCapacity} mAh`} mono />
              <InfoRow label="Current Capacity" value={`${d.currentCapacity} mAh`} mono />
              <InfoRow label="Capacity Retention" value={`${Math.round(d.capacityRetention * 100)}%`} valueColor={d.capacityRetention > 0.85 ? "#4ADE80" : "#FBBF24"} />
              <InfoRow label="Charge Counter" value={`${d.chargeCounter} mAh`} mono />
              <InfoRow label="Cycle Count" value={`${d.cycleCount}`} valueColor="#A855F7" mono />
            </div>
          </SectionCard>

          {/* Power Management */}
          <SectionCard title="⚙️ Power Management">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Low Power Mode" value={d.lowPowerMode ? "Enabled" : "Disabled"} valueColor={d.lowPowerMode ? "#FBBF24" : "#4ADE80"} badge />
              <InfoRow label="Is Charging" value={d.isCharging ? "Yes" : "No"} valueColor={d.isCharging ? "#34D399" : "#9D8FC0"} />
              <InfoRow label="Is Full" value={d.isFull ? "Yes" : "No"} valueColor={d.isFull ? "#4ADE80" : "#9D8FC0"} />
              <InfoRow label="Drain Rate" value={d.isCharging ? "—" : `${d.drainRatePerHour}%/hr`} />
              <InfoRow label="Est. Time" value={d.estimatedTimeSeconds > 0 ? (() => { const h = Math.floor(d.estimatedTimeSeconds / 3600); const m = Math.floor((d.estimatedTimeSeconds % 3600) / 60); return h > 0 ? `${h}h ${m}m` : `${m}m`; })() : "—"} />
            </div>
          </SectionCard>
        </div>

        {/* Raw values */}
        <SectionCard title="🔢 Raw Values">
          <div className="-mx-5 -mb-5">
            <InfoRow label="Level (0–1 float)" value={`${(d.level / 100).toFixed(6)}`} mono />
            <InfoRow label="State (string)" value={`"${d.state}"`} mono />
            <InfoRow label="Is Charging (bool)" value={`${d.isCharging}`} mono />
            <InfoRow label="Low Power (bool)" value={`${d.lowPowerMode}`} mono />
            <InfoRow label="Is Full (bool)" value={`${d.isFull}`} mono />
            <InfoRow label="Voltage (mV int)" value={`${d.voltage}`} mono />
            <InfoRow label="Current (mA int)" value={`${d.currentNow}`} mono />
            <InfoRow label="Temp (°C float)" value={`${d.temperature}`} mono />
            <InfoRow label="Capacity Retention" value={`${d.capacityRetention.toFixed(4)}`} mono />
            <InfoRow label="Last Updated" value={d.lastUpdated.toISOString()} mono />
            <InfoRow label="Data Source" value={isNativeApi ? "Web Battery API" : "Simulated (Demo)"} valueColor={isNativeApi ? "#4ADE80" : "#FBBF24"} badge />
          </div>
        </SectionCard>

        {/* Wear predictor */}
        <SectionCard title="🔮 Wear Predictor">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 text-muted font-medium text-xs">Timeframe</th>
                  <th className="text-right py-2 text-muted font-medium text-xs">Est. Cycles</th>
                  <th className="text-right py-2 text-muted font-medium text-xs">Capacity</th>
                  <th className="text-right py-2 text-muted font-medium text-xs">Retention</th>
                  <th className="text-right py-2 text-muted font-medium text-xs">Grade</th>
                </tr>
              </thead>
              <tbody>
                {[6, 12, 18, 24].map(months => {
                  const addedCycles = Math.round(months * 30 * 0.8);
                  const totalCycles = d.cycleCount + addedCycles;
                  const retention = Math.max(0.6, 1 - totalCycles * 0.0002);
                  const capacity = Math.round(d.designCapacity * retention);
                  const grade = retention > 0.9 ? "A" : retention > 0.8 ? "B" : retention > 0.7 ? "C" : "D";
                  const color = retention > 0.9 ? "#4ADE80" : retention > 0.8 ? "#FBBF24" : "#F87171";
                  return (
                    <tr key={months} className="border-b border-border/40">
                      <td className="py-2.5 text-fg">{months}mo</td>
                      <td className="py-2.5 text-right font-mono text-muted">{totalCycles}</td>
                      <td className="py-2.5 text-right font-mono text-fg">{capacity} mAh</td>
                      <td className="py-2.5 text-right font-mono" style={{ color }}>{Math.round(retention * 100)}%</td>
                      <td className="py-2.5 text-right">
                        <Badge color={color}>{grade}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

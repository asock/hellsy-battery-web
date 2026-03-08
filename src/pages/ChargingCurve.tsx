import { useMemo } from "react";
import { Activity } from "lucide-react";
import { SectionCard, PageHeader, InfoRow } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

export function ChargingCurve({ battery }: Props) {
  const { historyPoints, batteryData: d } = battery;

  // Build charging curve from history (only charging points)
  const curveData = useMemo(() => {
    const charging = historyPoints.filter(p => p.current > 0);
    if (charging.length < 2) {
      // Generate a theoretical CC-CV curve
      return Array.from({ length: 21 }, (_, i) => {
        const level = i * 5;
        const current = level < 80
          ? 1800 - level * 2  // CC phase: roughly constant with slight drop
          : 1800 - (level - 80) * 80; // CV phase: rapid current drop
        const voltage = 3500 + level * 14;
        const temp = 28 + (level < 80 ? level * 0.08 : (level - 80) * 0.15);
        return { level, current: Math.max(50, Math.round(current)), voltage: Math.round(voltage), temp: parseFloat(temp.toFixed(1)) };
      });
    }
    return charging.map(p => ({
      level: parseFloat(p.level.toFixed(1)),
      current: Math.abs(p.current),
      voltage: p.voltage,
      temp: p.temperature,
    })).sort((a, b) => a.level - b.level);
  }, [historyPoints]);

  const isTheoretical = historyPoints.filter(p => p.current > 0).length < 2;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Charging Curve"
        subtitle={isTheoretical ? "Theoretical CC-CV curve (charge to collect real data)" : "Real charging data from your device"}
        icon={<Activity size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {isTheoretical && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-info/10 border border-info/30 text-info text-sm">
            ℹ Showing a theoretical curve. Start charging your device to collect real data.
          </div>
        )}

        {/* Main curve */}
        <SectionCard title="📈 Current & Voltage vs Charge Level">
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
              <XAxis dataKey="level" tick={{ fill: "#9D8FC0", fontSize: 10 }} label={{ value: "Battery Level (%)", position: "insideBottom", offset: -5, fill: "#9D8FC0", fontSize: 11 }} />
              <YAxis yAxisId="current" orientation="left" tick={{ fill: "#34D399", fontSize: 10 }} width={48} label={{ value: "Current (mA)", angle: -90, position: "insideLeft", fill: "#34D399", fontSize: 10 }} />
              <YAxis yAxisId="voltage" orientation="right" tick={{ fill: "#FBBF24", fontSize: 10 }} width={52} label={{ value: "Voltage (mV)", angle: 90, position: "insideRight", fill: "#FBBF24", fontSize: 10 }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown, name: unknown) => [
                  name === "current" ? `${v} mA` : name === "voltage" ? `${v} mV` : `${v}°C`,
                  name === "current" ? "Current" : name === "voltage" ? "Voltage" : "Temp"
                ]}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: "#9D8FC0" }} />
              <Bar yAxisId="current" dataKey="current" fill="#34D39933" name="current" />
              <Line yAxisId="voltage" type="monotone" dataKey="voltage" stroke="#FBBF24" strokeWidth={2} dot={false} name="voltage" />
            </ComposedChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* Temperature during charge */}
        <SectionCard title="🌡 Temperature During Charging">
          <ResponsiveContainer width="100%" height={160}>
            <ComposedChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3D2F5A" />
              <XAxis dataKey="level" tick={{ fill: "#9D8FC0", fontSize: 10 }} />
              <YAxis domain={["auto", "auto"]} tick={{ fill: "#9D8FC0", fontSize: 10 }} width={36} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1A1425", border: "1px solid #3D2F5A", borderRadius: 8, fontSize: 11 }}
                formatter={(v: unknown) => [`${v}°C`, "Temperature"]}
              />
              <Line type="monotone" dataKey="temp" stroke="#F97316" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* CC-CV explanation */}
        <SectionCard title="📚 CC-CV Charging Explained">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card2 p-4">
                <div className="text-sm font-bold text-tint mb-2">Phase 1: Constant Current (CC)</div>
                <p className="text-xs text-muted leading-relaxed">
                  From 0–80%, the charger delivers a constant current (e.g., 1800 mA). Voltage rises steadily.
                  This is the fastest phase — most of the capacity is filled here.
                </p>
              </div>
              <div className="card2 p-4">
                <div className="text-sm font-bold text-charging mb-2">Phase 2: Constant Voltage (CV)</div>
                <p className="text-xs text-muted leading-relaxed">
                  From 80–100%, voltage is held constant while current tapers off to near zero.
                  This protects the battery from overcharging and extends longevity.
                </p>
              </div>
            </div>
            <div className="-mx-5 -mb-5">
              <InfoRow label="CC Phase Range" value="0% – 80%" />
              <InfoRow label="CV Phase Range" value="80% – 100%" />
              <InfoRow label="Typical Peak Current" value={d ? `${Math.abs(d.currentNow)} mA` : "~1800 mA"} mono />
              <InfoRow label="Typical Peak Voltage" value={d ? `${d.voltage} mV` : "~4200 mV"} mono />
              <InfoRow label="Charge Protocol" value={d?.chargeSpeed === "Superfast" ? "USB-PD / QC" : d?.chargeSpeed === "Fast" ? "Fast Charge" : "Standard"} />
            </div>
          </div>
        </SectionCard>

        {/* Current charging state */}
        {d && d.isCharging && (
          <SectionCard title="⚡ Current Charging State">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Phase", value: d.level >= 80 ? "CV (Tapering)" : "CC (Fast)", color: d.level >= 80 ? "#FBBF24" : "#34D399" },
                { label: "Current", value: `${d.currentNow} mA`, color: "#34D399" },
                { label: "Voltage", value: `${d.voltage} mV`, color: "#FBBF24" },
                { label: "Speed", value: d.chargeSpeed, color: "#A855F7" },
              ].map(item => (
                <div key={item.label} className="card2 p-3 text-center">
                  <div className="text-sm font-bold" style={{ color: item.color }}>{item.value}</div>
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

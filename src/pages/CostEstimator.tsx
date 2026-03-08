import { useState } from "react";
import { DollarSign } from "lucide-react";
import { SectionCard, PageHeader, InfoRow } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

const PRESETS = [
  { label: "US Average", rate: 0.13, currency: "USD", symbol: "$" },
  { label: "UK Average", rate: 0.34, currency: "GBP", symbol: "£" },
  { label: "EU Average", rate: 0.28, currency: "EUR", symbol: "€" },
  { label: "Australia", rate: 0.29, currency: "AUD", symbol: "A$" },
  { label: "Canada", rate: 0.17, currency: "CAD", symbol: "C$" },
  { label: "India", rate: 0.08, currency: "INR", symbol: "₹" },
  { label: "Japan", rate: 0.22, currency: "JPY", symbol: "¥" },
];

export function CostEstimator({ battery, settings, updateSettings }: Props) {
  const { batteryData: d } = battery;
  const [chargesPerDay, setChargesPerDay] = useState(1);
  const [selectedPreset, setSelectedPreset] = useState(0);

  const preset = PRESETS[selectedPreset];
  const rate = settings.electricityRate;
  const capacityKwh = (settings.designCapacity / 1000) * 4.2 / 1000; // mAh × V / 1000 → kWh
  const costPerCharge = capacityKwh * rate;
  const costPerDay = costPerCharge * chargesPerDay;
  const costPerMonth = costPerDay * 30;
  const costPerYear = costPerDay * 365;
  const co2PerCharge = capacityKwh * 0.233; // kg CO₂ per kWh (global avg)
  const co2PerYear = co2PerCharge * chargesPerDay * 365;
  const replacementCost = settings.batteryReplacementCost;
  const totalCostOfOwnership = costPerYear + replacementCost / 3; // amortize over 3 years

  const sym = preset.symbol;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Cost Estimator"
        subtitle="Electricity cost, CO₂ footprint, and total cost of ownership"
        icon={<DollarSign size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Region presets */}
        <SectionCard title="🌍 Region Preset">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESETS.map((p, i) => (
              <button
                key={i}
                onClick={() => { setSelectedPreset(i); updateSettings({ electricityRate: p.rate, currency: p.currency }); }}
                className={`p-2.5 rounded-xl text-xs font-semibold transition-all border ${selectedPreset === i ? "bg-tint/20 border-tint text-tint" : "border-border text-muted hover:text-fg hover:border-border/80"}`}
              >
                {p.label}<br />
                <span className="font-mono">{p.symbol}{p.rate}/kWh</span>
              </button>
            ))}
          </div>
        </SectionCard>

        {/* Parameters */}
        <SectionCard title="⚙️ Parameters">
          <div className="space-y-4">
            <div>
              <label className="text-xs text-muted block mb-1.5">Electricity Rate ({sym}/kWh)</label>
              <input
                type="number"
                value={rate}
                step="0.01"
                min="0.01"
                onChange={e => updateSettings({ electricityRate: parseFloat(e.target.value) || 0.13 })}
                className="w-full bg-surface2 border border-border rounded-xl px-3 py-2 text-sm text-fg focus:outline-none focus:border-tint"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1.5">Charges per day: {chargesPerDay}</label>
              <input
                type="range" min={0.5} max={5} step={0.5} value={chargesPerDay}
                onChange={e => setChargesPerDay(parseFloat(e.target.value))}
                className="w-full accent-tint"
              />
              <div className="flex justify-between text-xs text-muted mt-1">
                <span>0.5x</span><span>5x</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-muted block mb-1.5">Battery Design Capacity (mAh)</label>
              <input
                type="number"
                value={settings.designCapacity}
                step="100"
                min="500"
                onChange={e => updateSettings({ designCapacity: parseInt(e.target.value) || 4500 })}
                className="w-full bg-surface2 border border-border rounded-xl px-3 py-2 text-sm text-fg focus:outline-none focus:border-tint"
              />
            </div>
            <div>
              <label className="text-xs text-muted block mb-1.5">Battery Replacement Cost ({sym})</label>
              <input
                type="number"
                value={settings.batteryReplacementCost}
                step="5"
                min="10"
                onChange={e => updateSettings({ batteryReplacementCost: parseInt(e.target.value) || 80 })}
                className="w-full bg-surface2 border border-border rounded-xl px-3 py-2 text-sm text-fg focus:outline-none focus:border-tint"
              />
            </div>
          </div>
        </SectionCard>

        {/* Cost breakdown */}
        <SectionCard title="💰 Cost Breakdown">
          <div className="-mx-5 -mb-5">
            <InfoRow label="Capacity (kWh per charge)" value={capacityKwh.toFixed(4)} mono />
            <InfoRow label="Cost per charge" value={`${sym}${costPerCharge.toFixed(4)}`} valueColor="#A855F7" mono />
            <InfoRow label="Cost per day" value={`${sym}${costPerDay.toFixed(3)}`} valueColor="#60A5FA" mono />
            <InfoRow label="Cost per month" value={`${sym}${costPerMonth.toFixed(2)}`} valueColor="#FBBF24" mono />
            <InfoRow label="Cost per year" value={`${sym}${costPerYear.toFixed(2)}`} valueColor="#34D399" mono />
            <InfoRow label="Battery replacement (3yr amort.)" value={`${sym}${(replacementCost / 3).toFixed(2)}/yr`} mono />
            <InfoRow label="Total cost of ownership/yr" value={`${sym}${totalCostOfOwnership.toFixed(2)}`} valueColor="#F97316" mono />
          </div>
        </SectionCard>

        {/* CO₂ */}
        <SectionCard title="🌱 CO₂ Footprint">
          <div className="-mx-5 -mb-5">
            <InfoRow label="CO₂ per charge" value={`${(co2PerCharge * 1000).toFixed(1)} g`} />
            <InfoRow label="CO₂ per year" value={`${co2PerYear.toFixed(2)} kg`} valueColor="#4ADE80" />
            <InfoRow label="Equivalent to" value={`${(co2PerYear * 4).toFixed(0)} km driven`} />
            <InfoRow label="Trees to offset" value={`${(co2PerYear / 21).toFixed(2)} trees/yr`} valueColor="#34D399" />
          </div>
          <div className="mt-4 p-3 rounded-xl bg-success/10 border border-success/20 text-xs text-muted">
            💡 Charging during off-peak hours (night) can reduce your CO₂ footprint by up to 30% in regions with renewable energy.
          </div>
        </SectionCard>

        {/* Current device */}
        {d && (
          <SectionCard title="📱 Current Device">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Current Level" value={`${d.level.toFixed(1)}%`} valueColor="#A855F7" />
              <InfoRow label="Current Power Draw" value={`${d.powerWatts} W`} mono />
              <InfoRow label="Est. Cost (current session)" value={`${sym}${(d.powerWatts * (d.estimatedTimeSeconds / 3600) * rate / 1000).toFixed(5)}`} mono />
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}

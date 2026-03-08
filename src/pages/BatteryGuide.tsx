import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { PageHeader, Badge } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

interface Tip {
  title: string;
  category: "Charging" | "Heat" | "Usage" | "Lifespan" | "Myths" | "Emergency";
  impact: "High" | "Medium" | "Low";
  content: string;
  icon: string;
}

const TIPS: Tip[] = [
  { title: "Keep battery between 20–80%", category: "Charging", impact: "High", icon: "🎯", content: "Lithium-ion batteries last longest when kept between 20% and 80%. Frequent full charge/discharge cycles accelerate chemical aging. Many manufacturers now offer 'Optimized Charging' features that stop at 80% overnight." },
  { title: "Avoid charging to 100% regularly", category: "Charging", impact: "High", icon: "⚠️", content: "Charging to 100% and keeping it there creates stress from 'high voltage' conditions. If you need full charge for a trip, charge to 100% right before leaving — don't leave it plugged in at 100% overnight." },
  { title: "Don't let it drain to 0%", category: "Charging", impact: "High", icon: "🔴", content: "Deep discharges (below 5%) put lithium-ion batteries under stress. Modern phones have a software cutoff before 0%, but frequent deep discharges still degrade capacity faster. Charge before it hits 20%." },
  { title: "Use original or certified chargers", category: "Charging", impact: "High", icon: "🔌", content: "Cheap uncertified chargers may not regulate voltage/current properly, causing overcharging, overheating, or even fire. Always use chargers certified by USB-IF, MFi, or your device manufacturer." },
  { title: "Slow charging is gentler on batteries", category: "Charging", impact: "Medium", icon: "🐢", content: "Fast charging generates more heat and puts more stress on battery chemistry. When you have time (e.g., overnight), use a slower 5W–10W charger. Reserve fast charging for when you're in a hurry." },
  { title: "Heat is the #1 battery killer", category: "Heat", impact: "High", icon: "🌡️", content: "Sustained temperatures above 35°C permanently damage lithium-ion chemistry. Never leave your phone in a hot car, direct sunlight, or under a pillow while charging. Ideal operating temperature is 16–22°C." },
  { title: "Remove case while fast charging", category: "Heat", impact: "Medium", icon: "📱", content: "Thick phone cases trap heat during fast charging. If your phone gets warm while charging, remove the case to allow heat dissipation. This is especially important for wireless charging." },
  { title: "Don't charge in direct sunlight", category: "Heat", impact: "High", icon: "☀️", content: "Charging in direct sunlight combines two heat sources: solar radiation and charging heat. This can push battery temperatures well above 40°C, causing accelerated degradation or triggering thermal shutdown." },
  { title: "Cold temperatures reduce capacity temporarily", category: "Heat", impact: "Medium", icon: "❄️", content: "Below 0°C, lithium-ion batteries lose up to 20% of their capacity temporarily. This is reversible — capacity returns when the battery warms up. Avoid charging in very cold conditions as it can cause lithium plating." },
  { title: "Enable battery saver mode proactively", category: "Usage", impact: "Medium", icon: "🔋", content: "Don't wait until 5% to enable battery saver. Enabling it at 30–40% significantly extends runtime by reducing background activity, location polling, and visual effects." },
  { title: "Screen brightness is the biggest drain", category: "Usage", impact: "High", icon: "💡", content: "The display typically consumes 30–40% of total battery power. Reducing brightness from 100% to 50% can extend battery life by 15–20%. Enable auto-brightness to optimize automatically." },
  { title: "Background app refresh drains battery", category: "Usage", impact: "Medium", icon: "🔄", content: "Apps refreshing in the background consume CPU and network resources. Review which apps need background refresh and disable it for apps you don't need real-time updates from." },
  { title: "Location services are a major drain", category: "Usage", impact: "Medium", icon: "📍", content: "GPS is one of the most power-hungry components. Set apps to 'While Using' location access instead of 'Always'. Disable location entirely for apps that don't genuinely need it." },
  { title: "Push email vs. fetch — choose wisely", category: "Usage", impact: "Low", icon: "📧", content: "Push email keeps a constant connection alive, draining battery. Switching to manual fetch or 15-minute intervals for non-critical accounts can save meaningful battery over a day." },
  { title: "Cycle count determines battery lifespan", category: "Lifespan", impact: "High", icon: "🔢", content: "Most lithium-ion batteries are rated for 300–500 full charge cycles before dropping to 80% capacity. A 'cycle' is 100% of charge used — two 50% charges = one cycle. Keeping charge between 20–80% effectively reduces cycle consumption." },
  { title: "Battery capacity degrades ~20% per year", category: "Lifespan", impact: "High", icon: "📉", content: "Even with zero use, lithium-ion batteries lose about 2–4% capacity per year from calendar aging. With normal use, expect 15–20% capacity loss per year. At 80% retention, most manufacturers consider replacement appropriate." },
  { title: "Store at 50% if not using for long", category: "Lifespan", impact: "Medium", icon: "📦", content: "If storing a device for months, charge to 50% and store in a cool, dry place. Storing at 100% causes high-voltage stress; storing at 0% risks deep discharge damage. Check and top up to 50% every 3–6 months." },
  { title: "Wireless charging generates more heat", category: "Charging", impact: "Medium", icon: "📡", content: "Wireless (Qi) charging is typically 70–80% efficient vs. 90%+ for wired. The lost energy becomes heat, which degrades the battery faster. Use wireless charging for convenience, not as your primary charging method." },
  { title: "MYTH: You should fully discharge before charging", category: "Myths", impact: "High", icon: "❌", content: "FALSE. This was true for old NiCd batteries but is harmful for lithium-ion. Frequent full discharges accelerate degradation. Modern Li-ion batteries prefer partial charge/discharge cycles." },
  { title: "MYTH: Overnight charging damages batteries", category: "Myths", impact: "Medium", icon: "❌", content: "Modern smartphones stop charging at 100% and only trickle charge to compensate for natural drain. However, keeping the battery at 100% for extended periods does cause minor stress. Features like 'Optimized Charging' solve this by learning your schedule." },
  { title: "MYTH: Third-party apps can boost battery", category: "Myths", impact: "Low", icon: "❌", content: "Battery 'optimizer' apps that claim to boost battery life typically do nothing useful and may actually drain more battery by running in the background. The OS already manages battery efficiently." },
  { title: "Emergency: Battery drain too fast", category: "Emergency", impact: "High", icon: "🚨", content: "If battery drains unusually fast: 1) Check for runaway background apps in battery settings. 2) Disable location, Bluetooth, and WiFi. 3) Enable airplane mode and re-enable only WiFi. 4) Restart the device. 5) Check for OS updates. 6) Factory reset as last resort." },
  { title: "Emergency: Battery swelling", category: "Emergency", impact: "High", icon: "⚠️", content: "A swollen battery is a safety emergency. Stop using the device immediately. Do not puncture, charge, or put in a bag. Take it to a certified repair center. Swelling indicates gas buildup from chemical degradation and can lead to fire." },
];

const CATEGORIES = ["All", "Charging", "Heat", "Usage", "Lifespan", "Myths", "Emergency"] as const;
const IMPACT_COLORS = { High: "#F87171", Medium: "#FBBF24", Low: "#4ADE80" };

export function BatteryGuide({ battery: _ }: Props) {
  const [filter, setFilter] = useState<typeof CATEGORIES[number]>("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = TIPS.filter(t => filter === "All" || t.category === filter);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Battery Guide"
        subtitle={`${TIPS.length} tips covering charging, heat, usage, lifespan, and myths`}
        icon={<BookOpen size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Filter */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${filter === cat ? "bg-tint/20 border-tint text-tint" : "border-border text-muted hover:text-fg"}`}
            >
              {cat} {cat === "All" ? `(${TIPS.length})` : `(${TIPS.filter(t => t.category === cat).length})`}
            </button>
          ))}
        </div>

        {/* Tips list */}
        <div className="card overflow-hidden">
          {filtered.map((tip, i) => {
            const isOpen = expanded === tip.title;
            return (
              <div key={i} className="border-b border-border/40 last:border-0">
                <button
                  className="w-full flex items-center gap-3 px-5 py-4 hover:bg-surface2 transition-colors text-left"
                  onClick={() => setExpanded(isOpen ? null : tip.title)}
                >
                  <span className="text-xl shrink-0">{tip.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-fg">{tip.title}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge color="#A855F7">{tip.category}</Badge>
                      <Badge color={IMPACT_COLORS[tip.impact]}>{tip.impact} Impact</Badge>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp size={16} className="text-muted shrink-0" /> : <ChevronDown size={16} className="text-muted shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 bg-surface2/40">
                    <p className="text-sm text-muted leading-relaxed">{tip.content}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

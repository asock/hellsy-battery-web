import { useState } from "react";
import { Target, CheckCircle, Circle, ChevronRight } from "lucide-react";
import { SectionCard, PageHeader, ProgressBar, Badge } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

interface CalibrationRecord {
  date: string;
  cycleCount: number;
  capacityRetention: number;
  healthScore: number;
}

const STEPS = [
  { id: 1, title: "Discharge to 5%", desc: "Use your device normally until battery reaches 5%. Do not charge.", icon: "🔴" },
  { id: 2, title: "Plug in and charge to 100%", desc: "Connect to a wall charger (not fast charge). Let it reach 100% fully.", icon: "🔌" },
  { id: 3, title: "Keep plugged in for 2 hours", desc: "Leave plugged in at 100% for 2 hours to allow full cell balancing.", icon: "⏱" },
  { id: 4, title: "Unplug and use normally", desc: "Unplug and use the device. The battery gauge is now calibrated.", icon: "✅" },
];

function loadCalibrations(): CalibrationRecord[] {
  try {
    const s = localStorage.getItem("hbm_calibrations");
    return s ? JSON.parse(s) : [];
  } catch { return []; }
}

function saveCalibrations(records: CalibrationRecord[]) {
  try { localStorage.setItem("hbm_calibrations", JSON.stringify(records)); } catch {}
}

export function Calibrate({ battery }: Props) {
  const { batteryData: d } = battery;
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [calibrations, setCalibrations] = useState<CalibrationRecord[]>(loadCalibrations);
  const [saved, setSaved] = useState(false);

  const toggleStep = (id: number) => {
    setCompletedSteps(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const allDone = completedSteps.length === STEPS.length;

  const saveCalibration = () => {
    if (!d) return;
    const record: CalibrationRecord = {
      date: new Date().toLocaleDateString(),
      cycleCount: d.cycleCount,
      capacityRetention: d.capacityRetention,
      healthScore: d.healthScore.score,
    };
    const updated = [record, ...calibrations].slice(0, 10);
    setCalibrations(updated);
    saveCalibrations(updated);
    setCompletedSteps([]);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const progress = (completedSteps.length / STEPS.length) * 100;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Battery Calibration"
        subtitle="Guided wizard to calibrate your battery gauge for accurate readings"
        icon={<Target size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {saved && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-success/10 border border-success/30 text-success text-sm font-medium">
            <CheckCircle size={16} /> Calibration record saved successfully!
          </div>
        )}

        {/* Progress */}
        <SectionCard title="📊 Calibration Progress">
          <div className="mb-3 flex justify-between text-sm">
            <span className="text-muted">Steps completed</span>
            <span className="font-bold text-tint">{completedSteps.length} / {STEPS.length}</span>
          </div>
          <ProgressBar value={progress} color={allDone ? "#4ADE80" : "#A855F7"} height={8} animated={false} />
          {allDone && (
            <div className="mt-4 p-3 rounded-xl bg-success/10 border border-success/20 text-success text-sm font-medium text-center">
              🎉 All steps complete! Tap "Save Record" to log this calibration.
            </div>
          )}
        </SectionCard>

        {/* Steps */}
        <SectionCard title="📋 Calibration Steps">
          <div className="-mx-5 -mb-5">
            {STEPS.map((step, i) => {
              const done = completedSteps.includes(step.id);
              const prev = i === 0 || completedSteps.includes(STEPS[i - 1].id);
              return (
                <button
                  key={step.id}
                  onClick={() => prev && toggleStep(step.id)}
                  disabled={!prev}
                  className={`w-full flex items-start gap-4 px-5 py-4 border-b border-border/40 last:border-0 transition-colors text-left ${prev ? "hover:bg-surface2 cursor-pointer" : "opacity-40 cursor-not-allowed"}`}
                >
                  <div className="mt-0.5 shrink-0">
                    {done
                      ? <CheckCircle size={20} className="text-success" />
                      : <Circle size={20} className="text-muted" />
                    }
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{step.icon}</span>
                      <span className={`text-sm font-semibold ${done ? "text-success line-through" : "text-fg"}`}>
                        Step {step.id}: {step.title}
                      </span>
                    </div>
                    <p className="text-xs text-muted leading-relaxed">{step.desc}</p>
                  </div>
                  {!done && prev && <ChevronRight size={16} className="text-muted shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* Current battery */}
        {d && (
          <SectionCard title="🔋 Current Battery State">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Level", value: `${d.level.toFixed(1)}%`, color: "#A855F7" },
                { label: "Health Score", value: `${d.healthScore.score}/100`, color: "#34D399" },
                { label: "Capacity Retention", value: `${Math.round(d.capacityRetention * 100)}%`, color: "#FBBF24" },
                { label: "Cycle Count", value: d.cycleCount, color: "#60A5FA" },
              ].map(item => (
                <div key={item.label} className="card2 p-3 text-center">
                  <div className="text-base font-bold" style={{ color: item.color }}>{item.value}</div>
                  <div className="text-xs text-muted">{item.label}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Save button */}
        {allDone && (
          <button
            onClick={saveCalibration}
            className="w-full py-3 rounded-xl bg-tint text-white font-bold text-sm hover:bg-tint/80 transition-colors"
          >
            Save Calibration Record
          </button>
        )}

        {/* History */}
        {calibrations.length > 0 && (
          <SectionCard title="📅 Calibration History">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-muted font-medium text-xs">Date</th>
                    <th className="text-right py-2 text-muted font-medium text-xs">Cycles</th>
                    <th className="text-right py-2 text-muted font-medium text-xs">Retention</th>
                    <th className="text-right py-2 text-muted font-medium text-xs">Health</th>
                  </tr>
                </thead>
                <tbody>
                  {calibrations.map((c, i) => (
                    <tr key={i} className="border-b border-border/40">
                      <td className="py-2.5 text-fg">{c.date}</td>
                      <td className="py-2.5 text-right font-mono text-muted">{c.cycleCount}</td>
                      <td className="py-2.5 text-right font-mono text-success">{Math.round(c.capacityRetention * 100)}%</td>
                      <td className="py-2.5 text-right">
                        <Badge color={c.healthScore >= 85 ? "#4ADE80" : c.healthScore >= 70 ? "#FBBF24" : "#F87171"}>
                          {c.healthScore}/100
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}

        {/* Tips */}
        <SectionCard title="💡 Why Calibrate?">
          <div className="space-y-2 text-xs text-muted leading-relaxed">
            <p>Battery calibration helps the operating system accurately estimate remaining capacity. Over time, the battery gauge can drift — showing 20% when the battery actually has 5% left.</p>
            <p>Calibration is not about "training" the battery chemistry — it's about resetting the fuel gauge algorithm. Do this once every 3–6 months for best accuracy.</p>
            <p>Note: Modern smartphones have sophisticated battery management systems. Calibration is less critical than it was for older devices, but still useful if you notice sudden shutdowns or inaccurate readings.</p>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

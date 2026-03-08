import { Battery, BatteryCharging, BarChart3, Zap, Thermometer, DollarSign, BookOpen, Target, Activity, Cpu, Smartphone, Shield } from "lucide-react";

interface Props {
  onEnter: () => void;
}

const FEATURES = [
  { icon: Battery, title: "Live Dashboard", desc: "Real-time battery level, health score, charge speed, and time estimates with animated circular gauge." },
  { icon: Cpu, title: "Technical Info", desc: "Voltage, current, temperature, capacity, cycle count, chemistry, and all raw battery parameters." },
  { icon: BarChart3, title: "Analytics", desc: "Daily drain rates, hourly temperature heatmap, charging efficiency trends, and lifespan projections." },
  { icon: Activity, title: "Charging Curve", desc: "Visualize the CC-CV charging phases with voltage, current, and temperature plotted against charge level." },
  { icon: Zap, title: "Power Usage", desc: "12-component power breakdown showing which hardware components consume the most energy." },
  { icon: DollarSign, title: "Cost Estimator", desc: "Electricity cost per charge, per year, CO₂ footprint, and total cost of ownership with regional presets." },
  { icon: Thermometer, title: "History & Sessions", desc: "Full charge session log with efficiency scores, peak current, temperature, and duration tracking." },
  { icon: Smartphone, title: "Device Info", desc: "Screen resolution, CPU cores, RAM, network connection type, storage usage, and user agent." },
  { icon: BookOpen, title: "Battery Guide", desc: "23 expert tips covering charging best practices, heat management, lifespan, and debunked myths." },
  { icon: Target, title: "Calibration Wizard", desc: "Guided 4-step calibration process to reset your battery gauge for accurate percentage readings." },
  { icon: Shield, title: "Health Scoring", desc: "Multi-factor health score (0–100) with grade A+–F based on capacity retention, cycles, and temperature." },
  { icon: BatteryCharging, title: "Smart Alerts", desc: "Configurable low battery, high temperature, and charge complete alerts with cooldown protection." },
];

export function Landing({ onEnter }: Props) {
  return (
    <div className="min-h-screen bg-bg flex flex-col animate-fade-in">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, #3D1A6E22 0%, transparent 70%)" }}>
        {/* Logo */}
        <div className="w-20 h-20 rounded-3xl bg-tint/15 border-2 border-tint/40 flex items-center justify-center mb-6 shadow-lg" style={{ boxShadow: "0 0 40px #A855F733" }}>
          <BatteryCharging size={40} className="text-tint" />
        </div>

        <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-tint mb-3">hellsy.net</div>
        <h1 className="text-4xl md:text-6xl font-black text-fg mb-4 leading-tight">
          Battery<br />
          <span style={{ background: "linear-gradient(135deg, #A855F7, #7C3AED)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            Monitor
          </span>
        </h1>
        <p className="text-lg text-muted max-w-xl mb-8 leading-relaxed">
          The most comprehensive battery monitoring dashboard for the web. Real-time data, deep analytics, cost estimation, and expert guidance — all in one dark purple interface.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={onEnter}
            className="px-8 py-4 rounded-2xl bg-tint text-white font-bold text-lg hover:bg-tint/80 transition-all duration-200 shadow-lg"
            style={{ boxShadow: "0 0 30px #A855F766" }}
          >
            Open Dashboard →
          </button>
          <a
            href="https://hellsy.net"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-4 rounded-2xl border border-border text-muted font-semibold hover:text-fg hover:border-tint/50 transition-all duration-200"
          >
            hellsy.net ↗
          </a>
        </div>

        {/* Battery API notice */}
        <div className="mt-8 px-4 py-3 rounded-xl bg-surface border border-border text-xs text-muted max-w-md">
          💡 Uses the <strong className="text-fg">Web Battery API</strong> when available (Android Chrome). On unsupported browsers, a realistic simulation runs for demonstration.
        </div>
      </div>

      {/* Features grid */}
      <div className="px-6 pb-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-fg text-center mb-2">Everything you need</h2>
          <p className="text-muted text-center mb-10 text-sm">12 fully-featured screens, zero dependencies on external services</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="card p-5 hover:border-tint/40 transition-colors group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-tint/10 border border-tint/20 flex items-center justify-center group-hover:bg-tint/20 transition-colors">
                      <Icon size={16} className="text-tint" />
                    </div>
                    <h3 className="font-bold text-fg text-sm">{f.title}</h3>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <button
              onClick={onEnter}
              className="px-8 py-3 rounded-2xl bg-tint/15 border border-tint/30 text-tint font-bold hover:bg-tint/25 transition-all duration-200"
            >
              Launch App →
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border px-6 py-4 text-center text-xs text-muted">
        © 2026{" "}
        <a href="https://hellsy.net" target="_blank" rel="noopener noreferrer" className="text-tint hover:underline">
          hellsy.net
        </a>
        {" "}· Hellsy Battery Monitor · All data stored locally in your browser
      </footer>
    </div>
  );
}

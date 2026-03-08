import type { ReactNode } from "react";
import { clsx } from "clsx";

// ─── BatteryGauge ────────────────────────────────────────────────────────────
interface GaugeProps {
  level: number;
  isCharging: boolean;
  size?: number;
}

function gaugeColor(level: number, isCharging: boolean) {
  if (isCharging) return "#34D399";
  if (level >= 60) return "#4ADE80";
  if (level >= 30) return "#FBBF24";
  if (level >= 15) return "#F97316";
  return "#F87171";
}

export function BatteryGauge({ level, isCharging, size = 200 }: GaugeProps) {
  const r = (size / 2) * 0.78;
  const cx = size / 2;
  const cy = size / 2;
  const strokeWidth = size * 0.06;
  const circumference = 2 * Math.PI * r;
  const arcFraction = 0.75; // 270° arc
  const dashArray = circumference * arcFraction;
  const dashOffset = dashArray * (1 - level / 100);
  const color = gaugeColor(level, isCharging);
  const rotation = 135; // start at bottom-left

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Glow filter */}
      <defs>
        <filter id="gauge-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} stopOpacity="0.6" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Track */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="#3D2F5A"
        strokeWidth={strokeWidth}
        strokeDasharray={`${dashArray} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(${rotation} ${cx} ${cy})`}
      />

      {/* Fill */}
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke="url(#gauge-grad)"
        strokeWidth={strokeWidth}
        strokeDasharray={`${dashArray - dashOffset} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(${rotation} ${cx} ${cy})`}
        filter="url(#gauge-glow)"
        style={{ transition: "stroke-dasharray 0.8s ease-out" }}
      />

      {/* Center text */}
      <text x={cx} y={cy - 6} textAnchor="middle" fill={color} fontSize={size * 0.18} fontWeight="800" fontFamily="Inter, sans-serif">
        {Math.round(level)}%
      </text>
      <text x={cx} y={cy + size * 0.1} textAnchor="middle" fill="#9D8FC0" fontSize={size * 0.07} fontFamily="Inter, sans-serif">
        {isCharging ? "CHARGING" : "BATTERY"}
      </text>
    </svg>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: ReactNode;
  color?: string;
  className?: string;
}

export function StatCard({ label, value, sub, icon, color = "#A855F7", className }: StatCardProps) {
  return (
    <div className={clsx("card p-4 flex flex-col gap-1", className)}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-muted font-medium uppercase tracking-wide">{label}</span>
        {icon && <span style={{ color }}>{icon}</span>}
      </div>
      <span className="text-2xl font-bold" style={{ color }}>{value}</span>
      {sub && <span className="text-xs text-muted">{sub}</span>}
    </div>
  );
}

// ─── SectionCard ─────────────────────────────────────────────────────────────
interface SectionCardProps {
  title: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export function SectionCard({ title, children, className, action }: SectionCardProps) {
  return (
    <div className={clsx("card overflow-hidden", className)}>
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <span className="text-xs font-bold uppercase tracking-widest text-tint">{title}</span>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

// ─── InfoRow ─────────────────────────────────────────────────────────────────
interface InfoRowProps {
  label: string;
  value: string | number;
  valueColor?: string;
  badge?: boolean;
  mono?: boolean;
}

export function InfoRow({ label, value, valueColor, badge, mono }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between py-3 px-5 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted">{label}</span>
      {badge ? (
        <span
          className="badge text-xs"
          style={{ backgroundColor: (valueColor ?? "#A855F7") + "22", color: valueColor ?? "#A855F7", border: `1px solid ${(valueColor ?? "#A855F7")}44` }}
        >
          {value}
        </span>
      ) : (
        <span className={clsx("text-sm font-bold text-right", mono && "font-mono")} style={{ color: valueColor }}>
          {value}
        </span>
      )}
    </div>
  );
}

// ─── ProgressBar ─────────────────────────────────────────────────────────────
interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  height?: number;
  animated?: boolean;
}

export function ProgressBar({ value, color = "#A855F7", height = 6, animated = true }: ProgressBarProps) {
  return (
    <div className="w-full rounded-full overflow-hidden bg-surface2" style={{ height }}>
      <div
        className={animated ? "fill-bar-animated" : ""}
        style={{
          height: "100%",
          width: animated ? undefined : `${value}%`,
          backgroundColor: color,
          borderRadius: 9999,
          transition: animated ? undefined : "width 0.8s ease-out",
          // @ts-expect-error CSS custom property
          "--fill-width": `${value}%`,
        }}
      />
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color = "#A855F7", className }: BadgeProps) {
  return (
    <span
      className={clsx("badge", className)}
      style={{
        backgroundColor: color + "22",
        color,
        border: `1px solid ${color}44`,
      }}
    >
      {children}
    </span>
  );
}

// ─── PageHeader ──────────────────────────────────────────────────────────────
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, icon, action }: PageHeaderProps) {
  return (
    <div
      className="px-6 py-5 border-b border-border flex items-start justify-between"
      style={{ background: "linear-gradient(135deg, #1A1425 0%, #0D0A14 100%)" }}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-tint/15 border border-tint/30 flex items-center justify-center text-tint">
            {icon}
          </div>
        )}
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-tint mb-0.5">hellsy.net</div>
          <h2 className="text-xl font-bold text-fg">{title}</h2>
          {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

// ─── Tooltip wrapper ─────────────────────────────────────────────────────────
export function ChartTooltip({ active, payload, label, unit = "" }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="card2 px-3 py-2 text-xs shadow-xl">
      {label && <div className="text-muted mb-1">{label}</div>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-muted">{p.name}:</span>
          <span className="font-bold text-fg">{typeof p.value === "number" ? p.value.toFixed(1) : p.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

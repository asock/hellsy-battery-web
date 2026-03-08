import { useEffect, useState } from "react";
import { Smartphone } from "lucide-react";
import { SectionCard, PageHeader, InfoRow } from "../components/ui";
import { useBattery } from "../hooks/useBattery";
import type { AppSettings } from "../App";

interface Props {
  battery: ReturnType<typeof useBattery>;
  settings: AppSettings;
  updateSettings: (p: Partial<AppSettings>) => void;
}

interface DeviceData {
  userAgent: string;
  platform: string;
  language: string;
  languages: string;
  cookieEnabled: boolean;
  onLine: boolean;
  screenWidth: number;
  screenHeight: number;
  colorDepth: number;
  pixelRatio: number;
  timezone: string;
  timezoneOffset: number;
  memory?: number;
  cores?: number;
  connection?: { type: string; downlink: number; rtt: number; effectiveType: string };
  storage?: { usage: number; quota: number };
}

function getDeviceData(): DeviceData {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    connection?: { type: string; downlink: number; rtt: number; effectiveType: string };
  };
  return {
    userAgent: nav.userAgent,
    platform: nav.platform || "Unknown",
    language: nav.language,
    languages: nav.languages?.join(", ") ?? nav.language,
    cookieEnabled: nav.cookieEnabled,
    onLine: nav.onLine,
    screenWidth: screen.width,
    screenHeight: screen.height,
    colorDepth: screen.colorDepth,
    pixelRatio: window.devicePixelRatio,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    timezoneOffset: new Date().getTimezoneOffset(),
    memory: nav.deviceMemory,
    cores: nav.hardwareConcurrency,
    connection: nav.connection,
  };
}

export function DeviceInfo({ battery }: Props) {
  const { batteryData: d, isNativeApi } = battery;
  const [device, setDevice] = useState<DeviceData>(getDeviceData);
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setDevice(getDeviceData()), 5000);
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then(est => {
        setStorage({ usage: est.usage ?? 0, quota: est.quota ?? 0 });
      });
    }
    return () => clearInterval(interval);
  }, []);

  const fmtBytes = (b: number) => {
    if (b >= 1e9) return `${(b / 1e9).toFixed(2)} GB`;
    if (b >= 1e6) return `${(b / 1e6).toFixed(1)} MB`;
    return `${(b / 1e3).toFixed(0)} KB`;
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Device Info"
        subtitle="Hardware, network, and system information"
        icon={<Smartphone size={20} />}
      />

      <div className="p-4 md:p-6 space-y-5">
        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Screen", value: `${device.screenWidth}×${device.screenHeight}`, color: "#A855F7" },
            { label: "Pixel Ratio", value: `${device.pixelRatio}x`, color: "#60A5FA" },
            { label: "CPU Cores", value: device.cores ?? "—", color: "#34D399" },
            { label: "RAM", value: device.memory ? `${device.memory} GB` : "—", color: "#FBBF24" },
          ].map(item => (
            <div key={item.label} className="card2 p-3 text-center">
              <div className="text-base font-bold" style={{ color: item.color }}>{item.value}</div>
              <div className="text-xs text-muted">{item.label}</div>
            </div>
          ))}
        </div>

        {/* System */}
        <SectionCard title="🖥 System">
          <div className="-mx-5 -mb-5">
            <InfoRow label="Platform" value={device.platform} />
            <InfoRow label="Language" value={device.language} />
            <InfoRow label="All Languages" value={device.languages} />
            <InfoRow label="Timezone" value={device.timezone} />
            <InfoRow label="UTC Offset" value={`${device.timezoneOffset > 0 ? "-" : "+"}${Math.abs(device.timezoneOffset / 60)}h`} mono />
            <InfoRow label="Cookies Enabled" value={device.cookieEnabled ? "Yes" : "No"} valueColor={device.cookieEnabled ? "#4ADE80" : "#F87171"} />
            <InfoRow label="Online" value={device.onLine ? "Yes" : "No"} valueColor={device.onLine ? "#4ADE80" : "#F87171"} />
          </div>
        </SectionCard>

        {/* Display */}
        <SectionCard title="🖥 Display">
          <div className="-mx-5 -mb-5">
            <InfoRow label="Resolution" value={`${device.screenWidth} × ${device.screenHeight} px`} mono />
            <InfoRow label="Color Depth" value={`${device.colorDepth}-bit`} mono />
            <InfoRow label="Device Pixel Ratio" value={`${device.pixelRatio}x`} mono />
            <InfoRow label="Viewport Width" value={`${window.innerWidth} px`} mono />
            <InfoRow label="Viewport Height" value={`${window.innerHeight} px`} mono />
          </div>
        </SectionCard>

        {/* Network */}
        {device.connection && (
          <SectionCard title="📶 Network">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Connection Type" value={device.connection.type ?? "—"} />
              <InfoRow label="Effective Type" value={device.connection.effectiveType ?? "—"} valueColor="#34D399" badge />
              <InfoRow label="Downlink Speed" value={`${device.connection.downlink ?? "—"} Mbps`} mono />
              <InfoRow label="Round Trip Time" value={`${device.connection.rtt ?? "—"} ms`} mono />
              <InfoRow label="Online Status" value={device.onLine ? "Online" : "Offline"} valueColor={device.onLine ? "#4ADE80" : "#F87171"} badge />
            </div>
          </SectionCard>
        )}

        {/* Storage */}
        {storage && (
          <SectionCard title="💾 Storage">
            <div className="-mx-5 -mb-5">
              <InfoRow label="Used Storage" value={fmtBytes(storage.usage)} mono />
              <InfoRow label="Available Quota" value={fmtBytes(storage.quota)} mono />
              <InfoRow label="Usage %" value={`${((storage.usage / storage.quota) * 100).toFixed(2)}%`} valueColor="#A855F7" mono />
            </div>
          </SectionCard>
        )}

        {/* Battery API */}
        <SectionCard title="🔋 Battery API">
          <div className="-mx-5 -mb-5">
            <InfoRow label="API Source" value={isNativeApi ? "Web Battery API" : "Simulated (Demo)"} valueColor={isNativeApi ? "#4ADE80" : "#FBBF24"} badge />
            <InfoRow label="Battery Level" value={d ? `${d.level.toFixed(2)}%` : "—"} mono />
            <InfoRow label="Charging State" value={d ? (d.isCharging ? "Charging" : "Discharging") : "—"} valueColor={d?.isCharging ? "#34D399" : "#9D8FC0"} />
            <InfoRow label="Voltage" value={d ? `${d.voltage} mV` : "—"} mono />
            <InfoRow label="Temperature" value={d ? `${d.temperature}°C` : "—"} mono />
          </div>
        </SectionCard>

        {/* User Agent */}
        <SectionCard title="🔍 User Agent">
          <p className="text-xs text-muted font-mono break-all leading-relaxed">{device.userAgent}</p>
        </SectionCard>
      </div>
    </div>
  );
}

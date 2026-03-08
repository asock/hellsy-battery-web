import { useState } from "react";
import { useBattery } from "./hooks/useBattery";
import { Landing } from "./pages/Landing";
import { Dashboard } from "./pages/Dashboard";
import { Technical } from "./pages/Technical";
import { History } from "./pages/History";
import { Analytics } from "./pages/Analytics";
import { ChargingCurve } from "./pages/ChargingCurve";
import { PowerUsage } from "./pages/PowerUsage";
import { CostEstimator } from "./pages/CostEstimator";
import { DeviceInfo } from "./pages/DeviceInfo";
import { BatteryGuide } from "./pages/BatteryGuide";
import { Calibrate } from "./pages/Calibrate";
import { Settings } from "./pages/Settings";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";

export type TabId =
  | "dashboard" | "technical" | "history" | "analytics"
  | "curve" | "power" | "cost" | "device" | "guide" | "calibrate" | "settings";

export interface AppSettings {
  temperatureUnit: "C" | "F";
  refreshInterval: number;
  lowBatteryThreshold: number;
  highTempThreshold: number;
  electricityRate: number;
  currency: string;
  designCapacity: number;
  batteryReplacementCost: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  temperatureUnit: "C",
  refreshInterval: 5000,
  lowBatteryThreshold: 20,
  highTempThreshold: 40,
  electricityRate: 0.13,
  currency: "USD",
  designCapacity: 4500,
  batteryReplacementCost: 80,
};

function loadSettings(): AppSettings {
  try {
    const s = localStorage.getItem("hbm_settings");
    return s ? { ...DEFAULT_SETTINGS, ...JSON.parse(s) } : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
}

function hasVisited() {
  try { return localStorage.getItem("hbm_visited") === "1"; } catch { return false; }
}

export default function App() {
  const [showLanding, setShowLanding] = useState(!hasVisited());
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const battery = useBattery(settings.refreshInterval);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      try { localStorage.setItem("hbm_settings", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const enterApp = () => {
    try { localStorage.setItem("hbm_visited", "1"); } catch {}
    setShowLanding(false);
  };

  if (showLanding) return <Landing onEnter={enterApp} />;

  const pageProps = { battery, settings, updateSettings };

  const renderPage = () => {
    switch (activeTab) {
      case "dashboard":  return <Dashboard {...pageProps} />;
      case "technical":  return <Technical {...pageProps} />;
      case "history":    return <History {...pageProps} />;
      case "analytics":  return <Analytics {...pageProps} />;
      case "curve":      return <ChargingCurve {...pageProps} />;
      case "power":      return <PowerUsage {...pageProps} />;
      case "cost":       return <CostEstimator {...pageProps} />;
      case "device":     return <DeviceInfo {...pageProps} />;
      case "guide":      return <BatteryGuide {...pageProps} />;
      case "calibrate":  return <Calibrate {...pageProps} />;
      case "settings":   return <Settings {...pageProps} />;
      default:           return <Dashboard {...pageProps} />;
    }
  };

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(t) => { setActiveTab(t); setSidebarOpen(false); }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        battery={battery.batteryData}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          activeTab={activeTab}
          battery={battery.batteryData}
          settings={settings}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

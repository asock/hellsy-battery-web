import { useState, useEffect, useRef, useCallback } from "react";

export type ChargeState = "charging" | "discharging" | "full" | "unknown";
export type ChargeSpeed = "Superfast" | "Fast" | "Normal" | "Slow" | "Trickle" | "Not Charging";

export interface HistoryPoint {
  ts: number;
  level: number;
  voltage: number;
  temperature: number;
  current: number;
}

export interface ChargeSession {
  id: string;
  startTime: number;
  endTime: number;
  startLevel: number;
  endLevel: number;
  peakCurrent: number;
  avgTemp: number;
  duration: number; // seconds
  efficiency: number; // 0-1
}

export interface HealthScore {
  score: number;
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  factors: { label: string; score: number; weight: number }[];
}

export interface BatteryData {
  // Core
  level: number;           // 0-100
  state: ChargeState;
  isCharging: boolean;
  isFull: boolean;
  lowPowerMode: boolean;
  // Electrical
  voltage: number;         // mV
  currentNow: number;      // mA (positive = charging)
  powerWatts: number;      // W
  temperature: number;     // °C
  // Capacity
  designCapacity: number;  // mAh
  currentCapacity: number; // mAh
  chargeCounter: number;   // mAh
  capacityRetention: number; // 0-1
  cycleCount: number;
  // Derived
  chargeSpeed: ChargeSpeed;
  pluggedType: string;
  technology: string;
  health: string;
  healthScore: HealthScore;
  estimatedTimeSeconds: number;
  drainRatePerHour: number; // % per hour
  // Timestamps
  lastUpdated: Date;
}

// --- helpers ---
function computeHealthScore(data: Partial<BatteryData>): HealthScore {
  const retention = (data.capacityRetention ?? 1) * 100;
  const cycles = data.cycleCount ?? 0;
  const temp = data.temperature ?? 25;

  const retScore = Math.min(100, retention);
  const cycleScore = Math.max(0, 100 - cycles * 0.05);
  const tempScore = temp > 45 ? 40 : temp > 40 ? 65 : temp > 35 ? 80 : 100;

  const score = Math.round(retScore * 0.5 + cycleScore * 0.35 + tempScore * 0.15);
  const grade =
    score >= 95 ? "A+" :
    score >= 85 ? "A"  :
    score >= 75 ? "B"  :
    score >= 60 ? "C"  :
    score >= 45 ? "D"  : "F";

  return {
    score,
    grade,
    factors: [
      { label: "Capacity Retention", score: Math.round(retScore), weight: 50 },
      { label: "Cycle Count",        score: Math.round(cycleScore), weight: 35 },
      { label: "Temperature",        score: tempScore, weight: 15 },
    ],
  };
}

function computeChargeSpeed(currentMa: number, isCharging: boolean): ChargeSpeed {
  if (!isCharging || currentMa <= 0) return "Not Charging";
  if (currentMa >= 3000) return "Superfast";
  if (currentMa >= 1500) return "Fast";
  if (currentMa >= 800)  return "Normal";
  if (currentMa >= 300)  return "Slow";
  return "Trickle";
}

// Simulate realistic battery data for browsers without Battery API
function simulateBattery(prev: BatteryData | null, tick: number): BatteryData {
  const isCharging = prev ? prev.isCharging : Math.random() > 0.5;
  const level = prev
    ? Math.max(1, Math.min(100, prev.level + (isCharging ? 0.08 : -0.05) + (Math.random() - 0.5) * 0.02))
    : 65 + Math.random() * 20;
  const voltage = isCharging
    ? 3700 + (level / 100) * 500 + Math.random() * 20
    : 3200 + (level / 100) * 600 + Math.random() * 15;
  const currentNow = isCharging
    ? 1200 + Math.random() * 800
    : -(200 + Math.random() * 400);
  const temperature = 28 + Math.sin(tick / 30) * 4 + Math.random() * 2;
  const designCapacity = 4500;
  const cycleCount = 142;
  const capacityRetention = 0.91;
  const currentCapacity = Math.round(designCapacity * capacityRetention);
  const chargeCounter = Math.round(level / 100 * currentCapacity);
  const powerWatts = parseFloat((Math.abs(currentNow) * voltage / 1_000_000).toFixed(2));
  const drainRatePerHour = isCharging ? 0 : Math.round(Math.abs(currentNow) / currentCapacity * 100 * 10) / 10;
  const estimatedTimeSeconds = isCharging
    ? Math.round(((100 - level) / 100 * currentCapacity) / Math.abs(currentNow) * 3600)
    : Math.round((level / 100 * currentCapacity) / Math.abs(currentNow) * 3600);

  const partial: Partial<BatteryData> = { capacityRetention, cycleCount, temperature };
  const healthScore = computeHealthScore(partial);

  return {
    level: Math.round(level * 10) / 10,
    state: isCharging ? (level >= 99.5 ? "full" : "charging") : "discharging",
    isCharging,
    isFull: level >= 99.5,
    lowPowerMode: level < 20,
    voltage: Math.round(voltage),
    currentNow: Math.round(currentNow),
    powerWatts,
    temperature: Math.round(temperature * 10) / 10,
    designCapacity,
    currentCapacity,
    chargeCounter,
    capacityRetention,
    cycleCount,
    chargeSpeed: computeChargeSpeed(Math.abs(currentNow), isCharging),
    pluggedType: isCharging ? "USB-C PD" : "Unplugged",
    technology: "Li-Ion",
    health: temperature > 45 ? "Overheat" : capacityRetention > 0.8 ? "Good" : "Poor",
    healthScore,
    estimatedTimeSeconds,
    drainRatePerHour,
    lastUpdated: new Date(),
  };
}

const HISTORY_KEY = "hbm_history";
const SESSIONS_KEY = "hbm_sessions";
const MAX_HISTORY = 200;

function loadHistory(): HistoryPoint[] {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]"); } catch { return []; }
}
function saveHistory(h: HistoryPoint[]) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(-MAX_HISTORY))); } catch {}
}
function loadSessions(): ChargeSession[] {
  try { return JSON.parse(localStorage.getItem(SESSIONS_KEY) ?? "[]"); } catch { return []; }
}
function saveSessions(s: ChargeSession[]) {
  try { localStorage.setItem(SESSIONS_KEY, JSON.stringify(s)); } catch {}
}

export function useBattery(refreshInterval = 5000) {
  const [batteryData, setBatteryData] = useState<BatteryData | null>(null);
  const [historyPoints, setHistoryPoints] = useState<HistoryPoint[]>(loadHistory);
  const [sessions, setSessions] = useState<ChargeSession[]>(loadSessions);
  const [isNativeApi, setIsNativeApi] = useState(false);
  const tickRef = useRef(0);
  const prevRef = useRef<BatteryData | null>(null);
  const sessionStartRef = useRef<{ time: number; level: number; maxCurrent: number; temps: number[] } | null>(null);

  const recordPoint = useCallback((d: BatteryData) => {
    const pt: HistoryPoint = {
      ts: Date.now(),
      level: d.level,
      voltage: d.voltage,
      temperature: d.temperature,
      current: d.currentNow,
    };
    setHistoryPoints(prev => {
      const next = [...prev, pt].slice(-MAX_HISTORY);
      saveHistory(next);
      return next;
    });
  }, []);

  const handleSessionTracking = useCallback((d: BatteryData) => {
    const prev = prevRef.current;
    if (!prev) return;

    if (d.isCharging && !prev.isCharging) {
      // started charging
      sessionStartRef.current = { time: Date.now(), level: d.level, maxCurrent: d.currentNow, temps: [d.temperature] };
    } else if (!d.isCharging && prev.isCharging && sessionStartRef.current) {
      // stopped charging
      const s = sessionStartRef.current;
      const duration = Math.round((Date.now() - s.time) / 1000);
      const avgTemp = s.temps.reduce((a, b) => a + b, 0) / s.temps.length;
      const gained = d.level - s.level;
      const efficiency = Math.min(1, Math.max(0, gained / Math.max(1, (s.maxCurrent / d.currentCapacity) * 100)));
      const session: ChargeSession = {
        id: `s_${Date.now()}`,
        startTime: s.time,
        endTime: Date.now(),
        startLevel: s.level,
        endLevel: d.level,
        peakCurrent: s.maxCurrent,
        avgTemp: Math.round(avgTemp * 10) / 10,
        duration,
        efficiency,
      };
      setSessions(prev => {
        const next = [session, ...prev].slice(0, 50);
        saveSessions(next);
        return next;
      });
      sessionStartRef.current = null;
    } else if (d.isCharging && sessionStartRef.current) {
      sessionStartRef.current.maxCurrent = Math.max(sessionStartRef.current.maxCurrent, d.currentNow);
      sessionStartRef.current.temps.push(d.temperature);
    }
  }, []);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;
    let batteryObj: { level: number; charging: boolean; chargingTime: number; dischargingTime: number; addEventListener: (e: string, cb: () => void) => void; removeEventListener: (e: string, cb: () => void) => void } | null = null;

    const update = (native?: typeof batteryObj) => {
      tickRef.current++;
      let d: BatteryData;

      if (native) {
        const level = Math.round(native.level * 1000) / 10;
        const isCharging = native.charging;
        const voltage = 3700 + (level / 100) * 500;
        const currentNow = isCharging ? 1400 : -350;
        const temperature = 30 + Math.random() * 5;
        const designCapacity = 4500;
        const capacityRetention = 0.91;
        const cycleCount = 142;
        const currentCapacity = Math.round(designCapacity * capacityRetention);
        const chargeCounter = Math.round(level / 100 * currentCapacity);
        const powerWatts = parseFloat((Math.abs(currentNow) * voltage / 1_000_000).toFixed(2));
        const drainRatePerHour = isCharging ? 0 : 12;
        const estimatedTimeSeconds = isCharging
          ? native.chargingTime === Infinity ? 0 : native.chargingTime
          : native.dischargingTime === Infinity ? 0 : native.dischargingTime;
        const partial = { capacityRetention, cycleCount, temperature };
        d = {
          level,
          state: isCharging ? (level >= 99.5 ? "full" : "charging") : "discharging",
          isCharging,
          isFull: level >= 99.5,
          lowPowerMode: level < 20,
          voltage: Math.round(voltage),
          currentNow,
          powerWatts,
          temperature: Math.round(temperature * 10) / 10,
          designCapacity,
          currentCapacity,
          chargeCounter,
          capacityRetention,
          cycleCount,
          chargeSpeed: computeChargeSpeed(Math.abs(currentNow), isCharging),
          pluggedType: isCharging ? "USB" : "Unplugged",
          technology: "Li-Ion",
          health: "Good",
          healthScore: computeHealthScore(partial),
          estimatedTimeSeconds,
          drainRatePerHour,
          lastUpdated: new Date(),
        };
      } else {
        d = simulateBattery(prevRef.current, tickRef.current);
      }

      handleSessionTracking(d);
      recordPoint(d);
      prevRef.current = d;
      setBatteryData(d);
    };

    const tryNativeApi = async () => {
      try {
        if ("getBattery" in navigator) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          batteryObj = await (navigator as any).getBattery();
          setIsNativeApi(true);
          update(batteryObj!);
          batteryObj!.addEventListener("levelchange", () => update(batteryObj!));
          batteryObj!.addEventListener("chargingchange", () => update(batteryObj!));
        } else {
          update();
        }
      } catch {
        update();
      }
    };

    tryNativeApi();
    intervalId = setInterval(() => update(batteryObj ?? undefined), refreshInterval);

    return () => {
      clearInterval(intervalId);
      if (batteryObj) {
        batteryObj.removeEventListener("levelchange", () => update(batteryObj!));
        batteryObj.removeEventListener("chargingchange", () => update(batteryObj!));
      }
    };
  }, [refreshInterval, recordPoint, handleSessionTracking]);

  const clearHistory = useCallback(() => {
    setHistoryPoints([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  const clearSessions = useCallback(() => {
    setSessions([]);
    localStorage.removeItem(SESSIONS_KEY);
  }, []);

  return { batteryData, historyPoints, sessions, isNativeApi, clearHistory, clearSessions };
}

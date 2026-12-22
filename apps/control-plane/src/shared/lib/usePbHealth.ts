import { useEffect, useRef, useState } from "react";

export type PbStatus = "checking" | "ok" | "error";

export interface PbHealth {
  status: PbStatus;
  latencyMs: number | null;
  error: string | null;
  lastChecked: Date | null;
  check: () => void;
}

const PB_URL = import.meta.env.VITE_PB_URL ?? "http://localhost:8090";
const POLL_INTERVAL = 15_000;

export function usePbHealth(): PbHealth {
  const [status, setStatus] = useState<PbStatus>("checking");
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function check() {
    setStatus("checking");
    const t0 = performance.now();
    try {
      const res = await fetch(`${PB_URL}/api/health`, {
        signal: AbortSignal.timeout(5000),
      });
      const lat = Math.round(performance.now() - t0);
      if (res.ok) {
        setStatus("ok");
        setLatencyMs(lat);
        setError(null);
      } else {
        setStatus("error");
        setLatencyMs(lat);
        setError(`HTTP ${res.status} ${res.statusText}`);
      }
    } catch (e) {
      setStatus("error");
      setLatencyMs(null);
      setError(e instanceof Error ? e.message : String(e));
    }
    setLastChecked(new Date());
  }

  useEffect(() => {
    check();
    timerRef.current = setInterval(check, POLL_INTERVAL);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return { status, latencyMs, error, lastChecked, check };
}

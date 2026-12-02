import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '../../audio/soundEngine';
import { EnergyStarLogo } from './EnergyStarLogo';

interface BiosBootScreenProps {
  onBoot: (withSound: boolean) => void;
}

interface NetworkInformationLike {
  downlink?: number;
  downlinkMax?: number;
  rtt?: number;
  type?: string;
  effectiveType?: string;
}

interface NavigatorWithTelemetry extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

interface StorageTelemetry {
  quotaText: string;
  usageText: string;
}

const TOTAL_REVEAL_LINES = 14;
const REVEAL_STEP_MS = 95; // 14 * 95ms ≈ 1.33s total

function formatDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
}

function getInitialTelemetry() {
  const nav = navigator as NavigatorWithTelemetry;
  const conn = nav.connection ?? nav.mozConnection ?? nav.webkitConnection;

  const platform = nav.platform || 'WebPlatform';
  const userAgent = nav.userAgent || 'Unknown Agent';
  const vendor = nav.vendor || 'Web Engine';
  const cores = nav.hardwareConcurrency || 8;
  const ramGiB = nav.deviceMemory || 8;
  const bandwidthEst =
    typeof conn?.downlink === 'number' ? `${conn.downlink}Mbps` : '10Mbps';
  const bandwidthMax =
    typeof conn?.downlinkMax === 'number' && Number.isFinite(conn.downlinkMax)
      ? `${conn.downlinkMax}Mbps`
      : 'Unknown';
  const ping = typeof conn?.rtt === 'number' ? `${conn.rtt}ms` : '50ms';
  const connectionType = conn?.type || 'Unknown';
  const effectiveType = conn?.effectiveType || '4g';
  const timezone =
    Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';

  return {
    platform,
    userAgent,
    vendor,
    cores,
    ramGiB,
    bandwidthEst,
    bandwidthMax,
    ping,
    connectionType,
    effectiveType,
    timezone,
  };
}

const AwardPixelIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 28"
    className="w-6 h-7 sm:w-7 sm:h-8 shrink-0 mt-0.5"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Head */}
    <rect x="7" y="2" width="6" height="6" fill="#2962ff" />
    {/* Flowing Award-style ribbon / cape */}
    <polygon points="9,9 15,9 19,25 13,20 9,26 5,20 2,24" fill="#2962ff" />
  </svg>
);

export const BiosBootScreen: React.FC<BiosBootScreenProps> = ({ onBoot }) => {
  const telemetry = useMemo(() => getInitialTelemetry(), []);
  const targetRamKB = telemetry.ramGiB * 1024 * 1024;

  const [revealedLines, setRevealedLines] = useState<number>(1);
  const [ramCounterKB, setRamCounterKB] = useState<number>(0);
  const [ramTestDone, setRamTestDone] = useState<boolean>(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [storage, setStorage] = useState<StorageTelemetry>({
    quotaText: 'Probing...',
    usageText: 'Probing...',
  });

  const bootedRef = useRef(false);

  const triggerBoot = useCallback(
    (withSound: boolean) => {
      if (bootedRef.current) return;
      bootedRef.current = true;

      if (withSound) {
        soundEngine.setMuted(false);
        soundEngine.play('biosBeep');
      } else {
        soundEngine.setMuted(true);
      }

      onBoot(withSound);
    },
    [onBoot]
  );

  const skipReveal = useCallback(() => {
    setRevealedLines(TOTAL_REVEAL_LINES);
    setRamCounterKB(targetRamKB);
    setRamTestDone(true);
  }, [targetRamKB]);

  // Query navigator.storage.estimate()
  useEffect(() => {
    let active = true;

    async function probeStorage() {
      if (!navigator.storage || typeof navigator.storage.estimate !== 'function') {
        if (active) {
          setStorage({ quotaText: 'Unknown', usageText: 'Unknown' });
        }
        return;
      }

      try {
        const estimate = await navigator.storage.estimate();
        if (!active) return;

        const quota = estimate.quota ?? 0;
        const usage = estimate.usage ?? 0;
        const pct = quota > 0 ? ((usage / quota) * 100).toFixed(4) : '0.0000';

        setStorage({
          quotaText: quota > 0 ? `${quota}B` : 'Unknown',
          usageText: `${usage}B (${pct}%)`,
        });
      } catch {
        if (active) {
          setStorage({ quotaText: 'Unknown', usageText: 'Unknown' });
        }
      }
    }

    void probeStorage();
    return () => {
      active = false;
    };
  }, []);

  // Sequential line-by-line reveal (~1.4s total)
  useEffect(() => {
    if (revealedLines >= TOTAL_REVEAL_LINES) return;

    const timer = window.setTimeout(() => {
      setRevealedLines((prev) => Math.min(TOTAL_REVEAL_LINES, prev + 1));
    }, REVEAL_STEP_MS);

    return () => window.clearTimeout(timer);
  }, [revealedLines]);

  // Animated RAM KB memory test counter once line 5 (RAM) is revealed
  useEffect(() => {
    if (revealedLines < 5 || ramTestDone) return;

    const durationMs = 520;
    let start: number | null = null;
    let rafId = 0;

    const tick = (timestamp: number) => {
      if (start === null) {
        start = timestamp;
      }
      const elapsed = Math.max(0, timestamp - start);
      const progress = Math.max(0, Math.min(1, elapsed / durationMs));
      const currentKB = Math.max(0, Math.floor(progress * targetRamKB));
      setRamCounterKB(currentKB);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setRamCounterKB(targetRamKB);
        setRamTestDone(true);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [revealedLines, ramTestDone, targetRamKB]);

  // Live ticking DateTime
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Keyboard shortcuts: Enter -> boot with sound, M -> boot muted, any other key -> skip reveal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        triggerBoot(true);
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        triggerBoot(false);
        return;
      }

      if (revealedLines < TOTAL_REVEAL_LINES || !ramTestDone) {
        skipReveal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [revealedLines, ramTestDone, skipReveal, triggerBoot]);

  const showLine = (index: number) => revealedLines >= index;
  const labelClass = 'w-[144px] sm:w-[224px] shrink-0';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000] text-[#cccccc] overflow-y-auto overflow-x-hidden select-none flex flex-col justify-between p-3 sm:p-5 md:p-6"
      style={{
        fontFamily: "'IBM Plex Mono', 'VT323', monospace",
      }}
      onClick={() => {
        if (revealedLines < TOTAL_REVEAL_LINES || !ramTestDone) {
          skipReveal();
        }
      }}
    >
      {/* Subtle static CRT scanline overlay (no rapid flashing per WCAG 2.3.1) */}
      <div
        className="pointer-events-none fixed inset-0 z-10 opacity-[0.07]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 3px)',
        }}
        aria-hidden="true"
      />

      {/* Main Content */}
      <div className="relative z-20 max-w-6xl w-full mx-auto flex-1 flex flex-col">
        {/* Top Header: Award Badge + Title on Left, Energy Star Logo on Right */}
        <header className="flex items-start justify-between gap-2 sm:gap-4 mb-3 sm:mb-5">
          <div className="flex items-start gap-2 sm:gap-3 min-w-0 flex-1">
            <AwardPixelIcon />
            <div className="min-w-0 text-[11px] sm:text-sm md:text-[15px] leading-snug tracking-wide break-words">
              <div className="underline text-[#cccccc]">
                https://otnieljimenez.dev // OTNIEL-BIOS v4.0
              </div>
              <div className="text-[#cccccc] mt-0.5">
                Portfolio OS Release (C) 2024-2026 Otniel Jimenez
              </div>
            </div>
          </div>

          <EnergyStarLogo className="shrink-0" />
        </header>

        {/* Telemetry Blocks */}
        <main className="space-y-2.5 sm:space-y-3.5 text-xs sm:text-sm md:text-[14px] leading-snug">
          {/* Block 1: Platform, Agent, Vendor */}
          <div className="space-y-0.5">
            {showLine(1) && (
              <div className="flex">
                <span className={labelClass}>Platform</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] break-all min-w-0">
                  {telemetry.platform}
                </span>
              </div>
            )}
            {showLine(2) && (
              <div className="flex items-start">
                <span className={labelClass}>Agent</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] break-words min-w-0 max-w-2xl">
                  {telemetry.userAgent}
                </span>
              </div>
            )}
            {showLine(3) && (
              <div className="flex">
                <span className={labelClass}>Vendor</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">{telemetry.vendor}</span>
              </div>
            )}
          </div>

          {/* Block 2: Cores, RAM, Storage */}
          <div className="space-y-0.5">
            {showLine(4) && (
              <div className="flex">
                <span className={labelClass}>Cores</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">{telemetry.cores}</span>
              </div>
            )}
            {showLine(5) && (
              <div className="flex">
                <span className={labelClass}>RAM</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  At Least {telemetry.ramGiB} GiB ({ramCounterKB}K{' '}
                  {ramTestDone ? 'OK' : '...'})
                </span>
              </div>
            )}
            {showLine(6) && (
              <div className="flex">
                <span className={labelClass}>Storage Quota</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0 break-all">
                  {storage.quotaText}
                </span>
              </div>
            )}
            {showLine(7) && (
              <div className="flex">
                <span className={labelClass}>Storage Usage</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0 break-all">
                  {storage.usageText}
                </span>
              </div>
            )}
          </div>

          {/* Block 3: Network */}
          <div className="space-y-0.5">
            {showLine(8) && (
              <div className="flex">
                <span className={labelClass}>Bandwidth Est.</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  {telemetry.bandwidthEst}
                </span>
              </div>
            )}
            {showLine(9) && (
              <div className="flex">
                <span className={labelClass}>Bandwidth Max</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  {telemetry.bandwidthMax}
                </span>
              </div>
            )}
            {showLine(10) && (
              <div className="flex">
                <span className={labelClass}>Ping</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">{telemetry.ping}</span>
              </div>
            )}
            {showLine(11) && (
              <div className="flex">
                <span className={labelClass}>Connection Type</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  {telemetry.connectionType}
                </span>
              </div>
            )}
            {showLine(12) && (
              <div className="flex">
                <span className={labelClass}>Effective Type</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  {telemetry.effectiveType}
                </span>
              </div>
            )}
          </div>

          {/* Block 4: DateTime & Timezone */}
          <div className="space-y-0.5">
            {showLine(13) && (
              <div className="flex">
                <span className={labelClass}>Current DateTime</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  {formatDateTime(now)}
                </span>
              </div>
            )}
            {showLine(14) && (
              <div className="flex">
                <span className={labelClass}>Timezone</span>
                <span className="mr-2">:</span>
                <span className="text-[#e6e6e6] min-w-0">
                  {telemetry.timezone}
                </span>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Bottom Interactive Prompt */}
      <footer className="relative z-20 max-w-6xl w-full mx-auto pt-4 pb-1 text-xs sm:text-sm md:text-[14px] leading-snug">
        <div className="flex flex-col items-start gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerBoot(true);
            }}
            className="text-left text-[#cccccc] hover:text-[#ffffff] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ffffff] cursor-pointer transition-colors"
          >
            Press{' '}
            <span className="text-[#ffffff] font-bold">ENTER</span> to startup
            OTNIEL-OS.
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerBoot(false);
            }}
            className="text-left text-[#cccccc] hover:text-[#ffffff] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ffffff] cursor-pointer transition-colors"
          >
            Press <span className="text-[#ffffff] font-bold">M</span> to do it
            without sound.
          </button>
        </div>
      </footer>
    </div>
  );
};

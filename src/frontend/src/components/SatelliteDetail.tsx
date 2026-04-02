import { ArrowUp, Gauge, Satellite, X } from "lucide-react";
import type { SatelliteRecord } from "../hooks/useSatellites";
import { computeAltitude, computeVelocity } from "../utils/orbital";

interface SatelliteDetailProps {
  satellite: SatelliteRecord | null;
  onClose: () => void;
}

export function SatelliteDetail({ satellite, onClose }: SatelliteDetailProps) {
  if (!satellite) return null;

  const now = new Date();
  const altitude = computeAltitude(satellite.tleLine1, satellite.tleLine2, now);
  const velocity = computeVelocity(satellite.tleLine1, satellite.tleLine2, now);

  // Parse NORAD ID from TLE line 1 (chars 3-7)
  const noradId = satellite.tleLine1.substring(2, 7).trim();

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 glass-panel rounded-lg p-4 min-w-[280px] max-w-[360px] shadow-neon-cyan">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Satellite className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-white">{satellite.name}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          data-ocid="satellite.detail.close_button"
          className="text-slate-500 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white/5 rounded p-2">
          <div className="flex items-center gap-1 mb-1">
            <ArrowUp className="w-2.5 h-2.5 text-cyan-400" />
            <span className="text-[9px] uppercase tracking-wider text-slate-500">
              Altitude
            </span>
          </div>
          <p className="text-sm font-bold text-white font-mono">
            {altitude > 0 ? `${Math.round(altitude)} km` : "---"}
          </p>
        </div>
        <div className="bg-white/5 rounded p-2">
          <div className="flex items-center gap-1 mb-1">
            <Gauge className="w-2.5 h-2.5 text-cyan-400" />
            <span className="text-[9px] uppercase tracking-wider text-slate-500">
              Velocity
            </span>
          </div>
          <p className="text-sm font-bold text-white font-mono">
            {velocity > 0 ? `${velocity.toFixed(2)} km/s` : "---"}
          </p>
        </div>
      </div>

      <div className="mt-2 bg-white/5 rounded p-2">
        <span className="text-[9px] uppercase tracking-wider text-slate-500">
          NORAD ID
        </span>
        <p className="text-xs font-mono text-cyan-300 mt-0.5">{noradId}</p>
      </div>
    </div>
  );
}

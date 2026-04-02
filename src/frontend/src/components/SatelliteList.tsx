import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, AlertTriangle, Satellite } from "lucide-react";
import type { SatelliteRecord } from "../hooks/useSatellites";
import type { CollisionRisk } from "../utils/collision";
import { computeAltitude } from "../utils/orbital";

interface SatelliteListProps {
  satellites: SatelliteRecord[];
  collisionRisks: CollisionRisk[];
  selectedSatId: string | null;
  onSelectSatellite: (sat: SatelliteRecord) => void;
  loading: boolean;
}

function getRiskLevel(
  satId: string,
  risks: CollisionRisk[],
): "HIGH" | "MEDIUM" | "LOW" {
  const high = risks.some(
    (r) =>
      r.riskLevel === "HIGH" && (r.satA.id === satId || r.satB.id === satId),
  );
  if (high) return "HIGH";
  const medium = risks.some(
    (r) =>
      r.riskLevel === "MEDIUM" && (r.satA.id === satId || r.satB.id === satId),
  );
  if (medium) return "MEDIUM";
  return "LOW";
}

function RiskBadge({ level }: { level: "HIGH" | "MEDIUM" | "LOW" }) {
  if (level === "HIGH")
    return (
      <Badge className="text-[9px] font-bold px-1.5 py-0 bg-red-500/20 text-red-400 border border-red-500/40 uppercase tracking-wider">
        HIGH
      </Badge>
    );
  if (level === "MEDIUM")
    return (
      <Badge className="text-[9px] font-bold px-1.5 py-0 bg-amber-500/20 text-amber-400 border border-amber-500/40 uppercase tracking-wider">
        MED
      </Badge>
    );
  return (
    <Badge className="text-[9px] font-bold px-1.5 py-0 bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 uppercase tracking-wider">
      SAFE
    </Badge>
  );
}

export function SatelliteList({
  satellites,
  collisionRisks,
  selectedSatId,
  onSelectSatellite,
  loading,
}: SatelliteListProps) {
  const highRiskCount = satellites.filter(
    (s) => getRiskLevel(s.id, collisionRisks) === "HIGH",
  ).length;

  const now = new Date();

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="px-3 pt-3 pb-2 border-b border-cyan-500/15">
        <div className="flex items-center gap-2 mb-1">
          <Satellite className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-cyan-400">
            Tracked Satellites
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-400">
            <span className="text-white font-semibold">
              {satellites.length}
            </span>{" "}
            Active
          </span>
          {highRiskCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-red-400">
              <AlertTriangle className="w-3 h-3" />
              {highRiskCount} HIGH RISK
            </span>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="p-2 space-y-1" data-ocid="satellite.list">
          {loading ? (
            <div
              className="flex flex-col gap-1.5 p-2"
              data-ocid="satellite.loading_state"
            >
              {["a", "b", "c", "d", "e", "f"].map((k) => (
                <div
                  key={k}
                  className="h-14 rounded bg-white/5 animate-pulse"
                />
              ))}
            </div>
          ) : satellites.length === 0 ? (
            <div
              className="p-4 text-center text-slate-500 text-xs"
              data-ocid="satellite.empty_state"
            >
              No satellites tracked
            </div>
          ) : (
            satellites.map((sat, idx) => {
              const risk = getRiskLevel(sat.id, collisionRisks);
              const altitude = computeAltitude(sat.tleLine1, sat.tleLine2, now);
              const isSelected = selectedSatId === sat.id;
              return (
                <button
                  type="button"
                  key={sat.id}
                  data-ocid={`satellite.item.${idx + 1}`}
                  onClick={() => onSelectSatellite(sat)}
                  className={`w-full text-left rounded px-2.5 py-2 transition-all cursor-pointer group ${
                    isSelected
                      ? "bg-cyan-500/15 border border-cyan-500/40"
                      : "bg-white/3 border border-transparent hover:bg-white/6 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 pulse-dot ${
                            risk === "HIGH"
                              ? "bg-red-400"
                              : risk === "MEDIUM"
                                ? "bg-amber-400"
                                : "bg-cyan-400"
                          }`}
                        />
                        <span className="text-[11px] font-semibold text-white truncate">
                          {sat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 pl-3">
                        <span className="text-[10px] text-slate-500 font-mono">
                          {altitude > 0 ? `${Math.round(altitude)} km` : "---"}
                        </span>
                        <Activity className="w-2.5 h-2.5 text-slate-600" />
                      </div>
                    </div>
                    <RiskBadge level={risk} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

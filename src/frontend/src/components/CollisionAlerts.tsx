import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Clock, Radar } from "lucide-react";
import type { CollisionRisk } from "../utils/collision";

interface CollisionAlertsProps {
  risks: CollisionRisk[];
  onSelectSatellite?: (satId: string) => void;
}

function formatTCA(tcaDate: Date): string {
  const diff = tcaDate.getTime() - Date.now();
  if (diff < 0) return "PAST";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

function formatDistance(km: number): string {
  if (km < 1) return `${(km * 1000).toFixed(0)} m`;
  return `${km.toFixed(1)} km`;
}

export function CollisionAlerts({ risks }: CollisionAlertsProps) {
  const highCount = risks.filter((r) => r.riskLevel === "HIGH").length;
  const mediumCount = risks.filter((r) => r.riskLevel === "MEDIUM").length;

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="px-3 pt-3 pb-2 border-b border-cyan-500/15">
        <div className="flex items-center gap-2 mb-1">
          <Radar className="w-3.5 h-3.5 text-red-400" />
          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-400">
            Collision Alerts
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          {highCount > 0 && (
            <span className="text-red-400">
              <span className="font-bold">{highCount}</span> CRITICAL
            </span>
          )}
          {mediumCount > 0 && (
            <span className="text-amber-400">
              <span className="font-bold">{mediumCount}</span> WARNING
            </span>
          )}
          {risks.length === 0 && (
            <span className="text-slate-500">No active threats</span>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="p-2 space-y-2" data-ocid="alerts.list">
          {risks.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-8 text-center"
              data-ocid="alerts.empty_state"
            >
              <div className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-3">
                <span className="text-green-400 text-lg">✓</span>
              </div>
              <p className="text-xs text-green-400 font-semibold">All Clear</p>
              <p className="text-[10px] text-slate-600 mt-1">
                No active collision threats
              </p>
            </div>
          ) : (
            risks.map((risk, idx) => (
              <div
                key={`${risk.satA.id}-${risk.satB.id}`}
                data-ocid={`alerts.item.${idx + 1}`}
                className={`rounded p-2.5 border ${
                  risk.riskLevel === "HIGH"
                    ? "bg-red-500/8 border-red-500/40"
                    : "bg-amber-500/8 border-amber-500/30"
                }`}
              >
                <div className="flex items-start justify-between gap-1 mb-1.5">
                  <div className="flex items-center gap-1">
                    <AlertTriangle
                      className={`w-3 h-3 flex-shrink-0 ${
                        risk.riskLevel === "HIGH"
                          ? "text-red-400"
                          : "text-amber-400"
                      }`}
                    />
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider ${
                        risk.riskLevel === "HIGH"
                          ? "text-red-400"
                          : "text-amber-400"
                      }`}
                    >
                      {risk.riskLevel}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      risk.riskLevel === "HIGH"
                        ? "text-red-300"
                        : "text-amber-300"
                    }`}
                  >
                    {formatDistance(risk.minDistance)}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <p className="text-[10px] text-white font-semibold truncate">
                    {risk.satA.name}
                  </p>
                  <p className="text-[9px] text-slate-500">↔</p>
                  <p className="text-[10px] text-white font-semibold truncate">
                    {risk.satB.name}
                  </p>
                </div>

                <div className="flex items-center gap-1 mt-1.5">
                  <Clock className="w-2.5 h-2.5 text-slate-500" />
                  <span className="text-[9px] text-slate-400">
                    TCA: {formatTCA(risk.tcaDate)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

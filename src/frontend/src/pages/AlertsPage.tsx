import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import type { CollisionRisk } from "../utils/collision";

interface AlertsPageProps {
  risks: CollisionRisk[];
}

function formatTCA(tcaDate: Date): string {
  const diff = tcaDate.getTime() - Date.now();
  if (diff < 0) return "PAST";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `T-${hours}h ${minutes}m`;
}

function formatDistance(km: number): string {
  if (km < 1) return `${(km * 1000).toFixed(0)} m`;
  return `${km.toFixed(2)} km`;
}

function RiskCard({ risk, idx }: { risk: CollisionRisk; idx: number }) {
  const isCritical = risk.riskLevel === "HIGH";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      data-ocid={`alerts.item.${idx + 1}`}
      className={`rounded-xl border p-5 ${
        isCritical
          ? "bg-red-500/6 border-red-500/35"
          : "bg-amber-500/6 border-amber-500/25"
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center ${
              isCritical
                ? "bg-red-500/15 border border-red-500/30"
                : "bg-amber-500/15 border border-amber-500/30"
            }`}
          >
            <AlertTriangle
              className={`w-4.5 h-4.5 ${isCritical ? "text-red-400" : "text-amber-400"}`}
            />
          </div>
          <div>
            <p
              className={`text-xs font-bold uppercase tracking-widest ${isCritical ? "text-red-400" : "text-amber-400"}`}
            >
              {isCritical ? "Critical Risk" : "Warning"}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Closest approach within 24h
            </p>
          </div>
        </div>
        <div className="text-right">
          <p
            className={`text-xl font-bold font-mono ${isCritical ? "text-red-300" : "text-amber-300"}`}
          >
            {formatDistance(risk.minDistance)}
          </p>
          <p className="text-[9px] text-slate-500 uppercase tracking-wider">
            min distance
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white/5 rounded-lg p-3">
          <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">
            Object A
          </p>
          <p className="text-xs font-bold text-white truncate">
            {risk.satA.name}
          </p>
          <p className="text-[9px] font-mono text-slate-500 mt-0.5">
            {risk.satA.tleLine1.substring(2, 7).trim()}
          </p>
        </div>
        <div className="bg-white/5 rounded-lg p-3">
          <p className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">
            Object B
          </p>
          <p className="text-xs font-bold text-white truncate">
            {risk.satB.name}
          </p>
          <p className="text-[9px] font-mono text-slate-500 mt-0.5">
            {risk.satB.tleLine1.substring(2, 7).trim()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[10px] text-slate-400">
        <Clock className="w-3 h-3" />
        <span>
          Time of closest approach:{" "}
          <span className="text-white font-mono font-semibold">
            {formatTCA(risk.tcaDate)}
          </span>
        </span>
      </div>
    </motion.div>
  );
}

export function AlertsPage({ risks }: AlertsPageProps) {
  const criticalRisks = risks.filter((r) => r.riskLevel === "HIGH");
  const warningRisks = risks.filter((r) => r.riskLevel === "MEDIUM");

  return (
    <div className="flex flex-col h-full" style={{ background: "#05070C" }}>
      {/* Page header */}
      <div
        className="px-6 py-4 border-b flex items-center justify-between"
        style={{ borderColor: "rgba(34,211,238,0.1)" }}
      >
        <div className="flex items-center gap-3">
          <Radar className="w-5 h-5 text-red-400" />
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              Collision Alerts
            </h1>
            <p className="text-[11px] text-slate-500">
              24-hour trajectory analysis
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {criticalRisks.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
              <span className="text-xs font-bold text-red-400">
                {criticalRisks.length} CRITICAL
              </span>
            </div>
          )}
          {warningRisks.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-bold text-amber-400">
                {warningRisks.length} WARNING
              </span>
            </div>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="p-6">
          {risks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-24 text-center"
              data-ocid="alerts.empty_state"
            >
              <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-5">
                <ShieldCheck className="w-9 h-9 text-green-400" />
              </div>
              <h2 className="text-xl font-bold text-green-400 mb-2">
                All Clear
              </h2>
              <p className="text-slate-500 text-sm max-w-sm">
                No collision risks detected in the next 24 hours. All tracked
                satellites are on safe trajectories.
              </p>
              <div className="mt-6 flex items-center gap-2 text-[11px] text-green-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Monitoring {0} satellite pairs</span>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-8" data-ocid="alerts.list">
              {criticalRisks.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-px flex-1 bg-red-500/20" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-red-400 px-2">
                      Critical — High Risk
                    </span>
                    <div className="h-px flex-1 bg-red-500/20" />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {criticalRisks.map((risk, idx) => (
                      <RiskCard
                        key={`${risk.satA.id}-${risk.satB.id}`}
                        risk={risk}
                        idx={idx}
                      />
                    ))}
                  </div>
                </section>
              )}

              {warningRisks.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-px flex-1 bg-amber-500/20" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400 px-2">
                      Warning — Elevated Risk
                    </span>
                    <div className="h-px flex-1 bg-amber-500/20" />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {warningRisks.map((risk, idx) => (
                      <RiskCard
                        key={`${risk.satA.id}-${risk.satB.id}`}
                        risk={risk}
                        idx={criticalRisks.length + idx}
                      />
                    ))}
                  </div>
                </section>
              )}

              <section>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-px flex-1 bg-green-500/20" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-green-600 px-2">
                    Summary
                  </span>
                  <div className="h-px flex-1 bg-green-500/20" />
                </div>
                <div className="rounded-xl border border-green-500/15 bg-green-500/5 p-4 flex items-center gap-4">
                  <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-green-400">
                      {risks.length} conjunction{risks.length !== 1 ? "s" : ""}{" "}
                      detected
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {criticalRisks.length} critical · {warningRisks.length}{" "}
                      warning · All other satellites nominal
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

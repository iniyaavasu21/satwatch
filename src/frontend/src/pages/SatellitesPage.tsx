import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Activity,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Gauge,
  Satellite,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { SatelliteRecord } from "../hooks/useSatellites";
import type { CollisionRisk } from "../utils/collision";
import { computeAltitude, computeVelocity } from "../utils/orbital";

interface SatellitesPageProps {
  satellites: SatelliteRecord[];
  collisionRisks: CollisionRisk[];
  loading: boolean;
}

function getRiskLevel(
  satId: string,
  risks: CollisionRisk[],
): "HIGH" | "MEDIUM" | "LOW" {
  if (
    risks.some(
      (r) =>
        r.riskLevel === "HIGH" && (r.satA.id === satId || r.satB.id === satId),
    )
  )
    return "HIGH";
  if (
    risks.some(
      (r) =>
        r.riskLevel === "MEDIUM" &&
        (r.satA.id === satId || r.satB.id === satId),
    )
  )
    return "MEDIUM";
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

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

export function SatellitesPage({
  satellites,
  collisionRisks,
  loading,
}: SatellitesPageProps) {
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const now = new Date();

  const filtered = satellites.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col h-full" style={{ background: "#05070C" }}>
      {/* Page header */}
      <div
        className="px-6 py-4 border-b flex items-center justify-between gap-4"
        style={{ borderColor: "rgba(34,211,238,0.1)" }}
      >
        <div className="flex items-center gap-3">
          <Satellite className="w-5 h-5 text-cyan-400" />
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              Satellites
            </h1>
            <p className="text-[11px] text-slate-500">
              {satellites.length} tracked objects
            </p>
          </div>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <Input
            data-ocid="satellites.search_input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search satellites…"
            className="pl-8 h-8 text-xs bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:border-cyan-500/40"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 scrollbar-thin">
        <div className="p-4" data-ocid="satellites.list">
          {loading ? (
            <div
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
              data-ocid="satellites.loading_state"
            >
              {SKELETON_KEYS.map((k) => (
                <Skeleton key={k} className="h-20 bg-white/5" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-20 text-center"
              data-ocid="satellites.empty_state"
            >
              <Satellite className="w-10 h-10 text-slate-700 mb-3" />
              <p className="text-slate-400 font-semibold">
                No satellites found
              </p>
              <p className="text-[11px] text-slate-600 mt-1">
                Try a different search term
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filtered.map((sat, idx) => {
                const risk = getRiskLevel(sat.id, collisionRisks);
                const altitude = computeAltitude(
                  sat.tleLine1,
                  sat.tleLine2,
                  now,
                );
                const noradId = sat.tleLine1.substring(2, 7).trim();
                const isExpanded = expandedId === sat.id;

                return (
                  <motion.div
                    key={sat.id}
                    data-ocid={`satellites.item.${idx + 1}`}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.02, 0.3) }}
                    className={`rounded-lg border transition-all cursor-pointer ${
                      isExpanded
                        ? "border-cyan-500/40 bg-cyan-500/5"
                        : "border-white/8 bg-white/3 hover:bg-white/5 hover:border-white/15"
                    }`}
                    onClick={() => setExpandedId(isExpanded ? null : sat.id)}
                  >
                    <div className="p-3">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {sat.name}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                            NORAD {noradId}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <RiskBadge level={risk} />
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3 text-slate-500" />
                          ) : (
                            <ChevronDown className="w-3 h-3 text-slate-500" />
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <ArrowUp className="w-2.5 h-2.5 text-cyan-500" />
                          {altitude > 0 ? `${Math.round(altitude)} km` : "---"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Activity className="w-2.5 h-2.5 text-slate-600" />
                          Active
                        </span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExpandedDetail sat={sat} now={now} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function ExpandedDetail({ sat, now }: { sat: SatelliteRecord; now: Date }) {
  const velocity = computeVelocity(sat.tleLine1, sat.tleLine2, now);
  const altitude = computeAltitude(sat.tleLine1, sat.tleLine2, now);
  const noradId = sat.tleLine1.substring(2, 7).trim();

  return (
    <div
      className="px-3 pb-3 border-t border-white/8 pt-3"
      style={{ borderColor: "rgba(34,211,238,0.08)" }}
    >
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
          TLE Line 1
        </span>
        <p className="text-[9px] font-mono text-slate-400 mt-0.5 break-all">
          {sat.tleLine1}
        </p>
      </div>
      <div className="mt-1.5 bg-white/5 rounded p-2">
        <span className="text-[9px] uppercase tracking-wider text-slate-500">
          NORAD ID
        </span>
        <p className="text-xs font-mono text-cyan-300 mt-0.5">{noradId}</p>
      </div>
    </div>
  );
}

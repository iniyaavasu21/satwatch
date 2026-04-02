import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertTriangle,
  Database,
  Info,
  Loader2,
  type LucideIcon,
  RefreshCw,
  Satellite,
  Settings,
  Shield,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

interface SettingsPageProps {
  satelliteCount: number;
  loading: boolean;
  onRefresh: () => void;
}

function SettingRow({
  icon: Icon,
  label,
  value,
  description,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="flex items-start gap-4 py-4">
      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-cyan-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-sm font-semibold text-white">{label}</p>
          <p className="text-sm font-mono text-cyan-300 flex-shrink-0">
            {value}
          </p>
        </div>
        {description && (
          <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
        )}
      </div>
    </div>
  );
}

export function SettingsPage({
  satelliteCount,
  loading,
  onRefresh,
}: SettingsPageProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefresh();
    setLastRefreshed(new Date());
    setRefreshing(false);
  };

  const isLoading = loading || refreshing;

  return (
    <div className="flex flex-col h-full" style={{ background: "#05070C" }}>
      {/* Page header */}
      <div
        className="px-6 py-4 border-b"
        style={{ borderColor: "rgba(34,211,238,0.1)" }}
      >
        <div className="flex items-center gap-3">
          <Settings className="w-5 h-5 text-cyan-400" />
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              Settings
            </h1>
            <p className="text-[11px] text-slate-500">
              Configuration and data management
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto scrollbar-thin p-6">
        <div className="max-w-2xl space-y-6">
          {/* Collision Detection */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-xl border border-white/8 overflow-hidden"
            style={{ background: "#0B1220" }}
          >
            <div className="px-5 py-3 border-b border-white/6 flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                Collision Detection
              </span>
            </div>
            <div className="px-5 divide-y divide-white/5">
              <SettingRow
                icon={AlertTriangle}
                label="High Risk Threshold"
                value="< 10 km"
                description="Conjunctions below this distance are flagged as CRITICAL and require immediate attention."
              />
              <SettingRow
                icon={Zap}
                label="Medium Risk Threshold"
                value="10–50 km"
                description="Conjunctions in this range are flagged as WARNING and monitored closely."
              />
              <SettingRow
                icon={Info}
                label="Look-ahead Window"
                value="24 hours"
                description="Trajectory analysis computes closest approach distances over the next 24 hours."
              />
              <SettingRow
                icon={Info}
                label="Time Step"
                value="5 minutes"
                description="Orbital positions are sampled every 5 minutes for conjunction analysis."
              />
            </div>
          </motion.section>

          {/* Data Source */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-white/8 overflow-hidden"
            style={{ background: "#0B1220" }}
          >
            <div className="px-5 py-3 border-b border-white/6 flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                Data Source
              </span>
            </div>
            <div className="px-5 divide-y divide-white/5">
              <SettingRow
                icon={Database}
                label="TLE Provider"
                value="CelesTrak"
                description="Two-Line Element sets sourced from CelesTrak's active satellite catalog."
              />
              <SettingRow
                icon={Satellite}
                label="Tracked Satellites"
                value={`${satelliteCount}`}
                description="Number of active satellite objects currently loaded and tracked."
              />
              <SettingRow
                icon={Info}
                label="Orbital Model"
                value="SGP4"
                description="Simplified General Perturbations model (SGP4) via satellite.js for position propagation."
              />
            </div>
          </motion.section>

          {/* Refresh */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-xl border border-white/8 overflow-hidden"
            style={{ background: "#0B1220" }}
          >
            <div className="px-5 py-3 border-b border-white/6 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                Data Refresh
              </span>
            </div>
            <div className="px-5 py-5">
              <p className="text-sm text-slate-300 mb-1">Reload TLE Data</p>
              <p className="text-[11px] text-slate-500 mb-4">
                Fetches the latest Two-Line Element sets from the backend
                canister (sourced from CelesTrak). Last refreshed:{" "}
                <span className="text-slate-400">
                  {lastRefreshed
                    ? lastRefreshed.toLocaleTimeString()
                    : "this session"}
                </span>
              </p>
              <Button
                data-ocid="settings.refresh.button"
                onClick={handleRefresh}
                disabled={isLoading}
                className="bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 hover:border-cyan-500/50 transition-all"
                variant="outline"
              >
                {isLoading ? (
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5 mr-2" />
                )}
                {isLoading ? "Refreshing…" : "Refresh Satellites"}
              </Button>
            </div>
          </motion.section>

          <Separator className="bg-white/5" />

          {/* About */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl border border-white/8 overflow-hidden"
            style={{ background: "#0B1220" }}
          >
            <div className="px-5 py-3 border-b border-white/6 flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                About
              </span>
            </div>
            <div className="px-5 divide-y divide-white/5">
              <SettingRow
                icon={Satellite}
                label="Application"
                value="SatWatch"
                description="Real-time 3D satellite tracking and collision detection."
              />
              <SettingRow
                icon={Info}
                label="Version"
                value="v3.0.0"
                description="Built on the Internet Computer (ICP) via Caffeine."
              />
              <SettingRow
                icon={Zap}
                label="Frontend"
                value="React + Three.js"
                description="React 19 + TypeScript · React Three Fiber · satellite.js"
              />
              <SettingRow
                icon={Database}
                label="Backend"
                value="Motoko (ICP)"
                description="Canister-based backend with HTTP outcalls for live TLE data."
              />
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}

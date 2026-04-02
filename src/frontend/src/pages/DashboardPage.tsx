import { AnimatePresence, motion } from "motion/react";
import { CollisionAlerts } from "../components/CollisionAlerts";
import { Globe } from "../components/Globe";
import { SatelliteDetail } from "../components/SatelliteDetail";
import { SatelliteList } from "../components/SatelliteList";
import type { SatelliteRecord } from "../hooks/useSatellites";
import type { CollisionRisk } from "../utils/collision";

interface DashboardPageProps {
  satellites: SatelliteRecord[];
  collisionRisks: CollisionRisk[];
  loading: boolean;
  detectingCollisions: boolean;
  selectedSat: SatelliteRecord | null;
  onSelectSatellite: (sat: SatelliteRecord) => void;
  onDeselectSatellite: () => void;
}

export function DashboardPage({
  satellites,
  collisionRisks,
  loading,
  detectingCollisions,
  selectedSat,
  onSelectSatellite,
  onDeselectSatellite,
}: DashboardPageProps) {
  return (
    <div className="flex flex-1 overflow-hidden h-full">
      {/* Left sidebar */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="hidden lg:flex flex-col w-56 xl:w-64 border-r flex-shrink-0"
        style={{ background: "#0B1220", borderColor: "rgba(34,211,238,0.1)" }}
      >
        <SatelliteList
          satellites={satellites}
          collisionRisks={collisionRisks}
          selectedSatId={selectedSat?.id ?? null}
          onSelectSatellite={onSelectSatellite}
          loading={loading}
        />
      </motion.aside>

      {/* Center - Globe */}
      <div className="flex-1 relative">
        <Globe
          satellites={satellites}
          collisionRisks={collisionRisks}
          selectedSatId={selectedSat?.id ?? null}
          onSelectSatellite={onSelectSatellite}
        />

        {detectingCollisions && (
          <div
            className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full text-[10px] text-cyan-400 border border-cyan-500/30 font-mono"
            style={{ background: "rgba(5,7,12,0.85)" }}
          >
            <span className="animate-pulse">◈ Analyzing trajectories...</span>
          </div>
        )}

        <div className="absolute bottom-3 left-3 text-[9px] text-slate-600 space-y-0.5">
          <p>🖱 Drag to rotate · Scroll to zoom · Right-drag to pan</p>
        </div>

        <AnimatePresence>
          {selectedSat && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-full max-w-xs px-4"
            >
              <SatelliteDetail
                satellite={selectedSat}
                onClose={onDeselectSatellite}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right sidebar */}
      <motion.aside
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="hidden lg:flex flex-col w-56 xl:w-64 border-l flex-shrink-0"
        style={{ background: "#0B1220", borderColor: "rgba(34,211,238,0.1)" }}
      >
        <CollisionAlerts risks={collisionRisks} />
      </motion.aside>
    </div>
  );
}

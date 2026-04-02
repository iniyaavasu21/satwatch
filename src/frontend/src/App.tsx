import {
  AlertTriangle,
  Bell,
  LayoutDashboard,
  type LucideIcon,
  RefreshCw,
  Satellite,
  Settings,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { type SatelliteRecord, useSatellites } from "./hooks/useSatellites";
import { AlertsPage } from "./pages/AlertsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { SatellitesPage } from "./pages/SatellitesPage";
import { SettingsPage } from "./pages/SettingsPage";
import {
  type CollisionRisk,
  type SatelliteData,
  detectCollisions,
} from "./utils/collision";

type Tab = "dashboard" | "satellites" | "alerts" | "settings";

const NAV_ITEMS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "satellites", label: "Satellites", icon: Satellite },
  { id: "alerts", label: "Alerts", icon: Bell },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function App() {
  const { satellites, loading, error, refresh } = useSatellites();
  const [selectedSat, setSelectedSat] = useState<SatelliteRecord | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [collisionRisks, setCollisionRisks] = useState<CollisionRisk[]>([]);
  const [detectingCollisions, setDetectingCollisions] = useState(false);

  useEffect(() => {
    if (satellites.length < 2) return;
    setDetectingCollisions(true);
    const satData: SatelliteData[] = satellites.map((s) => ({
      id: s.id,
      name: s.name,
      tleLine1: s.tleLine1,
      tleLine2: s.tleLine2,
    }));
    setTimeout(() => {
      const risks = detectCollisions(satData, 24, 5);
      setCollisionRisks(risks);
      setDetectingCollisions(false);
    }, 0);
  }, [satellites]);

  const highRiskCount = useMemo(
    () => collisionRisks.filter((r) => r.riskLevel === "HIGH").length,
    [collisionRisks],
  );

  const handleSelectSat = (sat: SatelliteRecord) => {
    setSelectedSat((prev) => (prev?.id === sat.id ? null : sat));
  };

  return (
    <div
      className="flex flex-col h-screen overflow-hidden"
      style={{ background: "#05070C" }}
    >
      {/* Top app bar */}
      <header
        className="flex items-center justify-between px-4 py-2.5 border-b flex-shrink-0"
        style={{ background: "#080C14", borderColor: "rgba(34,211,238,0.12)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
            <Satellite className="w-4 h-4 text-cyan-400" />
          </div>
          <span className="text-sm font-bold tracking-widest uppercase text-white">
            Sat<span className="text-cyan-400">Watch</span>
          </span>
        </div>

        {/* Center nav */}
        <nav
          className="hidden md:flex items-center gap-1"
          data-ocid="nav.panel"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.tab`}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-semibold uppercase tracking-wider transition-all ${
                activeTab === id
                  ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                  : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
              }`}
            >
              <Icon className="w-3 h-3" />
              {label}
            </button>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {highRiskCount > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 rounded bg-red-500/15 border border-red-500/30">
              <AlertTriangle className="w-3 h-3 text-red-400" />
              <span className="text-[10px] font-bold text-red-400">
                {highRiskCount} ALERT{highRiskCount > 1 ? "S" : ""}
              </span>
            </div>
          )}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/20"
            data-ocid="nav.satellite_count.card"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 pulse-dot" />
            <span className="text-[11px] font-mono font-bold text-cyan-400">
              {satellites.length}
            </span>
            <span className="text-[10px] text-slate-500 hidden sm:inline">
              SATS
            </span>
          </div>
          <button
            type="button"
            onClick={refresh}
            data-ocid="nav.refresh.button"
            disabled={loading}
            className="p-1.5 rounded text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all"
            title="Refresh satellites"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </header>

      {/* Error banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 text-[10px] text-amber-400 text-center flex-shrink-0"
          >
            Backend unavailable — showing cached satellite data
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page area */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex flex-col"
          >
            {activeTab === "dashboard" && (
              <DashboardPage
                satellites={satellites}
                collisionRisks={collisionRisks}
                loading={loading}
                detectingCollisions={detectingCollisions}
                selectedSat={selectedSat}
                onSelectSatellite={handleSelectSat}
                onDeselectSatellite={() => setSelectedSat(null)}
              />
            )}
            {activeTab === "satellites" && (
              <SatellitesPage
                satellites={satellites}
                collisionRisks={collisionRisks}
                loading={loading}
              />
            )}
            {activeTab === "alerts" && <AlertsPage risks={collisionRisks} />}
            {activeTab === "settings" && (
              <SettingsPage
                satelliteCount={satellites.length}
                loading={loading}
                onRefresh={refresh}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden flex items-center border-t flex-shrink-0"
        style={{ background: "#080C14", borderColor: "rgba(34,211,238,0.12)" }}
        data-ocid="mobile.nav.panel"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            data-ocid={`mobile.nav.${id}.tab`}
            onClick={() => setActiveTab(id)}
            className={`flex-1 flex flex-col items-center gap-1 py-2.5 transition-all ${
              activeTab === id ? "text-cyan-400" : "text-slate-600"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-[9px] font-semibold uppercase tracking-wider">
              {label}
            </span>
          </button>
        ))}
      </nav>

      {/* Footer */}
      <footer
        className="hidden md:flex items-center justify-between px-4 py-1.5 border-t flex-shrink-0 text-[9px] text-slate-700"
        style={{ borderColor: "rgba(34,211,238,0.08)" }}
      >
        <span>
          © {new Date().getFullYear()}. Built with ❤ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-700 hover:text-cyan-500 transition-colors"
          >
            caffeine.ai
          </a>
        </span>
        <span className="font-mono">
          {detectingCollisions ? (
            <span className="text-cyan-700 animate-pulse">⟳ SCANNING</span>
          ) : (
            <span className="text-green-700">◉ NOMINAL</span>
          )}
        </span>
      </footer>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { TLE_SEED_DATA } from "../constants/tleSeedData";
import { useActor } from "./useActor";

export interface SatelliteRecord {
  id: string;
  name: string;
  tleLine1: string;
  tleLine2: string;
  lastUpdated: number;
}

export function useSatellites() {
  const { actor, isFetching } = useActor();
  const [satellites, setSatellites] = useState<SatelliteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSatellites = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let sats: SatelliteRecord[] = [];
      if (actor) {
        // Cast to access satellite methods (defined in backend.d.ts)
        const backendActor = actor as unknown as {
          getSatellites: () => Promise<
            {
              id: bigint;
              name: string;
              tleLine1: string;
              tleLine2: string;
              lastUpdated: bigint;
            }[]
          >;
          refreshSatellites: () => Promise<string>;
        };
        const backendSats = await backendActor.getSatellites();
        if (backendSats.length === 0) {
          await backendActor.refreshSatellites();
          const refreshed = await backendActor.getSatellites();
          sats = refreshed.map((s) => ({
            id: s.id.toString(),
            name: s.name,
            tleLine1: s.tleLine1,
            tleLine2: s.tleLine2,
            lastUpdated: Number(s.lastUpdated),
          }));
        } else {
          sats = backendSats.map((s) => ({
            id: s.id.toString(),
            name: s.name,
            tleLine1: s.tleLine1,
            tleLine2: s.tleLine2,
            lastUpdated: Number(s.lastUpdated),
          }));
        }
      }

      // Fallback to seed data if no backend data
      if (sats.length === 0) {
        sats = TLE_SEED_DATA.map((t, i) => ({
          id: `seed-${i}`,
          name: t.name,
          tleLine1: t.line1,
          tleLine2: t.line2,
          lastUpdated: Date.now(),
        }));
      }

      setSatellites(sats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load satellites",
      );
      // Still show seed data on error
      setSatellites(
        TLE_SEED_DATA.map((t, i) => ({
          id: `seed-${i}`,
          name: t.name,
          tleLine1: t.line1,
          tleLine2: t.line2,
          lastUpdated: Date.now(),
        })),
      );
    } finally {
      setLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    if (!isFetching) {
      loadSatellites();
    }
  }, [isFetching, loadSatellites]);

  return { satellites, loading, error, refresh: loadSatellites };
}

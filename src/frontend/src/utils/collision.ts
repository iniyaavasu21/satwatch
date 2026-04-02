import { getEciPositionKm } from "./orbital";

export type RiskLevel = "HIGH" | "MEDIUM" | "LOW";

export interface CollisionRisk {
  satA: { id: string; name: string; tleLine1: string; tleLine2: string };
  satB: { id: string; name: string; tleLine1: string; tleLine2: string };
  minDistance: number;
  tcaDate: Date;
  riskLevel: RiskLevel;
}

export interface SatelliteData {
  id: string;
  name: string;
  tleLine1: string;
  tleLine2: string;
}

function distance3d(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
}

export function detectCollisions(
  satellites: SatelliteData[],
  lookAheadHours = 24,
  stepMinutes = 5,
): CollisionRisk[] {
  const risks: CollisionRisk[] = [];
  const now = Date.now();
  const steps = Math.floor((lookAheadHours * 60) / stepMinutes);

  for (let i = 0; i < satellites.length; i++) {
    for (let j = i + 1; j < satellites.length; j++) {
      const satA = satellites[i];
      const satB = satellites[j];
      let minDist = Number.POSITIVE_INFINITY;
      let tcaDate = new Date();

      for (let step = 0; step < steps; step++) {
        const t = new Date(now + step * stepMinutes * 60 * 1000);
        const posA = getEciPositionKm(satA.tleLine1, satA.tleLine2, t);
        const posB = getEciPositionKm(satB.tleLine1, satB.tleLine2, t);
        if (!posA || !posB) continue;
        const d = distance3d(posA, posB);
        if (d < minDist) {
          minDist = d;
          tcaDate = t;
        }
      }

      if (minDist < 50) {
        const riskLevel: RiskLevel = minDist < 10 ? "HIGH" : "MEDIUM";
        risks.push({ satA, satB, minDistance: minDist, tcaDate, riskLevel });
      }
    }
  }

  // Sort by distance (closest first), limit to top 20
  return risks.sort((a, b) => a.minDistance - b.minDistance).slice(0, 20);
}

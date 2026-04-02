/**
 * Simplified two-body Keplerian orbital propagator.
 * Parses TLE data and computes ECI positions without external dependencies.
 * Accuracy is sufficient for 3D visualization; not suitable for precision ops.
 */

const GM = 398600.4418; // Earth gravitational parameter, km^3/s^2
const EARTH_RADIUS_KM = 6371;
const DEG_TO_RAD = Math.PI / 180;

export interface ScenePosition {
  x: number;
  y: number;
  z: number;
}

interface OrbitalElements {
  epochMs: number; // epoch as unix timestamp ms
  inclination: number; // radians
  raan: number; // right ascension of ascending node, radians
  eccentricity: number;
  argPerigee: number; // radians
  meanAnomaly0: number; // mean anomaly at epoch, radians
  meanMotion: number; // radians/second
  semimajorAxis: number; // km
  no: number; // mean motion rad/min (kept for compatibility)
}

function parseTLE(tle1: string, tle2: string): OrbitalElements | null {
  try {
    // --- Line 1: epoch ---
    const epochStr = tle1.substring(18, 32).trim();
    const yr2 = Number.parseInt(epochStr.substring(0, 2), 10);
    const year = yr2 >= 57 ? 1900 + yr2 : 2000 + yr2;
    const dayOfYear = Number.parseFloat(epochStr.substring(2));

    // Convert epoch day-of-year to Date
    const epochDate = new Date(year, 0, 1, 0, 0, 0, 0);
    epochDate.setTime(epochDate.getTime() + (dayOfYear - 1) * 86400000);

    // --- Line 2: orbital elements ---
    const inclDeg = Number.parseFloat(tle2.substring(8, 16));
    const raanDeg = Number.parseFloat(tle2.substring(17, 25));
    const eccStr = tle2.substring(26, 33).trim();
    const ecc = Number.parseFloat(`0.${eccStr}`);
    const argPDeg = Number.parseFloat(tle2.substring(34, 42));
    const m0Deg = Number.parseFloat(tle2.substring(43, 51));
    const mmRevDay = Number.parseFloat(tle2.substring(52, 63));

    if (
      Number.isNaN(inclDeg) ||
      Number.isNaN(raanDeg) ||
      Number.isNaN(ecc) ||
      Number.isNaN(argPDeg) ||
      Number.isNaN(m0Deg) ||
      Number.isNaN(mmRevDay)
    )
      return null;

    const meanMotionRadSec = (mmRevDay * 2 * Math.PI) / 86400;
    const meanMotionRadMin = (mmRevDay * 2 * Math.PI) / 1440;
    const sma = Math.cbrt(GM / meanMotionRadSec ** 2);

    return {
      epochMs: epochDate.getTime(),
      inclination: inclDeg * DEG_TO_RAD,
      raan: raanDeg * DEG_TO_RAD,
      eccentricity: ecc,
      argPerigee: argPDeg * DEG_TO_RAD,
      meanAnomaly0: m0Deg * DEG_TO_RAD,
      meanMotion: meanMotionRadSec,
      semimajorAxis: sma,
      no: meanMotionRadMin,
    };
  } catch {
    return null;
  }
}

/** Solve Kepler's equation M = E - e*sin(E) for E using Newton iteration */
function solveKepler(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 50; i++) {
    const dE = (M - E + e * Math.sin(E)) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < 1e-12) break;
  }
  return E;
}

/** Compute ECI position (km) from orbital elements at given date */
function eciFromElements(
  els: OrbitalElements,
  date: Date,
): { x: number; y: number; z: number } | null {
  const dt = (date.getTime() - els.epochMs) / 1000; // seconds since epoch

  // Mean anomaly at time t
  let M = els.meanAnomaly0 + els.meanMotion * dt;
  M = M % (2 * Math.PI);
  if (M < 0) M += 2 * Math.PI;

  const e = els.eccentricity;
  const E = solveKepler(M, e);

  const cosE = Math.cos(E);
  const sinE = Math.sin(E);

  // Distance
  const r = els.semimajorAxis * (1 - e * cosE);

  // Position in orbital plane
  const xOrb = r * (cosE - e);
  const yOrb = r * Math.sqrt(1 - e * e) * sinE;

  // Rotation to ECI frame (RAAN, inclination, argPerigee)
  const { inclination: inc, raan, argPerigee: w } = els;
  const cosO = Math.cos(raan);
  const sinO = Math.sin(raan);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);

  const x =
    (cosO * cosW - sinO * sinW * cosI) * xOrb +
    (-cosO * sinW - sinO * cosW * cosI) * yOrb;
  const y =
    (sinO * cosW + cosO * sinW * cosI) * xOrb +
    (-sinO * sinW + cosO * cosW * cosI) * yOrb;
  const z = sinW * sinI * xOrb + cosW * sinI * yOrb;

  return { x, y, z };
}

// Cache parsed TLE elements to avoid re-parsing on every frame
const tleCache = new Map<string, OrbitalElements | null>();

function getElements(tle1: string, tle2: string): OrbitalElements | null {
  const key = tle1 + tle2;
  if (!tleCache.has(key)) {
    tleCache.set(key, parseTLE(tle1, tle2));
  }
  return tleCache.get(key) ?? null;
}

// Public API

export function computePosition(
  tle1: string,
  tle2: string,
  date: Date,
): ScenePosition | null {
  try {
    const els = getElements(tle1, tle2);
    if (!els) return null;
    const pos = eciFromElements(els, date);
    if (!pos) return null;
    return {
      x: pos.x / EARTH_RADIUS_KM,
      y: pos.z / EARTH_RADIUS_KM,
      z: pos.y / EARTH_RADIUS_KM,
    };
  } catch {
    return null;
  }
}

export function computeOrbitPath(
  tle1: string,
  tle2: string,
  steps = 90,
): ScenePosition[] {
  try {
    const els = getElements(tle1, tle2);
    if (!els) return [];
    const periodMs = ((2 * Math.PI) / els.meanMotion) * 1000;
    const now = Date.now();
    const positions: ScenePosition[] = [];

    for (let i = 0; i < steps; i++) {
      const t = new Date(now + (i / steps) * periodMs);
      const pos = eciFromElements(els, t);
      if (!pos) continue;
      positions.push({
        x: pos.x / EARTH_RADIUS_KM,
        y: pos.z / EARTH_RADIUS_KM,
        z: pos.y / EARTH_RADIUS_KM,
      });
    }
    return positions;
  } catch {
    return [];
  }
}

export function computeAltitude(
  tle1: string,
  tle2: string,
  date: Date,
): number {
  try {
    const els = getElements(tle1, tle2);
    if (!els) return 0;
    const pos = eciFromElements(els, date);
    if (!pos) return 0;
    return Math.sqrt(pos.x ** 2 + pos.y ** 2 + pos.z ** 2) - EARTH_RADIUS_KM;
  } catch {
    return 0;
  }
}

export function computeVelocity(
  tle1: string,
  tle2: string,
  _date: Date,
): number {
  try {
    const els = getElements(tle1, tle2);
    if (!els) return 0;
    // Approximate circular velocity
    return Math.sqrt(GM / els.semimajorAxis);
  } catch {
    return 0;
  }
}

export function getEciPositionKm(
  tle1: string,
  tle2: string,
  date: Date,
): { x: number; y: number; z: number } | null {
  try {
    const els = getElements(tle1, tle2);
    if (!els) return null;
    return eciFromElements(els, date);
  } catch {
    return null;
  }
}

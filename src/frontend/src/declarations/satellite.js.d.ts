declare module 'satellite.js' {
  export interface SatRec {
    no: number;
    error: number;
    [key: string]: unknown;
  }

  export interface EciVec3 {
    x: number;
    y: number;
    z: number;
  }

  export interface PositionAndVelocity {
    position: EciVec3 | boolean;
    velocity: EciVec3 | boolean;
  }

  export function twoline2satrec(tleLine1: string, tleLine2: string): SatRec;
  export function propagate(satrec: SatRec, date: Date): PositionAndVelocity;
}

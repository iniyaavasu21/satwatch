import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Satellite {
    id: bigint;
    name: string;
    tleLine1: string;
    tleLine2: string;
    lastUpdated: bigint;
}
export interface backendInterface {
    refreshSatellites: () => Promise<string>;
    getSatellites: () => Promise<Satellite[]>;
    getSatelliteCount: () => Promise<bigint>;
    getLastFetchTime: () => Promise<bigint>;
}

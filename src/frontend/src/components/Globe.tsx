import { Html, Line, OrbitControls, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useMemo, useRef, useState } from "react";
import { BackSide } from "three";
import * as THREE from "three";
import type { SatelliteRecord } from "../hooks/useSatellites";
import type { CollisionRisk } from "../utils/collision";
import { computeOrbitPath, computePosition } from "../utils/orbital";

interface GlobeProps {
  satellites: SatelliteRecord[];
  collisionRisks: CollisionRisk[];
  selectedSatId: string | null;
  onSelectSatellite: (sat: SatelliteRecord) => void;
}

function makeEarthTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d")!;

  // Ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  oceanGrad.addColorStop(0, "#1a3a5c");
  oceanGrad.addColorStop(0.3, "#1b5e8a");
  oceanGrad.addColorStop(0.5, "#1e6fa0");
  oceanGrad.addColorStop(0.7, "#1b5e8a");
  oceanGrad.addColorStop(1, "#1a3a5c");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Land masses
  ctx.fillStyle = "#2d6e3e";

  // North America
  ctx.beginPath();
  ctx.ellipse(230, 180, 100, 80, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(200, 230, 60, 50, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // South America
  ctx.beginPath();
  ctx.ellipse(265, 320, 50, 80, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Europe
  ctx.beginPath();
  ctx.ellipse(490, 165, 55, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Africa
  ctx.beginPath();
  ctx.ellipse(500, 270, 60, 90, 0.05, 0, Math.PI * 2);
  ctx.fill();

  // Asia
  ctx.beginPath();
  ctx.ellipse(660, 165, 140, 75, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(690, 230, 90, 55, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Australia
  ctx.beginPath();
  ctx.ellipse(750, 320, 60, 40, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Antarctica (south pole ice)
  ctx.fillStyle = "#dde8f0";
  ctx.beginPath();
  ctx.ellipse(512, 490, 200, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // North pole ice cap
  ctx.fillStyle = "#dde8f0";
  ctx.beginPath();
  ctx.ellipse(512, 20, 160, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle land highlight
  ctx.fillStyle = "rgba(100,160,80,0.15)";
  ctx.beginPath();
  ctx.ellipse(230, 180, 95, 75, -0.2, 0, Math.PI * 2);
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

const earthTexture = makeEarthTexture();

function EarthMesh() {
  const earthRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.05;
  });

  return (
    <group>
      <mesh ref={earthRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhongMaterial
          map={earthTexture}
          specular={new THREE.Color("#224466")}
          shininess={25}
        />
      </mesh>
      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[1.08, 32, 32]} />
        <meshPhongMaterial
          color="#22d3ee"
          transparent
          opacity={0.07}
          side={BackSide}
        />
      </mesh>
    </group>
  );
}

interface SatelliteNodeProps {
  sat: SatelliteRecord;
  color: string;
  isSelected: boolean;
  onSelect: (sat: SatelliteRecord) => void;
  positionRef: React.MutableRefObject<THREE.Vector3 | null>;
}

function SatelliteNode({
  sat,
  color,
  isSelected,
  onSelect,
  positionRef,
}: SatelliteNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const lastUpdate = useRef(0);
  const [hovered, setHovered] = useState(false);

  useFrame(() => {
    const now = Date.now();
    if (now - lastUpdate.current < 1000) return;
    lastUpdate.current = now;
    const pos = computePosition(sat.tleLine1, sat.tleLine2, new Date(now));
    if (pos && meshRef.current) {
      meshRef.current.position.set(pos.x, pos.y, pos.z);
      positionRef.current = new THREE.Vector3(pos.x, pos.y, pos.z);
    }
  });

  const threeColor = useMemo(() => new THREE.Color(color), [color]);
  const size = isSelected ? 0.022 : hovered ? 0.018 : 0.012;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: 3D canvas mesh — keyboard nav not applicable
    <mesh
      ref={meshRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(sat);
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color={threeColor} />
      {(isSelected || hovered) && (
        <Html center distanceFactor={6}>
          <div
            style={{
              background: "rgba(5,7,12,0.9)",
              border: `1px solid ${color}`,
              color,
              padding: "2px 8px",
              borderRadius: 4,
              fontSize: 10,
              whiteSpace: "nowrap",
              fontFamily: "monospace",
              boxShadow: `0 0 8px ${color}44`,
            }}
          >
            {sat.name}
          </div>
        </Html>
      )}
    </mesh>
  );
}

interface OrbitPathProps {
  tle1: string;
  tle2: string;
  color: string;
}

function OrbitPath({ tle1, tle2, color }: OrbitPathProps) {
  const points = useMemo(() => {
    const path = computeOrbitPath(tle1, tle2, 90);
    if (path.length < 2) return null;
    const pts = [...path, path[0]];
    return pts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
  }, [tle1, tle2]);

  if (!points || points.length < 2) return null;

  return (
    <Line
      points={points}
      color={color}
      lineWidth={0.5}
      transparent
      opacity={0.25}
    />
  );
}

function SceneSetup() {
  const { gl } = useThree();
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.2;
  return null;
}

function GlobeScene({
  satellites,
  collisionRisks,
  selectedSatId,
  onSelectSatellite,
}: GlobeProps) {
  const positionRefs = useRef<
    Map<string, React.MutableRefObject<THREE.Vector3 | null>>
  >(new Map());

  const getRiskColor = useCallback(
    (satId: string) => {
      const high = collisionRisks.some(
        (r) =>
          r.riskLevel === "HIGH" &&
          (r.satA.id === satId || r.satB.id === satId),
      );
      if (high) return "#EF4444";
      const medium = collisionRisks.some(
        (r) =>
          r.riskLevel === "MEDIUM" &&
          (r.satA.id === satId || r.satB.id === satId),
      );
      if (medium) return "#F59E0B";
      return "#22D3EE";
    },
    [collisionRisks],
  );

  const getOrbitColor = useCallback(
    (satId: string, index: number) => {
      const base = getRiskColor(satId);
      if (base !== "#22D3EE") return base;
      const colors = ["#22D3EE", "#D946EF", "#818CF8", "#22D3EE", "#D946EF"];
      return colors[index % colors.length];
    },
    [getRiskColor],
  );

  return (
    <>
      <SceneSetup />
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 3, 5]} intensity={3} color="#ffffff" />
      <pointLight position={[-5, -3, -5]} intensity={0.5} color="#22d3ee" />
      <Stars
        radius={100}
        depth={50}
        count={6000}
        factor={4}
        saturation={0}
        fade
        speed={0.5}
      />
      <EarthMesh />

      {satellites.map((sat, i) => {
        if (!positionRefs.current.has(sat.id)) {
          positionRefs.current.set(sat.id, { current: null });
        }
        const posRef = positionRefs.current.get(sat.id)!;
        const color = getRiskColor(sat.id);
        const orbitColor = getOrbitColor(sat.id, i);

        return (
          <group key={sat.id}>
            <OrbitPath
              tle1={sat.tleLine1}
              tle2={sat.tleLine2}
              color={orbitColor}
            />
            <SatelliteNode
              sat={sat}
              color={color}
              isSelected={selectedSatId === sat.id}
              onSelect={onSelectSatellite}
              positionRef={posRef}
            />
          </group>
        );
      })}
      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={1.5}
        maxDistance={12}
        zoomSpeed={0.8}
      />
    </>
  );
}

export function Globe({
  satellites,
  collisionRisks,
  selectedSatId,
  onSelectSatellite,
}: GlobeProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 3.5], fov: 50 }}
      style={{ background: "#05070C" }}
      dpr={[1, 2]}
    >
      <GlobeScene
        satellites={satellites}
        collisionRisks={collisionRisks}
        selectedSatId={selectedSatId}
        onSelectSatellite={onSelectSatellite}
      />
    </Canvas>
  );
}

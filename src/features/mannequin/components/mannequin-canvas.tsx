"use client";

import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import type { LocalMannequinShape } from "../local-provider";

export type MannequinView = "front" | "side" | "back";

const material = new THREE.MeshStandardMaterial({ color: "#14141a", roughness: 0.46, metalness: 0.12 });

function Part({ position, scale, geometry }: { position: [number, number, number]; scale: [number, number, number]; geometry: "sphere" | "cylinder" | "capsule" }) {
  return <mesh position={position} scale={scale} castShadow receiveShadow material={material}>
    {geometry === "sphere" ? <sphereGeometry args={[1, 32, 24]} /> : null}
    {geometry === "cylinder" ? <cylinderGeometry args={[1, 1, 1, 28, 12]} /> : null}
    {geometry === "capsule" ? <capsuleGeometry args={[0.65, 1, 10, 28]} /> : null}
  </mesh>;
}

function Mannequin({ shape }: { shape: LocalMannequinShape }) {
  // The source rig is authored in abstract units; this factor turns it into a
  // human-scale preview while `height` keeps the entered height proportional.
  const s = shape.height * 0.25;
  const chest = shape.chestWidth;
  const waist = shape.waistWidth;
  const hips = shape.hipWidth;
  const limb = shape.limbWidth;
  const shoulder = shape.shoulderWidth;
  const female = shape.sex === "female";

  return <group scale={[s, s, s]} position={[0, 1.55 * s, 0]}>
    <Part position={[0, 4.83, 0]} scale={[0.54, 0.68, 0.5]} geometry="sphere" />
    <Part position={[0, 4.18, 0]} scale={[0.29, 0.4, 0.28]} geometry="cylinder" />
    <Part position={[0, 3.56, 0]} scale={[1.05 * chest, 1.08, 0.56 * chest]} geometry="capsule" />
    <Part position={[0, 2.68, 0]} scale={[0.78 * waist, 0.78, 0.46 * waist]} geometry="capsule" />
    <Part position={[0, 1.96, 0]} scale={[0.94 * hips, 0.7, 0.54 * hips]} geometry="capsule" />
    {female ? <>
      <Part position={[-0.42, 3.58, -0.38]} scale={[0.33 * chest, 0.36, 0.17]} geometry="sphere" />
      <Part position={[0.42, 3.58, -0.38]} scale={[0.33 * chest, 0.36, 0.17]} geometry="sphere" />
    </> : null}
    {([-1, 1] as const).map((side) => <group key={side}>
      <Part position={[side * 1.08 * shoulder, 3.82, 0]} scale={[0.43 * limb, 0.45 * limb, 0.43 * limb]} geometry="sphere" />
      <Part position={[side * 1.34 * shoulder, 3.15, 0]} scale={[0.24 * limb, 0.88, 0.24 * limb]} geometry="capsule" />
      <Part position={[side * 1.47 * shoulder, 2.32, -0.02]} scale={[0.2 * limb, 0.72, 0.2 * limb]} geometry="capsule" />
      <Part position={[side * 1.53 * shoulder, 1.67, -0.02]} scale={[0.22 * limb, 0.36, 0.16 * limb]} geometry="sphere" />
      <Part position={[side * 0.48 * hips, 1.34, 0]} scale={[0.46 * limb, 0.52 * limb, 0.46 * limb]} geometry="sphere" />
      <Part position={[side * 0.5 * hips, 0.47, 0]} scale={[0.34 * limb, 1.02, 0.34 * limb]} geometry="capsule" />
      <Part position={[side * 0.5 * hips, -0.53, 0]} scale={[0.27 * limb, 0.95, 0.27 * limb]} geometry="capsule" />
      <Part position={[side * 0.5 * hips, -1.32, -0.12]} scale={[0.32 * limb, 0.23, 0.58 * limb]} geometry="sphere" />
    </group>)}
  </group>;
}

function Camera({ view }: { view: MannequinView }) {
  const position = useMemo<[number, number, number]>(() => view === "side" ? [5.3, 0.92, 0] : view === "back" ? [0, 0.92, 5.3] : [0, 0.92, -5.3], [view]);
  return <PerspectiveCamera makeDefault position={position} fov={27} />;
}

export function MannequinCanvas({ shape, view = "front" }: { shape: LocalMannequinShape; view?: MannequinView }) {
  return <Canvas shadows dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }}>
    <Camera view={view} />
    <ambientLight intensity={1.2} />
    <hemisphereLight args={["#f8f8ff", "#171721", 0.85]} />
    <directionalLight position={[4, 7, 5]} intensity={2.1} castShadow />
    <directionalLight position={[-4, 2, -5]} intensity={1.15} />
    <Mannequin shape={shape} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <circleGeometry args={[3.2, 64]} />
      <meshStandardMaterial color="#0e0e14" roughness={0.9} />
    </mesh>
    <OrbitControls enablePan={false} minDistance={3.2} maxDistance={7.5} target={[0, 0.92, 0]} makeDefault />
  </Canvas>;
}

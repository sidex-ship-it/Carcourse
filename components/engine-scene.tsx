"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsType } from "three-stdlib";
import { mechanism } from "@/lib/mechanics";
import type { Part } from "@/lib/content";
export type SceneProps = {
  angle: number;
  selected: Part | null;
  onSelect: (part: Part) => void;
  cameraAction: { id: number; type: "reset" | "in" | "out" | "left" | "right" };
  hero?: boolean;
};
function Mechanism({ angle, selected, onSelect }: SceneProps) {
  const { crank, piston } = mechanism(angle);
  const steel = "#9babbc";
  const color = (part: Part, base: string) =>
    selected === part ? "#e53935" : base;
  const select = (part: Part) => (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect(part);
  };
  const rodAngle = Math.atan2(-crank.x, piston.y - crank.y);
  const a = (angle * Math.PI) / 180;
  return (
    <group position={[0, -1.2, 0]}>
      <group onClick={select("crank")}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 2.4, 48]} />
          <meshStandardMaterial
            color={color("crank", steel)}
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
        {[-0.57, 0.57].map((z) => (
          <group key={z} position={[0, 0, z]} rotation={[0, 0, -a]}>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.64, 1.25, 0.22]} />
              <meshStandardMaterial
                color={color("crank", "#5a6674")}
                metalness={0.9}
                roughness={0.28}
              />
            </mesh>
            <mesh
              position={[0, -0.27, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            >
              <cylinderGeometry
                args={[0.69, 0.69, 0.26, 48, 1, false, Math.PI / 2, Math.PI]}
              />
              <meshStandardMaterial
                color={color("crank", "#718092")}
                metalness={0.85}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.27, 0.27, 0.25, 40]} />
              <meshStandardMaterial
                color={color("crank", "#b4c1ce")}
                metalness={0.9}
                roughness={0.23}
              />
            </mesh>
          </group>
        ))}
        <mesh position={[crank.x, crank.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 1.3, 40]} />
          <meshStandardMaterial
            color={color("crank", "#c9d1da")}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0, -1.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.82, 0.82, 0.15, 64]} />
          <meshStandardMaterial
            color={color("crank", "#586472")}
            metalness={0.9}
            roughness={0.32}
          />
        </mesh>
      </group>
      <group
        position={[(crank.x + piston.x) / 2, (crank.y + piston.y) / 2, 0]}
        rotation={[0, 0, -rodAngle]}
        onClick={select("rod")}
      >
        <mesh castShadow>
          <boxGeometry args={[0.23, 2.45, 0.24]} />
          <meshStandardMaterial
            color={color("rod", "#b1becb")}
            metalness={0.82}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 0, 0.13]}>
          <boxGeometry args={[0.08, 1.95, 0.035]} />
          <meshStandardMaterial
            color={color("rod", "#57616d")}
            metalness={0.75}
            roughness={0.4}
          />
        </mesh>
        {[
          [-1.225, 0.35],
          [1.225, 0.24],
        ].map(([y, r]) => (
          <mesh key={y} position={[0, y, 0]}>
            <torusGeometry args={[r, 0.12, 12, 48]} />
            <meshStandardMaterial
              color={color("rod", "#a5b4c3")}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
        ))}
      </group>
      <group position={[0, piston.y, 0]} onClick={select("piston")}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.63, 0.63, 0.78, 64]} />
          <meshStandardMaterial
            color={color("piston", "#c5cdd6")}
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
        {[0.38, 0.48, 0.57].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.634, 0.018, 8, 64]} />
            <meshStandardMaterial
              color={selected === "piston" ? "#ff8b87" : "#272c33"}
              metalness={0.8}
              roughness={0.4}
            />
          </mesh>
        ))}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 1.42, 32]} />
          <meshStandardMaterial
            color="#5b6570"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.615, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.018, 64]} />
          <meshStandardMaterial
            color={color("piston", "#d6dbe0")}
            metalness={0.65}
            roughness={0.32}
          />
        </mesh>
      </group>
      <group onClick={select("cylinder")}>
        <mesh position={[0, 2.72, 0]}>
          <cylinderGeometry args={[0.74, 0.74, 2.6, 64, 1, true]} />
          <meshStandardMaterial
            color={selected === "cylinder" ? "#e53935" : "#b0c7dc"}
            transparent
            opacity={selected === "cylinder" ? 0.22 : 0.065}
            side={THREE.DoubleSide}
            depthWrite={false}
            metalness={0.3}
            roughness={0.15}
          />
        </mesh>
        {[1.42, 4.02].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.74, 0.025, 10, 64]} />
            <meshStandardMaterial
              color={color("cylinder", "#75889b")}
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
        {[-1, 1].map((x) => (
          <mesh key={x} position={[x * 0.74, 2.72, 0]}>
            <boxGeometry args={[0.008, 2.6, 0.008]} />
            <meshBasicMaterial color="#627487" transparent opacity={0.45} />
          </mesh>
        ))}
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 3.8, 8]} />
        <meshBasicMaterial color="#e53935" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}
function CameraController({ action }: { action: SceneProps["cameraAction"] }) {
  const ref = useRef<OrbitControlsType>(null);
  useEffect(() => {
    const controls = ref.current;
    if (!controls) return;
    if (action.type === "reset") controls.reset();
    else if (action.type === "left" || action.type === "right") {
      const offset = controls.object.position
        .clone()
        .sub(controls.target)
        .applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          action.type === "left" ? -Math.PI / 8 : Math.PI / 8,
        );
      controls.object.position.copy(controls.target).add(offset);
      controls.update();
    } else {
      const offset = controls.object.position
        .clone()
        .sub(controls.target)
        .multiplyScalar(action.type === "in" ? 0.8 : 1.25);
      offset.clampLength(4.5, 15);
      controls.object.position.copy(controls.target).add(offset);
      controls.update();
    }
  }, [action]);
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan={false}
      enableZoom={false}
      enableDamping
      minDistance={4.5}
      maxDistance={15}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI * 0.8}
      target={[0, 0.5, 0]}
    />
  );
}
export default function EngineScene(props: SceneProps) {
  return (
    <Canvas
      aria-label="Интерактивная 3D-модель поршня, шатуна и коленвала"
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [5, 3.1, 8.5], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.75} />
      <hemisphereLight args={["#d5e6ff", "#303039", 1.8]} />
      <directionalLight
        position={[3, 7, 5]}
        intensity={3.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-4, 3, -4]} intensity={4} color="#a6c5e8" />
      <pointLight position={[-3, 0, 3]} intensity={12} color="#ffffff" />
      <Mechanism {...props} />
      <ContactShadows
        position={[0, -2.18, 0]}
        opacity={0.45}
        scale={14}
        blur={2.5}
        far={5}
      />
      <CameraController action={props.cameraAction} />
    </Canvas>
  );
}

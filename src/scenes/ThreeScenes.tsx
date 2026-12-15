import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

interface SceneProps {
  kind: string;
  progress: number;
  sceneIndex: number;
  cameraPreset: number;
}

const BLUE = "#155EEF";
const CYAN = "#00B8D9";
const TEAL = "#00A88F";

export const CinematicThreeStage: React.FC<SceneProps> = ({
  kind,
  progress,
  sceneIndex,
  cameraPreset,
}) => {
  const { camera } = useThree();

  useMemo(() => {
    const p = progress;
    const dir = sceneIndex % 2 === 0 ? 1 : -1;
    switch (cameraPreset) {
      case 0:
        camera.position.set(dir * (-1.4 + p * 2.8), 1.6 - p * 0.4, 6.8 - p * 1.1);
        break;
      case 1:
        camera.position.set(Math.sin(p * 1.1) * 2.4 * dir, 2.2 - p * 0.8, 6.4);
        break;
      case 2:
        camera.position.set(0, 0.8 + p * 1.5, 7.2 - p * 1.5);
        break;
      case 3:
        camera.position.set(-2.0 * dir + p * 1.8 * dir, 1.2, 5.8 + p * 0.9);
        break;
      case 4:
        camera.position.set(Math.cos(p * 0.9) * 2.1, 1.9 - p * 0.6, 6.2);
        break;
      case 5:
        camera.position.set(dir * (1.6 - p * 2.2), 0.9 + p * 0.9, 6.5 - p * 0.8);
        break;
      case 6:
        camera.position.set(0, 2.5 - p * 1.3, 5.6 + p * 1.2);
        break;
      default:
        camera.position.set(-1.2 * dir + p * 2.4 * dir, 1.4 + Math.sin(p * 1.5) * 0.5, 6.3);
    }
    camera.lookAt(0, 0, 0);
  }, [camera, progress, sceneIndex, cameraPreset]);

  const nodes = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + sceneIndex * 0.37;
      const r = 1.6 + ((i + sceneIndex) % 3) * 0.75;
      arr.push([Math.cos(a) * r, ((i % 5) - 2) * 0.55, Math.sin(a) * r * 0.65]);
    }
    return arr;
  }, [sceneIndex]);

  return (
    <>
      <color attach="background" args={["#FFFFFF"]} />
      <fog attach="fog" args={["#FFFFFF", 9, 18]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[5, 8, 6]} intensity={1.2} castShadow />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} color={CYAN} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.07} />
      </mesh>

      {kind === "satellite" && (
        <group rotation={[0.25, progress * 1.4 + sceneIndex * 0.5, 0]}>
          <mesh>
            <sphereGeometry args={[1.45, 48, 48]} />
            <meshStandardMaterial color={BLUE} roughness={0.35} metalness={0.1} />
          </mesh>
          <mesh>
            <sphereGeometry args={[1.48, 24, 24]} />
            <meshBasicMaterial color={CYAN} wireframe transparent opacity={0.28} />
          </mesh>
          {[0, 1, 2].map((s) => {
            const ang = progress * 2.2 + s * 2.09 + sceneIndex * 0.4;
            const rad = 2.35 + s * 0.32;
            return (
              <group key={s} position={[Math.cos(ang) * rad, (s - 1) * 0.45, Math.sin(ang) * rad]}>
                <mesh castShadow>
                  <boxGeometry args={[0.24, 0.14, 0.14]} />
                  <meshStandardMaterial color={TEAL} metalness={0.4} roughness={0.25} />
                </mesh>
                <mesh position={[0.28, 0, 0]}>
                  <boxGeometry args={[0.24, 0.02, 0.22]} />
                  <meshStandardMaterial color={CYAN} />
                </mesh>
                <mesh position={[-0.28, 0, 0]}>
                  <boxGeometry args={[0.24, 0.02, 0.22]} />
                  <meshStandardMaterial color={CYAN} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {kind === "fiber" && (
        <group>
          {[-1.1, -0.35, 0.35, 1.1].map((yOff, idx) => {
            const pulseX = -3.6 + ((progress * 7.2 + idx * 1.1) % 7.2);
            return (
              <group key={idx} position={[0, yOff, (idx - 1.5) * 0.35]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.045, 0.045, 7.6, 24]} />
                  <meshStandardMaterial color={BLUE} transparent opacity={0.28} />
                </mesh>
                <mesh position={[pulseX, 0, 0]}>
                  <sphereGeometry args={[0.13, 24, 24]} />
                  <meshStandardMaterial color={idx % 2 === 0 ? CYAN : TEAL} emissive={CYAN} emissiveIntensity={0.6} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {kind === "fiveg" && (
        <group position={[0, -0.4, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.28, 2.6, 6]} />
            <meshStandardMaterial color={BLUE} metalness={0.3} roughness={0.3} />
          </mesh>
          {[0.3, 0.6, 0.9].map((offset, i) => {
            const scale = 0.6 + ((progress * 2.4 + offset) % 2.4) * 1.4;
            const op = Math.max(0.05, 1 - scale / 3.8);
            return (
              <mesh key={i} position={[0, 1.45, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
                <torusGeometry args={[1, 0.025, 16, 64]} />
                <meshBasicMaterial color={i % 2 === 0 ? CYAN : TEAL} transparent opacity={op} />
              </mesh>
            );
          })}
        </group>
      )}

      {kind === "quantum" && (
        <group rotation={[0.45, progress * 1.2 + sceneIndex * 0.3, 0.2]}>
          {[-1.2, -0.4, 0.4, 1.2].map((x, ix) =>
            [-0.8, 0, 0.8].map((y, iy) =>
              [-0.6, 0.6].map((z, iz) => {
                const s = 0.09 + Math.sin(progress * Math.PI + ix + iy + iz) * 0.04;
                return (
                  <mesh key={`${ix}-${iy}-${iz}`} position={[x, y, z]} castShadow>
                    <octahedronGeometry args={[s, 1]} />
                    <meshStandardMaterial color={(ix + iy) % 2 === 0 ? BLUE : CYAN} roughness={0.2} />
                  </mesh>
                );
              })
            )
          )}
        </group>
      )}

      {kind === "verification" && (
        <group>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 2.8, 2.8]} />
            <meshStandardMaterial color={TEAL} transparent opacity={0.35} roughness={0.15} />
          </mesh>
          {[-0.8, 0, 0.8].map((y, i) => {
            const xPos = -2.8 + progress * 5.6;
            const passed = xPos > 0;
            return (
              <mesh key={i} position={[xPos, y, (i - 1) * 0.5]} castShadow>
                <dodecahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial color={passed ? TEAL : BLUE} />
              </mesh>
            );
          })}
        </group>
      )}

      {kind === "rollback" && (
        <group>
          {[0, 1, 2, 3, 4].map((step) => {
            const forward = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
            const active = step / 4 <= forward;
            return (
              <mesh key={step} position={[(step - 2) * 1.25, active ? 0.25 : -0.15, 0]} castShadow>
                <boxGeometry args={[0.75, 0.75, 0.75]} />
                <meshStandardMaterial color={active ? CYAN : BLUE} transparent opacity={active ? 0.95 : 0.35} />
              </mesh>
            );
          })}
        </group>
      )}

      {kind === "cyber" && (
        <group rotation={[0.2, progress * 1.1, 0]}>
          <mesh>
            <icosahedronGeometry args={[1.65, 1]} />
            <meshBasicMaterial color={BLUE} wireframe transparent opacity={0.45} />
          </mesh>
          <mesh scale={0.75 + progress * 0.2}>
            <icosahedronGeometry args={[1.05, 2]} />
            <meshStandardMaterial color={TEAL} roughness={0.25} />
          </mesh>
        </group>
      )}

      {kind === "residency" && (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.1, 0.05, 20, 80]} />
            <meshStandardMaterial color={BLUE} />
          </mesh>
          {nodes.slice(0, 10).map((pos, idx) => {
            const clampScale = Math.min(1, 0.4 + progress * 0.6);
            return (
              <mesh
                key={idx}
                position={[pos[0] * 0.65 * clampScale, pos[1] * 0.5, pos[2] * 0.65 * clampScale]}
                castShadow
              >
                <sphereGeometry args={[0.16, 20, 20]} />
                <meshStandardMaterial color={idx % 2 === 0 ? TEAL : CYAN} />
              </mesh>
            );
          })}
        </group>
      )}

      {kind === "selfheal" && (
        <group>
          {[-1.5, 0, 1.5].map((x, idx) => {
            const gap = idx === 1 ? (1 - Math.min(1, progress * 1.4)) * 0.85 : 0;
            return (
              <mesh key={idx} position={[x, gap, 0]} castShadow>
                <cylinderGeometry args={[0.38, 0.38, 0.28, 32]} />
                <meshStandardMaterial color={gap > 0.05 ? CYAN : TEAL} />
              </mesh>
            );
          })}
        </group>
      )}

      {kind === "multiagent" && (
        <group>
          {nodes.slice(0, 8).map((pos, i) => {
            const morph = 0.7 + progress * 0.45;
            return (
              <mesh key={i} position={[pos[0] * morph, pos[1] * morph, pos[2] * morph]} castShadow>
                <sphereGeometry args={[0.22, 24, 24]} />
                <meshStandardMaterial color={i % 3 === 0 ? BLUE : i % 3 === 1 ? CYAN : TEAL} />
              </mesh>
            );
          })}
        </group>
      )}

      {kind === "core" && (
        <group rotation={[0.3, progress * 1.3 + sceneIndex * 0.4, 0.1]}>
          <mesh castShadow>
            <torusKnotGeometry args={[1.15, 0.28, 128, 24]} />
            <meshStandardMaterial color={BLUE} roughness={0.25} metalness={0.15} />
          </mesh>
        </group>
      )}
    </>
  );
};

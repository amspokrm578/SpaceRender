import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import type { DesignOutputs, PayloadType } from "@/lib/spacecraft-types";
import * as THREE from "three";

function SpacecraftModel({ outputs, payloadType }: { outputs: DesignOutputs; payloadType: PayloadType }) {
  const [bx, by, bz] = outputs.busSize;
  const panelScale = outputs.solarPanelScale;

  const busColor = "#3b82f6";
  const panelColor = "#1e3a5f";
  const payloadColor = payloadType === "optical" ? "#06b6d4" : payloadType === "radar" ? "#f59e0b" : "#8b5cf6";

  return (
    <group>
      {/* Bus */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[bx, by, bz]} />
        <meshStandardMaterial color={busColor} metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Solar Panel Left */}
      <mesh position={[-(bx / 2 + panelScale * 0.6), 0, 0]}>
        <boxGeometry args={[panelScale * 1.2, 0.02, bz * 0.9]} />
        <meshStandardMaterial color={panelColor} metalness={0.8} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* Solar Panel Right */}
      <mesh position={[bx / 2 + panelScale * 0.6, 0, 0]}>
        <boxGeometry args={[panelScale * 1.2, 0.02, bz * 0.9]} />
        <meshStandardMaterial color={panelColor} metalness={0.8} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>

      {/* Panel connectors */}
      <mesh position={[-(bx / 2 + 0.05), 0, 0]}>
        <boxGeometry args={[0.1, 0.04, 0.08]} />
        <meshStandardMaterial color="#888" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[bx / 2 + 0.05, 0, 0]}>
        <boxGeometry args={[0.1, 0.04, 0.08]} />
        <meshStandardMaterial color="#888" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Payload */}
      {payloadType === "optical" && (
        <mesh position={[0, -(by / 2 + 0.15), 0]}>
          <cylinderGeometry args={[0.15, 0.2, 0.3, 16]} />
          <meshStandardMaterial color={payloadColor} metalness={0.4} roughness={0.4} />
        </mesh>
      )}
      {payloadType === "radar" && (
        <mesh position={[0, by / 2 + 0.08, 0]}>
          <boxGeometry args={[bx * 0.8, 0.06, bz * 0.6]} />
          <meshStandardMaterial color={payloadColor} metalness={0.5} roughness={0.3} />
        </mesh>
      )}
      {payloadType === "comms" && (
        <mesh position={[0, by / 2 + 0.2, 0]}>
          <sphereGeometry args={[0.2, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={payloadColor} metalness={0.3} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

interface Props {
  outputs: DesignOutputs;
  payloadType: PayloadType;
}

export function SpacecraftViewer({ outputs, payloadType }: Props) {
  return (
    <div className="w-full h-[400px] rounded-xl bg-card border border-border overflow-hidden">
      <Canvas>
        <PerspectiveCamera makeDefault position={[3, 2, 3]} fov={40} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <directionalLight position={[-3, -2, -1]} intensity={0.3} />
        <SpacecraftModel outputs={outputs} payloadType={payloadType} />
        <OrbitControls enablePan enableZoom enableRotate autoRotate autoRotateSpeed={1} />
      </Canvas>
    </div>
  );
}

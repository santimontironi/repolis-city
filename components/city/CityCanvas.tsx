"use client";

import { useRef, type ComponentRef } from "react";
import { Canvas } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import { setConsoleFunction } from "three";
import Buildings from "@/components/city/Buildings";
import Districts from "@/components/city/Districts";
import DistrictLabels from "@/components/city/DistrictLabels";
import DistrictOutlines from "@/components/city/DistrictOutlines";
import Ground from "@/components/city/Ground";
import BuildingOutline from "@/components/city/BuildingOutline";
import FolderFocus from "@/components/city/FolderFocus";
import KeyboardMovement from "@/components/city/KeyboardMovement";
import { useCityStore } from "@/store/cityStore";

const BACKGROUND = "#0b0f14";

// R3F 9 crea un THREE.Clock interno, deprecado desde three r183: se calla solo ese aviso, el resto pasa igual.
// ponytail: sacar cuando R3F use THREE.Timer.
setConsoleFunction((type, message, ...params) => {
  if (typeof message === "string" && message.includes("Clock: This module has been deprecated")) return;
  console[type as "log" | "warn" | "error"](message, ...params);
});

export default function CityCanvas() {
  const world = useCityStore((s) => s.city?.world);
  const controlsRef = useRef<ComponentRef<typeof MapControls>>(null);
  if (!world) return null;

  // Cámara, niebla y límites se escalan con el mundo, que crece con la cantidad de archivos.
  const size = Math.max(world.w, world.d);

  return (
    <Canvas
      dpr={[1, 2]}
      // Conserva el último frame para que la captura (ScreenshotButton) no salga en negro.
      gl={{ preserveDrawingBuffer: true }}
      camera={{ position: [size * 0.6, size * 0.55, size * 0.6], fov: 45, near: 0.1, far: size * 10 }}
      className="touch-none"
      // Click en el vacío (fuera de la ciudad): baja la carpeta elevada.
      onPointerMissed={() => useCityStore.setState({ raisedPath: null })}
    >
      <color attach="background" args={[BACKGROUND]} />
      <fog attach="fog" args={[BACKGROUND, size * 1.2, size * 3.5]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[size * 0.5, size, size * 0.3]} intensity={1.8} />
      <Ground />
      <Districts />
      <DistrictOutlines />
      <Buildings />
      <BuildingOutline target="selectedIndex" color="#e8ecf1" />
      <BuildingOutline target="hoveredIndex" color="#8a94a3" />
      <DistrictLabels />
      {/* Arrastrar con el izquierdo desplaza y con el derecho rota; maxPolarAngle evita meterse bajo el piso. */}
      <MapControls
        ref={controlsRef}
        makeDefault
        enableDamping
        rotateSpeed={0.5}
        maxPolarAngle={Math.PI / 2.2}
        minDistance={2}
        maxDistance={size * 2.5}
      />
      <KeyboardMovement controls={controlsRef} />
      <FolderFocus controls={controlsRef} />
    </Canvas>
  );
}

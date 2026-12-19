"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { BoxGeometry, Color, Object3D, type InstancedMesh } from "three";
import { config } from "@/lib/config";
import { inside, liftOf, raise } from "@/lib/raise";
import type { District } from "@/lib/validations/city";
import { useCityStore } from "@/store/cityStore";

const geometry = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
// Tonos oscuros alternados por nivel, para distinguir un barrio del que lo contiene.
const EVEN_LEVEL = new Color("#151b23");
const ODD_LEVEL = new Color("#1f2732");
const HOVER = new Color("#2a4670"); // tono del acento, apagado para que no compita con los edificios
export const DIM = 0.35; // cuánto brillo conserva lo que queda fuera de la carpeta elevada
const dummy = new Object3D();
const color = new Color();

// Color de cada plataforma: pintada si está bajo el puntero, oscurecida si hay otra carpeta elevada.
function paint(mesh: InstancedMesh, districts: District[]) {
  const { hoveredPath, raisedPath } = useCityStore.getState();
  districts.forEach((district, i) => {
    color.copy(district.path === hoveredPath ? HOVER : district.level % 2 === 0 ? EVEN_LEVEL : ODD_LEVEL);
    if (raisedPath && !inside(district.path, raisedPath)) color.multiplyScalar(DIM);
    mesh.setColorAt(i, color);
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

function writeMatrices(mesh: InstancedMesh, districts: District[]) {
  districts.forEach((district, i) => {
    dummy.position.set(district.x, district.y + liftOf(district.path), district.z);
    dummy.scale.set(district.w, config.LAYOUT.SLAB_H, district.d);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere(); // para que el click siga encontrando a la carpeta elevada
}

export default function Districts() {
  const districts = useCityStore((s) => s.city?.districts);
  const meshRef = useRef<InstancedMesh>(null);
  const raiseFrame = useRef(raise.frame);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || !districts) return;
    writeMatrices(mesh, districts);
    paint(mesh, districts);
  }, [districts]);

  // Hover y carpeta elevada se repintan por fuera de React, como el hover de los edificios.
  useEffect(
    () =>
      useCityStore.subscribe((state, prev) => {
        const mesh = meshRef.current;
        if (!mesh || !state.city || (state.hoveredPath === prev.hoveredPath && state.raisedPath === prev.raisedPath)) return;
        paint(mesh, state.city.districts);
      }),
    [],
  );

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh || !districts || raiseFrame.current === raise.frame) return;
    raiseFrame.current = raise.frame;
    writeMatrices(mesh, districts);
  });

  if (!districts) return null;

  // Click en una carpeta: la eleva, o la baja si ya estaba elevada. La raíz baja cualquier carpeta.
  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation(); // el primer impacto es la plataforma de más arriba: la carpeta más profunda
    if (event.delta > 4 || event.instanceId === undefined || !districts) return; // fue un arrastre de la cámara
    const district = districts[event.instanceId];
    const { raisedPath } = useCityStore.getState();
    const path = district.level === 0 || district.path === raisedPath ? null : district.path;
    useCityStore.setState({ raisedPath: path });
  }

  // La raíz no se pinta: es el piso de toda la ciudad.
  function handleMove(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    if (event.instanceId === undefined || !districts) return;
    const district = districts[event.instanceId];
    const path = district.level === 0 ? null : district.path;
    document.body.style.cursor = path ? "pointer" : "";
    if (useCityStore.getState().hoveredPath !== path) useCityStore.setState({ hoveredPath: path });
  }

  function handleOut() {
    document.body.style.cursor = "";
    useCityStore.setState({ hoveredPath: null });
  }

  return (
    <instancedMesh key={districts.length} ref={meshRef} args={[geometry, undefined, districts.length]}
      onClick={handleClick}
      onPointerMove={handleMove}
      onPointerOut={handleOut}
    >
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

"use client";

import { useEffect, useMemo } from "react";
import { BoxGeometry, EdgesGeometry } from "three";
import { useCityStore } from "@/store/cityStore";

const THICKNESS = 0.6;
// Borde del piso alrededor de la ciudad, en proporción al mundo con un mínimo, para que se note en cualquier tamaño.
const MARGIN_RATIO = 0.04;
const MIN_MARGIN = 4;

// Piso de toda la ciudad: una base apenas más clara que el fondo, con su contorno, que enmarca el plano.
export default function Ground() {
  const world = useCityStore((s) => s.city?.world);

  const { box, edges } = useMemo(() => {
    const margin = Math.max(Math.max(world?.w ?? 0, world?.d ?? 0) * MARGIN_RATIO, MIN_MARGIN);
    // Origen arriba: la cara superior queda en y = 0, justo debajo de la plataforma raíz.
    const geometry = new BoxGeometry((world?.w ?? 0) + margin * 2, THICKNESS, (world?.d ?? 0) + margin * 2).translate(0, -THICKNESS / 2, 0);
    return { box: geometry, edges: new EdgesGeometry(geometry) };
  }, [world]);

  useEffect(
    () => () => {
      box.dispose();
      edges.dispose();
    },
    [box, edges],
  );

  if (!world) return null;

  return (
    <>
      {/* Click en el borde del piso: es afuera de toda carpeta, baja la elevada. Un arrastre no cuenta. */}
      <mesh geometry={box} onClick={(event) => event.delta <= 4 && useCityStore.setState({ raisedPath: null })}>
        <meshStandardMaterial color="#10161e" roughness={1} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#64748b" />
      </lineSegments>
    </>
  );
}

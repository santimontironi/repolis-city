"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BoxGeometry, EdgesGeometry, type LineSegments } from "three";
import { liftOf, raise } from "@/lib/raise";
import { useCityStore, type CityState } from "@/store/cityStore";

// Mismo origen en la base que los edificios, para poder copiar su posición y escala.
const edges = new EdgesGeometry(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
// Apenas más grande que el edificio, así las líneas no se mezclan con sus caras.
const MARGIN = 1.08;

type BuildingOutlineProps = {
  target: "hoveredIndex" | "selectedIndex"; // qué edificio marca: el del puntero o el seleccionado
  color: string;
};

// Ubica el contorno sobre el edificio que marca `target`, o lo oculta si no hay ninguno.
function place(line: LineSegments | null, state: CityState, target: BuildingOutlineProps["target"]) {
  if (!line) return;
  const index = state[target];
  const building = index === null ? undefined : state.city?.buildings[index];
  line.visible = building !== undefined;
  if (!building) return;
  line.position.set(building.x, building.y + liftOf(building.path), building.z);
  line.scale.set(building.w * MARGIN, building.h * 1.02, building.w * MARGIN);
}

// Contorno de un edificio. Se mueve por fuera de React (suscripción al store), sin re-renderizar la escena.
export default function BuildingOutline({ target, color }: BuildingOutlineProps) {
  const ref = useRef<LineSegments>(null);
  const raiseFrame = useRef(raise.frame);

  useEffect(() => {
    place(ref.current, useCityStore.getState(), target);
    return useCityStore.subscribe((state, prev) => {
      if (state[target] !== prev[target] || state.city !== prev.city) place(ref.current, state, target);
    });
  }, [target]);

  // Acompaña al edificio mientras su carpeta sube o baja.
  useFrame(() => {
    if (raiseFrame.current === raise.frame) return;
    raiseFrame.current = raise.frame;
    place(ref.current, useCityStore.getState(), target);
  });

  return (
    <lineSegments ref={ref} geometry={edges} visible={false}>
      <lineBasicMaterial color={color} />
    </lineSegments>
  );
}

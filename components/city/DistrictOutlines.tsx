"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { config } from "@/lib/config";
import { liftOf, raise } from "@/lib/raise";
import type { District } from "@/lib/validations/city";
import { useCityStore } from "@/store/cityStore";

// Más marcado arriba en la jerarquía y más sutil adentro, para que se lea qué carpeta contiene a cuál.
const STRONG = "#64748b"; // raíz y carpetas de la raíz
const SUBTLE = "#475569"; // subcarpetas

// Los 4 lados del rectángulo superior de cada barrio, como pares de puntos para LineSegments.
function points(districts: District[]) {
  const points: number[] = [];
  for (const { x, z, w, d, y, path } of districts) {
    const top = y + liftOf(path) + config.LAYOUT.SLAB_H + 0.01; // apenas arriba de la plataforma, para que no parpadee con ella
    const [x0, x1, z0, z1] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
    points.push(x0, top, z0, x1, top, z0, x1, top, z0, x1, top, z1, x1, top, z1, x0, top, z1, x0, top, z1, x0, top, z0);
  }
  return points;
}

function rectangles(districts: District[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points(districts), 3));
  return geometry;
}

// Mientras una carpeta sube o baja se reescriben los puntos en el mismo buffer (la cantidad no cambia).
function update(geometry: BufferGeometry, districts: District[]) {
  const position = geometry.getAttribute("position");
  (position.array as Float32Array).set(points(districts));
  position.needsUpdate = true;
}

// Recuadro de cada carpeta. Dos LineSegments en total (fuerte y sutil), no uno por barrio.
export default function DistrictOutlines() {
  const districts = useCityStore((s) => s.city?.districts);

  const raiseFrame = useRef(raise.frame);

  const { strong, subtle, strongDistricts, subtleDistricts } = useMemo(() => {
    const all = districts ?? [];
    const strongDistricts = all.filter((d) => d.level <= 1);
    const subtleDistricts = all.filter((d) => d.level > 1);
    return { strong: rectangles(strongDistricts), subtle: rectangles(subtleDistricts), strongDistricts, subtleDistricts };
  }, [districts]);

  useEffect(
    () => () => {
      strong.dispose();
      subtle.dispose();
    },
    [strong, subtle],
  );

  useFrame(() => {
    if (raiseFrame.current === raise.frame) return;
    raiseFrame.current = raise.frame;
    update(strong, strongDistricts);
    update(subtle, subtleDistricts);
  });

  return (
    <>
      <lineSegments geometry={strong}>
        <lineBasicMaterial color={STRONG} />
      </lineSegments>
      <lineSegments geometry={subtle}>
        <lineBasicMaterial color={SUBTLE} />
      </lineSegments>
    </>
  );
}

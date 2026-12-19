"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import type { Mesh } from "three";
import { byDepth, config, labelOnFront, labelStrip } from "@/lib/config";
import { liftOf, raise } from "@/lib/raise";
import { useCityStore } from "@/store/cityStore";

const { SLAB_H, PADDING_OUTER } = config.LAYOUT;
// Proporción de la franja que ocupa el alto del texto: el resto queda de aire con el nombre vecino.
const TEXT_HEIGHT = 0.65;
// Estimación del ancho de un carácter respecto del tamaño de fuente, solo para decidir si cortar con "…".
// El tamaño final no depende de esto: se ajusta midiendo el texto real (onSync).
const CHAR_WIDTH = 0.6;
// Tamaño mínimo legible: si el nombre no entra a este tamaño, se corta con "…" en vez de achicarse más.
const MIN_FONT = 1.2;

type TroikaText = Mesh & { textRenderInfo?: { blockBounds: [number, number, number, number] } };

// Nombre que entra en `length` a `fontSize`, cortado con "…" si hace falta.
function fit(name: string, length: number, fontSize: number) {
  const maxChars = Math.floor(length / (fontSize * CHAR_WIDTH));
  return name.length <= maxChars ? name : `${name.slice(0, Math.max(maxChars - 1, 1))}…`;
}

// Nombre de cada carpeta, en la franja que el layout le reserva sobre su lado largo.
export default function DistrictLabels() {
  const districts = useCityStore((s) => s.city?.districts);
  const meshes = useRef<(Mesh | null)[]>([]);
  const raiseFrame = useRef(raise.frame);

  const labels = useMemo(
    () =>
      (districts ?? [])
        .filter((district) => district.level >= 1)
        .map((district) => {
          const { x, z, w, d, y, level } = district;
          const strip = labelStrip(level, w, d);
          const margin = byDepth(PADDING_OUTER, level);
          const onFront = labelOnFront(w, d);
          const length = (onFront ? w : d) - margin * 2;
          const fontSize = Math.max(strip * TEXT_HEIGHT, MIN_FONT);
          const top = y + SLAB_H + 0.02;
          return {
            district,
            fontSize,
            length,
            height: strip * TEXT_HEIGHT,
            text: fit(district.name, length, Math.max(Math.min(fontSize, length / (district.name.length * CHAR_WIDTH)), MIN_FONT)),
            // Al frente se lee de izquierda a derecha; al costado, de adelante hacia atrás (como el lomo de un libro).
            position: (onFront
              ? [x - w / 2 + margin, top, z + d / 2 - strip / 2]
              : [x - w / 2 + strip / 2, top, z + d / 2 - margin]) as [number, number, number],
            rotation: (onFront ? [-Math.PI / 2, 0, 0] : [-Math.PI / 2, 0, Math.PI / 2]) as [number, number, number],
          };
        }),
    [districts],
  );

  // Cada nombre sube o baja con su carpeta.
  useFrame(() => {
    if (raiseFrame.current === raise.frame) return;
    raiseFrame.current = raise.frame;
    labels.forEach(({ district, position }, i) => meshes.current[i]?.position.setY(position[1] + liftOf(district.path)));
  });

  return labels.map(({ district, fontSize, length, height, text, position, rotation }, i) => (
    <Text
      key={district.path}
      ref={(mesh: Mesh | null) => {
        meshes.current[i] = mesh;
      }}
      position={position}
      rotation={rotation}
      fontSize={fontSize}
      anchorX="left"
      anchorY="middle"
      color={district.level === 1 ? "#e8ecf1" : "#aab3bf"}
      // Ya armado el texto, se mide su caja real y se achica para que entre en su franja: nunca la desborda.
      onSync={(mesh: TroikaText) => {
        const bounds = mesh.textRenderInfo?.blockBounds;
        if (!bounds) return;
        const [minX, minY, maxX, maxY] = bounds;
        mesh.scale.setScalar(Math.min(1, length / (maxX - minX), height / (maxY - minY)));
      }}
      // Como las etiquetas de un mapa, se dibujan encima de todo: ni los edificios ni las subcarpetas las tapan.
      renderOrder={1}
      material-depthTest={false}
      material-depthWrite={false}
    >
      {text}
    </Text>
  ));
}

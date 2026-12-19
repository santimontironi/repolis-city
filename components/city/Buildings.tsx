"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { BoxGeometry, Color, Object3D, type InstancedMesh } from "three";
import { computeHeat } from "@/lib/analysis/heat";
import { heatColor, languageColor } from "@/lib/colors";
import { inside, liftOf, raise } from "@/lib/raise";
import { DIM } from "@/components/city/Districts";
import type { Building } from "@/lib/validations/city";
import { useCityStore } from "@/store/cityStore";

// Origen en la base: así la escala en Y hace crecer el edificio hacia arriba desde su barrio.
const geometry = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
const GROW_MS = 800;
// Se aclara en luminosidad (HSL) y no mezclando con blanco: así el edificio conserva su color de calor o lenguaje.
const SELECTED_LIGHTEN = 0.12;
const HOVER_LIGHTEN = 0.08;
const dummy = new Object3D();
const color = new Color();

// Pinta una instancia con su color base, aclarado si el puntero está encima.
function paint(mesh: InstancedMesh, baseColors: Color[], index: number, hovered: boolean) {
  const base = baseColors[index];
  if (!base) return; // el índice puede ser de la ciudad anterior
  color.copy(base);
  if (hovered) color.offsetHSL(0, 0, HOVER_LIGHTEN);
  mesh.setColorAt(index, color);
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

function writeMatrices(mesh: InstancedMesh, buildings: Building[], growth: number) {
  buildings.forEach((building, i) => {
    dummy.position.set(building.x, building.y + liftOf(building.path), building.z);
    // Escala 0 rompe la matriz: se usa un mínimo casi invisible.
    dummy.scale.set(building.w, Math.max(building.h * growth, 0.001), building.w);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  // El raycast del hover usa la esfera envolvente: hay que recalcularla cuando cambian las instancias.
  mesh.computeBoundingSphere();
}

export default function Buildings() {
  const buildings = useCityStore((s) => s.city?.buildings);
  const liveCommits = useCityStore((s) => s.liveCommits);
  const colorMode = useCityStore((s) => s.colorMode);
  const selectedIndex = useCityStore((s) => s.selectedIndex);
  const raisedPath = useCityStore((s) => s.raisedPath);
  const meshRef = useRef<InstancedMesh>(null);
  const growStart = useRef<number | null>(null);
  const hasGrown = useRef(false);
  const baseColors = useRef<Color[]>([]);
  const raiseFrame = useRef(raise.frame);

  // El heat se recalcula en el cliente con los commits en vivo, así los edificios se colorean durante el análisis.
  const heat = useMemo(
    () => computeHeat(buildings?.map((building, i) => liveCommits[i] ?? building.commits) ?? []),
    [buildings, liveCommits],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || !buildings) return;
    // Solo la primera ciudad crece animada: el reemplazo por los datos finales no se vuelve a animar.
    const animate = !hasGrown.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hasGrown.current = true;
    growStart.current = animate ? performance.now() : null;
    writeMatrices(mesh, buildings, animate ? 0 : 1);
  }, [buildings]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || !buildings) return;
    baseColors.current = buildings.map((building, i) => {
      const base = colorMode === "heat" ? heatColor(heat[i], new Color()) : new Color(languageColor(building.ext));
      if (i === selectedIndex) base.offsetHSL(0, 0, SELECTED_LIGHTEN);
      if (raisedPath && !inside(building.path, raisedPath)) base.multiplyScalar(DIM); // destaca la carpeta elevada
      mesh.setColorAt(i, base);
      return base;
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    const { hoveredIndex } = useCityStore.getState();
    if (hoveredIndex !== null) paint(mesh, baseColors.current, hoveredIndex, true);
  }, [buildings, heat, colorMode, selectedIndex, raisedPath]);

  // El hover se pinta por fuera de React: suscribirse con un selector re-renderizaría la escena en cada movimiento.
  useEffect(
    () =>
      useCityStore.subscribe((state, prev) => {
        const mesh = meshRef.current;
        if (!mesh || state.hoveredIndex === prev.hoveredIndex) return;
        if (prev.hoveredIndex !== null) paint(mesh, baseColors.current, prev.hoveredIndex, false);
        if (state.hoveredIndex !== null) paint(mesh, baseColors.current, state.hoveredIndex, true);
      }),
    [],
  );

  useFrame(() => {
    const mesh = meshRef.current;
    const current = useCityStore.getState().city?.buildings;
    // Se reescriben las matrices solo mientras crecen o mientras sube o baja una carpeta.
    if (!mesh || !current || (growStart.current === null && raiseFrame.current === raise.frame)) return;
    raiseFrame.current = raise.frame;
    const t = growStart.current === null ? 1 : Math.min((performance.now() - growStart.current) / GROW_MS, 1);
    writeMatrices(mesh, current, 1 - (1 - t) ** 3); // ease-out cúbico
    if (t === 1) growStart.current = null;
  });

  if (!buildings) return null;

  function handleMove(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    if (useCityStore.getState().hoveredIndex !== event.instanceId) {
      useCityStore.setState({ hoveredIndex: event.instanceId ?? null });
    }
  }

  function handleOut() {
    document.body.style.cursor = "";
    useCityStore.setState({ hoveredIndex: null });
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    if (event.delta > 4) return; // fue un arrastre de la cámara, no un click
    const { city, raisedPath } = useCityStore.getState();
    const building = event.instanceId === undefined ? undefined : city?.buildings[event.instanceId];
    // Un edificio fuera de la carpeta elevada también es "afuera": se selecciona y la carpeta baja.
    const outside = raisedPath && building && !inside(building.path, raisedPath);
    useCityStore.setState({ selectedIndex: event.instanceId ?? null, ...(outside && { raisedPath: null }) });
  }

  return (
    <instancedMesh
      // La cantidad de instancias se fija al crear el mesh: si cambia, se crea uno nuevo.
      key={buildings.length}
      ref={meshRef}
      args={[geometry, undefined, buildings.length]}
      onPointerMove={handleMove}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}

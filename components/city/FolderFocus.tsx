"use client";

import { useEffect, useRef, type ComponentRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { MapControls } from "@react-three/drei";
import { Vector3 } from "three";
import { RAISE_H, RAISE_MS, raise } from "@/lib/raise";
import { useCityStore } from "@/store/cityStore";

type FolderFocusProps = {
  controls: RefObject<ComponentRef<typeof MapControls> | null>;
};

// Distancia de la cámara a la carpeta elevada, en proporción a su lado más largo.
const FRAMING = 1.5;
// Piso de esa distancia, en proporción al lado del mundo: evita meterse encima de las carpetas chicas.
const MIN_FRAMING = 0.4;
const fromCamera = new Vector3();
const toCamera = new Vector3();
const fromTarget = new Vector3();
const toTarget = new Vector3();

// Al cambiar `raisedPath` arranca la animación: la carpeta sube (o baja) y la cámara viaja a encuadrarla.
export default function FolderFocus({ controls }: FolderFocusProps) {
  const camera = useThree((s) => s.camera);
  const reducedMotion = useRef(false);

  useEffect(
    () =>
      useCityStore.subscribe((state, prev) => {
        const target = controls.current?.target;
        if (state.raisedPath === prev.raisedPath || !target) return;
        raise.previous = raise.path;
        raise.path = state.raisedPath;
        raise.t = 0;
        reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        fromCamera.copy(camera.position);
        fromTarget.copy(target);
        const district = state.city?.districts.find((d) => d.path === state.raisedPath);
        if (district && state.city) {
          const world = Math.max(state.city.world.w, state.city.world.d);
          // Se mantiene el ángulo de la cámara y solo cambia a qué mira y a qué distancia.
          toTarget.set(district.x, district.y + RAISE_H, district.z);
          toCamera
            .subVectors(camera.position, target)
            .setLength(Math.max(Math.max(district.w, district.d) * FRAMING, world * MIN_FRAMING))
            .add(toTarget);
        } else {
          // Al bajar, la cámara baja con la carpeta para no quedar mirando el aire.
          toTarget.copy(target).setY(target.y - RAISE_H);
          toCamera.copy(camera.position).setY(camera.position.y - RAISE_H);
        }
      }),
    [camera, controls],
  );

  useFrame((_, delta) => {
    const current = controls.current;
    if (raise.t === 1 || !current) return;
    raise.t = reducedMotion.current ? 1 : Math.min(raise.t + (delta * 1000) / RAISE_MS, 1);
    raise.frame++;
    const ease = 1 - (1 - raise.t) ** 3;
    camera.position.lerpVectors(fromCamera, toCamera, ease);
    current.target.lerpVectors(fromTarget, toTarget, ease);
    current.update();
  });

  return null;
}

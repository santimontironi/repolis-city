"use client";

import { useEffect, useRef, type ComponentRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { MapControls } from "@react-three/drei";
import { Vector3 } from "three";

type KeyboardMovementProps = {
  controls: RefObject<ComponentRef<typeof MapControls> | null>;
};

// Fracción de la distancia a la ciudad que se recorre por segundo.
const SPEED = 0.8;
const forward = new Vector3();
const right = new Vector3();
const move = new Vector3();

// WASD como en un juego: mueve la cámara sobre el plano, hacia donde está mirando.
export default function KeyboardMovement({ controls }: KeyboardMovementProps) {
  const camera = useThree((s) => s.camera);
  // event.code es la tecla física: funciona igual con cualquier distribución de teclado.
  const pressed = useRef(new Set<string>());

  useEffect(() => {
    const keys = pressed.current;
    const down = (event: KeyboardEvent) => keys.add(event.code);
    const up = (event: KeyboardEvent) => keys.delete(event.code);
    // Si la ventana pierde el foco con una tecla apretada, nunca llega su keyup: se limpian todas.
    const clear = () => keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);

  useFrame((_, delta) => {
    const keys = pressed.current;
    const target = controls.current?.target;
    if (keys.size === 0 || !target) return;

    // Adelante es hacia donde mira la cámara, pero sobre el piso: W no la hunde ni la eleva.
    camera.getWorldDirection(forward).setY(0).normalize();
    right.crossVectors(forward, camera.up).normalize();
    move.set(0, 0, 0);
    if (keys.has("KeyW")) move.add(forward);
    if (keys.has("KeyS")) move.sub(forward);
    if (keys.has("KeyD")) move.add(right);
    if (keys.has("KeyA")) move.sub(right);
    if (move.lengthSq() === 0) return;

    // La velocidad crece con la distancia: lejos se avanza rápido y cerca con precisión.
    move.normalize().multiplyScalar(camera.position.distanceTo(target) * SPEED * delta);
    camera.position.add(move);
    target.add(move);
    controls.current?.update();
  });

  return null;
}

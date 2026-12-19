// Animación de la carpeta elevada (§10.7). Vive fuera de React: la avanza FolderFocus y la leen los useFrame
// de la escena, que solo reescriben posiciones cuando `frame` cambió.
export const RAISE_H = 8; // cuánto sube la carpeta elevada
export const RAISE_MS = 600;

export const raise = {
  path: null as string | null, // carpeta que sube (o null)
  previous: null as string | null, // carpeta que baja
  t: 1, // progreso de 0 a 1
  frame: 0, // cambia en cada paso de la animación
};

// Si `path` es la carpeta o algo adentro de ella.
export function inside(path: string, folder: string | null) {
  return folder !== null && (path === folder || path.startsWith(`${folder}/`));
}

// Altura extra de un barrio o edificio en este momento de la animación.
export function liftOf(path: string) {
  const from = inside(path, raise.previous) ? RAISE_H : 0;
  const to = inside(path, raise.path) ? RAISE_H : 0;
  return from + (to - from) * (1 - (1 - raise.t) ** 3); // ease-out cúbico
}

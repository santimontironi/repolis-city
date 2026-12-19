import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import { byDepth, config, labelOnFront, labelStrip } from "@/lib/config";
import type { HierarchyRectangularNode } from "d3-hierarchy";
import type { HierarchyNode } from "@/lib/analysis/buildHierarchy";
import type { Building, District } from "@/lib/validations/city";

const { CELL, SLAB_H, MIN_H, MAX_H_MIN, MAX_H_MAX, FOOTPRINT, PADDING_OUTER, PADDING_INNER } = config.LAYOUT;

// Ubica barrios y edificios en el plano x/z, centrado en el origen. Los edificios salen con métricas en 0.
export function layout(root: HierarchyNode) {
  // Cada archivo vale 1: el área de un barrio depende de cuántos archivos tiene, no de cuánto pesan.
  const tree = hierarchy(root)
    .sum((node) => ("size" in node ? 1 : 0))
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)); // squarify da rectángulos más parejos ordenado

  // El mundo crece con la cantidad de archivos, para que los edificios midan parecido en cualquier repo.
  const side = Math.ceil(Math.sqrt(tree.value ?? 0)) * CELL;
  const nodes = treemap<HierarchyNode>()
    .tile(treemapSquarify)
    .size([side, side])
    .paddingInner((node) => byDepth(PADDING_INNER, node.depth))
    .paddingTop((node) => byDepth(PADDING_OUTER, node.depth))
    .paddingLeft((node) => edge(node, "left"))
    .paddingRight((node) => byDepth(PADDING_OUTER, node.depth))
    .paddingBottom((node) => edge(node, "front"))(tree);

  const leaves = nodes.leaves();
  const maxSize = Math.max(...leaves.map((leaf) => ("size" in leaf.data ? leaf.data.size : 0)));
  const maxH = Math.min(Math.max(side * 0.3, MAX_H_MIN), MAX_H_MAX);
  // Escala logarítmica: un archivo enorme no aplasta al resto. El || 1 evita dividir por 0 si todos pesan 0.
  const logMaxSize = Math.log(maxSize + 1) || 1;

  const districts: District[] = [];
  const buildings: Building[] = [];

  for (const node of nodes.descendants()) {
    const x = (node.x0 + node.x1) / 2 - side / 2;
    const z = (node.y0 + node.y1) / 2 - side / 2;
    const w = node.x1 - node.x0;
    const d = node.y1 - node.y0;

    if ("children" in node.data) {
      districts.push({ path: node.data.path, name: node.data.name, level: node.depth, x, z, w, d, y: node.depth * SLAB_H });
      continue;
    }

    const { path, name, size } = node.data;
    buildings.push({
      path,
      name,
      ext: extension(name),
      size,
      x,
      z,
      w: Math.min(w, d) * FOOTPRINT,
      h: MIN_H + ((maxH - MIN_H) * Math.log(size + 1)) / logMaxSize,
      y: node.depth * SLAB_H, // arriba de la plataforma del barrio padre, que está en depth - 1
      commits: 0,
      linesChanged: 0,
      topAuthors: [],
      authorsCount: 0,
      lastModified: null,
      heat: 0,
    });
  }

  return { world: { w: side, d: side }, districts, buildings };
}

// Cada carpeta reserva una franja para su nombre sobre su lado largo: al frente (borde +z, el que mira a la cámara)
// o a la izquierda. Ahí no hay edificios ni subcarpetas. d3 llama a esto con las medidas finales del barrio.
function edge(node: HierarchyRectangularNode<HierarchyNode>, side: "front" | "left") {
  const outer = byDepth(PADDING_OUTER, node.depth);
  const w = node.x1 - node.x0;
  const d = node.y1 - node.y0;
  return (side === "front") === labelOnFront(w, d) ? Math.max(labelStrip(node.depth, w, d), outer) : outer;
}

// "index.TS" → "ts"; sin punto o dotfile (".gitignore") → "".
function extension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

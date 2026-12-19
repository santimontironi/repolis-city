type FileLeaf = { name: string; path: string; size: number };
type Folder = { name: string; path: string; children: HierarchyNode[] };
export type HierarchyNode = Folder | FileLeaf;

// Árbol de carpetas a partir de las rutas: las carpetas salen de las rutas, así que nunca hay carpetas vacías.
export function buildHierarchy(files: { path: string; size: number }[]): Folder {
  const root: Folder = { name: "", path: "", children: [] };
  const folders = new Map<string, Folder>([["", root]]);

  for (const file of files) {
    const parts = file.path.split("/");
    let parent = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const path = parts.slice(0, i + 1).join("/");
      let folder = folders.get(path);
      if (!folder) {
        folder = { name: parts[i], path, children: [] };
        folders.set(path, folder);
        parent.children.push(folder);
      }
      parent = folder;
    }
    parent.children.push({ name: parts[parts.length - 1], path: file.path, size: file.size });
  }

  return root;
}

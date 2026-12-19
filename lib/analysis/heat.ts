// Percentil del churn de cada archivo entre los que tienen commits, en (0, 1]; sin commits → 0.
// Percentil y no commits / max: un único archivo extremo no deja a todos los demás del mismo color.
export function computeHeat(commits: number[]): number[] {
  const active = commits.filter((count) => count > 0).sort((a, b) => a - b);
  // commits → cuántos archivos activos tienen esa cantidad o menos. En los empates el Map
  // se queda con la última posición, así todos los empatados comparten el mismo percentil.
  const atOrBelow = new Map(active.map((count, i) => [count, i + 1]));
  return commits.map((count) => (count === 0 ? 0 : (atOrBelow.get(count) ?? 0) / active.length));
}

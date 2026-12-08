import sections from '../data/harmony-sections.json';

export const harmonySections = sections;
export type HarmonySection = (typeof harmonySections)[number];

export function getHarmonyNeighbors(id: string) {
  const index = harmonySections.findIndex(section => section.id === id);
  return {
    previous: index > 0 ? harmonySections[index - 1] : null,
    next: index >= 0 ? harmonySections[index + 1] ?? null : null,
  };
}

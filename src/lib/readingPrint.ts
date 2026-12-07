export type PrintSection = 'intro' | 'readings' | 'reflection';

export function getPrintSection(tag: string, text: string, current: PrintSection): PrintSection {
  if (tag !== 'H2') return current;
  const heading = text.trim().toLocaleLowerCase('pt-BR');
  if (heading === 'leituras') return 'readings';
  if (heading === 'reflexão') return 'reflection';
  return 'intro';
}

export function canPrintSections(readings: boolean, reflection: boolean): boolean {
  return readings || reflection;
}

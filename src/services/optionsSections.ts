export const sections = [
  { id: 'dictionaries', label: 'Offline dictionaries' },
  { id: 'vocabulary', label: 'Saved vocabulary' },
  { id: 'review', label: 'Review' },
] as const

export type SectionId = typeof sections[number]['id']

export function initialSection(hash: string): SectionId {
  return sections.find(section => hash === '#' + section.id)?.id ?? 'dictionaries'
}

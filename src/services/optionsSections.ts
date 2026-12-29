export const sections = [
  { id: 'dictionaries', label: 'Offline dictionaries' },
  { id: 'vocabulary', label: 'Saved vocabulary' },
  { id: 'review', label: 'Review' },
] as const

export type SectionId = typeof sections[number]['id']

export const optionsSections = [...sections, { id: 'backup', label: 'Backup & recovery' }] as const

export function initialSection(hash: string): typeof optionsSections[number]['id'] {
  return optionsSections.find(section => hash === '#' + section.id)?.id ?? 'dictionaries'
}

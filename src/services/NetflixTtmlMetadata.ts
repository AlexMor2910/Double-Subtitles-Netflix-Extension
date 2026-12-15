import { parseTTMLRoot, TTML_NS, XML_NS } from './TTMLParser'

const fields = ['movieID', 'packageID', 'textType', 'uuid'] as const
type CandidateField = typeof fields[number]

export interface NetflixTtmlMetadata {
  readonly languageCode: string | null
  readonly candidates: Partial<Record<CandidateField, string>>
  readonly conflicts: readonly CandidateField[]
  readonly publisherIssue?: 'Missing publisher metadata' | 'Publisher namespace mismatch' | 'Unsupported movieID location' | 'Missing movieID'
}

// Inspect names only when scoped extraction failed. Never use these nodes as identity sources.
function diagnoseMissingMovieId(head: Element | undefined, namespace: string, scoped: (Element | Attr)[]): NetflixTtmlMetadata['publisherIssue'] {
  const isField = (node: Element | Attr) => fields.some(field => field === node.localName)
  const known = scoped.filter(isField)
  if (known.some(node => node.localName === 'movieID' && node.namespaceURI === namespace)) return 'Missing movieID'
  const descendants = Array.from(head?.getElementsByTagName('*') ?? [])
  if (head && [head, ...descendants].some(node => node.hasAttributeNS(namespace, 'movieID')
      || (node.namespaceURI === namespace && node.localName === 'movieID'))) return 'Unsupported movieID location'
  if (known.some(node => node.localName === 'movieID') || (known.length && !known.some(node => node.namespaceURI === namespace))) {
    return 'Publisher namespace mismatch'
  }
  return known.length ? 'Missing movieID' : 'Missing publisher metadata'
}

// Namespace and field meanings must be confirmed against an authorized schema before use in a live identifier.
export function readNetflixTtmlMetadata(xml: string, metadataNamespace: string): NetflixTtmlMetadata {
  if (!metadataNamespace || metadataNamespace === TTML_NS || metadataNamespace === XML_NS) {
    throw new Error('A distinct metadata namespace is required')
  }
  const root = parseTTMLRoot(xml)
  const head = Array.from(root.children).find(child => child.namespaceURI === TTML_NS && child.localName === 'head')
  const containers = Array.from(head?.children ?? []).filter(child => child.namespaceURI === TTML_NS && child.localName === 'metadata')
  const attributeSources = [root, ...containers]
  const metadataFields = containers.flatMap(container => Array.from(container.children))
  const candidates: Partial<Record<CandidateField, string>> = {}
  const conflicts: CandidateField[] = []

  for (const field of fields) {
    const values = [
      ...attributeSources.map(element => element.getAttributeNS(metadataNamespace, field)),
      ...metadataFields.filter(child => child.namespaceURI === metadataNamespace && child.localName === field && child.childElementCount === 0)
        .map(child => child.textContent),
    ]
    const distinct = new Set(values.map(value => value?.trim()).filter((value): value is string => !!value))
    const [value] = distinct
    if (distinct.size > 1) conflicts.push(field)
    else if (value !== undefined) candidates[field] = value
  }

  const languageCode = root.getAttributeNS(XML_NS, 'lang')?.trim() || null
  if (!candidates.movieID && !conflicts.length) {
    const scoped = [...attributeSources.flatMap(element => Array.from(element.attributes)), ...metadataFields.filter(child => !child.childElementCount)]
    return { languageCode, candidates, conflicts, publisherIssue: diagnoseMissingMovieId(head, metadataNamespace, scoped) }
  }
  return { languageCode, candidates, conflicts }
}

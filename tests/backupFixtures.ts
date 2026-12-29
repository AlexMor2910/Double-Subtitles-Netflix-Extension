import { snapshot } from '../src/services/vocabulary'
import { newReview } from '../src/services/reviewState'
import { preview } from '../src/services/review'

export const createdAt = '2026-12-27T18:00:00.000Z'
export const now = Date.parse(createdAt)

export async function pair(i: number, word = ['Ähre', 'Árbol', 'Tree'][i % 3]!, definition = 'Example ' + i) {
  const language = ['de', 'es', 'en'][i % 3]!
  const entry = await snapshot(language, 'a'.repeat(64), word, {
    word, pos: 'noun', source: 'https://en.wiktionary.org/wiki/' + word, tags: [],
    senses: [{ tags: [], definitions: [definition], translations: [] }],
  })
  entry.id = 'a0000000-0000-4000-8000-' + i.toString(16).padStart(12, '0')
  entry.created = entry.updated = now - 31 * 86400000
  return { entry, review: newReview(entry) }
}

export async function mixed(n: number) {
  const entries = []
  const reviews = []
  for (let i = 0; i < n; i++) {
    const { entry, review } = await pair(i)
    entries.push(entry)
    if (i % 4 === 0) reviews.push(review)
    else if (i % 4 === 1) reviews.push(preview(review, now)[0]!.next)
    else if (i % 4 === 2) reviews.push(preview(review, now)[3]!.next)
    else {
      const mature = preview(review, now - 30 * 86400000)[3]!.next
      reviews.push(preview(mature, now)[0]!.next)
    }
  }
  return { entries, reviews }
}

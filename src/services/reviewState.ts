import type { Card } from 'ts-fsrs'
import type { SavedEntry } from './vocabulary'

export const schedulerVersion = 'FSRS-6.0/ts-fsrs@5.4.2/defaults-v1'
export interface Review {
  schema: 1
  scheduler: string
  id: string
  language: string
  revision: number
  bucket: 0 | 1 | 2
  // Due time for scheduled cards, creation time for ordering unreviewed cards.
  at: number
  memory?: Omit<Card, 'due' | 'last_review'> & { last_review: number }
}

export function newReview(entry: SavedEntry): Review {
  return { schema: 1, scheduler: schedulerVersion, id: entry.id, language: entry.language, revision: 0, bucket: 2, at: entry.created }
}

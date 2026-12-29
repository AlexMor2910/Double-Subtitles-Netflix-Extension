import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs'
import { sourceLocale } from './wordSegments'
import { schedulerVersion, type Review } from './reviewState'
import { validVocabularyId, validateSaved } from './vocabulary'
import { advance, read, requireIntent, transaction, type Intent } from './vocabularyStore'

const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: false })
export const grades = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const
const timestamp = (n: number) => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0
export class ReviewError extends Error {}

export function checked(r: Review) {
  if (r?.schema !== 1 || r.scheduler !== schedulerVersion) throw new ReviewError('Unsupported review version. Update the extension.')
  const m = r.memory
  const valid = m ? r.revision > 0 && m.reps === r.revision && natural(m.lapses) && m.lapses <= m.reps
    && [State.Learning, State.Review, State.Relearning].includes(m.state) && r.bucket === (m.state === State.Review ? 1 : 0)
    && natural(m.elapsed_days) && natural(m.scheduled_days) && m.scheduled_days <= 36500
    && (m.state === State.Review ? m.scheduled_days > 0 : m.scheduled_days === 0)
    && natural(m.learning_steps) && m.learning_steps <= (m.state === State.Learning ? 1 : 0)
    && Number.isFinite(m.stability) && m.stability > 0 && Number.isFinite(m.difficulty) && m.difficulty >= 1 && m.difficulty <= 10
    && timestamp(m.last_review) && m.last_review < r.at
    : m === undefined && r.revision === 0 && r.bucket === 2
  if (!valid || !natural(r.revision) || !timestamp(r.at) || !validVocabularyId(r.id) || typeof r.language !== 'string' || sourceLocale(r.language) !== r.language) {
    throw new ReviewError('Invalid review state. Progress was preserved. Check the extension version.')
  }
  return r
}

export function preview(r: Review, now: number) {
  checked(r)
  if (!timestamp(now) || (r.memory && r.at > now)) throw new ReviewError('Card is not due. Check your clock and reload the queue.')
  const card = r.memory ? { ...r.memory, due: new Date(r.at), last_review: new Date(r.memory.last_review) } : createEmptyCard(new Date(now))
  const choices = calculate(card, now)
  return grades.map(grade => {
    const { due, last_review, ...rest } = choices[grade].card
    const next = checked({
      ...r, revision: r.revision + 1, bucket: rest.state === State.Review ? 1 : 0,
      at: due.getTime(), memory: { ...rest, last_review: last_review!.getTime() },
    })
    return { grade, next, interval: interval(next.at - now) }
  })
}

function calculate(card: Card, now: number) {
  try {
    return scheduler.repeat(card, new Date(now))
  } catch {
    throw new ReviewError('Scheduling failed. Reload the queue and check the extension version.')
  }
}

function interval(ms: number) {
  const minutes = ms / 60000
  if (minutes < 60) return minutes + ' min'
  if (minutes < 1440) return Math.round(minutes / 6) / 10 + ' h'
  const days = minutes / 1440
  return days + (days === 1 ? ' day' : ' days')
}

export function rate(id: string, revision: number, grade: Grade, revealed: number, intent: Intent, clock = Date.now) {
  return transaction('readwrite', async (entries, reviews, ctx) => {
    try { requireIntent(intent, ctx.meta) }
    catch { throw new ReviewError('Learning data changed. Reload the queue before continuing.') }
    if (!validVocabularyId(id) || !natural(revision)) throw new ReviewError('Invalid review reference. Reload the queue.')
    if (!grades.includes(grade)) throw new ReviewError('Invalid rating. Choose a displayed rating.')
    const entry = await read(entries.get(id))
    if (!entry) throw new ReviewError('This word was removed. Reload the queue.')
    const current = checked(await read(reviews.get(id)))
    if (current.revision !== revision || current.language !== entry.language) throw new ReviewError('This card changed. Reload the queue before continuing.')
    const age = clock() - revealed
    if (age < 0 || age > 30000) throw new ReviewError('Preview expired. Refresh intervals before rating.')
    const choice = preview(current, revealed).find(c => c.grade === grade)!
    const meta = advance(ctx.meta)
    await read(reviews.put(choice.next))
    await read(ctx.store.put(meta, 'state'))
    return choice.next
  })
}

// One indexed head per category. Never read vocabulary for future or skipped cards.
export function queue(language: string, now: number) {
  return transaction('readonly', async (entries, reviews, ctx) => {
    const index = reviews.index(language ? 'language' : 'queue')
    const prefix = language ? [language] : []
    const range = (bucket: number, end: number) => IDBKeyRange.bound([...prefix, bucket, 0], [...prefix, bucket, end])
    const heads: (Review | undefined)[] = await Promise.all([0, 1, 2].map(bucket => read(index.get(range(bucket, Infinity)))))
    const [learning, review, fresh] = await Promise.all([0, 1, 2].map(bucket => read(index.count(range(bucket, bucket === 2 ? Infinity : now)))))
    const ordered = heads.filter((v): v is Review => v !== undefined).map(checked)
    const first = ordered.find(r => r.bucket === 2 || r.at <= now)
    const future = ordered.filter(r => r.bucket !== 2 && r.at > now).map(r => r.at)
    const counts = {
      learning: learning!, review: review!, due: learning! + review!, fresh: fresh!,
      hasVocabulary: ordered.length > 0 || await read(entries.count()) > 0,
      next: future.length ? Math.min(...future) : undefined,
    }
    if (!first) return { ...counts, item: undefined }
    const entry = validateSaved(await read(entries.get(first.id)))
    if (entry.language !== first.language) throw new ReviewError('Vocabulary and review languages differ. Check storage.')
    return { ...counts, item: { entry, review: first, intent: ctx.intent } }
  })
}

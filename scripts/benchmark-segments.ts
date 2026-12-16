import { performance } from 'node:perf_hooks'
import { segmentWords } from '../src/services/wordSegments.ts'

for (const [locale, text] of [
  ['de', "Wie geht's? Das ist ein E-Mail-Konto."],
  ['es', '¡Qué año tan extraño!\nLos niños están jugando. Él estaba comiéndolo.'],
  ['en', "I don't know. It's a well-known problem."],
  ['fr', 'L’été arrive.'], ['ja', '私は学生です。'], ['zh', '今天是星期五。'],
  ['ar', 'مرحبا بالعالم!  Hello, שלום! 👩‍🔬'],
]) {
  const sample = segmentWords(text, locale)
  const times = []
  for (let i = 0; i < 2000; i++) {
    const now = performance.now()
    segmentWords(text, locale)
    times.push(performance.now() - now)
  }
  times.sort((a, b) => a - b)
  console.log(locale, sample.filter(p => p.isWordLike).map(p => p.text).join('|'), 'ms median/p95/max',
    [999, 1899, 1999].map(i => times[i]!.toFixed(4)))
}

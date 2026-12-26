/* Compares what was heard with what had to be said. Written forms must not count as mistakes: « 9:30 » is « half past nine ». */
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const ORDINALS = { '1st': 'first', '2nd': 'second', '3rd': 'third', '4th': 'fourth', '5th': 'fifth' }
const number = (n) => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '') : String(n))
const hour = (h) => number(((h + 11) % 12) + 1)
function time(h, m) {
  if (m === 0) return hour(h)
  if (m === 15) return `quarter past ${hour(h)}`
  if (m === 30) return `half past ${hour(h)}`
  if (m === 45) return `quarter to ${hour(h + 1)}`
  if (m % 5) return `${hour(h)} ${number(m)}`
  return m < 30 ? `${number(m)} past ${hour(h)}` : `${number(60 - m)} to ${hour(h + 1)}`
}
/* Words that sound the same: nobody can hear the difference. */
const SAME = { tee: 'tea', t: 'tea', their: 'there', two: 'to', too: 'to', hear: 'here', four: 'for', hour: 'our', buy: 'by', bye: 'by', write: 'right', ok: 'okay' }

export function words(text) {
  return text
    .toLowerCase().replace(/[’‘`]/g, "'")
    .replace(/£(\d+)/g, '$1 pounds')
    .replace(/\b(\d{1,2})[:.](\d{2})\b/g, (_, h, m) => time(+h, +m))
    .replace(/\b[1-5](st|nd|rd|th)\b/g, (x) => ORDINALS[x] ?? x)
    .replace(/\b\d{1,2}\b/g, (n) => number(+n))
    .replace(/\bcan't\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
    .replace(/'d\b/g, ' would').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'s\b/g, ' is')
    .replace(/[^a-z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean)
}
const sound = (w) => SAME[w] ?? w

/** The expected words, each with « heard », and the words heard on top of them. */
export function compare(expected, heard) {
  const a = words(expected), b = words(heard)
  const best = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) best[i][j] = sound(a[i]) === sound(b[j]) ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
  const said = [], extra = []
  let i = 0, j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && sound(a[i]) === sound(b[j])) { said.push({ word: a[i], heard: true }); i++; j++ }
    else if (j >= b.length || (i < a.length && best[i + 1][j] >= best[i][j + 1])) said.push({ word: a[i++], heard: false })
    else extra.push(b[j++])
  }
  return { said, extra, same: !extra.length && said.every((w) => w.heard) }
}

/** `texts`: what the phone proposes, best first. One right proposal is enough: even a native voice gets « free, three » for « three ». */
export const understood = (item, texts) => texts.some((t) => compare(item.good, t).same)
/** `wrong`: said badly on purpose. Then the recognition is right when it does not propose the good sentence. Hearing nothing is never right. */
export const judge = (item, texts) => texts.some((t) => words(t).length) && understood(item, texts) !== Boolean(item.wrong)

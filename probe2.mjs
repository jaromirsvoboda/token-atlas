import { getEncoding } from 'js-tiktoken'
const enc = getEncoding('cl100k_base')
console.log('keys on instance:', Object.keys(enc))
// look for a decoder map id->bytes
for (const k of Object.keys(enc)) {
  const v = enc[k]
  const t = v instanceof Map ? 'Map('+v.size+')' : Array.isArray(v) ? 'Array('+v.length+')' : typeof v
  console.log('  ', k, '=>', t)
}
// try to find bytes for the partial emoji token 9468
const cand = enc.decoder ?? enc._decoder ?? null
console.log('has decoder?', !!cand)

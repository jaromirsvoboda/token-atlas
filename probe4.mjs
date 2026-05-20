import ranksCl from 'gpt-tokenizer/bpeRanks/cl100k_base'
const r = ranksCl?.default ?? ranksCl
const bytesOf = (id) => [...r[id]].map(c => c.charCodeAt(0))
// 🍓 = ids [9468,235,241], expect concat == [240,159,141,147]
for (const id of [9468,235,241,15339]) console.log(id, '->', JSON.stringify(bytesOf(id)))
const concat = [9468,235,241].flatMap(bytesOf)
console.log('concat 🍓 bytes:', JSON.stringify(concat), 'expected', JSON.stringify([...new TextEncoder().encode('🍓')]))
console.log('match:', JSON.stringify(concat) === JSON.stringify([...new TextEncoder().encode('🍓')]))
// is array length == vocab? any holes (special tokens)?
console.log('array length:', r.length)

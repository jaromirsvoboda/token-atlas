import o200k from 'gpt-tokenizer/encoding/o200k_base'
import fs from 'fs'
for (const f of process.argv.slice(2)) { const t=fs.readFileSync(f,'utf8'); console.log(f, t.length, o200k.encode(t,{disallowedSpecial:new Set()}).length) }

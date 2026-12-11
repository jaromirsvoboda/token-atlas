import o200k from 'gpt-tokenizer/encoding/o200k_base'
import cl100k from 'gpt-tokenizer/encoding/cl100k_base'
import llama from 'llama3-tokenizer-js'
const T={o200k:t=>o200k.encode(t,{disallowedSpecial:new Set()}).length,cl100k:t=>cl100k.encode(t,{disallowedSpecial:new Set()}).length,llama3:t=>llama.encode(t,{bos:false,eos:false}).length}
function report(title,items){console.log('\n## '+title);for(const [n,t] of Object.entries(items)){console.log(n.padEnd(36),String(t.length).padStart(6)+' chars',...Object.entries(T).map(([k,f])=>k+'='+f(t)))}}
const names=['Anna Novak','Ben Carter','Chloe Dubois','Dmitri Ivanov','Elena Rossi','Farid Haddad','Grace Kim','Hugo Meyer','Ines Costa','Jonas Berg','Kira Tanaka','Liam Walsh','Mia Svensson','Noah Fischer','Olga Petrova','Pavel Dvorak','Quinn Murphy','Rosa Lopez','Sam Okafor','Tara Singh']
const depts=['Engineering','Sales','Support','Finance']
const rows=names.map((n,i)=>({id:1001+i,name:n,email:n.toLowerCase().replace(' ','.')+'@example.com',department:depts[i%4],salary:52000+i*1873,active:i%5!==0,joined:`2023-${String(1+i%12).padStart(2,'0')}-${String(1+(i*7)%28).padStart(2,'0')}`}))
const keys=Object.keys(rows[0])
const J=JSON.stringify(rows,null,2), Jc=JSON.stringify(rows)
const Y=rows.map(r=>'- '+keys.map((k,j)=>(j?'  ':'')+k+': '+r[k]).join('\n')).join('\n')
const C=[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')
const MD=['| '+keys.join(' | ')+' |','|'+keys.map(()=>'---').join('|')+'|',...rows.map(r=>'| '+keys.map(k=>r[k]).join(' | ')+' |')].join('\n')
const w=keys.map(k=>Math.max(k.length,...rows.map(r=>String(r[k]).length)))
const pad=(r)=>'| '+keys.map((k,j)=>String(r[k]).padEnd(w[j])).join(' | ')+' |'
const MDp=[pad(Object.fromEntries(keys.map(k=>[k,k]))),'|'+w.map(x=>'-'.repeat(x+2)).join('|')+'|',...rows.map(pad)].join('\n')
const X='<employees>\n'+rows.map(r=>'  <employee>\n'+keys.map(k=>`    <${k}>${r[k]}</${k}>`).join('\n')+'\n  </employee>').join('\n')+'\n</employees>'
const TSV=C.replaceAll(',','\t')
report('20-row table',{'JSON pretty(2)':J,'JSON compact':Jc,'YAML list of maps':Y,'CSV':C,'TSV':TSV,'Markdown table':MD,'Markdown padded':MDp,'XML':X})
const cfg={service:{name:'checkout-api',version:'2.4.1',replicas:3,env:{LOG_LEVEL:'info',REGION:'eu-west-1',FEATURE_FLAGS:['new-cart','fast-pay','ab-test-7']},resources:{limits:{cpu:'500m',memory:'512Mi'},requests:{cpu:'250m',memory:'256Mi'}},healthcheck:{path:'/healthz',interval_seconds:10,timeout_seconds:2,retries:3},database:{host:'db.internal.example.com',port:5432,pool:{min:2,max:20},ssl:true},routes:[{path:'/cart',method:'GET',auth:true},{path:'/cart/items',method:'POST',auth:true},{path:'/pay',method:'POST',auth:true},{path:'/status',method:'GET',auth:false}]}}
function yaml(o,ind=0){const p='  '.repeat(ind);let s='';if(Array.isArray(o)){for(const v of o){if(typeof v==='object'){const l=yaml(v,ind+1).split('\n').filter(x=>x!=='');s+=p+'- '+l[0].trimStart()+'\n'+l.slice(1).map(x=>x+'\n').join('')}else s+=p+'- '+v+'\n'}return s}
for(const [k,v] of Object.entries(o)){if(v&&typeof v==='object')s+=p+k+':\n'+yaml(v,ind+1);else s+=p+k+': '+v+'\n'}return s}
function xml(o,ind=0){const p='  '.repeat(ind);let s='';for(const [k,v] of Object.entries(o)){if(Array.isArray(v))for(const it of v)s+=typeof it==='object'?`${p}<${k}>\n${xml(it,ind+1)}${p}</${k}>\n`:`${p}<${k}>${it}</${k}>\n`;else if(v&&typeof v==='object')s+=`${p}<${k}>\n${xml(v,ind+1)}${p}</${k}>\n`;else s+=`${p}<${k}>${v}</${k}>\n`}return s}
report('nested config',{'JSON pretty(2)':JSON.stringify(cfg,null,2),'JSON pretty(4)':JSON.stringify(cfg,null,4),'JSON compact':JSON.stringify(cfg),'YAML':yaml(cfg),'XML':xml(cfg)})
const text='Our Pricing\nStarter plan: $9 per month. Includes 3 projects and email support.\nPro plan: $29 per month. Includes unlimited projects and priority support.\nContact sales for enterprise pricing.'
const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Our Pricing | Acme</title>
<link rel="stylesheet" href="/assets/css/main.3f9a2c.css">
<script src="/assets/js/app.8d41b7.js" defer></script>
</head>
<body class="page page-pricing">
<header class="site-header"><nav class="nav"><a class="nav__link" href="/">Home</a><a class="nav__link nav__link--active" href="/pricing">Pricing</a></nav></header>
<main id="content" class="container">
<h1 class="title">Our Pricing</h1>
<div class="plans grid grid-cols-2 gap-4">
<section class="plan plan--starter" data-plan="starter"><h2 class="plan__name">Starter</h2><p class="plan__price"><span class="amount">$9</span> per month</p><ul class="plan__features"><li>3 projects</li><li>Email support</li></ul></section>
<section class="plan plan--pro" data-plan="pro"><h2 class="plan__name">Pro</h2><p class="plan__price"><span class="amount">$29</span> per month</p><ul class="plan__features"><li>Unlimited projects</li><li>Priority support</li></ul></section>
</div>
<p class="note">Contact <a href="/sales" class="link">sales</a> for enterprise pricing.</p>
</main>
</body>
</html>`
report('HTML page vs text (small synthetic page)',{'visible text':text,'raw HTML':html})
const card=i=>`<div class="relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow duration-200"><a href="/products/item-${i}" class="group block aspect-w-1 aspect-h-1"><img src="https://cdn.example.com/img/item-${i}.jpg" alt="Item ${i}" class="h-full w-full object-cover object-center"></a><div class="flex flex-1 flex-col space-y-2 p-4"><h3 class="text-sm font-medium text-gray-900">Item ${i}</h3><p class="text-base font-semibold text-gray-900">$${10+i}.00</p></div></div>`
const cards=Array.from({length:10},(_,i)=>card(i+1)).join('\n'), cardsT=Array.from({length:10},(_,i)=>`Item ${i+1}\n$${10+i+1}.00`).join('\n')
report('10 product cards, tailwind-style HTML vs visible text',{'visible text':cardsT,'raw HTML':cards})
const uuid='550e8400-e29b-41d4-a716-446655440000', b64=Buffer.from('The quick brown fox jumps over the lazy dog. 0123456789').toString('base64')
const hex='9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'
const url='https://www.example.com/products/category/shoes?utm_source=newsletter&utm_medium=email&utm_campaign=winter_sale_2026&ref=abc123def456'
const mis={'English words (51 chars)':'the quick brown fox jumps over the lazy dog today ok','UUID':uuid,'sha256 hex (64 chars)':hex,'base64 of 55-byte text':b64,'long URL with utm':url,'ISO date 2026-12-11':'2026-12-11','ISO timestamp':'2026-12-11T14:30:05.123Z','date "11 December 2026"':'11 December 2026','date 12/11/2026':'12/11/2026','unix ts 1797000605':'1797000605','phone +420 603 123 456':'+420 603 123 456','IPv4':'192.168.100.254'}
report('misc',mis)
console.log('\n## chars per token (o200k)');for(const [n,t] of Object.entries(mis))console.log(n.padEnd(36),(t.length/T.o200k(t)).toFixed(2))
const rb=Buffer.from(Array.from({length:1000},(_,i)=>(i*131+17)%256))
report('1000 bytes encoded',{'base64':rb.toString('base64'),'hex':rb.toString('hex')})
const plain='Here are three tips. First, sleep well. Second, drink water. Third, take breaks. This matters because focus drops fast.'
const fancy='## Tips\n\n**Here are three tips:**\n\n1. **Sleep well**\n2. **Drink water**\n3. **Take breaks**\n\n---\n\n> This matters because *focus* drops fast.'
report('markdown decoration',{plain,fancy})
report('whitespace',{'"Hello world"':'Hello world','"Hello world "':'Hello world ','"Hello world\\n\\n"':'Hello world\n\n'})
const show=t=>JSON.stringify(o200k.encode(t).map(i=>o200k.decode([i])))
console.log(show('The answer is: '), show('The answer is:'), show('The answer is: 42'))

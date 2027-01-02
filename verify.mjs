import fs from 'node:fs'
import assert from 'node:assert/strict'
const root='https://wardens.ca', read=file=>fs.readFileSync(file,'utf8')
const get=path=>read('dist'+path+(path.endsWith('/')?'index.html':''))
const production=get('/robots.txt').includes('Allow: /')
const sitemap=[...get('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort()
const seen=new Map(), eligible=[], titles=new Set(), descriptions=new Set()
const config=html=>JSON.parse(html.match(/id="page" type="application\/json">(.*?)<\/script>/)[1])
const paths=['en','fr'].flatMap(l=>Object.values(config(get('/'+l+'/')).urls))
const arrows=/[\u2190-\u21ff\u27a0-\u27bf\u27f0-\u27ff\u2900-\u297f\u2b00-\u2b11▲▼▶◀▸◂▴▾⌃⌄❮❯‹›«»]|&(?:[udlr]arr|[lr][as]quo);/iu
const css=get('/style.css')
assert.doesNotMatch(css,arrows)
assert.doesNotMatch(get('/planner.js'),arrows)
assert.doesNotMatch(css,/\.chev|rotate\(\s*45deg\)|select\s*\{[^}]*data:image\/svg/i)
assert.match(css,/select\s*\{[^}]*appearance:\s*none/)
assert.match(css,/summary\s*\{[^}]*list-style:\s*none/)
assert.match(css,/::-webkit-details-marker\s*\{[^}]*display:\s*none/)
assert.match(css,/::-webkit-inner-spin-button\s*\{[^}]*appearance:\s*none/)
let refs=0
for(const path of paths){
 const html=get(path),{id,urls,lang,options}=config(html),page=root+path
 assert.doesNotMatch(html,arrows,path)
 for(const name of ['fire','gear']){
  assert(html.includes('aria-controls="topics-'+name+'"'),path)
  assert(html.includes('id="topics-'+name+'"'),path)
 }
 assert.equal(urls[id],path)
 assert(!seen.has(path),path)
 assert(html.includes('lang="'+lang+'-CA"'),path)
 assert.equal(html.match(/<h1[ >]/g)?.length,1,path)
 for(const [img] of html.matchAll(/<img\b[^>]*>/g))assert(/\balt="[^"]+"/.test(img),'Missing description '+path)
 assert(!/the illustration does not|illustrations show|l’image ne représente|les images illustrent|ai[- ]generated|généré[e]? par l[’']ia/i.test(html), 'Image notice '+path)
 if(!production)assert(!html.includes('formspree.io/f/'),'Real endpoint in preview '+path)
 if(['contact','quote','multi'].includes(id)){
 const target=html.match(/data-endpoint="([^"]*)"/)?.[1]
 assert.equal(target,production?process.env.WARDENS_FORM??'https://formspree.io/f/xrpkdwda':'',path)
 assert(html.includes('href="tel:+18336969996"'),path)
 if(id==='contact')assert(html.includes('id="contactForm" method="post"'),path)
 }
 if(id==='missing')assert.equal(get(lang==='fr'?'/fr/404.html':'/404.html'),html,path)
 const title=html.match(/<title>(.*?)<\/title>/)[1],desc=html.match(/name="description" content="([^"]+)"/)[1]
 assert(!titles.has(title),title);titles.add(title)
 assert(!descriptions.has(desc),desc);descriptions.add(desc)
 assert(!/undefined|\bNaN\b|Grafov|market research|business opportunities ranked|revenue potential|private model|gross margin|formspree\.io\/f\/example|\/mnt\/data|localhost/i.test(html),path)
 assert(html.includes('rel="canonical" href="'+page+'"'),path)
 assert.equal(JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)[1])[0].url,page)
 for(const l of ['en','fr']){
 const match=config(get('/'+l+'/')).urls[id]
 assert(html.includes('hreflang="'+l+'-CA" href="'+root+match+'"'),path)
 if(lang!==l)assert(html.includes('id="lang" lang="'+l+'" href="'+match+'"'),path)
 }
 const shouldIndex=production&&!['missing','quote'].includes(id)
 assert(html.includes('name="robots" content="'+(shouldIndex?'index,follow':'noindex,nofollow')+'"'),path)
 if(shouldIndex)eligible.push(page)
 const destinations=[]
 for(const [,attr] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)){
 const u=new URL(attr,page)
 if(u.origin!==root)continue
 const file=u.pathname
 refs++
 assert(fs.existsSync('dist'+file+(file.endsWith('/')?'index.html':'')),path+' → '+attr)
 if(u.hash)assert(get(file).includes('id="'+u.hash.slice(1)+'"'),path+' → '+attr)
 if(u.searchParams.has('service'))assert(Object.hasOwn(options,u.searchParams.get('service')),attr)
 if(file.endsWith('/')&&attr.startsWith('/'))destinations.push(file)
 }
 seen.set(path,destinations)
}
assert.deepEqual(sitemap,eligible.sort())
const crawl=new Set(['/en/','/fr/'])
for(const url of crawl)for(const link of seen.get(url))crawl.add(link)
for(const url of paths)if(!url.endsWith('/404/'))assert(crawl.has(url),'Unlinked '+url)
const ids=read('pages.txt').trim().split(/\n\s*\n/).map(s=>s.split(' ')[0])
assert.equal(ids.length,12)
const matrix=['| Division | English | Français | Action |','|---|---|---|---|']
for(const [i,k] of ids.entries()){
 const links=[]
 for(const l of ['en','fr']){
 const home=get('/'+l+'/'),{urls,options}=config(home),page=urls[k],body=get(page),main=body.split('<main id="main">')[1].split('</main>')[0]
 const flag=page+' '+k
 assert(home.split('<main id="main">')[1].split('</main>')[0].includes('href="'+page+'"'),flag)
 assert(home.split('<footer>')[1].includes('href="'+page+'"'),flag)
 assert(paths.some(p=>p.startsWith('/'+l+'/'+(l==='en'?'industries':'secteurs')+'/')&&get(p).split('<main id="main">')[1].split('</main>')[0].includes('href="'+page+'"')),flag)
 assert(main.includes('data-print')&&main.includes('<img')&&main.includes('data-check'),flag)
 assert(main.split('class="related"')[1].split('</nav>')[0].match(/href=/g).length>=2,flag)
 assert.equal(main.includes('?service='+k+'"'),Object.hasOwn(options,k),flag)
 links.push(page)
 }
 matrix.push('| W'+String(i+1).padStart(2,'0')+' | '+links.join(' | ')+' | '+(Object.hasOwn(config(get('/en/')).options,k)?'Planner':'Guide')+' |')
}
if(process.argv.includes('--matrix'))fs.writeFileSync('COVERAGE.md','# Bilingual route checks\n\n'+matrix.join('\n')+'\n\nPlanner availability refers to draft preparation. Delivery depends on configuration. The rest of the routes are checked by verify.mjs.\n\n'+paths.slice(0,paths.length/2).map(p=>'- '+p+' ↔ '+config(get('/fr/')).urls[config(get(p)).id]).join('\n')+'\n')
console.log(production?'production':'preview',paths.length,'localized pages,',refs,'internal references,',sitemap.length,'sitemap entries, 24 division checks passed')


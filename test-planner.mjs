import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const read=file=>fs.readFileSync('dist/'+file,'utf8')
const script=read('planner.js')
for(const lang of ['en','fr']){
 const content=read(lang+'/index.html').match(/id="page" type="application\/json">(.*?)<\/script>/)[1]
 const {urls}=JSON.parse(content)
 function simulate(id,service='',send=false){
 const nodes={},calls=[],results=[]
 const named={}
 function control(name,value,type='text'){
 const label={textContent:name}
 named[name]={type,value,name,checked:type==='checkbox',closest:()=>({firstChild:label,textContent:name})}
 }
 control('opt_plans','on','checkbox')
 control('name','Test')
 control('email','sample@example.invalid')
 control('method','')
 control('deadline','')
 const elements=Object.values(named)
 elements.namedItem=k=>named[k]||{value:'',checked:false}
 const selector={elements:{service:[]}}
 const lookup=s=>nodes[s]??=(s==='#page'?{textContent:JSON.stringify({...JSON.parse(content),id})}:s==='#choice'?id==='home'?selector:null:s==='#planner'?id==='quote'?{dataset:{endpoint:send?'fixture':''}}:null:s==='#scope'?{elements}:{append(){},focus(){}})
 const context={document:{querySelector:lookup,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})},location:{search:'?service='+service,pathname:urls[id],assign:u=>results.push(u),replace:u=>results.push(u)},URLSearchParams,AbortSignal,fetch:async(url,opts)=>{assert.equal(url,'fixture');calls.push(JSON.parse(opts.body));return {ok:calls.length>1,json:async()=>({ok:calls.length>1})}}}
 vm.runInNewContext(script,context)
 return {nodes,calls,results,selector}
 }
 const ev={preventDefault(){}}
 for(const option of ['plans','chairs','training','solutions','help']){
 const a=simulate('home');a.selector.elements.service.value=option;a.selector.onsubmit(ev)
 assert.equal(a.results[0],option==='help'?urls.solutions:urls[option]+(option==='solutions'?'#directory':''))
 }
 for(const key of ['security','parking','watch','cyber','jobs','recruit','employers'])assert.equal(simulate('quote',key).results[0],urls[key])
 const a=simulate('quote','plans',true), n=a.nodes
 n['#scope'].onsubmit(ev)
 assert(n['#result pre'].textContent.includes('opt_plans'))
 const first=n['#primary'].onclick()
 await n['#primary'].onclick()
 await first
 assert.equal(a.calls.length,1)
 assert.equal(n['#primary'].disabled,false)
 assert.equal(n['#edit'].disabled,false)
 await n['#primary'].onclick()
 assert.equal(a.calls[1].reference,a.calls[0].reference)
 assert.equal(a.calls[1].locale,lang)
 assert.equal(n['#primary'].hidden,true)
 assert.equal(n['#edit'].hidden,true)
 console.log(lang,'5 destination checks, 7 information-only redirects, simulated failure, double click and retry passed. No network.')
}

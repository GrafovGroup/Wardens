import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const read=file=>fs.readFileSync('dist/'+file,'utf8')
const script=read('planner.js')
for(const lang of ['en','fr']){
 const content=read(lang+'/index.html').match(/id="page" type="application\/json">(.*?)<\/script>/)[1]
 const {urls}=JSON.parse(content)
 function simulate(id,service='',send=false,store=new Map()){
 const nodes={},calls=[],results=[],listeners={},historyURLs=[]
 const named={}
 function control(name,value,type='text'){
 const label={textContent:name}
 named[name]={type,value,name,checked:false,focus(){},closest:()=>({firstChild:label,textContent:name})}
 }
 control('opt_plans','on','checkbox')
 control('opt_chairs','on','checkbox')
 control('site0_chairs','')
 control('site0_city','')
 control('name','Test')
 control('email','sample@example.invalid')
 control('message','Please send information about group training.')
 control('phone','')
 control('method','')
 control('deadline','')
 control('zone','')
 const elements=Object.values(named)
 elements.namedItem=k=>named[k]||{value:'',checked:false}
 const selector={elements:{service:[]}}
 const mount={dataset:{endpoint:send?'fixture':''},set innerHTML(value){
  this.markup=value
  if(nodes['#scope']){
   for(const field of elements){field.checked=false;field.value=''}
   nodes['#result pre']={textContent:''}
  }
 }}
 const lookup=s=>nodes[s]??=(s==='#page'?{textContent:JSON.stringify({...JSON.parse(content),id})}:s==='#choice'?id==='home'?selector:null:s==='#planner'?['quote','multi'].includes(id)?mount:null:s==='#scope'?{elements}:s==='#contactForm'?{elements:named,dataset:mount.dataset,reset(){}}:{append(){},focus(){}})
 const context={
  document:{querySelector:lookup,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})},
  window:{addEventListener:(type,fn)=>listeners[type]=fn},
  sessionStorage:{get length(){return store.size},key:i=>[...store.keys()][i],getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  history:{replaceState:(state,title,path)=>historyURLs.push(path)},
  location:{hostname:'wardens.ca',search:service?'?service='+service:'',pathname:urls[id],hash:'',assign:u=>results.push(u),replace:u=>results.push(u)},
  URLSearchParams,AbortSignal,crypto,
  fetch:async(url,opts)=>{
   assert.equal(url,'fixture')
   assert.equal(opts.method,'POST')
   assert.equal(opts.headers.Accept,'application/json')
   calls.push(JSON.parse(opts.body))
   return {ok:calls.length>1,json:async()=>({ok:calls.length>1})}
  }
 }
 vm.runInNewContext(script,context)
 return {nodes,calls,results,selector,named,store,listeners,historyURLs}
 }
 const ev={preventDefault(){}}
 for(const enabled of [false,true]){
  const c=simulate('contact','',enabled),form=c.nodes['#contactForm'],send=c.nodes['#contactSend']
  c.named.name.value='  '
  form.onsubmit(ev)
  assert(c.nodes['#contactForm [role=alert]'].textContent)
  c.named.name.value='Test'
  form.onsubmit(ev)
  assert.equal(c.calls.length,0)
  assert.equal(send.hidden,!enabled)
  assert.equal(c.store.size,0)
  await Promise.all([send.onclick(),send.onclick()])
  if(!enabled){assert.equal(c.calls.length,0);continue}
  assert.equal(c.calls.length,1)
  assert.equal(send.disabled,false)
  c.nodes['#contactEdit'].onclick()
  assert.equal(c.named.email.value,'sample@example.invalid')
  form.onsubmit(ev)
  await send.onclick()
  assert.equal(c.calls.length,2)
  assert.equal(c.calls[1].locale,lang)
  assert.equal(c.calls[1].source,urls.contact)
  assert.equal(c.calls[1].reference,c.calls[0].reference)
  assert.equal(send.hidden,true)
  assert.equal(c.nodes['#contactReview pre'].textContent,'')
 }
 for(const option of ['plans','chairs','training','solutions','help']){
 const a=simulate('home');a.selector.elements.service.value=option;a.selector.onsubmit(ev)
 assert.equal(a.results[0],option==='help'?urls.solutions:urls[option]+(option==='solutions'?'#directory':''))
 }
 for(const key of ['security','parking','watch','cyber','jobs','recruit','employers'])assert.equal(simulate('quote',key).results[0],urls[key])
 const draft=simulate('quote','chairs')
 assert.equal(draft.named.opt_chairs.checked,true)
 assert.deepEqual(draft.historyURLs,[urls.quote])
 assert.doesNotMatch(draft.nodes['#planner'].markup,/Formspree|name="email"|name="phone"/)
 draft.named.opt_chairs.checked=false
 draft.nodes['#scope'].oninput()
 const reload=simulate('quote','',false,draft.store)
 assert.equal(reload.named.opt_chairs.checked,false)
 reload.named.opt_chairs.checked=true
 reload.named.site0_chairs.value='4'
 reload.named.site0_city.value='Montréal'
 reload.nodes['#scope'].oninput()
 const multi=simulate('multi','',false,draft.store)
 assert.equal(multi.named.site0_chairs.value,'4')
 multi.store.set('wardens.costA0','500')
 multi.store.set('wardens.chairs.0','true')
 multi.store.set('unrelated','keep')
 multi.nodes['#scope'].onreset(ev)
 assert.equal(multi.store.has('wardens.costA0'),false)
 assert.equal(multi.store.has('wardens.chairs.0'),false)
 assert.equal(multi.store.get('unrelated'),'keep')
 reload.listeners.pageshow({persisted:true})
 assert.equal(reload.named.site0_city.value,'')
 assert.equal(reload.named.site0_chairs.value,'')
 assert.equal(reload.named.opt_chairs.checked,false)
 const a=simulate('quote','plans',true), n=a.nodes
 assert.match(n['#planner'].markup,/Formspree.*High Intent.*Wardens\.ca/)
 a.named.method.value='1'
 n['#scope'].onsubmit(ev)
 assert(n['#feedback'].textContent)
 a.named.method.value='0'
 n['#scope'].oninput()
 assert.doesNotMatch(a.store.get('wardens.scope'),/sample@example|Test/)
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
 a.listeners.pageshow({persisted:true})
 assert.equal(a.named.opt_plans.checked,false)
 assert.equal(n['#result pre'].textContent,'')
 console.log(lang,'5 destination checks, 7 information-only redirects, draft recovery and clearing, simulated failure, double click and retry passed. No network.')
}

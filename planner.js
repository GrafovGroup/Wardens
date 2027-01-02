'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const {lang,id,urls,options}=JSON.parse($('#page').textContent), fr=lang==='fr'
const t=(a,b)=>fr?b:a
const storage={
 get(k,fallback){try{return JSON.parse(sessionStorage.getItem('wardens.'+k))??fallback}catch{return fallback}},
 set(k,v){try{sessionStorage.setItem('wardens.'+k,JSON.stringify(v))}catch{}},
 clearDraft(){
  try{
   for(let i=sessionStorage.length-1;i>=0;i--){
    const key=sessionStorage.key(i)
    if(key.startsWith('wardens.'))sessionStorage.removeItem(key)
   }
  }catch{}
 }
}
const menu=$('.menu'),nav=$('#nav'),params=new URLSearchParams(location.search),key=params.get('service')
function closeNav(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');$$('.topics-toggle').forEach(el=>el.setAttribute('aria-expanded','false'))}
menu.onclick=()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open)}
$$('.topics-toggle').forEach(el=>el.onclick=()=>{let open=el.getAttribute('aria-expanded')!=='true';$$('.topics-toggle').forEach(a=>a.setAttribute('aria-expanded',a===el&&open))})
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeNav();else if(!e.target.closest('.navitem'))$$('.topics-toggle').forEach(c=>c.setAttribute('aria-expanded','false'))})
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#nav,.menu'))return closeNav()
 for(const button of $$('.topics-toggle[aria-expanded=true]')){
  if(!button.closest('.navitem').contains(e.target))button.setAttribute('aria-expanded','false')
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=$('.topics-toggle[aria-expanded=true]');if(open){open.setAttribute('aria-expanded','false');open.focus()}else if(nav.classList.contains('open')){closeNav();menu.focus()}}})
const selector=$('#choice')
if(['plans','training','chairs'].includes(id))storage.set('choice',id)
for(const input of $$('.worksheet input'))input.oninput=()=>input.nextElementSibling.textContent=input.value
if(selector){
 selector.onchange=()=>storage.set('choice',selector.elements.service.value)
 selector.onsubmit=e=>{
 e.preventDefault();const selected=selector.elements.service.value;storage.set('choice',selected)
 location.assign(selected==='help'?urls.solutions:selected==='solutions'?urls.solutions+'#directory':urls[selected])
 }
}
$$('[data-print]').forEach(b=>b.onclick=()=>window.print())
$$('[data-check]').forEach(check=>{
 check.onchange=()=>storage.set(id+'.'+check.dataset.check,check.checked)
})
function total(){
 for(const col of ['A','B']){
 let rows=$$('[data-cost='+col+']').filter(a=>a.value!=='')
 const sum=rows.reduce((sum,a)=>sum+Math.round(Number(a.value)*100),0)/100
 $('#tot'+col).textContent=rows.some(a=>!a.validity.valid)?t('Check amounts','À vérifier'):rows.length?sum.toLocaleString(lang+'-CA',{style:'currency',currency:'CAD'}):'—'
 }
}
$$('[data-cost]').forEach(a=>{a.oninput=()=>{storage.set(a.id,a.value);total()}})
function restoreChoices(){
 if(selector){
  const choice=storage.get('choice','plans')
  if([...selector.elements.service].some(e=>e.value===choice))selector.elements.service.value=choice
 }
 for(const check of $$('[data-check]'))check.checked=storage.get(id+'.'+check.dataset.check,false)
 const costs=$$('[data-cost]')
 for(const a of costs)a.value=storage.get(a.id,'')
 if(costs.length)total()
}
restoreChoices()
// Both forms send only from an explicit confirmation, never from the review step.
function reference(){
 return 'W-'+Date.now().toString(36).toUpperCase()+'-'+crypto.randomUUID().slice(0,8).toUpperCase()
}
async function deliver(endpoint,fields){
 if(!endpoint||!['wardens.ca','www.wardens.ca'].includes(location.hostname))throw Error('Delivery disabled')
 const response=await fetch(endpoint,{
  method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},
  referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(25000),
  body:JSON.stringify({subject:'Wardens.ca · '+fields.reference,locale:lang,source:location.pathname,...fields})
 })
 const data=await response.json()
 if(!response.ok||!data||data.error||data.errors?.length||data.ok===false)throw Error('Delivery unconfirmed')
}
if(id==='contact')contact()
function contact(){
 const form=$('#contactForm'),endpoint=form.dataset.endpoint,review=$('#contactReview')
 const send=$('#contactSend'),edit=$('#contactEdit'),status=$('#contactReview [role=status]')
 const {name,email,message}=form.elements
 const alert=$('#contactForm [role=alert]')
 let ref,payload
 form.hidden=false
 form.oninput=()=>{alert.textContent=''}
 form.onsubmit=e=>{
  e.preventDefault()
  for(const field of [name,email,message]){
   if(!field.value.trim()){
    alert.textContent=t('Please complete this field.','Veuillez remplir ce champ.')
    field.focus()
    return
   }
  }
  ref??=reference()
  payload={reference:ref,originating_service:'contact',name:name.value.trim(),email:email.value.trim(),message:message.value.trim()}
  $('#contactReview pre').textContent=payload.name+'\n'+payload.email+'\n\n'+payload.message
  form.hidden=true
  review.hidden=false
  send.hidden=!endpoint
  status.textContent=endpoint?t('Check your details before sending.','Vérifiez vos coordonnées avant l’envoi.'):t('Preview only. Nothing has been sent.','Aperçu seulement. Aucun envoi effectué.')
  $('#contactReview h3').focus()
 }
 edit.onclick=()=>{review.hidden=true;form.hidden=false;name.focus()}
 send.onclick=async()=>{
  if(send.disabled||send.hidden||review.hidden||!endpoint||!payload)return
  send.disabled=edit.disabled=true
  status.textContent=t('Sending…','Envoi…')
  try{
   await deliver(endpoint,payload)
   send.hidden=edit.hidden=true
   status.textContent=t('Message accepted for delivery. Reference ','Message accepté pour transmission. Référence ')+ref
   form.reset()
   payload=null
   $('#contactReview pre').textContent=''
  }catch{
   status.textContent=t('Delivery is unconfirmed. Please call or retry. Reference ','Envoi non confirmé. Appelez ou réessayez. Référence ')+ref
   send.disabled=edit.disabled=false
  }
 }
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return
  form.reset()
  ref=payload=null
  review.hidden=send.hidden=true
  send.disabled=edit.disabled=edit.hidden=form.hidden=false
  $('#contactReview pre').textContent=status.textContent=alert.textContent=''
 })
}
const mount=$('#planner')
if(mount){
 if(key&&Object.hasOwn(urls,key)&&!Object.hasOwn(options,key)&&!['multi','quote','missing'].includes(key))location.replace(urls[key])
 else{
  // A service link seeds this visit only. Reload and Back should use the edited draft.
  if(params.has('service')){
   params.delete('service')
   history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash)
  }
  planner(key)
 }
}
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 // The browser may cache a completed summary or an earlier version of a cleared draft.
 restoreChoices()
 for(const input of $$('.worksheet input'))input.value=input.nextElementSibling.textContent=''
 if(mount)planner()
})
function planner(service){
 const endpoint=mount.dataset.endpoint
 const regions=['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT']
 const text=(label,name,type='text',props='')=>`<label>${label}<input type="${type}" name="${name}" ${type==='text'?'maxlength="100"':''} ${type==='number'?'min="1" step="1" max="100000"':''} ${props}></label>`
 const select=(label,name,items)=>`<label>${label}<select name="${name}"><option value="">${t('Not sure yet','À préciser')}</option>${items.map((item,i)=>`<option value="${i}">${item}</option>`).join('')}</select></label>`
 const tick=(label,name)=>`<label class="tick"><input type="checkbox" name="${name}">${label}</label>`
 const area=(name,label,opts='')=>`<label>${label}<textarea maxlength="650" name="${name}" rows="3" ${opts}></textarea></label>`
 const draft=storage.get('scope',{}), multi=id==='multi'
 let count=Math.max(1,Math.min(25,Number(draft.count)||1))
 if(Object.hasOwn(options,service))draft['opt_'+service]=true
 const picking=t('What would you like to include?','Quels éléments voulez-vous inclure?')
 const heading=t('Your project summary','Résumé de votre projet')
 const next=t('Review request','Vérifier la demande')
 const addSite=t('Add a location','Ajouter un emplacement')
 const form=`<form id="scope" method="post" autocomplete="off">
 <section class="sheet"><h2>${picking}</h2><div class="checks">${Object.entries(options).map(([k,v])=>tick(v,'opt_'+k)).join('')}</div>
 ${tick(t('I need help choosing','Aidez-moi à choisir'),'help')}
 <div class="formgrid" data-group="plans emergency maps annual response">${select(t('Plan status','État du plan'),'status',t(['New plan','Review existing plan','Revision after changes','Construction'],['Nouveau plan','Révision','Mise à jour après changements','Chantier']))}
 ${text(t('Approximate floors','Nombre approximatif d’étages'),'floors','number')}</div>
 <div class="formgrid" data-group="training extinguisher drills">
 ${text(t('Participants','Participants'),'participants','number')}${text(t('Shifts','Quarts'),'shifts','number')}
 ${select(t('Training language','Langue de formation'),'language',['English','Français',t('Both','Les deux')])}
 ${select(t('Session format','Formule'),'format',t(['On site','Live online','Mixed'],['Sur place','En ligne','Hybride']))}</div>
 <div class="formgrid" data-group="apparel">${select(t('Garment','Vêtement'),'garment',t(['Vest','Jacket','Shirt','Other'],['Dossard','Manteau','Chandail','Autre']))}${text(t('Size mix','Répartition des tailles'),'sizes')}${tick(t('Add custom markings','Ajouter un marquage personnalisé'),'custom')}</div>
 <div class="formgrid" data-group="field">${select(t('Season','Saison'),'season',t(['Summer','Winter','Year-round'],['Été','Hiver','Toute l’année']))}${text(t('Field team size','Effectif sur le terrain'),'team','number')}</div>
 <div class="checks" data-group="chairs">${tick(t('Storage cabinets','Armoires de rangement'),'cabinets')}${tick(t('Operator instruction','Formation des opérateurs'),'operators')}</div>
 <div class="checks" data-group="chairs kits apparel field">${tick(t('Itemize freight','Ventiler le transport'),'freight')}${tick(t('Separate labour costs','Ventiler la main-d’œuvre'),'labour')}</div>
 </section>
 <section class="sheet"><h2>${t('Where and when?','Où et quand?')}</h2>
 <div class="formgrid">${select(t('Property type','Type d’immeuble'),'property',t(['Office','Residential','Warehouse','Public facility','Care facility','Outdoor site','Other'],['Bureau','Résidentiel','Entrepôt','Édifice public','Établissement de soins','Site extérieur','Autre']))}
 ${text(t('Preferred start or delivery','Début ou livraison souhaités'),'target','date')}</div>
 ${tick(t('Start with a pilot site','Commencer par un site pilote'),'pilot')}
 ${tick(t('Dates are flexible','Dates flexibles'),'flexible')}
 ${tick(t('Include follow-up and renewal options','Inclure le suivi et les options de renouvellement'),'renewal')}
 <div id="sites"></div><button type="button" id="addSite" class="btn outline">${addSite}</button>
 </section>
 <section class="sheet">${tick(t('This is a tender or procurement request','Il s’agit d’un appel d’offres ou d’une demande d’achat'),'tender')}
 <div id="tender" class="formgrid"><p>${t('A request does not commit Wardens to bid.','Une demande n’engage pas Wardens à soumissionner.')}</p>${text(t('Public tender reference','Référence publique'),'reference')+text(t('Closing date and time','Clôture'),'deadline','datetime-local')+select(t('Local time zone','Fuseau horaire'),'zone',['PT','MT','CT','ET','AT','NT','UTC'])}</div>
 </section>
 ${endpoint?`<section class="sheet"><h2>${t('Contact details','Coordonnées')}</h2>
 <p>${t('Enter your name and an email address or phone number.','Indiquez votre nom et une adresse courriel ou un numéro de téléphone.')}</p><div class="formgrid">
 ${text(t('Name','Nom'),'name','text','required autocomplete="name"')+text(t('Organization (optional)','Organisation (facultatif)'),'company')+select(t('How should we reply?','Comment vous joindre?'),'method',[t('Email','Courriel'),t('Phone','Téléphone')])+text(t('Email','Courriel'),'email','email','maxlength="190"')+text(t('Phone','Téléphone'),'phone','tel','maxlength="30"')+area('note',t('Short project note (optional)','Courte note sur le projet (facultatif)'))}
 </div><p>${t('When you send your request, Formspree stores your contact details and project summary and delivers them to High Intent for Wardens.ca.','Lorsque vous envoyez votre demande, Formspree conserve vos coordonnées et le résumé de votre projet et les transmet à High Intent pour Wardens.ca.')} <a href="${urls.privacy}">${t('Privacy','Confidentialité')}</a></p></section>`:''}
 <div class="actions"><button class="btn red">${next}</button><button class="textbtn" type="reset">${t('Clear draft','Effacer le brouillon')}</button></div>
 <p class="note">${t('Clearing the draft also clears Wardens.ca checklists and comparison amounts in this tab.','Effacer le brouillon efface aussi les listes de vérification et les montants comparés sur Wardens.ca dans cet onglet.')}</p>
 <p id="feedback" role="alert"></p></form>
 <section id="result" class="sheet" hidden><h2 tabindex="-1">${heading}</h2><pre></pre><div class="no-print"><p id="state" role="status"></p>
 <div class="actions"><button class="btn red" id="primary">${endpoint?t('Send request','Envoyer la demande'):t('Print or save PDF','Imprimer ou enregistrer en PDF')}</button>
 <button class="btn" id="edit">${t('Edit','Modifier')}</button><button class="textbtn" id="copy">${t('Copy summary','Copier le résumé')}</button></div></div></section>`
 mount.innerHTML=form
 const formEl=$('#scope'),el=n=>formEl.elements.namedItem(n),result=$('#result'),sites=$('#sites')
 function row(i){
 const n='site'+i+'_'
 let div=document.createElement('div')
 div.className='site'
 div.innerHTML=`<h3>${t('Location','Emplacement')} ${i+1}</h3><div class="formgrid">
 ${text(t('City or community','Ville ou localité'),n+'city')+select(t('Province or territory','Province ou territoire'),n+'region',regions)+text(t('Buildings','Immeubles'),n+'buildings','number')}
 ${['chairs','kits','apparel','field'].map(k=>`<div data-group="${k}">${text(options[k]+t(' · units',' · unités'),n+k,'number')}</div>`).join('')}</div>
 ${i?`<button type="button" class="textbtn">${t('Remove location','Retirer cet emplacement')}</button>`:''}`
 sites.append(div)
 if(i)div.querySelector('button').onclick=()=>{
 div.remove();count--
 let copy=[...sites.children].map(site=>[...site.querySelectorAll('input,select')].map(a=>a.value))
 sites.innerHTML='';for(let j=0;j<count;j++){row(j);[...sites.lastChild.querySelectorAll('input,select')].forEach((a,m)=>a.value=copy[j][m])}
 update()
 }
 }
 for(let i=0;i<count;i++)row(i)
 for(let a of formEl.elements){if(a.name&&Object.hasOwn(draft,a.name)){if(a.type==='checkbox')a.checked=!!draft[a.name];else a.value=draft[a.name]}}
 if(multi&&!draft.count)el('site0_buildings').placeholder=t('Total for this area','Total de cette région')
 function update(){
 $('#feedback').textContent=''
 for(let g of $$('[data-group],#tender')){
 const visible=g.id==='tender'?el('tender').checked:g.dataset.group.split(' ').some(id=>el('opt_'+id).checked)
 g.hidden=!visible
 for(let a of g.querySelectorAll('input,select')){a.disabled=!visible;if(!visible){a.value=a.type==='checkbox'?'on':'';a.checked=false}}
 }
 $('#addSite').hidden=count>=25
 const snapshot={count}
 for(let a of formEl.elements)if(a.name&&!a.disabled&&!['name','company','email','phone','note','reference'].includes(a.name))snapshot[a.name]=a.type==='checkbox'?a.checked:a.value
 storage.set('scope',snapshot)
 }
 update()
 $('#addSite').onclick=()=>{if(count>=25)return;row(count++);update();sites.lastChild.querySelector('input').focus()}
 formEl.oninput=update;formEl.onchange=update
 formEl.onreset=e=>{e.preventDefault();storage.clearDraft();planner();$('#scope input').focus()}
 $('#edit').onclick=()=>{formEl.hidden=false;result.hidden=true;formEl.querySelector('input').focus()}
 const error=(msg,control)=>{$('#feedback').textContent=msg;el(control).focus()}
 let summary,ref
 formEl.onsubmit=e=>{
 e.preventDefault()
 const selected=Object.keys(options).filter(k=>el('opt_'+k).checked)
 if(!selected.length&&!el('help').checked)return error(t('Choose an item or ask for help choosing.','Choisissez un élément ou demandez de l’aide.'),'opt_plans')
 if(endpoint){
  if(!el('name').value.trim())return error(t('Enter your name.','Indiquez votre nom.'),'name')
  const email=el('email').value,phone=el('phone').value.trim(),method=el('method').value
  if((!email&&!phone)||(method==='0'&&!email)||(method==='1'&&!phone))return error(t('Provide a way to reach you that matches your preference.','Indiquez une coordonnée qui correspond au mode choisi.'),method==='1'?'phone':'email')
  if(phone&&phone.replace(/\D/g,'').length<7)return error(t('Enter a phone number including the area code.','Entrez un numéro de téléphone avec l’indicatif régional.'),'phone')
 }
 if(el('deadline').value&&el('zone').value==='')return error(t('Choose the closing time zone.','Choisissez le fuseau horaire de clôture.'),'zone')
 const lines=['Wardens.ca · '+(multi?t('Multi-site project','Projet multisite'):heading)]
 for(let a of formEl.elements){
 if(!a.name||a.disabled||(a.type==='checkbox'?!a.checked:!a.value))continue
 const label=a.closest('label').firstChild
 const keyname=a.type==='checkbox'?a.closest('label').textContent.trim():label.textContent.trim()
 const site=a.name.match(/^site(\d+)_/)
 const prefix=site?t('Location ','Emplacement ')+(1+Number(site[1]))+' · ':''
 lines.push(prefix+(a.type==='checkbox'?'• '+keyname:keyname+' — '+(a.tagName==='SELECT'?a.selectedOptions[0].text:a.value)))
 }
 summary=lines.join('\n');ref??=reference()
 $('#copy').textContent=t('Copy summary','Copier le résumé');$('#result pre').textContent=summary
 $('#state').textContent=endpoint?t('Review before sending. Availability and pricing require confirmation.','Vérifiez avant l’envoi. Disponibilité et prix à confirmer.'):t('Nothing has been sent. Save the summary and call to discuss your project.','Aucun envoi effectué. Enregistrez le résumé et appelez pour en discuter.')
 formEl.hidden=true;result.hidden=false;$('#result h2').focus()
 }
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary);$('#copy').textContent=t('Copied','Copié')}catch{let r=document.createRange();r.selectNodeContents($('#result pre'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);$('#copy').textContent=t('Copy the selected text','Copiez le texte sélectionné')}}
 $('#primary').onclick=async()=>{
 if(!endpoint){window.print();return}
 const send=$('#primary'),edit=$('#edit'),state=$('#state')
 if(send.disabled||send.hidden)return
 send.disabled=edit.disabled=true;state.textContent=t('Sending…','Envoi…')
 try{
 await deliver(endpoint,{reference:ref,originating_service:Object.hasOwn(options,service)?service:id,items:Object.keys(options).filter(k=>el('opt_'+k).checked).join(', '),location_count:count,name:el('name').value.trim(),email:el('email').value||undefined,phone:el('phone').value.trim()||undefined,message:summary})
 send.hidden=edit.hidden=true;storage.set('scope',{})
 state.textContent=t('Request accepted for delivery. No booking has been made. Reference ','Demande acceptée pour transmission. Aucune réservation effectuée. Référence ')+ref
 }catch{state.textContent=t('Delivery is unconfirmed. Your entries are intact. Please call or retry using reference ','Envoi non confirmé. Vos réponses sont conservées. Appelez ou réessayez avec la référence ')+ref;send.disabled=edit.disabled=false}
 }
}

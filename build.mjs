import fs from 'node:fs'
const read=file=>fs.readFileSync(file,'utf8')
const out=(path,data)=>{fs.mkdirSync('dist/'+path.split('/').slice(0,-1).join('/'),{recursive:true});fs.writeFileSync('dist/'+path,data)}
const production=process.argv.includes('--production')
// Public form ID for the Wardens.ca project. Never include a delivery URL in previews.
const endpoint=production ? process.env.WARDENS_FORM??'https://formspree.io/f/xrpkdwda' : ''
if(endpoint&&!/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint))throw Error('Wrong endpoint format')
fs.rmSync('dist',{recursive:true,force:true})
fs.cpSync('assets','dist/assets',{recursive:true})
for(let f of ['style.css','planner.js'])out(f,read(f))
const all={}, groups={}, locale=['en','fr'],origin='https://wardens.ca'
let lang=0,here
const T=(a,b)=>lang?b:a
const L=s=>s.split('|')[lang]
function add(key,slug,title,image,related=[],content=[]){
 if(all[key]||!title.includes('|')||!slug.includes('|'))throw Error(key)
 for(const item of content)if(!item.includes('|'))throw Error(key+item)
 all[key]={key,slug,title,image,related,content}
}
for(const file of ['pages','topics','buyers']){
 let list=[]
 for(let block of read(file+'.txt').trim().split(/\n\s*\n/)){
 let [row,title,...body]=block.split('\n'),[k,a,b,img,...refs]=row.split(' ')
 let prefix=file=='buyers'?'industries/':'',fr=file=='buyers'?'secteurs/':''
 add(k,prefix+a+'|'+fr+b,title,img,refs,body);list.push(k)
 }
 groups[file]=list
}
const hubs={
 fire:['fire-emergency|incendie-urgences','Fire & emergency|Incendie et urgences','plans training emergency drills response extinguisher maps annual chairs kits watch','review','Choose the document, session or equipment that fits your next building review.|Choisissez les documents, la formation ou le matériel pour votre prochaine révision.'],
 protection:['property-protection|protection-immeubles','Property protection|Protection des immeubles','watch security vacant parking','patrol','Compare scheduled visits, ongoing coverage and property reporting before defining a contract.|Comparez les visites, la couverture continue et les rapports avant de définir un contrat.'],
 gear:['equipment-apparel|equipement-vetements','Equipment & apparel|Équipement et vêtements','chairs kits field apparel','kits','Sort equipment by site, role and quantity. Separate shared items from individual clothing orders.|Classez les articles par site, rôle et quantité. Séparez le matériel commun des vêtements individuels.'],
 technology:['technology|technologies','Technology|Technologies','software cyber','software','Decide who manages records and access before comparing platforms.|Déterminez qui gère les dossiers et les accès avant de comparer les plateformes.'],
 industries:['industries|secteurs','Industries|Secteurs',groups.buyers.join(' '),'building','See how the same purchase changes across buildings, shifts and operating seasons.|Voyez comment les besoins varient selon les bâtiments, les quarts et les saisons.'],
 resources:['resources|ressources','Resources|Ressources','roles drillguide review chairguide multi kits software parking apparel','meeting','Open a planning guide or print a checklist to use at your next meeting.|Consultez un guide ou imprimez une liste pour votre prochaine réunion.']}
for(let [id,[s,n,list,img,desc]] of Object.entries(hubs))add(id,s,n,img,list.split(' '),[desc])
for(let row of [
 ['home','|','Workplace fire safety, training and equipment|Sécurité incendie au travail, formation et équipement','warehouse'],
 ['solutions','solutions|solutions','All solutions|Toutes les solutions','building'],
 ['quote','request-a-quote|demande-soumission','Request a quote|Demander une soumission','review'],
 ['multi','multi-site-projects|projets-multisites','Multi-site projects|Projets multisites','tower'],
 ['locations','locations|regions','Locations|Régions','tower'],
 ['contact','contact|contact','Contact|Contact','meeting'],
 ['about','about|a-propos','About Wardens.ca|À propos de Wardens.ca','drill'],
 ['privacy','privacy|confidentialite','Privacy|Confidentialité','meeting'],
 ['access','accessibility|accessibilite','Accessibility|Accessibilité','building'],
 ['missing','404|404','Page not found|Page introuvable','building']
])add(...row)
const nav=['fire','protection','gear','technology','recruit','industries']
const path=(id,l=lang)=>'/'+locale[l]+'/'+(id==='home'?'':all[id].slug.split('|')[l]+'/')
const title=id=>L(all[id].title)
const link=(id,txt,cls='',suffix='')=>`<a class="${cls}" href="${path(id)}${suffix}">${txt||title(id)}</a>`
const btn=(id,txt,extra='',suffix='')=>link(id,txt,'btn '+extra,suffix)
const logo=(rev=false)=>link('home',`<img width="1103" height="166" src="/assets/Wardens-${rev?'Reverse':'Primary'}.svg" alt="Wardens">`,'logo')
const imageDescriptions={
 warehouse:'A warden in a red vest and hard hat faces a team in a warehouse.|Un responsable de l’évacuation en dossard rouge et casque fait face à son équipe dans un entrepôt.',
 tower:'Canadian flag in front of downtown office towers|Drapeau canadien devant des tours de bureaux du centre-ville',
 building:'Two people carrying plans past a lobby staircase|Deux personnes avec des plans près de l’escalier du hall',
 review:'Two colleagues reviewing a floor plan|Deux collègues qui examinent un plan d’étage',
 meeting:'Four colleagues discussing plans at a table|Quatre collègues réunis autour de plans',
 class:'Fire extinguisher demonstration for a group|Démonstration de l’utilisation d’un extincteur devant un groupe',
 chair:'Blue and yellow evacuation chair beside a staircase|Chaise d’évacuation bleue et jaune près d’un escalier',
 apparel:'Green, navy and red jackets|Manteaux verts, bleu marine et rouges',
 careers:'Two hikers checking a map|Deux randonneurs qui consultent une carte',
 cyber:'User accounts displayed on a computer monitor|Comptes d’utilisateurs affichés à l’écran',
 drill:'A warden leading staff outside during a drill|Un responsable guide le personnel à l’extérieur lors d’un exercice',
 field:'Field pack, binoculars, compass and notebook|Sac à dos, jumelles, boussole et carnet de terrain',
 kits:'Warden vest, megaphone, flashlight, bag and clipboard|Dossard, mégaphone, lampe de poche, sac et porte-documents',
 maps:'Red route marked on a floor plan|Trajet en rouge sur un plan d’étage',
 parking:'Parking garage with yellow lane markings|Stationnement intérieur avec marquage jaune au sol',
 patrol:'Person in a navy jacket in an entrance hall|Personne en manteau bleu marine dans un hall d’entrée',
 software:'Maps and charts on a laptop screen|Cartes et graphiques à l’écran d’un ordinateur portable',
 vacant:'Exterior inspection of a storefront with a clipboard|Inspection de la devanture d’un commerce avec une fiche de suivi',
 watch:'Worker in a hard hat with a clipboard in a factory|Travailleur portant un casque et tenant une fiche de suivi en usine'
}
const pic=img=>`<img src="/assets/${img}.webp" alt="${L(imageDescriptions[img])}" loading="lazy" width="620" height="620">`
const quote=(id,label,cls='')=>btn('quote',label||title('quote'),cls,id?'?service='+id:'')
const phone=()=>`<a class="tel" href="tel:+18336969996">1 833 696-9996</a>`
const switcher=()=>`<a id="lang" lang="${T('fr','en')}" href="${path(here,1-lang)}" aria-label="${T('Français','English')}">${T('FR','EN')}</a>`
const navName=id=>id==='recruit'?T('Recruitment','Recrutement'):title(id)
const banner=()=>`<a class="skip" href="#main">${T('Skip to content','Aller au contenu')}</a><header><div class="util"><div class="wrap bar"><span>${T('Safety, security & equipment','Sécurité, protection et équipement')}</span><nav>${['locations','resources','contact'].map(id=>link(id)).join('')}${switcher()}</nav></div></div>
<div class="wrap bar mainbar">${logo()}<button class="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span></button>
<nav id="nav">${nav.map(id=>`<div class="navitem">${link(id,navName(id))}${['fire','gear'].includes(id)?`<button type="button" aria-label="${T('Topics for ','Sujets de la section ')}${title(id)}" aria-expanded="false" aria-controls="topics-${id}" class="topics-toggle"><span aria-hidden="true"></span></button><div class="sub" id="topics-${id}">${all[id].related.map(k=>link(k)).join('')}</div>`:''}</div>`).join('')}<div class="mobilelinks">${['solutions','locations','resources','contact'].map(id=>link(id)).join('')}</div>${['jobs','employers','recruit'].includes(here)?btn('jobs',T('Career guide','Guide carrière'),'red'):quote('',null,'red')}</nav></div></header>`
const footer=()=>`<footer><details class="wrap family"><summary><span aria-hidden="true"></span>${T('Browse all divisions','Explorer tous les domaines')}</summary><nav>${groups.pages.map(k=>link(k)).join('')}</nav></details><div class="wrap bar">${logo(true)}<nav>${link('about',T('About','À propos'))}${link('contact')}${link('privacy')}${link('access')}${link('solutions')}</nav><small>© 2027 &nbsp; WARDENS.CA</small></div></footer>`
function directory(){
 let lists=[['fire','plans training emergency drills'],['protection','watch security vacant parking'],['gear','chairs kits field apparel'],['technology','software cyber'],['recruit','jobs employers']]
 return `<section class="directory" id="directory"><div class="wrap">
 <div class="bar"><h2>${title('solutions')}</h2>${link('industries',T('Explore by industry','Voir par secteur'),'caps')}</div>
 <div class="cols">${lists.map(([k,list])=>`<div><h3>${link(k)}</h3>${list.split(' ').map(id=>link(id)).join('')}</div>`).join('')}</div></div></section>`
}
function home(){
 const picks=['plans','chairs','training','solutions','help'], labels=T(['Fire safety plans','Evacuation chairs','Team training','Other solutions','Help me choose'],['Plans de sécurité incendie','Chaises d’évacuation','Formation des équipes','Autres solutions','Aidez-moi à choisir'])
 const sub=T(['Create or update a plan','Compare equipment','Organize a group session'],['Créer ou réviser un plan','Comparer les équipements','Organiser une séance de groupe'])
 return `<section class="hero"><picture><source media="(max-width:680px)" srcset="/assets/warehouse-sm.webp"><img src="/assets/warehouse.webp" width="1672" height="941" fetchpriority="high" alt="${L(imageDescriptions.warehouse)}"></picture>
 <div class="wrap heroIn"><div class="intro"><div class="eyebrow">${T('Workplace fire safety','Sécurité incendie au travail')}</div><h1>${T('Is your team<br>ready to<br>evacuate?','Votre équipe<br>est-elle prête<br>à évacuer?')}</h1><p>${T('Prepare for your next drill with a site-specific fire safety plan, trained wardens and the right equipment.','Préparez votre prochain exercice avec un plan adapté à votre immeuble, des responsables formés et le bon équipement.')}</p></div>
 <form id="choice" class="choice" action="${path('solutions')}"><fieldset><legend>${T('What do you need?','De quoi avez‑vous besoin?')}</legend>
 ${picks.map((k,i)=>`<label><input type="radio" name="service" value="${k}" ${!i?'checked':''}>${labels[i]}</label>`).join('')}</fieldset>
 <button class="btn red">${T('Continue','Continuer')}</button></form>
 <a class="viewall caps" href="#directory">${T('Explore all solutions','Voir toutes les solutions')}</a></div></section>
 <section class="shortcuts"><div class="wrap">${picks.slice(0,3).map((k,i)=>link(k,`<b>0${i+1}</b><span><strong>${labels[i]}</strong>${sub[i]}</span>`)).join('')}</div></section>
 <section class="multi"><div><div class="eyebrow">${title('multi')}</div><h2>${T('Managing more than one site?','Vous gérez plusieurs immeubles?')}</h2>
 <p>${T('Group your plan reviews, training dates and equipment needs in one request. Start with a pilot building or plan the entire rollout.','Regroupez les plans, la formation et l’équipement dans une même demande. Commencez par un site pilote ou incluez tous vos immeubles.')}</p>
 ${btn('multi',T('Plan a multi-site project','Planifier un projet multisite'))}</div>${pic('tower')}</section>
 ${directory()}
 <section class="features"><div class="wrap">${[['training','class','Training for your team|Formez votre équipe','Plan warden training, extinguisher instruction or a drill for each shift.|Prévoyez une formation ou un exercice d’évacuation pour chaque quart de travail.','Plan a session|Planifier une séance'],['chairs','chair','Equipment for your site|Équipez votre immeuble','Compare chairs, cabinets and warden kits. Specify quantities for each building.|Comparez les chaises, les armoires et les trousses. Précisez les quantités par immeuble.','Explore equipment|Voir l’équipement']].map(([k,img,name,p,a])=>`<article>${pic(img)}<div><h3>${L(name)}</h3><p>${L(p)}</p>${link(k,L(a),'caps accent')}</div></article>`).join('')}</div></section>`
}
const official=(href,name)=>`<a class="external" href="${href}">${name}</a>`
const jobs=()=>`<section class="block"><h2>${T('Official hiring pages','Sites officiels de recrutement')}</h2>${official('https://'+T('parks','parcs')+'.canada.ca/agence-agency/emplois-jobs/postuler-apply',T('Parks Canada','Parcs Canada'))}${official('https://www.canada.ca/'+T('en/correctional-service/services/you-csc/working-csc/apply-job.html','fr/service-correctionnel/services/scc-vous/travailler-scc/postuler-emploi.html'),T('Correctional Service Canada','Service correctionnel Canada'))}${official('https://www.ontario.ca/'+T('page/become-conservation-officer','fr/page/devenir-agent-de-protection-de-la-nature'),T('Ontario conservation officers','Agents de protection de la nature de l’Ontario'))}<p>${T('Links reviewed January 1, 2027. Check each posting for current eligibility.','Liens vérifiés le 1er janvier 2027. Consultez les critères de chaque offre.')}</p></section>`
const source=()=>`<p class="source">${official('https://www.'+T('ccohs','cchst')+'.ca/oshanswers/hsprograms/planning.html',T('Further reading · Canadian Centre for Occupational Health and Safety','Pour en savoir plus · Centre canadien d’hygiène et de sécurité au travail'))}</p>`
function worksheet(k){
 const fields={
 vacant:['Community','Property type','Duration band','Visit frequency','Written requirements','Condition observed','Follow-up owner','Review status'],
 software:['Requirement','Priority','Option A','Option B','Evidence needed','Review date'],
 kits:['Role','Item','Size or marking','On hand','Needed','Replacement date'],
 apparel:['Garment','Colour','Size','Units','Customization','Delivery region'],
 parking:['Municipality','Type of lot','Space count','Permit type','Review process','Reporting needs'],
 field:['Activity','Season','Individual units','Shared units','Delivery region'],
 employers:['Jurisdiction','Employer type','Position','Season','Language','Hiring authority']
 }
 const fr={
 vacant:['Localité','Type d’immeuble','Durée approximative','Fréquence des visites','Exigences écrites','État observé','Responsable du suivi','État de la révision'],
 software:['Exigence','Priorité','Option A','Option B','Preuve requise','Date de révision'],
 kits:['Rôle','Article','Taille ou inscription','En stock','Quantité requise','Remplacement'],
 apparel:['Vêtement','Couleur','Taille','Quantité','Personnalisation','Région de livraison'],
 parking:['Municipalité','Type de stationnement','Nombre de places','Type de permis','Processus de révision','Rapports souhaités'],
 field:['Activité','Saison','Articles individuels','Articles partagés','Région de livraison'],
 employers:['Province ou territoire','Type d’employeur','Poste','Saison','Langue','Autorité d’embauche']
 }
 if(!fields[k])return ''
 return '<section class="worksheet"><h2>'+ (k==='vacant'?T('Site visit report','Rapport de visite'):T('Planning worksheet','Fiche de préparation'))+'</h2><p class="no-print">'+T('Print one sheet per item. Entries stay on this page and clear on navigation. Leave out names, addresses and access details.','Imprimez une fiche par article. Les données s’effacent en quittant la page. Omettez les noms, adresses et consignes d’accès.')+'</p><div class="formgrid">'+T(fields[k],fr[k]).map(label=>'<label>'+label+'<input type="text" autocomplete="off" maxlength="32"><span></span></label>').join('')+'</div><button class="btn" data-print>'+T('Print worksheet','Imprimer la fiche')+'</button></section>'
}
const card=k=>link(k,`${pic(all[k].image)}<div><h3>${title(k)}</h3><p>${L(all[k].content[0]||'Prepare one printable brief for several buildings.|Préparez un résumé imprimable pour plusieurs immeubles.')}</p></div>`,'card')
const related=ids=>`<nav class="related">${ids.map(k=>link(k)).join('')}</nav>`
const allowed=['plans','training','chairs','kits','extinguisher','drills','maps','annual','response','field','apparel','emergency']
function detail(p){
 const {content:d,related:links,key:k}=p
 const isHub=k in hubs
 const warning=k=='watch'?`<aside class="danger">${T('For a fire or immediate danger, call 911. This site does not dispatch responders.','En cas d’incendie ou de danger immédiat, composez le 911. Ce site ne dépêche aucun secours.')}</aside>`:''
 let lead=allowed.includes(k)?quote(k):k==='recruit'?btn('jobs',T('Explore careers','Voir les carrières'))+' '+btn('employers',T('For employers','Employeurs'),'outline'):isHub||k==='jobs'?'':`<a href="#check" class="btn">${T('Planning checklist','Liste de préparation')}</a>`
 const kind=groups.buyers.includes(k)?'industries':k==='recruit'?'solutions':k==='jobs'||k==='employers'?'recruit':groups.topics.slice(-4).includes(k)?'resources':nav.find(n=>n!==k&&all[n].related.includes(k))||'solutions'
 let top=`<div class="wrap"><div class="crumbs">${link('home','Wardens.ca')} / ${link(kind)}</div>${warning}
 <section class="lead"><div><h1>${title(k)}</h1><p>${L(d[0])}</p>${lead}</div>${pic(p.image)}</section>`
 if(isHub)return top+`<div class="cards">${links.map(card).join('')}</div></div>`
 const pairs=d.length===6?[[L(d[1]),L(d[2])],[L(d[3]),L(d[4])]]:[[groups.buyers.includes(k)?T('A practical example','Un exemple concret'):T('What to clarify','Points à préciser'),L(d[1])]]
 const checks=L(d.at(-1)).split(';')
 return top+`<div class="article"><div>${k==='jobs'?jobs():''}
 ${pairs.map(([h,txt])=>`<section><h2>${h}</h2><p>${txt}</p></section>`).join('')}
 ${['plans','emergency','training','response','drills','roles','drillguide','review'].includes(k)?source():''}
 ${k==='chairs'?chairTable():''}
 ${k==='recruit'?jobs():''}
 <h2>${T('Related topics','Sujets connexes')}</h2>${related(links)}</div>
 <div class="check" id="check"><div class="eyebrow">${T('Planning checklist','Liste de préparation')}</div><h2>${T('What to prepare','À préparer')}</h2>
 ${checks.map((s,i)=>`<label><input type="checkbox" data-check="${i}">${s}</label>`).join('')}
 <button class="btn" data-print>${T('Print checklist','Imprimer la liste')}</button></div>${worksheet(k)}</div></div>`
}
function chairTable(){
 return `<h2>${T('Compare two offers','Comparer deux offres')}</h2><table><thead><tr><th>${T('Cost item','Poste')}</th><th>A</th><th>B</th></tr></thead><tbody>${T(['Chairs','Storage','Freight','Instruction','Service'],['Chaises','Rangement','Transport','Formation','Entretien']).map((s,i)=>`<tr><th>${s}</th>${['A','B'].map(b=>`<td><input aria-label="${s} ${b}" type="number" min="0" step="0.01" placeholder="—" data-cost="${b}" id="cost${b}${i}"></td>`).join('')}</tr>`).join('')}<tr><th>${T('Subtotal','Sous-total')}</th><td id="totA">—</td><td id="totB">—</td></tr></tbody></table><p>${T('Use quoted totals in CAD before tax. Blank items are excluded.','Utilisez les montants proposés en dollars canadiens avant taxes. Les cases vides sont exclues.')}</p>`
}
const options=()=>Object.fromEntries(allowed.map(k=>[k,title(k)]))
function contactForm(){
 return `<section class="sheet contact"><h2>${T('Ask about a project','Poser une question sur un projet')}</h2>
 <p>${T('For plans, training or equipment. For job openings, see the','Pour les plans, la formation et le matériel. Pour les offres d’emploi, consultez le')} ${link('jobs',T('career guide','guide des carrières'))}.</p>
 <form id="contactForm" method="post" data-endpoint="${endpoint}" autocomplete="off" hidden>
 <div class="formgrid">
 <label>${T('Name','Nom')}<input name="name" autocomplete="name" required maxlength="100"></label>
 <label>${T('Email','Courriel')}<input type="email" name="email" required autocomplete="email" maxlength="190"></label>
 <label class="message">${T('What do you need?','De quoi avez-vous besoin?')}<textarea name="message" required rows="4" maxlength="1500" aria-describedby="contactHelp"></textarea></label>
 </div>
 <p id="contactHelp">${T('Leave out floor plans, access codes and personal records.','Omettez les plans d’étage, les codes d’accès et les dossiers personnels.')}</p>
 <p>${endpoint?T('Formspree stores your message and contact details and forwards them to High Intent for Wardens.ca when you send.','À l’envoi, Formspree conserve votre message et vos coordonnées et les transmet à High Intent pour Wardens.ca.'):T('Preview only. You can review a sample message without sending it.','Aperçu seulement. Vous pouvez vérifier un exemple de message sans l’envoyer.')} ${link('privacy')}</p>
 <div class="actions"><button class="btn red" type="submit">${T('Review message','Vérifier le message')}</button></div>
 <p role="alert"></p></form>
 <div id="contactReview" hidden><h3 tabindex="-1">${T('Your message','Votre message')}</h3><pre></pre>
 <p role="status"></p><div class="actions">
 <button class="btn red" id="contactSend" type="button" hidden>${T('Send message','Envoyer le message')}</button>
 <button class="btn" id="contactEdit" type="button">${T('Edit','Modifier')}</button></div></div>
 <noscript>${T('Call us or enable JavaScript to review your message.','Appelez-nous ou activez JavaScript pour vérifier votre message.')}</noscript></section>`
}
function utility(k){
 const text={
 about:['Wardens.ca helps Canadian property managers and field teams prepare project requests. Start with a plan, a training group or an equipment list.|Wardens.ca aide les gestionnaires immobiliers et les équipes de terrain du Canada à préparer leurs demandes. Commencez par un plan, un groupe à former ou une liste de matériel.','Use the worksheets to compare scope and document decisions. Check professional qualifications, local requirements and product suitability with the responsible specialists.|Utilisez les fiches pour comparer les mandats et consigner vos décisions. Vérifiez les qualifications, les exigences locales et la pertinence des produits avec les spécialistes concernés.'],
 contact:['For a building or equipment enquiry, prepare a short project summary. Keep drawings, access instructions and personal records private.|Pour une demande concernant un bâtiment ou du matériel, préparez un bref résumé. Gardez vos plans, consignes d’accès et dossiers personnels confidentiels.','For a fire or immediate danger, call 911. This website cannot dispatch responders.|En cas d’incendie ou de danger immédiat, composez le 911. Ce site ne dépêche pas de secours.'],
 access:['Use the skip link to go directly to the main content. Navigate with Tab, use the arrow keys to change a radio selection and press Escape to close the menu.|Utilisez le lien d’évitement pour accéder au contenu principal. Utilisez Tab pour naviguer, les flèches pour changer la sélection et Échap pour fermer le menu.','For help with the information on a page, note its title, language and the format you need. Leave out medical and personal information.|Pour obtenir de l’aide, précisez le titre de la page, la langue et le format souhaité. Omettez les données médicales et personnelles.'],
 privacy:['Project selections stay in this browser tab during planning. Clear your draft before leaving a shared computer. Printed and downloaded copies are yours to manage.|Les choix de projet restent dans cet onglet pendant la préparation. Effacez le brouillon avant de quitter un ordinateur partagé. Vous gérez les copies imprimées et téléchargées.',endpoint?'When you send a request, Formspree stores your contact details and project summary and forwards them to High Intent, which handles enquiries for Wardens.ca. Do not include sensitive files, credentials or personal records. For access or corrections, email info@highintent.ca.|Lorsque vous envoyez une demande, Formspree conserve vos coordonnées et le résumé du projet et les transmet à High Intent, qui traite les demandes pour Wardens.ca. N’ajoutez aucun fichier sensible, identifiant ou dossier personnel. Pour consulter ou corriger une demande, écrivez à info@highintent.ca.':'The planner does not transmit your contact details. You may print or copy your summary. External links open services with their own privacy practices.|Le planificateur ne transmet pas vos coordonnées. Vous pouvez imprimer ou copier le résumé. Les sites externes ont leurs propres pratiques de confidentialité.'],
 locations:['Plan for one location or several anywhere in Canada. Delivery, travel, language and provider availability need confirmation for each project.|Préparez votre projet pour un ou plusieurs sites au Canada. La livraison, les déplacements, la langue et la disponibilité doivent être confirmés pour chaque projet.','For equipment, identify your delivery municipality and whether you need indoor delivery. For on-site work, include the type of property, number of buildings and preferred dates. Any community can be entered in the planner.|Pour le matériel, indiquez la municipalité et le besoin de livraison intérieure. Pour le travail sur place, indiquez le type de bâtiment, le nombre de sites et les dates souhaitées. Le planificateur accepte toutes les localités.'],
 missing:['The address may have changed. Browse the available topics or return to the homepage.|L’adresse a peut-être changé. Consultez les sujets ou revenez à l’accueil.','']
 }[k]
 return `<div class="wrap narrow"><div class="crumbs">${link('home','Wardens.ca')}</div><h1>${k==='missing'?'404 · ':''}${title(k)}</h1><p>${L(text[0])}</p><p>${L(text[1])||''}</p>
 ${k==='locations'?`<p>${T('Alberta · British Columbia · Manitoba · New Brunswick · Newfoundland and Labrador · Northwest Territories · Nova Scotia · Nunavut · Ontario · Prince Edward Island · Québec · Saskatchewan · Yukon','Alberta · Colombie-Britannique · Île-du-Prince-Édouard · Manitoba · Nouveau-Brunswick · Nouvelle-Écosse · Nunavut · Ontario · Québec · Saskatchewan · Terre-Neuve-et-Labrador · Territoires du Nord-Ouest · Yukon')}</p>`:''}
 ${k==='contact'?`<p>${T('Project enquiries','Demandes de projet')} · ${phone()}</p>${contactForm()}`:''}
 ${k==='missing'?btn('home','Wardens.ca'):quote()} ${related(['solutions','resources',k==='contact'?'jobs':'contact'])}</div>`
}
function body(k){
 if(k==='home')return home()
 if(k==='solutions')return `<div class="wrap narrow"><h1>${T('Find the right starting point','Par où commencer?')}</h1><p>${T('Choose a situation to see what to prepare. For a career enquiry, go directly to official hiring resources.','Choisissez une situation pour voir quoi préparer. Pour un emploi, consultez les organismes qui recrutent.')}</p>
 ${related(['plans','training','chairs','multi','jobs'].map(x=>x)).replace(title('plans'),T('Our building has changed','Notre immeuble a changé')).replace(title('training'),T('We have a new shift','Nous avons un nouveau quart')).replace(title('chairs'),T('We need equipment','Il nous faut du matériel')).replace(title('multi'),T('We manage several sites','Nous gérons plusieurs sites'))}</div>`+directory()
 if(['multi','quote'].includes(k))return `<div class="wrap project"><div class="crumbs">${link('home','Wardens.ca')} / ${link('solutions')}</div><h1>${title(k)}</h1>
 <p>${k==='multi'?T('Use one location for buildings with the same scope. Separate sites when quantities, travel or delivery differ. Add a separate row for each location that needs its own quantities.','Regroupez les immeubles aux besoins identiques. Séparez les sites quand les quantités, les déplacements ou la livraison diffèrent. Ajoutez une ligne par emplacement pour préciser les quantités.'):T('Choose one or more items. Review the scope before sharing it with your team.','Choisissez un ou plusieurs éléments. Vérifiez le mandat avant de le transmettre à votre équipe.')}</p>
 <div id="planner" data-endpoint="${endpoint}"></div><noscript>${T('Enable JavaScript to prepare a project summary.','Activez JavaScript pour préparer le résumé de votre projet.')}</noscript>
 <div class="actions">${T('Discuss your project by phone','Parlez de votre projet par téléphone')} ${phone()}</div>
 <p class="note">${T('For planned work only. Do not include plans, access details, passwords or personal health information.','Pour les travaux planifiés seulement. Ne joignez aucun plan, renseignement sur les accès, mot de passe ou renseignement médical.')} ${link('privacy')}</p></div>`
 if(all[k].content.length)return detail(all[k])
 return utility(k)
}
const indexable=k=>!['quote','missing'].includes(k)
const urls=[]
for(lang=0;lang<2;lang++)for(here of Object.keys(all)){
 const k=here, meta=all[k], page=path(k)
 if(urls.includes(page))throw Error('Duplicate '+page)
 if(indexable(k))urls.push(page)
 let name=(k==='contact'?T('Contact our team','Joindre notre équipe'):title(k))+' | Wardens.ca',description=meta.content.length?L(meta.content[0]):k==='home'?T('Plan fire safety reviews, group training, drills and evacuation equipment for Canadian workplaces.','Préparez vos révisions de plans de sécurité incendie, vos formations, vos exercices et vos achats d’équipement au Canada.'):title(k)+T(' · Planning resources for Canadian properties and teams.',' · Ressources de planification pour les immeubles et les équipes au Canada.')
 const data={lang:locale[lang],id:k,urls:Object.fromEntries(Object.keys(all).map(key=>[key,path(key)])),options:options()}
 const json={'@context':'https://schema.org','@type':k==='home'?'WebSite':'WebPage',url:origin+page,name:k==='home'?'Wardens.ca':name,inLanguage:locale[lang]+'-CA',description}
 const schema=[json]
 if(k==='home')schema.push({'@context':'https://schema.org','@type':'Organization',name:'Wardens.ca',url:origin+'/',logo:origin+'/assets/Wardens-Primary.svg'})
 else if(k!=='missing')schema.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:['home',k].map((v,i)=>({'@type':'ListItem',position:i+1,name:i?title(v):'Wardens.ca',item:origin+path(v)}))})
 const html=`<!doctype html><html lang="${locale[lang]}-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${name}</title><meta name="description" content="${description}"><meta name="robots" content="${production&&indexable(k)?'index,follow':'noindex,nofollow'}">
 <link rel="icon" href="/assets/Wardens-Favicon.svg"><link rel="canonical" href="${origin+page}">
 ${locale.map((l,i)=>`<link rel="alternate" hreflang="${l}-CA" href="${origin+path(k,i)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${origin+path(k,0)}">
 <meta property="og:title" content="${name}"><meta property="og:type" content="website"><meta property="og:url" content="${origin+page}"><meta property="og:image" content="${origin}/assets/${meta.image}.webp"><meta property="og:description" content="${description}">
 ${k==="home"?`<link rel="preload" as="font" href="/assets/BarlowCondensed_700Bold.woff" type="font/woff" crossorigin>`:""}<link rel="stylesheet" href="/style.css"><script type="application/ld+json">${JSON.stringify(schema)}</script><script id="page" type="application/json">${JSON.stringify(data)}</script><script src="/planner.js" defer></script></head>
 <body>${banner()}<noscript><nav class="wrap fallback">${link("solutions")} ${link("contact")} ${quote()}</nav></noscript><main id="main">${body(k)}</main>${footer()}</body></html>`
 out(page.slice(1)+'index.html',html)
 if(k==='missing')out(lang?'fr/404.html':'404.html',html)
}
out('index.html',`<!doctype html><html lang="en-CA"><meta charset="utf-8"><title>Wardens.ca</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/en/"><link rel="canonical" href="${origin}/en/"><body><a href="/en/">English</a> · <a href="/fr/">Français</a></body></html>`)
out('robots.txt',production?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
out('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(production?urls:[]).map(u=>'<url><loc>'+origin+u+'</loc></url>').join('')+'</urlset>')
const canonicalRules=production?`RewriteCond %{HTTP_HOST} ^(www\\.)?wardens\\.ca$ [NC]
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^ https://wardens.ca%{REQUEST_URI} [R=301,L]
`:''
out('.htaccess',`DirectoryIndex index.html
ErrorDocument 404 /404.html
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule ^\\.well-known/ - [L]
${canonicalRules}RewriteRule ^$ /en/ [R=302,L]
</IfModule>
<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`)
out('fr/.htaccess','ErrorDocument 404 /fr/404.html\n')
console.log(Object.keys(all).length+' route pairs • '+urls.length+' eligible URLs • '+(production?'production':'private preview'))


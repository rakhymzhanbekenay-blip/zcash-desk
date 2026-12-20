'use strict'
const $=s=>document.querySelector(s), key='zd-demo-v1', server=document.body.hasAttribute('data-server')
let ram,storage=true,sort='latest',logFilter='sortLogs',logQuery='',teamFilter='allTeam'
function get(k){try{return localStorage.getItem(k)}catch{storage=false}}
function put(k,v){try{localStorage.setItem(k,v)}catch{storage=false}}
const load=()=>{const raw=get(key);if(raw&&storage)return JSON.parse(raw);if(!ram){ram=Desk.seed();save(ram)}return ram}
function save(d){ram=d;put(key,JSON.stringify(d))}
const langs=['ru','kk','en']
let lang=Math.max(0,langs.indexOf(get('zd-language'))),role='owner',data,selected,filter='all',query='',page='orders',mobile=false,pending=false,toastTimer,session
const t=k=>dict[k]?.[lang]||k
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const money=z=>new Intl.NumberFormat(['ru-RU','kk-KZ','en-US'][lang],{maximumFractionDigits:3}).format(z/Desk.rate)+' ₸'
const time=n=>new Date(n).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
const date=n=>new Date(n).toLocaleDateString(['ru-RU','kk-KZ','en-US'][lang],{day:'numeric',month:'short'})
const name=o=>o.art?t(o.name):escape(o.name)
const state=o=>o.state||Desk.status(o)
const own=()=>role==='owner'
const paths={
 sort:'M3 6h18 M3 12h12 M3 18h6',
 print:'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v7H6z M17 11h1',
 download:'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
 people:'M15 21v-3a6 6 0 0 0-12 0v3 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4a4 4 0 0 1 0 7 M18 14q4 1 4 7',
 check:'M4 12l5 5L20 6',
 orders:'M4 4h16v16H4z M8 9h8 M8 14h6',
 log:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M15 15l6 6',
 add:'M5 12h14 M12 5v14',close:'M6 6l12 12 M6 18L18 6',
 demo:'M9 3h6 M10 3v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3 M8 14h8',
 wait:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
 part:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 3v18 M15 6v12 M18 9v6',
 ready:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M8 12l3 3 5-6',
 extra:'M12 3L2 21h20z M12 10v4 M12 17v.3',
 given:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10 M7.5 5l9 4',
 request:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M21 14v4 M17 21h4',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 cash:'M3 6h18v13H3z M3 10h18 M7 15h3',reset:'M3 11a9 9 0 1 1 2 7 M3 5v6h6',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 9a3 3 0 1 1 5 2l-2 2v1 M12 17v.2'}
const icon=(k,size=18)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
Object.assign(paths,{refund:paths.reset,draft:paths.orders,cancelled:paths.close,activate:paths.check,unmatched:paths.help,prepared:paths.lock,wrongCode:paths.extra})
const pill=s=>`<span class="pill ${s}">${icon(s,15)}${t(s)}</span>`
const btn=(action,label,ic='',cl='')=>`<button class="btn ${cl}" data-do="${action}">${ic?icon(ic):''}${label}</button>`
function selector(id,keys,val,label,custom){
 return `<span class="select"><select id="${id}" aria-label="${t(label)}" class="${id==='team'?'field':''}">${keys.map((k,i)=>`<option value="${k}" ${val===k?'selected':''}>${custom?custom[i]:t(k)}</option>`).join('')}</select></span>`
}
function notice(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',3600)}
async function call(payload){
 if(server){
   const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session},body:JSON.stringify(payload||{})})
   const a=await r.json();if(!r.ok)throw Error(a.error);return a
 }
 function run(){
   const d=load()
   const outcome=payload?Desk.act(d,role,payload):null
   if(payload)save(d)
   return {data:Desk.view(d,role),outcome}
 }
 return navigator.locks? navigator.locks.request(key,run):run()
}
function setData(d){data=d;role=d.who;if(!own()){page='orders';teamFilter='allTeam';if(!['latest','oldest'].includes(sort))sort='latest'}}
async function update(p){
 if(pending)return
 pending=true
 if(p.action==='sync')notice(t('syncing'))
 try{
   const res=await call({...p,epoch:data.epoch})
   setData(res.data)
   if(['create','reset'].includes(p.action)){teamFilter='allTeam';query='';filter='all';selected=data.orders[0]?.id;mobile=p.action==='create';page='orders'}
   if(p.id&&selected===p.id){filter='all';teamFilter='allTeam'}
   $('#modal').close();render()
   if(p.action==='create'&&p.items)printReceipt(data.orders[0])
   if(p.action==='assign')notice(t('assigned'))
   if(p.action==='prepare')showPass(data.orders.find(x=>x.id===p.id))
   if(['blocked','wrongCode','needCode'].includes(res.outcome))notice(t(res.outcome))
   else if(p.action==='issue')notice(t('given')+' · #'+p.id)
   else if(p.action==='pay')notice(t('received')+' · '+money(p.kzt*Desk.rate))
   else if(p.action==='sync')notice(t('reconciled'))
 }catch(e){
   $('#modal').close();notice(t(e.message==='sync'?(p.action==='sync'?'syncError':'syncFirst'):dict[e.message]?e.message:'failed'))
   await refresh()
 }finally{pending=false}
}
async function refresh(){
 try{setData((await call()).data);render()}
 catch(e){$('#app').textContent=t(e.message==='forbidden'?'forbidden':'failed')}
}
function header(){
 const tab=k=>`<button class="tab ${page===k?'on':''}" data-do="${k}">${icon(k)}${t(k)}</button>`
 return `<header><nav class="wrap"><div class="brand"><span class="mark">Z</span>Zcash Desk</div>
 <div class="switch">${tab('orders')}${own()?tab('log'):''}${own()&&!data.live?'<button class="tab" data-do="proof">'+icon('demo')+t('proof')+'</button>':''}</div>
 <div class="flex tools"><button class="mode" data-do="help" title="${t('help')}">${icon('help',16)}${data.live?'Testnet':t('help')}</button>
 ${selector('lang',langs,langs[lang],'lang',['RU','ҚАЗ','EN'])}
 <div class="role"><span class="ava">${t(role)[0]}</span>${server?'<b>'+t(role)+'</b>':selector('role',['owner','a','b'],role,'role')}</div></div></nav></header>`
}
function activity(e,full=false){
 if(e.action==='unmatched')return '<p class="sub">'+date(e.time)+' · '+t('unknown')+' '+e.amount+'</p>'
 const ic={created:'orders',given:'given',blocked:'lock',reconciled:'ready',received:'cash',approved:'ready',assigned:'people'}[e.action]||e.action
 return `<div class="activity ${full?'logline':''}"><span class="symbol ${e.action}">${icon(ic,18)}</span><div class="grow"><b>${full?'<button class="link" data-order="'+e.id+'">#'+e.id+'</button> · ':''}${t(e.action)}</b>
 <div class="sub">${t(e.actor)}${e.team?' · '+t(e.team):''}${e.amount?' · '+money(e.amount):''}${e.reason?' · '+escape(e.reason):''}${full?' · '+date(e.time):''}</div></div><time>${time(e.time)}</time></div>`
}
function accepted(o,f){
 const s=state(o)
 return f==='all'||s===f||f==='open'&&['part','wait'].includes(s)||f==='review'&&(s==='extra'||own()&&o.given&&o.total!==o.paid&&o.approved!==o.paid)
}
function row(o){
 const balance=o.draft||o.cancelled||o.refunded?0:o.total-o.paid
 return `<button class="row" data-order="${o.id}">
 <span class="id">#${o.id}</span>
 <span class="product"><b class="ell">${name(o)}</b><small>${date(o.time)} · ${time(o.time)}</small></span>
 ${own()?`<span class="staff">${t(o.team==='both'?'bothShort':o.team)}</span>
 <span class="money">${money(o.total)}<small>${Desk.zec(o.total)} ZEC</small></span>
 <span class="paidcol">${balance===0?icon('check',15):''}${money(o.paid)}<span class="track ${balance<=0?'complete':''}"><i style="width:${Math.min(100,100*o.paid/o.total)}%"></i></span></span>
 <span class="balance ${balance<0?'over':''}">${balance===0?'—':(balance<0?'+':'')+money(Math.abs(balance))}</span>`:''}
 <span class="state">${pill(state(o))}</span><i class="chev"></i></button>`
}
function filtered(){
 const q=query.toLowerCase().trim()
 const seq=data.orders.filter(o=>accepted(o,filter)&&('#'+o.id+' '+(o.art?t(o.name):o.name)).toLowerCase().includes(q)&&(teamFilter==='allTeam'||o.team===teamFilter||o.team==='both'))
 return seq.sort((a,b)=>sort==='oldest'?a.id-b.id:sort==='highest'?b.total-a.total:sort==='owing'?(b.total-b.paid)-(a.total-a.paid):b.id-a.id)
}
function search(id,value,label){
 return `<label class="search">${icon('search',17)}<input type="search" value="${escape(value)}" id="${id}" placeholder="${t(label)}" aria-label="${t(label)}"></label>`
}
function journal(){
 const matches=data.events.filter(e=>(logFilter==='sortLogs'||(logFilter==='issuances'?['given','blocked','prepared','wrongCode']:['received','reconciled','approved','refund']).includes(e.action))&&('#'+e.id+' '+t(e.actor)+' '+t(e.action)).toLowerCase().includes(logQuery.trim().toLowerCase()))
 return `<div class="bar">${search('logSearch',logQuery,'findEvent')}${selector('logFilter',['sortLogs','issuances','payments'],logFilter,'log')}</div>`+(matches.map(e=>activity(e,true)).join('')||'<p class="empty">'+t('noEvents')+'</p>')
}
function queue(){
 const list=filtered()
 const secondary=['wait','part','refund','cancelled',...(own()?['draft']:[])]
 const detail=selector('statusFilter',['moreStates',...secondary],secondary.includes(filter)?filter:'moreStates','status',[t('moreStates'),...secondary.map(k=>t(k)+' · '+data.orders.filter(o=>state(o)===k).length)])
 const filters=['all','open','ready','given','review'].map(k=>{
   const count=data.orders.filter(o=>accepted(o,k)).length
   return `<button class="filter ${k===filter?'on':''}" data-filter="${k}">${t(k)}<span>${count}</span></button>`
 }).join('')
 const sum=field=>list.reduce((x,o)=>x+field(o),0)
 return `<div class="filters">${own()?'<button class="filter daily" data-do="daily">'+t('daily')+'</button>':''}${filters}${detail}</div><div class="bar">${search('search',query,'search')}
 <div class="flex opts">${own()?'<div class="opt">'+icon('people',16)+selector('staffFilter',['allTeam','a','b'],teamFilter,'assignee')+'</div>':''}
 <div class="opt">${icon('sort',16)}${selector('sort',own()?['latest','oldest','highest','owing']:['latest','oldest'],sort,'sort')}</div></div></div>
 <section class="list ${own()?'':'limited'}">
 <div class="row head"><span>№</span><span>${t('order')}</span>${own()?'<span class="staff">'+t('assignee')+'</span><span class="money">'+t('amount')+'</span><span class="paidcol">'+t('paid')+'</span><span class="balance">'+t('left')+'</span>':''}<span class="state">${t('status')}</span><span></span></div>
 ${list.map(row).join('')||noOrders()}</section>
 ${own()&&list.length?`<div class="totals"><span>${t('paid')} <b>${money(sum(o=>o.paid))}</b></span><span>${t('remaining')} <b>${money(sum(Desk.due))}</b></span></div>`:''}
 <div class="foot">${icon('lock',15)}${own()?(data.live?'Testnet · '+t('unknown')+' '+data.unmatched:t('mode')):t('staff')} <button data-do="help">${t('help')}</button></div>`
}
function noOrders(){return '<div class="empty">'+t('empty')+(query||filter!=='all'||teamFilter!=='allTeam'?btn('clear',t('clear')):'')+'</div>'}
function ticket(o){
 const s=state(o),due=o.total-o.paid,owing=['part','wait'].includes(s)
 const label=owing?'due':s==='extra'?'extra':'total',value=owing?due:s==='extra'?-due:o.total
 return `<aside role="dialog" aria-label="${t('detail')}" aria-modal="true"><div class="drawerhead pair flex"><b>${t('detail')}</b><button class="icon" data-do="back" aria-label="${t('close')}">${icon('close',22)}</button></div><div class="ticket"><div class="pair flex"><strong>№ ${o.id}</strong>${pill(s)}</div><h2>${name(o)}</h2>
 ${own()?`<div class="sub">${t(label)}</div><div class="big">${money(value)}</div><div class="coin">${Desk.zec(value)} ZEC</div>
 <div class="track ${due<=0?'complete':''}"><i style="width:${Math.min(100,100*o.paid/o.total)}%"></i></div>
 <div class="pair flex summary"><span>${t('paid')} <b>${money(o.paid)}</b></span><span>${t('total')} <b>${money(o.total)}</b></span></div>`:
 `<div class="sub">${t('staff')}</div>`}</div>
 ${own()?'<div class="assignment flex pair"><span>'+icon('people',16)+' '+t(o.team)+'</span>'+(!o.given?'<button class="link" data-do="assign">'+t('assign')+'</button>':'')+'</div>':''}
 <div class="actions">
 ${s==='draft'?btn('activate',t('activate'),'check','primary'):['refund','cancelled'].includes(s)?'<small>'+t('closed')+'</small>':
 s==='given'?`<div class="hint">${icon('lock',14)} ${t('given')}</div>${!data.live?btn('retry',t('retry'),'reset'):''}`:
 s==='ready'?pickupActions(o):
 s==='extra'?'<div class="note">'+t('check')+'</div>'+(own()?btn('approve',t('approve'),'ready'):''):
 own()?(data.live?'':btn('pay',(o.paid?t('topup')+' '+money(due):t('pay')),'cash','primary'))+btn('zip',t('request'),'request',data.live?'primary':''):
 '<div class="hint">'+t('unpaid')+'</div>'}
 ${own()?btn('receipt',t('receipt'),'print'):''}
 ${own()&&!o.paid&&!o.cancelled&&!o.given&&!o.refunded?btn('cancelOrder',t('cancelOrder'),'close'):''}
 ${own()&&o.paid>(o.refunded||0)?btn('refund',t('addRefund'),'reset'):''}
 ${own()&&o.txids?.length?'<details><summary>'+t('transactions')+'</summary>'+o.txids.map(x=>'<p class="sub">'+escape(x)+'</p>').join('')+'</details>':''}
 ${own()&&o.approved===o.paid?'<small>'+t('reviewed')+'</small>':''}
 ${own()&&o.given&&due!==0&&o.approved!==o.paid?'<div class="note">'+t('recheck')+'</div>':''}
 ${own()&&data.live?btn('sync',t('sync'),'reset')+'<small>'+t('manual')+' '+(data.updated?time(data.updated):'')+'</small>':''}
 </div>
 ${own()?`<div class="history"><div class="pair flex"><h3>${t('history')}</h3></div>${data.events.filter(e=>e.id===o.id).map(e=>activity(e)).join('')}</div>`:'<div style="height:20px"></div>'}</aside>`
}
function render(){
 document.documentElement.lang=langs[lang]
 const current=mobile&&data.orders.find(o=>o.id===selected)
 if(!current)mobile=false
 $('#app').innerHTML='<div '+(current?'inert':'')+'>'+header()+`<main class="wrap"><div class="pair flex headline"><h1>${t(page)}</h1><div class="flex opts">${page==='orders'&&own()?(filtered().length?'<button class="btn export" aria-label="'+t('export')+'" data-do="export">'+icon('download')+t('export')+'</button>':'')+btn('newReceipt',t('newReceipt'),'print')+btn('add',t('add'),'add','primary'):''}</div></div>
 ${!storage&&!server?'<div class="note">'+t('memory')+'</div>':''}
 ${page==='orders'?queue():journal()}</main></div>`+(current?'<div class="shade" data-do="back"></div>'+ticket(current):'')
 if(current)document.querySelector('aside .icon')?.focus({preventScroll:true})
}
function csvText(rows){
 return ['mode,order,status,total_kzt,paid_zat,due_zat,excess_zat,refund_record_zat,discount_zat',...rows.map(o=>[data.live?'testnet':'demo',o.id,state(o),o.total/Desk.rate,o.paid,Desk.due(o),Math.max(0,o.paid-o.total),o.refunded||0,o.discount||0].join(','))].join('\r\n')
}
function exportData(){
 const rows=filtered()
 modal(t('export'),'<p class="hint">'+t('exportNote')+'</p><b>'+t('orders')+' · '+rows.length+'</b><button class="btn primary">'+t('download')+'</button>',()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([csvText(rows)],{type:'text/csv;charset=utf-8'}))
 link.download='zcash-desk-'+(data.live?'testnet':'demo')+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);$('#modal').close()
 })
}
function modal(title,html,handler){
 const m=$('#modal')
 m.innerHTML=`<form class="modal"><div class="pair flex"><h2>${title}</h2><button class="icon" type="button" aria-label="${t('close')}" data-do="close">${icon('close',21)}</button></div>${html}<div role="alert" class="error" hidden></div></form>`
 m.querySelector('form').onsubmit=e=>{e.preventDefault();handler?.()}
 if(!m.open)m.showModal()
}
function field(k,value=''){
 return `<label>${t(k)} · ₸<input class="field" id="amount" type="number" min="1" step="1" max="1000000000" value="${value}" required></label><small id="equiv"></small>`
}
function showForm(o,pay){
 const before=o?.paid,id=o?.id
 modal(t(pay?'pay':'add'),(pay?'<b>#'+id+' · '+name(o)+'</b>':'<label>'+t('name')+'<input id="title" required maxlength="64" class="field" autofocus></label>')+
 field('amount',pay?(o.total-before)/Desk.rate:'')+
 (pay?'<small>'+t('mode')+'</small>':'<label>'+t('team')+selector('team',['both','a','b'],'both','team')+'</label>')+
 '<button class="btn primary">'+t(pay?'pay':'create')+'</button>',()=>{
  const kzt=Number($('#amount').value)
  update(pay?{action:'pay',kzt,before,id}:{action:'create',name:$('#title').value,kzt,team:$('#team').value})
 })
 const show=()=>{const x=Number($('#amount').value);$('#equiv').textContent=(Number.isSafeInteger(x)&&x>0&&x<=1e9?Desk.zec(x*Desk.rate)+' ZEC · ':'')+t('quote')+' 1 ZEC = 200 000 ₸'+(pay&&x*Desk.rate>o.total-before?' · '+t('more'):'')}
 $('#amount').oninput=show;show()
}
function experiment(){
 const s=Desk.base(true)
 for(const name of ['A','B'])Desk.act(s,'owner',{epoch:s.epoch,action:'create',name,kzt:25000,team:'both'})
 const [b,a]=s.orders
 const output=(i,z,memoStr)=>({pool:'sapling',txid:String(i).repeat(64),outindex:0,confirmations:1,change:false,amountZat:z,memoStr})
 const first=output(1,9000000,b.ref)
 const rows=[output(0,12500000,''),first,first,output(2,3500000,b.ref)]
 let step=0
 function advance(){
   if(step===4){step=0;Desk.reconcile(s,[])}
   Desk.reconcile(s,rows.slice(0,++step))
   modal(t('proof'),'<p class="hint">'+t('experiment')+'</p>'+
    [a,b].map(o=>'<div class="pair flex"><b>'+o.name+' · '+Desk.zec(o.paid)+' ZEC</b>'+pill(state(o))+'</div>').join('')+
    '<small>'+t('unknown')+' · '+s.unmatched+'</small><div class="note"><b>'+step+' / 4 · '+Desk.zec(rows[step-1].amountZat)+' ZEC</b><p>'+t(['first','second','third','fourth'][step-1])+'</p></div><button class="btn primary">'+t(step===4?'again':'next')+'</button>',advance)
 }
 advance()
}
function zip(o){
 const due=o.total-o.paid
 const amount=()=>{
   const z=Desk.parseZec($('#portion').value.trim())
   if(z>due)throw Error('invalid')
   return z
 }
 modal(t('request'),`<p class="hint">${t('addrHelp')}</p><label>${t('addrLabel')}<input class="field" required id="address" placeholder="ztestsapling1…" autocomplete="off" spellcheck="false" ${data.live?'readonly value="'+escape(data.address)+'"':''}></label>
 <label>${t('portion')}<input class="field" required inputmode="decimal" maxlength="17" id="portion" value="${Desk.zec(due)}"></label>
 <small id="partInfo" aria-live="polite"></small><small>${t('splitHint')}</small>
 <div class="note">${t(data.live?'manual':'offline')}</div><button class="btn primary">${t('build')}</button>`,()=>{
   try{
    const z=amount()
    const uri=Desk.request(o,$('#address').value.trim(),z)
    const qr=new QRCode(0,0);qr.addData(uri);qr.make()
    modal('ZIP-321 · Testnet',`<strong>#${o.id} · ${Desk.zec(z)} ZEC</strong><small>${t('afterPart')} · ${Desk.zec(due-z)} ZEC</small><canvas id="qr"></canvas><small>${t('keep')}</small>
    <textarea class="field" id="uri" rows="4" aria-label="ZIP-321" readonly>${escape(uri)}</textarea>
    <div class="note">${t(data.live?'manual':'offline')}</div><button class="btn primary" id="copy">${t('copy')}</button>`,async()=>{
     $('#uri').select()
     try{await navigator.clipboard.writeText(uri);$('#copy').textContent=t('copied')}catch{if(document.execCommand('copy'))$('#copy').textContent=t('copied')}
    })
    const c=$('#qr'),n=qr.getModuleCount();c.width=c.height=(n+8)*8
    const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#000'
    qr.modules.forEach((r,y)=>r.forEach((on,x)=>{if(on)ctx.fillRect((x+4)*8,(y+4)*8,8,8)}))
   }catch(e){$('.error').hidden=false;$('.error').textContent=t(e.message==='invalid'?'badPart':'address')}
 })
 const preview=()=>{
   try{const z=amount();$('#partInfo').textContent=money(z)+' · '+t('afterPart')+' '+money(due-z)}
   catch{$('#partInfo').textContent=t('badPart')}
 }
 $('#portion').oninput=preview
 preview()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,.shade');if(!b||pending)return
 const {do:a,order,filter:f}=b.dataset
 const o=data?.orders.find(x=>x.id===selected)
 if(order){selected=+order;mobile=true;render();return}
 if(f){filter=f;mobile=false;render();return}
 switch(a){
  case 'orders':case 'log':page=a;mobile=false;render();break
  case 'back':mobile=false;render();break
  case 'clear':filter='all';teamFilter='allTeam';query='';render();break
  case 'newReceipt':if(own())newReceipt();break
  case 'receipt':printReceipt(o);break
  case 'daily':if(own())dailyReport();break
  case 'refund':if(own())refundForm(o);break
  case 'activate':update({action:'activate',id:o.id});break
  case 'cancelOrder':modal(t('cancelOrder'),'<b>#'+o.id+' · '+name(o)+'</b><p>'+t('cancelWarn')+'</p><button class="btn dark">'+t('cancelOrder')+'</button>',()=>update({action:'cancel',id:o.id}));break
  case 'assign':modal(t('assign'),'<b>#'+o.id+' · '+name(o)+'</b><label>'+t('team')+selector('team',['both','a','b'],o.team,'team')+'</label><button class="btn primary">'+t('save')+'</button>',()=>update({action:'assign',id:o.id,before:o.team,team:$('#team').value}));break
  case 'export':exportData();break
  case 'close':$('#modal').close();break
  case 'helpSample':
   if(!data.orders.some(x=>x.id===1055))return
   $('#modal').close();page='orders';filter='all';teamFilter='allTeam';query='';selected=1055;mobile=true;render();break
  case 'help':if(!server&&!data.live){deskHelp();break}modal(data.live?'Testnet':t('help'),'<p class="hint">'+t(server?'server':'local')+'</p><p>'+t(data.live?'testGuide':'guide')+'</p><div class="note">'+t('quote')+' · 1 ZEC = 200 000 ₸</div>'+(!server?'<a class="btn primary" href="'+(location.protocol==='file:'?'../Tour.html':'./Tour.html')+'" target="_blank" rel="noopener">'+t('tourLink')+'</a>':'')+(!data.live&&own()?btn('reset',t('reset'),'reset') :''));break
  case 'approve':modal(t('approve'),'<b>#'+o.id+' · '+t('extra')+' '+money(o.paid-o.total)+'</b><p class="hint">'+t('approval')+'</p><button class="btn primary">'+t('approve')+'</button>',()=>update({action:'approve',id:o.id,before:o.paid}));break
  case 'reset':modal(t('reset'),'<p>'+t('confirmReset')+'</p><button class="btn dark">'+t('reset')+'</button>',()=>update({action:'reset'}));break
  case 'add':case 'pay':showForm(o,a==='pay');break
  case 'proof':experiment();break
  case 'zip':zip(o);break
  case 'prepare':update({action:'prepare',id:o.id,previous:o.pickup?.key});break
  case 'showPass':showPass(o);break
  case 'renewCode':modal(t('renewCode'),'<p>'+t('replaceWarn')+'</p><button class="btn primary">'+t('renewCode')+'</button>',()=>update({action:'prepare',id:o.id,previous:o.pickup?.key}));break
  case 'issue':modal(t('confirm'),'<b>#'+o.id+' · '+name(o)+'</b><p class="hint">'+t('askCode')+'</p><label>'+t('pickup')+'<input class="field codeInput" id="pickupCode" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" required autofocus placeholder="000000"></label><button class="btn primary">'+t('issue')+'</button>',()=>update({action:'issue',id:o.id,code:$('#pickupCode').value}));break
  case 'retry':update({action:'issue',id:o.id});break
  case 'sync':update({action:'sync'});break
 }
})
document.addEventListener('change',e=>{
 if(e.target.id==='statusFilter'){filter=e.target.value==='moreStates'?'all':e.target.value;mobile=false;render()}
 if(e.target.id==='sort'){sort=e.target.value;render()}
 if(e.target.id==='staffFilter'){teamFilter=e.target.value;render()}
 if(e.target.id==='logFilter'){logFilter=e.target.value;render()}
 if(e.target.id==='role'){clearTimeout(toastTimer);$('#toast').textContent='';role=e.target.value;filter='all';query='';refresh()}
 if(e.target.id==='lang'){lang=langs.indexOf(e.target.value);put('zd-language',langs[lang]);render()}
})
document.addEventListener('input',e=>{
 const id=e.target.id
 if(id==='search'||id==='logSearch'){if(id==='search')query=e.target.value;else logQuery=e.target.value;const i=e.target.selectionStart;mobile=false;render();$('#'+id).focus();$('#'+id).setSelectionRange(i,i)}
})
document.addEventListener('keydown',e=>{
 if($('#modal').open)return
 if(e.key==='Escape'){mobile=false;render()}
 if(e.key==='/'&&!mobile&&$('#search')&&document.activeElement!==$('#search')){e.preventDefault();$('#search').focus()}
})
if(server){
 session=location.hash.slice(1)||sessionStorage.getItem('zd-auth')
 if(session)sessionStorage.setItem('zd-auth',session)
 history.replaceState(null,'',location.pathname)
 setInterval(async()=>{
   if(pending||$('#modal').open||document.hidden||document.activeElement?.id==='search')return
   try{const res=await call();if(res.data.revision!==data?.revision||res.data.epoch!==data?.epoch){setData(res.data);render()}}catch{notice(t('failed'))}
 },2500)
}else window.addEventListener('storage',e=>{if(e.key===key&&!$('#modal').open)refresh()})
refresh()

function deskHelp(){
 const tr=(ru,kk,en)=>[ru,kk,en][lang]
 const q=k=>'«'+t(k)+'»'
 const sample=data.orders.find(o=>o.id===1055)
 const steps=[
 [tr('Проверьте оплату','Төлемді тексеріңіз','Check the payment'),
 tr('В роли владельца откройте №1055. За постеры внесено 18 000 из 25 000 ₸. Нажмите '+q('topup')+' и подтвердите 7 000 ₸. Статус сменится на '+q('ready')+'.',
 'Иесі ретінде №1055 тапсырысын ашыңыз. 25 000 ₸ сомасынан 18 000 ₸ төленді. '+q('topup')+' түймесін басып, 7 000 ₸ төлемін растаңыз. Күйі '+q('ready')+' болып өзгереді.',
 'As the owner, open #1055. The customer has paid 18,000 of 25,000 ₸ for the posters. Choose Pay balance and confirm 7,000 ₸. The status changes to Paid.')],
 [tr('Откройте чек и создайте код','Чекті ашып, код жасаңыз','Get the receipt and pickup code'),
 tr('Откройте '+q('receipt')+' и проверьте, что остаток равен нулю. Закройте чек, нажмите '+q('prepare')+' и запишите шесть цифр. Код действует 15 минут.',
 q('receipt')+' бөлімінде қалдық нөл екенін тексеріңіз. Чекті жауып, '+q('prepare')+' түймесін басыңыз. Алты таңбалы кодты жазып алыңыз. Ол 15 минут жарамды.',
 'Open Customer receipt and check that the balance is zero. Close it, choose Create pickup code and note the six digits. The code expires in 15 minutes.')],
 [tr('Выдайте постеры','Постерлерді беріңіз','Hand over the posters'),
 tr('Вверху смените роль с «Владелец» на «Алия». Суммы скроются. Откройте №1055, нажмите '+q('issue')+' и введите код. Неверный код не даст выдать заказ.',
 'Жоғарыда «Иесі» рөлін «Әлия» рөліне ауыстырыңыз. Сомалар жасырылып тұрады. №1055 тапсырысын ашып, '+q('issue')+' түймесін басыңыз да, кодты енгізіңіз. Қате кодпен тапсырыс берілмейді.',
 'Switch from Owner to Aliya at the top. Amounts disappear. Open #1055, choose Hand over order and enter the code. A wrong code stops the pickup.')],
 [tr('Попробуйте выдать повторно','Қайта беріп көріңіз','Try a second pickup'),
 tr('Выберите роль «Данияр», откройте №1055 и нажмите '+q('retry')+'. Касса заблокирует повтор. Вернитесь в роль владельца и откройте «Журнал». Там видны обе попытки, но сам код скрыт.',
 '«Данияр» рөлін таңдаңыз. №1055 тапсырысын ашып, '+q('retry')+' түймесін басыңыз. Касса қайта беруге жол бермейді. «Иесі» рөліне оралып, «Журналды» ашыңыз. Екі әрекет те көрінеді, ал код жасырын.',
 'Switch to Daniyar, open #1055 and choose Test repeat pickup. The register blocks it. Switch back to Owner and open Activity to see both attempts. The code stays private.')]
 ]
 const extra=[
 [tr('Как создать свой заказ?','Жаңа тапсырысты қалай жасаймын?','How do I create an order?'),
 tr('В роли владельца нажмите '+q('add')+', укажите название и сумму в тенге, выберите сотрудников. Для чека с несколькими товарами начните с '+q('newReceipt')+'.',
 'Иесі ретінде '+q('add')+' түймесін басып, атауын, сомасын теңгемен және қызметкерлерді көрсетіңіз. Бірнеше тауар үшін '+q('newReceipt')+' түймесін таңдаңыз.',
 'As Owner, choose New order, enter a description and price in tenge, then assign staff. For multiple items, start with New receipt.')],
 [tr('Как касса узнаёт платёж Zcash?','Касса Zcash төлемін қалай таниды?','How does Zcash matching work?'),
 tr('Нажмите '+q('proof')+' вверху. В примере два заказа на одну сумму. Метка в защищённом сообщении Zcash связывает платёж с заказом. Повтор одного платежа не увеличивает сумму.',
 'Жоғарыдан '+q('proof')+' түймесін таңдаңыз. Екі тапсырыстың сомасы бірдей. Zcash қорғалған хабарындағы белгі төлемді тиісті тапсырыспен байланыстырады. Бір төлем екі рет есептелмейді.',
 'Choose Test matching at the top. Two orders have the same price. A reference in the shielded Zcash memo identifies the order. The same payment is counted only once.')],
 [tr('Как повторить с начала?','Қалай қайта бастаймын?','How do I start over?'),
 tr('Если №1055 уже выдан, выберите роль владельца и нажмите кнопку сброса ниже. После подтверждения ваши демозаказы заменятся исходными примерами.',
 '№1055 берілген болса, «Иесі» рөлін таңдап, төмендегі қайта бастау түймесін басыңыз. Растаған соң демо тапсырыстарыңыз бастапқы мысалдармен ауыстырылады.',
 'If #1055 is already picked up, switch to Owner and choose Restart demo below. Confirming replaces all your local demo orders with the original examples.')]
 ]
 const jump=sample?btn('helpSample',tr('Открыть №1055','№1055 ашу','Open #1055')+' · '+t(state(sample)),'orders','primary'):''
 const link=location.pathname.endsWith('/Tour.html')?'': '<a class="btn" href="./Tour.html" target="_blank" rel="noopener">'+t('tourLink')+'</a>'
 modal(t('help'),'<section class="deskGuide"><p>'+tr('Zcash Desk помогает магазину проверить оплату и выдать заказ только один раз. Здесь все платежи тестовые.','Zcash Desk дүкенге төлемді тексеріп, тапсырысты бір рет қана беруге көмектеседі. Барлық төлемдер сынақ түрінде жасалады.','Zcash Desk helps a shop verify payment and hand over each order only once. All payments here are simulated.')+'</p>'+jump+'<ol>'+steps.map(([h,p])=>'<li><b>'+h+'</b><p>'+p+'</p></li>').join('')+'</ol>'+extra.map(([h,p])=>'<details><summary>'+h+'</summary><p>'+p+'</p></details>').join('')+'<small>'+t('local')+'</small>'+link+(own()?btn('reset',t('reset'),'reset'):'')+'</section>')
 $('#modal').scrollTop=0
}

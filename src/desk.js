'use strict'
// All balances use integer zatoshis. Demo quote: 200000 KZT per ZEC.
const Desk=(()=>{
 const rate=500, max=1000000000, owner='owner'
 const assert=(ok,code='invalid')=>{if(!ok)throw Error(code)}
 const random=()=>crypto.randomUUID().replaceAll('-','')
 const base=(live=false)=>({live,epoch:random(),orders:[],events:[],notes:[],next:1048,unmatched:0,updated:0,revision:0})
 function log(s,o,action,actor,amount=0,time=Date.now()){
   s.events.unshift({id:o.id,action,actor,amount,time})
 }
 function create(s,{name,kzt,team='both',art=0},time=Date.now()){
   assert(typeof name==='string'&&name.trim().length>0&&name.length<=64&&Number.isSafeInteger(kzt)&&kzt>=1&&kzt<=max&&['a','b','both'].includes(team))
   const o={id:++s.next,name:name.trim(),team,art,total:kzt*rate,ref:'ZD-'+random(),time,paid:0,given:false}
   s.orders.unshift(o);log(s,o,'created',owner,0,time);return o
 }
 function bill(items){
   assert(Array.isArray(items)&&items.length>0&&items.length<=10)
   let kzt=0
   const lines=items.map(i=>{
     assert(i&&typeof i.label==='string'&&i.label.trim()&&i.label.length<=48)
     assert(Number.isSafeInteger(i.qty)&&i.qty>=1&&i.qty<=9999)
     assert(Number.isSafeInteger(i.price)&&i.price>=1&&i.price<=max)
     kzt+=i.qty*i.price
     assert(kzt<=max)
     return {label:i.label.trim(),qty:i.qty,price:i.price}
   })
   return {kzt,lines}
 }
 function discount(sum,value=0,unit='kzt'){
   assert(['kzt','pct'].includes(unit)&&Number.isSafeInteger(value)&&value>=0)
   const cut=unit==='pct'?Math.round(sum*value/100):value
   assert(cut<sum)
   return cut
 }
 function due(o){return o.draft||o.cancelled||o.refunded||o.given?0:Math.max(0,o.total-o.paid)}
 const day=n=>new Date(n+18000000).toISOString().slice(0,10)
 function report(s,date){
   const r={created:0,given:0,received:0,refund:0,unknown:0,remaining:0}
   for(const e of s.events){
     if(day(e.time)!==date)continue
     if(e.action==='created'||e.action==='given')r[e.action]++
     if(e.action==='received'||e.action==='refund')r[e.action]+=e.amount
     if(e.action==='reconciled')r.received+=e.delta||0
     if(e.action==='unmatched')r.unknown+=e.amount
   }
   for(const o of s.orders)r.remaining+=due(o)
   return r
 }
 function status(o){
   if(o.refunded)return 'refund'
   if(o.cancelled)return 'cancelled'
   if(o.draft)return 'draft'
   if(o.given)return 'given'
   if(o.paid>o.total)return o.approved===o.paid?'ready':'extra'
   return o.paid===o.total?'ready':o.paid?'part':'wait'
 }
 function seed(){
   const s=base()
   const items=[['cards',8500,'a',8500,true],['album',46000,'b',46000],['stickers',12000,'a',0],['flyers',32000,'b',34000],['menu',16500,'a',16500],['print',25000,'both',0],['poster',25000,'both',18000]]
   items.forEach(([name,kzt,team,paid,given],i)=>{
     const time=Date.now()-(110-15*i)*60000
     const o=create(s,{name,kzt,team,art:i+1},time)
     if(paid){o.paid=paid*rate;log(s,o,'received','demo',o.paid,time+360000)}
     if(given){o.given=true;log(s,o,'given','a',0,time+480000)}
   })
   s.events.sort((x,y)=>y.time-x.time)
   return s
 }
 function visible(o,who){return who===owner||(!o.draft&&(o.team==='both'||o.team===who))}
 function newCode(s){
   const used=new Set(s.orders.map(o=>o.pickup?.code))
   const bytes=new Uint32Array(1)
   for(let i=0;i<100;i++){
     const x=crypto.getRandomValues(bytes)[0]
     if(x>=4294000000)continue
     const code=String(x%1000000).padStart(6,'0')
     if(!used.has(code))return code
   }
   throw Error('failed')
 }
 function fresh(s){
   const age=Date.now()-s.updated
   assert(!s.live||(s.updated>0&&age>=0&&age<60000),'sync')
 }
 function view(s,who){
   assert(['owner','a','b'].includes(who),'forbidden')
   const orders=s.orders.filter(o=>visible(o,who)).map(o=>who===owner?{...o}:{id:o.id,name:o.name,art:o.art,time:o.time,state:status(o)})
   return {orders,live:s.live,epoch:s.epoch,revision:s.revision,who,updated:s.updated,...(who===owner?{events:s.events,unmatched:s.unmatched}:{})}
 }
 function act(s,who,p){
   assert(['owner','a','b'].includes(who),'forbidden')
   assert(p.epoch===s.epoch,'stale')
   const isOwner=who===owner
   if(p.action==='create'){
     assert(isOwner,'forbidden')
     if(p.items!==undefined){
       const {kzt,lines}=bill(p.items)
       const name=lines[0].label+(lines.length>1?' +'+(lines.length-1):'')
       const cut=discount(kzt,p.cut,p.unit)
       const comment=p.comment??''
       assert(typeof comment==='string'&&comment.length<=160)
       const o=create(s,{name,kzt:kzt-cut,team:p.team})
       Object.assign(o,{items:lines,discount:cut*rate,comment:comment.trim(),draft:p.draft===true})
     }else create(s,{name:p.name,kzt:p.kzt,team:p.team})
   }
   else if(p.action==='reset'){assert(isOwner&&!s.live,'forbidden');Object.assign(s,seed())}
   else{
     const o=s.orders.find(x=>x.id===p.id&&visible(x,who))
     assert(o,'forbidden')
     if(p.action==='activate'||p.action==='cancel'){
       assert(isOwner,'forbidden')
       assert(!o.paid&&!o.given&&!o.cancelled&&!o.refunded,'closed')
       if(p.action==='activate')assert(o.draft,'closed')
       o.draft=false;o.cancelled=p.action==='cancel'
       log(s,o,o.cancelled?'cancelled':'activate',who)
     }else if(p.action==='refund'){
       assert(isOwner,'forbidden')
       assert(p.before===(o.refunded||0)&&p.paid===o.paid,'stale')
       assert(Number.isSafeInteger(p.amount)&&p.amount>0&&p.amount<=o.paid-p.before)
       assert(typeof p.reason==='string'&&p.reason.trim()&&p.reason.length<=120)
       o.refunded=p.before+p.amount;delete o.pickup
       log(s,o,'refund',who,p.amount);s.events[0].reason=p.reason.trim()
     }else if(p.action==='assign'){
       assert(isOwner,'forbidden')
       assert(!o.given,'closed')
       assert(['a','b','both'].includes(p.team))
       assert(o.team===p.before,'stale')
       if(o.team!==p.team){
         o.team=p.team;delete o.pickup;log(s,o,'assigned',who);s.events[0].team=p.team
       }
     }else if(p.action==='pay'){
       assert(isOwner&&!s.live,'forbidden')
       assert(due(o)>0,'closed')
       assert(Number.isSafeInteger(p.kzt)&&p.kzt>0&&p.kzt<=max)
       assert(p.before===o.paid,'stale')
       o.paid+=p.kzt*rate;log(s,o,'received','demo',p.kzt*rate)
     }else if(p.action==='approve'){
       assert(isOwner,'forbidden')
       assert(status(o)==='extra'&&o.paid===p.before,'stale')
       o.approved=o.paid;log(s,o,'approved',who,o.paid-o.total)
     }else if(p.action==='prepare'){
       assert(isOwner,'forbidden')
       assert(status(o)==='ready','unpaid')
       fresh(s)
       assert((p.previous??null)===(o.pickup?.key??null),'stale')
       o.pickup={key:random(),code:newCode(s),expires:Date.now()+900000,misses:0}
       log(s,o,'prepared',who)
     }else if(p.action==='issue'){
       if(o.given){log(s,o,'blocked',who);s.revision++;return 'blocked'}
       assert(status(o)==='ready','unpaid')
       fresh(s)
       const pass=o.pickup
       if(!pass||pass.misses>=5||pass.expires<=Date.now()||pass.expires>Date.now()+900000)return 'needCode'
       if(typeof p.code!=='string'||p.code!==pass.code){
         pass.misses++
         log(s,o,'wrongCode',who);s.revision++
         return pass.misses>=5?'needCode':'wrongCode'
       }
       delete o.pickup
       o.given=true;log(s,o,'given',who)
     }else assert(false)
   }
   s.revision++
   return 'ok'
 }
 function zec(z){assert(Number.isSafeInteger(z)&&z>=0);return Math.floor(z/1e8)+(z%1e8?'.'+String(z%1e8).padStart(8,'0').replace(/0+$/,''):'')}
 // Bech32 envelope for a testnet Sapling address. Wallet still validates the receiver.
 function sapling(a){
   if(typeof a!=='string'||!/^ztestsapling1[a-z0-9]{75}$/.test(a))return false
   const digits=[...a.slice(13)].map(c=>'qpzry9x8gf2tvdw0s3jn54khce6mua7l'.indexOf(c))
   if(digits.includes(-1)||(digits[68]&1))return false
   const h=[...'ztestsapling'].map(c=>c.charCodeAt(0))
   let chk=1
   for(const v of [...h.map(x=>x>>5),0,...h.map(x=>x&31),...digits]){
     let hi=chk>>>25;chk=((chk&33554431)<<5)^v
     ;[0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3].forEach((g,i)=>{if(hi>>i&1)chk^=g})
   }
   return chk===1
 }
 function parseZec(input){
   assert(typeof input==='string'&&/^[0-9]{1,8}([.,][0-9]{1,8})?$/.test(input))
   const [whole,part='']=input.split(/[.,]/)
   const z=Number(whole)*1e8+Number(part.padEnd(8,'0'))
   assert(Number.isSafeInteger(z)&&z>0)
   return z
 }
 function request(o,address,amount=o.total-o.paid){
   assert(sapling(address),'address');assert(due(o)>0,'closed')
   assert(Number.isSafeInteger(amount)&&amount>0&&amount<=o.total-o.paid)
   const memo=btoa(o.ref).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
   return 'zcash:'+address+'?amount='+zec(amount)+'&memo='+memo
 }
 // Replace the entire confirmed snapshot. Never infer an order from value or time.
 function reconcile(s,rows){
   assert(s.live&&Array.isArray(rows))
   const seen=new Map(),sums=new Map(),refs=new Map(s.orders.map(o=>[o.ref,o.id]))
   let unmatched=0
   const transactions=new Map()
   for(const n of rows){
     assert(n&&n.pool==='sapling'&&Number.isSafeInteger(n.confirmations)&&n.confirmations>=0)
     if(!n.confirmations||n.change===true)continue
     assert(/^[0-9a-f]{64}$/i.test(n.txid)&&Number.isSafeInteger(n.outindex)&&n.outindex>=0&&Number.isSafeInteger(n.amountZat)&&n.amountZat>0)
     const key=n.txid.toLowerCase()+'-'+n.outindex
     let memo=n.memoStr
     if(n.memo!==undefined){
       assert(typeof n.memo==='string'&&/^(?:[0-9a-f]{2}){1,512}$/i.test(n.memo))
       const bytes=n.memo.match(/../g).map(pair=>parseInt(pair,16))
       while(bytes.at(-1)===0)bytes.pop()
       const raw=String.fromCharCode(...bytes)
       if(refs.has(raw)||refs.has(memo))assert(memo===undefined||memo===raw)
       memo=raw
     }
     const id=refs.get(memo),sig=JSON.stringify([memo,n.amountZat])
     if(seen.has(key)){assert(seen.get(key)===sig);continue}
     seen.set(key,sig)
     if(!id){unmatched++;continue}
     if(!transactions.has(id))transactions.set(id,new Set())
     transactions.get(id).add(n.txid.toLowerCase())
     const sum=(sums.get(id)||0)+n.amountZat;assert(Number.isSafeInteger(sum));sums.set(id,sum)
   }
   for(const o of s.orders){
     const paid=sums.get(o.id)||0
     const ids=[...(transactions.get(o.id)||[])].sort()
     if(paid!==o.paid||ids.join()!==(o.txids||[]).join())delete o.pickup
     o.txids=ids
     if(paid!==o.paid){log(s,o,'reconciled','wallet',paid);s.events[0].delta=paid-o.paid;o.paid=paid;delete o.approved}
   }
   if(unmatched!==s.unmatched)log(s,{id:0},'unmatched','wallet',unmatched-s.unmatched)
   s.updated=Date.now();s.unmatched=unmatched;s.revision++
 }
 return {day,report,due,discount,bill,base,seed,status,view,act,parseZec,request,reconcile,sapling,zec,rate}
})()
if(typeof module!=='undefined')module.exports=Desk

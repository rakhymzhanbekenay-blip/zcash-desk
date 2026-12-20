const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const Desk=require('./src/desk')
const service=require('./server')
const QR=require('./src/vendor/QRCode')
test('local receipt verification rejects changes and never includes memo or staff',async t=>{
 const {server,auth}=service({dbFile:':memory:'})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const url='http://127.0.0.1:'+server.address().port
 const token=[...auth].find(x=>x[1]==='owner')[0]
 const api=async p=>(await (await fetch(url+'/api',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(p)})).json()).data
 const d=await api({}),o=d.orders[0]
 const link=url+'/verify/'+o.id+'/'+o.proof
 const result=await fetch(link)
 assert.equal(result.status,200)
 assert.doesNotMatch(await result.text(),/ZD-|Алия|Данияр/)
 assert.equal((await fetch(link.replace(o.proof,'a'.repeat(43)))).status,404)
 await api({epoch:d.epoch,action:'pay',id:o.id,before:o.paid,kzt:7000})
 assert.equal((await fetch(link)).status,404)
})
test('wallet report counts changes only once and handles reversals',()=>{
 const s=Desk.base(true),o=newOrder(s)
 const today=Desk.day(Date.now())
 Desk.reconcile(s,[note(o)])
 Desk.reconcile(s,[note(o)])
 assert.equal(Desk.report(s,today).received,o.total)
 assert.deepEqual(o.txids,['a'.repeat(64)])
 Desk.reconcile(s,[])
 assert.equal(Desk.report(s,today).received,0)
})
test('discounted drafts stay private and cancellation blocks requests',()=>{
 const s=Desk.base()
 act(s,'create',{items:[{label:'A',qty:2,price:500}],cut:15,unit:'pct',draft:true})
 const o=s.orders[0],id=o.id
 assert.equal(o.total,850*Desk.rate)
 assert.equal(Desk.view(s,'a').orders.length,0)
 assert.throws(()=>Desk.request(o,fixture))
 act(s,'activate',{id})
 assert.equal(Desk.due(o),850*Desk.rate)
 act(s,'cancel',{id})
 assert.throws(()=>act(s,'pay',{id,before:0,kzt:850}))
 assert.throws(()=>Desk.discount(10,100,'pct'))
})
test('refund cap, stale form, access and daily accounting',()=>{
 const s=Desk.base(),o=newOrder(s),id=o.id
 act(s,'pay',{id,kzt:25000,before:0})
 const p={id,paid:o.paid,before:0,amount:500,reason:'Size'}
 assert.throws(()=>act(s,'refund',p,'a'))
 assert.throws(()=>act(s,'refund',{...p,amount:o.paid+1}))
 act(s,'refund',p)
 assert.throws(()=>act(s,'refund',p))
 assert.throws(()=>act(s,'issue',{id}))
 const r=Desk.report(s,Desk.day(Date.now()))
 assert.equal(r.refund,500);assert.equal(r.received,o.paid)
 assert.equal(Desk.day(Date.parse('2026-12-19T19:00:00Z')),'2026-12-20')
})
const act=(s,action,props={},role='owner')=>Desk.act(s,role,{epoch:s.epoch,action,...props})
const newOrder=s=>{act(s,'create',{name:'Print',kzt:25000,team:'both'});return s.orders[0]}
const note=(o,more={})=>({pool:'sapling',txid:'a'.repeat(64),outindex:0,amountZat:o.total,memoStr:o.ref,confirmations:2,change:false,...more})
// Only a checksum fixture. No recipient key, never send to this address.
const fixture='ztestsapling1'+'q'.repeat(69)+'fhgwqu'
test('partial payment, balance and one pickup',()=>{
 const s=Desk.base(),o=newOrder(s),id=o.id
 act(s,'pay',{id,kzt:18000,before:0})
 assert.equal(Desk.status(o),'part');assert.equal(Desk.zec(o.total-o.paid),'0.035')
 assert.throws(()=>act(s,'issue',{id},'a'),/unpaid/)
 act(s,'pay',{id,kzt:7000,before:o.paid})
 act(s,'prepare',{id})
 assert.equal(act(s,'issue',{id,code:o.pickup.code},'a'),'ok')
 assert.equal(act(s,'issue',{id},'b'),'blocked')
 assert.deepEqual(s.events.slice(0,2).map(e=>e.action),['blocked','given'])
})
test('invalid amounts rejected without changing credit',()=>{
 const s=Desk.base(),o=newOrder(s)
 for(const kzt of [-1,0,0.2,NaN,Infinity,'20',1000000001])assert.throws(()=>act(s,'pay',{id:o.id,before:0,kzt}))
 assert.equal(o.paid,0)
})
test('overpayment pauses release',()=>{
 const s=Desk.base(),o=newOrder(s)
 act(s,'pay',{id:o.id,kzt:25001,before:0})
 assert.equal(Desk.status(o),'extra')
 assert.throws(()=>act(s,'issue',{id:o.id}),/unpaid/)
})
test('only owner can approve exact excess. Re-sync revokes approval on value change',()=>{
 const s=Desk.base(true),o=newOrder(s)
 Desk.reconcile(s,[note(o,{amountZat:o.total+500})])
 const review={id:o.id,before:o.paid}
 assert.throws(()=>act(s,'approve',review,'b'),/forbidden/)
 act(s,'approve',review);assert.equal(Desk.status(o),'ready')
 Desk.reconcile(s,[note(o,{amountZat:o.total+900})])
 assert.equal(Desk.status(o),'extra')
 assert.throws(()=>act(s,'approve',review),/stale/)
})
test('stale payment and previous generation rejected',()=>{
 const s=Desk.seed(),p={id:1055,kzt:2000,before:9000000,epoch:s.epoch}
 act(s,'pay',p);assert.throws(()=>act(s,'pay',p),/stale/)
 act(s,'reset');assert.throws(()=>act(s,'pay',p),/stale/)
})
test('ZIP-321 encodes exact amount and opaque memo, rejects mainnet and broken checksum',()=>{
 const o=Desk.seed().orders[0]
 const url=new URL(Desk.request(o,fixture))
 assert.equal(url.protocol,'zcash:');assert.equal(url.searchParams.get('amount'),'0.035')
 assert.equal(Buffer.from(url.searchParams.get('memo'),'base64url').toString(),o.ref)
 assert.ok(!url.href.includes('poster')&&!url.href.includes('=ZD-'))
 for(const a of ['zs1abc',fixture.slice(0,-1)+'a','',fixture+'?amount=1'])assert.throws(()=>Desk.request(o,a))
 const qr=new QR(0,0);qr.addData(url.href);qr.make();assert.ok(qr.getModuleCount()>25)
 assert.equal(Desk.zec(1),'0.00000001')
})
test('equal totals, one reference, two outputs of a single transaction',()=>{
 const s=Desk.base(true),a=newOrder(s),b=newOrder(s)
 const rows=[note(b,{amountZat:9000000}),note(b,{outindex:1,amountZat:3500000})]
 Desk.reconcile(s,[...rows,rows[0]]);Desk.reconcile(s,rows)
 assert.equal(a.paid,0);assert.equal(b.paid,b.total);assert.equal(s.events.filter(e=>e.action==='reconciled').length,1)
})
test('ignore unconfirmed and change, quarantine unknown memo',()=>{
 const s=Desk.base(true),o=newOrder(s)
 Desk.reconcile(s,[note(o,{confirmations:0}),note(o,{change:true}),note(o,{memoStr:'unknown'})])
 assert.equal(s.unmatched,1);assert.equal(o.paid,0)
})
test('conflicting duplicates fail before applying snapshot',()=>{
 const s=Desk.base(true),o=newOrder(s)
 assert.throws(()=>Desk.reconcile(s,[note(o),note(o,{amountZat:4})]));assert.equal(o.paid,0)
})
test('payment removed before release, expired snapshot, simulation disabled on testnet',()=>{
 const s=Desk.base(true),o=newOrder(s)
 assert.throws(()=>act(s,'pay',{id:o.id,kzt:5,before:0}),/forbidden/)
 Desk.reconcile(s,[note(o)]);s.updated-=70000
 assert.throws(()=>act(s,'issue',{id:o.id}),/sync/)
 Desk.reconcile(s,[]);assert.equal(Desk.status(o),'wait')
 assert.throws(()=>act(s,'issue',{id:o.id}),/unpaid/)
})
async function run(t,options={}){
 const {server,auth}=service({dbFile:':memory:',...options})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port
 const tokens=Object.fromEntries([...auth].map(([k,v])=>[v,k]))
 return async (who,p={},origin=base)=>{
  const r=await fetch(base+'/api',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tokens[who],Origin:origin},body:JSON.stringify(p)})
  return {status:r.status,...await r.json()}
 }
}
test('HTTP staff scope and permissions, no funds or invoice secrets',async t=>{
 const api=await run(t)
 const {data}=await api('a')
 assert.equal(data.orders.length,5)
 assert.equal(data.events,undefined)
 assert.equal(data.orders.some(o=>o.id===1052),false)
 for(const o of data.orders)for(const k of ['total','paid','ref','team'])assert.ok(!(k in o))
 for(const action of ['reset','create','pay','sync'])assert.equal((await api('a',{action,epoch:data.epoch,id:1055,role:'owner'})).status,403)
 assert.equal((await api('b',{action:'issue',id:1053,epoch:data.epoch})).status,403)
 assert.equal((await api('none')).status,403)
 assert.equal((await api('owner',{},'https://example.com')).status,403)
})
test('owner moves an assigned job between clerks, old view cannot issue it',async t=>{
 const api=await run(t),{data:{epoch}}=await api('owner')
 const p={epoch,action:'assign',id:1053,before:'a',team:'b'}
 assert.equal((await api('a',p)).status,403)
 assert.equal((await api('owner',p)).status,200)
 assert.equal((await api('owner',{...p,team:'both'})).status,409)
 assert.ok(!(await api('a')).data.orders.some(o=>o.id===p.id))
 assert.equal((await api('a',{epoch,action:'issue',id:p.id})).status,403)
 const code=(await api('owner',{epoch,action:'prepare',id:p.id})).data.orders.find(o=>o.id===p.id).pickup.code
 assert.equal((await api('b',{epoch,action:'issue',id:p.id,code})).outcome,'ok')
 assert.equal((await api('owner',{...p,before:'b',team:'a'})).status,409)
})
test('concurrent HTTP pickup from two staff sessions commits exactly once',async t=>{
 const api=await run(t),{data:{epoch}}=await api('owner')
 await api('owner',{epoch,action:'pay',id:1055,before:9000000,kzt:7000})
 const code=(await api('owner',{epoch,action:'prepare',id:1055})).data.orders[0].pickup.code
 const replies=await Promise.all(['a','b'].map(w=>api(w,{epoch,action:'issue',id:1055,code})))
 assert.deepEqual(replies.map(x=>x.outcome).sort(),['blocked','ok'])
 const {data}=await api('owner')
 assert.equal(data.events.filter(e=>e.id===1055&&e.action==='given').length,1)
})
test('testnet server adapter accepts injected wallet snapshot, never client payment data',async t=>{
 let rows=[]
 const api=await run(t,{address:fixture,wallet:()=>rows})
 const {data:{epoch}}=await api('owner')
 const {data:{orders:[o]}}=await api('owner',{action:'create',epoch,kzt:25000,name:'A',team:'both'})
 const sync=()=>api('owner',{action:'sync',epoch,rows:[note(o)]})
 assert.equal((await sync()).data.orders[0].paid,0)
 rows=[note(o)];assert.equal((await sync()).data.orders[0].paid,o.total)
 assert.equal((await api('a')).data.address,undefined)
})
test('offline document initialises, renders three languages, escapes labels and masks staff views',async()=>{
 const html=fs.readFileSync('dist/index.html','utf8')
 const app={},cache=new Map(),events={},form={},modal={querySelector:()=>form,showModal(){this.open=true}}
 const box=vm.createContext({document:{body:{hasAttribute:()=>false},documentElement:{},querySelector:k=>k==='#modal'?modal:app,addEventListener:(k,v)=>events[k]=v},window:{addEventListener(){}},localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},navigator:{},crypto,Intl,btoa})
 vm.runInContext(html.split('<script>')[1].split('</script>')[0],box)
 await new Promise(setImmediate)
 assert.match(app.innerHTML,/Постеры A2/)
 for(const [i,label] of ['Заказы','Тапсырыстар','Orders'].entries()){
   vm.runInContext('lang='+i+';render()',box);assert.ok(app.innerHTML.includes(label));assert.ok(!app.innerHTML.includes('undefined'))
 }
 vm.runInContext('experiment()',box)
 for(const amount of ['0','0.09','0.09','0.125']){
   assert.ok(modal.innerHTML.includes('B · '+amount+' ZEC'))
   assert.ok(modal.innerHTML.includes('A · 0 ZEC'))
   form.onsubmit({preventDefault(){}})
 }
 vm.runInContext("data.orders[0].name='<script>';data.orders[0].art=0;render()",box)
 assert.ok(app.innerHTML.includes('&lt;script&gt;'))
 vm.runInContext("role='a';refresh()",box);await new Promise(setImmediate)
 assert.ok(!app.innerHTML.includes('₸')&&!app.innerHTML.includes('1052'))
})
test('filtered CSV excludes job names and memo references, receipt has no staff details',async()=>{
 const modal={querySelector:()=>({}),showModal(){}},app={},storage=new Map()
 const box=vm.createContext({document:{body:{hasAttribute:()=>false},documentElement:{},querySelector:k=>k==='#modal'?modal:app,addEventListener(){}},window:{addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},navigator:{},crypto,Intl,btoa})
 const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
 vm.runInContext(code,box)
 await new Promise(setImmediate)
 const run=s=>vm.runInContext(s,box)
 const csv=run("query='1055';csvText(filtered())")
 assert.equal(csv.split('\n').length,2)
 assert.match(csv,/demo,1055,part,25000,9000000,3500000,0/)
 assert.doesNotMatch(csv,/Постеры|ZD-|1054/)
 run('printReceipt(data.orders[0])')
 assert.doesNotMatch(modal.innerHTML,/Алия|Данияр|ZD-|Владелец|Постеры/)
 assert.match(modal.innerHTML,/#1055/)
 assert.deepEqual([...run("query='';teamFilter='a';sort='highest';filtered().map(o=>o.id)")],[1055,1054,1053,1051,1049])
})

const snapshot=require('./wallet')
const tip={chain:'test',blocks:450,headers:450,bestblockhash:'a'.repeat(64),initial_block_download_complete:true}
test('zcashd RPC schema, minimum confirmations and stable tip',async()=>{
 const calls=[]
 const rows=await snapshot(fixture,async(...args)=>{
  calls.push(args)
  return args[0]==='getblockchaininfo'?tip:[]
 })
 assert.deepEqual(rows,[])
 assert.deepEqual(calls,[['getblockchaininfo'],['z_listreceivedbyaddress',fixture,'1'],['getblockchaininfo']])
})
test('wrong network, incomplete download and a changed tip stop sync',async()=>{
 for(const change of [{chain:'main'},{headers:452},{initial_block_download_complete:false},{initial_block_download_complete:undefined}]){
  await assert.rejects(snapshot(fixture,async()=>({...tip,...change})),/sync/)
 }
 let i=0
 await assert.rejects(snapshot(fixture,async()=>[tip,[],{...tip,bestblockhash:'b'.repeat(64)}][i++]),/sync/)
})
test('partial invoice to padded hex wallet output to exact remainder',()=>{
 const s=Desk.base(true),o=newOrder(s)
 const first=new URL(Desk.request(o,fixture,Desk.parseZec('0,09')))
 assert.equal(first.searchParams.get('amount'),'0.09')
 const memo=Buffer.from(first.searchParams.get('memo'),'base64url').toString('hex').padEnd(1024,'0')
 const row=note(o,{memo,memoStr:undefined,amountZat:9000000})
 Desk.reconcile(s,[row,row])
 const next=new URL(Desk.request(o,fixture))
 assert.equal(next.searchParams.get('amount'),'0.035')
 assert.equal(next.searchParams.get('memo'),first.searchParams.get('memo'))
 Desk.reconcile(s,[row,note(o,{outindex:1,memo,amountZat:3500000})])
 assert.equal(Desk.status(o),'ready')
})
test('no rounding, malformed amounts or QR above balance',()=>{
 const o=newOrder(Desk.base(true))
 for(const v of ['0','-1','1e-8','0.000000001','0,1.2','Infinity'])assert.throws(()=>Desk.parseZec(v))
 assert.equal(Desk.parseZec('0.00000001'),1)
 for(const z of [0,0.5,-1,o.total+1])assert.throws(()=>Desk.request(o,fixture,z))
})
test('conflicting text and hex leave balance unchanged',()=>{
 const s=Desk.base(true),o=newOrder(s)
 assert.throws(()=>Desk.reconcile(s,[note(o,{memo:'abcd'})]))
 assert.equal(o.paid,0)
})
test('async sync leaves staff reads available but locks issuance during and after failure',async t=>{
 let rows=[]
 const api=await run(t,{address:fixture,wallet:()=>rows})
 const {data:{epoch}}=await api('owner')
 const {data:{orders:[o]}}=await api('owner',{action:'create',epoch,kzt:25000,name:'A',team:'both'})
 const sync=()=>api('owner',{action:'sync',epoch})
 let code
 const issue=()=>api('a',{action:'issue',id:o.id,epoch,code})
 rows=[note(o)]
 assert.equal((await sync()).data.orders[0].paid,o.total)
 let reject
 rows=new Promise((_,fail)=>{reject=fail})
 const waiting=sync()
 for(let i=0;i<20&&(await api('a')).data.updated;i++)await new Promise(r=>setTimeout(r,10))
 assert.equal((await issue()).error,'sync')
 assert.equal((await sync()).error,'sync')
 reject(Error('wallet unavailable'))
 assert.equal((await waiting).error,'sync')
 assert.equal((await issue()).error,'sync')
 rows=[note(o)]
 await sync()
 code=(await api('owner',{epoch,action:'prepare',id:o.id})).data.orders[0].pickup.code
 assert.equal((await issue()).outcome,'ok')
})
test('tour script boots independently with recording off and no saved data',async()=>{
 const html=fs.readFileSync('Tour.html','utf8')
 assert.equal(html,fs.readFileSync('dist/Tour.html','utf8'))
 const elements={}
 const box=vm.createContext({document:{body:{hasAttribute:()=>false},documentElement:{},querySelector:k=>elements[k]??={},addEventListener(){}},window:{addEventListener(){}},navigator:{},crypto,Intl,btoa})
 for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(match[1],box)
 await new Promise(setImmediate)
 assert.match(elements['#app'].innerHTML,/1055/)
 assert.equal(typeof elements['#recordTour'].onclick,'function')
 await elements['#recordTour'].onclick()
 assert.match(elements['#cue'].textContent,/недоступна/)
})
test('local service limits scripts to the precise bundled content',async t=>{
 const {server}=service({dbFile:':memory:'})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>server.close())
 const res=await fetch('http://127.0.0.1:'+server.address().port)
 const script=(await res.text()).match(/<script>([\s\S]*?)<\/script>/)[1]
 const hash=require('node:crypto').createHash('sha256').update(script.replace(/\r\n?/g,'\n')).digest('base64')
 assert.ok(res.headers.get('content-security-policy').includes("script-src 'sha256-"+hash+"';"))
})

test('receipt totals are calculated on server and limited to owner', async t=>{
 const api=await run(t)
 const {data:{epoch}}=await api('owner')
 const items=[{label:'Плакат',qty:2,price:3000},{label:'Бумага',qty:5,price:200}]
 const p={action:'create',epoch,team:'both',items,kzt:1}
 assert.equal((await api('b',p)).status,403)
 const {data:{orders:[o]}}=await api('owner',p)
 assert.equal(o.total,7000*Desk.rate)
 assert.equal(o.paid,0)
 assert.deepEqual(o.items,items)
 assert.equal((await api('a')).data.orders[0].items,undefined)
 const paid=await api('owner',{epoch,action:'pay',id:o.id,kzt:5000,before:0})
 assert.equal(Desk.status(paid.data.orders[0]),'part')
 assert.deepEqual(paid.data.orders[0].items,items)
})
test('invalid receipt lines are rejected without creating orders',()=>{
 const s=Desk.base(),i={label:'A',price:1,qty:1}
 for(const items of [[],Array(11).fill(i),[null],[{...i,qty:0}],[{...i,price:-1}],[{...i,qty:1.2}],[{...i,label:'  '}],[{...i,price:1e9},i]]){
   assert.throws(()=>act(s,'create',{items}),/invalid/)
 }
 assert.equal(s.orders.length,0)
})
test('one-time pickup codes stay off staff devices and logs and are locked after five errors',async t=>{
 const api=await run(t)
 const {data:{epoch}}=await api('owner')
 const p={epoch,id:1053,action:'prepare'}
 assert.equal((await api('a',p)).status,403)
 const issue=code=>api('a',{...p,action:'issue',code})
 assert.equal((await issue('000000')).outcome,'needCode')
 const getPass=async previous=>(await api('owner',{...p,previous})).data.orders.find(o=>o.id===1053).pickup
 const pass=await getPass()
 assert.match(pass.code,/^[0-9]{6}$/)
 assert.ok((await api('a')).data.orders.every(o=>!('pickup' in o)))
 const wrong=pass.code==='000000'?'000001':'000000'
 for(let i=0;i<5;i++)assert.equal((await issue(wrong)).outcome,i<4?'wrongCode':'needCode')
 assert.equal((await issue(pass.code)).outcome,'needCode')
 const second=await getPass(pass.key)
 assert.notEqual(second.code,pass.code)
 assert.equal((await issue(pass.code)).outcome,'wrongCode')
 assert.equal((await issue(second.code)).outcome,'ok')
 const {data}=await api('owner')
 assert.ok(data.events.every(e=>!('code' in e)&&!('pickup' in e)))
 assert.equal(data.orders.find(o=>o.id===1053).pickup,undefined)
})
test('expiry and reassignment invalidate a code',()=>{
 const s=Desk.seed(),id=1053,o=s.orders.find(x=>x.id===id)
 act(s,'prepare',{id})
 o.pickup.expires=Date.now()-1
 assert.equal(act(s,'issue',{id,code:o.pickup.code},'a'),'needCode')
 act(s,'prepare',{id,previous:o.pickup.key})
 act(s,'assign',{id,before:'a',team:'b'})
 assert.equal(o.pickup,undefined)
})
test('payment reversal revokes pickup, unchanged sync preserves it',()=>{
 const s=Desk.base(true),o=newOrder(s)
 Desk.reconcile(s,[note(o)])
 act(s,'prepare',{id:o.id})
 const {code}=o.pickup
 Desk.reconcile(s,[note(o)])
 assert.equal(o.pickup.code,code)
 Desk.reconcile(s,[])
 assert.equal(o.pickup,undefined)
 Desk.reconcile(s,[note(o)])
 assert.equal(act(s,'issue',{id:o.id,code}),'needCode')
})
test('a refund disables previously authorized pickup',()=>{
 const s=Desk.seed(),id=1053,o=s.orders.find(x=>x.id===id)
 act(s,'prepare',{id})
 const {code}=o.pickup
 act(s,'refund',{id,amount:1,reason:'Test',paid:o.paid,before:0})
 assert.equal(o.pickup,undefined)
 assert.throws(()=>act(s,'issue',{id,code}),/unpaid/)
})
test('Help opens in all languages and opens the example without changing payment state',async()=>{
 const html=fs.readFileSync('dist/index.html','utf8')
 const app={focus(){}},cache=new Map(),events={},form={},modal={close(){this.open=false},querySelector:()=>form,showModal(){this.open=true}}
 const box=vm.createContext({location:{pathname:"/"},document:{body:{hasAttribute:()=>false},documentElement:{},querySelector:k=>k==='#modal'?modal:app,addEventListener:(k,v)=>events[k]=v},window:{addEventListener(){}},localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)},navigator:{},crypto,Intl,btoa})
 vm.runInContext(html.split('<script>')[1].split('</script>')[0],box)
 await new Promise(setImmediate)

 const click=action=>events.click({target:{closest:()=>({dataset:{do:action}})}})
 const before=vm.runInContext('JSON.stringify(data)',box)
 for(const [i,label] of ['Помощь','Көмек','Help'].entries()){
  vm.runInContext('lang='+i+';render()',box)
  assert.ok(app.innerHTML.includes(label))
  click('help')
  assert.ok(modal.open&&modal.innerHTML.includes(label))
  assert.match(modal.innerHTML,/helpSample/)
  assert.match(modal.innerHTML,/Tour.html/)
  assert.equal(modal.innerHTML.split('<li>').length,5)
  click('helpSample')
  assert.equal(modal.open,false)
  assert.equal(vm.runInContext('selected',box),1055)
  assert.equal(vm.runInContext('JSON.stringify(data)',box),before)
 }
})

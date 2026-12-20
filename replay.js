// Run the local API against synthetic Sapling snapshots. No wallet, RPC or payment.
const service=require('./server')
const assert=require('node:assert/strict')
const Desk=require('./src/desk')
async function replay(){
 let rows=[]
 // Test-only checksum fixture, no recipient. Never use for payment.
 const {server,auth}=service({dbFile:':memory:',address:'ztestsapling1'+'q'.repeat(69)+'fhgwqu',wallet:()=>rows})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const tokens=Object.fromEntries([...auth].map(([k,v])=>[v,k]))
 let epoch
 async function api(who,action,options={}){
   const response=await fetch('http://127.0.0.1:'+server.address().port+'/api',{method:'POST',headers:{authorization:'Bearer '+tokens[who],'content-type':'application/json'},body:JSON.stringify({epoch,action,...options})})
   assert.equal(response.status,200)
   return response.json()
 }
 try{
  epoch=(await api('owner')).data.epoch
  const add=async name=>(await api('owner','create',{name,kzt:25000,team:'both'})).data.orders[0]
  const a=await add('Постеры A2'),b=await add('Шелкография')
  const ref=Buffer.from(new URL(Desk.request(b,'ztestsapling1'+'q'.repeat(69)+'fhgwqu')).searchParams.get('memo'),'base64url').toString()
  assert.equal(b.ref,ref)
  const frames=[]
  async function sync(row){
    if(row)rows.push(row)
    const {data}=await api('owner','sync')
    frames.push({orders:data.orders.slice().reverse().map(o=>({id:o.id,name:o.name,total:o.total,paid:o.paid,status:Desk.status(o)})),unmatched:data.unmatched})
  }
  const output=(i,amountZat,memoStr)=>({pool:'sapling',txid:String(i).repeat(64),outindex:0,confirmations:1,change:false,amountZat,memoStr})
  await sync()
  await sync(output(1,12500000,''))
  const part=output(2,9000000,ref)
  await sync(part)
  await sync(part)
  await sync(output(3,3500000,ref))
  assert.deepEqual(frames.map(f=>f.orders[1].paid),[0,0,9000000,9000000,12500000])
  assert.ok(frames.every(f=>f.orders[0].paid===0))
  const staff=(await api('a')).data.orders.find(o=>o.id===b.id)
  assert.ok(!('paid' in staff)&&!('ref' in staff))
  const {pickup}= (await api('owner','prepare',{id:b.id})).data.orders.find(o=>o.id===b.id)
  assert.ok(!('pickup' in (await api('a')).data.orders.find(o=>o.id===b.id)))
  const wrong=pickup.code==='000000'?'000001':'000000'
  assert.equal((await api('a','issue',{id:b.id,code:wrong})).outcome,'wrongCode')
  const attempts=await Promise.all(['a','b'].map(async actor=>({actor,outcome:(await api(actor,'issue',{id:b.id,code:pickup.code})).outcome})))
  assert.deepEqual(attempts.map(x=>x.outcome).sort(),['blocked','ok'])
  const history=(await api('owner')).data.events.filter(e=>['given','blocked'].includes(e.action)).reverse()
  if(process.argv.includes('--json'))console.log(JSON.stringify({frames,staff,attempts,history}))
  else{
   console.log('Zcash Desk  /  local SQLite API  /  simulated wallet')
   frames.forEach((f,i)=>console.log(['Opened     ','No memo    ','Partial    ','Same output','Balance    '][i],...f.orders.map(o=>' #'+o.id+' '+Desk.zec(o.paid)+' ZEC  '),'unmatched',f.unmatched))
   console.log('Staff response fields',Object.keys(staff).join(', '))
   for(const e of history)console.log('Pickup #'+e.id,e.actor,e.action)
   console.log('PASS   wrong code rejected, one pickup recorded, duplicate blocked')
  }
 } finally {server.close()}
}
replay().catch(e=>{console.error(e);process.exitCode=1})

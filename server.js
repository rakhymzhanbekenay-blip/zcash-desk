'use strict'
const http=require('node:http')
const {DatabaseSync}=require('node:sqlite')
const {randomBytes}=require('node:crypto')
const {readFileSync}=require('node:fs')
const walletSnapshot=require('./wallet')
const Desk=require('./src/desk')
function service({dbFile='desk.sqlite',address='',wallet=walletSnapshot}={}){
 if(address&&!Desk.sapling(address))throw Error('Invalid testnet Sapling address')
 const db=new DatabaseSync(dbFile)
 db.exec('CREATE TABLE IF NOT EXISTS signing (id INTEGER PRIMARY KEY, secret BLOB NOT NULL)')
 db.prepare('INSERT OR IGNORE INTO signing VALUES(1,?)').run(randomBytes(32))
 const secret=db.prepare('SELECT secret FROM signing WHERE id=1').get().secret
 function proof(o){
   const fields=[o.ref,o.id,o.total,o.paid,o.refunded||0,Desk.status(o),o.items,o.comment,o.discount,o.txids||[]]
   return require('node:crypto').createHmac('sha256',secret).update(JSON.stringify(fields)).digest('base64url')
 }
 db.exec('CREATE TABLE IF NOT EXISTS desk (id INTEGER PRIMARY KEY, content TEXT NOT NULL)')
 const read=()=>JSON.parse(db.prepare('SELECT content FROM desk WHERE id=1').get().content)
 const initial=address?Desk.base(true):Desk.seed()
 initial.address=address
 db.prepare('INSERT OR IGNORE INTO desk VALUES (1,?)').run(JSON.stringify(initial))
 if(read().address!==address)throw Error('Wallet changed. Use a separate test database.')
 const auth=new Map(['owner','a','b'].map(r=>[randomBytes(32).toString('hex'),r]))
 const html=readFileSync(__dirname+'/dist/index.html','utf8').replace('<body>','<body data-server>')
 let syncing=false
 const write=d=>db.prepare('UPDATE desk SET content=? WHERE id=1').run(JSON.stringify(d))
 function invalidate(){
   const d=read()
   d.updated=0
   d.revision++
   write(d)
 }
 if(address)invalidate()
 async function handle(who,p){
  if(p.action!=='sync')return commit(who,p)
  const state=read()
  if(who!=='owner'||!state.live||p.epoch!==state.epoch)throw Error('forbidden')
  if(syncing)throw Error('sync')
  invalidate()
  syncing=true
  try{
   const rows=await wallet(address)
   return commit(who,p,rows)
  }catch{throw Error('sync')}
  finally{syncing=false}
 }
 function commit(who,p,rows){
  db.exec('BEGIN IMMEDIATE')
  try{
   const d=read()
   let outcome
   if(p.action==='sync'){
    if(who!=='owner'||!d.live||p.epoch!==d.epoch)throw Error('forbidden')
    Desk.reconcile(d,rows)
   }else if(p.action)outcome=Desk.act(d,who,p)
   if(p.action)write(d)
   db.exec('COMMIT')
   const data=Desk.view(d,who)
   if(who==='owner'){
    data.address=address
    for(const o of data.orders)o.proof=proof(o)
   }
   return {data,outcome}
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 const digest=require('node:crypto').createHash('sha256').update(html.split('<script>')[1].split('</script>')[0].replace(/\r\n?/g,'\n')).digest('base64')
 const server=http.createServer(async(req,res)=>{
   const send=(code,body)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(body))}
   res.setHeader('Cache-Control','no-store')
   res.setHeader('X-Frame-Options','DENY')
   res.setHeader('X-Content-Type-Options','nosniff')
   res.setHeader('Content-Security-Policy',"default-src 'none'; connect-src 'self'; script-src 'sha256-"+digest+"'; style-src 'unsafe-inline'; font-src data:; form-action 'none'; frame-ancestors 'none'; base-uri 'none'")
   const host='127.0.0.1:'+server.address().port
   if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return send(403,{error:'forbidden'})
   if(req.url==='/'&&req.method==='GET'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);return}
   const link=/^\/verify\/(\d+)\/([A-Za-z0-9_-]{43})$/.exec(req.url)
   if(link&&req.method==='GET'){
     const d=read(),o=d.orders.find(x=>x.id===Number(link[1]))
     res.setHeader('Content-Type','text/html; charset=utf-8')
     res.setHeader('Referrer-Policy','no-referrer')
     if(!o||!require('node:crypto').timingSafeEqual(Buffer.from(link[2]),Buffer.from(proof(o)))){
       res.statusCode=404;return res.end('Чек устарел или неверен · Чек ескірген немесе жарамсыз · Invalid or outdated receipt')
     }
     return res.end('<meta name="viewport" content="width=device-width"><style>body{font:18px/1.8 system-ui;margin:10vh auto;padding:20px;max-width:440px}</style><h2>Zcash Desk · #'+o.id+'</h2><b>'+(d.live?'Testnet':'DEMO')+' · '+Desk.status(o)+'</b><p>Сумма / Сома / Total · '+Desk.zec(o.total)+' ZEC<br>Получено / Түсті / Received · '+Desk.zec(o.paid)+' ZEC<br>Возврат / Қайтарым / Refund record · '+Desk.zec(o.refunded||0)+' ZEC</p>Сверьте суммы с чеком · Compare totals')
   }
   const who=auth.get(req.headers.authorization?.replace(/^Bearer /,''))
   if(!who||req.url!=='/api'||req.method!=='POST'||req.headers['content-type']!=='application/json')return send(403,{error:'forbidden'})
   try{
    let raw='';req.setEncoding('utf8')
    for await(const chunk of req){raw+=chunk;if(raw.length>4096)throw Error('invalid')}
    const body=JSON.parse(raw)
    if(!body||typeof body!=='object'||Array.isArray(body))throw Error('invalid')
    send(200,await handle(who,body))
   }catch(e){
    const error=['forbidden','invalid','closed','unpaid','stale','sync'].includes(e.message)?e.message:'failed'
    send(error==='forbidden'?403:409,{error})
   }
 })
 server.on('close',()=>db.close())
 return {server,auth}
}
module.exports=service
if(require.main===module){
 const address=process.env.ZD_TESTNET_ADDRESS||''
 const {server,auth}=service({address,dbFile:address?'testnet.sqlite':'desk.sqlite'})
 server.listen(4173,'127.0.0.1',()=>{
   console.log(address?'TESTNET / manual sync':'DEMO / simulated payments')
   console.log('Private role links. Keep this window off screen when sharing.')
   for(const [token,role] of auth)console.log(role+'   http://127.0.0.1:4173/#'+token)
 })
}

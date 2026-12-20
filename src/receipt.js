function newReceipt(){
 modal(t('newReceipt'),`<small>${t('receiptHelp')}</small><div id="items"></div>
 <button type="button" class="btn" id="moreItems">+ ${t('item')}</button>
 <label>${t('discount')}<div class="flex"><input type="number" value="0" min="0" step="1" class="field" id="cut" required>${selector('unit',['kzt','pct'],'kzt','discount',['₸','%'])}</div></label>
 <label>${t('comment')}<input id="comment" maxlength="160" class="field"></label>
 <div><input type="checkbox" id="draft"> <label style="display:inline" for="draft">${t('asDraft')}</label></div>
 <div class="pair flex"><b>${t('total')}</b><strong id="billTotal" aria-live="polite"></strong></div>
 <label>${t('team')}${selector('team',['both','a','b'],'both','team')}</label>
 <button class="btn primary">${t('makeReceipt')}</button>`,()=>{
   const items=readItems()
   try{
    const cut=Number($('#cut').value),unit=$('#unit').value
    Desk.discount(Desk.bill(items).kzt,cut,unit)
    update({action:'create',items,team:$('#team').value,cut,unit,comment:$('#comment').value,draft:$('#draft').checked})
   }catch{showTotal()}
 })
 const list=$('#items')
 const readItems=()=>Array.from(list.children,row=>({
   label:row.querySelector('.label').value.trim(),
   qty:Number(row.querySelector('.qty').value),
   price:Number(row.querySelector('.price').value)
 }))
 function showTotal(){
   const rows=readItems()
   let sum=0
   rows.forEach(({qty,price},i)=>{
     const sub=qty*price
     list.children[i].querySelector('output').textContent=sub>0&&sub<=1e9?money(sub*Desk.rate):''
     sum+=sub
   })
   try{
     const cut=sum?Desk.discount(sum,Number($('#cut').value),$('#unit').value):0
     $('#billTotal').textContent=sum<=1e9?money((sum-cut)*Desk.rate):t('limitBill')
   }catch{$('#billTotal').textContent=t('badCut')}
   $('#moreItems').disabled=rows.length>=10
   list.querySelectorAll('button').forEach(b=>b.disabled=rows.length===1)
 }
 function append(){
   if(list.children.length>=10)return
   const row=document.createElement('div')
   row.className='billrow'
   row.innerHTML=`<label>${t('item')}<input class="field label" maxlength="48" required pattern=".*\\S.*"></label>
   <button type="button" class="icon" aria-label="${t('removeItem')}">${icon('close')}</button>
   <label>${t('qty')}<input class="field qty" type="number" inputmode="numeric" min="1" max="9999" value="1" required></label>
   <label>${t('price')}<input class="field price" type="number" inputmode="numeric" min="1" max="1000000000" required></label>
   <output></output>`
   row.querySelector('button').onclick=()=>{row.remove();showTotal()}
   list.append(row);showTotal();row.querySelector('input').focus()
 }
 list.oninput=showTotal
 $('#cut').oninput=$('#unit').onchange=showTotal
 $('#moreItems').onclick=append
 append()
}
function dailyReport(day=Desk.day(Date.now())){
 const r=Desk.report(data,day)
 const labels={remaining:'dueNow',unknown:'unknownChange',created:'orders',received:'paid'}
 const rows=Object.entries(r).map(([k,v])=>'<div class="line pair flex"><span>'+t(labels[k]||k)+'</span><b>'+(['created','given','unknown'].includes(k)?v:money(v))+'</b></div>').join('')
 modal(t('daily'),'<input class="field" type="date" id="reportDay" value="'+day+'"><div class="invoice"><b>'+day+' · UTC+5 · '+(data.live?'Testnet':t('demoText'))+'</b>'+rows+'<small>'+t('reportInfo')+'</small></div><button class="btn primary">'+t('printDoc')+'</button>',()=>window.print())
 $('#reportDay').onchange=e=>{if(e.target.value)dailyReport(e.target.value)}
}
function refundForm(o){
 const before=o.refunded||0
 modal(t('addRefund'),'<b>#'+o.id+' · '+Desk.zec(o.paid-before)+' ZEC</b><p class="note">'+t('refundWarn')+'</p><label>ZEC<input class="field" id="refundSum" required value="'+Desk.zec(o.paid-before)+'"></label><label>'+t('reason')+'<input class="field" required maxlength="120" id="reason"></label><button class="btn primary">'+t('addRefund')+'</button>',()=>{
   try{
     const amount=Desk.parseZec($('#refundSum').value.trim()),reason=$('#reason').value.trim()
     if(amount>o.paid-before||!reason)throw Error()
     update({action:'refund',id:o.id,amount,reason,before,paid:o.paid})
   }catch{$('.error').hidden=false;$('.error').textContent=t('invalid')}
 })
}
function billQR(value){
 const qr=new QRCode(0,0);qr.addData(value);qr.make()
 const n=qr.getModuleCount()+8
 let path=''
 qr.modules.forEach((row,y)=>row.forEach((bit,x)=>{if(bit)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}))
 return '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" style="display:block;margin:auto;max-width:100%" viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="'+path+'"/></svg>'
}
function printReceipt(o,address=data.address){
 const entry=(k,v)=>'<div class="pair flex line"><span>'+t(k)+'</span><b>'+v+'</b></div>'
 const lines=(o.items||[]).map(i=>'<div class="line"><b>'+escape(i.label)+'</b><div class="pair flex"><span>'+i.qty+' × '+money(i.price*Desk.rate)+'</span><b>'+money(i.qty*i.price*Desk.rate)+'</b></div></div>').join('')
 const stamp=new Date().toLocaleString(['ru-RU','kk-KZ','en-US'][lang])
 const uri=Desk.due(o)&&address?Desk.request(o,address):''
 const verify=o.proof?location.origin+'/verify/'+o.id+'/'+o.proof:''
 const content='<div class="invoice"><h3>Zcash Desk · #'+o.id+'</h3><p>'+stamp+'</p><b>'+(data.live?'Testnet':t('demoText'))+'</b>'+
 entry('status',t(state(o)))+lines+(o.discount?entry('discount','−'+money(o.discount)):'')+
 entry('total',money(o.total))+entry('paid',money(o.paid))+entry('progress',Desk.zec(o.paid)+' ZEC')+
 (o.refunded?entry('refund',Desk.zec(o.refunded)+' ZEC'):entry(o.paid>o.total?'extra':'left',money(o.paid>o.total?o.paid-o.total:Desk.due(o))))+
 (o.comment?'<p>'+escape(o.comment)+'</p>':'')+
 (data.live?'<p>'+t('sync')+' · '+(data.updated?new Date(data.updated).toLocaleString():t('syncFirst'))+'</p>':'')+
 (uri?'<section><a href="'+escape(uri)+'">'+t('payQR')+' · '+Desk.zec(Desk.due(o))+' ZEC</a>'+billQR(uri)+'<small>'+t(data.live?'manual':'offline')+'</small></section>':'')+
 (verify?'<section><a href="'+verify+'" target="_blank" rel="noreferrer">'+t('verify')+'</a>'+billQR(verify)+'<small>'+t('localVerify')+'</small></section>':'')+
 '<small>'+t('notice')+'</small></div>'
 const addQR=Desk.due(o)&&!data.live&&!uri
 modal(t('receipt'),content+(addQR?'<button type="button" class="btn" id="addQR">'+t('payQR')+'</button>':'')+'<button class="btn primary">'+t('printDoc')+'</button><button type="button" class="btn" id="saveBill">'+t('saveBill')+'</button>',()=>window.print())
 if(addQR)$('#addQR').onclick=()=>modal(t('payQR'),'<label>'+t('addrLabel')+'<input required class="field" id="receiver" placeholder="ztestsapling1…"></label><small>'+t('offline')+'</small><button class="btn primary">'+t('build')+'</button>',()=>{
   const a=$('#receiver').value.trim()
   if(Desk.sapling(a))printReceipt(o,a)
   else{$('.error').hidden=false;$('.error').textContent=t('address')}
 })
 $('#saveBill').onclick=()=>{
   const file='<!doctype html><html lang="'+langs[lang]+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zcash Desk #'+o.id+'</title><style>body{font:16px/1.5 system-ui;color:#16212b;margin:32px auto;padding:0 18px;max-width:390px;overflow-wrap:anywhere}.pair{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}.line{padding:10px 0;border-top:1px dashed #aaa}small,p{color:#555}</style><body>'+content
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([file],{type:'text/html;charset=utf-8'}))
   a.download='Zcash-Desk-'+o.id+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
function validPass(o){
 return o.pickup&&o.pickup.misses<5&&o.pickup.expires>Date.now()
}
function pickupActions(o){
 if(!own())return btn('issue',t('issue'),'given','primary')
 if(!validPass(o))return btn('prepare',t('prepare'),'lock','primary')
 return btn('showPass',t('showPass'),'lock','primary')+btn('issue',t('issue'),'given')+btn('renewCode',t('renewCode'),'reset')
}
function showPass(o){
 if(!own()||!validPass(o)){notice(t('needCode'));render();return}
 const {code,expires}=o.pickup
 const label=t('expires')+' '+new Date(expires).toLocaleTimeString('en-GB')
 modal(t('pickup')+' · #'+o.id,'<div class="passDigits">'+code+'</div><b class="passTime">'+label+'</b><small>'+t('passHelp')+'</small><button class="btn primary" id="copyPass">'+t('copyPass')+'</button>',async()=>{
   if(!validPass(o)){ $('#modal').close();render();notice(t('needCode'));return }
   try{await navigator.clipboard.writeText('Zcash Desk · #'+o.id+' · '+t('pickup')+' '+code+' · '+label);$('#copyPass').textContent=t('copied')}
   catch{const range=document.createRange();range.selectNodeContents($('.passDigits'));window.getSelection().removeAllRanges();window.getSelection().addRange(range)}
 })
}

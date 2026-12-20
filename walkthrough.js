const cue=$('#cue'),runTour=$('#runTour'),pauseTour=$('#pauseTour')
let paused=false
pauseTour.onclick=()=>{
 paused=!paused
 pauseTour.textContent=paused?'Продолжить':'Пауза'
}
const tick=ms=>new Promise(done=>setTimeout(done,ms))
async function pause(ms){
 while(ms>0||paused){
   await tick(100)
   if(!paused)ms-=100
 }
}
function say(n,text){
 cue.dataset.step='ДЕМО · '+n+' / 10 · '+(n<5?'СВЕРКА ZCASH':n<10?'ВЫДАЧА':'ЖУРНАЛ')
 $('#elapsed').style.width=(n*10)+'%'
 cue.textContent=text
}
async function point(selector,choice){
 const el=$(selector)
 if(!el)throw Error(selector)
 el.scrollIntoView({block:'nearest'})
 el.style.outline='3px solid #efba1b'
 await pause(400)
 el.style.outline=''
 if(choice){el.value=choice;el.dispatchEvent(new Event('change',{bubbles:true}))}
 else el.click()
 for(let i=0;pending&&i<60;i++)await tick(50)
 await pause(200)
}
function tourDesk(){
 const d=Desk.base()
 d.next=1053
 for(const label of ['Шелкография','Постеры A2']){
   Desk.act(d,'owner',{action:'create',epoch:d.epoch,items:[{label,price:12500,qty:2}],team:'both'})
 }
 return d
}
async function play(){
 runTour.hidden=recordButton.hidden=true;pauseTour.hidden=false
 document.body.classList.add('playing')
 $('#modal').close()
 role='owner';query='';filter='all';lang=0;teamFilter='allTeam';page='orders';mobile=false;sort='latest'
 save(tourDesk())
 const b=ram.orders[0],rows=[]
 async function payment(i,amountZat,memoStr){
   rows.push({pool:'sapling',txid:String(i).repeat(64),outindex:0,confirmations:1,change:false,amountZat,memoStr})
   const snapshot={...ram,live:true}
   Desk.reconcile(snapshot,rows)
   save({...snapshot,live:false})
   await refresh()
   $('[data-order="1055"]').classList.add('focused')
 }
 await refresh()
 say(1,'В типографии два заказа по 25 000 ₸. Проверим на тестовых платежах, кому можно отдать постеры.')
 await pause(4600)
 await payment(1,9000000,b.ref)
 say(2,'По метке в memo касса нашла заказ №1055. За постеры внесли 18 000 ₸. Второй заказ остался без оплаты.')
 await pause(5200)
 await payment(1,9000000,b.ref)
 say(3,'Кошелёк снова показал тот же платёж. Касса узнала повтор и оставила на счёте 18 000 ₸.')
 await pause(4300)
 await payment(2,3500000,b.ref)
 say(4,'Пришла доплата 7 000 ₸. Теперь заказ оплачен полностью. Откроем чек клиента.')
 await pause(2200)
 await point('[data-order="1055"]');await point('[data-do=receipt]')
 await pause(3000);await point('#modal .icon')
 say(5,'Владелец передаёт покупателю одноразовый код. Он действует 15 минут.')
 await point('[data-do=prepare]')
 const code=$('.passDigits').textContent
 await pause(3700)
 await point('#modal .icon');await point('aside .icon')
 await point('#role','a')
 say(6,'Алия видит только назначенные заказы и их статусы. Суммы, метки и код ей недоступны.')
 await pause(3900);await point('[data-order="1055"]')
 async function enter(value){
   await point('[data-do=issue]')
   for(const digit of value){$('#pickupCode').value+=digit;await pause(100)}
   await pause(500);await point('#modal .primary')
 }
 say(7,'Кто-то назвал номер заказа и неверный код. Касса отклоняет выдачу.')
 await enter(code==='000000'?'000001':'000000')
 await pause(2600)
 say(8,'Покупатель называет верный код. Алия отдаёт постеры. Код погашен.')
 await enter(code)
 await pause(2300)
 await point('aside .icon');await point('#role','b')
 say(9,'Данияр пытается выдать тот же заказ. Вторая выдача заблокирована.')
 await point('[data-order="1055"]');await point('[data-do=retry]');await pause(2900)
 await point('aside .icon');await point('#role','owner')
 await point('[data-do=log]');await point('#logFilter','issuances')
 say(10,'Владелец видит попытку с неверным кодом, успешную выдачу и заблокированный повтор. Сам код в журнал не попал.')
 await pause(5100)
 if(data.events.filter(e=>e.action==='given').length!==1||!data.events.some(e=>e.action==='blocked')||!data.events.some(e=>e.action==='wrongCode'))throw Error('incomplete')
 cue.dataset.step='ZCASH DESK · ДЕМО ЗАВЕРШЕНО'
 cue.textContent='Зангар, Елнар и Рахымжан · Платежи, финансы и торговля'
 document.body.classList.remove('playing')
 pauseTour.hidden=true;runTour.hidden=false;runTour.textContent='Сначала';runTour.onclick=()=>location.reload()
}
runTour.onclick=()=>play().catch(()=>{
 cue.textContent='Показ прерван. Обновите страницу для повтора.'
 pauseTour.hidden=true;runTour.hidden=false;runTour.textContent='Обновить';runTour.onclick=()=>location.reload()
})

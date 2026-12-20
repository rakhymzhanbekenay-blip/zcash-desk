const dict={}
for(const line of `orders|Заказы|Тапсырыстар|Orders
log|Журнал|Журнал|Activity
assign|Изменить доступ|Рұқсатты өзгерту|Change access
assigned|Доступ изменён|Рұқсат өзгерді|Access changed
assignee|Сотрудник|Қызметкер|Assigned to
save|Сохранить|Сақтау|Save
export|Экспорт CSV|CSV жүктеу|Export CSV
exportNote|В файл попадут номера заказов, суммы и статусы по выбранному фильтру. Названия и метки платежей исключены.|Файлға сүзгідегі тапсырыс нөмірлері, сомалар мен күйлер кіреді. Атаулар мен төлем белгілері қосылмайды.|Includes filtered order numbers, amounts and statuses. Names and payment references are omitted.
download|Скачать|Жүктеу|Download
receipt|Чек для клиента|Клиент чегі|Customer receipt
notice|Справка по заказу. Не является фискальным чеком.|Тапсырыс туралы мәлімет. Фискалды чек емес.|Order summary. Not a fiscal receipt.
printDoc|Печать / PDF|Басып шығару / PDF|Print / PDF
opened|Создан|Құрылған|Created
left|Остаток|Қалдық|Balance
progress|Оплата|Төлем|Payment
bothShort|Оба|Екеуі де|Both
latest|Сначала новые|Алдымен жаңалары|Newest first
oldest|Сначала старые|Алдымен ескілері|Oldest first
highest|Сначала дорогие|Алдымен қымбаты|Highest total
owing|По остатку|Қалдық бойынша|Largest balance
sort|Сортировка|Сұрыптау|Sort
findEvent|Номер заказа или действие|Тапсырыс нөмірі не әрекет|Order number or event
noEvents|Событий нет|Оқиға жоқ|No matching events
allTeam|Вся команда|Бүкіл топ|All staff
remaining|К получению|Қалған сома|Outstanding
demoText|Демо · учебные платежи|Демо · оқу төлемдері|Demo · simulated payments
detail|Детали заказа|Тапсырыс мәліметтері|Order details
reviewed|Переплата согласована|Артық төлем мақұлданды|Excess reviewed
sortLogs|Все события|Барлық оқиға|All events
issuances|Выдачи и отказы|Беру және бас тарту|Pickups and blocks
payments|Платежи|Төлемдер|Payments
owner|Владелец|Иесі|Owner
a|Алия|Әлия|Aliya
b|Данияр|Данияр|Daniyar
both|Оба сотрудника|Екі қызметкер де|Both staff
team|Кому доступен заказ|Тапсырыс кімге қолжетімді|Assigned to
role|Роль в демо|Демодағы рөл|Demo role
lang|Язык|Тіл|Language
demo|Демо|Демо|Demo
wallet|Кошелёк|Әмиян|Wallet
mode|Демо без реальных платежей|Нақты төлемсіз демо|Simulated payments
local|Роли переключаются для показа. Данные хранятся в этом браузере.|Рөлдерді ауыстырып көруге болады. Деректер осы браузерде сақталады.|Switch roles to explore. Data stays in this browser.
server|Права проверяет локальный сервер.|Рұқсаттарды жергілікті сервер тексереді.|Access is checked by the local server.
quote|Условный курс|Шартты бағам|Demo rate
reset|Начать демо заново|Демоны қайта бастау|Restart demo
confirmReset|Заменить все демозаказы исходными примерами?|Барлық демо тапсырысты бастапқы мысалдармен ауыстырасыз ба?|Replace all demo orders with the original examples?
add|Новый заказ|Жаңа тапсырыс|New order
name|Название заказа|Тапсырыс атауы|Order name
amount|Сумма|Сома|Amount
create|Создать заказ|Тапсырыс жасау|Create order
search|Номер или название|Нөмір немесе атау|Order number or name
all|Все|Барлығы|All
open|К оплате|Төлеу керек|Unpaid
wait|Ждёт оплаты|Төлем күтуде|Awaiting payment
part|Частично|Ішінара|Partial
ready|Оплачено|Төленді|Paid
given|Выдано|Берілді|Picked up
extra|Переплата|Артық төлем|Overpaid
review|Проверить|Тексеру|Review
approve|Разрешить выдачу|Беруге рұқсат ету|Approve pickup
approved|Переплата проверена|Артық төлем тексерілді|Overpayment reviewed
approval|Подтвердите, что проверили переплату. Разрешение на выдачу не возвращает деньги клиенту.|Артық төлемді тексергеніңізді растаңыз. Беруге рұқсат бергенде ақша қайтарылмайды.|Confirm that you reviewed the excess. Approval does not refund the customer.
testGuide|Владелец сверяет поступления тестового кошелька. Сотрудник выдаёт назначенные заказы после подтверждения. Платежи без точной метки не меняют статус.|Иесі тест әмиянына түскен төлемдерді тексереді. Қызметкер расталған тапсырысты береді. Дәл белгісі жоқ төлемдер күйді өзгертпейді.|The owner syncs the test wallet. Staff release their assigned orders after confirmation. Unmatched memos never settle an order.
syncFirst|Владельцу нужно обновить данные кошелька|Иесі әмиян деректерін жаңартуы керек|The owner must refresh wallet data
order|Заказ|Тапсырыс|Order
status|Статус|Күйі|Status
due|Осталось оплатить|Төлем қалдығы|Remaining balance
total|Всего|Барлығы|Total
paid|Получено|Алынды|Received
pay|Внести демоплатёж|Демо төлем қосу|Add demo payment
topup|Доплатить|Қалғанын төлеу|Pay balance
issue|Выдать заказ|Тапсырысты беру|Hand over order
confirm|Подтвердить выдачу|Беруді растау|Confirm pickup
once|После выдачи повторная отметка будет заблокирована.|Берілген тапсырысты қайта белгілеу бұғатталады.|This order can only be marked as picked up once.
blocked|Повторная выдача заблокирована|Қайта беру бұғатталды|Duplicate pickup blocked
retry|Проверить повторную выдачу|Қайта беруді тексеру|Test repeat pickup
history|История заказа|Тапсырыс тарихы|Order history
proof|Проверить сверку|Салыстыруды тексеру|Test matching
experiment|Два заказа по 0,125 ZEC. Прогон на тестовых данных кошелька не меняет ваши заказы.|Әрқайсысы 0,125 ZEC болатын екі тапсырыс. Сынақ деректері тапсырыстарыңызды өзгертпейді.|Two orders for 0.125 ZEC each. This wallet simulation leaves your orders unchanged.
next|Следующий платёж|Келесі төлем|Next payment
first|Без метки. Заказ определить нельзя.|Белгі жоқ. Тапсырыс анықталмады.|No memo. Order unknown.
second|Первая часть по метке B|B белгісімен алғашқы бөлік|First part for memo B
third|Повтор тех же данных. Сумма прежняя.|Дерек қайталанды. Сома өзгермеді.|Duplicate output. Total unchanged.
fourth|Доплата по метке B. Заказ A остался открытым.|B сомасы толықтырылды. A әлі ашық.|B paid in full. A remains open.
again|Повторить проверку|Қайта тексеру|Run again
created|Заказ создан|Тапсырыс жасалды|Order created
received|Демоплатёж|Демо төлем|Demo payment
reconciled|Сверка с кошельком|Әмиянмен салыстыру|Wallet reconciliation
request|Запрос ZIP-321|ZIP-321 сұрауы|ZIP-321 request
address|Нужен корректный адрес Sapling Testnet|Дұрыс Sapling Testnet мекенжайы қажет|Enter a valid Sapling Testnet address
addrLabel|Адрес получателя в Testnet|Testnet алушысының мекенжайы|Testnet recipient address
addrHelp|Введите свой тестовый адрес. В запрос попадут адрес, сумма платежа в ZEC и случайная метка заказа. Имя и товар не передаются.|Сынақ мекенжайын енгізіңіз. Сұрауда мекенжай, ZEC төлем сомасы және кездейсоқ белгі болады. Аты мен тауар берілмейді.|Use your test address. Only the address, ZEC payment amount and a random reference are included. No names or items.
build|Создать QR|QR жасау|Generate QR
copy|Копировать ссылку|Сілтемені көшіру|Copy link
copied|Ссылка скопирована|Сілтеме көшірілді|Link copied
keep|Сохраните memo в кошельке для сверки.|Салыстыру үшін memo жазбасын сақтаңыз.|Keep the memo in your wallet for reconciliation.
offline|Кошелёк не подключён. Оплата по QR не обновит это демо.|Әмиян қосылмаған. QR арқылы төлеу демоны жаңартпайды.|No wallet connected. QR payments will not update this demo.
cancel|Отмена|Бас тарту|Cancel
close|Закрыть|Жабу|Close
empty|Заказов нет|Тапсырыс жоқ|No orders
clear|Сбросить фильтры|Сүзгілерді тазарту|Clear filters
more|Сумма выше остатка. Выдача потребует проверки.|Сома қалдықтан артық. Беру үшін тексеру қажет.|Amount exceeds the balance. Pickup will require review.
check|Нужна проверка владельца. Выдача приостановлена.|Иесі тексеруі керек. Беру уақытша тоқтатылды.|Owner review required. Pickup paused.
unpaid|Выдача после полной оплаты|Толық төлемнен кейін беріледі|Full payment required
invalid|Проверьте введённые данные|Деректерді тексеріңіз|Check the input
forbidden|Нет доступа. Откройте ссылку из терминала.|Рұқсат жоқ. Терминалдағы сілтемені ашыңыз.|Access denied. Open a link from the terminal.
closed|Операция недоступна|Әрекет қолжетімсіз|Action unavailable
stale|Данные изменились. Проверьте заказ ещё раз.|Деректер өзгерді. Тапсырысты қайта тексеріңіз.|Order changed. Review it again.
sync|Сверить с кошельком|Әмиянмен салыстыру|Sync wallet
failed|Не удалось получить данные. Проверьте сервер и кошелёк.|Дерек алынбады. Сервер мен әмиянды тексеріңіз.|Could not load data. Check server and wallet.
unknown|Поступления без привязки|Сәйкестігі жоқ төлемдер|Unmatched payments
staff|Доступны только назначенные заказы. Данные кошелька скрыты.|Тек тағайындалған тапсырыстар көрінеді. Әмиян деректері жасырын.|Assigned orders only. Wallet details are hidden.
poster|Постеры A2|A2 постерлері|A2 posters
print|Шелкография|Жібек баспа|Screen printing
menu|Меню для кафе|Кафе мәзірі|Café menus
flyers|Листовки A5|A5 парақшалары|A5 flyers
stickers|Набор стикеров|Стикерлер жинағы|Sticker pack
album|Фотокнига|Фотокітап|Photo book
cards|Визитки|Визиткалар|Business cards
memory|Браузер не сохраняет данные. Не закрывайте вкладку.|Браузер деректерді сақтамайды. Қойындыны жаппаңыз.|Storage unavailable. Keep this tab open.
help|Помощь|Көмек|Help
guide|Откройте заказ №1055 и внесите остаток. Создайте код выдачи и запомните его. Переключитесь на Алию, выдайте заказ, затем от имени Данияра проверьте повторную выдачу. В журнале владельца будут обе попытки.|№1055 тапсырысының қалдығын төлеңіз. Алу кодын жасаңыз. Әлия рөлімен тапсырысты беріңіз, содан кейін Данияр рөлімен қайта беруді тексеріңіз. Екі әрекет те иесінің журналында көрінеді.|Pay the balance on #1055. Create a pickup code. As Aliya, hand it over. As Daniyar, test repeat pickup. Both attempts appear in the owner’s activity log.
recheck|После выдачи сумма изменилась. Проверьте заказ.|Берілгеннен кейін сома өзгерді. Тексеріңіз.|Amount changed after pickup. Please review.
manual|Сверка вручную по кнопке. Для выдачи нужны свежие данные.|Батырма арқылы салыстырыңыз. Беру үшін жаңа дерек керек.|Sync manually. Pickup requires a recent result.
portion|Сумма этого платежа в ZEC|Осы төлем сомасы, ZEC|Amount for this payment in ZEC
afterPart|Останется после оплаты|Төлемнен кейін қалады|Remaining after payment
badPart|Укажите сумму от 0,00000001 ZEC до остатка по заказу|0,00000001 ZEC пен тапсырыс қалдығы арасындағы соманы енгізіңіз|Enter at least 0.00000001 ZEC and no more than the balance
syncError|Сверка не завершена. Выдача приостановлена. Проверьте zcash-cli и повторите.|Салыстыру аяқталмады. Беру тоқтатылды. zcash-cli тексеріп, қайталаңыз.|Sync incomplete. Pickup paused. Check zcash-cli and retry.
syncing|Проверяем кошелёк…|Әмиян тексерілуде…|Checking wallet…
splitHint|Можно оплатить часть. Для доплаты создайте новый QR после сверки.|Бөліп төлеуге болады. Салыстырған соң қалдыққа жаңа QR жасаңыз.|Pay in parts. Sync before creating a new QR for the balance.
tourLink|Автопоказ и запись · RU|Автоматты көрсетілім және жазба · RU|Guided demo and recording · RU
refresh|Обновить|Жаңарту|Refresh`.split('\n')){
 const [key,...strings]=line.split('|');dict[key]=strings
}

Object.assign(dict,{
 moreStates:['Другие статусы','Басқа күйлер','More statuses'],
 pickup:['Код выдачи','Алу коды','Pickup code'],
 prepare:['Создать код выдачи','Алу кодын жасау','Create pickup code'],
 prepared:['Код создан','Код жасалды','Pickup code created'],
 renewCode:['Заменить код','Кодты ауыстыру','Replace code'],
 copyPass:['Скопировать для клиента','Клиентке көшіру','Copy for customer'],
 showPass:['Показать код клиенту','Клиентке кодты көрсету','Show customer code'],
 passHelp:['Передайте код только покупателю. Он действует 15 минут и подходит для одной выдачи.','Кодты тек сатып алушыға беріңіз. Ол 15 минутқа жарамды және бір рет қолданылады.','Give this only to the buyer. Valid for 15 minutes and one pickup.'],
 expires:['Действует до','Жарамдылық мерзімі','Valid until'],
 askCode:['Введите 6 цифр, которые клиент получил от владельца.','Клиент иесінен алған 6 цифрды енгізіңіз.','Enter the six digits the buyer received from the owner.'],
 wrongCode:['Неверный код. Выдача отклонена','Код қате. Тапсырыс берілмеді','Incorrect code. Pickup denied'],
 needCode:['Нужен новый код от владельца','Иесінен жаңа код қажет','Ask the owner for a new code'],
 replaceWarn:['Предыдущий код перестанет действовать.','Ескі код жарамсыз болады.','The previous code will stop working.'],
 daily:['Отчёт за день','Күндік есеп','Daily report'],
 dueNow:['Остаток сейчас','Қазіргі қалдық','Outstanding now'],
 unknownChange:['Изменение числа непривязанных','Сәйкессіз төлемдер өзгерісі','Unmatched count change'],
 reportInfo:['По времени регистрации в кассе. Возвраты учитываются отдельно. Остаток по всем открытым заказам на текущий момент.','Кассада тіркелген уақыт бойынша. Қайтарымдар бөлек. Қалдық барлық ашық тапсырыс бойынша.','By desk registration time. Refunds tracked separately. Current balance covers all open orders.'],
 discount:['Скидка','Жеңілдік','Discount'],
 badCut:['Проверьте скидку','Жеңілдікті тексеріңіз','Check discount'],
 comment:['Комментарий для клиента','Клиентке түсініктеме','Customer note'],
 draft:['Черновик','Жоба','Draft'],
 asDraft:['Сохранить черновиком','Жоба ретінде сақтау','Save as draft'],
 activate:['Выставить счёт','Шот ұсыну','Issue invoice'],
 cancelled:['Отменён','Жойылды','Cancelled'],
 cancelOrder:['Отменить заказ','Тапсырыстан бас тарту','Cancel order'],
 cancelWarn:['Отмену нельзя откатить. Старые QR могут ещё принимать платежи.','Бас тартуды кері қайтара алмайсыз. Ескі QR арқылы ақша түсуі мүмкін.','Cancellation is final. Old QR codes may still receive funds.'],
 refund:['Возврат','Қайтарым','Refund'],
 addRefund:['Записать возврат','Қайтарымды тіркеу','Record refund'],
 reason:['Причина возврата','Қайтару себебі','Refund reason'],
 refundWarn:['Только запись в журнале. Деньги не переводятся. Даже частичный возврат закрывает заказ для оплаты и выдачи.','Тек журналға жазылады. Ақша аударылмайды. Ішінара қайтарым да төлеу мен беруді тоқтатады.','Record only. No funds move. Even a partial refund stops further payment requests and pickup.'],
 transactions:['Транзакции Testnet','Testnet транзакциялары','Testnet transactions'],
 payQR:['Оплатить Zcash · Testnet','Zcash арқылы төлеу · Testnet','Pay with Zcash · Testnet'],
 verify:['Проверить суммы','Сомаларды тексеру','Verify totals'],
 localVerify:['Откройте на компьютере кассы. После изменения заказа ссылка устареет.','Касса компьютерінде ашыңыз. Тапсырыс өзгерсе, сілтеме ескіреді.','Open on the checkout computer. Changes invalidate the link.'],
 newReceipt:['Новый чек','Жаңа чек','New receipt'],
 receiptHelp:['Добавьте до 10 позиций. Создастся заказ без оплаты.','10 позицияға дейін қосыңыз. Тапсырыс төленбеген күйде жасалады.','Add up to 10 items. This creates an unpaid order.'],
 item:['Товар или услуга','Тауар немесе қызмет','Item or service'],
 qty:['Кол-во','Саны','Qty'],
 price:['Цена, ₸','Бағасы, ₸','Unit price, ₸'],
 removeItem:['Убрать позицию','Алып тастау','Remove item'],
 limitBill:['Максимум 1 млрд ₸','Ең көбі 1 млрд ₸','Maximum 1 billion ₸'],
 makeReceipt:['Создать и открыть чек','Чекті жасап, ашу','Create and view receipt'],
 saveBill:['Скачать чек (.html)','Чекті жүктеу (.html)','Download receipt (.html)']
})

// Standalone walk-through. Imports an isolated copy of the app, never the user's saved desk.
const fs=require('node:fs')
const html=fs.readFileSync('dist/index.html','utf8')
const tour=html.replace("(!server?'<a class=", "(false?'<a class=").replace("key='zd-demo-v1'","key='zd-tour-'+crypto.randomUUID()")
 .replace(/function get\(k\).*\nfunction put\(k,v\).*/, "function get(){return null}\nfunction put(){}")
 .replace('m.showModal()', 'm.show()')
 .replace('</body>',`<style>
#guide {position:fixed;z-index:20;bottom:0;background:#161a1e;color:white;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:24px;padding:16px;font-size:17px}
#guide button{background:#ffd147;padding:10px 20px;border-radius:5px;color:#161a1e;white-space:nowrap;font-weight:bold}
body{padding-bottom:112px}
#guide [hidden]{display:none}
#guide #pauseTour{background:none;color:white;border:1px solid #999}
#cue{max-width:780px;line-height:1.4}
#cue:before{content:attr(data-step);display:block;color:#ffd147;font-weight:bold;font-size:12px;letter-spacing:.09em;margin-bottom:5px}
#elapsed{position:absolute;top:0;left:0;height:3px;background:#ffd147;transition:width .4s}
dialog[open]{position:fixed;inset:0 0 115px;margin:auto;z-index:10;max-height:calc(94dvh - 115px);box-shadow:0 0 0 100vmax #10192770}
.playing #app,.playing dialog{pointer-events:none}
.playing .row.focused{background:#fff9e7;box-shadow:inset 4px 0 #edb900}
@media(max-width:780px){#guide{flex-wrap:wrap;gap:7px;font-size:14px;padding:12px}#cue{width:100%}#guide button{font-size:13px;padding:9px}dialog[open]{bottom:165px;max-height:calc(94dvh - 165px)}.filters{flex-wrap:nowrap!important}#toast:not(:empty){bottom:175px}}

aside{padding-bottom:100px}
#toast{bottom:110px}
</style><div id="guide"><div id="elapsed"></div><span id="cue" data-step="ZCASH DESK · ДЕМО · 1 МИНУТА">Два заказа по 25 000 ₸. Как выдать нужный и скрыть суммы от сотрудников?</span><button id="runTour">Начать показ</button><button id="recordTour">Записать с голосом</button><button id="pauseTour" hidden>Пауза</button></div>
<script>
${fs.readFileSync('walkthrough.js','utf8')}
${fs.readFileSync('record.js','utf8')}
</script></body>`)
fs.writeFileSync('Tour.html',tour)

fs.writeFileSync('dist/Tour.html',tour)

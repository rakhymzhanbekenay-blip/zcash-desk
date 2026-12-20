const fs=require('node:fs')
const read=f=>fs.readFileSync('src/'+f,'utf8')
const q='vendor/QRCode/'
const modules=fs.readdirSync('src/'+q).filter(f=>f.endsWith('.js')).map(f=>JSON.stringify('./'+f.slice(0,-3))+':function(module,require){\n'+read(q+f)+'\n}').join(',\n')
const bundle='const QRCode=(()=>{const mods={'+modules+'};const loaded={};function get(k){if(!loaded[k]){const m={exports:{}};loaded[k]=m;mods[k](m,get)}return loaded[k].exports}return get("./index")})()'
function font(file,weight){return '@font-face{font-family:Desk;font-weight:'+weight+';src:url(data:font/ttf;base64,'+fs.readFileSync('src/vendor/'+file+'.ttf').toString('base64')+') format("truetype");font-display:swap}'}
const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Zcash Desk</title><style>${font('inter',400)+font('bold',700)+read('style.css')}</style>
</head><body><div id="app"></div><dialog id="modal"></dialog><div id="toast" role="status"></div>
<script>${[bundle,read('desk.js'),read('lang.js'),read('receipt.js'),read('app.js')].join('\n;\n')}</script>
<!-- Third party notices
${['QR-LICENSE','OFL.txt','MIT.txt'].map(f=>read('vendor/'+f)).join('\n').replaceAll('--','- -')}
--></body></html>`
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)

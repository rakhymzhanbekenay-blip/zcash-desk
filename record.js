// Included only in the disposable tour. Recording stays in the browser.
const recordButton=document.querySelector('#recordTour')
let recorder,screenStream,microphone
function releaseMedia(){
 for(const stream of [screenStream,microphone])stream?.getTracks().forEach(track=>track.stop())
}
function stopCapture(){
 if(recorder?.state==='recording')recorder.stop()
 releaseMedia()
}
async function captureTour(){
 if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder){
   cue.textContent='Запись недоступна. Откройте в Chrome или используйте запись экрана Windows.'
   return
 }
 runTour.hidden=recordButton.hidden=true
 cue.textContent='Выберите вкладку Zcash Desk и разрешите микрофон. Запись останется на компьютере.'
 try{
  screenStream=await navigator.mediaDevices.getDisplayMedia({video:{displaySurface:'browser'},audio:false,preferCurrentTab:true})
  const video=screenStream.getVideoTracks()[0]
  if(video.getSettings().displaySurface!=='browser')throw Error('tab')
  video.onended=stopCapture
  microphone=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
  if(video.readyState!=='live')throw Error('tab')
  const chunks=[]
  const audio=microphone.getAudioTracks()[0]
  audio.onended=stopCapture
  recorder=new MediaRecorder(new MediaStream([video,audio]),{mimeType:'video/webm',videoBitsPerSecond:4000000})
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  recorder.onstop=()=>{
   releaseMedia()
   if(!chunks.length){cue.textContent='Пустая запись. Обновите страницу и повторите.';return}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}))
   link.download='Zcash-Desk.webm'
   link.textContent='Скачать запись'
   link.style.cssText='color:#ffd147;white-space:nowrap'
   document.querySelector('#guide').append(link)
   cue.textContent='Запись остановлена. Проверьте звук и изображение перед отправкой.'
  }
  recorder.start(1000)
  try{await play()}finally{stopCapture()}
 }catch{
  releaseMedia()
  cue.textContent='Запись прервана. Выберите именно вкладку, разрешите микрофон или запустите показ без записи.'
  runTour.hidden=recordButton.hidden=false
 }
}
recordButton.onclick=captureTour

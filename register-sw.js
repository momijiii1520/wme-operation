/* Register the offline shell. When a new version is installed, reload once so the phone shows it straight away. */
if('serviceWorker' in navigator){
 const had=!!navigator.serviceWorker.controller;let done=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done){done=true;location.reload()}});
 addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})});
 }).catch(()=>{})});
}

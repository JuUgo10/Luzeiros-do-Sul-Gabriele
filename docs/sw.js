self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('push',e=>e.waitUntil((async()=>{
 let data={}
 try{data=e.data?.json()||{}}catch{}
 const teste=data.teste===true
 await self.registration.showNotification('Quando Gabriele Respondeu',{
  body:teste?(data.pendentes?'Teste recebido. Há fotos aguardando aprovação.':'Teste do servidor recebido neste aparelho.'):'Foto aguardando aprovação. Toque para abrir a fila.',
  tag:teste?'teste-servidor':'fila',renotify:true
 })
 if(!teste&&data.recibo){
 try{
 const endpoint='https://lnqpgwpxcznytewuokwl.supabase.co/functions/v1/jornada'
 await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:'recebido',d:{recibo:data.recibo}}),signal:AbortSignal.timeout(6000)})
 }catch{}
 }
 const tabs=await self.clients.matchAll({type:'window'})
 for(const tab of tabs)if(tab.url.startsWith(self.registration.scope))tab.postMessage({tipo:teste?'teste':'fila'})
})()))
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil((async()=>{
 const url=new URL('./#painel',self.registration.scope).href
 const tab=(await self.clients.matchAll({type:'window'})).find(t=>t.url===url)
 if(tab){await tab.focus();tab.postMessage({tipo:'fila'})}
 else await self.clients.openWindow(url)
 })())
})

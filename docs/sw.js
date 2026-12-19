self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('push',e=>e.waitUntil((async()=>{
 let teste=false
 try{teste=e.data?.json()?.teste===true}catch{}
 await self.registration.showNotification('Quando Gabriele Respondeu',{
  body:teste?'Teste do servidor recebido neste aparelho.':'Nova foto para conferir. Toque para abrir a fila.',
  tag:teste?'teste-servidor':'fila',renotify:true
 })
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

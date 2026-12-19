self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Quando Gabriele Respondeu',{body:'Nova foto para conferir. Toque para abrir a fila.',tag:'fila',renotify:true})))
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow(new URL('./#painel',self.registration.scope).href))})

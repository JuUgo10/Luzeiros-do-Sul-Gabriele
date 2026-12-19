const $=id=>document.getElementById(id),app=$('app'),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let local=typeof novo==='function',senha='',v,painel,timer,busy=false,token='',foto='',notice
const key='gabi:'+location.pathname
function aviso(m){$('msg').textContent=m;clearTimeout(notice);notice=setTimeout(()=>$('msg').textContent='',5000)}
function nav(h){if(location.hash.slice(1)===h)render();else location.hash=h}
function uid(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')}
try{token=localStorage.getItem(key)||uid();localStorage.setItem(key,token)}catch{token=uid()}
async function api(a,d={}){
 if(local){
 let s=JSON.parse(localStorage.getItem(key+'demo')||'null')||novo()
 if(!s.config.link)s.config={aberto:true,cupom:'EXEMPLO',link:'https://example.org'}
 if(a==='foto')return {imagem:s.img}
 if(a==='enviar'){d.foto=uid();s.img=d.imagem}
 let res=agir(s,a,d,token,['painel','decidir','entrega','cupom','config'].includes(a))
 if(a==='decidir')delete s.img
 localStorage.setItem(key+'demo',JSON.stringify(s));return res
 }
 const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,d,token,senha}),signal:AbortSignal.timeout(30000)})
 const data=await r.json();if(!r.ok)throw Error(data.erro||'Falha ao consultar o servidor.');return data
}
async function run(f){
 if(busy)return;busy=true
 document.querySelectorAll('button').forEach(b=>b.disabled=true)
 try{await f()}catch(e){aviso(e.message||'Tente novamente.')}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
function screen(html){clearInterval(timer);app.innerHTML='<section>'+html+'</section>';scrollTo(0,0)}
function estoque(n){return n?`${n} de 10 exemplares disponíveis`:'Livros esgotados · ainda há cupons'}
function home(){
 app.innerHTML=`<div class="grid"><div class="art" role="img" aria-label="Capa de Quando Gabriele Respondeu"></div><div>
 <small>Campori Ômega &nbsp; / &nbsp; Jornada literária</small><h1>Quando<br><em>Gabriele</em><br>Respondeu</h1>
 <p>Uma mensagem deu início à história de Junior e Gabi. Agora é sua vez de conhecer pessoas pelo caminho.</p>
 <p><b>7 missões</b> &nbsp; · &nbsp; 1 coringa &nbsp; · &nbsp; Jr Goulart</p>
 <button onclick="cadastro()">${v.pre?"Experimentar uma missão":"Começar minha jornada"} &nbsp; →</button>
 <div class="sub">${v.pre?"Prévia · inscrições ainda fechadas":esc(estoque(v.livres))}</div>
 <details><summary>Como participar e ganhar</summary><p>Leia o trecho, cumpra a missão e envie sua foto. A aprovação libera a etapa seguinte. Você pode trocar uma das seis primeiras por outra do mesmo nível.</p><p>Os primeiros dez participantes com validação final presencial recebem o livro e o envio gratuito da continuação na pré-venda. Os demais recebem um vale individual para trocar com Jr Goulart por um cupom de desconto, ou o próprio cupom se já estiver disponível.</p>Uma participação por pessoa. Use o mesmo navegador e mantenha os dados do site.</details></div></div>`
}
function cadastro(){
if(v.pre)return screen(`<small>Prévia · sem inscrição</small><h2>Uma lembrança</h2><blockquote>Se você pudesse levar só uma lembrança do Campori para casa, qual escolheria?</blockquote><p>Pergunta inspirada no capítulo 5</p><article><small>Sua missão de exemplo</small><p>Escolha um lugar que queira lembrar. O que você gostaria de guardar desse momento?</p><p class="sub">Durante o Campori, você poderá enviar uma foto e sua resposta para o organizador. Esta prévia não registra participações nem reserva prêmios.</p></article><button onclick="home()">Voltar ao início</button>`)
screen(`<small>Antes de começar</small><h2>Como podemos chamar você?</h2>
<article><form onsubmit="event.preventDefault();entrar()"><label>Primeiro nome ou apelido<input required maxlength="35" id="nome"></label><label>Clube<input required maxlength="60" id="clube"></label>
<p class="sub">O organizador recebe seu apelido, clube, respostas e fotos para validar a jornada. A foto sai da fila e do banco ativo após a avaliação. Não envie documentos ou dados de contato. Só fotografe com autorização. Em caso de dúvida, fale com @luzeirosdosul_oficial.</p>
<label class="sub"><input type="checkbox" required id="ok"> Entendi as regras. Se sou menor, tenho autorização do responsável e vou participar acompanhado.</label>
<button>Revelar primeira missão →</button></form></article>`)}
function entrar(){run(async()=>{v=await api('entrar',{nome:$('nome').value,clube:$('clube').value,ok:$('ok').checked});jogo()})}
function copy(id){navigator.clipboard?.writeText($(id).textContent).then(()=>aviso('Copiado!')).catch(()=>aviso('Selecione o texto e copie.'));if(!navigator.clipboard)aviso('Selecione o texto e copie.')}
function jogo(){
 foto=''
 if(!v.code){v.pre=!v.aberto;return home()}
 const k=v.k,final=k===6
 const top=`<div class="row"><b>${esc(v.nome)} · ${esc(v.clube)}</b><span class="sub">${v.code}</span></div><div class="steps">${Array.from({length:7},(_,i)=>`<i class="${i<k?'done':i===k?'on':''}"></i>`).join('')}</div>`
 if(k===7){
 screen(top+`<small>7 de 7 · Jornada completa</small><h2>Gabriele respondeu.<br><em>Você também.</em></h2><article>${v.livro?`<h3>Você ganhou o livro!</h3>${v.entregue?'Retirada registrada.':'Mostre o código ao Jr Goulart para retirar seu exemplar.'} Combine com o autor o envio gratuito da continuação na pré-venda, com seu responsável.`:v.cupom?`<h3>Seu cupom de desconto</h3><code id="cup">${esc(v.cupom)}</code><button onclick="copy('cup')">Copiar cupom</button>`:`<h3>Seu vale de desconto</h3><code id="vale">${esc(v.vale)}</code><button onclick="copy('vale')">Copiar vale</button><p>Mostre este vale ao Jr Goulart. Ele vai gerar seu cupom na loja. O vale identifica seu prêmio e ainda não dá desconto no caixa.</p><p class="sub">Aguarde aqui ou volte com este mesmo navegador. O cupom aparecerá nesta tela.</p><button class="alt" onclick="render()">Conferir se meu cupom chegou</button>`}
 ${(v.livro||v.cupom)&&v.link&&!v.link.startsWith('https://example.org')?`<a class="btn alt" rel="noreferrer" target="_blank" href="${esc(v.link)}">Comprar o livro ↗</a>`:''}</article><p>Obrigado por fazer parte da minha história.<br><em>Jr Goulart</em></p>`)

 if(!v.livro&&!v.cupom){
 const id=v.code
 timer=setInterval(async()=>{try{const r=await api('ver');if(r.code===id&&r.cupom&&location.hash!=='#painel'&&v.code===id){v=r;jogo()}}catch{}},12000)
 }
 return
 }
 const [cap,t,q,m]=v.t
 screen(top+`<small>Missão 0${k+1} / 07</small><h2>${esc(t)}</h2><blockquote>${esc(q)}</blockquote><div class="sub">Quando Gabriele Respondeu · Capítulo ${cap}</div>
 <article>${v.pendente?`<h3>Foto em avaliação</h3>A etapa fica salva. Assim que o organizador aprovar, a próxima tela aparece aqui.<button onclick="render()">Consultar agora</button>${local?'<button class="alt" onclick="nav(\'painel\')">Testar aprovação no painel</button>':''}`:!v.aberto?'A jornada está pausada.':`${v.obs?'<p class="warn">'+esc(v.obs)+'</p>':''}<small>Sua tarefa</small><p>${esc(m)}</p>
 ${final?`<p id="direct" class="warn">Gabriele respondeu. Agora é a minha vez! Meu código é ${v.code}.</p><button class="alt" onclick="copy('direct')">Copiar mensagem com meu código</button><a class="btn" href="https://www.instagram.com/luzeirosdosul_oficial/" target="_blank" rel="noreferrer">Abrir Instagram do Luzeiros ↗</a>`:''}
 <label>${final?'Registrar encontro':'Fotografia'}<input type="file" id="arquivo" accept="image/*" capture="user" onchange="comprimir(this)"></label>
 ${local?`<button class="alt" onclick="amostra()">Usar foto de teste</button>`:''}<img hidden id="prev" alt="Prévia da foto">
 <label>${final?'O que achou da jornada?':'Resposta da missão'}<textarea id="nota" rows="2" maxlength="240"></textarea></label>
 <p class="sub">Peça permissão antes de fotografar. Fique com seu grupo e respeite os horários do evento.</p>
 <button onclick="enviar()">Enviar para aprovação →</button>
 ${!final&&!v.usou?`<details><summary>Usar meu coringa</summary>Você pode trocar de missão uma única vez.<button class="alt" onclick="trocar()">Confirmar troca</button></details>`:''}`}</article><p class="sub">${estoque(v.livres)}</p>`)
 if(v.pendente)timer=setInterval(async()=>{try{let r=await api('ver');if(!r.pendente&&location.hash!=='#painel'){v=r;jogo()}}catch{}},12000)
}
function amostra(){foto=document.querySelector('.art')?.src||'capa.jpg';$('prev').src=foto;$('prev').hidden=false;$('nota').value='Comprovação de teste'}
async function comprimir(input){
 foto='';$('prev').hidden=true
 try{
 const img=await createImageBitmap(input.files[0]),canvas=document.createElement('canvas')
 for(let size of [1200,900,640]){
 const f=Math.min(1,size/Math.max(img.width,img.height))
 canvas.width=img.width*f;canvas.height=img.height*f
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 foto=canvas.toDataURL('image/jpeg',.73);if(foto.length<590000)break
 }
 img.close();$('prev').src=foto;$('prev').hidden=false
 }catch{aviso('Escolha uma imagem JPEG ou PNG.')}
}
function enviar(){run(async()=>{if(!foto)throw Error('Selecione a foto primeiro.');v=await api('enviar',{imagem:foto,nota:$('nota').value,i:v.i,etapa:v.k});jogo()})}
function trocar(){run(async()=>{v=await api('trocar',{i:v.i,etapa:v.k});jogo()})}
function admin(){
 let {config:c,total,fila,fim,livres}=painel
 screen(`<small>Organização · Jr Goulart</small><h2>Fila de avaliação</h2>
 <div class="row"><b>${fila.length} pendentes</b><span>${total} inscritos</span><span>${livres} livros</span></div>
 ${local?'':`<style>#novas[hidden]{display:none}</style><button id="novas" hidden onclick="render()" style="background:#914523"></button><details><summary>Notificações neste aparelho</summary><p id="situacao" role="status">Conferindo permissão…</p><button onclick="ativar()">Ativar e testar pelo servidor</button><button class="alt" onclick="ativar(true)">Testar só neste aparelho</button><p class="sub">Com o painel aberto, a fila é conferida a cada 20 segundos. Se estiver avaliando uma foto, você pode terminar antes de atualizar.</p></details>`}
 <button class="alt" onclick="render()">Atualizar fila</button>
 ${!fila.length?'<article>Nenhuma foto aguardando avaliação.</article>':''}
 ${fila.map((x,i)=>`<article><small>Etapa ${x.k+1} · ${x.code}</small><h3>${esc(x.nome)} · ${esc(x.clube)}</h3>
 <b>${esc(x.t[1])}</b><p>${esc(x.t[3])}</p><blockquote>${esc(x.nota)}</blockquote>
 <button class="alt" onclick="mostrar(${i})">Ver foto e avaliar</button><div hidden id="a${i}"><img id="f${i}" alt="Comprovação">
 ${x.k===6?`<label><input type="checkbox" id="p${i}"> Conferi o código pessoalmente e a participação é única.</label>`:''}
 <button onclick="decidir(${i},true)">${x.k===6?'Confirmar conclusão e prêmio':'Aprovar e liberar próxima missão'}</button>
 <input placeholder="Orientação para o participante" id="o${i}" maxlength="200"><button class="alt" onclick="decidir(${i},false)">Recusar e pedir nova foto</button></div></article>`).join('')}
 ${fim.some(x=>!x.livro&&!x.cupom)?'<h3>Cupons pendentes</h3><p>Crie o desconto na loja usando a sugestão abaixo ou cole o código emitido pela loja. Só libere um cupom ativo.</p>':''}
 ${fim.map((x,i)=>x.livro||x.cupom?'':`<article><b>${esc(x.nome)} · ${esc(x.clube)}</b><p>${esc(x.code)}</p><small>Vale individual</small><code id="vale${i}">${esc(x.vale)}</code><button class="alt" onclick="copy('vale${i}')">Copiar sugestão para a loja</button>
 <label>Cupom já ativado na loja<input id="codigo${i}" maxlength="90" autocomplete="off" placeholder="Cole o código válido"></label><button onclick="liberar(${i})">Liberar cupom</button></article>`).join('')}
 <details><summary>Finalistas e entregas (${fim.length})</summary>${fim.map((x,i)=>`<hr><b>${esc(x.nome)} · ${esc(x.clube)}</b><br>${x.code} · ${!x.livro?(x.cupom?'Cupom liberado · '+esc(x.cupom):'Aguardando cupom · '+esc(x.vale)):x.entregue?'Livro entregue':'Livro reservado'}${x.livro&&!x.entregue?`<button onclick="entrega(${i})">Registrar entrega</button>`:''}`).join('')}</details>
 <details ${!c.aberto?'open':''}><summary>Inscrições e premiação</summary><label>Link de compra (opcional)<input id="link" type="url" value="${esc(c.link)}"></label><label>Cupom coletivo (opcional)<input id="cupom" value="${esc(c.cupom)}"></label>
 <p class="sub">Deixe o cupom coletivo em branco para gerar um vale por pessoa. Mudanças valem para as próximas conclusões.</p><label><input type="checkbox" id="aberto" ${c.aberto?'checked':''}> Jornada aberta para inscrições e envios</label><button onclick="configurar()">Salvar ajustes</button></details>
 ${local?`<button onclick="resetar()" class="alt">Recomeçar demonstração</button>`:`<button class="plain" onclick="senha='';render()">Sair do painel</button>`}
 <button onclick="nav('')">Voltar à jornada</button>`)
 if(!local){conferir().catch(()=>statusPush('Use o botão abaixo para testar.'));timer=setInterval(conferirFila,20000)}
}
function mostrar(i){run(async()=>{let r=await api('foto',{foto:painel.fila[i].foto});if(!r.imagem)throw Error('Atualize a fila.');$('f'+i).src=r.imagem;$('a'+i).hidden=false})}
function decidir(i,sim){run(async()=>{let x=painel.fila[i];painel=await api('decidir',{code:x.code,foto:x.foto,sim,presente:$('p'+i)?.checked,obs:$('o'+i).value});admin();aviso(sim?'Aprovação registrada.':'Nova foto solicitada.')})}
function liberar(i){
 const x=painel.fim[i],cupom=$('codigo'+i).value.trim()
 if(!cupom)return aviso('Cole o código ativado na loja.')
 if(confirm('Liberar '+cupom+' para '+x.nome+' ('+x.vale+')?'))run(async()=>{
 painel=await api('cupom',{code:x.code,vale:x.vale,cupom});admin();aviso('Cupom disponível para o participante.')
 })
}
function configurar(){run(async()=>{painel=await api('config',{link:$('link').value,cupom:$('cupom').value,aberto:$('aberto').checked});admin();aviso('Configuração salva.')})}
function entrega(i){if(confirm('Confirmar que o exemplar foi entregue?'))run(async()=>{painel=await api('entrega',{code:painel.fim[i].code});admin()})}
function resetar(){if(local&&confirm('Apagar os dados desta demonstração?')){localStorage.removeItem(key+'demo');nav('')}}
function statusPush(msg){if($('situacao'))$('situacao').textContent=msg}
const permitido=()=>window.isSecureContext&&'serviceWorker' in navigator&&'Notification' in window&&'PushManager' in window
const bloqueado='Permissão bloqueada. No Chrome, abra as informações do site, entre em Permissões e permita Notificações. Confira também as notificações do Chrome no Android.'
let ultimoTeste=0
async function conferir(){
 if(!permitido())return statusPush('Abra este painel diretamente no Chrome, fora da navegação anônima.')
 if(Notification.permission==='denied')return statusPush(bloqueado)
 if(Notification.permission!=='granted')return statusPush('Ative os avisos neste aparelho e permita as notificações.')
 const r=await navigator.serviceWorker.getRegistration('./')
 const sub=await r?.pushManager.getSubscription()
 statusPush(sub?'Este navegador tem uma inscrição. Use os testes abaixo para conferir a entrega.':'Este navegador ainda não tem inscrição. Toque em Ativar e testar pelo servidor.')
}
function ativar(apenasLocal=false){run(async()=>{
 const inicio=Date.now()
 try{
 if(!permitido())throw Error('Abra o painel no Chrome em uma aba normal.')
 if(await Notification.requestPermission()!=='granted')throw Error(bloqueado)
 statusPush('Preparando o teste…')
 const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
 await reg.update().catch(()=>{})
 const r=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Atualize o painel e tente novamente.')),12000))])
 if(apenasLocal){
 await r.showNotification('Quando Gabriele Respondeu',{body:'Teste local deste aparelho.',tag:'teste-local',renotify:true})
 return statusPush('Teste local solicitado. Se não apareceu na barra do Android, confira as notificações do Chrome e do site.')
 }
 if(!painel.vapid)throw Error('Chave de envio indisponível. Entre no painel novamente.')
 const keyBytes=Uint8Array.from(atob(painel.vapid.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 let sub=await r.pushManager.getSubscription()
 if(sub&&sub.options.applicationServerKey){
 const atual=new Uint8Array(sub.options.applicationServerKey)
 if(atual.length!==keyBytes.length||atual.some((b,i)=>b!==keyBytes[i])){await sub.unsubscribe();sub=null}
 }
 sub=sub||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes})
 await api('push',{sub})
 if(ultimoTeste<inicio)statusPush('Teste enviado. Aguarde o aviso do servidor. Se não chegar, faça o teste local e confira a conexão.')
 }catch(e){statusPush('Teste não concluído. '+e.message)}
})}
let checando=false
async function conferirFila(){
 if(checando||busy||!senha||!$('novas')||document.hidden)return
 const atual=painel
 checando=true
 try{
 const dados=await api('painel')
 if(!senha||painel!==atual||!$('novas')||busy)return
 const novas=dados.fila.filter(x=>!atual.fila.some(y=>y.foto===x.foto)).length
 if(!novas)return
 if(!document.querySelector('main details[open],main article div:not([hidden]),main input[id^="codigo"]')){
 painel=dados;admin();aviso('Há novas fotos na fila.');return
 }
 $('novas').hidden=false
 $('novas').textContent='Novas fotos na fila ('+novas+'). Toque para atualizar.'
 }catch{if($('novas')){$('novas').hidden=false;$('novas').textContent='Não foi possível conferir a fila. Toque para tentar novamente.'}}
 finally{checando=false}
}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{
 if(e.data?.tipo==='teste'){ultimoTeste=Date.now();statusPush('O Chrome recebeu o teste do servidor neste aparelho. Confira a barra de notificações.')}
 if(e.data?.tipo==='fila')conferirFila()
})
document.addEventListener('visibilitychange',conferirFila)
async function render(){
 clearInterval(timer)
 if(!local&&!API){v={pre:true};return location.hash==='#painel'?screen('<h2>Painel em preparação</h2>O acesso será liberado após a conexão com o servidor.'):home()}
 try{
 if(location.hash==='#painel'){
 if(!local&&!senha)return screen(`<h2>Acesso do organizador</h2><form onsubmit="event.preventDefault();senha=$('pass').value.trim();render()"><label>Senha<input id="pass" type="password" required></label><button>Entrar</button></form>`)
 painel=await api('painel');admin()
 }else{senha='';painel=null;v=await api('ver');jogo()}
 }catch(e){senha='';screen(`<h2>Não foi possível entrar</h2>${esc(e.message)}<button onclick="render()">Tentar novamente</button>`)}
}
$('demo').hidden=!local
window.onhashchange=render
render()

{
const $=i=>document.getElementById(i),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=JSON.parse($('dd').textContent),O=structuredClone(P),NR={instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube'};
const ES={aprovar:['Esperando você','var(--az)'],aprovado:['Aprovado, falta enviar','var(--ap)'],erro:['Deu erro no envio','var(--fa)'],ideia:['Falta fazer o vídeo','var(--mute)'],semv:['Falta subir o vídeo','var(--mute)'],falta:['Falta programar','var(--fa)'],ok:['Programado','var(--az)'],feito:['Já postado','var(--ok)']};
const MS='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' '),DS='domingo segunda terça quarta quinta sexta sábado'.split(' ');
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dt=s=>{const[a,m,d]=s.split('-');return new Date(a,m-1,d)};
const hoje=iso(new Date()),foi=p=>p.data&&new Date(p.data+'T'+p.hora)<new Date();
/* ef: situação de verdade da rede, juntando o que já estava programado nos apps com o que a ferramenta enviou */
const ef=(p,k)=>{const s=p.env?.[k]?.status;return s==='erro'?'erro':s?'ok':p.redes[k]},tds=p=>Object.keys(NR).map(k=>ef(p,k)),nv=p=>(!!p.novo||!!(p.ideia&&p.pode))&&!tds(p).some(s=>s==='ok'||s==='erro');
const trava=p=>Object.values(p.env||{}).some(e=>['aprovado','enviando'].includes(e.status)),prog=p=>Object.keys(NR).filter(k=>['falta','erro'].includes(ef(p,k))&&p.pode?.includes(k));
const est=p=>p.ideia&&!p.pode?p.etapa==='novo'?'semv':'ideia':tds(p).includes('erro')?'erro':nv(p)?'aprovar':tds(p).includes('falta')?'falta':foi(p)?'feito':'ok';
const ext=s=>{const d=dt(s);return DS[d.getDay()]+', '+d.getDate()+' de '+MS[d.getMonth()]};
const SR={'Ideia':'light-dark(#6b6b6b,#8a8a8a)','Desenho 2D':'light-dark(#2f5fc4,#3f6fdc)','Arqueologia':'light-dark(#a85a12,#b8691c)','Letras':'light-dark(#8a3fae,#9a50c0)','Vídeo longo':'light-dark(#1d7a50,#22855a)'},TX={'Ideia':'light-dark(#555,#c4c4c4)','Desenho 2D':'light-dark(#24509f,#a3bfff)','Arqueologia':'light-dark(#8a470b,#f2b36d)','Letras':'light-dark(#74309a,#dcaaf5)','Vídeo longo':'light-dark(#176241,#7fd9ae)'};
const cor=p=>`--s:${SR[p.serie]};--st:${TX[p.serie]}`,MC={falta:'!',erro:'✕',feito:'✓',aprovado:'•',aprovar:'?',ideia:'◦',semv:'◦'};
let aba='cal',db=null,arr='',de='';try{aba=localStorage.getItem('painel-aba')||aba}catch{}if(!['cal','qua','ana'].includes(aba))aba='cal';
let sel='',vis='txt',M=dt(hoje);M.setDate(1);try{vis=localStorage.getItem('painel-ver')||vis}catch{}
const mudV=p=>mudou(p)&&!Object.keys(p.env||{}).length;
const mudou=p=>{if(p.ideia)return false;const o=O.find(x=>x.id===p.id);return ['titulo','texto','data','hora','capa','lista'].some(k=>p[k]!==o[k])||JSON.stringify(p.redes)!==JSON.stringify(o.redes)||p.ok};
function aviso(t){const a=$('av');a.textContent=t;a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.hidden=true,4200)}
const CK=['titulo','texto','data','hora','lista','novo','ok','redes'],IK=['titulo','nota','texto','data','hora','serie','etapa','redes','por','ordem','lista','mini','larg','dur','ia'];
/* Cada mudança entra numa fila, fica guardada no navegador e só sai de lá quando o banco confirma. */
let F={},J={};const pq=(o,k)=>Object.fromEntries(k.map(x=>[x,o[x]??0]));
const pac=p=>p.ideia?pq(p,IK):mudou(p)?{v:pq(p,CK),c:p.capas?p.capas.indexOf(p.capa):-1}:null;
const okD=s=>/^\d{4}-\d\d-\d\d$/.test(s)?s:'',okH=s=>/^\d\d:\d\d$/.test(s)?s:'18:00',okR=x=>Object.fromEntries(Object.keys(NR).map(k=>[k,['ok','falta','nao'].includes(x?.[k])?x[k]:'nao']));
function poe(p,d){if(p.ideia){for(const k of IK)p[k]=d[k]??'';p.titulo=String(p.titulo);p.nota=String(p.nota||'');p.texto=String(p.texto||'');p.lista=String(p.lista||'');if(!SR[p.serie])p.serie='Ideia';if(!['novo','ideia','rede','post'].includes(p.etapa))p.etapa='ideia';p.mini=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p.mini)?p.mini:'';p.capa=p.mini;p.larg=p.larg?1:0;p.dur=/^\d+:\d\d$/.test(p.dur)?p.dur:'';p.ia=d.ia===0?0:1;p.ordem=+p.ordem||0}
 else{Object.assign(p,structuredClone(O.find(o=>o.id===p.id)));if(d){for(const k of CK)p[k]=d.v[k];if(p.capas?.[d.c])p.capa=p.capas[d.c]}else p.ok=0}
 p.data=okD(p.data);p.hora=okH(p.hora);p.redes=okR(p.redes);J[p.id]=JSON.stringify(pac(p))}
const nova=(id,d)=>{const p={id,ideia:1};poe(p,d);P.push(p);return p};
const sv=s=>$('sv').textContent=s;
function fila(){try{localStorage.setItem('painel-fila',JSON.stringify(F))}catch{}}
P.forEach(p=>{p.ok=0;J[p.id]='null'});O.forEach(o=>o.ok=0);
try{const a=JSON.parse(localStorage.getItem('painel-detalhe-1')||'{}');for(const i in a)F[i]={c:'mudancas',d:{v:{ok:0,novo:0,...a[i].v},c:a[i].c}};
 Object.assign(F,JSON.parse(localStorage.getItem('painel-fila')||'{}'));fila();localStorage.removeItem('painel-detalhe-1');
 for(const i in F){const p=P.find(x=>x.id===i);if(p)poe(p,F[i].d);else if(F[i].c==='ideias'&&F[i].d)nova(i,F[i].d)}}catch{}
let tm=0,ind=false;
async function envia(){if(!db||ind)return;ind=true;
 try{for(let i;(i=Object.keys(F)[0]);){const x=F[i],f=db.doc(x.c+'/'+i);sv('Salvando');if(x.d)await f.set(x.d);else await f.delete();if(F[i]===x)delete F[i];fila()}sv('Tudo salvo')}
 catch{sv('Salvo só neste navegador');clearTimeout(tm);tm=setTimeout(envia,15000)}ind=false}
function guarda(){let m=false;for(const p of P){const d=pac(p),s=JSON.stringify(d);if(s!==J[p.id]){J[p.id]=s;F[p.id]={c:p.ideia?'ideias':'mudancas',d};m=true}}if(m){fila();clearTimeout(tm);tm=setTimeout(envia,700);if(!db)sv('Salvo só neste navegador')}}
const redes=p=>Object.keys(NR).filter(k=>ef(p,k)==='falta');
const ajusta=p=>{if(!p.ideia)return;const n=redes(p).length;if(!n)p.etapa=p.pode||p.etapa==='novo'?'novo':'ideia';else if(p.etapa==='ideia'||p.etapa==='novo')p.etapa='rede'};
const qd=p=>p.data?DS[dt(p.data).getDay()].slice(0,3)+', '+p.data.slice(8)+'/'+p.data.slice(5,7)+' às '+p.hora:'';
const U={},barra=p=>{const u=U[p.id];return u?`<div data-up="${h(p.id)}"><small>${u.t} ${u.n}%</small><div class="pg"><i style="width:${u.n}%"></i></div></div>`:''};
function carta(p,c,fixo){const e=est(p);return `<div class="k" role="button" tabindex="0" data-p="${h(p.id)}" data-c0="${c}" draggable="${!fixo}" style="${cor(p)}" aria-current="${p.id===sel}"><div class="l">${p.capa?`<img src="${h(p.capa)}" alt="">`:''}<div><b>${h(p.titulo)}</b><small>${[p.serie==='Ideia'?'':p.serie,qd(p),p.ideia&&p.por==='claude'?'Veio do chat':'',c==='post'||(c==='novo'&&!p.pode&&!U[p.id])?ES[e][0]:''].filter(Boolean).map(h).join(' · ')}</small></div></div>${barra(p)}${fixo?'':`<div class="ch">${Object.entries({instagram:'Insta',tiktok:'TikTok',youtube:'YouTube'}).map(([k,n])=>`<button data-k="${k}" aria-pressed="${ef(p,k)!=='nao'}" ${ef(p,k)==='ok'?'disabled':''}>${n}</button>`).join('')}</div>`}</div>`}
function quadro(){const od=(a,b)=>(a.data||'9').localeCompare(b.data||'9')||(a.ordem||0)-(b.ordem||0),id=P.filter(p=>p.ideia),x=$('quadro').scrollLeft,ro=Object.fromEntries([...document.querySelectorAll('[data-co]')].map(e=>[e.dataset.co,e.querySelector('.li').scrollTop])),rs=$('n-ideia')?.value||'',fo=document.activeElement?.id==='n-ideia';
 const col=(k,n,l,ex='',mais='')=>`<div class="co" data-co="${k}"><h3>${n}<span>${l.length}</span></h3>${ex}<div class="li">${l.map(p=>carta(p,k,k==='post'&&(!p.ideia||(p.pode&&(trava(p)||est(p)==='ok'))))).join('')}${mais||(l.length?'':'<p class="dica">Arraste um cartão para cá.</p>')}</div></div>`;
 const pr=P.filter(p=>(!p.ideia||p.pode&&p.etapa!=='novo')&&est(p)==='ok'&&!trava(p)).sort(od),po=P.filter(p=>est(p)==='erro'||trava(p)||(p.ideia&&p.etapa==='post'&&est(p)!=='ok'&&est(p)!=='feito')).sort(od);
 $('quadro').innerHTML=col('novo','Novos vídeos',id.filter(p=>p.etapa==='novo').sort((a,b)=>b.ordem-a.ordem),'<div class="nv"><label class="az sb">Subir vídeo<input type="file" id="n-video" accept="video/mp4,video/quicktime,.mp4,.mov"></label></div>',id.some(p=>p.etapa==='novo')?'':'<p class="dica">O vídeo vai para o Drive do canal e aparece aqui.</p>')
 +col('ideia','Ideias',id.filter(p=>p.etapa==='ideia').sort((a,b)=>b.ordem-a.ordem),'<div class="nv"><textarea id="n-ideia" placeholder="Escreva uma ideia nova" aria-label="Ideia nova"></textarea><button class="az" id="n-ok">Criar ideia</button></div>')
 +Object.entries(NR).map(([k,n])=>col(k,n,P.filter(p=>ef(p,k)==='falta'&&(!p.ideia||p.etapa==='rede')).sort(od))).join('')
 +col('post','Postagem',[...po,...pr.slice(0,6)],'',pr.length>6?`<p class="dica">E mais ${pr.length-6} programados no calendário.</p>`:'');
 $('quadro').scrollLeft=x;document.querySelectorAll('[data-co]').forEach(e=>e.querySelector('.li').scrollTop=ro[e.dataset.co]||0);$('n-ideia').value=rs;if(fo)$('n-ideia').focus()}
function mostra(){$('vq').hidden=aba!=='qua';$('vc').hidden=aba!=='cal';$('va').hidden=aba!=='ana';document.querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===aba))}
function tela(){guarda();mostra();if(aba==='qua')quadro();if(aba==='ana'&&!AN)analisa('ver');
 $('mt').innerHTML=MS[M.getMonth()]+' <span>de '+M.getFullYear()+'</span>';
 document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vis));
 const c=new Date(M);c.setDate(1-M.getDay());const n=Math.ceil((M.getDay()+new Date(M.getFullYear(),M.getMonth()+1,0).getDate())/7)*7;let s='';
 for(let i=0;i<n;i++,c.setDate(c.getDate()+1)){const k=iso(c),l=P.filter(p=>p.data===k).sort((a,b)=>a.hora.localeCompare(b.hora)),w=c.getDay();
  s+=`<div class="d${k===hoje?' hj':''}${w%6?'':' fs'}${c.getMonth()===M.getMonth()?'':' fo'}" data-d="${k}"><b>${c.getDate()}</b><div class="${vis==='img'?'im':''}">`+l.map(p=>{const e=est(p),a=`data-p="${h(p.id)}" draggable="${e!=='feito'}" style="${cor(p)}" aria-current="${p.id===sel}" title="${h(p.titulo)} (${ES[e][0]})"`,q=`<i style="font-style:normal" aria-label="${ES[e][0]}">${MC[e]||''}</i>`;
   return vis==='img'&&p.capa?`<button class="v" ${a} aria-label="${h(p.titulo)}, ${p.hora}, ${ES[e][0]}"><img src="${h(p.capa)}" alt=""><span>${p.hora}${q}</span></button>`:`<button class="e${e==='feito'?' ft':''}${p.ideia&&!p.pode?' id':''}" ${a}><small>${p.hora}${q}</small><span>${h(p.titulo)}</span></button>`}).join('')+'</div></div>'}
 $('tela').innerHTML='<div class="dow">'+['dom.','seg.','ter.','qua.','qui.','sex.','sáb.'].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="cal">'+s+'</div>';
 $('leg').innerHTML=Object.keys(SR).filter(k=>k!=='Ideia').map(k=>`<span><i class="pt" style="background:${SR[k]}"></i>${k}</span>`).join('')+'<span><b>✓</b> já postado</span><span><b>!</b> falta programar em alguma rede</span>'+(P.some(p=>est(p)==='erro')?'<span><b>✕</b> deu erro no envio</span>':'')+(P.some(p=>nv(p)&&p.data)?'<span><b>?</b> esperando seu ok</span>':'')+(P.some(p=>p.ok)?'<span><b>•</b> aprovado, falta enviar</span>':'')+(P.some(p=>p.ideia&&!p.pode&&p.data)?'<span><b>◦</b> ainda sem o vídeo</span>':'');
 const sd=P.filter(nv);$('esp').hidden=!sd.length;$('esp').innerHTML='<h2>Prontos, esperando seu ok</h2><div>'+sd.map(p=>`<button data-p="${p.id}" draggable="true" style="${cor(p)}">${p.capa?`<img src="${h(p.capa)}" alt="">`:''}<span>${h(p.titulo)}</span></button>`).join('')+'</div>';
 const m=P.filter(mudV);$('mud').hidden=!m.length;$('mud').textContent='Ver mudanças ('+m.length+')';
}
function melhorar(p){if(p.ideia&&!p.pode)return [!p.nota.trim()&&'Contar melhor a ideia nas anotações.',p.serie==='Ideia'&&'Escolher a série.',!redes(p).length&&'Escolher as redes.',!p.texto.trim()&&'Escrever a legenda.',!p.data&&'Escolher o dia.',U[p.id]?'':p.etapa==='novo'?'Subir o vídeo.':'Fazer o vídeo e a capa.'].filter(Boolean);
 const r=[],t=p.titulo,x=p.texto,irm=P.filter(q=>q!==p&&q.data&&q.data===p.data);
 if([...t].length>60)r.push('O título tem '+[...t].length+' letras. No celular, o fim pode ficar cortado. Tente até 60.');
 if(p.ideia&&!redes(p).length&&nv(p))r.push('Escolha as redes.');if(p.pode&&!p.pode.includes('instagram')&&ef(p,'instagram')==='falta')r.push('Para o Instagram o vídeo precisa ter até 300 MB. Suba uma versão mais leve.');
 if(!x)r.push(p.novo||p.ideia?'Falta escrever a legenda.':'A legenda deste vídeo está na rede, mas ainda não foi trazida para o painel.');else{
  if(!/\d+[:.]\d+|Leia:|\d+ (a|e) \d+/.test(x))r.push('A legenda não diz qual texto da Bíblia ler.');
  if(!/\?/.test(x))r.push('A legenda não faz nenhuma pergunta. Uma pergunta ajuda a pessoa a comentar.');
  if((!p.ideia||p.ia)&&p.serie!=='Desenho 2D'&&!/\bIA\b|intelig[êe]ncia artificial/i.test(x))r.push('A legenda não avisa que o vídeo foi feito com IA. O rótulo da rede já avisa, isto é opcional.');
  const n=(x.match(/#[\p{L}\d]+/gu)||[]).length;if(n>6)r.push('São '+n+' hashtags. De 3 a 5 costuma bastar.')}
 if(!p.data)r.push('Escolha o dia da postagem.');
 irm.forEach(q=>{const a=Math.abs(+p.hora.slice(0,2)-+q.hora.slice(0,2));if(a<4)r.push('Tem outro vídeo no mesmo dia com menos de 4 horas de diferença: "'+q.titulo+'".')});
 const f=Object.keys(NR).filter(k=>ef(p,k)==='falta');if(f.length&&!nv(p))r.push('Falta programar no '+f.map(k=>NR[k]).join(' e no ')+'.');
 return r}
function editor(){const p=P.find(x=>x.id===sel),e=$('ed');if(!p)return;const s=est(p),tr=s==='feito';
 const env=p.env||{},tv=trava(p),dis=tr||tv?'disabled':'',sit=k=>{const e=env[k];if(e)return {aprovado:k==='youtube'?[e.parte?'Subindo, '+e.parte+'%':'Na fila para subir','var(--az)']:['Programado','var(--az)'],enviando:[k==='youtube'?'Subindo, '+(e.parte||0)+'%':k==='tiktok'?'Programado':'Publicando','var(--az)'],enviado:[foi(p)?'Postado':'Programado',foi(p)?'var(--ok)':'var(--az)'],publicado:['Postado','var(--ok)'],erro:['Deu erro','var(--fa)']}[e.status]||['','inherit'];
  return {ok:foi(p)?['Postado','var(--ok)']:['Programado','var(--az)'],falta:p.ideia&&!p.pode?['Vai postar','var(--az)']:p.pode?.includes(k)?['Falta programar','var(--fa)']:[k==='tiktok'?'Peça no chat':p.pode&&k==='instagram'?'Passa de 300 MB':'Falta programar','var(--fa)'],nao:['Não vai','var(--mute)']}[p.redes[k]]};
 const det=Object.entries(env).map(([k,e])=>(e.erro?`<p class="er"><b>${NR[k]}:</b> ${h(e.erro)}</p>`:'')+(/^https:\/\//.test(e.link||'')?`<a class="lk" href="${h(e.link)}" target="_blank" rel="noopener">Ver no ${NR[k]}</a> `:'')+((e.status==='aprovado'&&!e.parte)?`<button class="lk" data-x="${k}">Cancelar no ${NR[k]}</button> `:'')+(k==='tiktok'&&['enviando','enviado'].includes(e.status)&&!foi(p)?'<p class="dica">Para mudar ou cancelar no TikTok, me peça no chat.</p>':'')).join('');
 e.innerHTML=`<button class="ic" id="fx" aria-label="Fechar">×</button><div class="cab${p.larg?' lg':''}">${p.capa?`<img src="${h(p.capa)}" alt="Capa">`:''}<div><small><i class="pt" style="background:${ES[s][1]}"></i> ${ES[s][0]} · ${h(p.serie)}${p.dur?' · '+p.dur:''}</small><h2>${h(p.titulo)}</h2><small>${p.data?ext(p.data)+' às '+p.hora:'Ainda sem dia'}</small>${p.video?`<br><button class="lk" id="ver">Assistir ao vídeo</button>`:''}</div></div>
 ${p.ideia&&!tr&&!tv?`${barra(p)}${U[p.id]?'':`<label class="sb ${p.pode?'cl b':'az'}">${p.pode?'Trocar o vídeo':p.etapa==='novo'?'Escolher o vídeo':'Adicionar vídeo'}<input type="file" id="e-video" accept="video/mp4,video/quicktime,.mp4,.mov"></label>${p.pode?'<label class="sb cl b">Escolher capa<input type="file" id="e-capa" accept="image/*"></label>':''}`}`:''}
 ${tr?'':`<div class="mel" id="mel"></div>`}
 <div class="rd">${Object.keys(NR).map(k=>`<label><input type="checkbox" data-r="${k}" ${ef(p,k)!=='nao'?'checked':''} ${tr||['ok','erro'].includes(ef(p,k))?'disabled':''}>${NR[k]}<span style="color:${sit(k)[1]}">${sit(k)[0]}</span></label>`).join('')}</div>${det}
 <div class="duo"><label class="c">Dia<input type="date" id="i-data" value="${p.data}" ${dis}></label><label class="c">Hora<input type="time" id="i-hora" value="${p.hora}" ${dis}></label></div>
 <label class="c">Título<em id="ct"></em><input id="i-titulo" value="${h(p.titulo)}" maxlength="100" ${tv?'disabled':''}></label>
 ${p.ideia?`<label class="c">Ideia e anotações<textarea id="i-nota" placeholder="O que o vídeo conta, textos da Bíblia, referências">${h(p.nota)}</textarea></label><label class="c">Série<select id="i-serie">${Object.keys(SR).map(s=>`<option value="${s}" ${s===p.serie?'selected':''}>${s==='Ideia'?'Ainda sem série':s}</option>`).join('')}</select></label>${p.pode?`<div class="rd"><label><input type="checkbox" id="i-ia" ${p.ia?'checked':''} ${dis}>Foi feito com IA</label></div>`:''}`:''}
 ${p.capas?`<div class="c">Capa<div class="cps">${p.capas.map((c,i)=>`<button data-c="${i}" ${dis} aria-pressed="${c===p.capa}" aria-label="Capa ${i+1}"><img src="${h(c)}" alt=""></button>`).join('')}</div></div>`:''}
 <label class="c">Legenda<em id="cx"></em><textarea id="i-texto" placeholder="Escreva a legenda do post" ${tv?'disabled':''}>${h(p.texto)}</textarea></label>
 <label class="c">Playlist no YouTube<input id="i-lista" value="${h(p.lista)}"></label>
 <p class="aj" style="margin:16px 0">${p.ideia&&!p.pode?'As anotações ficam salvas aqui e eu também leio no chat.':tv?'Já está programado. Para mudar título, legenda, dia ou capa, cancele a programação primeiro.':prog(p).length?(p.ideia&&!p.ia?'':'O rótulo de IA vai ligado. ')+'Nada é enviado antes de você apertar Programar.':tr?'Este vídeo já saiu. Data e redes não mudam mais.':'Este vídeo já está programado nas redes. O que você mudar aqui entra na lista de mudanças para eu aplicar.'}</p>
 <div class="pe">${p.ideia?`${tv||U[p.id]?'':'<button class="b" id="apg">Apagar</button>'}${p.pode?prog(p).length?'<button class="b y" id="apr">Programar</button>':'<button class="b" id="cop">Copiar legenda</button>':p.etapa==='post'||p.etapa==='novo'?'':'<button class="b y" id="mpo">Mandar para Postagem</button>'}</div>`:`<button class="b" id="vol" ${mudou(p)?'':'disabled'}>Desfazer</button>${prog(p).length?`<button class="b y" id="apr">Programar</button>`:`<button class="b" id="cop">Copiar legenda</button>`}</div>`}`;
 dica(p)}
function dica(p){const m=$('mel');if(m){const r=melhorar(p);m.innerHTML='<h3>'+(r.length?p.ideia&&!p.pode?'O que falta':'O que dá para melhorar':'Nada a melhorar por aqui')+'</h3>'+(r.length?'<ul>'+r.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul>':'<p class="dica">Título, legenda e horário estão bons.</p>')}
 if($('ct'))$('ct').textContent=[...p.titulo].length+' de 100';$('cx').textContent=[...p.texto].length+' letras';if($('vol'))$('vol').disabled=!mudou(p)}
let pp=null,TK={};
function aprova(p){if(U[p.id])return aviso('Espere o vídeo terminar de subir.');const q=prog(p);if(!q.length)return aviso(redes(p).includes('tiktok')&&!p.pode?'O arquivo deste vídeo não está no Drive. Me peça no chat.':'Escolha pelo menos uma rede.');if(!p.data){aviso('Escolha o dia antes de programar.');$('i-data')?.focus();return}if(foi(p))return aviso('Esse dia e horário já passaram.');if(!p.texto.trim()){aviso('Falta escrever a legenda.');$('i-texto')?.focus();return}
 if(!db?.programar)return aviso('Programar só funciona em detalhe.edemaquila.com.br.');
 pp={id:p.id,redes:q,titulo:p.titulo,texto:p.texto,quando:p.data+'T'+p.hora,ia:p.ideia?!!p.ia:true,capa:p.capas?Math.max(0,p.capas.indexOf(p.capa)):0};
 $('pr-t').textContent=p.titulo;$('pr-r').innerHTML='<li>Sai no <b>'+q.map(k=>NR[k]).join('</b> e no <b>')+'</b></li><li><b>'+ext(p.data)+' às '+p.hora+'</b></li>'+(pp.ia?'<li>Com o aviso de que foi feito com IA</li>':'<li>Sem o aviso de IA</li>')+(q.includes('youtube')?'<li>No YouTube o vídeo começa a subir agora. Depois disso, mudar ou cancelar é só no YouTube Studio.</li>':'')+(q.includes('tiktok')?'<li>No TikTok a capa é um quadro do vídeo. Em '+MS[+p.data.slice(5,7)-1]+', este é o '+((TK[p.data.slice(0,7)]||0)+1)+'º de 20.</li>':'');
 $('pr-e').textContent='';$('pr-s').disabled=false;$('pr-s').textContent='Programar';$('dp').showModal()}
async function manda(){$('pr-s').disabled=true;$('pr-s').textContent='Programando';try{await db.programar(pp);$('dp').close();aviso('Programado.')}catch(e){$('pr-e').textContent=e.message;$('pr-s').disabled=false;$('pr-s').textContent='Tentar de novo'}}
function paraPost(p){if(p.ideia&&p.etapa==='novo'&&!p.pode){abre(p.id);return aviso(U[p.id]?'Espere o vídeo terminar de subir.':'Primeiro suba o vídeo.')}if(!p.ideia||p.pode){abre(p.id);return aprova(p)}const v=!redes(p).length;if(v)for(const k in p.redes)p.redes[k]='falta';p.etapa='post';abre(p.id);if(!p.data){aviso(v?'Coloquei nas 3 redes. Agora escolha o dia.':'Agora escolha o dia.');$('i-data').focus()}else aviso('Foi para Postagem: '+ext(p.data)+'.')}
function solta(p,c,o){if(c===o)return;if(c==='post')return paraPost(p);if(trava(p))return aviso('Cancele a programação antes de mover.');
 if(c==='novo'){if(!p.ideia)return aviso('Esse vídeo já está pronto.');if(!p.pode&&!U[p.id]){abre(p.id);return aviso('Adicione o vídeo para ele vir para cá.')}for(const k in p.redes)p.redes[k]='nao';p.etapa='novo'}
 else  if(c==='ideia'){if(!p.ideia)return aviso('Esse vídeo já está pronto, não volta para Ideias.');for(const k in p.redes)p.redes[k]='nao';p.etapa='ideia'}
 else{if(ef(p,c)!=='nao'&&ef(p,c)!=='falta')return aviso('Já está programado no '+NR[c]+'.');if(NR[o]&&p.redes[o]==='falta')p.redes[o]='nao';p.redes[c]='falta';if(p.ideia)p.etapa='rede';else if(p.ok){p.ok=0;p.novo=O.find(x=>x.id===p.id).novo||0}}
 tela();if(sel===p.id)editor()}
function criar(){const v=$('n-ideia').value.trim();if(!v)return $('n-ideia').focus();const l=v.split('\n');$('n-ideia').value='';const p=nova(NID(),{titulo:l[0].slice(0,100),nota:(l[0].length>100?v:l.slice(1).join('\n')).trim(),hora:'18:00',serie:'Ideia',etapa:'ideia',por:'voce',ordem:Date.now()});J[p.id]='';tela();$('n-ideia').focus();aviso('Ideia criada.')}
/* Lê o vídeo no próprio navegador: duração, formato e uma imagem para o cartão. */
function espia(f){return new Promise(ok=>{const v=document.createElement('video'),u=URL.createObjectURL(f);let fim=0;const sai=x=>{if(fim)return;fim=1;clearTimeout(z);URL.revokeObjectURL(u);ok(x||{})},z=setTimeout(()=>sai(),8000);
 v.muted=true;v.playsInline=true;v.preload='auto';v.onerror=()=>sai();v.onloadedmetadata=()=>{v.currentTime=Math.min(1,v.duration/2||0)};
 v.onseeked=()=>{const s=Math.round(v.duration);let mini='';try{mini=mancha(v,v.videoWidth,v.videoHeight,384,.6)}catch{}sai({mini,larg:v.videoWidth>v.videoHeight?1:0,dur:Math.floor(s/60)+':'+p2(s%60)})};v.src=u})}
function mancha(o,w,a,max,q){const e=Math.min(1,max/Math.max(w,a)),c=document.createElement('canvas');c.width=Math.round(w*e);c.height=Math.round(a*e);c.getContext('2d').drawImage(o,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
const anda=(id,t,n)=>{U[id]={t,n};const m=U[id];document.querySelectorAll('[data-up="'+id+'"]').forEach(e=>{e.querySelector('small').textContent=m.t+' '+m.n+'%';e.querySelector('i').style.width=m.n+'%'})};
const NID=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
async function sobe(f,p){if(!f)return;if(!db?.subir)return aviso('Subir vídeo só funciona em detalhe.edemaquila.com.br.');
 if(!/\.(mp4|mov)$/i.test(f.name))return aviso('O vídeo precisa ser MP4 ou MOV.');
 const novo=!p;if(novo){p=nova(NID(),{titulo:f.name.replace(/\.\w+$/,'').replace(/[_]+/g,' ').slice(0,100),hora:'18:00',serie:'Ideia',etapa:'novo',por:'voce',ordem:Date.now(),ia:1});J[p.id]=''}
 anda(p.id,'Subindo',0);abre(p.id);
 try{const x=await espia(f);if(x.dur){p.dur=x.dur;p.larg=x.larg;if(x.mini)p.mini=p.capa=x.mini;tela();if(sel===p.id&&!$('ed').contains(document.activeElement))editor()}
  await db.subir(p.id,'video',f,/mov$/i.test(f.name)?'video/quicktime':'video/mp4',n=>anda(p.id,'Subindo',n));
  delete U[p.id];if(p.etapa==='ideia')p.etapa='novo';aviso(f.size>300*1048576?'Vídeo no Drive. Passa de 300 MB, então só vai para o YouTube.':'Vídeo no Drive do canal.')}
 catch(e){delete U[p.id];aviso(e.message)}tela();if(sel===p.id)editor()}
async function capa(f,p){if(!f)return;const i=new Image(),u=URL.createObjectURL(f);try{i.src=u;await i.decode()}catch{URL.revokeObjectURL(u);return aviso('Não consegui abrir essa imagem. Use JPG ou PNG.')}
 const g=mancha(i,i.naturalWidth,i.naturalHeight,1920,.9),mini=mancha(i,i.naturalWidth,i.naturalHeight,384,.6);URL.revokeObjectURL(u);const b=Uint8Array.from(atob(g.split(',')[1]),c=>c.charCodeAt(0));
 anda(p.id,'Subindo a capa',0);tela();editor();try{await db.subir(p.id,'capa',new File([b],p.titulo+' - capa.jpg',{type:'image/jpeg'}),'image/jpeg',n=>anda(p.id,'Subindo a capa',n));p.mini=p.capa=mini;aviso('Capa trocada.')}catch(e){aviso(e.message)}delete U[p.id];tela();if(sel===p.id)editor()}
document.addEventListener('change',e=>{const f=e.target.files?.[0],p=P.find(x=>x.id===sel);if(!f)return;if(e.target.id==='n-video')sobe(f);else if(e.target.id==='e-video')sobe(f,p);else if(e.target.id==='e-capa')capa(f,p);e.target.value=''});
addEventListener('beforeunload',e=>{if(Object.keys(U).length)e.preventDefault()});
const fecha=()=>{sel='';$('casa').classList.remove('ab');tela()};
const abre=id=>{sel=id;const p=P.find(x=>x.id===id);if(p.data&&!document.querySelector(`[data-d="${p.data}"]`))M=new Date(+p.data.slice(0,4),+p.data.slice(5,7)-1,1);tela();editor();$('casa').classList.add('ab');$('ed').scrollTop=0};
document.addEventListener('click',ev=>{const t=ev.target.closest('button,[data-p]');if(!t)return;
 if(t.dataset.a){aba=t.dataset.a;try{localStorage.setItem('painel-aba',aba)}catch{}if(aba==='ana'&&sel){sel='';$('casa').classList.remove('ab')}return tela()}
 if(t.id==='an-at')return analisa('atualizar');if(t.id==='an-l'){BU='';anTela();return $('an-b').focus()}if(t.dataset.or){OR=t.dataset.or;return anTela()}if(t.dataset.g)return anVideo(+t.dataset.g);if(t.id==='dn-f')return $('dn').close();
 if(t.dataset.k){const q=P.find(x=>x.id===t.closest('[data-p]').dataset.p),k=t.dataset.k;q.redes[k]=q.redes[k]==='nao'?'falta':'nao';if(!q.ideia&&!Object.values(q.redes).some(v=>v!=='nao')){q.redes[k]='falta';return aviso('O vídeo precisa ficar em pelo menos uma rede.')}ajusta(q);tela();if(sel===q.id)editor();return}
const p=P.find(x=>x.id===sel);
 if(t.dataset.p)abre(t.dataset.p);else if(t.dataset.v){vis=t.dataset.v;try{localStorage.setItem('painel-ver',vis)}catch{}tela()}
 else if(t.id==='hoj'){M=dt(hoje);M.setDate(1);tela()}
 else if(t.dataset.c){p.capa=p.capas[t.dataset.c];tela();editor()}
 else if(t.dataset.u){const i=P.findIndex(x=>x.id===t.dataset.u&&!x.ideia);poe(P[i],null);J[P[i].id]='';tela();editor();lista();if(!P.some(mudV))$('dm').close()}
 else if(t.id==='fx')fecha();
 else if(t.id==='ver'){const w=open('','_blank');if(w)w.opener=null;db.assistir(p.video).then(u=>{if(w)w.location.replace(u);else location.href=u}).catch(x=>{w?.close();aviso(x instanceof TypeError?'Sem conexão. Tente de novo.':x.message)})}
 else if(t.id==='ant'||t.id==='prx'){M.setMonth(M.getMonth()+(t.id==='prx'?1:-1));tela()}
 else if(t.id==='vol'){const i=P.indexOf(p);poe(P[i],null);J[P[i].id]='';tela();editor();aviso('Voltou como estava.')}
 else if(t.id==='apr')aprova(p);
 else if(t.id==='mpo')paraPost(p);
 else if(t.id==='pr-n')$('dp').close();else if(t.id==='pr-s')manda();
 else if(t.dataset.x){if(!t.dataset.s){t.dataset.s=1;t.textContent='Cancelar mesmo?';return}t.disabled=true;db.cancelar({id:p.id,rede:t.dataset.x}).then(()=>aviso('Programação cancelada.')).catch(e=>{aviso(e.message);editor()})}
 else if(t.id==='n-ok')criar();
 else if(t.id==='apg'){if(t.dataset.s){P.splice(P.indexOf(p),1);delete J[p.id];F[p.id]={c:'ideias',d:null};fila();envia();fecha();aviso(p.pode?'Apagado do painel. O arquivo continua no Drive.':'Ideia apagada.')}else{t.dataset.s=1;t.textContent='Apagar mesmo?'}}
 else if(t.id==='cop')(navigator.clipboard?.writeText(p.texto)??Promise.reject()).then(()=>aviso('Legenda copiada.')).catch(()=>{$('i-texto').select();aviso('Legenda selecionada. Aperte Cmd+C para copiar.')});
 else if(t.id==='mud'){lista();$('dm').showModal()}else if(t.id==='mf')$('dm').close();else if(t.id==='mc'){const s=P.filter(mudV).map(p=>{const o=O.find(x=>x.id===p.id),l=['VÍDEO: '+o.titulo];if(p.ok)l.push('APROVADO');for(const[k,n]of[['data','Dia'],['hora','Hora'],['titulo','Título'],['lista','Playlist'],['texto','Legenda']])if(p[k]!==o[k])l.push(n+': '+p[k]);if(p.capa!==o.capa)l.push('Capa: opção '+(p.capas.indexOf(p.capa)+1));if(p.ok||JSON.stringify(p.redes)!==JSON.stringify(o.redes))l.push('Redes: '+Object.keys(NR).filter(k=>p.redes[k]!=='nao').map(k=>NR[k]).join(', '));return l.join('\n')}).join('\n\n');(navigator.clipboard?.writeText(s)??Promise.reject()).then(()=>{$('mc').textContent='Copiado'}).catch(()=>{const a=document.createElement('textarea');a.value=s;a.readOnly=true;a.style.cssText='width:100%;height:160px;margin-top:10px;background:var(--bg)';$('ml').after(a);a.select();$('mc').textContent='Aperte Cmd+C'})}});
function lista(){const N={titulo:'título',texto:'legenda',data:'dia',hora:'hora',capa:'capa',lista:'playlist'};
 $('ml').innerHTML=P.filter(mudV).map(p=>{const o=O.find(x=>x.id===p.id),q=Object.keys(N).filter(k=>p[k]!==o[k]).map(k=>N[k]);if(p.ok)q.unshift('aprovado');else if(JSON.stringify(p.redes)!==JSON.stringify(o.redes))q.push('redes');return `<li><b>${h(p.titulo)}</b><br>${q.join(', ')}${p.data?' · '+ext(p.data)+' às '+p.hora:''}<br><button data-u="${p.id}">Desfazer</button></li>`}).join('')}
$('ed').addEventListener('input',ev=>{const p=P.find(x=>x.id===sel),t=ev.target;if(t.type==='file')return;if(t.id==='i-ia'){p.ia=t.checked?1:0;tela();return editor()}
 if(t.dataset.r){p.redes[t.dataset.r]=t.checked?'falta':'nao';ajusta(p);tela();return editor()}
 const k=t.id.slice(2);if(!(k in p))return;if((k==='hora')&&!t.value)return;p[k]=t.value;dica(p);tela()});
$('ed').addEventListener('change',ev=>{if(['i-data','i-hora'].includes(ev.target.id)){const p=P.find(x=>x.id===sel);if(p.data)abre(p.id);else editor()}});

/* ---------- Análises: junta o mesmo vídeo das três redes e compara o que cada uma mostra ---------- */
let AN=null,GR=[],OR='novo',CT={},BU='',RV=['youtube','instagram','tiktok'];const RD=['youtube','instagram','tiktok'];
const nf=(n,c=0)=>n.toLocaleString('pt-BR',{maximumFractionDigits:c}),pc=n=>nf(n,n<10?1:0)+'%',te=s=>s<60?nf(s,s<10?1:0)+' s':s<3600?Math.floor(s/60)+' min'+(Math.round(s%60)?' '+Math.round(s%60)+' s':''):nf(s/3600,1)+' h',nu=x=>x==null||x===''||isNaN(x)?null:+x;
const pal=s=>new Set(String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/#\S+/g,'').match(/[a-z]{4,}/g)?.slice(0,45)||[]),igual=(a,b)=>{let n=0;for(const x of a)if(b.has(x))n++;return n/Math.max(4,Math.min(a.size,b.size))};
function med(v,dur){const d=v.dados,y=v.rede==='youtube',i=v.rede==='instagram',w=nu(d.views),va=y?nu(d.viewsAnalise):w;
 let tot=y?nu(d.estimatedMinutesWatched):i?nu(d.ig_reels_video_view_total_time):nu(d.tempoTotal);if(tot!=null)tot=y?tot*60:i?tot/1000:tot;
 let tm=y?nu(d.averageViewDuration):i?nu(d.ig_reels_avg_watch_time):tot!=null&&w?tot/w:nu(d.tempoMedio);if(i&&tm!=null)tm/=1000;if(!w&&!(i&&tm))tm=null;
 const sk=nu(d.reels_skip_rate),real=y?(va?100*nu(d.engagedViews)/va:null):i?(sk==null||!w?null:100-sk):w?nu(d.completo):null;
 return {views:w,va,real:real==null||isNaN(real)?null:Math.max(0,Math.min(100,real)),tm,pct:y&&va?nu(d.averageViewPercentage):tm!=null&&dur?100*tm/dur:null,tot,likes:nu(d.likes),com:nu(d.comments),shares:nu(d.shares),saved:nu(d.saved),reach:nu(d.reach),rep:nu(d.reposts),seg:y?nu(d.subscribersGained):nu(d.seguidores)}}
function junta(vs){const gs=[];for(const v of [...vs].sort((a,b)=>RD.indexOf(a.rede)-RD.indexOf(b.rede))){v.w=pal((v.titulo||'')+' '+v.texto);v.q=+new Date(v.publicado_em);let m=null,mx=.5;for(const g of gs){if(g.r[v.rede]||Math.abs(g.q-v.q)>4*864e5)continue;const s=Math.max(...Object.values(g.r).map(x=>igual(x.w,v.w)));if(s>mx){mx=s;m=g}}if(!m)gs.push(m={r:{},q:v.q});m.r[v.rede]=v;m.q=Math.min(m.q,v.q)}
 for(const g of gs){let mx=.5;for(const p of P){if(!p.data||Math.abs(+new Date(p.data+'T'+p.hora)-g.q)>4*864e5)continue;const w=pal(p.titulo+' '+p.texto),s=Math.max(...Object.values(g.r).map(x=>igual(x.w,w)));if(s>mx){mx=s;g.p=p}}
  const a=g.r.youtube||g.r.instagram||g.r.tiktok;g.t=g.p?.titulo||a.titulo||a.texto.split(/\n|(?<=[.!?])\s/)[0];g.dur=RD.map(k=>nu(g.r[k]?.dados.duracao)).find(x=>x);g.m={};for(const k of RD)if(g.r[k])g.m[k]=med(g.r[k],g.dur)}
 return gs.sort((a,b)=>b.q-a.q)}
function soma(k,gs=GR){const l=gs.map(g=>g.m[k]).filter(Boolean),s=c=>{const x=l.map(m=>m[c]).filter(v=>v!=null);return x.length?x.reduce((a,b)=>a+b,0):null},p=c=>{let a=0,b=0;for(const m of l){const w=m.va??m.views;if(m[c]!=null&&w){a+=m[c]*w;b+=w}}return b?a/b:null};
 return {n:l.length,views:s('views'),va:s('va'),real:p('real'),tm:p('tm'),pct:p('pct'),tot:s('tot'),likes:s('likes'),com:s('com'),shares:s('shares'),saved:s('saved'),reach:s('reach'),rep:s('rep'),seg:s('seg')}}
const RE={youtube:'passaram do começo',instagram:'passaram dos 3 primeiros segundos',tiktok:'viram até o fim'},mil=m=>m.views?100*(m.likes||0)/m.views:null;
const LI=[['Visualizações',m=>m.views,nf,1],['Assistiram de verdade',m=>m.real,pc,0,k=>RE[k]],['Tempo médio assistido',m=>m.tm,te,1],['Quanto do vídeo assistem',m=>m.pct,pc,1],['Tempo total assistido',m=>m.tot,te,1],['Curtidas',m=>m.likes,nf,1],['Curtidas a cada 100 visualizações',mil,n=>nf(n,1),1],['Comentários',m=>m.com,nf,1],['Compartilhamentos',m=>m.shares,nf,1],['Salvamentos',m=>m.saved,nf,1],['Contas alcançadas',m=>m.reach,nf,0],['Seguidores que o vídeo trouxe',m=>m.seg,nf,1]];
const NAO={Salvamentos:['youtube'],'Contas alcançadas':['youtube','tiktok'],'Seguidores que o vídeo trouxe':['instagram']};
/* sem número: ou a rede não entrega, ou falta liberar, ou ninguém viu ainda */
const vago=(n,k,m)=>NAO[n]?.includes(k)?'A rede não mostra':CT[k]?.erro?'Falta liberar':m&&m.views===0?'Sem visualizações':'Ainda sem número';
function compara(col,L=LI,R=RD){return `<table class="cp" style="--n:${R.length}"><thead><tr><th></th>${R.map(k=>`<th scope="col">${NR[k]}</th>`).join('')}</tr></thead><tbody>${L.map(([n,f,fm,mx,sb])=>{const v=R.map(k=>col[k]?f(col[k]):null),b=mx&&v.filter(x=>x!=null).length>1?Math.max(...v.filter(x=>x!=null)):0;return `<tr><th scope="row">${n}</th>${v.map((x,i)=>x==null?`<td class="no">${col[R[i]]?vago(n,R[i],col[R[i]]):'Não saiu aqui'}</td>`:`<td${b>0&&x===b?' class="mx"':''}><b>${fm(x)}</b>${sb?`<small>${sb(R[i])}</small>`:''}</td>`).join('')}</tr>`}).join('')}</tbody></table>`}
const capaG=g=>g.p?.capa?`<img src="${h(g.p.capa)}" alt="">`:'';
const LT=(()=>{const L=[...LI];L.unshift(['Vídeos no ar',m=>m.n,nf,0],['Seguidores',m=>nu(m.base),nf,1]);L.splice(3,0,['Média por vídeo',m=>m.views!=null&&m.n?m.views/m.n:null,nf,1]);return L})();
/* A busca entende vídeo, série, assunto da legenda, rede e tipo de número. Ex.: "belém", "desenho", "instagram curtidas". */
const lim=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function acha(){const ps=lim(BU).split(/\s+/).filter(Boolean),R=[],x=[];for(const w of ps){const k=RD.filter(k=>w.length>2&&(k.startsWith(w)||(w==='insta'&&k==='instagram')||(w==='shorts'&&k==='youtube')));k.length?R.push(...k):x.push(w)}
 const f=x.filter(w=>!/^(no|na|do|da|de|o|a|e|em)$/.test(w)).map(w=>w.length>4?w.replace(/s$/,''):w),tem=s=>f.every(w=>lim(s).includes(w));
 const N=f.length?LT.filter(l=>tem(l[0])):[];
 return {redes:R.length?RD.filter(k=>R.includes(k)):RD,num:N,gs:f.length&&!N.length?GR.filter(g=>tem([g.t,g.p?.serie||'',...Object.values(g.r).map(v=>(v.titulo||'')+' '+v.texto)].join(' '))):GR,vid:f.length>0&&!N.length}}
function anTela(){const e=$('va');if(!$('an-c'))e.innerHTML=`<div class="fer"><h2 style="font-size:32px;line-height:1.15">Análises</h2><input type="search" id="an-b" placeholder="Buscar vídeo, série, rede ou número" aria-label="Buscar nas análises" autocomplete="off"><div class="nav"><button id="an-at">Atualizar</button></div></div><div id="an-c"></div>`;
 $('an-at').disabled=false;$('an-at').textContent='Atualizar';if($('an-b').value!==BU)$('an-b').value=BU;
 const A=acha(),R=RV=A.redes,gs=A.gs.filter(g=>R.some(k=>g.r[k])),q=BU.trim(),T=Object.fromEntries(RD.map(k=>[k,soma(k,gs)]));for(const k of RD)T[k].base=A.vid?null:CT[k]?.dados?.seguidores;
 const av=[];if(CT.youtube?.erro)av.push('<b>YouTube:</b> falta liberar as estatísticas. Por enquanto só dá para ver visualizações, curtidas e comentários.');if(CT.instagram?.erro)av.push('<b>Instagram:</b> falta liberar as estatísticas. Por enquanto só dá para ver curtidas e comentários.');
 const yn=GR.filter(g=>g.m.youtube).length,yp=GR.filter(g=>g.m.youtube?.va!=null).length;if(!CT.youtube?.erro&&yp<yn)av.push('<b>YouTube:</b> tempo e porcentagem saem com uns 2 dias de atraso. Por enquanto valem para '+yp+' de '+yn+' vídeos. Visualizações e curtidas estão em dia.');
 if(CT.tiktok)av.push('<b>TikTok:</b> não atualiza sozinho. Estes números são de '+quando(CT.tiktok.coletado_em)+'. Para atualizar, me peça no chat.');
 const at=RD.slice(0,2).map(k=>CT[k]?.coletado_em).filter(Boolean).sort().pop();if(at)av.unshift('<b>YouTube e Instagram:</b> atualizados '+quando(at)+'. Atualizam sozinhos duas vezes por dia.');
 const pe=`<div class="avs">${av.map(x=>'<p>'+x+'</p>').join('')}</div>`,dz=q?`<p class="dica" role="status">${A.vid?gs.length+' vídeo'+(gs.length===1?'':'s')+' com "'+h(q)+'"':'Mostrando '+h(q)} <button class="lk" id="an-l">Limpar busca</button></p>`:'';
 if(!gs.length){$('an-c').innerHTML=`<p class="dica" role="status">Nada encontrado com "${h(q)}". Tente uma palavra do título, o nome da série, da rede ou um número, como curtidas. <button class="lk" id="an-l">Limpar busca</button></p>${pe}`;return}
 /* se a busca for por um número (ex.: curtidas), o ranking passa a ser por ele */
 const mt=A.num.find(l=>LI.some(x=>x[0]===l[0])),vl=(m,k)=>!m?null:mt?mt[1](m):m.views??m.likes;
 const top=R.map(k=>{const l=gs.filter(g=>vl(g.m[k],k)>0).sort((a,b)=>vl(b.m[k],k)-vl(a.m[k],k)).slice(0,5),mx=l[0]?vl(l[0].m[k],k):1,u=mt?mt[0].toLowerCase():l[0]?.m[k].views!=null?'visualizações':'curtidas';return `<div><h4>${NR[k]}</h4>${l.map(g=>`<button class="bt" data-g="${GR.indexOf(g)}"><span>${h(g.t)}<b>${(mt?mt[2]:nf)(vl(g.m[k],k))}</b></span><i style="width:${100*vl(g.m[k],k)/mx}%"></i></button>`).join('')||'<p class="dica">Ainda sem número aqui.</p>'}${l.length?`<p class="dica">Por ${u}</p>`:''}</div>`}).join('');
 const ord=[...gs].sort(OR==='novo'?(a,b)=>b.q-a.q:(a,b)=>R.reduce((s,k)=>s+(b.m[k]?.views||0)-(a.m[k]?.views||0),0));
 const lin=ord.map(g=>`<button class="gv" data-g="${GR.indexOf(g)}"><span class="q">${capaG(g)}<span>${h(g.t)}<small>${new Date(g.q).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}${g.p?' · '+h(g.p.serie):''}</small></span></span>${R.map(k=>{const m=g.m[k];return `<span class="n"><em>${NR[k]}</em>${!m?'<small>Não saiu aqui</small>':m.views!=null?`<b>${nf(m.views)}</b><small>${nf(m.likes||0)} curtida${m.likes===1?'':'s'}${m.pct!=null?', '+pc(m.pct)+' assistido':''}</small>`:`<b>${nf(m.likes||0)}</b><small>curtida${m.likes===1?'':'s'}</small>`}</span>`}).join('')}</button>`).join('');
 const ser=[...new Set(gs.map(g=>g.p?.serie).filter(Boolean))];
 const srs=ser.length>1&&!mt?`<h3>Por série</h3><p class="dica">Média de visualizações por vídeo. Onde a rede não mostra visualizações, vale a média de curtidas.</p><table class="cp" style="--n:${R.length}"><thead><tr><th></th>${R.map(k=>`<th scope="col">${NR[k]}</th>`).join('')}</tr></thead><tbody>${ser.map(s=>`<tr><th scope="row">${h(s)}</th>${R.map(k=>{const x=soma(k,gs.filter(g=>g.p?.serie===s)),v=x.views??x.likes;return x.n&&v!=null?`<td><b>${nf(v/x.n)}</b><small>${x.views==null?'curtidas, ':''}${x.n} vídeo${x.n>1?'s':''}</small></td>`:'<td class="no">Nenhum vídeo</td>'}).join('')}</tr>`).join('')}</tbody></table>`:'';
 const L=(A.num.length?A.num:LT).filter(l=>!(A.vid&&l[0]==='Seguidores'));
 $('an-c').innerHTML=`${dz}${compara(T,L,R)}${R.length>1?'<p class="dica" style="margin-top:12px">O maior número de cada linha fica em azul. Cada rede conta "assistir de verdade" do seu jeito: no TikTok é ver até o fim, que é mais difícil, então não compare essa linha direto. Para comparar as três, use "Quanto do vídeo assistem".</p>':''}
 <h3>O que deu certo em cada rede</h3><p class="dica">Os cinco melhores de cada uma. Clique para ver tudo do vídeo.</p><div class="tr">${top}</div>
 <h3>${R.length>1?'O mesmo vídeo em cada rede':'Vídeos'}</h3><div class="fer" style="margin:10px 0 6px"><div class="seg" role="group" aria-label="Ordem"><button data-or="novo" aria-pressed="${OR==='novo'}">Mais novos</button><button data-or="visto" aria-pressed="${OR==='visto'}">Mais vistos</button></div></div><div style="--n:${R.length}"><div class="gv cb"><span>Vídeo</span>${R.map(k=>`<span>${NR[k]}</span>`).join('')}</div>${lin}</div>
 ${srs}${q?'':cresce()+publico()}${pe}`}
const quando=s=>{const d=new Date(s),o=iso(d);return (o===hoje?'hoje':'em '+o.slice(8)+'/'+o.slice(5,7))+' às '+p2(d.getHours())+':'+p2(d.getMinutes())};
function cresce(){const B=RD.slice(0,2).map(k=>{const l=AN.dias.filter(d=>d.rede===k).map(d=>[d.dia,nu(d.views)??nu(d.curtidas)??0]),vz=AN.dias.some(d=>d.rede===k&&d.views!=null);if(l.length<3)return '';const g=l.slice(1).map((x,i)=>[x[0],Math.max(0,x[1]-l[i][1])]).slice(-30),mx=Math.max(1,...g.map(x=>x[1])),W=300,H=110,b=W/g.length,f=s=>s.slice(8)+'/'+s.slice(5,7);
  return `<div><h4>${NR[k]}</h4><svg class="gr" viewBox="0 0 ${W} ${H+34}" role="img" aria-label="${NR[k]}: ganho por dia, maior dia com ${nf(mx)}"><text x="0" y="12" font-size="13" fill="var(--mute)">maior dia: ${nf(mx)}</text><line x1="0" x2="${W}" y1="${H+16}" y2="${H+16}" stroke="var(--line)"/>${g.map((x,i)=>{const a=(H-8)*x[1]/mx;return `<rect x="${i*b+1}" y="${H+16-a}" width="${Math.max(1,Math.min(24,b-2))}" height="${a}" rx="2" fill="var(--az)"><title>${f(x[0])}: ${nf(x[1])}</title></rect>`}).join('')}<text x="0" y="${H+32}" font-size="13" fill="var(--mute)">${f(g[0][0])}</text><text x="${W}" y="${H+32}" font-size="13" text-anchor="end" fill="var(--mute)">${f(g.at(-1)[0])}</text></svg><p class="dica">${vz?'Visualizações':'Curtidas'} ganhas por dia</p></div>`}).join('');
 return B?`<h3>Crescimento</h3><div class="tr" style="margin-top:12px">${B}</div>`:'<h3>Crescimento</h3><p class="dica">Comecei a guardar os números hoje. O gráfico de ganho por dia aparece depois de três dias.</p>'}
const OG={SHORTS:'Feed do Shorts',YT_SEARCH:'Busca do YouTube',SUBSCRIBER:'Inscritos e página inicial',YT_CHANNEL:'Página do canal',RELATED_VIDEO:'Vídeos sugeridos',EXT_URL:'Sites e apps de fora',NO_LINK_OTHER:'Direto ou desconhecido',NO_LINK_EMBEDDED:'Vídeo em outro site',PLAYLIST:'Playlists',NOTIFICATION:'Notificações',YT_OTHER_PAGE:'Outras páginas do YouTube',HASHTAGS:'Hashtags',END_SCREEN:'Tela final',SOUND_PAGE:'Página do som'},AP={MOBILE:'Celular',DESKTOP:'Computador',TABLET:'Tablet',TV:'TV',GAME_CONSOLE:'Videogame',UNKNOWN_PLATFORM:'Desconhecido'};
function publico(){const d=CT.youtube?.dados||{},l=(t,x,f,tot)=>{x=x?.filter(r=>r[1]>0);if(!x?.length)return '';const s=tot||x.reduce((a,b)=>a+b[1],0)||1;return `<div><h4>${t}</h4><ul class="dl">${x.map(r=>`<li><span>${h(f(r[0]))}</span><b>${pc(100*r[1]/s)}</b></li>`).join('')}</ul></div>`};
 let ps=x=>x;try{const n=new Intl.DisplayNames('pt-BR',{type:'region'});ps=x=>{try{return n.of(x)}catch{return x}}}catch{}
 const pb=d.publico?.map(r=>[String(r[0]).replace('age','')+' anos, '+({female:'mulheres',male:'homens'}[r[1]]||'outros'),+r[2]]).sort((a,b)=>b[1]-a[1]).slice(0,8);
 const x=l('De onde vieram',d.origem,k=>OG[k]||k)+l('Aparelho',d.aparelho,k=>AP[k]||k)+l('País',d.pais,ps)+l('Idade e gênero',pb,k=>k,100);return x?`<h3>Quem assiste no YouTube</h3><div class="tr" style="margin-top:12px">${x}</div>`:''}
function anVideo(i){const g=GR[i];if(!g)return;$('dn-c').innerHTML=`<h2>${h(g.t)}</h2><p class="dica" style="margin-bottom:8px">${[g.p?.serie,g.dur?te(g.dur)+' de vídeo':'',new Date(g.q).toLocaleDateString('pt-BR')].filter(Boolean).map(h).join(' · ')}</p>${compara(g.m)}<p>${RD.filter(k=>/^https:\/\//.test(g.r[k]?.link||'')).map(k=>`<a class="lk" href="${h(g.r[k].link)}" target="_blank" rel="noopener">Ver no ${NR[k]}</a>`).join(' ')}</p>`;$('dn').showModal();$('dn').scrollTop=0}
document.addEventListener('input',e=>{if(e.target.id==='an-b'){BU=e.target.value;if(AN)anTela()}});
let lendo=false;
async function analisa(acao){const e=$('va');if(lendo)return;if(!db){if(!AN)e.innerHTML='<p class="dica">Abrindo.</p>';return}if(!db.analises){e.innerHTML='<p class="dica">As análises só abrem em detalhe.edemaquila.com.br.</p>';return}
 lendo=true;if(!AN)e.innerHTML='<p class="dica">Buscando os números das redes.</p>';const b=$('an-at');if(b){b.disabled=true;b.textContent='Buscando'}
 try{const d=await db.analises(acao);AN=d;CT={};for(const c of [...d.contas].sort((a,b)=>a.dia.localeCompare(b.dia)))if(NR[c.rede]){const a=CT[c.rede];CT[c.rede]={...c,dados:{...a?.dados,...c.dados}}}GR=junta(d.videos.filter(v=>NR[v.rede]));anTela();if(acao==='atualizar')aviso('Números atualizados.')}
 catch(x){if(AN){anTela();aviso('Não consegui atualizar agora. Tente de novo.')}else e.innerHTML='<p class="dica">Não consegui buscar os números. <button class="lk" id="an-at">Tentar de novo</button></p>'}lendo=false}
const T=$('tela');
document.addEventListener('dragstart',e=>{const q=e.target.closest?.('[data-p]');arr=q?.dataset.p||'';de=q?.dataset.c0||'';e.dataTransfer?.setData('text/plain',arr)});
T.addEventListener('dragover',e=>{const d=e.target.closest('[data-d]');T.querySelectorAll('.so').forEach(x=>x!==d&&x.classList.remove('so'));if(d&&arr&&d.dataset.d>=hoje){e.preventDefault();d.classList.add('so')}});
T.addEventListener('drop',e=>{e.preventDefault();const d=e.target.closest('[data-d]'),p=P.find(x=>x.id===arr);arr='';if(!d||!p)return;if(trava(p))return aviso('Cancele a programação antes de mudar o dia.');p.data=d.dataset.d;abre(p.id);aviso(p.novo?'Dia marcado: '+ext(p.data)+'. Agora é só programar.':'Mudou para '+ext(p.data)+' às '+p.hora+'.')});
const Q=$('quadro');
Q.addEventListener('dragover',e=>{const d=e.target.closest('[data-co]');Q.querySelectorAll('.so').forEach(x=>x!==d&&x.classList.remove('so'));if(d&&arr){e.preventDefault();d.classList.add('so')}});
Q.addEventListener('drop',e=>{e.preventDefault();const d=e.target.closest('[data-co]'),p=P.find(x=>x.id===arr);arr='';if(d&&p){d.classList.remove('so');solta(p,d.dataset.co,de)}});
document.addEventListener('dragend',()=>{arr='';document.querySelectorAll('.so').forEach(x=>x.classList.remove('so'))});
document.addEventListener('keydown',e=>{if(e.target.id==='n-ideia'&&e.key==='Enter'&&(e.metaKey||e.ctrlKey))criar();if(e.key==='Enter'&&e.target.matches?.('.k'))abre(e.target.dataset.p);if(e.key==='Escape'&&!$('dm').open&&!$('dn').open)fecha()});
tela();
function chegou(){if(arr)return;tela();if(sel){if(!P.some(p=>p.id===sel))fecha();else if(!$('ed').contains(document.activeElement))editor()}}
(async()=>{try{db=await window.claude?.use?.('db')??null}catch{}
 if(!db){sv('Salvo só neste navegador');return}
 const erro=()=>sv('Sem conexão com o que está salvo');
 db.situacao?.(s=>{TK=s.tiktok_mes||{};for(const p of P){p.pode=s.prontos[p.id];if(p.pode&&s.tiktok_mes&&!p.pode.includes('tiktok'))p.pode=[...p.pode,'tiktok'];p.env=Object.fromEntries(s.envios.filter(e=>e.id===p.id&&NR[e.rede]).map(e=>[e.rede,e]));if(trava(p)&&!F[p.id]){const q=Object.values(p.env).find(e=>['aprovado','enviando'].includes(e.status)).quando;p.data=okD(q.slice(0,10));p.hora=okH(q.slice(11))}}chegou()});
 db.collection('ideias').onSnapshot(s=>{const v=new Set();for(const d of s.docs){if(!/^[\w-]+$/.test(d.id))continue;v.add(d.id);if(F[d.id])continue;const p=P.find(x=>x.id===d.id);if(p)poe(p,d.data());else nova(d.id,d.data())}
  if(!s.metadata?.fromCache)for(let i=P.length;i--;)if(P[i].ideia&&!v.has(P[i].id)&&!F[P[i].id])P.splice(i,1);sv('Tudo salvo');chegou()},erro);
 db.collection('mudancas').onSnapshot(s=>{const m=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));for(const p of P)if(!p.ideia&&!F[p.id]&&(m[p.id]?.v||J[p.id]!=='null'))poe(p,m[p.id]?.v?m[p.id]:null);chegou()},erro);
 envia();if(aba==='ana'&&!AN)analisa('ver')})();
}
const ST={publicado:['Publicado','var(--ok)'],programado:['Programado','var(--pr)'],falta:['Falta programar','var(--fa)']};
const NOME={publicado:['publicado','publicados'],programado:['programado','programados'],falta:['falta programar','faltam programar']};
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let V=[],mes='',cur=-1;
const quando=v=>new Date(`${v.data}T${v.hora}:00-03:00`);
const st=v=>!v.programado?'falta':quando(v)<=new Date()?'publicado':'programado';
const hora=v=>v.hora.replace(/^0/,'').replace(':00','h').replace(':','h');
const dia=v=>new Date(v.data+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function topo(){const k={publicado:0,programado:0,falta:0};V.forEach(v=>k[st(v)]++);const ks=Object.keys(k).filter(s=>k[s]);
 $('#bar').innerHTML=ks.map(s=>`<i style="width:${k[s]/V.length*100}%;background:${ST[s][1]}"></i>`).join('');
 $('#leg').innerHTML=ks.map(s=>`<span><b style="background:${ST[s][1]}"></b>${k[s]} ${NOME[s][k[s]>1?1:0]}</span>`).join('');}
function render(){topo();const ms=[...new Set(V.map(v=>v.data.slice(0,7)))];
 $('#tabs').innerHTML=ms.map(m=>`<button data-m="${m}" class="${m===mes?'on':''}" aria-pressed="${m===mes}">${MES[m.slice(5)-1]} · ${V.filter(v=>v.data.startsWith(m)).length} vídeos</button>`).join('');
 const [y,m]=mes.split('-').map(Number),ini=new Date(y,m-1,1).getDay(),n=new Date(y,m,0).getDate(),h=new Date(),hj=`${h.getFullYear()}-${String(h.getMonth()+1).padStart(2,'0')}-${String(h.getDate()).padStart(2,'0')}`;let o='<div class="d x"></div>'.repeat(ini);
 for(let d=1;d<=n;d++){const k=`${mes}-${String(d).padStart(2,'0')}`;
  o+=`<div class="d${k===hj?' hj':''}"><span class="n">${d}</span>${V.map((v,i)=>v.data!==k?'':`<button class="rl" data-i="${i}" aria-label="${esc(v.titulo)}, dia ${d}, ${hora(v)}"><span class="im"><img src="${v.capa}" alt="" loading="lazy"><span class="st" style="background:${ST[st(v)][1]}">${ST[st(v)][0]}</span></span><span class="t">${esc(v.titulo)}</span><span class="h">${hora(v)}</span></button>`).join('')}</div>`;}
 $('#cal').innerHTML=o;}
function abre(i){cur=i;const v=V[i],s=st(v);$('#ph').innerHTML=`<video src="${v.arquivo}" poster="${v.capa}" controls playsinline preload="metadata"></video>`;
 $('#vt').textContent=v.titulo;const d=dia(v);$('#vd').textContent=d[0].toUpperCase()+d.slice(1)+', às '+hora(v);$('#vs').textContent=ST[s][0];$('#vs').style.background=ST[s][1];$('#lg').textContent=v.legenda;$('#dl').href=v.arquivo;$('#pv').disabled=i===0;$('#nx').disabled=i===V.length-1;$('#cp').textContent='Copiar legenda';
 if(v.data.slice(0,7)!==mes){mes=v.data.slice(0,7);render();} if(!$('#pane').open)$('#pane').showModal();$('#pane').scrollTop=0;}
document.addEventListener('click',e=>{const r=e.target.closest('[data-i]');if(r)abre(+r.dataset.i);const t=e.target.closest('[data-m]');if(t){mes=t.dataset.m;render();}if(e.target===$('#pane'))$('#pane').close();});
$('#close').onclick=()=>$('#pane').close();$('#pane').addEventListener('close',()=>{$('#ph').innerHTML='';const b=$(`[data-i="${cur}"]`);b&&b.focus();});
$('#pv').onclick=()=>abre(cur-1);$('#nx').onclick=()=>abre(cur+1);
$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(V[cur].legenda);$('#cp').textContent='Legenda copiada!';}catch(e){$('#cp').textContent='Selecione o texto e copie';}};
fetch('videos.json',{cache:'no-store'}).then(r=>r.json()).then(d=>{V=d.videos.sort((a,b)=>quando(a)-quando(b));const m=new Date().toISOString().slice(0,7);mes=V.some(v=>v.data.startsWith(m))?m:V[0].data.slice(0,7);render();}).catch(()=>{$('#cal').innerHTML='<p style="grid-column:1/-1">Não consegui carregar os vídeos. Atualize a página.</p>';});

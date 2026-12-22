'use strict';
{

const $=s=>document.querySelector(s);
const NM=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const COR={'Gasolina':1,'Comida na rua':2,'Alimentação':3,'Contas':4,'Presentes e festas':5,'Saúde':6,'Lazer':7,'Carro':8,'Mercado':7,'Farmácia':6,'Assinaturas':4,'Compras online':5,'Pix':2,'Sobrou':3,'Gestão de tráfego':3,'Tráfego':3,'Uber':1,'Pessoal':2,'Outros ganhos':4};
const NCAT=['Gasolina','Mercado','Alimentação','Farmácia','Carro','Assinaturas','Compras online','Pix','Tráfego','Conferir'];
const PCAT=['Alimentação','Contas','Presentes e festas','Saúde','Lazer','Carro','Outros'];
const RG=[['Carro',/carro|vidro|multa|pneu|oficina|oleo|lavar/],['Contas',/conta |pagamento|cartao|fatura|nubank|aluguel|internet|luz|seguro|boleto|financiamento|emprestimo/],['Presentes e festas',/presente|natal|ano novo|festa|aniversario/],['Saúde',/medic|remedio|farmac|consulta|exame|dentista/],['Alimentação',/almoco|janta|cafe|lanche|hamb|burg|pizza|picole|sorvete|pudim|sushi|mercado|bebida|comida|padaria|refri/],['Lazer',/lazer|fim de semana|cinema|bar\b|passeio|viagem/]];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sa=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const num=s=>{if(typeof s==='number')return s;const t=String(s??''),n=Number(t.replace(/[^\d,]/g,'').replace(',','.'));return (/^\s*-/.test(t)?-1:1)*(n||0)};
const R=n=>(n<-.004?'-':'')+'R$ '+Math.abs(n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const pc=(a,b)=>b?(a/b*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'0%';
const sum=(a,f)=>a.reduce((x,y)=>x+f(y),0),cor=c=>`var(--c${COR[c]||0})`,p2=n=>String(n).padStart(2,'0');
const calmo=matchMedia('(prefers-reduced-motion:reduce)');let sb,demo=false,tab='completo',D=null,ocup=false,desf=null,busca='';
try{tab=localStorage.getItem('aba')||tab}catch(e){}
const ABAS=['completo','uber','trafego','pessoal','mensal'];if(!ABAS.includes(tab))tab='completo';
let comTraf=true;try{comTraf=localStorage.getItem('trafego')!=='0'}catch(e){}
// O banco só conhece os tipos gan e pes. O que é da gestão de tráfego vai com a marca "Tráfego: " na descrição e vira tra (recebimento) ou tga (gasto) aqui.
const MT='Tráfego: ',CT=/^Conta (prevista|paga|externa)( sem data)?(?: aviso (\d))?: /,XT='2000-01-01',nomeC=(k,sd,n,av)=>`Conta ${k}${sd?' sem data':''}${av==null||sd||k==='externa'?'':' aviso '+av}: ${n}`,
 // Conta do controle mensal: fica guardada como gasto com a marca "Conta prevista: ", mas não entra nos gastos. Conta externa não tem mês e usa a data fixa XT.
 conta1=x=>{const m=x.tipo==='pes'&&CT.exec(x.descricao||'');return m?{id:x.id,k:m[1],sd:!!m[2],av:m[3]?+m[3]:null,n:x.descricao.slice(m[0].length),v:+x.valor,dia:x.dia,d:+x.dia.slice(8)}:null},
 doBanco=x=>MT===String(x.descricao).slice(0,MT.length)&&(x.tipo==='gan'||x.tipo==='pes')?{...x,tipo:x.tipo==='gan'?'tra':'tga',descricao:x.descricao.slice(MT.length)}:x,pBanco=o=>o.tipo==='tra'||o.tipo==='tga'?{...o,tipo:o.tipo==='tra'?'gan':'pes',descricao:MT+o.descricao}:o;

const catDe=n=>(RG.find(r=>r[1].test(sa(n)+' '))||['Outros'])[0],PARA={'Mercado':'Alimentação','Farmácia':'Saúde','Assinaturas':'Contas','Compras online':'Outros','Pix':'Outros','Conferir':'Outros'};
const ok=r=>{if(r.error)throw r.error;return r.data};
const iso=(M,d)=>`${M.ano}-${p2(M.mes)}-${p2(d)}`;

async function carregar(){
 if(!sb||ocup)return;ocup=true;$('#atu').disabled=true;const M=meses[im];
 if(!D||D.M!==M){D=null;visto='';esqueleto()}
 try{
  const n=new Date(M.ano,M.mes,0).getDate();
  const F=new Date(M.ano,M.mes+5,0),[l0,c,a,fu,ex]=(await Promise.all([sb.from('lancamentos').select('*').gte('dia',iso(M,1)).lte('dia',iso(M,n)).order('criado_em'),sb.from('compras').select('*').gte('quando',new Date(M.ano,M.mes-1,1).toISOString()).lt('quando',new Date(M.ano,M.mes,1).toISOString()).order('quando'),sb.from('ajustes').select('*').single(),sb.from('lancamentos').select('*').gt('dia',iso(M,n)).lte('dia',iso({ano:F.getFullYear(),mes:F.getMonth()+1},F.getDate())).order('dia'),sb.from('lancamentos').select('*').eq('dia',XT).order('criado_em')])).map(ok),l=l0.filter(x=>!conta1(x)),ct=l0.map(conta1).filter(Boolean);
  if(M!==meses[im])return;
  const nova=JSON.stringify([uid,demo,iso(M,1),new Date().toDateString(),l0,c,a,fu,ex]),igual=D&&nova===sig;sig=nova;
  const L=l.map(doBanco).map(x=>({...x,valor:+x.valor,d:+x.dia.slice(8)})),N=c.map(x=>{const q=new Date(x.quando);return{l:x.id,loja:x.loja,v:+x.valor,c:x.categoria,s:x.situacao,d:q.getDate(),h:p2(q.getHours())+':'+p2(q.getMinutes())}});
  const nu=a.somar_nubank?N.filter(x=>x.s==='OK'):[],ds=Array.from({length:n},(_,i)=>i+1),nome=d=>`${p2(d)}/${p2(M.mes)} (${SEM[new Date(M.ano,M.mes-1,d).getDay()]}.)`;
  const de=(d,t)=>L.filter(x=>x.d===d&&x.tipo===t),S=(d,t)=>sum(de(d,t),x=>x.valor);
  D={M,ct,fu:fu.map(conta1).filter(Boolean),ex:ex.map(conta1).filter(Boolean),lim:a.limites||{},meta:+a.meta,aj:a,L,n:N,
   u:ds.map(d=>{const g=nu.filter(x=>x.d===d&&x.c==='Gasolina');return{d,n:nome(d),b:S(d,'fat'),g:S(d,'gas')+sum(g,x=>x.v),a:S(d,'rua'),c:S(d,'cor'),t:[...de(d,'gas').map(x=>(x.descricao||'Gasolina')+' '+R(x.valor)),...g.map(x=>x.loja+' '+R(x.v)+' (Nubank)'),...de(d,'rua').map(x=>(x.descricao||'Comida na rua')+' '+R(x.valor))].join('; ')}}),
   p:ds.map(d=>{const it=[...de(d,'pes').map(x=>({n:x.descricao||'Gasto',v:x.valor,c:catDe(x.descricao),id:x.id})),...nu.filter(x=>x.d===d&&x.c!=='Gasolina'&&x.c!=='Tráfego').map(x=>({n:x.loja,v:x.v,c:PARA[x.c]||x.c,nu:x.l}))];return{d,n:nome(d),it,v:sum(it,x=>x.v)}}),
   t:ds.map(d=>{const e=de(d,'tra').map(x=>({n:x.descricao||'Recebimento',v:x.valor,d,id:x.id})),s=[...de(d,'tga').map(x=>({n:x.descricao||'Gasto do tráfego',v:x.valor,d,id:x.id})),...nu.filter(x=>x.d===d&&x.c==='Tráfego').map(x=>({n:x.loja,v:x.v,d,nu:x.l}))];return{d,n:nome(d),e,s,r:sum(e,x=>x.v),g:sum(s,x=>x.v)}}),
   g:ds.map(d=>({d,v:S(d,'gan')}))};
  $('#aviso').hidden=true;const h=new Date();$('#up').textContent=`Atualizado às ${p2(h.getHours())}:${p2(h.getMinutes())}.`;if(!igual)render();
 }catch(e){erro(e)}finally{ocup=false;$('#atu').disabled=false;if(meses[im]!==M)carregar();else abriu()}
}
function erro(){if(!D){$('#g').innerHTML='';hero(['Entrou','–'],['Saldo do mês','–'],['Saiu','–'])}const a=$('#aviso');a.hidden=false;a.textContent=navigator.onLine===false?'Sem internet. '+(D?'Os números são da última atualização.':'Conecte e tente de novo.'):'Não consegui carregar agora. '+(D?'Os números são da última atualização.':'Tente de novo em instantes.');const b=document.createElement('button');b.className='btn p';b.textContent='Tentar de novo';b.onclick=carregar;a.append(document.createElement('br'),b)}

const esqueleto=()=>{$('#g').classList.remove('a');$('#g').innerHTML=[92,92,230,230,190].map((x,i)=>`<div class="sk ${i===2?'wide':''}" style="height:${x}px"></div>`).join('');hero(['Entrou','···'],['Saldo do mês','···'],['Saiu','···'])};
const t0=performance.now();let aberto=false;const tema=()=>{if(aberto)$('meta[name=theme-color]').content=$('#app').hidden?getComputedStyle(document.body).backgroundColor:getComputedStyle(document.body).getPropertyValue('--top').trim()};let foi=false,chega=false,sig='';
function abriu(){if(foi)return;foi=true;setTimeout(()=>{const a=$('#ab');document.documentElement.classList.remove('abre');document.documentElement.style.background='';aberto=true;tema();if(D){visto='';chega=true;render();chega=false}requestAnimationFrame(()=>requestAnimationFrame(()=>{a.classList.add('f');setTimeout(()=>a.remove(),700)}))},calmo.matches?0:Math.max(0,1850-(performance.now()-t0)))}
setTimeout(abriu,4500);
// O sw.js guarda o app no aparelho e baixa a versão nova em silêncio; ela entra na próxima abertura.
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(document.hidden)r.update().catch(()=>{})})).catch(()=>{});
const VAZIO='<div class="vz"><svg viewBox="0 0 150 84" aria-hidden="true"><path class="r" d="M4 72H146" stroke="var(--mut)" stroke-width="3" stroke-dasharray="14 10" stroke-linecap="round"/><g class="k"><path d="M34 60V46q0-5 6-6l10-2 9-13q3-4 8-4h22q5 0 8 4l9 13 8 2q6 1 6 7v13z" fill="var(--ac)"/><path d="M58 37l6-9q1-2 4-2h8v11zM81 37V26h7q3 0 5 2l6 9z" fill="var(--bg)"/><circle cx="54" cy="61" r="9" fill="var(--ink)"/><circle cx="54" cy="61" r="4" fill="var(--card)"/><circle cx="101" cy="61" r="9" fill="var(--ink)"/><circle cx="101" cy="61" r="4" fill="var(--card)"/></g></svg></div>';
const hero=(...x)=>$('#hero').innerHTML=x.map(([l,v,k])=>`<div><b class="${k||''}">${v}</b><span>${l}</span></div>`).join('');
const card=(t,h,o={})=>`<section class="card ${o.w?'wide':''}"><div class="hd"><h2>${t}</h2>${o.r||''}</div>${h}</section>`;
const agr=a=>{const m={};a.forEach(x=>m[x.c]=(m[x.c]||0)+x.v);return Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])};
function rank(a){const t=sum(a,x=>x[1]),mx=a[0]?.[1]||1;return a.length?`<ul class="rk">${a.map(([c,v],n)=>`<li><button data-cat="${esc(c)}"><span>${esc(c)}</span><div class="tr"><i style="--n:${n};width:${v/mx*52}%;background:${cor(c)}"></i><span>${R(v)}</span></div></button></li>`).join('')}</ul><p class="mut" style="margin-top:8px">${esc(a[0][0])} é ${pc(a[0][1],t)} do total de ${R(t)}.</p>`:'<p class="mut">Nenhum gasto neste mês ainda.</p>'}
function rosca(a,vz='Nenhum gasto neste mês ainda.'){if(!a.length)return `<p class="mut">${vz}</p>`;const cz=a.filter(x=>COR[x[0]]),cinza=a.filter(x=>!COR[x[0]]);if(cz.length<7&&cinza.length<2)cz.push(...cinza.splice(0));let b=cz.slice(0,7);const o=sum([...cz.slice(7),...cinza],x=>x[1]);if(o)b=[...b,['Demais',o]];const t=sum(b,x=>x[1]),C=2*Math.PI*60;let k=0;
 return `<div class="dn"><svg viewBox="0 0 160 160" role="img" aria-label="Divisão por categoria">${b.map(([c,v])=>{const f=v/t*C,s=`<circle cx="80" cy="80" r="60" fill="none" stroke="${cor(c)}" stroke-width="26" stroke-dasharray="${Math.max(f-(b.length>1?2:0),.5)} ${C}" stroke-dashoffset="${-k}" transform="rotate(-90 80 80)" data-cn="${esc(c)}" data-cv="${R(v)}"/>`;k+=f;return s}).join('')}<text class="cv" x="80" y="80" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${R(t)}</text><text class="cn" x="80" y="95" text-anchor="middle" font-size="11" fill="var(--mut)">total</text></svg><ul>${b.map(([c,v])=>`<li><button data-cn="${esc(c)}" data-cv="${R(v)}"><span class="dot" style="background:${cor(c)}"></span>${esc(c)}<b>${pc(v,t)}</b></button></li>`).join('')}</ul></div>`}
const H=new Date(),meses=Array.from({length:25},(_,i)=>{const d=new Date(H.getFullYear(),H.getMonth()-12+i,1);return{n:NM[d.getMonth()],mes:d.getMonth()+1,ano:d.getFullYear()}});let im=12;
const nd=()=>new Date(D.M.ano,D.M.mes,0).getDate();
function cols(a,o={}){const n=nd(),v=Array.from({length:n},(_,i)=>sum(a.filter(x=>x.d===i+1),x=>x.v)),mx=Math.max(...v,o.goal||0,1)*1.08,ult=v.reduce((k,x,i)=>x?i:k,0);
 const tx=i=>`<b>${p2(i+1)}/${p2(D.M.mes)}</b>: ${R(v[i])}`;
 return `<p class="rd">${tx(ult)}</p><div class="cols">${v.map((x,i)=>`<button data-tx="${esc(tx(i))}" class="${i===ult?'on':''}" aria-label="Dia ${i+1}: ${R(x)}"><i style="--n:${i};height:${x/mx*100}%${o.c?';background:'+o.c:''}"></i></button>`).join('')}${o.goal?`<div class="goal" style="bottom:${o.goal/mx*100}%"></div>`:''}</div><div class="ax"><span>1</span><span>${Math.round(n/2)}</span><span>${n}</span></div>${o.nota?`<p class="mut">${o.nota}</p>`:''}`}
const tiles=a=>`<div class="tl wide">${a.map(([l,v,s],i)=>`<div style="background:${['#0b4f41','#1f5fae','#a13f22','#5a2583'][i]}"><span>${l}</span><b data-n>${esc(v)}</b><span>${esc(s)}</span></div>`).join('')}</div>`;
const barras=(g,leg)=>{const mx=Math.max(1,...g.flatMap(x=>x.v)),tx=x=>`<b>${x.t||x.n}</b>: ${x.v.map((v,i)=>(leg?leg[i][0]+' ':'')+R(v)).join(' · ')}`,u=g.reduce((k,x,i)=>x.v.some(Boolean)?i:k,0);return `<p class="rd">${tx(g[u])}</p><div class="wk">${g.map((x,j)=>`<button class="${j===u?'on':''}" data-tx="${esc(tx(x))}" aria-label="${esc(tx(x).replace(/<[^>]*>/g,''))}">${x.v.map((v,i)=>`<i style="--n:${j*3+i};height:${v/mx*96}%;background:${leg?leg[i][1]:'var(--ac)'}"></i>`).join('')}</button>`).join('')}</div><div class="wl">${g.map(x=>`<span>${x.n}</span>`).join('')}</div>${leg?`<div class="lg">${leg.map(x=>`<span><span class="dot" style="background:${x[1]}"></span>${x[0]}</span>`).join('')}</div>`:''}`};
const SEM=['dom','seg','ter','qua','qui','sex','sáb'],wd=d=>new Date(D.M.ano,D.M.mes-1,d).getDay(),dm=d=>p2(d)+'/'+p2(D.M.mes);
function calor(a){const n=nd(),v=Array.from({length:n},(_,i)=>sum(a.filter(x=>x.d===i+1),x=>x.v)),mx=Math.max(1,...v),u=v.indexOf(Math.max(...v)),tx=i=>`<b>${dm(i+1)}</b>: ${R(v[i])}`;return `<p class="rd">${tx(u)}</p><div class="cal">${SEM.map(s=>`<span>${s}</span>`).join('')}${v.map((x,i)=>{const p=x?18+x/mx*82:0;return `<button data-tx="${esc(tx(i))}" class="${i===u&&x?'on':''}" aria-label="Dia ${i+1}: ${R(x)}" style="--n:${i};${i?'':'grid-column:'+(wd(1)+1)+';'}${p?`background:color-mix(in srgb,var(--ac) ${p}%,var(--card));color:${p>60?'light-dark(#fff,#111)':'var(--ink)'}`:'color:var(--mut)'}">${i+1}</button>`}).join('')}</div>`}
const anel=(v,m)=>{const p=m?v/m:0,C=2*Math.PI*52;return `<svg viewBox="0 0 132 132" role="img" aria-label="${pc(v,m)} da meta"><circle cx="66" cy="66" r="52" fill="none" stroke="var(--track)" stroke-width="16"/>${p?`<circle class="pg" cx="66" cy="66" r="52" fill="none" stroke="var(--c3)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${Math.min(1,p)*C} ${C+20}" transform="rotate(-90 66 66)"/>`:''}<text x="66" y="73" text-anchor="middle" font-size="22" font-weight="700" fill="var(--ink)">${Math.round(p*100)}%</text></svg>`};
const mel=(a,f)=>a.reduce((x,y)=>f(y)>(x?f(x):0)?y:x,null);
const hoje=()=>{const h=new Date();return h.getFullYear()===D.M.ano&&h.getMonth()+1===D.M.mes?h.getDate():0};

// Uma linha por profissão: quanto entrou, quanto saiu e quanto sobrou. Tocar abre a aba.
const profs=a=>{const mx=Math.max(1,...a.map(x=>x.e));return a.map((x,i)=>`<div class="day"><button class="row" data-t="${x.t}"><span><b>${x.n}</b><span class="mut">Entrou ${R(x.e)}</span><span class="mut">Saiu ${R(x.s)}</span></span><b class="${x.e-x.s<0?'neg':'pos'}">${R(x.e-x.s)}</b></button><div class="pb"><i style="--n:${i};width:${x.e/mx*100}%;background:${cor(x.n)}"></i></div></div>`).join('')};
const maiores=(a,c)=>{const mx=a[0]?.[1]||1;return a.map(([n,v],i)=>`<div class="lm"><div class="row"><span>${esc(n)}</span><b>${R(v)}</b></div><div class="pb"><i style="--n:${i};width:${v/mx*100}%;background:${c}"></i></div></div>`).join('')};

function render(){
 if(tab==='trafego'&&!comTraf)tab='completo';$('nav [data-t=trafego]').hidden=!comTraf;
 document.body.dataset.t=tab;tema();$('#tit').textContent={completo:'Total',uber:'Uber',trafego:'Tráfego',pessoal:'Pessoal',mensal:'Controle mensal'}[tab];
 $('#add span').textContent=tab==='mensal'?'Nova conta':'Lançar';$('#add').setAttribute('aria-label',tab==='mensal'?'Nova conta':'Lançar valor');document.querySelectorAll('nav [data-t]').forEach(b=>b.dataset.t===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 const M=meses[im];if(M)$('#mes').textContent=M.n+' '+String(M.ano).slice(2);$('#ant').disabled=im<=0;$('#prox').disabled=im>=meses.length-1;
 if(!D)return;
 const bruto=sum(D.u,x=>x.b),gas=sum(D.u,x=>x.g),rua=sum(D.u,x=>x.a),pes=sum(D.p,x=>x.v),gan=sum(D.g,x=>x.v),tre=sum(D.t,x=>x.r),tga=sum(D.t,x=>x.g),ent=bruto+tre+gan,sai_=gas+rua+tga+pes,pit=D.p.flatMap(x=>x.it.map(i=>({...i,d:x.d})));
 const mb=mel(D.u,x=>x.b),mg=mel(pit,x=>x.v),bt=D.u.filter(x=>x.b>0&&x.b>=D.meta).length,nr=D.u.filter(x=>x.b>0).length,pas=hoje()||nd();
 const tudo=agr([{c:'Gasolina',v:gas},{c:'Comida na rua',v:rua},{c:'Gestão de tráfego',v:tga},...pit]),ab=D.ct.filter(x=>x.k==='prevista').sort((a,b)=>a.sd-b.sd||a.d-b.d),pg=D.ct.filter(x=>x.k==='paga'),falta=sum(ab,x=>x.v),pago=sum(pg,x=>x.v);let h='';
 if(tab==='completo'){
  hero(['Entrou',R(ent)],['Saldo do mês',R(ent-sai_),ent-sai_<0?'neg':''],['Saiu',R(sai_)]);
  const S=[[1,7],[8,14],[15,21],[22,28],[29,nd()]].filter(x=>x[0]<=x[1]).map(([a,b])=>{const e=l=>l.filter(x=>x.d>=a&&x.d<=b);return{n:a+'–'+b,t:'Dias '+a+' a '+b,v:[sum(e(D.u),x=>x.b)+sum(e(D.t),x=>x.r)+sum(e(D.g),x=>x.v),sum(e(D.u),x=>x.g+x.a)+sum(e(D.t),x=>x.g)+sum(e(D.p),x=>x.v)]}});
  const so=ent-gas-rua-tga;
  const hj0=diaHoje(),em=x=>Math.round((new Date(x.dia+'T12:00')-new Date(hj0+'T12:00'))/864e5),pto=hoje()?[...ab,...D.fu.filter(x=>x.k==='prevista')].filter(x=>!x.sd&&em(x)<=(x.av??3)):[];
  h=(pto.length?card('Contas chegando',pto.map(x=>{const e=em(x);return `<div class="day"><button class="row" data-t="mensal"><span>${esc(x.n)}<span class="mut">${e<0?`<b class="neg">Venceu ${x.dia.slice(8)}/${x.dia.slice(5,7)}</b>`:e===0?'<b class="neg">Vence hoje</b>':e===1?'Vence amanhã':`Vence em ${e} dias`}</span></span><b>${R(x.v)}</b></button></div>`}).join(''),{w:1}):'')
  +card('Quanto cada profissão deixou',profs([{n:'Uber',t:'uber',e:bruto,s:gas+rua},...(comTraf||tre||tga?[{n:'Gestão de tráfego',t:comTraf?'trafego':'completo',e:tre,s:tga}]:[]),...(gan?[{n:'Outros ganhos',t:'pessoal',e:gan,s:0}]:[])])+`<div class="day row"><span>Sobrou do trabalho</span><b>${R(so)}</b></div><div class="day"><button class="row" data-t="pessoal"><span>Gastos pessoais</span><b class="neg">${R(-pes)}</b></button></div><div class="day row"><b>Saldo do mês</b><b class="${so-pes<0?'neg':'pos'}">${R(so-pes)}</b></div>${falta?`<div class="day"><button class="row" data-t="mensal"><span>Contas que faltam pagar</span><b class="neg">${R(-falta)}</b></button></div>`:''}`,{w:1})
  +tiles([['Melhor dia no Uber',R(mb?.b||0),mb?dm(mb.d):'Sem corrida ainda'],['Maior gasto',R(mg?.v||0),mg?mg.n+', '+dm(mg.d):'Nenhum ainda'],['Meta batida',`${bt} de ${nr}`,'dias rodados'],['Gasto médio por dia',R(sai_/pas),'tudo somado']])
  +card('Evolução do saldo','<p class="rd" id="lr"></p><svg class="ln" id="ln" role="img" aria-label="Saldo acumulado por dia"></svg>',{w:1})
  +card('Entrou e saiu por semana',barras(S,[['Entrou','var(--c3)'],['Saiu','var(--c2)']]),{w:1})+card('Ranking de gastos',rank(tudo))+card('Para onde foi',rosca(tudo))
  +card('Limites do mês',limites(tudo),{r:'<button class="lk" data-a="lim">Editar</button>'})
  +card('De onde veio',`${rosca([['Uber',bruto],['Gestão de tráfego',tre],['Outros ganhos',gan]].filter(x=>x[1]>0),'Nenhum ganho neste mês ainda.')}`);
  h+=card('Lançamentos do mês',D.L.length?[...D.L].sort((a,b)=>b.d-a.d||(b.criado_em>a.criado_em?1:-1)).map(x=>`<div class="day"><button class="row" data-a="ed" data-i="${esc(x.id)}"><span>${esc(x.descricao||TP[x.tipo][0])}<span class="mut">${p2(x.d)}/${p2(D.M.mes)} · ${TP[x.tipo][0]}</span></span><b>${x.tipo==='cor'?x.valor:R(x.valor)}</b></button></div>`).join(''):VAZIO+'<p class="mut" style="text-align:center">Toque no + para lançar o primeiro valor.</p>',{w:1,r:'<span class="mut">toque para corrigir</span>'});
 }
 if(tab==='uber'){
  const rod=D.u.filter(x=>x.b>0),liq=bruto-gas-rua,cc=D.u.filter(x=>x.c>0),nc=sum(cc,x=>x.c),pri=cc[0]?.d,cg=D.u.filter(x=>x.c>0||(pri&&x.d>=pri&&!x.b)),cb=sum(cc,x=>x.b),cga=sum(cg,x=>x.g),cl=cb-cga-sum(cg,x=>x.a),hj=D.u.find(x=>x.d===hoje());
  hero(['Faturou',R(bruto)],['Sobrou',R(liq),liq<0?'neg':''],['Gastou',R(gas+rua)]);
  const DS=[1,2,3,4,5,6,0].map(w=>{const e=rod.filter(x=>wd(x.d)===w);return{n:SEM[w],v:[e.length?sum(e,x=>x.b)/e.length:0]}}),ds=mel(DS,x=>x.v[0]);
  h=(hj?card('Hoje',`<div class="rg">${anel(hj.b,D.meta)}<div><b>${hj.b>=D.meta?'Meta batida!':'Faltam '+R(D.meta-hj.b)}</b><span class="mut">${R(hj.b)} de ${R(D.meta)}</span></div></div>`,{w:1,r:'<button class="lk" data-a="lim">Mudar meta</button>'}):'')
  +tiles([['Melhor dia',R(mb?.b||0),mb?dm(mb.d):'Sem corrida ainda'],['Dia da semana que rende mais',ds?{seg:'Segunda',ter:'Terça',qua:'Quarta',qui:'Quinta',sex:'Sexta','sáb':'Sábado',dom:'Domingo'}[ds.n]:'–',ds?'média de '+R(ds.v[0]):'Sem corrida ainda'],['Meta batida',`${bt} de ${nr}`,'dias rodados'],['Gasolina',pc(gas,bruto),'do faturamento']])
  +card('Faturamento por dia',cols(D.u.map(x=>({d:x.d,v:x.b})),{goal:D.meta,nota:`Linha tracejada: meta de ${R(D.meta)}. Bateu em ${bt} de ${rod.length} dias rodados.`}),{w:1})
  +card('Por corrida',nc?`<div class="st">${[['Ganho bruto',cb],['Gasolina',cga],['Sobrou',cl]].map(x=>`<div><b>${R(x[1]/nc)}</b><span class="mut">${x[0]}</span></div>`).join('')}</div><p class="mut" style="margin-top:10px">Média de ${nc} corridas em ${cc.length} ${cc.length===1?'dia':'dias'}, ${(nc/cc.length).toLocaleString('pt-BR',{maximumFractionDigits:1})} por dia. A gasolina é a que você abasteceu, então a média fica mais certa com vários dias.</p>`:'<p class="mut">Lance quantas corridas fez no dia, pelo botão +. O app calcula o ganho, a gasolina e quanto sobra em cada uma.</p>',{w:1})
  +card('Média por dia rodado',`<div class="st">${[['Faturou',bruto],['Gasolina',gas],['Sobrou',liq]].map(x=>`<div><b>${R(rod.length?x[1]/rod.length:0)}</b><span class="mut">${x[0]}</span></div>`).join('')}</div>`)
  +card('Média por dia da semana',barras(DS))+card('Calendário do faturamento',calor(D.u.map(x=>({d:x.d,v:x.b}))))
  +card('Para onde foi o faturamento',rosca([['Sobrou',liq],['Gasolina',gas],['Comida na rua',rua]].filter(x=>x[1]>0)))
  +card('Dia a dia',lista(D.u.filter(x=>x.b||x.g||x.a||x.t).reverse().map(x=>[x.n,x.b-x.g-x.a,`Faturou ${R(x.b)}${x.c?` em ${x.c} ${x.c===1?'corrida':'corridas'} (${R(x.b/x.c)} cada)`:''}. ${x.t||'Gasolina '+R(x.g)+'; na rua '+R(x.a)}`,x.d])),{w:1,r:'<span class="mut">sobrou</span>'});
 }
 if(tab==='trafego'){
  const E=D.t.flatMap(x=>x.e),G=D.t.flatMap(x=>x.s),li=tre-tga,cl=agr(E.map(x=>({c:x.n,v:x.v}))),o=D.L.filter(x=>x.tipo==='gan'),tg=so=>so.sort((x,y)=>y.d-x.d),bt2=(k,t)=>`<button class="lk" data-a="nt" data-k="${k}">${t}</button>`;
  hero(['Recebeu',R(tre)],['Sobrou',R(li),li<0?'neg':''],['Gastou',R(tga)]);
  h=(o.length?card('Algum destes é da gestão de tráfego?',`<p class="mut">Estão como outros ganhos. Toque para trazer para cá.</p>${o.map(x=>`<div class="day row"><span>${esc(x.descricao||'Ganho')}<span class="mut">${dm(x.d)} · ${R(x.valor)}</span></span><button class="btn p" data-a="mt" data-i="${esc(x.id)}">É do tráfego</button></div>`).join('')}`,{w:1}):'')
  +tiles([['Maior cliente',R(cl[0]?.[1]||0),cl[0]?.[0]||'Nenhum ainda'],['Parte do que entrou',pc(tre,ent),'de todos os ganhos'],['Clientes e fontes',String(cl.length),'pagaram neste mês'],['Gasto da operação',pc(tga,tre),'do que recebeu']])
  +card('Quem pagou',cl.length?maiores(cl,'var(--c3)'):'<p class="mut">Lance o que cada cliente pagou. Use sempre o mesmo nome para o app somar.</p>',{r:bt2('tra','Lançar')})
  +card('Para onde foi',rosca([['Sobrou',li],['Gastos',tga]].filter(x=>x[1]>0),'Nada lançado neste mês ainda.'))
  +card('Recebido por dia',cols(E),{w:1})
  +card('Recebimentos',linhas(tg(E),1),{r:bt2('tra','Lançar')})
  +card('Gastos do trabalho',G.length?linhas(tg(G),1):'<p class="mut">Ferramentas, cursos, internet e o que mais for do trabalho.</p>',{r:bt2('tga','Lançar')});
 }
 if(tab==='pessoal'){
  const mai=[...pit].sort((a,b)=>b.v-a.v)[0],dg=D.p.filter(x=>x.v).length;
  hero(['Maior gasto',R(mai?.v||0)],['Gastos pessoais',R(pes)],['Média por dia com gasto',R(dg?pes/dg:0)]);
  const a=agr(pit);
  const mp=mel(D.p,x=>x.v),t5=[...pit].sort((x,y)=>y.v-x.v).slice(0,5),mx=t5[0]?.v||1;
  h=tiles([['Dia que mais gastou',R(mp?.v||0),mp?dm(mp.d):'Nenhum ainda'],['Dias sem gasto pessoal',String(D.p.filter(x=>x.d<=pas&&!x.v).length),'de '+pas+' dias']])
  +card('Ranking de categorias',rank(a))+card('Por categoria',rosca(a))+card('Gastos por dia',cols(D.p),{w:1})
  +card('Calendário dos gastos',calor(D.p))
  +card('Os 5 maiores gastos',t5.length?t5.map((x,i)=>`<div class="lm"><div class="row"><span>${esc(x.n)}</span><b>${R(x.v)}</b></div><div class="pb"><i style="--n:${i};width:${x.v/mx*100}%;background:${cor(x.c)}"></i></div></div>`).join(''):'<p class="mut">Nada lançado neste mês ainda.</p>')
  +card('Cada gasto',`<input id="bus" type="search" placeholder="Buscar gasto ou categoria" aria-label="Buscar gasto" value="${esc(busca)}"><div id="lp"></div>`,{w:1});
 }
 if(tab==='mensal'){
  const hj=hoje(),px=ab.find(x=>!x.sd&&x.d>=(hj||1)),dias=hj?nd()-hj+1:0,at=hj?ab.filter(x=>!x.sd&&x.d<hj):[],nx=meses[im+1],tt=falta+pago;
  const quando=x=>x.sd?'Sem data':hj&&x.d===hj?'<b class="neg">Vence hoje</b>':hj&&x.d<hj?`<b class="neg">Venceu ${dm(x.d)}</b>`:'Vence '+dm(x.d);
  const li=(x,p)=>`<div class="day ct ${p?'pg':''}"><button class="mk" data-a="${p?'dp':'pc'}" data-i="${esc(x.id)}" aria-label="${p?'Desmarcar':'Marcar como paga'}: ${esc(x.n)}"><svg class="i" viewBox="0 0 24 24"><path d="M6 12.500l4 4 8-9"/></svg></button><button class="row" data-a="ec" data-i="${esc(x.id)}"><span><span class="nm">${esc(x.n)}</span><span class="mut">${p?'Paga':quando(x)}</span></span><b class="nm">${R(x.v)}</b></button></div>`;
  const bs=(...a)=>`<div class="bs">${a.filter(Boolean).map(([k,t])=>`<button class="btn" data-a="${k}">${t}</button>`).join('')}</div>`;
  hero(['Já paguei',R(pago)],['Falta pagar',R(falta),falta?'neg':''],['Total do mês',R(tt)]);
  h=(D.ct.length?tiles([['Próxima a vencer',px?R(px.v):'–',px?`${px.n}, ${dm(px.d)}`:ab.length?'Coloque as datas':'Tudo pago'],hj?['Precisa juntar por dia',R(falta/dias),`em ${dias} ${dias===1?'dia':'dias'}, até ${dm(nd())}`]:['Contas no mês',String(D.ct.length),`${pg.length} pagas`]]):'')
  +card('A pagar',(tt?`<div class="pb" style="margin:0 0 8px"><i style="--n:0;width:${pago/tt*100}%;background:var(--c3)"></i></div><p class="mut">${pc(pago,tt)} pago${at.length?`. <b class="neg">${at.length} ${at.length===1?'atrasada':'atrasadas'}</b>`:''}</p>`:'')+(ab.length?ab.map(x=>li(x)).join(''):`<p class="mut">${D.ct.length?'Todas as contas do mês estão pagas.':'Coloque aqui as contas do mês e até quando precisa do dinheiro.'}</p>`)+bs(comData().length?['lb','Criar lembretes no celular']:0,['cl','Colar do bloco de notas'],D.ct.length&&nx?['cm','Copiar para '+nx.n.toLowerCase()]:0),{w:1})
  +(pg.length?card('Pagas',pg.map(x=>li(x,1)).join(''),{r:`<b>${R(pago)}</b>`}):'')
  +card('Contas externas',(D.ex.length?D.ex.map(x=>`<div class="day"><button class="row" data-a="ec" data-i="${esc(x.id)}"><span>${esc(x.n)}</span><b>${R(x.v)}</b></button></div>`).join(''):'<p class="mut">Dívidas ou valores totais que não são de um mês só, como o saldo de um cartão. Não entram no total do mês.</p>')+bs(['nx','Adicionar']),{r:D.ex.length?`<b>${R(sum(D.ex,x=>x.v))}</b>`:''});
  const ms=Array.from({length:6},(_,i)=>{const q=new Date(M.ano,M.mes-1+i,1),y=q.getFullYear()+'-'+p2(q.getMonth()+1);return{n:NM[q.getMonth()].slice(0,3),t:NM[q.getMonth()]+' '+q.getFullYear(),v:[i?sum(D.fu.filter(x=>x.dia.startsWith(y)),x=>x.v):tt]}});
  if(ms.some(x=>x.v[0]))h+=card('Contas dos próximos meses',barras(ms),{w:1});
 }
 const g=$('#g'),k=tab+im,novo=k!==visto;visto=k;g.classList.remove('a');g.innerHTML=h;if(tab==='completo')linha();if(tab==='pessoal')lp();
 if(novo){g.classList.add('a');io.disconnect();[...g.children].forEach((x,i)=>{x.style.setProperty('--o',i<5?i:0);if(chega||x.offsetTop+g.offsetTop>innerHeight-60)x.classList.add('b');io.observe(x)});const e=$('#hero');e.classList.remove('l');void e.offsetWidth;if(!chega)e.classList.add('l');conta([...document.querySelectorAll('#hero b,.tl [data-n],.st b')])}
}
let visto='',lw=0,cq=0;const io=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('v');io.unobserve(x.target)}}),{rootMargin:'0px 0px -30px 0px'});
function conta(bs){cancelAnimationFrame(cq);if(calmo.matches)return;const a=bs.map(b=>[b,b.textContent]).filter(x=>/^-?R\$ /.test(x[1])).map(([b,f])=>[b,f,num(f)]),t0=performance.now();
 const p=t=>{const k=Math.min(1,(t-t0)/1150),e=1-(1-k)**3;a.forEach(([b,f,n])=>b.textContent=k<1?R(n*Math.max(0,e)):f);if(k<1)cq=requestAnimationFrame(p)};cq=requestAnimationFrame(p)}
const lista=a=>a.length?a.map(([n,v,t,d])=>`<div class="day"><button class="row" data-dia="${d}"><span>${esc(n)}<span class="mut">${esc(t)}</span></span><b class="${v<0?'neg':''}">${R(v)}</b></button></div>`).join(''):'<p class="mut">Nada lançado neste mês ainda.</p>';
function lp(){const b=sa(busca),a=D.p.flatMap(x=>x.it.map(i=>({...i,q:x.n,d:x.d}))).filter(x=>sa(x.n+' '+x.c).includes(b)).reverse();$('#lp').innerHTML=a.length?a.map(x=>`<div class="day row"><span>${esc(x.n)}<span class="mut">${esc(x.q)} · ${esc(x.c)}</span></span><b>${R(x.v)}</b></div>`).join(''):`<p class="mut" style="margin-top:12px">${busca?'Nenhum gasto com esse nome.':'Nada lançado neste mês ainda.'}</p>`}
function limites(a){const m=Object.fromEntries(a),l=Object.entries(D.lim).filter(x=>x[1]>0);return l.length?l.map(([c,v])=>{const g=m[c]||0,e=g>v;return `<div class="lm"><div class="row"><span>${esc(c)}</span><b class="${e?'neg':''}">${e?'Passou '+R(g-v):'Restam '+R(v-g)}</b></div><div class="pb"><i style="width:${Math.min(100,g/v*100)}%;background:${e?'var(--bad)':cor(c)}"></i></div><span class="mut">${R(g)} de ${R(v)}</span></div>`}).join(''):'<p class="mut">Defina quanto quer gastar por categoria. O app mostra quanto resta e avisa quando passar.</p>'}
function linha(){const s=$('#ln');if(!s||!D)return;const W=s.clientWidth,H=170,ate=hoje()||Math.max(1,...[...D.u.filter(x=>x.b||x.g),...D.p.filter(x=>x.v),...D.g.filter(x=>x.v),...D.t.filter(x=>x.r||x.g)].map(x=>x.d));let k=0;
 const v=Array.from({length:ate},(_,i)=>{const f=a=>a.find(x=>x.d===i+1)||{};const u=f(D.u);return k+=(u.b||0)-(u.g||0)-(u.a||0)-(f(D.p).v||0)+(f(D.g).v||0)+(f(D.t).r||0)-(f(D.t).g||0)});
 const lo=Math.min(0,...v),hi=Math.max(1,...v),X=i=>8+(W-16)*(ate>1?i/(nd()-1):0),Y=x=>14+(H-40)*(1-(x-lo)/(hi-lo)),pt=v.map((x,i)=>`${X(i)},${Y(x)}`);
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);
 s.innerHTML=`<polygon points="${X(0)},${Y(0)} ${pt.join(' ')} ${X(ate-1)},${Y(0)}" fill="var(--c3)" fill-opacity=".16" id="pg"/><line x1="8" x2="${W-8}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)"/><polyline points="${pt.join(' ')}" fill="none" stroke="var(--c3)" stroke-width="2.5" stroke-linejoin="round" id="pl" pathLength="1" stroke-dasharray="1"/><line id="cx" y1="10" y2="${H-26}" stroke="var(--mut)" stroke-dasharray="3 3"/><circle id="cp" r="5" fill="var(--c3)" stroke="var(--card)" stroke-width="2"/><text x="8" y="${H-4}">1</text><text x="${W-8}" y="${H-4}" text-anchor="end">${nd()}</text>`;
 const go=i=>{$('#cx').setAttribute('x1',X(i));$('#cx').setAttribute('x2',X(i));$('#cp').setAttribute('cx',X(i));$('#cp').setAttribute('cy',Y(v[i]));$('#lr').innerHTML=`<b>${p2(i+1)}/${p2(D.M.mes)}</b>: saldo de ${R(v[i])}`};go(ate-1);
 s.onpointermove=s.onpointerdown=e=>go(Math.max(0,Math.min(ate-1,Math.round((e.clientX-s.getBoundingClientRect().left-8)/(W-16)*(nd()-1)))))}

const dl=$('#dl'),abre=h=>{dl.innerHTML=h;if(fim){fim.cancel();fim=null}if(!dl.open)dl.showModal();dl.scrollTop=0},falha=e=>e?.msg||(navigator.onLine===false?'Sem internet. Nada foi salvo.':'Não consegui confirmar se salvou. Atualize e confira antes de repetir.');
let fim=null;dl.close=()=>{if(!dl.open||fim)return;const f=()=>{fim=null;HTMLDialogElement.prototype.close.call(dl)};if(calmo.matches)return f();fim=dl.animate({transform:['none','translateY(100%)']},{duration:320,easing:'ease-in',fill:'forwards'});fim.onfinish=()=>{const a=fim;f();a.cancel()}};
const btns=(t,x='')=>`<p class="msg" id="mg" role="status"></p><div class="act"><button type="button" class="btn" data-a="x">Cancelar</button><button class="btn p" id="sv">${t}</button></div>${x}`;
const valor=raw=>Math.round(num(/,/.test(raw)||!/\.\d{1,2}$/.test(raw)?raw:raw.replace(/\.(\d{1,2})$/,',$1'))*100)/100,br=n=>String(n).replace('.',',');
const salvar=async f=>{const b=$('#sv');b.disabled=true;$('#mg').textContent='Salvando…';try{await f()}catch(e){b.disabled=false;$('#mg').textContent=falha(e)}};
const TP={fat:['Faturamento do Uber'],cor:['Quantidade de corridas'],gas:['Gasolina'],rua:['Comida na rua'],tra:['Recebimento da gestão de tráfego'],tga:['Gasto da gestão de tráfego'],pes:['Gasto pessoal'],gan:['Outro ganho']};
function lancar(x,k0){if(!D)return;const n=nd(),h=x?x.d:hoje()||1,tp=x?x.tipo:k0||{pessoal:'pes',trafego:'tra'}[tab]||'fat';
 abre(`<h2>${x?'Corrigir lançamento':'Lançar valor'}</h2><form id="fl"><label>O que é<select id="tp">${Object.entries(TP).filter(([k])=>comTraf||k===tp||(k!=='tra'&&k!=='tga')).map(([k,y])=>`<option value="${k}" ${k===tp?'selected':''}>${y[0]}</option>`).join('')}</select></label><label><span id="lv">Valor</span><input id="vl" inputmode="decimal" autocomplete="off" value="${x?br(x.valor):''}"></label><label id="lde"><span id="ld"></span><input id="de" maxlength="80" autocomplete="off" value="${esc(x?.descricao)}"></label><label>Dia de ${D.M.n}<select id="di">${Array.from({length:n},(_,i)=>`<option ${i+1===h?'selected':''}>${i+1}</option>`).join('')}</select></label>${btns('Salvar',x?'<button type="button" class="lk per" id="ap">Apagar lançamento</button>':'')}</form>`);
 const s=()=>{const k=$('#tp').value;$('#lde').hidden=k==='fat'||k==='cor';$('#ld').textContent=k==='tra'?'Nome do cliente':k==='gan'?'De onde veio':'Com o que foi';$('#lv').textContent=k==='cor'?'Quantas corridas':'Valor';$('#vl').placeholder=k==='cor'?'0':'0,00'};s();$('#tp').onchange=s;
 $('#fl').onsubmit=e=>{e.preventDefault();const k=$('#tp').value,v=valor($('#vl').value.trim()),de=k==='fat'||k==='cor'?'':$('#de').value.trim(),mg=t=>$('#mg').textContent=t;
  if(!(v>0))return mg('Digite um valor maior que zero.');if(v>9999999)return mg('Esse valor é alto demais. Confira.');if(k==='cor'&&!Number.isInteger(v))return mg('Digite só o número de corridas, sem vírgula.');if(!de&&['pes','gan','tra','tga'].includes(k))return mg(k==='tra'?'Escreva o nome do cliente.':k==='gan'?'Escreva de onde veio.':'Escreva com o que foi.');
  const o={dia:iso(D.M,+$('#di').value),tipo:k,valor:v,descricao:de},t=TP[k][0]+', '+(k==='cor'?v:R(v));
  salvar(async()=>{if(x){ok(await sb.from('lancamentos').update(pBanco(o)).eq('id',x.id));dl.close();await carregar();avis('Corrigido: '+t+'.')}else{const r=ok(await sb.from('lancamentos').insert(pBanco(o)).select().single());dl.close();await carregar();avis('Lançado: '+t+'.',async()=>{ok(await sb.from('lancamentos').delete().eq('id',r.id));return 'Lançamento desfeito.'})}})};
 if(x)$('#ap').onclick=()=>salvar(async()=>{ok(await sb.from('lancamentos').delete().eq('id',x.id));dl.close();await carregar();avis('Lançamento apagado.',async()=>{ok(await sb.from('lancamentos').insert(pBanco({dia:x.dia,tipo:x.tipo,valor:x.valor,descricao:x.descricao})));return 'Lançamento de volta.'})})}
function avis(t,f){sai();const a=$('#aviso');a.hidden=false;a.textContent=t+' ';if(f){const b=document.createElement('button');b.className='lk';b.textContent='Desfazer';b.onclick=async()=>{b.disabled=true;try{const m=await f();await carregar();avis(m)}catch(e){avis(falha(e))}};a.append(b)}scrollTo({top:0,behavior:'smooth'})}
// tela que entra deslizando da direita e volta arrastando
const det=$('#det'),som=$('#som'),pag=$('main'),poeX=(p,ms)=>{const e=ms?`transform ${ms}ms cubic-bezier(.2,.8,.2,1)`:'none';det.style.transition=pag.style.transition=e;som.style.transition=ms?`opacity ${ms}ms`:'none';det.style.transform=`translateX(${p*100}%)`;pag.style.transform=p<1?`translateX(${(p-1)*22}%)`:'';som.style.opacity=(1-p)*.55};
let aberta=false,volta;
function tela(t,h){$('#dt').textContent=t;$('#dc').innerHTML=h;det.scrollTop=0;if(aberta)return;clearTimeout(volta);aberta=true;det.hidden=som.hidden=false;document.body.classList.add('trv');poeX(1,0);void det.offsetWidth;poeX(0,calmo.matches?0:530);$('#dc').classList.add('a');$('#vt').focus({preventScroll:true})}
function sai(){if(!aberta)return;aberta=false;document.body.classList.remove('trv');const ms=calmo.matches?0:420;poeX(1,ms);volta=setTimeout(()=>{det.hidden=som.hidden=true;$('#dc').classList.remove('a')},ms)}
{let x0,y0,dx=0,modo=0,tp;det.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;tp=e.timeStamp;modo=e.touches.length===1&&aberta?1:0},{passive:true});
 det.addEventListener('touchmove',e=>{if(!modo)return;const x=e.touches[0].clientX-x0,y=e.touches[0].clientY-y0;if(modo===1){if(Math.abs(y)>10&&Math.abs(y)>Math.abs(x))return modo=0;if(x>10)modo=2;else return}dx=Math.max(0,x);poeX(dx/innerWidth,0)},{passive:true});
 const fimT=e=>{if(modo===2){dx/innerWidth>.35||dx/(e.timeStamp-tp)>.5?sai():poeX(0,300)}modo=0};det.addEventListener('touchend',fimT);det.addEventListener('touchcancel',fimT)}
const linhas=(a,dd)=>a.length?a.map(x=>`<div class="day"><button class="row" ${x.nu?`data-a="nu" data-l="${esc(x.nu)}"`:`data-a="ed" data-i="${esc(x.id)}"`}><span>${esc(x.n)}<span class="mut">${dd?dm(x.d)+(x.nu?' · Nubank':''):esc(x.k)}</span></span><b>${x.q?x.v:R(x.v)}</b></button></div>`).join(''):VAZIO+'<p class="mut" style="text-align:center">Nada por aqui ainda.</p>';
const tres=a=>`<div class="card v" style="--o:0"><div class="st">${a.map(x=>`<div><b>${x[1]}</b><span class="mut">${x[0]}</span></div>`).join('')}</div></div>`;
const cx=(t,h,o)=>`<section class="card v" style="--o:${o}"><div class="hd"><h2>${t}</h2></div>${h}</section>`;
function telaCat(c){const NU=D.n.filter(x=>x.s==='OK'),L=(t,n)=>D.L.filter(x=>x.tipo===t).map(x=>({n:x.descricao||n,v:x.valor,d:x.d,id:x.id})),N=k=>NU.filter(x=>x.c===k).map(x=>({n:x.loja,v:x.v,d:x.d,nu:x.l}));
 const a=(c==='Gasolina'?[...L('gas','Gasolina'),...(D.aj.somar_nubank?N(c):[])]:c==='Comida na rua'?L('rua',c):c==='Gestão de tráfego'?D.t.flatMap(x=>x.s):D.p.flatMap(x=>x.it.filter(i=>i.c===c).map(i=>({...i,d:x.d})))).sort((x,y)=>y.d-x.d),t=sum(a,x=>x.v);
 tela(c,tres([['Total no mês',R(t)],['Lançamentos',a.length],['Média de cada',R(a.length?t/a.length:0)]])+cx('Por dia',cols(a,{c:cor(c)}),1)+cx('Lançamentos',linhas(a,1),2))}
function telaDia(d){const u=D.u[d-1],a=[...D.L.filter(x=>x.d===d).map(x=>({n:x.descricao||TP[x.tipo][0],k:TP[x.tipo][0],v:x.valor,id:x.id,q:x.tipo==='cor'})),...D.n.filter(x=>x.d===d&&x.s==='OK').map(x=>({n:x.loja,k:'Nubank · '+x.c,v:x.v,nu:x.l}))],p=D.p[d-1].v;
 tela(u.n,tres([['Faturou',R(u.b)],['Gastou no Uber',R(u.g+u.a)],['Sobrou',R(u.b-u.g-u.a)]])+(u.b?cx('Meta do dia',`<div class="rg">${anel(u.b,D.meta)}<div><b>${u.b>=D.meta?'Meta batida!':'Faltaram '+R(D.meta-u.b)}</b><span class="mut">${u.c?`${u.c} corridas, ${R(u.b/u.c)} cada`:'Meta de '+R(D.meta)}</span></div></div>`,1):'')+cx('Tudo desse dia',linhas(a)+(p?`<p class="mut">Gastos pessoais do dia: ${R(p)}.</p>`:''),2))}
$('#vt').onclick=sai;som.onclick=sai;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dl.open)sai()});
const sb2=$('#sobe');let yA=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-yA)<8)return;const v=y>600&&y<yA;yA=y;if(sb2.hidden===v){sb2.hidden=!v;if(v&&!calmo.matches)sb2.animate({transform:['scale(0)','none']},250)}},{passive:true});sb2.onclick=()=>scrollTo({top:0,behavior:calmo.matches?'auto':'smooth'});
function edNu(l){const x=D.n.find(x=>x.l===l);if(!x)return;
 abre(`<h2>${esc(x.loja)}</h2><p class="mut">${R(x.v)} em ${p2(x.d)}/${p2(D.M.mes)}</p><label>Categoria<select id="ca">${NCAT.map(c=>`<option ${c===x.c?'selected':''}>${c}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" id="ct" ${x.s==='OK'?'checked':''}>Contar este gasto</label><label class="ck"><input type="checkbox" id="rg">Usar sempre esta categoria nesta loja</label>${btns('Salvar')}`);
 $('#sv').onclick=()=>salvar(async()=>{const c=$('#ca').value;if($('#rg').checked&&c!=='Conferir')ok(await sb.from('regras').upsert({palavra:sa(x.loja),categoria:c}));ok(await sb.from('compras').update({categoria:c,situacao:$('#ct').checked?'OK':'Ignorado'}).eq('id',l));dl.close();await carregar();avis('Compra atualizada.')})}
const acha=i=>[...D.ct,...D.ex].find(x=>x.id===i),ultimo=(a,m)=>new Date(a,m,0).getDate(),gr=(a,m,k,sd,n,v,d,av)=>({dia:k==='externa'?XT:`${a}-${p2(m)}-${p2(sd?ultimo(a,m):Math.min(d,ultimo(a,m)))}`,tipo:'pes',valor:v,descricao:nomeC(k,k==='externa'?false:sd,n,av)});
const poeContas=async a=>{const x=ok(await sb.from('lancamentos').insert(a).select());return async()=>{ok(await sb.from('lancamentos').delete().in('id',x.map(y=>y.id)));return 'Desfeito.'}};
function edConta(x,ext){if(!D)return;ext=x?x.k==='externa':ext;const n=nd();
 abre(`<h2>${x?'Corrigir conta':ext?'Nova conta externa':'Nova conta de '+D.M.n.toLowerCase()}</h2><form id="fc"><label>Nome<input id="cn" maxlength="70" autocomplete="off" placeholder="Ex.: Internet" value="${esc(x?.n)}"></label><label>Valor<input id="cv" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${x?br(x.v):''}"></label>${ext?'':`<label>Precisa do dinheiro até<select id="cd"><option value="0">Ainda não sei a data</option>${Array.from({length:n},(_,i)=>`<option value="${i+1}" ${x&&!x.sd&&x.d===i+1?'selected':''}>Dia ${i+1}</option>`).join('')}</select></label><label id="lav">Me avisar<select id="ca"><option value="">Não avisar</option>${[[0,'Só no dia'],[1,'1 dia antes e no dia'],[2,'2 dias antes e no dia'],[3,'3 dias antes e no dia'],[5,'5 dias antes e no dia'],[7,'7 dias antes e no dia']].map(([k,t])=>`<option value="${k}" ${(x&&!x.sd?x.av:3)===k?'selected':''}>${t}</option>`).join('')}</select></label>${x?'':`<label>Repetir<select id="cr"><option value="1">Só neste mês</option>${[2,3,4,5,6,8,10,12].map(k=>`<option value="${k}">Por ${k} meses</option>`).join('')}</select></label>`}`}${btns('Salvar',x?'<button type="button" class="lk per" id="ap">Apagar conta</button>':'')}</form>`);
 if(!ext){const f=()=>$('#lav').hidden=$('#cd').value==='0';f();$('#cd').onchange=f}
 $('#fc').onsubmit=e=>{e.preventDefault();const nm=$('#cn').value.trim(),v=valor($('#cv').value.trim()),d=ext?0:+$('#cd').value,mg=t=>$('#mg').textContent=t;
  if(!nm)return mg('Escreva o nome da conta.');if(!(v>0))return mg('Digite um valor maior que zero.');if(v>9999999)return mg('Esse valor é alto demais. Confira.');
  const M=D.M,k=x?x.k:ext?'externa':'prevista',rp=x||ext?1:+$('#cr').value,av=ext||!d||$('#ca').value===''?null:+$('#ca').value,a=Array.from({length:rp},(_,i)=>{const q=new Date(M.ano,M.mes-1+i,1);return gr(q.getFullYear(),q.getMonth()+1,k,!d,nm,v,d,av)});
  salvar(async()=>{let f;if(x)ok(await sb.from('lancamentos').update(a[0]).eq('id',x.id));else f=await poeContas(a);dl.close();await carregar();avis(x?'Conta corrigida.':`Conta adicionada: ${nm}, ${R(v)}${rp>1?`, em ${rp} meses`:''}.`,f);
   if(av!=null&&k==='prevista'&&a[0].dia>=diaHoje()&&(!x||x.av!==av||x.sd||x.d!==d))lembrar([{n:nm,v,d:a[0].dia,a:av,r:rp}])})};
 if(x)$('#ap').onclick=()=>salvar(async()=>{ok(await sb.from('lancamentos').delete().eq('id',x.id));dl.close();await carregar();avis('Conta apagada.',async()=>{ok(await sb.from('lancamentos').insert({dia:x.dia,tipo:'pes',valor:x.v,descricao:nomeC(x.k,x.sd,x.n,x.av)}));return 'Conta de volta.'})})}
const diaHoje=()=>{const h=new Date();return `${h.getFullYear()}-${p2(h.getMonth()+1)}-${p2(h.getDate())}`};
// O app instalado não consegue criar lembrete direto. A página lembrete.html abre no navegador e entrega o evento ao calendário. Os dados vão depois do #, que não sai do aparelho.
function lembrar(l){if(!l.length)return;const u=new URL('lembrete.html',location.href);u.search='';u.hash=encodeURIComponent(JSON.stringify(l));const ios=/iPhone|iPad|iPod/.test(navigator.userAgent),inst=navigator.standalone===true;
 abre(`<h2>Criar ${l.length===1?'o lembrete':'os lembretes'} no celular?</h2><p class="mut" style="margin-top:8px">${l.length===1?'A conta já está salva. ':''}O aviso fica no calendário do celular e toca às 9h, mesmo com o app fechado.</p><ul>${l.map(x=>`<li class="day row"><span>${esc(x.n)}<span class="mut">Vence ${x.d.slice(8)}/${x.d.slice(5,7)} · ${x.a?`aviso ${x.a} ${x.a===1?'dia':'dias'} antes e no dia`:'aviso no dia'}${x.r>1?` · ${x.r} meses`:''}</span></span><b>${R(x.v)}</b></li>`).join('')}</ul><div class="act"><button type="button" class="btn" data-a="x">Agora não</button><a class="btn p" id="lk" target="_blank" rel="noopener">Criar</a></div>`);
 const k=$('#lk');k.href=ios&&inst?u.href.replace(/^http/,'x-safari-http'):u.href;if(ios&&inst)k.removeAttribute('target');k.onclick=()=>setTimeout(()=>dl.close(),600)}
const comData=()=>D.ct.filter(x=>x.k==='prevista'&&!x.sd&&x.dia>=diaHoje()).map(x=>({n:x.n,v:x.v,d:x.dia,a:x.av??3,r:1}));
function pagar(x){const h=new Date(),H=`${h.getFullYear()}-${p2(h.getMonth()+1)}-${p2(h.getDate())}`;
 abre(`<h2>Pagou ${esc(x.n)}?</h2><p class="mut">${R(x.v)}</p><label>Lançar este gasto<select id="pl"><option value="pes">Hoje, nos gastos pessoais</option>${comTraf?'<option value="tga">Hoje, na gestão de tráfego</option>':''}<option value="">Não lançar, já lancei antes</option></select></label>${btns('Marcar como paga')}`);
 $('#sv').onclick=()=>salvar(async()=>{const t=$('#pl').value,v=k=>sb.from('lancamentos').update({descricao:nomeC(k,x.sd,x.n,x.av)}).eq('id',x.id);ok(await v('paga'));let id;
  if(t)try{id=ok(await sb.from('lancamentos').insert(pBanco({dia:H,tipo:t,valor:x.v,descricao:x.n})).select().single()).id}catch(e){await v('prevista');throw e}
  dl.close();await carregar();avis(`${x.n} paga${t?' e lançada nos gastos':''}.`,async()=>{if(id)ok(await sb.from('lancamentos').delete().eq('id',id));ok(await v('prevista'));return 'Voltou para a pagar.'})})}
async function despagar(x,b){b.disabled=true;try{ok(await sb.from('lancamentos').update({descricao:nomeC('prevista',x.sd,x.n,x.av)}).eq('id',x.id));await carregar();avis('Voltou para a pagar. Se o gasto foi lançado, ele continua nos gastos.')}catch(e){b.disabled=false;avis(falha(e))}}
// Só as contas que ainda não existem naquele mês, comparando pelo nome.
async function novas(a){const ds=a.map(x=>x.dia).filter(x=>x!==XT).sort(),q=ds.length?ok(await sb.from('lancamentos').select('*').gte('dia',ds[0].slice(0,8)+'01').lte('dia',ds.at(-1).slice(0,8)+p2(ultimo(+ds.at(-1).slice(0,4),+ds.at(-1).slice(5,7))))):[],ch=(d,n)=>d.slice(0,7)+sa(n),t=new Set([...q.map(conta1).filter(Boolean),...D.ex].map(x=>ch(x.dia,x.n)));return a.filter(x=>!t.has(ch(x.dia,conta1(x).n)))}
function copiaMes(){const q=meses[im+1],a=D.ct.map(x=>gr(q.ano,q.mes,'prevista',x.sd,x.n,x.v,x.d,x.av));
 abre(`<h2>Copiar para ${q.n.toLowerCase()}?</h2><p class="mut" style="margin-top:8px">São ${a.length} contas, ${R(sum(a,x=>x.valor))}, todas como não pagas. As que já existem em ${q.n.toLowerCase()} pelo nome ficam como estão.</p>${btns('Copiar')}`);
 $('#sv').onclick=()=>salvar(async()=>{const b=await novas(a);if(!b.length)throw{msg:'Todas essas contas já estão lá.'};const f=await poeContas(b);dl.close();await carregar();avis(`${b.length} ${b.length===1?'conta copiada':'contas copiadas'} para ${q.n.toLowerCase()}.`,f)})}
// Lê o texto do bloco de notas: ano, mês, "Contas Externas" e linhas "Nome - valor". Aceita "dia 10" e "(paga)".
function leNota(t){let a=D.M.ano,m=D.M.mes,ext=false;const o=[];
 for(let l of t.split('\n')){l=l.replace(/[*_~]/g,'').trim();if(!l)continue;const z=sa(l);
  if(/^20\d\d$/.test(z)){a=+z;ext=false;continue}
  const i=NM.findIndex(n=>new RegExp('^'+sa(n)+'( de)?( 20\\d\\d)?:?$').test(z));if(i>=0){m=i+1;const y=/20\d\d/.exec(z);if(y)a=+y[0];ext=false;continue}
  if(/^contas? externas?:?$/.test(z)){ext=true;continue}if(/^total\b/.test(z))continue;
  const pg=/\(?\b(paga|pago)\b\)?|✓|✅|\[x\]/i,p=pg.test(l),dd=/,?\s*\(?\bdia (\d{1,2})\b\)?/i.exec(l);l=l.replace(pg,'').replace(/,?\s*\(?\bdia \d{1,2}\b\)?/i,'').replace(/^[-•]\s*/,'').trim();
  const q=/^(.+?)\s*[-–—:]\s*(?:R\$\s*)?(\d[\d.,]*)$/.exec(l);if(!q)continue;const v=valor(q[2]),d=dd?+dd[1]:0;if(!(v>0)||v>9999999)continue;
  o.push(gr(a,m,ext?'externa':p?'paga':'prevista',!(d>0&&d<32),q[1].slice(0,70),v,d,3))}
 return o}
function colar(){abre(`<h2>Colar do bloco de notas</h2><p class="mut" style="margin-top:8px">Uma conta por linha, com nome e valor. O nome do mês antes das contas diz de qual mês elas são. Dá para escrever também a data e se está paga:</p><p class="mut">Internet - 120 dia 10<br>Luz - 200 (paga)</p><label>Suas contas<textarea id="nt" rows="8"></textarea></label><div id="pv" class="mut" style="margin-top:10px"></div>${btns('Adicionar')}`);
 let a=[];const v=()=>{a=leNota($('#nt').value);const g={};a.forEach(x=>{const k=x.dia===XT?'Contas externas':NM[+x.dia.slice(5,7)-1]+' '+x.dia.slice(0,4);(g[k]=g[k]||[]).push(x.valor)});$('#pv').innerHTML=Object.entries(g).map(([k,y])=>`<div class="row"><span>${k}: ${y.length} ${y.length===1?'conta':'contas'}</span><b>${R(sum(y,z=>z))}</b></div>`).join('');$('#sv').disabled=!a.length};v();$('#nt').oninput=v;
 $('#sv').onclick=()=>salvar(async()=>{const b=await novas(a);if(!b.length)throw{msg:'Todas essas contas já estão no app.'};const f=await poeContas(b);dl.close();await carregar();avis(`${b.length} ${b.length===1?'conta adicionada':'contas adicionadas'}.`,f)})}
async function praTrafego(b){const x=D.L.find(x=>x.id===b.dataset.i);if(!x)return;b.disabled=true;const v=o=>sb.from('lancamentos').update(o).eq('id',x.id);
 try{ok(await v(pBanco({tipo:'tra',descricao:x.descricao||'Recebimento'})));await carregar();avis('Agora conta na gestão de tráfego.',async()=>{ok(await v({tipo:'gan',descricao:x.descricao}));return 'Voltou para outros ganhos.'})}catch(e){b.disabled=false;avis(falha(e))}}
const poe=async o=>ok(await sb.from('ajustes').update(o).eq('user_id',D.aj.user_id));
function edLim(){if(!D)return;const cs=['Gasolina','Comida na rua',...PCAT];
 abre(`<h2>Meta e limites</h2><p class="mut">Deixe em branco o que não quiser limitar.</p><label>Meta de faturamento por dia<input id="me" inputmode="decimal" value="${br(D.meta)}"></label>${cs.map(c=>`<label>${c}<input data-c="${c}" inputmode="decimal" placeholder="Sem limite" value="${D.lim[c]?br(D.lim[c]):''}"></label>`).join('')}${btns('Salvar')}`);
 $('#sv').onclick=()=>salvar(async()=>{const l={};dl.querySelectorAll('[data-c]').forEach(i=>{const v=valor(i.value.trim());if(v>0)l[i.dataset.c]=v});await poe({meta:valor($('#me').value.trim()),limites:l});dl.close();await carregar();avis('Meta e limites salvos.')})}
function ajustes(){if(!D)return;abre(`<h2>Ajustes</h2><button class="row" data-a="lim"><span>Meta e limites</span></button><label class="ck"><input type="checkbox" id="mtf" ${comTraf?'checked':''}>Mostrar a aba Tráfego</label><div class="sx"><label>Nova senha<input id="ns" type="password" autocomplete="new-password" minlength="8"></label><button class="lk" id="ts">Trocar senha</button></div><p class="msg" id="mg" role="status"></p><div class="sx"><button class="lk" id="sr">Sair da conta</button><br><button class="lk per" id="ac">Apagar minha conta e meus dados</button></div><div class="act"><button class="btn" data-a="x">Fechar</button></div>`);
 const mg=t=>$('#mg').textContent=t;
 $('#mtf').onchange=e=>{comTraf=e.target.checked;try{localStorage.setItem('trafego',comTraf?'1':'0')}catch(x){}render()};
 $('#ts').onclick=async()=>{const s=$('#ns').value;if(s.length<8)return mg('A senha precisa ter pelo menos 8 caracteres.');const r=await sb.auth.updateUser({password:s});mg(r.error?'Não troquei a senha. Saia, entre de novo e tente outra vez.':'Senha trocada.')};
 $('#sr').onclick=async()=>{dl.close();await sb.auth.signOut({scope:'local'});if(demo)sairDemo()};
 $('#ac').onclick=()=>{abre(`<h2>Apagar a conta?</h2><p style="margin-top:10px">Todos os seus lançamentos, compras e ajustes serão apagados. Não dá para desfazer.</p><label>Escreva APAGAR para confirmar<input id="cf" autocomplete="off"></label>${btns('Apagar tudo')}`);$('#sv').onclick=()=>$('#cf').value.trim().toUpperCase()!=='APAGAR'?$('#mg').textContent='Escreva APAGAR para confirmar.':salvar(async()=>{ok(await sb.rpc('apagar_conta'));dl.close();await sb.auth.signOut({scope:'local'});if(demo)sairDemo()})}}

let criar=false;
function entrada(m=''){sai();abriu();D=null;visto='';dl.close();$('#app').hidden=true;tema();const e=$('#ent');e.hidden=false;const C=window.MEU_GIRO,pronto=C?.url&&C?.chave;
 e.innerHTML=`<img src="icone-180.png" alt=""><h1>Meu Giro</h1><p class="mut">Ganhos do Uber e gastos, em gráficos.</p>${pronto?`<div class="seg"><button aria-pressed="${!criar}" data-m="0">Entrar</button><button aria-pressed="${criar}" data-m="1">Criar conta</button></div><form id="fe"><label>E-mail<input id="em" type="email" autocomplete="username" required></label><label>Senha<input id="se" type="password" autocomplete="${criar?'new-password':'current-password'}" minlength="${criar?8:1}" required></label>${criar?'<label>Código de convite<input id="co" autocomplete="off" autocapitalize="none" required></label><p class="mut" style="margin-top:10px">Seus lançamentos ficam guardados na conta de quem administra o app. O app não mostra seus dados a outros usuários, mas o administrador tem acesso ao banco de dados. Você pode apagar tudo nos ajustes.</p>':''}<p class="msg" id="me" role="status">${esc(m)}</p><button class="btn p" id="en">${criar?'Criar conta':'Entrar'}</button>${criar?'':'<p class="mut" style="margin-top:14px">Esqueceu a senha? Fale com quem te convidou.</p>'}</form>`:'<p class="msg">O banco de dados ainda não foi conectado.</p>'}<button class="lk" id="vd" style="margin-top:14px">Ver com dados de exemplo</button>`;
 e.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{criar=b.dataset.m==='1';entrada()});$('#vd').onclick=()=>{demo=true;sb=window.bancoExemplo();$('#dm').hidden=false;mostrar()};
 if(pronto)$('#fe').onsubmit=async v=>{v.preventDefault();const b=$('#en'),mg=t=>$('#me').textContent=t,email=$('#em').value.trim(),password=$('#se').value;b.disabled=true;mg('');
  try{const r=criar?await sb.auth.signUp({email,password,options:{data:{convite:$('#co').value.trim()}}}):await sb.auth.signInWithPassword({email,password});
   if(r.error){const c=r.error.code||'',t=r.error.message||'';mg(/database error|convite/i.test(t)?'Código de convite inválido.':c==='invalid_credentials'||/invalid login/i.test(t)?'E-mail ou senha incorretos.':c==='user_already_exists'||/already registered/i.test(t)?'Esse e-mail já tem conta. Toque em Entrar.':c==='weak_password'?'Escolha uma senha mais forte, com 8 caracteres ou mais.':r.error.status===429||/rate/.test(c)?'Muitas tentativas. Espere um pouco.':'Não deu certo agora. Tente de novo.')}
   else if(criar&&!r.data.session)mg('Conta criada, mas falta liberar o acesso. Fale com quem te convidou.')}catch(x){mg('Sem conexão. Tente de novo.')}b.disabled=false}}
function mostrar(){$('#ent').hidden=true;$('#app').hidden=false;im=12;render();carregar()}
function sairDemo(){demo=false;$('#dm').hidden=true;real()}

document.addEventListener('click',e=>{const f=e.target.closest('[data-cn]');if(f){const n=f.closest('.dn'),j=f.matches('circle')?f:[...n.querySelectorAll('circle')].find(c=>c.dataset.cn===f.dataset.cn);n.querySelectorAll('circle').forEach(c=>c.classList.toggle('on',c===j));n.querySelector('.cv').textContent=f.dataset.cv;n.querySelector('.cn').textContent=f.dataset.cn}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.dia)telaDia(+b.dataset.dia);if(b.dataset.cat)telaCat(b.dataset.cat);
 if(b.dataset.t){const O=ABAS;$('#hero').style.setProperty('--dx',(O.indexOf(b.dataset.t)<O.indexOf(tab)?-60:60)+'px');tab=b.dataset.t;try{localStorage.setItem('aba',tab)}catch(x){}render();scrollTo(0,0)}
 if(b.dataset.tx)ponto(b);const a=b.dataset.a;if(a==='x')dl.close();if(a==='lim')edLim();if(a==='nu')edNu(b.dataset.l);if(a==='nt')lancar(null,b.dataset.k);if(a==='mt')praTrafego(b);if(a==='nc')edConta();if(a==='nx')edConta(null,true);if(a==='cl')colar();if(a==='lb')lembrar(comData());if(a==='cm')copiaMes();if(a==='ec')edConta(acha(b.dataset.i));if(a==='pc')pagar(acha(b.dataset.i));if(a==='dp')despagar(acha(b.dataset.i),b);if(a==='ed')lancar(D.L.find(x=>x.id===b.dataset.i));
 if(b.dataset.cp)navigator.clipboard.writeText(b.dataset.cp).then(()=>b.textContent='Copiado',()=>b.textContent='Segure para copiar')});
const ponto=b=>{b.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');b.closest('section').querySelector('.rd').innerHTML=b.dataset.tx};
document.addEventListener('pointerover',e=>{const b=e.target.closest('[data-tx]');if(b)ponto(b)});
document.addEventListener('input',e=>{if(e.target.id==='bus'){busca=e.target.value;lp()}});
$('#add').onclick=()=>tab==='mensal'?edConta():lancar();$('#cfg').onclick=ajustes;$('#sd').onclick=sairDemo;$('#atu').onclick=carregar;
const muda=n=>{$('#hero').style.setProperty('--dx',n*60+'px');im+=n;$('#aviso').hidden=true;$('#mes').textContent=meses[im].n+' '+String(meses[im].ano).slice(2);$('#ant').disabled=im<=0;$('#prox').disabled=im>=meses.length-1;carregar()};
$('#ant').onclick=()=>muda(-1);$('#prox').onclick=()=>muda(1);
const ro=new ResizeObserver(()=>{const w=$('#ln')?.clientWidth;if(w&&w!==lw){lw=w;linha()}});ro.observe($('#g'));
const livre=()=>!document.hidden&&!dl.open&&!aberta&&document.activeElement?.id!=='bus';
setInterval(()=>{if(D&&livre())carregar()},60000);document.addEventListener('visibilitychange',()=>{if(D&&livre())carregar()});
let cli,uid;
function real(){const C=window.MEU_GIRO;if(!(C?.url&&C?.chave))return entrada();
 if(!cli){cli=window.supabase.createClient(C.url,C.chave);cli.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{if(demo)return;const n=s?.user?.id;if(n&&n!==uid){uid=n;sb=cli;mostrar()}else if(!n){uid=null;sb=cli;entrada()}},0))}
 else cli.auth.getSession().then(({data})=>{sb=cli;uid=data.session?.user?.id;uid?mostrar():entrada()})}
real();
}

'use strict';
// Monta o evento no próprio aparelho, com o que veio depois do # do endereço. Nada é enviado para o servidor.
const $=s=>document.querySelector(s),p2=n=>String(n).padStart(2,'0'),R=n=>'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
let L=[];try{L=JSON.parse(decodeURIComponent(location.hash.slice(1))).filter(x=>typeof x.n==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&x.v>0&&x.a>=0&&x.a<10&&x.r>=1&&x.r<=12)}catch(e){}
const dt=d=>`${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}`,dia=(x,m=0)=>{const d=new Date(x.d+'T09:00');d.setDate(d.getDate()-m);return d};
// Dias 29 a 31: usa o último dia que existir no mês.
const regra=(x,d)=>{const n=d.getDate();return x.r>1?'RRULE:FREQ=MONTHLY;COUNT='+x.r+(n>28?';BYMONTHDAY='+Array.from({length:n-27},(_,i)=>28+i).join(',')+';BYSETPOS=-1':''):''};
const lim=t=>t.replace(/[\r\n]+/g,' ').replace(/([\\;,])/g,'\\$1'),cod=t=>{let h=5381;for(const c of t)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
// Linhas do arquivo têm no máximo 75 bytes.
const dobra=l=>{let o='',n=0;for(const c of l){const b=new TextEncoder().encode(c).length;if(n+b>73){o+='\r\n ';n=1}o+=c;n+=b}return o};
const al=(g,t)=>['BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:'+g,'DESCRIPTION:'+t,'END:VALARM'];
const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Meu Giro//PT-BR','CALSCALE:GREGORIAN',...L.flatMap(x=>{const d=dia(x),t=lim(`Pagar ${x.n} - ${R(x.v)}`);return['BEGIN:VEVENT',`UID:${cod(x.n)}-${dt(d)}@meu-giro`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),`DTSTART:${dt(d)}T090000`,`DTEND:${dt(d)}T093000`,regra(x,d),'SUMMARY:'+t,'DESCRIPTION:'+lim('Conta do controle mensal do Meu Giro.'),...(x.a?al(`-P${x.a}D`,t):[]),...al('PT0S',t),'END:VEVENT'].filter(Boolean)}),'END:VCALENDAR'].map(dobra).join('\r\n')+'\r\n';
// No Google Agenda o link não aceita alarme, então o evento fica no dia do aviso.
const google=x=>{const h=new Date();let d=dia(x,x.a);if(d<=h)d=dia(x);const r=regra(x,d),q=new URLSearchParams({action:'TEMPLATE',text:`Pagar ${x.n} - ${R(x.v)} (vence ${x.d.slice(8)}/${x.d.slice(5,7)})`,dates:`${dt(d)}T090000/${dt(d)}T093000`});if(r)q.set('recur',r);return'https://calendar.google.com/calendar/render?'+q};
if(!L.length){$('#t').textContent='Nenhum lembrete aqui';$('#p').textContent='Volte ao Meu Giro e toque em Criar de novo.'}
else{const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),um=L.length===1;$('#t').textContent=um?'Criar lembrete':`Criar ${L.length} lembretes`;$('#p').textContent='O aviso toca às 9h.';
 L.forEach(x=>{const e=document.createElement('div'),s=document.createElement('span'),m=document.createElement('span'),b=document.createElement('b'),g=document.createElement('a');e.className='day row';s.textContent=x.n;m.className='mut';m.textContent=`Vence ${x.d.slice(8)}/${x.d.slice(5,7)} · ${x.a?`${x.a} ${x.a===1?'dia':'dias'} antes e no dia`:'no dia'}`;g.className='lk';g.textContent='Usar o Google Agenda';g.href=google(x);g.rel='noreferrer';g.style.display='block';b.textContent=R(x.v);s.append(m,g);e.append(s,b);$('#l').append(e)});
 const c=$('#c');c.hidden=false;if(ios)c.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics);else{c.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));c.download='lembretes-meu-giro.ics'}
 $('#q').textContent=(ios?'Toque em Adicionar na tela do Calendário. ':'Abra o arquivo baixado para adicionar. ')+'Depois é só voltar ao Meu Giro.'}
window.ICS=ics;

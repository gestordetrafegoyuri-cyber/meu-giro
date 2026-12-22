// Banco de mentira, só na memória, com dados inventados. Serve para mostrar o app sem conta.
window.bancoExemplo=()=>{
 const u='exemplo',id=()=>crypto.randomUUID(),h=new Date(),p=n=>String(n).padStart(2,'0'),T={lancamentos:[],compras:[],regras:[],ajustes:[{user_id:u,meta:400,limites:{'Gasolina':900,'Alimentação':350},somar_nubank:true,chave:id()}]};
 for(let m=0;m<2;m++)for(let d=1;d<=(m?28:h.getDate());d++){const a=new Date(h.getFullYear(),h.getMonth()-m,d),dia=`${a.getFullYear()}-${p(a.getMonth()+1)}-${p(d)}`,k=(d*37+m*11)%23,add=(tipo,valor,descricao='')=>T.lancamentos.push({id:id(),user_id:u,dia,tipo,valor,descricao,criado_em:a.toISOString()});
  if(a.getDay()){add('fat',280+k*11);add('cor',14+k%9);add('gas',45+k%4*10);if(k%3)add('rua',12+k,'Almoço')}
  if(d%4===1)add('pes',30+k*6,['Farmácia','Lazer no parque','Presente','Conta de internet'][d%16>>2]);if(d===5)add('gan',900,'Serviço extra')}
 [['POSTO EXEMPLO',60,'Gasolina'],['MERCADO MODELO',84.9,'Mercado'],['LOJA DE TESTE',39.9,'Compras online']].forEach(([loja,valor,categoria],i)=>T.compras.push({id:id(),user_id:u,quando:new Date(h-i*36e5).toISOString(),loja,valor,categoria,situacao:'OK',texto:''}));
 const from=t=>{let f=[],op='s',o,um=false,ord;const q={select:()=>q,gte:(c,v)=>(f.push(x=>x[c]>=v),q),lte:(c,v)=>(f.push(x=>x[c]<=v),q),lt:(c,v)=>(f.push(x=>x[c]<v),q),eq:(c,v)=>(f.push(x=>x[c]===v),q),order:c=>(ord=c,q),single:()=>(um=true,q),insert:x=>(op='i',o=x,q),upsert:x=>(op='i',o=x,q),update:x=>(op='u',o=x,q),delete:()=>(op='d',q),
  then:(s,e)=>Promise.resolve().then(()=>{let r;if(op==='i'){r=[{id:id(),user_id:u,criado_em:new Date().toISOString(),...o}];T[t].push(...r)}else{r=T[t].filter(x=>f.every(g=>g(x)));if(op==='u')r.forEach(x=>Object.assign(x,o));if(op==='d')T[t]=T[t].filter(x=>!r.includes(x))}if(ord)r=[...r].sort((a,b)=>a[ord]<b[ord]?-1:1);r=structuredClone(r);return{data:um?r[0]:r,error:null}}).then(s,e)};return q};
 return{from,rpc:async()=>({data:null,error:null}),auth:{signOut:async()=>({}),updateUser:async()=>({error:null})}};
};

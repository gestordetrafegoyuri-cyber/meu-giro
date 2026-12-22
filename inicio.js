// Se o app recarregou para se atualizar, a abertura continua de onde estava em vez de recomeçar.
try{const p=+sessionStorage.getItem('abertura')||0;sessionStorage.removeItem('abertura');if(p>0&&p<6000){window.ABERTURA=p;document.documentElement.style.setProperty('--ja',-p+'ms')}}catch(e){}

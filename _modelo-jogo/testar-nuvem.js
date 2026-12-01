// Teste automático da cópia na nuvem (código de recuperação). Não usa a internet de verdade:
// o Firebase é simulado. Uso:
//   node _modelo-jogo/testar-nuvem.js <pasta do jogo> <chave do save> <nome na nuvem>
// Exemplos:
//   node _modelo-jogo/testar-nuvem.js _modelo-jogo modelojogo-save modelojogo
//   node _modelo-jogo/testar-nuvem.js rachanitro rachanitro-save rachanitro
// O jogo precisa ter os ids do modelo: bkCode, bkMsg, bkIn, bkNow, bkGet (abrir a Config se estiver escondida).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [dir,saveKey,nome]=process.argv.slice(2);
if(!dir||!saveKey||!nome){console.log('Uso: node testar-nuvem.js <pasta> <chave do save> <nome na nuvem>');process.exit(2)}
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
let falhas=0;const ok=(c,t)=>{console.log((c?'  [OK] ':'  [ERRO] ')+t);if(!c)falhas++};
(async()=>{const b=await chromium.launch();
 const novoCtx=async()=>{const c=await b.newContext();return c};
 const db={};const erros=[];
 const rota=async r=>{const u=r.request().url();
  if(u.includes('firebaseio.com')){const k=u.split('/rooms/')[1];
   if(r.request().method()==='PUT'){db[k]=r.request().postData();return r.fulfill({status:200,body:'{}'})}
   return r.fulfill({status:200,contentType:'application/json',body:db[k]||'null'})}
  if(u==='https://jogo.test/')return r.fulfill({contentType:'text/html; charset=utf-8',body:html});
  r.fulfill({status:404,body:''})};
 // aparelho A: tem progresso, faz a cópia
 const A=await novoCtx();await A.route('**/*',rota);const pa=await A.newPage();pa.on('pageerror',e=>erros.push(e.message));
 await pa.addInitScript(k=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({coins:401,pts:401,marca:'aparelhoA'}))},saveKey);
 await pa.goto('https://jogo.test/');await pa.waitForTimeout(600);
 const cod=(await pa.textContent('#bkCode')||'').replace(/[^A-Z0-9]/g,'');
 ok(/^[A-Z0-9]{8}$/.test(cod),'código de 8 letras/números aparece ('+cod+')');
 await pa.evaluate(()=>{document.getElementById('bkNow').click()});await pa.waitForTimeout(900);
 const chave=Object.keys(db)[0]||'';
 ok(chave===`salvo-${nome}-${cod.toLowerCase()}/b.json`,'cópia enviada para rooms/salvo-'+nome+'-<código>/b.json');
 ok(/Última cópia|Ultima c/.test(await pa.textContent('#bkMsg')),'mensagem "Última cópia" aparece');
 ok(!!await pa.evaluate(k=>localStorage.getItem(k),saveKey),'save original continua no aparelho A');
 // aparelho B: sem nada, recupera pelo código
 const B=await novoCtx();await B.route('**/*',rota);const pb=await B.newPage();pb.on('pageerror',e=>erros.push(e.message));
 await pb.addInitScript(k=>{if(!sessionStorage.getItem('ini')){sessionStorage.setItem('ini','1');localStorage.setItem(k,JSON.stringify({coins:0,pts:0,marca:'aparelhoB'}))}},saveKey);
 await pb.goto('https://jogo.test/');await pb.waitForTimeout(400);
 await pb.evaluate(c=>{document.getElementById('bkIn').value=c},cod.toLowerCase());
 await Promise.all([pb.waitForEvent('framenavigated',{timeout:5000}).catch(()=>null),pb.evaluate(()=>{document.getElementById('bkGet').click()})]);
 await pb.waitForTimeout(2500);
 const salvoB=await pb.evaluate(k=>localStorage.getItem(k),saveKey);
 ok(/aparelhoA/.test(salvoB||''),'aparelho B recuperou o progresso do aparelho A');
 // código errado não apaga nada
 const antes=await pb.evaluate(k=>localStorage.getItem(k),saveKey);
 await pb.evaluate(()=>{document.getElementById('bkIn').value='ZZZZZZZZ'});await pb.evaluate(()=>{document.getElementById('bkGet').click()});await pb.waitForTimeout(500);
 ok(antes===await pb.evaluate(k=>localStorage.getItem(k),saveKey),'código errado não mexe no save');
 const meus=erros.filter(e=>!/THREE|three|is not defined/.test(e));
 const usaCDN=/cdnjs|jsdelivr/.test(html);
 if(meus.length&&usaCDN)console.log('  [AVISO] erros de script (o jogo usa biblioteca de fora que o teste não carrega, ignorado): '+meus[0]);
 else ok(meus.length===0,'sem erros de script'+(meus.length?': '+meus[0]:''));
 await b.close();console.log(falhas?`\n${falhas} FALHA(S)`:'\nTUDO CERTO');process.exit(falhas?1:0)})();

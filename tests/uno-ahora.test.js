const PW = (() => { try { return require('playwright'); } catch(e){ return require('/home/claude/.npm-global/lib/node_modules/playwright'); } })();
const {chromium} = PW;
const http=require('http'),fs=require('fs'),path=require('path');
fs.mkdirSync(__dirname+'/shots',{recursive:true});
const DIR=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);
 if(u==='/config.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end('window.FIBRA_CONFIG={url:"",key:""};');}
 const f=path.join(DIR,u==='/'?'index.html':u); if(fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f));} else {res.writeHead(404);res.end();}});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1;};
const ST=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('fibra-state-v1')));
server.listen(8799,async()=>{
 const b=await chromium.launch(); const errors=[];
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',deviceScaleFactor:2}); const p=await ctx.newPage(); p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install({time:new Date('2026-10-28T10:00:00-05:00')});
 await p.goto('http://localhost:8799/'); await p.waitForTimeout(300);
 const one=p.locator('[data-onepick]');
 ok(await one.count()===1,'botón "Hacer uno ahora" visible');
 ok(/Hacer uno ahora\s+Elige entre 5 · (\d+ a \d+|unos \d+) min/.test(await one.innerText()),'texto del botón: '+await one.innerText());
 await p.screenshot({path:__dirname+'/shots/uno_hoy.png'});
 // abre 5 opciones: las 5 de hoy (nada hecho todavía)
 await one.click(); await p.waitForTimeout(350);
 ok(await p.locator('#sheet .pickc').count()===5 && await p.locator('#sheet .pickc.xt').count()===0,'5 tarjetas, todas de hoy');
 ok(await p.locator('#sheet .pickc svg.ill').count()===5,'cada tarjeta con su dibujo');
 const f1=await p.locator('#sheet [data-pickart]').first().innerHTML(); await p.waitForTimeout(400);
 ok(f1!==await p.locator('#sheet [data-pickart]').first().innerHTML(),'los dibujos se mueven');
 await p.screenshot({path:__dirname+'/shots/uno_elegir.png'}); await p.emulateMedia({colorScheme:'dark'}); await p.waitForTimeout(150); await p.screenshot({path:__dirname+'/shots/uno_elegir_dark.png'}); await p.emulateMedia({colorScheme:'light'});
 // elige la tercera, no la primera
 const pick=await p.locator('#sheet .pickc').nth(2).getAttribute('data-onego');
 await p.locator('#sheet .pickc').nth(2).click(); await p.waitForTimeout(300);
 ok(/Solo este ejercicio/.test(await p.locator('#flow').innerText()),'la hoja dice que es solo este');
 ok(!/siguiente|seguir/i.test(await p.locator('#flow [data-done]').first().innerText()),'el botón de hecho no habla de seguir');
 await p.locator('#flow [data-done]').first().click(); await p.waitForTimeout(450);
 ok(!/\+/.test(await p.locator('#toast').innerText()),'aviso sin puntos: '+await p.locator('#toast').innerText());
 let st=await ST(p); ok(st.logs['2026-10-28'].done[pick]===true && !(st.logs['2026-10-28'].extra||[]).length,'quedó marcado el que eligió, sin ser extra');
 ok(!(await p.locator('#flow').count()) || !(await p.locator('#flow').isVisible()),'volvió a Hoy sin abrir el siguiente');
 // ahora: 4 pendientes de hoy + 1 de otra sesión
 await p.locator('[data-onepick]').click(); await p.waitForTimeout(350);
 ok(await p.locator('#sheet .pickc').count()===5 && await p.locator('#sheet .pickc.xt').count()===1,'4 de hoy y 1 de otra sesión');
 ok(!(await p.locator('#sheet .pickc').evaluateAll(els=>els.map(e=>e.dataset.onego))).includes(pick),'ya no ofrece el que hizo');
 const other=await p.locator('#sheet .pickc.xt').getAttribute('data-onego');
 ok(/Extra/.test(await p.locator('#sheet .pickc.xt').innerText()),'la de otra sesión dice Extra');
 await p.locator('#sheet .pickc.xt').click(); await p.waitForTimeout(300);
 await p.locator('#flow [data-done]').first().click(); await p.waitForTimeout(450);
 st=await ST(p); ok(st.logs['2026-10-28'].done[other]===true && st.logs['2026-10-28'].extra.includes(other),'el de otra sesión queda hecho como extra de hoy');
 ok(await p.locator('.ex.on',{hasText:'Extra'}).count()===1,'y se ve en la lista de Hoy como Extra');
 // "Ahora no" cierra sin hacer nada
 await p.locator('[data-onepick]').click(); await p.waitForTimeout(300);
 await p.locator('#sheet [data-close]').last().click(); await p.waitForTimeout(400);
 st=await ST(p); ok(Object.values(st.logs['2026-10-28'].done).filter(Boolean).length===2,'Ahora no no marca nada');
 // flujo normal sigue encadenando
 await p.locator('[data-start]').click(); await p.waitForTimeout(250);
 const cur=(await p.locator('#flow').innerText()).match(/Ejercicio (\d+) de/)[1];
 await p.locator('#flow [data-done]').first().click(); await p.waitForTimeout(300);
 const after=((await p.locator('#flow').innerText()).match(/Ejercicio (\d+) de/)||[])[1];
 ok(after && after!==cur,'la sesión normal sigue pasando al siguiente');
 ok(errors.length===0,'no errors '+errors.join(';'));
 await b.close(); server.close();
});

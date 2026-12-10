const L=require('/workspace/healngun-western-demo/v17/test/lib.js');
(async()=>{ const A=await L.launch({vp:{width:844,height:390}}); const pg=A.pg; const e=[]; pg.on('pageerror',x=>e.push(x.message+' | '+(x.stack||'').split('\n')[1])); await pg.reload(); await new Promise(r=>setTimeout(r,1500)); console.log(e.join('\n')); await A.br.close(); })();

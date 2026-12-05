// v18: 캐릭터 11명 줄 세우기 (chImg 큰 그림) → PNG. 사용: node restyle_lineup.js <index.html> <out.png>
const puppeteer=require('puppeteer-core'), fs=require('fs');
(async()=>{ const [src,out]=process.argv.slice(2);
  const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu']});
  const pg=await br.newPage(); await pg.setViewport({width:844,height:390,deviceScaleFactor:2});
  await pg.goto('file://'+src); await new Promise(r=>setTimeout(r,900));
  const urls=await pg.evaluate(()=>{ const C=window.__ch; return C.CH_IDS.map(id=>({id,n:C.chById(id).short,u:C.chImg(id,true)})); });
  await pg.setContent('<body style="margin:0;background:#cbbf8e;display:flex;flex-wrap:wrap;width:1100px">'+urls.map(q=>'<div style="width:100px;text-align:center;font:bold 14px sans-serif"><img src="'+q.u+'" style="width:96px;height:110px"><br>'+q.n+'</div>').join('')+'</body>');
  await new Promise(r=>setTimeout(r,300)); await pg.setViewport({width:1100,height:140,deviceScaleFactor:1});
  await pg.screenshot({path:out}); await br.close(); console.log('OK',out,urls.length);
})();

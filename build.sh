#!/bin/sh
# v10: PeerJS(MIT) 를 별도 <script> 로 인라인 + 게임 본문(IIFE). 결과: index.html 한 파일
cd "$(dirname "$0")/src" && cat p1.html p2.js p3.js p4.js pc.js p5.js pch.js p6.js pm.js pg.js pw0.js pw.js phit.js pe0.js pe.js ps.js p8.js pn.js pt.js pvs.js pp.js pst.js pj.js pwild.js pgear.js pcave.js pboss.js ponb.js pwide.js pui.js paw.js pterr.js pjo.js pjo2.js pyn.js proad.js pbob.js pwmap.js ptown.js pact1.js pa2.js pa3.js pbrawl.js pvol3d.js pcolor3.js pcatpal.js pcatpalc.js pcatpald.js puiv5b.js p7.js > ../index.html && python3 - <<'PY'
import re
s=open('../index.html').read()
lib=open('../vendor/peerjs.min.js').read()
lib=re.sub(r'\n?//# sourceMappingURL=\S+\s*$','',lib.rstrip())+'\n'
lic=open('../vendor/LICENSE-peerjs').read().strip()
assert '</script' not in lib.lower()
blk='<script id="peerjs-lib">\n/*! PeerJS 1.5.4 — https://peerjs.com\n'+lic.replace('*/','* /')+'\n*/\n'+lib+'</script>\n'
i=s.index('\n<script>\n(()=>{'); s=s[:i+1]+blk+s[i+1:]
open('../index.html','w').write(s)
m=re.search(r'\n<script>\n(.*)</script>',s,re.S); open('/tmp/v8.js','w').write(m.group(1))
open('/tmp/v8lib.js','w').write(lib)
PY
node --check /tmp/v8.js && node --check /tmp/v8lib.js && echo BUILD_OK

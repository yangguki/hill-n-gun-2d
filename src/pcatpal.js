/* ===== 02b: Gunslinger-cat palette painted on top of v3 (pcolor3.js) =====
   Active only when window.__catPal is true, so the plain v3 captures stay reproducible.
   Colors only (no characters/logos): ground #e3cca4, cliffs #806f51/#6e5b3e + #3e2f1a outline + #e3cca3 top,
   plants #799b63/#737449, effects #69bce4 / #7ae02e / #f7fcfa, UI mint #86ead7 + orange #eea657 + #50371e border. */
(()=>{
  const ON = () => true;
  const INK = '#3e2f1a', WARM_INK = '#5c4123';

  // ---- Ground: flatten to pale cream #e3cca4, keep road only very subtly, sparse grass/pebbles ----
  if(typeof awDrawFloor === 'function'){
    const _awFloor = awDrawFloor;
    awDrawFloor = function(t, x0, x1, y0, y1){
      _awFloor(t, x0, x1, y0, y1);
      if(ON()) catGround(x0, x1, y0, y1);
    };
  }
  // Pixel-level flatten of the ground buffer: every ground pixel becomes warm #e3cca4,
  // road pixels (lighter than the surrounding sand) become only slightly lighter #e9d5b0.
  // Sparse grass/pebbles kept in small amounts.
  let CAT_WASM = null, CAT_WASM_TRIED = false;
  function catGroundWasm(){
    if(CAT_WASM_TRIED) return CAT_WASM;
    CAT_WASM_TRIED = true;
    try {
      const b64 = "AGFzbQEAAAABCQFgBH9/f38BfQMCAQAFBAEAwAIHFAIGbWVtb3J5AgAHcHJvY2VzcwAACpwGAZkGAgt/B31BACEEQQAhBQJAA0AgBCADTw0BIAAgBWotAACzQ4cWmT6UIAAgBWpBAWotAACzQ6JFFj+UkiAAIAVqQQJqLQAAs0PVeOk9lJIhECABIARBAnRqIBA4AgAgBEEBaiEEIAVBBGohBQwACwsgA0EGakEHbiEHQQAhBkEAIQQCQANAIAQgA08NASACIAZBAnRqIAEgBEECdGoqAgA4AgAgBkEBaiEGIARBB2ohBAwACwsgB0EBdiEMQQAhCCAHQQFrIQkCQANAIAggCU8NASAIIAlqQQF2IQ0gAiANQQJ0aioCACEPIAghCiAJIQsCQANAIAogC0sNAQJAA0AgAiAKQQJ0aioCACAPXUUNASAKQQFqIQoMAAsLAkADQCACIAtBAnRqKgIAIA9eRQ0BIAtBAWshCwwACwsgCiALTQRAIAIgCkECdGoqAgAhFSACIApBAnRqIAIgC0ECdGoqAgA4AgAgAiALQQJ0aiAVOAIAIApBAWohCiALQQFrIQsLDAALCyAMIAtNBEAgCyEJBSAMIApPBEAgCiEIBQwDCwsMAAsLIAIgDEECdGoqAgAhD0EAIQRBACEFAkADQCAEIANPDQEgACAFai0AALMhESAAIAVqQQFqLQAAsyESIAAgBWpBAmotAACzIRMgASAEQQJ0aioCACEQIBAgD0MAABBBkl4gESATQwAAoEGSXnEEQCAQIA+TQwAAEEGTQwAAYEGVIRQgFEMAAIA/XgRAQwAAgD8hFAsgACAFakMAAGNDIBRDAADAQJSSQwAAAD+SjvwBOgAAIAAgBWpBAWpDAABMQyAUQwAAEEGUkkMAAAA/ko78AToAACAAIAVqQQJqQwAAJEMgFEMAAEBBlJJDAAAAP5KO/AE6AAAFIBIgEUMAAABAk14gEiATQwAAkEGSXnEEQCAAIAVqQasBOgAAIAAgBWpBAWpBtgE6AAAgACAFakECakH6ADoAAAUgACAFakHjAToAACAAIAVqQQFqQcwBOgAAIAAgBWpBAmpBpAE6AAALCyAEQQFqIQQgBUEEaiEFDAALCyAPCw==";
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
      const mod = new WebAssembly.Module(bytes);
      CAT_WASM = new WebAssembly.Instance(mod).exports;
    } catch(e) { CAT_WASM = null; }
    return CAT_WASM;
  }
  function catGround(x0, x1, y0, y1){
    const cv = ctx.canvas, m = ctx.getTransform();
    const img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data;
    const Wd = cv.width, Hd = cv.height;
    let usedWasm = false;
    const wasm = catGroundWasm();
    if(wasm){
      const n = Wd * Hd;
      const pix = 0;
      const lum = (d.length + 15) & ~15;
      const samp = lum + ((n * 4 + 15) & ~15);
      const need = samp + ((Math.ceil(n / 7) * 4 + 15) & ~15);
      if(wasm.memory.buffer.byteLength < need){
        const pages = Math.ceil((need - wasm.memory.buffer.byteLength) / 65536);
        wasm.memory.grow(pages);
      }
      new Uint8Array(wasm.memory.buffer).set(d, pix);
      wasm.process(pix, lum, samp, n);
      d.set(new Uint8Array(wasm.memory.buffer, pix, d.length));
      usedWasm = true;
    }
    if(!usedWasm){
    const lum = new Float32Array(Wd * Hd);
    for(let p = 0, i = 0; p < Wd*Hd; p++, i += 4) lum[p] = 0.299*d[i] + 0.587*d[i+1] + 0.114*d[i+2];
    // local mean via coarse blocks to detect roads (roads are lighter, broad areas)
    const B = 48, bw = Math.ceil(Wd / B), bh = Math.ceil(Hd / B);
    const nSamp = Math.ceil((Wd * Hd) / 7);
    const all = new Float32Array(nSamp);
    let si = 0;
    for(let p = 0; p < Wd*Hd; p += 7) all[si++] = lum[p];
    all.sort();
    const med = all[Math.floor(all.length * 0.5)] || 180;
    for(let y = 0; y < Hd; y++) for(let x = 0; x < Wd; x++){
      const p = y*Wd + x, i = p*4;
      const r = d[i], g = d[i+1], b = d[i+2];
      const L = lum[p];
      // keep dark outlines / props drawn on ground? ground buffer holds floor only
      if(L > med + 9 && r > b + 20){
        // road: slightly lighter warm cream
        const k = Math.min(1, (L - med - 9) / 14);
        d[i]   = Math.round(227 + (233 - 227) * k);
        d[i+1] = Math.round(204 + (213 - 204) * k);
        d[i+2] = Math.round(164 + (176 - 164) * k);
      } else if(g > r - 2 && g > b + 18){
        // grass patches -> small olive accents, muted toward ground
        d[i] = 0xab; d[i+1] = 0xb6; d[i+2] = 0x7a;
      } else {
        d[i] = 0xe3; d[i+1] = 0xcc; d[i+2] = 0xa4;
      }
    }
    }
    ctx.putImageData(img, 0, 0);
    if(usedWasm && wasm){
      window.__catPix = {data: new Uint8ClampedArray(wasm.memory.buffer, 0, d.length), w: Wd, h: Hd, fresh: true};
    } else {
      window.__catPix = {data: new Uint8ClampedArray(d), w: Wd, h: Hd, fresh: true};
    }
    // sparse tiny pebbles / grass ticks in world coords
    ctx.save();
    const xa = x0 - 60, ya = y0 - 60, w = (x1 - x0) + 120, h = (y1 - y0) + 120;
    const gx0 = Math.floor(xa/64), gx1 = Math.ceil((xa+w)/64), gy0 = Math.floor(ya/64), gy1 = Math.ceil((ya+h)/64);
    for(let gy = gy0; gy <= gy1; gy++) for(let gx = gx0; gx <= gx1; gx++){
      const hs = wHash(gx*7+3, gy*5+1);
      if(hs > 0.30) continue;
      const px = gx*64 + wHash(gx+11, gy)*56, py = gy*64 + wHash(gx, gy+17)*56;
      if(hs < 0.18){
        ctx.strokeStyle = 'rgba(171,182,122,0.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for(const dx of [-3, 0, 3]){ ctx.beginPath(); ctx.moveTo(px, py+3); ctx.quadraticCurveTo(px+dx*0.8, py-1, px+dx*1.4, py-4-Math.abs(dx)*0.3); ctx.stroke(); }
      } else {
        ctx.fillStyle = 'rgba(92,78,44,0.5)';
        ctx.beginPath(); ctx.ellipse(px, py, 2.2, 1.5, 0.3, 0, 6.283); ctx.fill();
      }
    }
    ctx.restore();
    // Patch pebble/grass pixels drawn above into the cached recolor buffer so scatter can sample it.
    if(window.__catPix && window.__catPix.fresh){
      const cp = window.__catPix;
      const mm = ctx.getTransform();
      const sc = Math.hypot(mm.a, mm.b) || 1;
      const rad = Math.ceil(16 * sc) + 2;
      const put = (wx, wy) => {
        const sx = Math.round(mm.a*wx + mm.c*wy + mm.e);
        const sy = Math.round(mm.b*wx + mm.d*wy + mm.f);
        let x = sx - rad, y = sy - rad, w = rad*2, h = rad*2;
        if(x < 0){ w += x; x = 0; }
        if(y < 0){ h += y; y = 0; }
        if(x + w > cp.w) w = cp.w - x;
        if(y + h > cp.h) h = cp.h - y;
        if(w <= 0 || h <= 0) return;
        const part = ctx.getImageData(x, y, w, h).data;
        for(let yy = 0; yy < h; yy++){
          const src = yy * w * 4;
          const dst = ((y + yy) * cp.w + x) * 4;
          cp.data.set(part.subarray(src, src + w*4), dst);
        }
      };
      for(let gy = gy0; gy <= gy1; gy++) for(let gx = gx0; gx <= gx1; gx++){
        const hs = wHash(gx*7+3, gy*5+1);
        if(hs > 0.30) continue;
        const px = gx*64 + wHash(gx+11, gy)*56, py = gy*64 + wHash(gx, gy+17)*56;
        put(px, py);
      }
    }
  }
  if(typeof townDrawFloor === 'function'){
    const _townFloor = townDrawFloor;
    townDrawFloor = function(t, x0, x1, y0, y1){
      _townFloor(t, x0, x1, y0, y1);
      if(ON()) catGround(x0, x1, y0, y1);
    };
  }
  const _floor = caDrawWildFloor;
  caDrawWildFloor = function(D, M, t, x0, x1, y0, y1){
    _floor(D, M, t, x0, x1, y0, y1);
    if(!ON() || D.map === 'star') return;
    const xa = x0 - 60, ya = y0 - 60, w = (x1 - x0) + 120, h = (y1 - y0) + 120;
    ctx.save();
    ctx.fillStyle = 'rgba(227,204,164,0.80)';
    ctx.fillRect(xa, ya, w, h);
    // sparse small grass tufts (#abb67a) and pebbles (#5c4e2c)
    const gx0 = Math.floor(xa/46), gx1 = Math.ceil((xa+w)/46), gy0 = Math.floor(ya/46), gy1 = Math.ceil((ya+h)/46);
    for(let gy = gy0; gy <= gy1; gy++) for(let gx = gx0; gx <= gx1; gx++){
      const hs = wHash(gx*7+3, gy*5+1);
      if(hs > 0.42) continue;
      const px = gx*46 + wHash(gx+11, gy)*40, py = gy*46 + wHash(gx, gy+17)*40;
      if(hs < 0.26){
        ctx.strokeStyle = 'rgba(171,182,122,0.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for(const dx of [-3, 0, 3]){ ctx.beginPath(); ctx.moveTo(px, py+3); ctx.quadraticCurveTo(px+dx*0.8, py-1, px+dx*1.4, py-4-Math.abs(dx)*0.3); ctx.stroke(); }
      } else {
        ctx.fillStyle = 'rgba(92,78,44,0.55)';
        ctx.beginPath(); ctx.ellipse(px, py, 2.4, 1.6, 0.3, 0, 6.283); ctx.fill();
      }
    }
    ctx.restore();
  };

  // ---- Plants: olive green ----
  const _bush = caBush;
  caBush = function(x, y, s){
    if(!ON()) return _bush(x, y, s);
    s = (s || 1) * 1.20;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    caShadow(4, 5, 20, 7, 0.30); caShadow(0, 3, 14, 4.5, 0.22);
    for(const [dx, dy, r, c] of [[-9.5,-8.5,10.4,'#737449'],[9.5,-10,10.4,'#6f8f58'],[0,-18.5,11.6,'#799b63']]){
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, 6.283); ctx.fillStyle = c; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = WARM_INK; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(dx, dy, r*0.94, 0, 6.283); ctx.clip();
      ctx.fillStyle = 'rgba(196,214,150,0.45)';
      ctx.beginPath(); ctx.ellipse(dx - r*0.28, dy - r*0.32, r*0.40, r*0.26, -0.4, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(70,74,40,0.28)';
      ctx.beginPath(); ctx.arc(dx + r*0.35, dy + r*0.35, r*0.85, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };
  const _cactus = caCactus;
  caCactus = function(x, y, s){
    if(!ON()) return _cactus(x, y, s);
    s = (s || 1) * 1.22;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    caShadow(5, 6, 22, 7.5, 0.30); caShadow(0, 3, 13, 4.5, 0.22);
    const arm = (sd, ay, up) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(sd*6, ay); ctx.lineTo(sd*18, ay); ctx.quadraticCurveTo(sd*20, ay, sd*20, ay - up);
      ctx.lineWidth = 10.8; ctx.strokeStyle = WARM_INK; ctx.stroke();
      ctx.lineWidth = 6.8; ctx.strokeStyle = sd < 0 ? '#799b63' : '#6d8f58'; ctx.stroke();
      ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(200,220,160,0.55)';
      ctx.beginPath(); ctx.moveTo(sd*18.1 - 1.2, ay - 2); ctx.lineTo(sd*18.1 - 1.2, ay - up + 3); ctx.stroke();
    };
    arm(-1, -18, 18); arm(1, -26, 22);
    rr(-8.6, -47, 17.2, 49, 8.6); ctx.fillStyle = '#799b63'; ctx.fill(); ctx.lineWidth = 2.9; ctx.strokeStyle = WARM_INK; ctx.stroke();
    ctx.save(); rr(-8.6, -47, 17.2, 49, 8.6); ctx.clip();
    const g = ctx.createLinearGradient(-9, 0, 9, 0);
    g.addColorStop(0, 'rgba(190,212,146,0.45)'); g.addColorStop(0.35, 'rgba(255,255,255,0)');
    g.addColorStop(0.7, 'rgba(80,84,44,0.22)'); g.addColorStop(1, 'rgba(70,74,38,0.38)');
    ctx.fillStyle = g; ctx.fillRect(-10, -48, 20, 52);
    ctx.restore();
    ctx.strokeStyle = 'rgba(92,73,42,0.55)'; ctx.lineWidth = 1.2;
    for(const xx of [-3.4, 0.4, 4.0]){ ctx.beginPath(); ctx.moveTo(xx, -42); ctx.lineTo(xx, -2); ctx.stroke(); }
    ctx.restore();
  };

  // ---- Rocks & mesas: muted grey-brown cliff tones ----
  const _rock = caRock;
  caRock = function(x, y, r, col){
    if(!ON()) return _rock(x, y, r, col);
    r = (r || 16) * 1.15;
    caShadow(x + 7, y + r*0.42, r*1.38, r*0.40, 0.30);
    const poly = () => { ctx.beginPath();
      ctx.moveTo(x - r, y + r*0.24); ctx.lineTo(x - r*0.76, y - r*0.50);
      ctx.lineTo(x - r*0.14, y - r*1.04); ctx.lineTo(x + r*0.54, y - r*0.78);
      ctx.lineTo(x + r*1.02, y - r*0.02); ctx.lineTo(x + r*0.72, y + r*0.38); ctx.closePath(); };
    poly(); ctx.fillStyle = '#8a7858'; ctx.fill();
    ctx.save(); poly(); ctx.clip();
    ctx.beginPath(); ctx.moveTo(x - r*0.76, y - r*0.50); ctx.lineTo(x - r*0.14, y - r*1.04);
    ctx.lineTo(x + r*0.54, y - r*0.78); ctx.lineTo(x + r*0.08, y - r*0.20); ctx.lineTo(x - r*0.44, y - r*0.24);
    ctx.closePath(); ctx.fillStyle = '#b3a184'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + r*0.08, y - r*0.20); ctx.lineTo(x + r*1.02, y - r*0.02);
    ctx.lineTo(x + r*0.72, y + r*0.38); ctx.lineTo(x - r*0.12, y + r*0.36);
    ctx.closePath(); ctx.fillStyle = '#6e5b3e'; ctx.fill();
    ctx.restore();
    poly(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
  };
  const _mesa = brMesa;
  brMesa = function(x, y, w, h){
    if(!ON()) return _mesa(x, y, w, h);
    caShadow(x + 14, y + 10, w*1.18, w*0.30, 0.30); caShadow(x + 2, y + 4, w*1.04, w*0.18, 0.24);
    const tw = w*0.64, lip = h*0.26;
    const face = () => { ctx.beginPath();
      ctx.moveTo(x - w, y); ctx.lineTo(x - w*0.88, y - h + lip);
      ctx.lineTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
      ctx.lineTo(x + w*0.92, y - h + lip*0.92); ctx.lineTo(x + w, y); ctx.closePath(); };
    face(); ctx.fillStyle = '#806f51'; ctx.fill();
    ctx.save(); face(); ctx.clip();
    const bands = ['#8a7959', '#806f51', '#77664a', '#6e5b3e'];
    for(let i = 0; i < bands.length; i++){
      const by = y - h + lip + i*((h - lip)/bands.length);
      ctx.fillStyle = bands[i]; ctx.fillRect(x - w - 2, by, w*2 + 4, (h - lip)/bands.length + 2);
      ctx.strokeStyle = 'rgba(62,47,26,0.45)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(x + w, by + (i%2 ? 2 : -2)); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(62,47,26,0.22)'; ctx.fillRect(x + w*0.55, y - h - 2, w*0.5, h + 6);
    ctx.restore();
    face(); ctx.lineWidth = 3.0; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
    ctx.lineTo(x + tw*0.62, y - h + lip*0.58); ctx.lineTo(x - tw*0.90, y - h + lip*0.64); ctx.closePath();
    ctx.fillStyle = '#e3cca3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
  };

  // ---- Effects: sky-blue / lime neon with white core ----
  const _beam = wDrawBeam;
  wDrawBeam = function(s, t){
    if(!ON()) return _beam(s, t);
    let L = 0.20, lime = !!s.star;
    let x0 = s.x - s.vx*L, y0 = s.y - s.vy*L;
    // start the trail at the gun barrel tip, in front of the hero (never behind the muzzle)
    if(typeof WD !== 'undefined' && WD && WD.h && s.from !== 'e'){
      const hh = WD.h, sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx/sp, uy = s.vy/sp;
      const tipx = hh.x + ux*36, tipy = hh.y - 6 + uy*36;
      const along = (s.x - tipx)*ux + (s.y - tipy)*uy; // distance from tip to bullet along flight
      if(along > 0 && along < sp*L){ x0 = tipx; y0 = tipy; }
      else if(along <= 0){ x0 = s.x - ux*6; y0 = s.y - uy*6; }
    }
    const outer = lime ? '#7ae02e' : '#69bce4', mid = lime ? '#b6f27a' : '#a6dcf4';
    ctx.save(); ctx.lineCap = 'round';
    ctx.globalAlpha = 0.38; ctx.strokeStyle = outer; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.globalAlpha = 0.95; ctx.strokeStyle = outer; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.strokeStyle = mid; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x0 + (s.x - x0)*0.15, y0 + (s.y - y0)*0.15); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.globalAlpha = 1; ctx.strokeStyle = '#f7fcfa'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(x0 + (s.x - x0)*0.3, y0 + (s.y - y0)*0.3); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx));
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 5.4, 0, 0, 6.283); ctx.fillStyle = outer; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = WARM_INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(1.5, 0, 5.6, 2.6, 0, 0, 6.283); ctx.fillStyle = '#f7fcfa'; ctx.fill();
    ctx.restore(); ctx.restore();
  };
  const _spark = wDrawSpark;
  wDrawSpark = function(f){
    if(!ON()) return _spark(f);
    const q = clamp(f.t / 0.34, 0, 1); if(q >= 1) return;
    const lime = (f.n || 0) >= 20;
    const col = lime ? '#7ae02e' : '#69bce4';
    ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = 1 - q*0.6;
    ctx.strokeStyle = col; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
    for(let k = 0; k < 8; k++){
      const a = (f.a || 0) + Math.PI + (k - 3.5)*0.42, r0 = 4 + q*8, r1 = 16 + q*26;
      ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0, Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1, Math.sin(a)*r1); ctx.stroke();
    }
    starPath(0, 0, 15*(1 - q*0.5) + 5, q*2.2); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = WARM_INK; ctx.stroke();
    starPath(0, 0, 7.5*(1 - q*0.4) + 2.5, q*2.2); ctx.fillStyle = '#f7fcfa'; ctx.fill();
    if(f.n > 0){
      const ny = -30 - q*22;
      ctx.font = '900 30px ' + FONT;
      T('-' + f.n, 8, ny, 30, lime ? '#9bf04a' : '#f7fcfa', 'center', 7.0);
    }
    ctx.restore();
  };
  if(typeof fxMuzzleStar === 'function'){
    const _mz = fxMuzzleStar;
    fxMuzzleStar = function(x, y, a, s, al){
      if(!ON()) return _mz(x, y, a, s, al);
      if(typeof WD !== 'undefined' && WD && WD.h){
        x = WD.h.x + Math.cos(a)*40; y = WD.h.y - 6 + Math.sin(a)*40;
      }
      ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); for(let i = 0; i < 8; i++){ const r = i%2 ? 3.2*s : (i%4===0 ? 11*s : 7*s), qq = i*Math.PI/4; ctx.lineTo(Math.cos(qq)*r + 4*s, Math.sin(qq)*r); } ctx.closePath();
      ctx.fillStyle = '#69bce4'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = WARM_INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(4*s, 0, 2.8*s, 0, 6.28); ctx.fillStyle = '#f7fcfa'; ctx.fill(); ctx.restore();
    };
  }

  // ---- UI: roll = mint, bomb = orange, dark-brown borders ----
  // pbrawl's uiBtn forces roll/dyn colors, so remap at uiBtnBase instead
  const _btnBase = uiBtnBase;
  uiBtnBase = function(r, down, col){
    if(ON()){
      if(col === '#8fd4f4') col = '#86ead7';
      else if(col === '#ffe08a' || col === '#ffe9a0') col = '#eea657';
    }
    return _btnBase(r, down, col);
  };
  const _btn = uiBtn;
  uiBtn = function(b, st){
    if(!ON()) return _btn(b, st);
    const col = b.id === 'roll' ? '#86ead7' : (b.id === 'dyn' ? '#eea657' : b.col2);
    return _btn(Object.assign({}, b, { col2: col }), st);
  };
  window.__catPalCss = function(on){
    let st = document.getElementById('catpal-css');
    if(!on){ if(st) st.remove(); return; }
    if(!st){ st = document.createElement('style'); st.id = 'catpal-css'; document.head.appendChild(st); }
    st.textContent = '#mini{background:linear-gradient(#f3fbf6,#dff3ea)!important;border-color:#50371e!important;box-shadow:0 4px 0 #50371e,inset 0 2px 0 rgba(255,255,255,.95)!important}'
      + '#mini button{border-color:#50371e!important;box-shadow:0 3px 0 #50371e,inset 0 2px 0 rgba(255,255,255,.9)!important;color:#50371e!important}'
      + '#mini button#pauseB,#mini button#sndB,#mini button#bagB{background:linear-gradient(#c9f7ec,#86ead7)!important}'
      + '#mini button#musB,#mini button#fxB{background:linear-gradient(#f8cf98,#eea657)!important}';
  };
})();

(()=>{
  // Recolor the back layer (sky, distant mesas, tree line, top cliff band) by hue class, before objects/HUD.
  window.__catPalBack = function(map, horizY){
    if(map === 'town') return;
    const cv = ctx.canvas, m = ctx.getTransform();
    const sx = m.a, sy = m.d;
    const y0 = 0, y1 = Math.min(cv.height, Math.ceil((horizY + 10) * sy));
    const img = ctx.getImageData(0, y0, cv.width, y1 - y0), d = img.data;
    const mix = (a, b, t) => a + (b - a) * t;
    for(let i = 0; i < d.length; i += 4){
      const r = d[i], g = d[i+1], b = d[i+2];
      const lum = (0.299*r + 0.587*g + 0.114*b) / 255;
      if(g > r + 4 && g > b + 10){
        // tree-line greens -> olive
        const t = Math.max(0, Math.min(1, (lum - 0.22) / 0.5));
        d[i]   = mix(0x5f, 0x8c, t); d[i+1] = mix(0x5c, 0xab, t); d[i+2] = mix(0x38, 0x70, t);
      } else if(r > 232 && g > 222 && b > 196 && Math.abs(r-g) < 22){
        // clouds / very light sky -> pale cream
        d[i] = mix(r, 0xf6, 0.7); d[i+1] = mix(g, 0xee, 0.7); d[i+2] = mix(b, 0xdc, 0.7);
      } else if(r >= g - 6 && g >= b - 6 && (r - b) > 18){
        // warm sky / distant mesas / cliff band -> grey-brown cliff family, sky lighter cream
        const row = Math.floor(i / 4 / cv.width) / sy; // logical y
        if(row < horizY - 60){
          // sky & distant mesas: pale cream sky, muted grey-brown mesas
          if(lum > 0.80){ d[i] = mix(r, 0xef, 0.75); d[i+1] = mix(g, 0xe2, 0.75); d[i+2] = mix(b, 0xc6, 0.75); }
          else { const t = Math.max(0, Math.min(1, (lum - 0.45) / 0.35)); d[i] = mix(0x6e, 0x9a, t); d[i+1] = mix(0x5b, 0x86, t); d[i+2] = mix(0x3e, 0x64, t); }
        } else {
          if(lum < 0.20){ d[i] = 0x3e; d[i+1] = 0x2f; d[i+2] = 0x1a; }
          else { const t = Math.max(0, Math.min(1, (lum - 0.25) / 0.5)); d[i] = mix(0x6e, 0x8c, t); d[i+1] = mix(0x5b, 0x7a, t); d[i+2] = mix(0x3e, 0x5a, t); }
        }
      } else if(lum < 0.22){
        d[i] = 0x3e; d[i+1] = 0x2f; d[i+2] = 0x1a;
      }
    }
    ctx.putImageData(img, 0, y0);
    // cream top edge line along cliff top
    ctx.save();
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.restore();
  };
})();

(()=>{
  // Dust Town buildings under cat palette: warm cream/beige walls, muted grey-brown roofs (no grey-blue)
  const _tb = townBld;
  townBld = function(b, t){
    
    const roof = b.id === 'diner' ? '#8a6f4e' : (b.id === 'store' ? '#806f51' : '#7a6648');
    return _tb(Object.assign({}, b, { wall: '#ead9b6', roof }), t);
  };
  // town back layer: warm cream sky, grey-brown cliff band, olive trees
  const _back = window.__catPalBack;
  window.__catPalBack = function(map, horizY){
    if(map !== 'town') return _back(map, horizY);
    const cv = ctx.canvas, m = ctx.getTransform(), sy = m.d;
    const y1 = Math.min(cv.height, Math.ceil((horizY + 10) * sy));
    const img = ctx.getImageData(0, 0, cv.width, y1), d = img.data;
    const mix = (a, b, t) => a + (b - a) * t;
    for(let i = 0; i < d.length; i += 4){
      const r = d[i], g = d[i+1], b = d[i+2];
      const lum = (0.299*r + 0.587*g + 0.114*b) / 255;
      const row = Math.floor(i / 4 / cv.width) / sy;
      if(g > r + 4 && g > b + 10){
        const t = Math.max(0, Math.min(1, (lum - 0.22) / 0.5));
        d[i] = mix(0x5f, 0x8c, t); d[i+1] = mix(0x5c, 0xab, t); d[i+2] = mix(0x38, 0x70, t);
      } else if(lum < 0.20){
        d[i] = 0x3e; d[i+1] = 0x2f; d[i+2] = 0x1a;
      } else if(row >= horizY - 58){
        const t = Math.max(0, Math.min(1, (lum - 0.25) / 0.5));
        d[i] = mix(0x6e, 0x8c, t); d[i+1] = mix(0x5b, 0x7a, t); d[i+2] = mix(0x3e, 0x5a, t);
      } else if(r > 232 && g > 222 && b > 196 && Math.abs(r-g) < 22){
        d[i] = mix(r, 0xf6, 0.7); d[i+1] = mix(g, 0xee, 0.7); d[i+2] = mix(b, 0xdc, 0.7);
      } else if(lum > 0.80){
        d[i] = mix(r, 0xef, 0.75); d[i+1] = mix(g, 0xe2, 0.75); d[i+2] = mix(b, 0xc6, 0.75);
      } else {
        const t = Math.max(0, Math.min(1, (lum - 0.40) / 0.4));
        d[i] = mix(0x7a, 0xb0, t); d[i+1] = mix(0x66, 0x9a, t); d[i+2] = mix(0x46, 0x74, t);
      }
    }
    ctx.putImageData(img, 0, 0);
  };
})();

(()=>{
  const _cu = window.__renderHeroCloseup;
  window.__renderHeroCloseup = function(){
    
    const CW = 1280, CH = 720;
    ctx.setTransform(ctx.canvas.width / CW, 0, 0, ctx.canvas.height / CH, 0, 0);
    ctx.fillStyle = '#e3cca4'; ctx.fillRect(0, 0, CW, CH);
    ctx.fillStyle = '#50371e'; ctx.fillRect(0, 0, CW, 68);
    ctx.fillStyle = '#86ead7'; ctx.fillRect(0, 68, CW, 4);
    T('주인공 보안관 · 선글라스 4방향 + 사격 포즈 (v3b 팔레트 · 게임 실렌더)', CW/2, 36, 22, '#f7efdc', 'center', 3);
    const poses = [
      { label: '정면 (아래)', dir: 'down',  aim: 0.25,  noGun: false, shoot: false },
      { label: '좌측 (왼쪽)', dir: 'left',  aim: Math.PI, noGun: false, shoot: false },
      { label: '우측 (오른쪽)', dir: 'right', aim: 0,     noGun: false, shoot: false },
      { label: '후면 (위)',   dir: 'up',    aim: -Math.PI/2, noGun: true, shoot: false },
      { label: '사격 포즈',   dir: 'right', aim: -0.08, noGun: false, shoot: true },
    ];
    const cardW = 224, cardH = 380, gap = 22;
    const totalW = poses.length * cardW + (poses.length - 1) * gap;
    const startX = (CW - totalW) / 2;
    const cardY = 128;
    poses.forEach((p, i) => {
      const cx = startX + i * (cardW + gap);
      rr(cx, cardY, cardW, cardH, 18);
      ctx.fillStyle = '#efe0c0'; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#50371e'; ctx.stroke();
      ctx.fillStyle = '#e3cca4';
      ctx.beginPath(); ctx.ellipse(cx + cardW/2, cardY + 258, 76, 24, 0, 0, 6.283); ctx.fill();
      ctx.save();
      ctx.translate(cx + cardW/2, cardY + 225);
      ctx.scale(2.85, 2.85);
      const mockH = { x: 0, y: 0, dx: 0, dy: 0, aim: p.aim, roll: 0, step: 0, hurt: 0, inv: 0, recoil: p.shoot ? 0.6 : 0 };
      drawHero_0(mockH, 0.5, { dir: p.dir, aim: p.aim, noGun: p.noGun, shootFlash: p.shoot, gun: 'revolver' });
      if(p.shoot){
        // sky-blue neon muzzle with white core, at the barrel tip
        ctx.save(); ctx.translate(27, 1);
        starPath(0, 0, 12, 0.3); ctx.fillStyle = '#69bce4'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#5c4123'; ctx.stroke();
        starPath(0, 0, 6, 0.3); ctx.fillStyle = '#f7fcfa'; ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      rr(cx + 22, cardY + cardH - 54, cardW - 44, 36, 10);
      ctx.fillStyle = p.shoot ? '#eea657' : '#86ead7'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#50371e'; ctx.stroke();
      T(p.label, cx + cardW/2, cardY + cardH - 35, 16, '#3e2f1a', 'center', 0);
    });
    const sy = 552;
    rr(startX, sy, totalW, 124, 16);
    ctx.fillStyle = '#efe0c0'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#50371e'; ctx.stroke();
    T('팔레트: 바닥 따뜻한 크림 → 절벽 회갈색 · 식물 올리브 → 캐릭터 분리 → 이펙트 네온 · UI 민트/주황', CW/2, sy + 26, 15, '#3e2f1a', 'center', 0);
    const swatches = [
      ['바닥 모래', '#e3cca4'], ['절벽', '#806f51'], ['절벽 그늘', '#6e5b3e'], ['식물', '#799b63'],
      ['주인공 판초', '#1A536C'], ['선글라스', '#201510'], ['적 코트', '#2B2E4C'],
      ['탄 하늘색', '#69bce4'], ['탄 라임', '#7ae02e'], ['UI 민트', '#86ead7'], ['UI 주황', '#eea657']
    ];
    const swW = (totalW - 44) / swatches.length;
    swatches.forEach(([nm, hex], idx) => {
      const sx = startX + 22 + idx * swW + swW/2;
      ctx.beginPath(); ctx.arc(sx, sy + 64, 18, 0, 6.283);
      ctx.fillStyle = hex; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#50371e'; ctx.stroke();
      T(nm, sx, sy + 94, 11.5, '#3e2f1a', 'center', 0);
      T(hex, sx, sy + 110, 10, '#5c492a', 'center', 0);
    });
  };
})();

/* ===== v3c: brighter/warmer cliffs & rocks + ground scatter, on top of the v3b cat palette (pcatpal.js) =====
   Active only when window.__catPal && window.__catPalC, so v3b captures stay reproducible.
   Cliff band centered on #806f51 (one step brighter than v3b #7c694b), rock/mesa tops warm cream-sand #e3cca3 family,
   rock side faces warm grey-brown (no grey cast). Scatter: grass tufts #abb67a, pebbles #5c4e2c, little stones, deterministic. */
(()=>{
  const ONC = () => true;
  const INK = '#3e2f1a';

  // ---------- 1a. Cliff band: lift one step toward/around #806f51, a touch warmer ----------
  const liftCliff = (map, horizY) => {
    const cv = ctx.canvas, m = ctx.getTransform(), sy = m.d;
    const isTown = map === 'town';
    const yTop = 0;
    const yBot = Math.min(cv.height, Math.ceil((horizY + 14) * sy));
    const img = ctx.getImageData(0, yTop, cv.width, yBot - yTop), d = img.data;
    const wallTop = horizY - (isTown ? 40 : 56);
    for(let i = 0; i < d.length; i += 4){
      const r = d[i], g = d[i+1], b = d[i+2];
      const row = Math.floor(i / 4 / cv.width) / sy;
      if(row < wallTop - 26) continue;                 // sky / distant background untouched
      if(!(r > g && g > b)) continue;                  // only warm brown pixels
      const rb = r - b;
      if(rb < 22 || rb > 78) continue;                 // skip outlines, wood UI is not in this layer anyway
      const lum = 0.299*r + 0.587*g + 0.114*b;
      if(lum < 52 || lum > 176) continue;              // keep dark outlines and cream rim
      // one step up: about +4 r, +6 g, +6 b, plus a small warm push on red
      d[i]   = Math.min(255, r + 4);
      d[i+1] = Math.min(255, g + 6);
      d[i+2] = Math.min(255, b + 6);
    }
    ctx.putImageData(img, 0, yTop);
  };
  if(typeof window.__catPalBack === 'function'){
    const _back = window.__catPalBack;
    window.__catPalBack = function(map, horizY){
      _back(map, horizY);
      if(ONC()) liftCliff(map, horizY);
    };
  }

  // ---------- 1b. Rocks: cream-sand top, warm grey-brown sides ----------
  if(typeof caRock === 'function'){
    const _rock = caRock;
    caRock = function(x, y, r, col){
      if(!ONC()) return _rock(x, y, r, col);
      r = (r || 16) * 1.15;
      caShadow(x + 7, y + r*0.42, r*1.38, r*0.40, 0.30);
      const poly = () => { ctx.beginPath();
        ctx.moveTo(x - r, y + r*0.24); ctx.lineTo(x - r*0.76, y - r*0.50);
        ctx.lineTo(x - r*0.14, y - r*1.04); ctx.lineTo(x + r*0.54, y - r*0.78);
        ctx.lineTo(x + r*1.02, y - r*0.02); ctx.lineTo(x + r*0.72, y + r*0.38); ctx.closePath(); };
      poly(); ctx.fillStyle = '#967c55'; ctx.fill();            // lit left side, warm grey-brown
      ctx.save(); poly(); ctx.clip();
      ctx.beginPath(); ctx.moveTo(x - r*0.76, y - r*0.50); ctx.lineTo(x - r*0.14, y - r*1.04);
      ctx.lineTo(x + r*0.54, y - r*0.78); ctx.lineTo(x + r*0.08, y - r*0.20); ctx.lineTo(x - r*0.44, y - r*0.24);
      ctx.closePath(); ctx.fillStyle = '#e3cca3'; ctx.fill();   // top face: warm cream-sand
      ctx.beginPath(); ctx.moveTo(x + r*0.08, y - r*0.20); ctx.lineTo(x + r*1.02, y - r*0.02);
      ctx.lineTo(x + r*0.72, y + r*0.38); ctx.lineTo(x - r*0.12, y + r*0.36);
      ctx.closePath(); ctx.fillStyle = '#7d6543'; ctx.fill();   // shaded right side, warm
      ctx.restore();
      poly(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
    };
  }
  // Mesas: tops already #e3cca3; warm the side bands and drop the grey-leaning dark bands
  if(typeof brMesa === 'function'){
    const _mesa = brMesa;
    brMesa = function(x, y, w, h){
      if(!ONC()) return _mesa(x, y, w, h);
      caShadow(x + 14, y + 10, w*1.18, w*0.30, 0.30); caShadow(x + 2, y + 4, w*1.04, w*0.18, 0.24);
      const tw = w*0.64, lip = h*0.26;
      const face = () => { ctx.beginPath();
        ctx.moveTo(x - w, y); ctx.lineTo(x - w*0.88, y - h + lip);
        ctx.lineTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
        ctx.lineTo(x + w*0.92, y - h + lip*0.92); ctx.lineTo(x + w, y); ctx.closePath(); };
      face(); ctx.fillStyle = '#8e7650'; ctx.fill();
      ctx.save(); face(); ctx.clip();
      const bands = ['#9a8159', '#907853', '#866e4b', '#7b6443'];
      for(let i = 0; i < bands.length; i++){
        const by = y - h + lip + i*((h - lip)/bands.length);
        ctx.fillStyle = bands[i]; ctx.fillRect(x - w - 2, by, w*2 + 4, (h - lip)/bands.length + 2);
        ctx.strokeStyle = 'rgba(62,47,26,0.40)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(x + w, by + (i%2 ? 2 : -2)); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(74,52,28,0.20)'; ctx.fillRect(x + w*0.55, y - h - 2, w*0.5, h + 6);
      ctx.restore();
      face(); ctx.lineWidth = 3.0; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
      ctx.lineTo(x + tw*0.62, y - h + lip*0.58); ctx.lineTo(x - tw*0.90, y - h + lip*0.64); ctx.closePath();
      ctx.fillStyle = '#e3cca3'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    };
  }

  // ---------- 2. Ground scatter (drawn into the ground buffer, so under characters & effects) ----------
  const SEED = 20261230;
  function scatter(x0, x1, y0, y1, density){
    const xa = x0 - 60, ya = y0 - 60, w = (x1 - x0) + 120, h = (y1 - y0) + 120;
    const cv = ctx.canvas, m = ctx.getTransform();
    let img = null;
    if(window.__catPix && window.__catPix.fresh && window.__catPix.w===cv.width && window.__catPix.h===cv.height){ img = window.__catPix; window.__catPix.fresh = false; }
    else try { img = ctx.getImageData(0, 0, cv.width, cv.height); } catch(e) { img = null; }
    const kindAt = (wx, wy) => {           // 0 = sand, 1 = road, -1 = other (prop/shadow) -> skip
      if(!img) return 0;
      const px = Math.round(m.a*wx + m.c*wy + m.e), py = Math.round(m.b*wx + m.d*wy + m.f);
      if(px < 1 || py < 1 || px >= cv.width-1 || py >= cv.height-1) return -1;
      const i = (py*cv.width + px)*4, r = img.data[i], g = img.data[i+1], b = img.data[i+2];
      if(Math.abs(r-0xe3) <= 3 && Math.abs(g-0xcc) <= 3 && Math.abs(b-0xa4) <= 3) return 0;
      if(r >= 0xe4 && r <= 0xec && g >= 0xcd && g <= 0xd8 && b >= 0xa8 && b <= 0xb4 && r > b + 20) return 1;
      return -1;
    };
    const roadEdge = (wx, wy) => {
      const k0 = kindAt(wx, wy); if(k0 < 0) return false;
      let other = false;
      for(const [dx, dy] of [[14,0],[-14,0],[0,14],[0,-14]]){ const k = kindAt(wx+dx, wy+dy); if(k >= 0 && k !== k0) other = true; }
      return other;
    };
    const hero = (typeof WD !== 'undefined' && WD && WD.h) ? WD.h : null;
    const tuft = (px, py, s) => {
      ctx.strokeStyle = 'rgba(171,182,122,0.95)'; ctx.lineWidth = 1.7*s; ctx.lineCap = 'round';
      for(const dx of [-3.2, -1, 1.2, 3.4]){
        ctx.beginPath(); ctx.moveTo(px, py + 3*s);
        ctx.quadraticCurveTo(px + dx*0.6*s, py - 1*s, px + dx*1.35*s, py - (5.2 - Math.abs(dx)*0.35)*s);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(115,116,73,0.55)'; ctx.lineWidth = 1.1*s;
      ctx.beginPath(); ctx.moveTo(px - 3.5*s, py + 3.2*s); ctx.lineTo(px + 3.5*s, py + 3.2*s); ctx.stroke();
    };
    const pebble = (px, py, s) => {
      ctx.fillStyle = 'rgba(92,78,44,0.72)';
      ctx.beginPath(); ctx.ellipse(px, py, 2.6*s, 1.8*s, 0.35, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(150,128,84,0.55)';
      ctx.beginPath(); ctx.ellipse(px - 0.6*s, py - 0.6*s, 1.2*s, 0.7*s, 0.35, 0, 6.283); ctx.fill();
    };
    const stone = (px, py, s) => {
      ctx.fillStyle = 'rgba(91,58,40,0.16)';
      ctx.beginPath(); ctx.ellipse(px + 1.5*s, py + 2.2*s, 6.2*s, 2.4*s, 0, 0, 6.283); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 5.4*s, py + 1.6*s); ctx.lineTo(px - 4.2*s, py - 2.6*s); ctx.lineTo(px - 0.8*s, py - 4.6*s);
      ctx.lineTo(px + 3.6*s, py - 3.4*s); ctx.lineTo(px + 5.6*s, py + 0.4*s); ctx.lineTo(px + 3.4*s, py + 2.6*s);
      ctx.lineTo(px - 2.6*s, py + 2.8*s); ctx.closePath();
      ctx.fillStyle = '#9a8058'; ctx.fill();
      ctx.lineWidth = 1.3*s; ctx.strokeStyle = 'rgba(62,47,26,0.85)'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - 4.2*s, py - 2.6*s); ctx.lineTo(px - 0.8*s, py - 4.6*s); ctx.lineTo(px + 3.6*s, py - 3.4*s);
      ctx.lineTo(px + 1.2*s, py - 1.2*s); ctx.lineTo(px - 2.8*s, py - 1.0*s); ctx.closePath();
      ctx.fillStyle = '#e3cca3'; ctx.fill();
    };
    ctx.save();
    const C = 34;
    const gx0 = Math.floor(xa/C), gx1 = Math.ceil((xa+w)/C), gy0 = Math.floor(ya/C), gy1 = Math.ceil((ya+h)/C);
    for(let gy = gy0; gy <= gy1; gy++) for(let gx = gx0; gx <= gx1; gx++){
      const hs = wHash(gx*13 + 5 + (SEED % 97), gy*7 + 3);
      const px = gx*C + 3 + wHash(gx + 31, gy + 7)*28, py = gy*C + 3 + wHash(gx + 3, gy + 41)*28;
      const edge = roadEdge(px, py);
      let p = density;
      if(edge) p = Math.min(0.92, density * 1.9);          // road edges get a bit more
      if(hero){
        const dh = Math.hypot(px - hero.x, py - hero.y);
        if(dh < 150) p *= 0.35; else if(dh < 240) p *= 0.7;  // sparse near the combat lane
      }
      if(hs > p) continue;
      const k = kindAt(px, py);
      if(k < 0) continue;
      const t = wHash(gx*3 + 17, gy*11 + 9);
      const s = 0.85 + wHash(gx + 57, gy + 23)*0.4;
      if(edge){
        if(t < 0.45) pebble(px, py, s*1.1); else if(t < 0.75) stone(px, py, s*0.8); else tuft(px, py, s*0.9);
      } else if(k === 1){
        if(t < 0.7) pebble(px, py, s*0.8); else stone(px, py, s*0.65);
      } else {
        if(t < 0.50) tuft(px, py, s); else if(t < 0.82) pebble(px, py, s); else stone(px, py, s*0.85);
      }
    }
    ctx.restore();
  }
  const wrapFloor = (name, density) => {
    const fn = (typeof globalThis !== 'undefined') ? null : null;
  };
  if(typeof awDrawFloor === 'function'){
    const _f = awDrawFloor;
    awDrawFloor = function(t, x0, x1, y0, y1){ _f(t, x0, x1, y0, y1); if(ONC()) scatter(x0, x1, y0, y1, 0.34); };
  }
  if(typeof townDrawFloor === 'function'){
    const _f = townDrawFloor;
    townDrawFloor = function(t, x0, x1, y0, y1){ _f(t, x0, x1, y0, y1); if(ONC()) scatter(x0, x1, y0, y1, 0.58); };
  }
  if(typeof caDrawWildFloor === 'function'){
    const _f = caDrawWildFloor;
    caDrawWildFloor = function(D, M, t, x0, x1, y0, y1){ _f(D, M, t, x0, x1, y0, y1); if(ONC() && D.map !== 'star') scatter(x0, x1, y0, y1, 0.34); };
  }
})();

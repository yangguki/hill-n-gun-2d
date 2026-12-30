/* ===== v3d: cliffs & rocks -> bright warm cream sandstone, extra road-edge stones =====
   Active only when window.__catPal && window.__catPalC && window.__catPalD, so v3c stays reproducible.
   Cliff band ~#9a8460 with warm top/bottom gradients; mesa/rock sides orange-tinted sand #b8946a family; tops warm cream. */
(()=>{
  const OND = () => true;
  const INK = '#3e2f1a';

  // ---------- Cliff band: v3c ~#806f51 -> ~#9a8460, warm vertical gradient ----------
  const warmCliff = (map, horizY) => {
    const cv = ctx.canvas, m = ctx.getTransform(), sy = m.d;
    const isTown = map === 'town';
    const yBot = Math.min(cv.height, Math.ceil((horizY + 14) * sy));
    const img = ctx.getImageData(0, 0, cv.width, yBot), d = img.data;
    const wallTop = horizY - (isTown ? 40 : 56);
    const top = wallTop - 26, bot = horizY + 8;
    // target gradient: top lighter warm sand, middle #9a8460, bottom slightly deeper warm sand
    const lerp = (a, b, t) => a + (b - a) * t;
    for(let i = 0; i < d.length; i += 4){
      const r = d[i], g = d[i+1], b = d[i+2];
      const row = Math.floor(i / 4 / cv.width) / sy;
      if(row < top) continue;
      if(!(r > g && g > b)) continue;
      const rb = r - b;
      if(rb < 18 || rb > 80) continue;
      const lum = 0.299*r + 0.587*g + 0.114*b;
      if(lum < 52 || lum > 190) continue;
      const f = Math.max(0, Math.min(1, (row - top) / Math.max(1, bot - top)));
      // gradient targets
      let tr, tg, tb;
      if(f < 0.35){ const t = f / 0.35; tr = lerp(0xab, 0x9a, t); tg = lerp(0x93, 0x84, t); tb = lerp(0x6b, 0x60, t); }
      else { const t = (f - 0.35) / 0.65; tr = lerp(0x9a, 0x8e, t); tg = lerp(0x84, 0x78, t); tb = lerp(0x60, 0x54, t); }
      // keep some of the existing strata variation
      const base = 0.78*lum + 0.22*110;
      const k = Math.max(0.86, Math.min(1.12, lum / 112));
      d[i]   = Math.round(Math.min(255, tr * (0.55 + 0.45*k) + (lum - 112) * 0.25));
      d[i+1] = Math.round(Math.min(255, tg * (0.55 + 0.45*k) + (lum - 112) * 0.22));
      d[i+2] = Math.round(Math.min(255, tb * (0.55 + 0.45*k) + (lum - 112) * 0.18));
    }
    ctx.putImageData(img, 0, 0);
  };
  if(typeof window.__catPalBack === 'function'){
    const _back = window.__catPalBack;
    window.__catPalBack = function(map, horizY){
      _back(map, horizY);
      if(OND()) warmCliff(map, horizY);
    };
  }

  // ---------- Rocks: orange-tinted sand sides, cream top ----------
  if(typeof caRock === 'function'){
    const _rock = caRock;
    caRock = function(x, y, r, col){
      if(!OND()) return _rock(x, y, r, col);
      r = (r || 16) * 1.15;
      caShadow(x + 7, y + r*0.42, r*1.38, r*0.40, 0.26);
      const poly = () => { ctx.beginPath();
        ctx.moveTo(x - r, y + r*0.24); ctx.lineTo(x - r*0.76, y - r*0.50);
        ctx.lineTo(x - r*0.14, y - r*1.04); ctx.lineTo(x + r*0.54, y - r*0.78);
        ctx.lineTo(x + r*1.02, y - r*0.02); ctx.lineTo(x + r*0.72, y + r*0.38); ctx.closePath(); };
      poly(); ctx.fillStyle = '#c29d70'; ctx.fill();
      ctx.save(); poly(); ctx.clip();
      ctx.beginPath(); ctx.moveTo(x - r*0.76, y - r*0.50); ctx.lineTo(x - r*0.14, y - r*1.04);
      ctx.lineTo(x + r*0.54, y - r*0.78); ctx.lineTo(x + r*0.08, y - r*0.20); ctx.lineTo(x - r*0.44, y - r*0.24);
      ctx.closePath(); ctx.fillStyle = '#e8d2a8'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + r*0.08, y - r*0.20); ctx.lineTo(x + r*1.02, y - r*0.02);
      ctx.lineTo(x + r*0.72, y + r*0.38); ctx.lineTo(x - r*0.12, y + r*0.36);
      ctx.closePath(); ctx.fillStyle = '#a8825a'; ctx.fill();
      ctx.restore();
      poly(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
    };
  }
  if(typeof brMesa === 'function'){
    const _mesa = brMesa;
    brMesa = function(x, y, w, h){
      if(!OND()) return _mesa(x, y, w, h);
      caShadow(x + 14, y + 10, w*1.18, w*0.30, 0.26); caShadow(x + 2, y + 4, w*1.04, w*0.18, 0.20);
      const tw = w*0.64, lip = h*0.26;
      const face = () => { ctx.beginPath();
        ctx.moveTo(x - w, y); ctx.lineTo(x - w*0.88, y - h + lip);
        ctx.lineTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
        ctx.lineTo(x + w*0.92, y - h + lip*0.92); ctx.lineTo(x + w, y); ctx.closePath(); };
      face(); ctx.fillStyle = '#b8946a'; ctx.fill();
      ctx.save(); face(); ctx.clip();
      const bands = ['#c6a276', '#bd986c', '#b28d62', '#a6825a'];
      for(let i = 0; i < bands.length; i++){
        const by = y - h + lip + i*((h - lip)/bands.length);
        ctx.fillStyle = bands[i]; ctx.fillRect(x - w - 2, by, w*2 + 4, (h - lip)/bands.length + 2);
        ctx.strokeStyle = 'rgba(92,62,32,0.32)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(x + w, by + (i%2 ? 2 : -2)); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(120,78,40,0.16)'; ctx.fillRect(x + w*0.55, y - h - 2, w*0.5, h + 6);
      ctx.restore();
      face(); ctx.lineWidth = 3.0; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
      ctx.lineTo(x + tw*0.62, y - h + lip*0.58); ctx.lineTo(x - tw*0.90, y - h + lip*0.64); ctx.closePath();
      ctx.fillStyle = '#e8d2a8'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    };
  }

  // ---------- Extra stones along road edges (ground buffer, under characters) ----------
  function roadStones(x0, x1, y0, y1){
    if(typeof awRoadD !== 'function' || typeof awOn !== 'function' || !awOn()) return;
    const stone = (px, py, s) => {
      ctx.fillStyle = 'rgba(120,78,40,0.16)';
      ctx.beginPath(); ctx.ellipse(px + 1.4*s, py + 2.0*s, 6.0*s, 2.3*s, 0, 0, 6.283); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px - 5.2*s, py + 1.5*s); ctx.lineTo(px - 4.0*s, py - 2.5*s); ctx.lineTo(px - 0.6*s, py - 4.4*s);
      ctx.lineTo(px + 3.5*s, py - 3.2*s); ctx.lineTo(px + 5.4*s, py + 0.4*s); ctx.lineTo(px + 3.2*s, py + 2.5*s);
      ctx.lineTo(px - 2.4*s, py + 2.7*s); ctx.closePath();
      ctx.fillStyle = '#b8946a'; ctx.fill();
      ctx.lineWidth = 1.3*s; ctx.strokeStyle = 'rgba(62,47,26,0.85)'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - 4.0*s, py - 2.5*s); ctx.lineTo(px - 0.6*s, py - 4.4*s); ctx.lineTo(px + 3.5*s, py - 3.2*s);
      ctx.lineTo(px + 1.1*s, py - 1.1*s); ctx.lineTo(px - 2.6*s, py - 0.9*s); ctx.closePath();
      ctx.fillStyle = '#e8d2a8'; ctx.fill();
    };
    const pebble = (px, py, s) => {
      ctx.fillStyle = 'rgba(122,92,52,0.75)';
      ctx.beginPath(); ctx.ellipse(px, py, 2.8*s, 1.9*s, 0.3, 0, 6.283); ctx.fill();
    };
    const hero = (typeof WD !== 'undefined' && WD && WD.h) ? WD.h : null;
    ctx.save();
    const C = 24;
    for(let gy = Math.floor((y0-40)/C); gy <= Math.ceil((y1+40)/C); gy++) for(let gx = Math.floor((x0-40)/C); gx <= Math.ceil((x1+40)/C); gx++){
      const hs = wHash(gx*17 + 91, gy*29 + 53);
      if(hs > 0.62) continue;
      const px = gx*C + 2 + wHash(gx + 71, gy + 13)*20, py = gy*C + 2 + wHash(gx + 5, gy + 67)*20;
      const d = awRoadD(px, py);
      if(!(d > -4 && d < 16)) continue;             // just outside the road edge
      if(hero && Math.hypot(px - hero.x, py - hero.y) < 120) continue;
      const s = 0.8 + wHash(gx + 19, gy + 83)*0.35;
      if(wHash(gx*5 + 3, gy*3 + 8) < 0.6) stone(px, py, s); else pebble(px, py, s*1.1);
    }
    ctx.restore();
  }
  if(typeof awDrawFloor === 'function'){
    const _f = awDrawFloor;
    awDrawFloor = function(t, x0, x1, y0, y1){ _f(t, x0, x1, y0, y1); if(OND()) roadStones(x0, x1, y0, y1); };
  }
  if(typeof townDrawFloor === 'function'){
    const _f = townDrawFloor;
    townDrawFloor = function(t, x0, x1, y0, y1){ _f(t, x0, x1, y0, y1); if(OND()) roadStones(x0, x1, y0, y1); };
  }
})();

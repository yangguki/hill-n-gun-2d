/* ===== v2 3D Volume & Perspective Upgrade (Clockwork General / Story Boss level) =====
   Local scratch visual prototype only. Keeps every sprite, palette, and HUD 100% identical
   while adding perspective convergence, layered cliff/sky back-layer, 3-tone volume shading,
   wider 3/4 building side walls, grounded ellipse shadows, and contact AO. */
(()=>{
  const V_INK = '#261910';
  const V_SH  = '#5B3A28';

  // Helper: Clockwork-General style 3-tone spherical highlight overlay (dark base shadow + top-left lit ellipse + crisp white highlight)
  function volDomeShade(cx, cy, rx, ry, darkAlpha, litAlpha, specAlpha){
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.283); ctx.clip();
    // 1) Dark lower-right crescent shadow
    const g = ctx.createRadialGradient(cx - rx*0.35, cy - ry*0.38, Math.min(rx,ry)*0.12, cx + rx*0.15, cy + ry*0.15, Math.max(rx,ry)*1.25);
    g.addColorStop(0, 'rgba(255,248,218,' + (litAlpha ?? 0.34) + ')');
    g.addColorStop(0.48, 'rgba(255,248,218,0)');
    g.addColorStop(0.76, 'rgba(91,58,40,' + ((darkAlpha ?? 0.34)*0.55) + ')');
    g.addColorStop(1, 'rgba(52,30,16,' + (darkAlpha ?? 0.34) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(cx - rx - 2, cy - ry - 2, rx*2 + 4, ry*2 + 4);
    // 2) Bright top-left ellipse
    ctx.beginPath(); ctx.ellipse(cx - rx*0.28, cy - ry*0.32, rx*0.42, ry*0.28, -0.42, 0, 6.283);
    ctx.fillStyle = 'rgba(255,250,228,' + (litAlpha ?? 0.38) + ')';
    ctx.fill();
    // 3) Crisp white specular highlight dot (like clockwork general rivets/shoulders)
    if((specAlpha ?? 0.78) > 0){
      ctx.beginPath(); ctx.ellipse(cx - rx*0.38, cy - ry*0.40, Math.max(1.8, rx*0.16), Math.max(1.2, ry*0.11), -0.45, 0, 6.283);
      ctx.fillStyle = 'rgba(255,255,244,' + (specAlpha ?? 0.78) + ')';
      ctx.fill();
    }
    ctx.restore();
  }

  // Helper: Dark contact AO band along bottom of buildings/rocks
  function volBaseAO(x, y, w, h, alpha){
    const g = ctx.createLinearGradient(0, y - h, 0, y + 4);
    g.addColorStop(0, 'rgba(52,30,16,0)');
    g.addColorStop(0.75, 'rgba(52,30,16,' + (alpha ?? 0.34) + ')');
    g.addColorStop(1, 'rgba(38,25,16,' + ((alpha ?? 0.34)*1.15) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(x, y - h, w, h + 4);
  }

  // ===== 1. WIDEN BUILDING 3/4 SIDE WALLS & ENHANCE ROOFS + AO =====
  caSideWall = function(x, y, w, h, d, col){
    const wd = Math.round((d || 16) * 1.95); // push 3/4 depth!
    const dy = wd * 0.44;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + w/2, y - h);
    ctx.lineTo(x + w/2 + wd, y - h - dy);
    ctx.lineTo(x + w/2 + wd, y - dy);
    ctx.lineTo(x + w/2, y);
    ctx.closePath();
    outlineFill(col, 2.8);
    ctx.save(); ctx.clip();
    // 3-tone vertical & receding shadow gradient on side wall
    const g = ctx.createLinearGradient(x + w/2, y - h, x + w/2 + wd, y);
    g.addColorStop(0, 'rgba(65,38,22,0.22)');
    g.addColorStop(0.6, 'rgba(72,42,24,0.36)');
    g.addColorStop(1, 'rgba(42,24,14,0.52)');
    ctx.fillStyle = g; ctx.fillRect(x + w/2 - 2, y - h - dy - 2, wd + 4, h + dy + 4);
    // Receding clapboard siding lines
    ctx.strokeStyle = 'rgba(52,30,16,0.32)'; ctx.lineWidth = 1.3;
    for(let i = 1; i < h/14; i++){
      const yy = y - h + i*14;
      ctx.beginPath(); ctx.moveTo(x + w/2, yy); ctx.lineTo(x + w/2 + wd, yy - dy); ctx.stroke();
    }
    // Eave overhang shadow along top of side wall
    ctx.beginPath();
    ctx.moveTo(x + w/2, y - h); ctx.lineTo(x + w/2 + wd, y - h - dy);
    ctx.lineTo(x + w/2 + wd, y - h - dy + 14); ctx.lineTo(x + w/2, y - h + 14);
    ctx.closePath(); ctx.fillStyle = 'rgba(38,22,12,0.38)'; ctx.fill();
    // Subtle recessed side window on taller buildings for unmistakable 3/4 depth
    if(h >= 90 && wd >= 24){
      const wx = x + w/2 + wd*0.28, wy = y - h*0.64;
      ctx.beginPath();
      ctx.moveTo(wx, wy); ctx.lineTo(wx + wd*0.46, wy - dy*0.46);
      ctx.lineTo(wx + wd*0.46, wy + 22 - dy*0.46); ctx.lineTo(wx, wy + 22);
      ctx.closePath(); outlineFill('#d49a48', 1.8);
      ctx.fillStyle = 'rgba(255,232,160,0.45)'; ctx.fill();
    }
    ctx.restore();
    // Crisp dark corner ink line
    ctx.beginPath();
    ctx.moveTo(x + w/2, y - h); ctx.lineTo(x + w/2 + wd, y - h - dy);
    ctx.lineTo(x + w/2 + wd, y - dy); ctx.lineTo(x + w/2, y);
    ctx.closePath(); ctx.lineWidth = 2.8; ctx.strokeStyle = V_INK; ctx.stroke();
    ctx.restore();
  };

  caRoof34 = function(x, y, w, h, roof){
    const rise = 58, d = 31, dy = d * 0.44;
    // Left sunlit roof slope
    ctx.beginPath();
    ctx.moveTo(x - w/2 - 16, y - h + 8);
    ctx.lineTo(x - w/2 + 16, y - h - rise);
    ctx.lineTo(x + 6, y - h - rise + 2);
    ctx.lineTo(x - 4, y - h + 6);
    ctx.closePath();
    outlineFill(roof, 2.8);
    ctx.save(); ctx.clip();
    const gl = ctx.createLinearGradient(x - w/2, y - h - rise, x, y - h + 8);
    gl.addColorStop(0, 'rgba(255,248,218,0.46)');
    gl.addColorStop(0.55, 'rgba(255,240,196,0.14)');
    gl.addColorStop(1, 'rgba(91,58,40,0.12)');
    ctx.fillStyle = gl; ctx.fillRect(x - w/2 - 20, y - h - rise - 4, w + 40, rise + 20);
    // Shingle lines
    ctx.strokeStyle = 'rgba(65,38,20,0.28)'; ctx.lineWidth = 1.4;
    for(let i = 1; i < 5; i++){
      ctx.beginPath(); ctx.moveTo(x - w/2 - 12, y - h + 6 - i*11); ctx.lineTo(x + 8, y - h + 6 - i*11); ctx.stroke();
    }
    ctx.restore();
    // Bright sunlit rim highlight along top-left ridge
    ctx.strokeStyle = 'rgba(255,250,230,0.72)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x - w/2 + 16, y - h - rise + 2); ctx.lineTo(x + 4, y - h - rise + 3); ctx.stroke();

    // Right shaded 3/4 roof slope extending over wider side wall
    ctx.beginPath();
    ctx.moveTo(x + 6, y - h - rise + 2);
    ctx.lineTo(x + w/2 - 6 + d*0.65, y - h - rise - dy*0.45);
    ctx.lineTo(x + w/2 + d + 10, y - h - dy + 8);
    ctx.lineTo(x + w/2 + 16, y - h + 8);
    ctx.lineTo(x - 4, y - h + 6);
    ctx.closePath();
    outlineFill(roof, 2.8);
    ctx.save(); ctx.clip();
    const gr = ctx.createLinearGradient(x, y - h - rise, x + w/2 + d, y - h + 8);
    gr.addColorStop(0, 'rgba(91,58,40,0.18)');
    gr.addColorStop(0.55, 'rgba(72,42,24,0.34)');
    gr.addColorStop(1, 'rgba(42,24,14,0.48)');
    ctx.fillStyle = gr; ctx.fillRect(x - 10, y - h - rise - 20, w + d + 30, rise + 40);
    ctx.strokeStyle = 'rgba(52,30,16,0.32)'; ctx.lineWidth = 1.4;
    for(let i = 1; i < 5; i++){
      ctx.beginPath(); ctx.moveTo(x - 4, y - h + 6 - i*11); ctx.lineTo(x + w/2 + d + 6, y - h + 6 - i*11 - dy*0.5); ctx.stroke();
    }
    ctx.restore();
    // Eave overhang shadow cast on front wall right under roof
    ctx.fillStyle = 'rgba(48,26,14,0.28)';
    ctx.fillRect(x - w/2 + 2, y - h + 4, w - 4, 11);
  };

  // Wrap townBld to add strong foundation AO + richer directional shadow + 3-tone wall gradient
  const _origTownBld = townBld;
  townBld = function(b, t){
    const x = b.x, y = b.y, w = b.w, h = b.h;
    // Extra directional cast shadow falling bottom-right (#5B3A28)
    ctx.save();
    ctx.fillStyle = 'rgba(91,58,40,0.30)';
    ctx.beginPath();
    ctx.ellipse(x + w*0.26, y + 16, w*0.66, 20, 0.10, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = 'rgba(52,30,16,0.34)';
    ctx.beginPath();
    ctx.ellipse(x + w*0.08, y + 6, w*0.58, 12, 0.04, 0, 6.283);
    ctx.fill();
    ctx.restore();

    _origTownBld(b, t);

    // Contact AO strip where front wall meets porch/ground
    if(!b.tower){
      ctx.save();
      volBaseAO(x - w/2 + 2, y - 2, w - 4, 18, 0.30);
      // Warm top-left corner rim highlight on front wall
      ctx.strokeStyle = 'rgba(255,250,226,0.55)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x - w/2 + 3, y - h + 14); ctx.lineTo(x - w/2 + 3, y - 14); ctx.stroke();
      ctx.restore();
    }
  };

  // ===== 2. CLOCKWORK-BOSS-LEVEL 3-TONE VOLUME ON PROPS (ROCKS, MESA, BUSHES, CACTI, BARRELS, CRATES, WELL) =====
  const _origCaBush = caBush;
  caBush = function(x, y, s){
    s = (s || 1) * 1.22;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // Grounded soft shadow + tight contact AO
    caShadow(4, 6, 21, 7.5, 0.44);
    caShadow(0, 3, 15, 5, 0.34);
    for(const [dx, dy, r, c] of [[-9.5,-8.5,10.6,'#398242'],[9.5,-10,10.6,'#469850'],[0,-18.5,11.8,'#56b05e']]){
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, 6.283); outlineFill(c, 2.7);
      volDomeShade(dx, dy, r*0.95, r*0.95, 0.42, 0.46, 0.85);
    }
    ctx.restore();
  };

  caCactus = function(x, y, s){
    s = (s || 1) * 1.24;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    caShadow(6, 6, 23, 8, 0.46);
    caShadow(0, 3, 14, 5, 0.34);
    const arm = (sd, ay, up) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(sd*6, ay); ctx.lineTo(sd*18, ay); ctx.quadraticCurveTo(sd*20, ay, sd*20, ay - up);
      ctx.lineWidth = 11.2; ctx.strokeStyle = V_INK; ctx.stroke();
      ctx.lineWidth = 7.0; ctx.strokeStyle = sd < 0 ? '#4ca85c' : '#3b8c4a'; ctx.stroke();
      // Sunlit left rib + white top dot
      ctx.lineWidth = 2.1; ctx.strokeStyle = 'rgba(225,255,204,0.72)';
      ctx.beginPath(); ctx.moveTo(sd*18.1 - 1.2, ay - 2); ctx.lineTo(sd*18.1 - 1.2, ay - up + 3); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,244,0.85)';
      ctx.beginPath(); ctx.arc(sd*19.2 - 1, ay - up + 1, 1.7, 0, 6.283); ctx.fill();
    };
    arm(-1, -18, 18); arm(1, -26, 22);
    rr(-8.8, -47, 17.6, 49, 8.8); outlineFill('#46a85a', 3.1);
    ctx.save(); rr(-8.8, -47, 17.6, 49, 8.8); ctx.clip();
    // 3-tone cylindrical shading across trunk
    const g = ctx.createLinearGradient(-9, 0, 9, 0);
    g.addColorStop(0, 'rgba(230,255,205,0.52)');
    g.addColorStop(0.32, 'rgba(255,255,255,0)');
    g.addColorStop(0.68, 'rgba(20,68,32,0.28)');
    g.addColorStop(1, 'rgba(14,48,22,0.48)');
    ctx.fillStyle = g; ctx.fillRect(-10, -48, 20, 52);
    // Base contact AO
    volBaseAO(-10, 2, 20, 12, 0.36);
    ctx.restore();
    // Rib lines + crisp top dome highlight dot
    ctx.strokeStyle = 'rgba(20,68,32,0.55)'; ctx.lineWidth = 1.3;
    for(const xx of [-3.4, 0.4, 4.0]){ ctx.beginPath(); ctx.moveTo(xx, -42); ctx.lineTo(xx, -2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,244,0.88)';
    ctx.beginPath(); ctx.ellipse(-3.2, -41.5, 2.6, 1.6, -0.4, 0, 6.283); ctx.fill();
    ctx.restore();
  };

  caRock = function(x, y, r, col){
    r = (r || 16) * 1.18; col = col || '#cf9f68';
    caShadow(x + 8, y + r*0.44, r*1.45, r*0.44, 0.46);
    caShadow(x + 1, y + r*0.30, r*1.08, r*0.30, 0.36);
    const poly = () => {
      ctx.beginPath();
      ctx.moveTo(x - r, y + r*0.24);
      ctx.lineTo(x - r*0.76, y - r*0.50);
      ctx.lineTo(x - r*0.14, y - r*1.06);
      ctx.lineTo(x + r*0.54, y - r*0.80);
      ctx.lineTo(x + r*1.04, y - r*0.02);
      ctx.lineTo(x + r*0.72, y + r*0.38);
      ctx.closePath();
    };
    poly(); outlineFill(col, 3.1);
    ctx.save(); poly(); ctx.clip();
    // Sunlit top-left facet
    ctx.beginPath();
    ctx.moveTo(x - r*0.76, y - r*0.50); ctx.lineTo(x - r*0.14, y - r*1.06);
    ctx.lineTo(x + r*0.54, y - r*0.80); ctx.lineTo(x + r*0.08, y - r*0.20); ctx.lineTo(x - r*0.44, y - r*0.24);
    ctx.closePath(); ctx.fillStyle = 'rgba(255,248,220,0.68)'; ctx.fill();
    // Deep warm-brown right & lower shadow facet
    ctx.beginPath();
    ctx.moveTo(x + r*0.08, y - r*0.20); ctx.lineTo(x + r*1.04, y - r*0.02);
    ctx.lineTo(x + r*0.72, y + r*0.38); ctx.lineTo(x - r*0.12, y + r*0.36);
    ctx.closePath(); ctx.fillStyle = 'rgba(72,42,22,0.48)'; ctx.fill();
    // Contact AO along bottom edge
    volBaseAO(x - r, y + r*0.38, r*2.1, r*0.42, 0.36);
    // Crisp white specular crest on top-left peak
    ctx.fillStyle = 'rgba(255,255,244,0.85)';
    ctx.beginPath(); ctx.ellipse(x - r*0.24, y - r*0.72, r*0.22, r*0.11, -0.35, 0, 6.283); ctx.fill();
    ctx.restore();
    poly(); ctx.lineWidth = 3.1; ctx.strokeStyle = V_INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(38,25,16,0.42)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - r*0.44, y - r*0.24); ctx.lineTo(x + r*0.08, y - r*0.20); ctx.lineTo(x + r*0.02, y + r*0.26); ctx.stroke();
  };

  // Upgrade the big trapezoid mesa rock in wilderness combat (brMesa)!
  brMesa = function(x, y, w, h){
    // Strong directional bottom-right cast shadow + tight base AO
    caShadow(x + 16, y + 12, w*1.22, w*0.32, 0.46);
    caShadow(x + 2, y + 4, w*1.06, w*0.20, 0.38);
    const tw = w*0.64, lip = h*0.26;
    const face = () => {
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.lineTo(x - w*0.88, y - h + lip);
      ctx.lineTo(x - tw, y - h);
      ctx.lineTo(x + tw*0.80, y - h*0.98);
      ctx.lineTo(x + w*0.92, y - h + lip*0.92);
      ctx.lineTo(x + w, y);
      ctx.closePath();
    };
    face(); outlineFill('#be8e50', 3.2);
    ctx.save(); face(); ctx.clip();
    // 4 stratified sedimentary sandstone bands
    const bands = ['#d8a866', '#be8e50', '#a3763e', '#886032'];
    for(let i = 0; i < bands.length; i++){
      const by = y - h + lip + i*((h - lip)/bands.length);
      ctx.fillStyle = bands[i];
      ctx.fillRect(x - w - 2, by, w*2 + 4, (h - lip)/bands.length + 2);
      // Horizontal strata crack
      ctx.strokeStyle = 'rgba(52,30,16,0.34)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(x + w, by + (i%2 ? 2 : -2)); ctx.stroke();
    }
    // 3-tone directional volume across rock face (lit left bevel, deep shadow right facet)
    const gf = ctx.createLinearGradient(x - w, 0, x + w, 0);
    gf.addColorStop(0, 'rgba(255,244,208,0.34)');
    gf.addColorStop(0.38, 'rgba(255,244,208,0)');
    gf.addColorStop(0.68, 'rgba(65,36,18,0.34)');
    gf.addColorStop(1, 'rgba(38,22,12,0.56)');
    ctx.fillStyle = gf; ctx.fillRect(x - w - 2, y - h - 2, w*2 + 4, h + 6);
    // Vertical rock crevices
    ctx.strokeStyle = 'rgba(46,26,14,0.45)'; ctx.lineWidth = 1.8;
    for(const fx of [-0.42, 0.06, 0.48]){
      ctx.beginPath(); ctx.moveTo(x + w*fx, y - h + lip); ctx.lineTo(x + w*(fx + 0.05), y - 2); ctx.stroke();
    }
    // Deep contact AO along bottom where rock meets ground!
    volBaseAO(x - w - 2, y + 2, w*2 + 4, h*0.32, 0.44);
    ctx.restore();
    face(); ctx.lineWidth = 3.2; ctx.strokeStyle = V_INK; ctx.stroke();

    // Sunlit 3/4 top plateau with crisp white rim highlight!
    ctx.beginPath();
    ctx.moveTo(x - tw, y - h);
    ctx.lineTo(x + tw*0.80, y - h*0.98);
    ctx.lineTo(x + tw*0.62, y - h + lip*0.58);
    ctx.lineTo(x - tw*0.90, y - h + lip*0.64);
    ctx.closePath();
    outlineFill('#f4d8a4', 2.6);
    ctx.save(); ctx.clip();
    const gt = ctx.createLinearGradient(x - tw, y - h, x + tw, y - h + lip);
    gt.addColorStop(0, 'rgba(255,255,242,0.72)');
    gt.addColorStop(0.55, 'rgba(255,244,210,0.18)');
    gt.addColorStop(1, 'rgba(130,86,44,0.22)');
    ctx.fillStyle = gt; ctx.fillRect(x - w, y - h - 4, w*2, lip + 8);
    ctx.restore();
    // Crisp white specular ridge along top-left plateau edge
    ctx.strokeStyle = 'rgba(255,255,244,0.86)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x - tw*0.86, y - h + 3); ctx.lineTo(x + tw*0.18, y - h + 2); ctx.stroke();
  };

  caBarrel = function(x, y, hh, ww){
    hh = (hh || 26) * 1.12; ww = (ww || 18) * 1.14;
    caShadow(x + 4, y + 4, ww*1.05, ww*0.36, 0.44);
    rr(x - ww/2, y - hh, ww, hh, ww*0.32); outlineFill('#c49056', 2.8);
    ctx.save(); rr(x - ww/2, y - hh, ww, hh, ww*0.32); ctx.clip();
    // 3-tone cylindrical volume gradient
    const g = ctx.createLinearGradient(x - ww/2, 0, x + ww/2, 0);
    g.addColorStop(0, 'rgba(255,244,208,0.48)');
    g.addColorStop(0.32, 'rgba(255,244,208,0)');
    g.addColorStop(0.65, 'rgba(91,58,40,0.32)');
    g.addColorStop(1, 'rgba(48,26,14,0.52)');
    ctx.fillStyle = g; ctx.fillRect(x - ww/2 - 2, y - hh - 2, ww + 4, hh + 4);
    volBaseAO(x - ww/2 - 2, y + 2, ww + 4, hh*0.28, 0.34);
    ctx.restore();
    // Metallic iron hoops with crisp white specular dots
    ctx.strokeStyle = V_INK; ctx.lineWidth = 2.4;
    for(const fy of [0.70, 0.30]){
      ctx.beginPath(); ctx.moveTo(x - ww/2, y - hh*fy); ctx.lineTo(x + ww/2, y - hh*fy); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,244,0.88)';
      ctx.beginPath(); ctx.arc(x - ww*0.24, y - hh*fy, 1.5, 0, 6.283); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(x, y - hh, ww/2, ww*0.20, 0, 0, 6.283); outlineFill('#e6c080', 2.1);
    ctx.fillStyle = 'rgba(255,252,236,0.75)';
    ctx.beginPath(); ctx.ellipse(x - ww*0.16, y - hh - 0.5, ww*0.16, ww*0.07, -0.2, 0, 6.283); ctx.fill();
  };

  // ===== 3. CLOCKWORK-BOSS-LEVEL 3-TONE VOLUME ON CHARACTERS (SAME IDENTICAL SPRITES!) =====
  const _origHero0 = drawHero_0;
  drawHero_0 = function(h, t, opts){
    _origHero0(h, t, opts);
    // Add extra Clockwork-General 3-tone spherical sheen & rim highlights on hat crown & face without changing design!
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.scale(1.28, 1.28);
    // Crisp white specular dot on straw hat crown top-left
    ctx.fillStyle = 'rgba(255,255,244,0.82)';
    ctx.beginPath(); ctx.ellipse(-5.5, -34.5, 3.6, 2.0, -0.35, 0, 6.283); ctx.fill();
    // Subtle sunlit top-left rim on hat brim
    ctx.strokeStyle = 'rgba(255,252,232,0.68)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(0, -25, 22, Math.PI*1.06, Math.PI*1.48); ctx.stroke();
    ctx.restore();
  };

  const _origOutlaw0 = drawOutlaw_0;
  drawOutlaw_0 = function(x, y, s, col, opts){
    // Stronger grounded ellipse shadow
    caShadow(x + 3, y + 12*(s||1), 21*(s||1), 7.5*(s||1), 0.48);
    _origOutlaw0(x, y, s, col, opts);
    // Clockwork-General 3-tone specular highlight on black outlaw hat crown & teal cheek
    const sc = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(255,255,244,0.72)';
    ctx.beginPath(); ctx.ellipse(-5.2, -31.5, 3.5, 1.8, -0.35, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(210,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(-6.5, -18, 3.2, 2.0, -0.3, 0, 6.283); ctx.fill();
    ctx.restore();
  };

  const _origA1Person = a1Person;
  a1Person = function(x, y, k, t, o){
    caShadow(x + 3, y + 6, 22, 7.5, 0.46);
    _origA1Person(x, y, k, t, o);
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(255,255,244,0.78)';
    ctx.beginPath(); ctx.ellipse(-5.5, -34, 3.2, 1.7, -0.35, 0, 6.283); ctx.fill();
    ctx.restore();
  };

  // ===== 4. BACK LAYER (CLOCKWORK GENERAL BOSS ARENA STYLE: SKY + CLOUDS + TREES + SILHOUETTES + LAYERED SANDSTONE CLIFF) =====
  function drawVolBackLayer(map, cx, W, H, horizY){
    const isTown = (map === 'town');
    ctx.save();
    // 1) Warm western sky gradient
    const skyG = ctx.createLinearGradient(0, 0, 0, horizY);
    skyG.addColorStop(0, isTown ? '#f7d598' : '#f4c882');
    skyG.addColorStop(0.65, '#ffefc8');
    skyG.addColorStop(1, '#fff6dc');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, horizY + 8);

    // 2) Fluffy cartoon clouds (Clockwork Boss style!)
    const cloud = (bx, by, sc) => {
      ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = 'rgba(180,140,90,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-22, 4, 14, 0, 6.283); ctx.arc(-4, -4, 18, 0, 6.283);
      ctx.arc(16, 2, 15, 0, 6.283); ctx.arc(30, 8, 10, 0, 6.283);
      ctx.fill();
      ctx.restore();
    };
    const pxC = -(cx * 0.08) % (W + 260);
    for(const [ox, oy, sc] of [[180,44,1.15],[470,62,0.95],[760,38,1.25],[1040,56,1.0],[1310,42,1.1]]){
      let x = (ox + pxC + W + 260) % (W + 260) - 130;
      cloud(x, oy, sc);
    }

    // 3) Distant mesas / Town skyline silhouettes (Windmill with 8-spoke wheel + Clock Tower!)
    const wallTop = horizY - (isTown ? 40 : 56);
    if(isTown){
      // Soft distant golden bluff behind town
      ctx.fillStyle = '#e5be82';
      ctx.beginPath(); ctx.moveTo(0, wallTop + 10);
      for(let xx = 0; xx <= W; xx += 40){
        ctx.lineTo(xx, wallTop - 16 - Math.sin(xx*0.006 + 1.1)*14 - Math.cos(xx*0.014)*6);
      }
      ctx.lineTo(W, wallTop + 14); ctx.closePath(); ctx.fill();

      // Distant Windmill silhouette (left-center, 8-spoke wheel offset 22.5° -> 12+ safe!)
      const drawWindmill = (mx, my, sc) => {
        ctx.save(); ctx.translate(mx, my); ctx.scale(sc, sc);
        ctx.fillStyle = '#b48754'; ctx.strokeStyle = V_INK; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-6, -54); ctx.lineTo(6, -54); ctx.lineTo(14, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Horizontal tower struts (no X!)
        for(const yy of [-16, -32, -46]){ ctx.beginPath(); ctx.moveTo(-11 - yy*0.1, yy); ctx.lineTo(11 + yy*0.1, yy); ctx.stroke(); }
        // 8-spoke wooden turbine wheel offset 22.5° (zero 4-spoke!)
        ctx.save(); ctx.translate(0, -56);
        ctx.fillStyle = '#d4a66a';
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, 6.283); ctx.stroke();
        for(let i = 0; i < 8; i++){
          const a = (i * Math.PI / 4) + (Math.PI / 8);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a)*22, Math.sin(a)*22); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(Math.cos(a)*14, Math.sin(a)*14, 5, 2.4, a, 0, 6.283); ctx.fill(); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 6.283); ctx.fillStyle = '#f0cf88'; ctx.fill(); ctx.stroke();
        ctx.restore(); ctx.restore();
      };
      drawWindmill(W*0.33, wallTop + 6, 0.88);

      // Distant Clock-Tower silhouette (right-center behind Dust Town)
      const drawClockTower = (tx, ty, sc) => {
        ctx.save(); ctx.translate(tx, ty); ctx.scale(sc, sc);
        ctx.fillStyle = '#c9a676'; ctx.strokeStyle = V_INK; ctx.lineWidth = 2.2;
        rr(-18, -66, 36, 66, 3); ctx.fill(); ctx.stroke();
        // Shaded right side of tower
        ctx.fillStyle = 'rgba(91,58,40,0.30)'; ctx.fillRect(4, -64, 13, 62);
        // Pointed spire roof
        ctx.beginPath(); ctx.moveTo(-23, -66); ctx.lineTo(0, -96); ctx.lineTo(23, -66); ctx.closePath();
        ctx.fillStyle = '#6f8aa8'; ctx.fill(); ctx.stroke();
        // Clock face
        ctx.beginPath(); ctx.arc(0, -44, 11, 0, 6.283); ctx.fillStyle = '#fff5dc'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -51); ctx.moveTo(0, -44); ctx.lineTo(6, -42); ctx.stroke();
        ctx.restore();
      };
      drawClockTower(W*0.61, wallTop + 6, 0.82);
    } else {
      // Strong desert mesas in background (Wilderness)
      const drawMesaSil = (mx, mw, mh, col) => {
        ctx.fillStyle = col; ctx.strokeStyle = 'rgba(91,58,40,0.45)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(mx - mw*0.6, wallTop + 8);
        ctx.lineTo(mx - mw*0.42, wallTop - mh);
        ctx.lineTo(mx + mw*0.38, wallTop - mh);
        ctx.lineTo(mx + mw*0.58, wallTop + 8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      };
      drawMesaSil(W*0.26, 210, 44, '#dfae6c');
      drawMesaSil(W*0.52, 260, 52, '#d6a260');
      drawMesaSil(W*0.78, 220, 42, '#dfae6c');
    }

    // 4) Rounded green tree-line domes behind cliff (exact Clockwork General boss arena motif!)
    const treeSeed = isTown ? 31 : 73;
    const rng = seeded(treeSeed);
    for(let xx = -20; xx < W + 40; xx += 48 + rng()*28){
      const tall = rng() < 0.28;
      const rx = tall ? 13 + rng()*5 : 22 + rng()*14;
      const ry = tall ? 34 + rng()*14 : 18 + rng()*10;
      const ty = wallTop + 6;
      ctx.beginPath(); ctx.ellipse(xx, ty, rx, ry, 0, Math.PI, 0); ctx.closePath();
      outlineFill(tall ? '#647F5B' : (rng() < 0.5 ? '#78946D' : '#6C8762'), 2.4);
      // Sunlit top-left dome highlight
      ctx.fillStyle = 'rgba(220,255,190,0.34)';
      ctx.beginPath(); ctx.ellipse(xx - rx*0.28, ty - ry*0.48, rx*0.36, ry*0.26, -0.35, 0, 6.283); ctx.fill();
    }

    // 5) Layered Sandstone Cliff Wall along top edge (Clockwork General boss arena style!)
    const topY = (xx) => wallTop + Math.sin(xx * 0.015) * 3.5 + Math.cos(xx * 0.042) * 1.8;
    const botY = (xx) => horizY + Math.sin(xx * 0.018 + 1.2) * 3.2;

    const cliffPath = () => {
      ctx.beginPath();
      ctx.moveTo(0, topY(0));
      for(let xx = 0; xx <= W; xx += 12) ctx.lineTo(xx, topY(xx));
      ctx.lineTo(W, botY(W));
      for(let xx = W; xx >= 0; xx -= 12) ctx.lineTo(xx, botY(xx));
      ctx.closePath();
    };
    cliffPath();
    const cg = ctx.createLinearGradient(0, wallTop, 0, horizY + 6);
    cg.addColorStop(0, isTown ? '#B49B7C' : '#A68C6E');
    cg.addColorStop(0.45, isTown ? '#9C8366' : '#8E7559');
    cg.addColorStop(1, isTown ? '#826B52' : '#766048');
    ctx.fillStyle = cg; ctx.fill();
    ctx.save(); cliffPath(); ctx.clip();
    // Horizontal sedimentary strata bands
    const sp = seeded(isTown ? 109 : 211);
    for(let i = 0; i < 4; i++){
      const yy = wallTop + 9 + i * ((horizY - wallTop - 8) / 4);
      ctx.beginPath(); ctx.moveTo(0, yy);
      for(let xx = 0; xx <= W; xx += 24) ctx.lineTo(xx, yy + Math.sin(xx*0.035 + i)*2.5 + (sp()-0.5)*2);
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = i % 2 ? 'rgba(82,46,22,0.42)' : 'rgba(242,202,146,0.38)';
      ctx.stroke();
    }
    // Vertical rock fissures
    for(let xx = 16; xx < W; xx += 32 + sp()*36){
      ctx.beginPath();
      ctx.moveTo(xx, topY(xx) + 5);
      ctx.lineTo(xx + (sp()-0.5)*9, (topY(xx)+botY(xx))*0.5);
      ctx.lineTo(xx + (sp()-0.5)*11, botY(xx) - 3);
      ctx.lineWidth = 1.7; ctx.strokeStyle = 'rgba(65,36,18,0.46)'; ctx.stroke();
    }
    // Bottom contact AO shadow inside cliff base
    ctx.fillStyle = 'rgba(48,26,14,0.30)';
    ctx.fillRect(0, horizY - 12, W, 18);
    ctx.restore();
    cliffPath(); ctx.lineWidth = 3.0; ctx.strokeStyle = V_INK; ctx.stroke();

    // Chunky sunlit sandstone ledge capstones along the top rim (matching Clockwork General's sandbag/rock rim!)
    const sp2 = seeded(isTown ? 55 : 88);
    for(let xx = 8; xx < W + 24; xx += 30){
      const t0 = topY(xx);
      if(sp2() < 0.14) continue;
      const bw = 28 + sp2()*10, bh = 10 + sp2()*3;
      rr(xx - bw/2, t0 - bh/2 - 2, bw, bh, bh/2);
      const bg = ctx.createLinearGradient(0, t0 - bh, 0, t0 + bh/2);
      bg.addColorStop(0, '#f3dfb2'); bg.addColorStop(1, '#cba66c');
      ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = V_INK; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,242,0.65)';
      ctx.fillRect(xx - bw*0.32, t0 - bh/2, bw*0.42, 2.2);
    }
    ctx.restore();
  }

  // ===== 5. PERSPECTIVE-CONVERGING drawWild WRAPPER (GROUND + 0.8x..1.12x OBJECTS + UNWARPED HUD!) =====
  let VOL_GBUF = null, VOL_GCTX = null;
  let VOL_BACK = null, VOL_BCTX = null, VOL_BACK_KEY = '';
  const VOL_PAD = 80; // logical buffer rows stored above the camera so the north boundary can be sampled
  if(typeof a1HoldDyn==='function'){ const _ahd=a1HoldDyn; a1HoldDyn=()=>window.__forceWildBtns?false:_ahd(); }
  if(typeof a1Hold==='function'){ const _ah=a1Hold; a1Hold=()=>window.__forceWildBtns?false:_ah(); }
  const _origDrawWild = drawWild;

  drawWild = function(t){
    if(!WD || WD.cv || WD.map === 'star' || WD.map === 'jo'){
      return _origDrawWild(t);
    }
    if(typeof townLabelBegin==='function') townLabelBegin();
    const D = WD, h = D.h, cx = Math.round(D.cam.x), cy = Math.round(D.cam.y), M = WMAPS[D.map];
    const WZ = VIEW_SCALE;
    const horizY = Math.round(H * (D.map === 'town' ? 0.195 : 0.225));
    const camCenterX = cx + (W / WZ) * 0.5;

    // Reset main transform
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    ctx.fillStyle = '#e6c888';
    ctx.fillRect(0, 0, W, H);

    // Prepare high-res offscreen ground buffer
    const gw = Math.round(W * 2), gh = Math.round((H + VOL_PAD) * 2);
    if(!VOL_GBUF || VOL_GBUF.width !== gw || VOL_GBUF.height !== gh){
      VOL_GBUF = document.createElement('canvas');
      VOL_GBUF.width = gw; VOL_GBUF.height = gh;
      VOL_GCTX = VOL_GBUF.getContext('2d');
    }

    // 1) Render the REAL game's exact ground onto VOL_GBUF (unwarped world space)
    const realCtx = ctx;
    const x0 = cx - 140/WZ, x1 = cx + W/WZ + 140/WZ, y0 = cy - 120/WZ, y1 = cy + H/WZ + 120/WZ;
    const vis = (x, y, m) => x > x0 - (m||0) && x < x1 + (m||0) && y > y0 - (m||0) && y < y1 + (m||0);

    // Temporarily swap global ctx to VOL_GCTX to render exact live ground!
    ctx = VOL_GCTX;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = D.map === 'town' ? '#e6c888' : '#dfc78a';
    ctx.fillRect(0, 0, W, H + VOL_PAD);
    ctx.translate(0, VOL_PAD);
    ctx.save();
    if(WZ !== 1) ctx.scale(WZ, WZ);
    ctx.translate(-cx, -cy);
    if(D.map === 'town') townDrawFloor(t, x0, x1, y0, y1);
    else if(awMap(D.map)) awDrawFloor(t, x0, x1, y0, y1);
    else if(D.map === 'rdd' || D.map === 'rdf') rdDrawFloor(t, x0, x1, y0, y1);
    else if(typeof caDrawWildFloor === 'function') caDrawWildFloor(D, M, t, x0, x1, y0, y1);
    onbDrawGround(t); a1DrawGround(t); rdDrawGround(t); awDrawGround(t);
    ctx.restore();
    ctx = realCtx;

    // 2) Draw perspective-converging ground strips from horizY -> H
    const srcTop = horizY * 0.42;
    const srcSpan = H - srcTop;
    const dstSpan = H - horizY;
    const step = 2;
    for(let sy = 0; sy < H; sy += step){
      const td = (sy - horizY) / dstSpan;
      const ps = 0.80 + 0.32 * td; // 0.80x at top -> 1.12x at bottom!
      const srcY = srcTop + td * srcSpan;
      const dw = W * ps;
      const dx = (W - dw) * 0.5;
      ctx.drawImage(VOL_GBUF, 0, (srcY + VOL_PAD) * 2, gw, (step * srcSpan / dstSpan + 0.8) * 2, dx, sy, dw, step + 0.6);
    }

    // Fill subtle side margins near top where ps < 1.0 so no seams appear
    for(let sy = 0; sy < horizY + dstSpan * 0.65; sy += step){
      const td = (sy - horizY) / dstSpan;
      const ps = 0.80 + 0.32 * td;
      if(ps >= 1.0) break;
      const dx = (W - W * ps) * 0.5;
      const srcY = srcTop + td * srcSpan;
      ctx.drawImage(VOL_GBUF, 0, (srcY + VOL_PAD) * 2, 16, 4, 0, sy, dx + 1, step + 0.6);
      ctx.drawImage(VOL_GBUF, gw - 16, (srcY + VOL_PAD) * 2, 16, 4, W - dx - 1, sy, dx + 2, step + 0.6);
    }

    // Subtle converging perspective ground lines (like 32_act1_boss_bob_intro!)
    if(false){
    ctx.save();
    ctx.strokeStyle = 'rgba(130,86,44,0.13)';
    ctx.lineWidth = 1.6;
    const vpX = W * 0.5, vpY = -H * 0.85;
    for(let i = -5; i <= 5; i++){
      const bx = W * 0.5 + i * (W * 0.14);
      const tTop = (horizY - vpY) / (H - vpY);
      const tx = vpX + (bx - vpX) * tTop;
      ctx.beginPath(); ctx.moveTo(tx, horizY); ctx.lineTo(bx, H); ctx.stroke();
    }
    // Subtle horizontal distance bands
    for(const f of [0.16, 0.36, 0.60, 0.84]){
      const hy = horizY + dstSpan * f;
      ctx.beginPath(); ctx.moveTo(0, hy); ctx.lineTo(W, hy); ctx.stroke();
    }
    ctx.restore();
    }

    // Depth cueing: soft warm haze near horizon (far = lower saturation/contrast) + cliff-base AO shadow + richer bottom foreground
    if(false){
    const hazeG = ctx.createLinearGradient(0, horizY, 0, horizY + 135);
    hazeG.addColorStop(0, 'rgba(255,244,214,0.20)');
    hazeG.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = hazeG; ctx.fillRect(0, horizY, W, 135);
    }

    // North boundary y=0, projected with the same mapping as ground objects (projY).
    const northY = horizY + ((((0 - cy) * WZ) - srcTop) / srcSpan) * dstSpan;
    const cliffShift = northY - horizY;
    const cliffVisible = northY + 14 > 0;

    if(cliffVisible){
      const cliffAO = ctx.createLinearGradient(0, northY, 0, northY + 26);
      cliffAO.addColorStop(0, 'rgba(58,32,16,0.32)');
      cliffAO.addColorStop(1, 'rgba(58,32,16,0)');
      ctx.fillStyle = cliffAO; ctx.fillRect(0, northY, W, 26);
    }

    if(false){
    const nearG = ctx.createLinearGradient(0, H - 140, 0, H);
    nearG.addColorStop(0, 'rgba(91,58,40,0)');
    nearG.addColorStop(1, 'rgba(91,58,40,0.09)');
    ctx.fillStyle = nearG; ctx.fillRect(0, H - 140, W, 140);
    }

    // 3) Back layer is a world object on the north boundary. Cache it once, then blit at the projected position.
    if(cliffVisible){
      const cv = ctx.canvas;
      const TILES = 8;
      const backW = W * TILES;
      const pw = cv.width * TILES;
      const key = [cv.width, cv.height, D.map, W, H, horizY, dpr, scale].join('|');
      if(!VOL_BACK || VOL_BACK.width !== pw || VOL_BACK.height !== cv.height || VOL_BACK_KEY !== key){
        VOL_BACK = document.createElement('canvas');
        VOL_BACK.width = pw; VOL_BACK.height = cv.height;
        VOL_BCTX = VOL_BACK.getContext('2d');
        const mainCtxNow = ctx;
        const bt = mainCtxNow.getTransform();
        ctx = VOL_BCTX;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, VOL_BACK.width, VOL_BACK.height);
        ctx.setTransform(bt.a, bt.b, bt.c, bt.d, bt.e, bt.f);
        // One continuous strip, so horizontal scrolling never crosses a tile edge.
        drawVolBackLayer(D.map, 0, backW, H, horizY);
        if(typeof window.__catPalBack === 'function') window.__catPalBack(D.map, horizY);
        ctx = mainCtxNow;
        VOL_BACK_KEY = key;
      }
      const tdN = (((0 - cy) * WZ) - srcTop) / srcSpan;
      const psN = clamp(0.80 + 0.32 * tdN, 0.76, 1.16);
      let sx = cx * psN * WZ;
      sx = Math.max(0, Math.min(backW - W, sx));
      const pxScale = VOL_BACK.width / backW;
      ctx.save();
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      ctx.drawImage(VOL_BACK, sx * pxScale, 0, W * pxScale, VOL_BACK.height, 0, cliffShift, W, H);
      ctx.restore();
    }

    // 4) Build exact same Y-sorted object list as drawWild()
    const list = [];
    const O = D.obs;
    for(let gy = Math.floor(y0/200); gy <= Math.floor(y1/200); gy++)
      for(let gx = Math.floor(x0/200); gx <= Math.floor(x1/200); gx++){
        const a = O.G[gx+','+gy];
        if(a) for(const o of a) list.push({y:o.y, f:()=>wDrawObs(o,t)});
      }
    for(const p of wPois()){ if(!vis(p.x,p.y,120)) continue; list.push({y:p.y, f:()=>wDrawPoi(p,t)}); }
    a1DrawList(list,t); rdList(list,t,vis); awList(list,t,vis);
    if(D.map==='wild'&&wGateOn()&&!save.w.gate.found&&vis(W_GATE.x,W_GATE.y,200)) list.push({y:W_GATE.y,f:()=>wDrawGateHidden(t)});
    if(D.map==='wild'&&!(save.cave&&save.cave.found)&&vis(CV_ENT.x,CV_ENT.y,120)) list.push({y:CV_ENT.y,f:()=>cvDrawEntrance(t,false)});
    for(const L of D.loot) if(vis(L.x,L.y,60)) list.push({y:L.y,f:()=>cvDrawLoot(L,t)});
    if(D.pile&&vis(D.pile.x,D.pile.y)) list.push({y:D.pile.y,f:()=>cvDrawPile(D.pile,t)});
    for(const cn of D.coins) if(vis(cn.x,cn.y)) list.push({y:cn.y-1,f:()=>{ const b=Math.sin(t*6+cn.x)*2, tw=0.55+0.45*Math.sin(t*10+cn.x); caShadow(cn.x+1,cn.y+2,8,3,0.28); ctx.beginPath(); ctx.arc(cn.x,cn.y-6+b,6.4,0,6.28); outlineFill('#7ae02e',2.1); /*__catPalCoin*/ ctx.beginPath(); ctx.arc(cn.x-1.6,cn.y-8+b,1.8,0,6.28); ctx.fillStyle='rgba(255,255,230,'+(0.45+0.4*tw)+')'; ctx.fill(); T('$',cn.x,cn.y-5.5+b,8,INK,'center',0); }});
    onbList(list,vis,t);
    for(const e of D.en) if(vis(e.x,e.y,40)) list.push({y:e.y,f:()=>{ wDrawFoe(e,t); if(e.snare>0) yeoniDrawRope(e,e.snare,t); }});
    if(D.boss&&vis(D.boss.x,D.boss.y,120)) list.push({y:D.boss.y+30,f:()=>wDrawBoss(D.boss,t)});
    list.push({y:h.y,f:()=>{ hfHeroPre(h,t,h.hp,h.maxHp); drawHero(h,t,{gun:wGun().base,ch:jHeroCh(),look:h.look}); hfHeroPost(h,t); }});

    list.sort((a,b) => a.y - b.y);

    // Helper: project any world y -> (py, ps) matching the exact perspective ground!
    const projY = (wy) => {
      const rawSy = (wy - cy) * WZ;
      const td = (rawSy - srcTop) / srcSpan;
      const py = horizY + td * dstSpan;
      const ps = clamp(0.80 + 0.32 * td, 0.76, 1.16);
      return { py, ps, td };
    };

    // Draw every world object with perspective scale & exact ground-locked projection!
    for(const it of list){
      const { py, ps, td } = projY(it.y);
      if(py < -180 || py > H + 120) continue;
      ctx.save();
      ctx.translate(W * 0.5, py);
      ctx.scale(ps * WZ, ps * WZ);
      ctx.translate(-camCenterX, -it.y);
      it.f();
      ctx.restore();
    }

    // 5) Bullets, sparks, and floating damage text projected in matching perspective!
    if(Array.isArray(D.sh)) for(const s of D.sh){
      if(!vis(s.x,s.y,40)) continue;
      const { py, ps } = projY(s.y);
      ctx.save(); ctx.translate(W*0.5, py); ctx.scale(ps*WZ, ps*WZ); ctx.translate(-camCenterX, -s.y);
      if(typeof wDrawBeam === 'function') wDrawBeam(s, t);
      ctx.restore();
    }
    if(Array.isArray(D.fx)) for(const f of D.fx){
      if(!vis(f.x,f.y,40)) continue;
      const { py, ps } = projY(f.y);
      ctx.save(); ctx.translate(W*0.5, py); ctx.scale(ps*WZ, ps*WZ); ctx.translate(-camCenterX, -f.y);
      if(typeof wDrawSpark === 'function') wDrawSpark(f);
      ctx.restore();
    }
    if(h){
      const { py, ps } = projY(h.y);
      ctx.save(); ctx.translate(W * 0.5, py); ctx.scale(ps * WZ, ps * WZ); ctx.translate(-camCenterX, -h.y);
      hfHeroPre(h,t,h.hp,h.maxHp); drawHero(h,t,{gun:wGun().base,ch:jHeroCh(),look:h.look}); hfHeroPost(h,t);
      if(typeof townLabelSetHero==='function') townLabelSetHero(h);
      ctx.restore();
    }
    if(Array.isArray(D.txt)) for(const tx of D.txt){
      if(!vis(tx.x,tx.y,40)) continue;
      const { py, ps } = projY(tx.y);
      ctx.save(); ctx.translate(W*0.5, py); ctx.scale(ps*WZ, ps*WZ); ctx.translate(-camCenterX, -tx.y);
      T(tx.s, tx.x, tx.y, tx.sz || 13, tx.c || '#fff4c8', 'center', 3.2);
      ctx.restore();
    }

    // 6) EXACT LIVE HUD — 100% unscaled, unwarped, identical to the real game!
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    if(typeof drawHudV5B === 'function'){ drawHudV5B(D, t); return; }
    wDrawHud(t);
    wDrawMini(t);
    if(!D.dead && !wOvShown()){
      drawControls();
      hudTC(()=>{ jDrawTut(); onbDrawHud(t); if(rdOn()) rdHud(t); });
      awHud(t);
    }
    if((D.map==='jo'||D.map==='wild'||D.map==='town') && !D.dead && !wOvShown()){
      if(D.map==='jo') joHud(t);
      hudTL(()=>{ joCaseChip(t); a1Hud(t); a1Chip(t); if(typeof a2Chip==='function') a2Chip(t); });
      if(typeof a3Chip==='function') a3Chip(t);
    }
  };
})();

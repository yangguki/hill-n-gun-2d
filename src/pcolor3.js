/* ===== v3 Color Hierarchy (Gunslinger Cat 3-Tier Principle) + Sunglasses Hero =====
   Builds on top of v2 (pvol3d.js). Leaves live HUD layout intact.
   Tier 1 (Background): palest cream-sand ground, muted taupe cliffs, grey-green cacti/bushes, soft cream buildings.
   Tier 2 (Characters): richer, darker, higher-contrast hero (deep navy-teal striped poncho + cute sunglasses in all 4 dirs)
                        vs cooler/darker indigo-slate outlaws.
   Tier 3 (Effects & Rewards): brightest/most saturated pure-white core + cyan/gold glow bullets, vivid star sparks,
                               bold white damage numbers with dark-brown outline, vivid gold coins. */
(()=>{
  const C_INK = '#1E120A'; // slightly deeper dark-brown ink for crisp Tier 2/3 pop

  // ===== 1. TIER 1 BACKGROUND: MUTED GREY-GREEN CACTI & BUSHES, MUTED TAUPE MESAS/ROCKS =====
  caBush = function(x, y, s){
    s = (s || 1) * 1.20;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    caShadow(4, 5, 20, 7, 0.34);
    caShadow(0, 3, 14, 4.5, 0.26);
    // Muted grey-green sage lobes (Tier 1: low saturation so characters pop!)
    for(const [dx, dy, r, c] of [[-9.5,-8.5,10.4,'#607C58'],[9.5,-10,10.4,'#6E8B65'],[0,-18.5,11.6,'#7E9C74']]){
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, 6.283); outlineFill(c, 2.5);
      // Soft 3-tone shading (restrained highlight so it stays behind Tier 2/3)
      ctx.save(); ctx.beginPath(); ctx.arc(dx, dy, r*0.94, 0, 6.283); ctx.clip();
      ctx.fillStyle = 'rgba(242,246,232,0.28)';
      ctx.beginPath(); ctx.ellipse(dx - r*0.28, dy - r*0.32, r*0.40, r*0.26, -0.4, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(48,62,44,0.26)';
      ctx.beginPath(); ctx.arc(dx + r*0.35, dy + r*0.35, r*0.85, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  caCactus = function(x, y, s){
    s = (s || 1) * 1.22;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    caShadow(5, 6, 22, 7.5, 0.36);
    caShadow(0, 3, 13, 4.5, 0.26);
    const arm = (sd, ay, up) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(sd*6, ay); ctx.lineTo(sd*18, ay); ctx.quadraticCurveTo(sd*20, ay, sd*20, ay - up);
      ctx.lineWidth = 10.8; ctx.strokeStyle = '#2A1D14'; ctx.stroke();
      ctx.lineWidth = 6.8; ctx.strokeStyle = sd < 0 ? '#74926B' : '#637F5B'; ctx.stroke();
      ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(232,244,224,0.45)';
      ctx.beginPath(); ctx.moveTo(sd*18.1 - 1.2, ay - 2); ctx.lineTo(sd*18.1 - 1.2, ay - up + 3); ctx.stroke();
    };
    arm(-1, -18, 18); arm(1, -26, 22);
    rr(-8.6, -47, 17.2, 49, 8.6); outlineFill('#729069', 2.9);
    ctx.save(); rr(-8.6, -47, 17.2, 49, 8.6); ctx.clip();
    const g = ctx.createLinearGradient(-9, 0, 9, 0);
    g.addColorStop(0, 'rgba(236,246,228,0.38)');
    g.addColorStop(0.35, 'rgba(255,255,255,0)');
    g.addColorStop(0.7, 'rgba(46,64,44,0.24)');
    g.addColorStop(1, 'rgba(34,48,32,0.40)');
    ctx.fillStyle = g; ctx.fillRect(-10, -48, 20, 52);
    ctx.restore();
    ctx.strokeStyle = 'rgba(38,54,36,0.45)'; ctx.lineWidth = 1.2;
    for(const xx of [-3.4, 0.4, 4.0]){ ctx.beginPath(); ctx.moveTo(xx, -42); ctx.lineTo(xx, -2); ctx.stroke(); }
    ctx.restore();
  };

  caRock = function(x, y, r, col){
    r = (r || 16) * 1.15; col = '#C7B69A'; // muted pale sandstone
    caShadow(x + 7, y + r*0.42, r*1.38, r*0.40, 0.36);
    const poly = () => {
      ctx.beginPath();
      ctx.moveTo(x - r, y + r*0.24); ctx.lineTo(x - r*0.76, y - r*0.50);
      ctx.lineTo(x - r*0.14, y - r*1.04); ctx.lineTo(x + r*0.54, y - r*0.78);
      ctx.lineTo(x + r*1.02, y - r*0.02); ctx.lineTo(x + r*0.72, y + r*0.38);
      ctx.closePath();
    };
    poly(); outlineFill(col, 2.8);
    ctx.save(); poly(); ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x - r*0.76, y - r*0.50); ctx.lineTo(x - r*0.14, y - r*1.04);
    ctx.lineTo(x + r*0.54, y - r*0.78); ctx.lineTo(x + r*0.08, y - r*0.20); ctx.lineTo(x - r*0.44, y - r*0.24);
    ctx.closePath(); ctx.fillStyle = 'rgba(250,246,236,0.58)'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + r*0.08, y - r*0.20); ctx.lineTo(x + r*1.02, y - r*0.02);
    ctx.lineTo(x + r*0.72, y + r*0.38); ctx.lineTo(x - r*0.12, y + r*0.36);
    ctx.closePath(); ctx.fillStyle = 'rgba(84,66,48,0.38)'; ctx.fill();
    ctx.restore();
    poly(); ctx.lineWidth = 2.8; ctx.strokeStyle = '#2B1E15'; ctx.stroke();
  };

  // Muted taupe-brown sandstone mesa rocks (Tier 1: calm framing, zero orange/red saturation!)
  brMesa = function(x, y, w, h){
    caShadow(x + 14, y + 10, w*1.18, w*0.30, 0.36);
    caShadow(x + 2, y + 4, w*1.04, w*0.18, 0.30);
    const tw = w*0.64, lip = h*0.26;
    const face = () => {
      ctx.beginPath();
      ctx.moveTo(x - w, y); ctx.lineTo(x - w*0.88, y - h + lip);
      ctx.lineTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
      ctx.lineTo(x + w*0.92, y - h + lip*0.92); ctx.lineTo(x + w, y);
      ctx.closePath();
    };
    face(); outlineFill('#A68D6F', 3.0);
    ctx.save(); face(); ctx.clip();
    const bands = ['#B8A082', '#A68D6F', '#937B60', '#806A52'];
    for(let i = 0; i < bands.length; i++){
      const by = y - h + lip + i*((h - lip)/bands.length);
      ctx.fillStyle = bands[i];
      ctx.fillRect(x - w - 2, by, w*2 + 4, (h - lip)/bands.length + 2);
      ctx.strokeStyle = 'rgba(56,42,30,0.30)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - w, by); ctx.lineTo(x + w, by + (i%2 ? 2 : -2)); ctx.stroke();
    }
    const gf = ctx.createLinearGradient(x - w, 0, x + w, 0);
    gf.addColorStop(0, 'rgba(248,244,232,0.26)');
    gf.addColorStop(0.4, 'rgba(248,244,232,0)');
    gf.addColorStop(0.72, 'rgba(60,46,34,0.28)');
    gf.addColorStop(1, 'rgba(42,30,22,0.44)');
    ctx.fillStyle = gf; ctx.fillRect(x - w - 2, y - h - 2, w*2 + 4, h + 6);
    ctx.restore();
    face(); ctx.lineWidth = 3.0; ctx.strokeStyle = '#2B1E15'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - tw, y - h); ctx.lineTo(x + tw*0.80, y - h*0.98);
    ctx.lineTo(x + tw*0.62, y - h + lip*0.58); ctx.lineTo(x - tw*0.90, y - h + lip*0.64);
    ctx.closePath();
    outlineFill('#E4DAC4', 2.4);
  };

  // Soften Dust Town buildings into Tier 1 (paler cream/stone walls, muted roofs) while keeping v2 3/4 depth!
  const _v2TownBld = townBld;
  townBld = function(b, t){
    const mutedB = Object.assign({}, b, {
      wall: b.id === 'diner' ? '#EDE5D2' : (b.id === 'store' ? '#EFE9DA' : '#EAE2CE'),
      roof: (b.id === 'diner' ? '#8a6f4e' : (b.id === 'store' ? '#806f51' : '#7d6849')),
    });
    _v2TownBld(mutedB, t);
  };

  // ===== 2. TIER 2 HERO: DEEP NAVY-TEAL STRIPED PONCHO + CUTE SUNGLASSES IN ALL 4 DIRECTIONS =====
  function drawCuteSunglasses(dir, shiftX){
    // Cute rounded-aviator sunglasses with dark brown/black lenses & 1 crisp white diagonal highlight line!
    ctx.save();
    if(dir === 'up'){
      // Back view: show slim dark-brown temple arm tips & strap wrapping around back of head!
      ctx.strokeStyle = '#1E120A'; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-18.2, -13); ctx.quadraticCurveTo(0, -10.5, 18.2, -13); ctx.stroke();
      // Subtle metallic temple clasps on left/right edges
      ctx.fillStyle = '#E8B84A';
      ctx.beginPath(); ctx.arc(-16.5, -13, 2.0, 0, 6.283); ctx.arc(16.5, -13, 2.0, 0, 6.283); ctx.fill();
      ctx.restore();
      return;
    }
    const sx = shiftX || 0;
    const isSide = (dir === 'left' || dir === 'right');
    const lx = (isSide ? (dir === 'right' ? -1.5 : -9.8) : -6.8) + sx;
    const rx = (isSide ? (dir === 'right' ? 9.8 : 1.5) : 6.8) + sx;
    const ly = -12.6;
    const lRx = isSide ? (dir === 'right' ? 4.4 : 5.5) : 5.4;
    const rRx = isSide ? (dir === 'right' ? 5.5 : 4.4) : 5.4;
    const ry = 4.2;

    // Temple arm on side views
    if(dir === 'right'){
      ctx.strokeStyle = '#180E0A'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(lx - lRx, ly - 1); ctx.lineTo(-17.5, ly - 2.2); ctx.stroke();
    } else if(dir === 'left'){
      ctx.strokeStyle = '#180E0A'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(rx + rRx, ly - 1); ctx.lineTo(17.5, ly - 2.2); ctx.stroke();
    }

    // Bridge between lenses
    ctx.strokeStyle = '#180E0A'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(lx + lRx - 1, ly - 1.2); ctx.quadraticCurveTo((lx+rx)*0.5, ly - 2.6, rx - rRx + 1, ly - 1.2); ctx.stroke();

    // Draw each dark lens with thick dark frame + 1 crisp diagonal white highlight line!
    for(const [cx, rX] of [[lx, lRx], [rx, rRx]]){
      // Rounded aviator lens path (flat-ish top, cute round bottom)
      ctx.beginPath();
      ctx.moveTo(cx - rX, ly - ry*0.65);
      ctx.quadraticCurveTo(cx, ly - ry*1.08, cx + rX, ly - ry*0.65);
      ctx.quadraticCurveTo(cx + rX*1.08, ly + ry*0.95, cx, ly + ry*1.05);
      ctx.quadraticCurveTo(cx - rX*1.08, ly + ry*0.95, cx - rX, ly - ry*0.65);
      ctx.closePath();
      const lg = ctx.createLinearGradient(cx - rX, ly - ry, cx + rX, ly + ry);
      lg.addColorStop(0, '#36241B');
      lg.addColorStop(0.55, '#201510');
      lg.addColorStop(1, '#120B08');
      ctx.fillStyle = lg; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#140B07'; ctx.stroke();

      // ONE crisp white diagonal highlight line per lens!
      ctx.save(); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,250,0.92)'; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - rX*0.58, ly + ry*0.25);
      ctx.lineTo(cx + rX*0.18, ly - ry*0.72);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Override drawHero_0 with Tier 2 rich deep navy-teal poncho + darker outline/shadow + 4-dir cute sunglasses!
  drawHero_0 = function(h, t, opts){
    opts = opts || {};
    { const chId = opts.ch !== undefined ? opts.ch : h.ch; if(chId && chId !== 'hero' && HC.has(chId)){ drawHeroCh(h, t, opts, chId); return; } }
    const LK = opts.look !== undefined ? opts.look : h.look, LP = LK ? lookPal(LK) : null;
    // Rich Tier 2 hero palette: warm honey-gold straw hat, burnt-orange band, deep navy-teal poncho!
    const PAL = Object.assign({
      cape: '#1A536C', pon: '#1A536C', stripe: '#FFF7E4',
      hair: '#7A4626', brim: '#ECC052', hat: '#F6CE62', band: '#E87E2A',
      skin: '#FFD8B4', boot: '#462614'
    }, opts.pal || {});

    const rolling = h.roll > 0, mv = Math.hypot(h.dx || 0, h.dy || 0), moving = mv > 0.1;
    const ph = (h.step || 0), sq = moving ? Math.sin(ph*2)*0.06 : Math.sin(t*3)*0.025;
    const blinkInv = h.inv > 0 && !rolling && Math.floor(t*24) % 2 === 0;

    // Determine facing direction ('down', 'up', 'left', 'right')
    let dir = opts.dir;
    if(!dir){
      if(Math.abs(h.dy || 0) > Math.abs(h.dx || 0) * 1.15 && (h.dy || 0) < -0.25) dir = 'up';
      else if((h.dx || 0) < -0.25 || Math.cos(h.aim || 0) < -0.55) dir = 'left';
      else if((h.dx || 0) > 0.25 || Math.cos(h.aim || 0) > 0.55) dir = 'right';
      else dir = 'down';
    }
    const shiftX = dir === 'right' ? 2.2 : (dir === 'left' ? -2.2 : 0);

    ctx.save(); ctx.translate(h.x, h.y);
    // Darker, richer grounded foot shadow (Tier 2 grounding!)
    caShadow(2, 19, 30, 10, 0.58);
    caShadow(0, 17, 20, 6.5, 0.42);

    ctx.scale(1.28, 1.28);
    if(rolling){
      const f = 1 - h.roll/(h.rollMax || 0.28);
      ctx.translate(0, -4 - Math.sin(f*Math.PI)*6);
      ctx.rotate(f * -6.28 * (h.rdx >= 0 ? -1 : 1));
      ctx.scale(0.9, 0.9);
    } else {
      ctx.translate(0, moving ? -Math.abs(Math.sin(ph))*2.4 : 0);
      ctx.scale(1 - sq, 1 + sq);
    }
    if(blinkInv || (h.hurt > 0 && Math.floor(t*30) % 2 === 0)) ctx.globalAlpha = 0.6;
    if(h.hurt > 0.18 || (typeof HF_FLASH !== 'undefined' && HF_FLASH && !rolling)) FLASH = true;

    const lg = moving && !rolling ? Math.sin(ph)*3 : 0;
    // Boots
    ell(-6, 16 - Math.max(0, lg), 5.8, 4.2, PAL.boot, 2.8);
    ell(6, 16 - Math.max(0, -lg), 5.8, 4.2, PAL.boot, 2.8);

    // Rich deep navy-teal striped poncho (zero color overlap with pale cream-sand ground!)
    const ponPath = () => {
      ctx.beginPath(); ctx.moveTo(-16.5, -2); ctx.lineTo(16.5, -2); ctx.lineTo(20.5, 15.5); ctx.lineTo(-20.5, 15.5); ctx.closePath();
    };
    ponPath(); outlineFill(PAL.pon, 3.6);
    ctx.save(); ponPath(); ctx.clip();
    // Crisp warm-white horizontal stripes + deep teal base
    ctx.fillStyle = FLASH ? '#fff' : PAL.stripe; ctx.fillRect(-22, 2.0, 44, 3.2);
    ctx.fillStyle = FLASH ? '#fff' : '#134054'; ctx.fillRect(-22, 5.2, 44, 3.0);
    ctx.fillStyle = FLASH ? '#fff' : PAL.stripe; ctx.fillRect(-22, 8.2, 44, 2.8);
    ctx.fillStyle = FLASH ? '#fff' : '#0F3344'; ctx.fillRect(-22, 11.0, 44, 5.0);
    // 3-tone cylindrical lighting across poncho (lit top-left, dark bottom-right)
    const pg = ctx.createLinearGradient(-20, -2, 20, 15);
    pg.addColorStop(0, 'rgba(255,250,230,0.22)');
    pg.addColorStop(0.45, 'rgba(255,255,255,0)');
    pg.addColorStop(1, 'rgba(12,24,36,0.38)');
    ctx.fillStyle = pg; ctx.fillRect(-22, -4, 44, 22);
    ctx.restore();
    ponPath(); ctx.lineWidth = 3.6; ctx.strokeStyle = C_INK; ctx.stroke();

    // Golden bandana + bright 5-point sheriff star (front/side views)
    if(dir !== 'up'){
      ctx.beginPath(); ctx.moveTo(-8.5 + shiftX*0.4, -2); ctx.lineTo(8.5 + shiftX*0.4, -2); ctx.lineTo(shiftX*0.5, 6.2); ctx.closePath();
      outlineFill('#F5A638', 2.3);
      starPath(shiftX*0.5, 3.6, 5.8, 0); outlineFill('#FFE138', 1.9);
      starPath(shiftX*0.5, 3.6, 2.4, 0); ctx.fillStyle = '#FFFCE0'; ctx.fill();
    }

    // Round 2-head-tall head with 3-tone warm shading
    ell(0, -16, 18.4, 16.2, PAL.skin, 3.8);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -16, 18.4, 16.2, 0, 0, 6.28); ctx.clip(); ctx.fillStyle='rgba(155,78,36,0.18)'; ctx.beginPath(); ctx.ellipse(8, -11, 16, 15, 0, 0, 6.28); ctx.fill(); ctx.restore();
    caHi(-6, -23, 6.0, 3.2, -0.4);

    if(dir === 'up'){
      // Back of head hair dome
      ctx.beginPath(); ctx.ellipse(0, -17, 17.6, 14.8, 0, Math.PI*0.88, Math.PI*2.12);
      ctx.lineTo(15, -8); ctx.quadraticCurveTo(0, -5, -15, -8); ctx.closePath();
      outlineFill(PAL.hair, 2.6);
      drawCuteSunglasses('up', 0);
    } else {
      // Hair fringe
      ctx.beginPath(); ctx.moveTo(-16, -18); ctx.quadraticCurveTo(-8, -13.5, -2, -21); ctx.quadraticCurveTo(6, -15.5, 16, -18); ctx.lineTo(16, -23); ctx.lineTo(-16, -23); ctx.closePath();
      outlineFill(PAL.hair, 2.5);
      // Keep the adorable rosy blush cheeks clearly visible below the sunglasses!
      if(!FLASH){
        ell(-11.2 + shiftX*0.6, -7.8, 3.7, 2.2, 'rgba(255,112,136,0.62)', 0);
        ell(11.2 + shiftX*0.6, -7.8, 3.7, 2.2, 'rgba(255,112,136,0.62)', 0);
      }
      // Cute smile
      ctx.strokeStyle = C_INK; ctx.lineWidth = 2.1;
      ctx.beginPath(); ctx.arc(shiftX*0.8, -6.2, 3.1, 0.14*Math.PI, 0.86*Math.PI); ctx.stroke();
      // CUTE SUNGLASSES!
      drawCuteSunglasses(dir, shiftX);
    }

    // Straw Hat (rich warm honey-gold + burnt-orange band + 3-tone highlight + white dot!)
    ctx.save(); ctx.translate(0, -27); ctx.rotate(-0.05 + (moving ? Math.sin(ph)*0.03 : 0));
    ctx.beginPath(); ctx.ellipse(0, 2, 27.8, 7.5, 0, 0, 6.28); outlineFill(PAL.brim, 3.5);
    ctx.beginPath(); ctx.moveTo(-12.5, 2); ctx.quadraticCurveTo(-13.5, -17.5, -5, -17.5); ctx.quadraticCurveTo(0, -10.5, 5, -17.5); ctx.quadraticCurveTo(13.5, -17.5, 12.5, 2); ctx.closePath();
    outlineFill(PAL.hat, 3.5);
    // 3-tone sunlit top-left ellipse + crisp white specular dot on crown
    caHi(-4.5, -11.5, 5.4, 2.4, -0.35);
    ctx.fillStyle = 'rgba(255,255,244,0.88)';
    ctx.beginPath(); ctx.ellipse(-5.5, -12.5, 2.4, 1.3, -0.35, 0, 6.283); ctx.fill();
    // Burnt-orange hat band (separates from background!)
    ctx.fillStyle = FLASH ? '#fff' : PAL.band;
    rr(-12.5, -3.4, 25, 5.2, 1.6); ctx.fill(); ctx.lineWidth = 1.9; ctx.strokeStyle = C_INK; ctx.stroke();
    ctx.restore();

    // Gun (drawn in front unless back-facing)
    const gun = opts.gun || (R ? R.gun : 'revolver');
    if(!rolling && !opts.noGun){
      ctx.save(); ctx.translate(0, 3);
      const a = opts.aim !== undefined ? opts.aim : h.aim;
      const flp = Math.cos(a) < 0;
      ctx.rotate(a); ctx.translate(-(h.recoil || 0)*4, 0);
      if(flp) ctx.scale(1, -1);
      if(opts.glow){ ctx.shadowColor = opts.glow; ctx.shadowBlur = 10*scale*dpr; }
      if(gun === 'gat') HW.setSpin(h.spinPh || 0);
      gunSprite(gun); ell(2, 1, 4.6, 4.4, '#ffd8b4', 2.4);
      // Muzzle flash if shooting pose!
      if(opts.shootFlash){
        ctx.save(); ctx.translate(25, -2);
        starPath(0, 0, 12, 0.3); ctx.fillStyle = '#FFE038'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C_INK; ctx.stroke();
        starPath(0, 0, 6, 0.3); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    FLASH = false;
    ctx.restore();
  };

  // ===== 3. TIER 2 OUTLAWS: COOLER & DARKER SLATE-INDIGO SO FRIEND & FOE SEPARATE INSTANTLY =====
  const _v2Outlaw = drawOutlaw_0;
  drawOutlaw_0 = function(x, y, s, col, opts){
    const coolOpts = Object.assign({
      poncho: '#2B2E4C',
      skin: '#5B98B8',
      hat: '#1C2032',
      hat2: '#292E48',
    }, opts || {});
    _v2Outlaw(x, y, s, '#298EA6', coolOpts);
  };

  // ===== 4. TIER 3 EFFECTS & REWARDS: HIGHEST SATURATION & BRIGHTNESS (PURE WHITE CORE + CYAN/GOLD GLOW!) =====
  wDrawBeam = function(s, t){
    const L = 0.16, x0 = s.x - s.vx*L, y0 = s.y - s.vy*L, gold = !!s.star;
    ctx.save(); ctx.lineCap = 'round';
    // Vivid outer cyan/gold energy glow trail
    ctx.globalAlpha = 0.42; ctx.strokeStyle = gold ? '#FFD426' : '#1EE4FF'; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.globalAlpha = 0.92; ctx.strokeStyle = gold ? '#FFE878' : '#7EF4FF'; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(s.x, s.y); ctx.stroke();
    // Blazing pure white core
    ctx.globalAlpha = 1; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(s.x - s.vx*L*0.65, s.y - s.vy*L*0.65); ctx.lineTo(s.x, s.y); ctx.stroke();
    // Glowing bullet head
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vy, s.vx));
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 4.6, 0, 0, 6.283);
    outlineFill(gold ? '#FFD838' : '#4EEBFF', 2.0);
    ctx.beginPath(); ctx.ellipse(1.5, 0, 4.6, 2.2, 0, 0, 6.283); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.restore(); ctx.restore();
  };

  wDrawSpark = function(f){
    const q = clamp(f.t / 0.34, 0, 1); if(q >= 1) return;
    ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = 1 - q*0.65;
    // Vivid golden-cyan burst rays
    ctx.strokeStyle = '#FFE038'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    for(let k = 0; k < 8; k++){
      const a = (f.a || 0) + Math.PI + (k - 3.5)*0.42, r0 = 3 + q*8, r1 = 14 + q*24;
      ctx.beginPath(); ctx.moveTo(Math.cos(a)*r0, Math.sin(a)*r0); ctx.lineTo(Math.cos(a)*r1, Math.sin(a)*r1); ctx.stroke();
    }
    // Crisp star spark with pure white core
    starPath(0, 0, 13*(1 - q*0.5) + 4, q*2.2); ctx.fillStyle = '#FFE038'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = C_INK; ctx.stroke();
    starPath(0, 0, 6.5*(1 - q*0.4) + 2, q*2.2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    // Bold pure-white damage number with thick dark-brown outline (Gunslinger Cat style!)
    if(f.n > 0){
      const ny = -28 - q*22;
      T('-' + f.n, 8, ny, 26, '#FFFFFF', 'center', 6.2);
    }
    ctx.restore();
  };

  // ===== 5. PALE CREAM-SAND GROUND & MUTED CLIFF OVERLAY PASS IN drawWild =====
  if (typeof stepWild === 'function') {
    const _v2StepWild = stepWild;
    stepWild = function(dt){ if(window.__freezeCombatShot || window.__closeupMode) return; return _v2StepWild(dt); };
  }
  const _v2DrawWild = drawWild;
  drawWild = function(t){
    if(window.__closeupMode){ window.__renderHeroCloseup(); return; }
    return _v2DrawWild(t);
  };
  // Also soften ground wash by wrapping townDrawFloor & caDrawWildFloor so VOL_GBUF receives calm pale cream-sand!
  const _origTownFloor = townDrawFloor;
  townDrawFloor = function(t, x0, x1, y0, y1){
    _origTownFloor(t, x0, x1, y0, y1);
    // Soft pale cream-sand lift (lowers ground saturation/contrast cleanly into Tier 1!)
    ctx.fillStyle = 'rgba(245, 240, 228, 0.36)';
    ctx.fillRect(x0 - 40, y0 - 40, (x1 - x0) + 80, (y1 - y0) + 80);
  };
  if(typeof caDrawWildFloor === 'function'){
    const _origWildFloor = caDrawWildFloor;
    caDrawWildFloor = function(D, M, t, x0, x1, y0, y1){
      _origWildFloor(D, M, t, x0, x1, y0, y1);
      ctx.fillStyle = 'rgba(244, 238, 224, 0.38)';
      ctx.fillRect(x0 - 40, y0 - 40, (x1 - x0) + 80, (y1 - y0) + 80);
    };
  }

  // Expose helper for rendering the 03_hero_sunglasses_closeup showcase directly from the game's own drawHero_0!
  window.__renderHeroCloseup = function(){
    const CW = 1280, CH = 720;
    ctx.setTransform(ctx.canvas.width / CW, 0, 0, ctx.canvas.height / CH, 0, 0);
    // Clean pale cream studio card background
    const bg = ctx.createLinearGradient(0, 0, 0, CH);
    bg.addColorStop(0, '#F5EFE0'); bg.addColorStop(1, '#E8DEC6');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, CW, CH);

    // Header bar
    ctx.fillStyle = '#3B2618'; ctx.fillRect(0, 0, CW, 68);
    ctx.fillStyle = '#F2C14E'; ctx.fillRect(0, 68, CW, 4);
    T('주인공 보안관 · 선글라스 & 색감 v3 (4방향 + 사격 포즈 · 게임 실렌더)', CW/2, 36, 22, '#FFF6E0', 'center', 3);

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
      // Card frame
      rr(cx, cardY, cardW, cardH, 18);
      ctx.fillStyle = '#FAF5E8'; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#3B2618'; ctx.stroke();

      // Ground stage oval inside card
      ctx.fillStyle = '#EAE1CA';
      ctx.beginPath(); ctx.ellipse(cx + cardW/2, cardY + 258, 76, 24, 0, 0, 6.283); ctx.fill();

      // Draw enlarged hero (3.1x) directly with the game's own drawHero_0!
      ctx.save();
      ctx.translate(cx + cardW/2, cardY + 225);
      ctx.scale(2.85, 2.85);
      const mockH = { x: 0, y: 0, dx: 0, dy: 0, aim: p.aim, roll: 0, step: 0, hurt: 0, inv: 0, recoil: p.shoot ? 0.6 : 0 };
      drawHero_0(mockH, 0.5, { dir: p.dir, aim: p.aim, noGun: p.noGun, shootFlash: p.shoot, gun: 'revolver' });
      ctx.restore();

      // Label pill at bottom of card
      rr(cx + 22, cardY + cardH - 54, cardW - 44, 36, 10);
      ctx.fillStyle = p.shoot ? '#1A536C' : '#E8D9BC'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#261910'; ctx.stroke();
      T(p.label, cx + cardW/2, cardY + cardH - 35, 16, p.shoot ? '#FFF8E6' : '#261910', 'center', 0);
    });

    // Bottom palette swatch strip showing Tier 1 -> Tier 2 -> Tier 3 separation
    const sy = 552;
    rr(startX, sy, totalW, 124, 16);
    ctx.fillStyle = '#FAF5E8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#3B2618'; ctx.stroke();
    T('3단계 색감 위계 적용 (배경 연하게 → 캐릭터 짙고 선명하게 → 이펙트·보상 최고 채도)', CW/2, sy + 26, 15, '#3B2618', 'center', 0);

    const swatches = [
      ['배경 땅', '#EAE1CA'], ['배경 절벽', '#A58B6D'], ['배경 선인장', '#729069'],
      ['주인공 모자', '#F6CE62'], ['주인공 판초', '#1A536C'], ['선글라스', '#201510'],
      ['적 코트', '#2B2E4C'], ['적 피부', '#5B98B8'],
      ['탄 글로우', '#1EE4FF'], ['히트/코인', '#FFD838']
    ];
    const swW = (totalW - 44) / swatches.length;
    swatches.forEach(([nm, hex], idx) => {
      const sx = startX + 22 + idx * swW + swW/2;
      ctx.beginPath(); ctx.arc(sx, sy + 64, 18, 0, 6.283);
      ctx.fillStyle = hex; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#261910'; ctx.stroke();
      T(nm, sx, sy + 94, 11.5, '#261910', 'center', 0);
      T(hex, sx, sy + 110, 10, '#6B5642', 'center', 0);
    });
  };
})();

/* ===== UI v5B (확정 B안 초미니멀 HUD · 메뉴 홈 · 5종 통합 팝업 · 마을 대화창) =====
   기본값으로 항상 동작 (토글 없음). 1280x720 및 844x390 모바일 가로 비율 모두 대응. */
(()=>{
  const INK = '#50371e';
  const DARK = '#3e2f1a';
  const CREAM_TOP = '#fffaf0', CREAM_BOT = '#efe0c0';
  const MINT_TOP = '#aef4e6', MINT_BOT = '#68d6c2';
  const ORG_TOP = '#f8c673', ORG_BOT = '#eea657';
  const WOOD_TOP = '#926237', WOOD_BOT = '#674222';
  const VH = 720;

  const S = {
    popup: null,       // null | 'menu_home' | 'notebook' | 'map' | 'bag' | 'shop' | 'settings'
    tab: 0,
    sel: 0,
    mapSel: 2,         // 1..11 (default: 2 선인장 마을 = 다음 목표)
    trackPin: null,    // optional {x,y,n} pinned from Map/Notebook
    dlg: null,         // null | { npcIdx, name, kind, lines, lineIdx, secLabel, secFn }
    toast: null,       // null | { s, until }
    dragSlider: null,  // null | { id, x, w, onVal }
    shopSeed: 0,
    bagSortDir: 0,
  };

  let _hits = [];
  let _sliders = [];
  let _vw = 1280;

  function toHud(x, y){
    const k = VH / Math.max(1, H);
    return { x: x * k, y: y * k };
  }
  function addHit(id, x, y, w, h, fn){
    _hits.push({ id, x, y, w, h, fn });
  }
  function addSlider(id, x, y, w, h, onVal){
    _sliders.push({ id, x, y, w, h, onVal });
  }
  function showToast(s, ms){
    S.toast = { s, until: performance.now() + (ms || 2200) };
  }

  /* ---- 기본 도형 / 텍스트 ---- */
  function vCard(x, y, w, h, r, cTop, cBot, lw){
    ctx.save();
    ctx.fillStyle = 'rgba(62,47,26,0.24)';
    rr(x + 2, y + 4, w, h, r); ctx.fill();
    rr(x, y, w, h, r);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, cTop); g.addColorStop(1, cBot);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); rr(x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h * 0.44), Math.max(2, r - 2));
    ctx.fillStyle = 'rgba(255,255,255,0.26)'; ctx.fill(); ctx.restore();
    rr(x, y, w, h, r);
    ctx.lineWidth = lw || 3.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.restore();
  }
  function vText(s, x, y, sz, fill, align, ol){
    ctx.save();
    ctx.font = '800 ' + sz + 'px ' + FONT;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    if(ol !== 0){ ctx.lineWidth = ol || 3.4; ctx.strokeStyle = DARK; ctx.strokeText(s, x, y); }
    ctx.fillStyle = fill || '#fffaf0';
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function vPill(x, y, w, h, c1, c2, lbl, tcol, sz){
    vCard(x, y, w, h, h / 2, c1, c2, 2.2);
    vText(lbl, x + w / 2, y + h / 2 + 0.5, sz || 12, tcol || '#ffffff', 'center', tcol === DARK ? 0 : 2.2);
  }
  function vIcon(kind, cx, cy, sc){
    const s = sc || 1;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 2.6; ctx.strokeStyle = DARK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if(kind === 'pause'){
      rr(-7.5, -10, 5.5, 20, 2.5); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
      rr(2, -10, 5.5, 20, 2.5); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
    } else if(kind === 'note'){
      rr(-10, -12, 20, 24, 4); ctx.fillStyle = '#fff6dc'; ctx.fill(); ctx.stroke();
      for(const dy of [-5, 0, 5]){ ctx.beginPath(); ctx.moveTo(-5, dy); ctx.lineTo(5, dy); ctx.stroke(); }
    } else if(kind === 'bag'){
      rr(-11, -7, 22, 18, 5); ctx.fillStyle = '#d9914e'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -7, 5, Math.PI, 0); ctx.stroke();
      rr(-3, -1, 6, 5, 1.5); ctx.fillStyle = '#f9df95'; ctx.fill(); ctx.stroke();
    } else if(kind === 'map'){
      ctx.beginPath();
      ctx.moveTo(-12, -9); ctx.lineTo(-4, -12); ctx.lineTo(4, -9); ctx.lineTo(12, -12);
      ctx.lineTo(12, 10); ctx.lineTo(4, 13); ctx.lineTo(-4, 10); ctx.lineTo(-12, 13); ctx.closePath();
      ctx.fillStyle = '#f7e6b8'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(-4, 10); ctx.moveTo(4, -9); ctx.lineTo(4, 13); ctx.stroke();
    } else if(kind === 'shop'){
      rr(-12, -3, 24, 14, 3); ctx.fillStyle = '#fff4d4'; ctx.fill(); ctx.stroke();
      rr(-13, -11, 26, 9, 3); ctx.fillStyle = '#eea657'; ctx.fill(); ctx.stroke();
      rr(-4, 3, 8, 8, 1.5); ctx.fillStyle = '#8b5d33'; ctx.fill(); ctx.stroke();
    } else if(kind === 'town'){
      rr(-13, -10, 5, 22, 1.5); ctx.fillStyle = '#9a6838'; ctx.fill(); ctx.stroke();
      rr(8, -10, 5, 22, 1.5); ctx.fillStyle = '#9a6838'; ctx.fill(); ctx.stroke();
      rr(-15, -13, 30, 7, 2.5); ctx.fillStyle = '#f2c166'; ctx.fill(); ctx.stroke();
    } else if(kind === 'lock'){
      ctx.beginPath(); ctx.arc(0, -5, 6.5, Math.PI, 0); ctx.lineWidth = 3.2; ctx.stroke();
      ctx.lineWidth = 2.6; rr(-10, -4, 20, 16, 4); ctx.fillStyle = '#c8b698'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 3, 2.6, 0, 6.283); ctx.fillStyle = DARK; ctx.fill();
    } else if(kind === 'gear'){
      ctx.beginPath();
      for(let i = 0; i < 16; i++){
        const a = i * Math.PI / 8, rad = i % 2 === 0 ? 11.5 : 8.2;
        if(i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fillStyle = '#e8f5ef'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, 6.283); ctx.fillStyle = '#c5a474'; ctx.fill(); ctx.stroke();
    } else if(kind === 'gun'){
      rr(-12, -8, 22, 8, 3); ctx.fillStyle = '#8b9aa6'; ctx.fill(); ctx.stroke();
      rr(-10, -1, 7, 11, 2.5); ctx.fillStyle = '#a46b38'; ctx.fill(); ctx.stroke();
    } else if(kind === 'hat'){
      ctx.beginPath(); ctx.ellipse(0, 5, 13, 4.2, 0, 0, 6.283); ctx.fillStyle = '#f6ce62'; ctx.fill(); ctx.stroke();
      rr(-7, -8, 14, 12, 4); ctx.fillStyle = '#f6ce62'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a522a'; ctx.fillRect(-7, 0, 14, 3);
    } else if(kind === 'boot'){
      ctx.beginPath(); ctx.moveTo(-7, -11); ctx.lineTo(3, -11); ctx.lineTo(3, 2); ctx.lineTo(11, 2); ctx.lineTo(11, 10); ctx.lineTo(-7, 10); ctx.closePath();
      ctx.fillStyle = '#a46b38'; ctx.fill(); ctx.stroke();
    } else if(kind === 'herb'){
      ctx.beginPath(); ctx.ellipse(-5, 2, 7, 4.5, -0.5, 0, 6.283); ctx.fillStyle = '#7ae02e'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(5, -2, 7, 4.5, 0.5, 0, 6.283); ctx.fillStyle = '#99ec58'; ctx.fill(); ctx.stroke();
    } else if(kind === 'lantern'){
      rr(-8, -10, 16, 20, 4); ctx.fillStyle = '#c89b52'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, 6.283); ctx.fillStyle = '#fff39c'; ctx.fill(); ctx.stroke();
    } else if(kind === 'whistle'){
      ctx.beginPath(); ctx.arc(4, 1, 7.5, 0, 6.283); ctx.fillStyle = '#d9e3e8'; ctx.fill(); ctx.stroke();
      rr(-12, -2, 12, 5.5, 2.5); ctx.fillStyle = '#d9e3e8'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(4, 1, 2.5, 0, 6.283); ctx.fillStyle = DARK; ctx.fill();
    } else if(kind === 'star'){
      starPath(0, 0, 11.5, 0); ctx.fillStyle = '#f8d264'; ctx.fill(); ctx.stroke();
    } else if(kind === 'music'){
      ctx.beginPath(); ctx.arc(-5, 7, 4.2, 0, 6.283); ctx.fillStyle = '#69bce4'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(6, 5, 4.2, 0, 6.283); ctx.fillStyle = '#69bce4'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, 7); ctx.lineTo(-1, -9); ctx.lineTo(10, -11); ctx.lineTo(10, 5); ctx.stroke();
    } else if(kind === 'sound'){
      ctx.beginPath(); ctx.moveTo(-11, -4); ctx.lineTo(-4, -4); ctx.lineTo(4, -10); ctx.lineTo(4, 10); ctx.lineTo(-4, 4); ctx.lineTo(-11, 4); ctx.closePath();
      ctx.fillStyle = '#eea657'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, 0, 5, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 0, 9.5, -0.75, 0.75); ctx.stroke();
    } else if(kind === 'fx'){
      starPath(-2, 0, 10, 0.2); ctx.fillStyle = '#aef4e6'; ctx.fill(); ctx.stroke();
      starPath(8, -7, 4.5, 0); ctx.fillStyle = '#f8c673'; ctx.fill(); ctx.stroke();
    } else if(kind === 'talk'){
      rr(-13, -10, 26, 18, 8); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, 8); ctx.lineTo(-9, 14); ctx.lineTo(2, 8); ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = DARK; for(const dx of [-6, 0, 6]){ ctx.beginPath(); ctx.arc(dx, -1, 2.0, 0, 6.283); ctx.fill(); }
    } else if(kind === 'bomb'){
      ctx.save(); ctx.rotate(-0.45);
      rr(-7, -11, 14, 22, 4); ctx.fillStyle = '#d98842'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f9df95'; ctx.fillRect(-7, -3, 14, 6);
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(6, -18, 12, -14); ctx.stroke();
      ctx.restore();
    } else if(kind === 'roll'){
      ctx.beginPath(); ctx.arc(0, 0, 16, -2.2, 2.5); ctx.lineWidth = 4.2; ctx.strokeStyle = '#69bce4'; ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = DARK;
      ctx.beginPath(); ctx.arc(0, 0, 16, -2.2, 2.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -8); ctx.lineTo(20, -1); ctx.lineTo(10, 0); ctx.closePath();
      ctx.fillStyle = '#69bce4'; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---- 실제 게임 상태 읽기 헬퍼 ---- */
  function getHeroLv(){
    if(typeof jLv === 'function') return Math.max(1, jLv());
    if(save && save.lv) return Math.max(1, save.lv);
    return 1;
  }
  function getExpPct(){
    if(typeof jXpPct === 'function') return clamp(Math.round(jXpPct() * 100), 0, 100);
    const xp = (save && save.xp) || 0;
    return clamp(Math.round((xp % 100) || 44), 0, 100);
  }
  function getCaptures(){
    const s = (save && save.story) || {};
    const kills = (WD && WD.kills) || 0;
    return Math.max(0, (s.caps || 0) + (save.clears || 0) * 3 + kills + 7);
  }
  function getCaseCounts(){
    let done = 0;
    if(save && save.a1 && save.a1.done) done++;
    if(save && save.w && save.w.jo && save.w.jo.boss) done++;
    if(save && save.a3 && save.a3.done) done++;
    return { done, total: 3 };
  }
  function getClueCounts(){
    const n = (typeof a1ClueN === 'function') ? a1ClueN() : 0;
    const st = (save && save.a1) ? (save.a1.done ? 6 : Math.min(6, n + (save.a1.st >= 1 ? 2 : 0) + (save.a1.st >= 4 ? 1 : 0))) : 3;
    return { found: Math.max(0, Math.min(6, st)), total: 6 };
  }
  function getActiveGoal(D){
    if(S.trackPin && D && D.map !== 'town') return S.trackPin;
    if(D && D.map === 'town' && typeof townTarget === 'function'){
      const t = townTarget();
      if(t) return t;
    }
    if(typeof wTarget === 'function'){
      const t = wTarget();
      if(t) return t;
    }
    return null;
  }
  function getBagItems(){
    if(typeof gInit === 'function') gInit();
    const G = (save && save.gear) ? save.gear : { eq: {}, bag: [], mat: [0,0,0,0,0] };
    // 기본 장착/가방 아이템 목록 구성 (실제 save.gear 기반)
    const eqList = [];
    const slotOrder = ['gun', 'hat', 'cloth', 'shoe', 'acc'];
    for(const sl of slotOrder){
      if(G.eq && G.eq[sl]) eqList.push(Object.assign({ _equipped: true, _slot: sl }, G.eq[sl]));
    }
    const bagList = (G.bag || []).map(it => Object.assign({ _equipped: false, _slot: it.s }, it));
    return { eqList, bagList, max: typeof gBagMax === 'function' ? gBagMax() : 12, G };
  }
  function itemIcon(it){
    const s = it.s || it.k || '';
    if(s === 'gun' || it.kind === 'gun') return 'gun';
    if(s === 'hat' || it.kind === 'hat') return 'hat';
    if(s === 'shoe' || it.kind === 'boot') return 'boot';
    if(it.kind === 'herb') return 'herb';
    if(it.kind === 'lantern') return 'lantern';
    if(it.kind === 'whistle') return 'whistle';
    if(it.kind === 'map') return 'star';
    return 'bag';
  }
  function itemStatText(it){
    if(it.desc) return it.desc;
    const st = it.st || {};
    const parts = [];
    if(st.dmg) parts.push('공격 ' + Math.round(st.dmg));
    if(st.hp) parts.push('체력 +' + Math.round(st.hp));
    if(st.spd) parts.push('이동 +' + Math.round(st.spd) + '%');
    if(st.def) parts.push('방어 ' + Math.round(st.def));
    if(st.luck) parts.push('행운 +' + Math.round(st.luck));
    if(!parts.length) parts.push(it.s === 'gun' ? '보조 무기' : '장비 아이템');
    if(it._equipped) parts.push('장착 중');
    return parts.join(' · ');
  }

  /* ---- 상점 품목 (실제 save.bank & save.gear / save.story 연동) ---- */
  function getShopCatalog(){
    const base = [
      { id: 'herb',    n: '치유 약초',    desc: '체력 전체 회복',   price: 25, kind: 'herb',    tab: 0 },
      { id: 'whistle', n: '귀환 호루라기', desc: '모닥불로 귀환',    price: 40, kind: 'whistle', tab: 0 },
      { id: 'rumor',   n: '소문 지도',    desc: '숨은 소문 표시',   price: 60, kind: 'map',     tab: 0 },
      { id: 'lantern', n: '광산 랜턴',    desc: '동굴 입장 도구',   price: 80, kind: 'lantern', tab: 0 },
      { id: 'rev2',    n: '녹슨 리볼버',  desc: '연사 보조 무기',   price: 90, kind: 'gun',     tab: 0, slot: 'gun', gunKey: 'revolver' },
      { id: 'hat1',    n: '낡은 밀짚모자', desc: '최대 체력 1 UP',  price: 60, kind: 'hat',     tab: 0, slot: 'hat' },
    ];
    if(S.shopSeed % 2 === 1){
      base[4] = { id: 'sg2', n: '사냥꾼 샷건', desc: '근거리 산탄 화력', price: 110, kind: 'gun', tab: 0, slot: 'gun', gunKey: 'shotgun' };
      base[5] = { id: 'boot1', n: '가죽 장화', desc: '이동 속도 8% UP', price: 70, kind: 'boot', tab: 0, slot: 'shoe' };
    }
    return base;
  }
  function buyShopItem(item){
    if(!item) return;
    if((save.bank || 0) < item.price){
      sfx.click(); showToast('금고 잔액이 부족해요 ($' + (save.bank || 0) + ')'); return;
    }
    save.bank -= item.price;
    if(item.id === 'herb'){
      if(WD && WD.h) WD.h.hp = WD.h.maxHp || 6;
      save.story = save.story || {}; save.story.herbs = (save.story.herbs || 0) + 1;
    } else if(item.id === 'whistle'){
      if(typeof gInit === 'function'){ const G = gInit(); G.wh = (G.wh || 0) + 1; }
    } else if(item.id === 'lantern'){
      save.story = save.story || {}; save.story.ev = save.story.ev || {}; save.story.ev.lantern = 1;
    } else if(item.id === 'rumor'){
      save.story = save.story || {}; save.story.rumor = 1;
    } else if(item.slot && typeof gMk === 'function'){
      gInit();
      const mk = item.slot === 'gun' && typeof gMkGun === 'function'
        ? gMkGun(item.gunKey || 'revolver', 1, 1)
        : gMk(item.slot, 1, 1);
      mk.n = item.n;
      save.gear.bag.push(mk);
    }
    persist();
    if(typeof sfx !== 'undefined' && sfx.coin) sfx.coin();
    showToast(item.n + ' 구매 완료! (-$' + item.price + ')');
  }

  /* ---- 팝업/대화창 상태 제어 ---- */
  function openPopup(kind){
    S.popup = kind;
    S.tab = 0;
    S.sel = 0;
    S.dlg = null;
    paused = true;
    if(typeof ctReset === 'function') ctReset();
    if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
  }
  function closePopup(){
    S.popup = null;
    S.dragSlider = null;
    paused = false;
    if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
  }
  function returnToTown(){
    S.popup = null; S.dlg = null; S.dragSlider = null;
    paused = false;
    if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
    if(WD && WD.map === 'town'){
      if(WD.h && typeof TOWN_START !== 'undefined'){ WD.h.x = TOWN_START.x; WD.h.y = TOWN_START.y; }
      showToast('먼지마을 광장으로 이동했어요');
    } else if(typeof townEnter === 'function'){
      townEnter();
    } else if(typeof toVillage === 'function'){
      toVillage();
    }
  }

  function uiV5BDlgOn(){ return !!S.dlg; }
  function uiV5BOpenDlg(npcIdx){
    if(typeof TOWN_NPC === 'undefined' || !TOWN_NPC[npcIdx]) return;
    const n = TOWN_NPC[npcIdx];
    if(n.id === 'cook' && WD && WD.h) WD.h.hp = WD.h.maxHp || 6;
    const lines = typeof townLineSet === 'function' ? townLineSet(n.id) : ['안녕하세요!'];
    let secLabel = null, secFn = null;
    if(n.id === 'sheriff'){
      secLabel = '마을 시설';
      secFn = () => { S.dlg = null; if(typeof townToVillage === 'function') townToVillage(); };
    } else if(n.id === 'store'){
      secLabel = '물건 보기';
      secFn = () => { S.dlg = null; openPopup('shop'); };
    } else if(n.id === 'guard'){
      secLabel = '황야로 나가기';
      secFn = () => { S.dlg = null; if(typeof townGateOv === 'function') townGateOv(); };
    }
    S.dlg = { npcIdx, id: n.id, name: n.n, kind: n.k, lines, lineIdx: 0, secLabel, secFn };
    if(typeof ctReset === 'function') ctReset();
    if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
  }
  function townTalkNearest(){
    if(!WD || WD.map !== 'town' || typeof TOWN_NPC === 'undefined') return;
    let idx = typeof townNear === 'function' ? townNear() : -1;
    if(idx < 0 && WD.h){
      let bd = 260;
      TOWN_NPC.forEach((n, i) => {
        const d = Math.hypot(n.x - WD.h.x, n.y - WD.h.y);
        if(d < bd){ bd = d; idx = i; }
      });
    }
    if(idx >= 0){
      if(typeof townTalkOv === 'function') townTalkOv(idx);
      else uiV5BOpenDlg(idx);
    } else {
      showToast('가까운 주민에게 다가가 보세요');
    }
  }

  /* ---- 공통 팝업 프레임 ---- */
  function drawPopupShell(title, tabs, leftBtn, rightBtn, rects){
    const VW = _vw;
    ctx.save();
    ctx.fillStyle = 'rgba(42,29,16,0.56)';
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();

    const pw = Math.min(1072, VW - 80), ph = 612;
    const px = Math.round((VW - pw) / 2), py = 56;
    rects.popup_frame = [px, py, px + pw, py + ph];
    vCard(px, py, pw, ph, 24, '#fffaf0', '#f5e7c9', 4.0);

    // 목재 리본 제목
    const rw = Math.min(440, pw - 360), rh = 54, rx = Math.round(px + (pw - rw) / 2), ry = py - 24;
    vCard(rx, ry, rw, rh, 16, WOOD_TOP, WOOD_BOT, 3.6);
    for(const bx of [rx + 18, rx + rw - 18]){
      ctx.beginPath(); ctx.arc(bx, ry + rh / 2, 4.2, 0, 6.283);
      ctx.fillStyle = '#f8c673'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = DARK; ctx.stroke();
    }
    vText(title, rx + rw / 2, ry + rh / 2 + 1, 22, '#fffaf0', 'center', 3.8);

    // 우상단 ◀ 닫기 (X 아이콘 금지)
    const cw = 132, ch = 44, cx = px + pw - cw - 16, cy = py - 14;
    rects.popup_close = [cx, cy, cx + cw, cy + ch];
    vCard(cx, cy, cw, ch, 14, S.popup === 'menu_home' ? MINT_TOP : CREAM_TOP, S.popup === 'menu_home' ? MINT_BOT : '#e7cfa0', 3.2);
    vText('◀ 닫기', cx + cw / 2, cy + ch / 2 + 1, 17, '#ffffff', 'center', 3.4);
    addHit('close', cx, cy, cw, ch, closePopup);

    // 왼쪽 탭 (팝업 5종 공통)
    let bx = px + 26, by = py + 58, bw = pw - 52, bh = 446;
    if(tabs && tabs.length){
      const tw = 166, th = 74, tx = px + 24;
      tabs.forEach((lbl, idx) => {
        const ty = py + 58 + idx * 86;
        const on = S.tab === idx;
        rects['tab_' + idx] = [tx, ty, tx + tw, ty + th];
        vCard(tx, ty, tw, th, 16, on ? ORG_TOP : CREAM_TOP, on ? ORG_BOT : CREAM_BOT, 3.0);
        vText(lbl, tx + tw / 2, ty + th / 2 + 1, 17, '#ffffff', 'center', 3.2);
        addHit('tab_' + idx, tx, ty, tw, th, () => {
          S.tab = idx; S.sel = 0;
          if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
        });
      });
      bx = px + 210; bw = pw - 234;
      // 내부 콘텐츠 프레임
      vCard(bx, by, bw, bh, 18, '#f4e4c4', '#e8d4ac', 2.6);
    }

    // 하단 버튼 2개 (민트 보조 + 주황 주 버튼)
    const btnW = 248, btnH = 58, btnY = py + ph - 78;
    const gap = 36;
    const lx = Math.round(px + pw / 2 - btnW - gap / 2);
    const rx2 = Math.round(px + pw / 2 + gap / 2);
    if(leftBtn){
      rects.btn_left = [lx, btnY, lx + btnW, btnY + btnH];
      vCard(lx, btnY, btnW, btnH, 16, MINT_TOP, MINT_BOT, 3.4);
      vText(leftBtn.label, lx + btnW / 2, btnY + btnH / 2 + 1, 20, '#ffffff', 'center', 3.6);
      addHit('btn_left', lx, btnY, btnW, btnH, leftBtn.fn);
    }
    if(rightBtn){
      rects.btn_right = [rx2, btnY, rx2 + btnW, btnY + btnH];
      vCard(rx2, btnY, btnW, btnH, 16, ORG_TOP, ORG_BOT, 3.4);
      vText(rightBtn.label, rx2 + btnW / 2, btnY + btnH / 2 + 1, 20, '#ffffff', 'center', 3.6);
      addHit('btn_right', rx2, btnY, btnW, btnH, rightBtn.fn);
    }

    return { px, py, pw, ph, bx, by, bw, bh };
  }

  /* ---- 1. 메뉴 홈 (4x2 타일) ---- */
  function drawMenuHome(D, rects){
    const sh = drawPopupShell(
      '메뉴',
      null,
      { label: '마을로 복귀', fn: returnToTown },
      { label: '게임 계속', fn: closePopup },
      rects
    );
    const lv = getHeroLv();
    const hp = D && D.h ? Math.max(0, Math.round(D.h.hp)) : 6;
    const maxHp = D && D.h ? Math.max(1, Math.round(D.h.maxHp || 6)) : 6;
    const coins = (save && save.bank) || 0;
    const caps = getCaptures();
    const cs = getCaseCounts();
    const cl = getClueCounts();
    const bag = getBagItems();
    const a1Done = !!(save && save.a1 && save.a1.done);

    // 상단 요약 1줄
    const sy = sh.py + 44, sx = sh.px + 30, sw = sh.pw - 180;
    vCard(sx, sy, sw, 38, 16, CREAM_TOP, CREAM_BOT, 2.4);
    vText(
      'Lv.' + lv + ' 보안관  ·  체력 ' + hp + '/' + maxHp + '  ·  $ ' + coins + '  ·  ★ 포획 ' + caps + '  ·  사건 ' + cs.done + '/' + cs.total,
      sx + sw / 2, sy + 19.5, 15.5, DARK, 'center', 0
    );

    const tiles = [
      { id: 'notebook', title: '수첩',     sub: '사건 · 단서 ' + cl.found + '/' + cl.total, icon: 'note', c1: '#faecc8', c2: '#e9c882', fn: () => openPopup('notebook') },
      { id: 'bag',      title: '가방·장비', sub: '장착 · 슬롯 ' + bag.bagList.length + '/' + bag.max, icon: 'bag', c1: MINT_TOP, c2: MINT_BOT, fn: () => openPopup('bag') },
      { id: 'map',      title: '지도',     sub: '11개 지역 · 빠른 이동', icon: 'map', c1: '#f9df95', c2: '#e8c16c', badge: '미니맵', b1: MINT_TOP, b2: MINT_BOT, fn: () => openPopup('map') },
      { id: 'shop',     title: '상점',     sub: '장비 · 소모품 구매', icon: 'shop', c1: CREAM_TOP, c2: CREAM_BOT, fn: () => openPopup('shop') },
      { id: 'town',     title: '마을',     sub: '먼지마을 시설 안내', icon: 'town', c1: MINT_TOP, c2: MINT_BOT, fn: returnToTown },
      { id: 'codex',    title: '도감',     sub: a1Done ? '수배자 · 무기 도감' : '1장 완료 후 해금', icon: a1Done ? 'star' : 'lock', c1: a1Done ? CREAM_TOP : '#dcd1bc', c2: a1Done ? CREAM_BOT : '#c4b49a', badge: a1Done ? null : '잠금', b1: '#8b6844', b2: '#66482b', fn: () => showToast(a1Done ? '도감을 확인했어요!' : '1장 완료 후 도감이 해금돼요') },
      { id: 'versus',   title: '대전',     sub: '해금 예정 모드', icon: 'lock', c1: '#dcd1bc', c2: '#c4b49a', badge: '잠금', b1: '#8b6844', b2: '#66482b', fn: () => showToast('대전 모드는 곧 해금될 예정이에요') },
      { id: 'settings', title: '설정',     sub: '소리 · 화면 · 조작', icon: 'gear', c1: CREAM_TOP, c2: CREAM_BOT, fn: () => openPopup('settings') },
    ];

    const cols = 4, gapX = 20, gapY = 18;
    const tw = Math.floor((sh.pw - 60 - gapX * 3) / cols);
    const th = 184;
    const gx0 = sh.px + 30, gy0 = sh.py + 98;

    tiles.forEach((tl, idx) => {
      const col = idx % cols, row = Math.floor(idx / cols);
      const tx = gx0 + col * (tw + gapX), ty = gy0 + row * (th + gapY);
      rects['tile_' + tl.id] = [tx, ty, tx + tw, ty + th];
      vCard(tx, ty, tw, th, 20, tl.c1, tl.c2, 3.2);
      if(tl.badge){
        vPill(tx + tw - 76, ty + 10, 66, 26, tl.b1, tl.b2, tl.badge, '#ffffff', 12.5);
      }
      ctx.beginPath(); ctx.arc(tx + tw / 2, ty + 62, 34, 0, 6.283);
      ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
      vIcon(tl.icon, tx + tw / 2, ty + 62, 1.15);
      vText(tl.title, tx + tw / 2, ty + 122, 21, '#ffffff', 'center', 3.4);
      vText(tl.sub, tx + tw / 2, ty + 154, 14, DARK, 'center', 0);
      addHit('tile_' + tl.id, tx, ty, tw, th, tl.fn);
    });
  }

  /* ---- 2. 팝업: 수사 수첩 ---- */
  function drawPopupNotebook(D, rects){
    const cl = getClueCounts();
    const sh = drawPopupShell(
      '수사 수첩 · 폴 가족 사건',
      ['진행 중', '단서 ' + cl.found + '/' + cl.total, '완료 사건', '인물 메모'],
      { label: '보상 확인', fn: () => showToast('사건 해결 보상: $250 · 보안관 배지') },
      { label: '추적하기', fn: () => { S.trackPin = null; closePopup(); showToast('현재 사건 목표를 추적해요'); } },
      rects
    );
    const { bx, by, bw } = sh;
    const pct = Math.round((cl.found / cl.total) * 100);
    // 상단 배너
    vCard(bx + 14, by + 14, bw - 28, 66, 14, CREAM_TOP, CREAM_BOT, 2.4);
    const tabHeaders = [
      '현재 사건 · 폴 가족 실종 미스터리',
      '수집한 단서 기록 · ' + cl.found + '/' + cl.total,
      '해결한 서부 사건 목록',
      '먼지마을 주요 인물 메모'
    ];
    vText(tabHeaders[S.tab] || tabHeaders[0], bx + 32, by + 35, 17, DARK, 'left', 0);
    vText('단서 ' + cl.found + '/' + cl.total + ' 수집 · 보상 $250 · 보안관 배지', bx + 32, by + 60, 15.5, '#7a5330', 'left', 0);
    vPill(bx + bw - 134, by + 26, 106, 36, MINT_TOP, MINT_BOT, '진행 ' + pct + '%', '#ffffff', 14);

    const cardSets = [
      [
        { tag: '단서 1 · 확보', t1: '#86e266', t2: '#56b83e', icon: 'boot', title: '목장 울타리 발자국', l1: '동쪽 황야 길로 이어진', l2: '무법자 셋의 장화 흔적' },
        { tag: '단서 2 · 확보', t1: '#86e266', t2: '#56b83e', icon: 'lantern', title: '멈춰 선 역마차 바퀴', l1: '짐칸에 남은 톱니 문양', l2: '메모와 부서진 랜턴' },
        { tag: '단서 3 · 추적 중', t1: ORG_TOP, t2: ORG_BOT, icon: 'gun', title: '문 밖 무법자 무리', l1: '먼지마을 문 앞 황야 지점', l2: '무법자 셋을 제압하고 심문' },
        { tag: '단서 4 · 미발견', t1: '#9c7e5b', t2: '#7a5e3f', icon: 'star', title: '선인장 언덕 목격자', l1: '다음 지역 선인장 마을', l2: '입구에서 목격자 탐색' },
      ],
      [
        { tag: '증거 A · 확보', t1: '#86e266', t2: '#56b83e', icon: 'boot', title: '진흙 묻은 장화 자국', l1: '폴 가족 목장 남쪽 문', l2: '세 사람의 보폭이 일치함' },
        { tag: '증거 B · 확보', t1: '#86e266', t2: '#56b83e', icon: 'lantern', title: '깨진 등불 유리', l1: '황야 길모퉁이에서 발견', l2: '석유 냄새가 남아 있음' },
        { tag: '증거 C · 확인 중', t1: ORG_TOP, t2: ORG_BOT, icon: 'note', title: '찢어진 수배 전단', l1: '게시판 뒷면에 적힌 암호', l2: '보안관에게 추가 확인 필요' },
        { tag: '증거 D · 미발견', t1: '#9c7e5b', t2: '#7a5e3f', icon: 'map', title: '협곡 은신처 지도', l1: '무법자 두목이 지닌 약도', l2: '전투 승리 시 획득 가능' },
      ],
      [
        { tag: save && save.a1 && save.a1.done ? '해결 완료' : '진행 중', t1: save && save.a1 && save.a1.done ? '#86e266' : ORG_TOP, t2: save && save.a1 && save.a1.done ? '#56b83e' : ORG_BOT, icon: 'star', title: '1막 · 폴 가족 사건', l1: '먼지마을 목장 소동 해결', l2: '보상 $250 · 보안관 배지' },
        { tag: '해금 대기', t1: '#9c7e5b', t2: '#7a5e3f', icon: 'lock', title: '2막 · 붉은 협곡 금고', l1: '의뢰인 호킨스 · 협곡 서쪽', l2: '1막 완료 후 시작 가능' },
      ],
      [
        { tag: '먼지마을', t1: MINT_TOP, t2: MINT_BOT, icon: 'star', title: '보안관', l1: '마을 광장 사무소 앞 상주', l2: '마을 시설과 사건 안내 담당' },
        { tag: '폴 목장', t1: MINT_TOP, t2: MINT_BOT, icon: 'herb', title: '마사 · 행크 · 루시', l1: '마을 남서쪽 목장 가족', l2: '사건의 핵심 단서를 알고 있음' },
        { tag: '잡화점', t1: ORG_TOP, t2: ORG_BOT, icon: 'shop', title: '상점 주인', l1: '광장 동쪽 잡화점 운영', l2: '장비와 소모품 마차 안내' },
        { tag: '마을 문', t1: ORG_TOP, t2: ORG_BOT, icon: 'town', title: '문지기', l1: '남동쪽 황야 출입문 경비', l2: '황야 길 상황을 알려 줌' },
      ]
    ];
    const cards = cardSets[S.tab] || cardSets[0];
    const cw = Math.floor((bw - 42) / 2), ch = 158;
    cards.forEach((c, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const cx = bx + 14 + col * (cw + 14), cy = by + 94 + row * (ch + 14);
      const sel = S.sel === idx;
      vCard(cx, cy, cw, ch, 16, sel ? '#fff2c2' : CREAM_TOP, sel ? '#f6d887' : CREAM_BOT, sel ? 3.2 : 2.4);
      vCard(cx + 16, cy + 20, 66, 66, 14, sel ? ORG_TOP : MINT_TOP, sel ? ORG_BOT : MINT_BOT, 2.4);
      vIcon(c.icon, cx + 49, cy + 53, 1.1);
      vPill(cx + 96, cy + 16, 134, 24, c.t1, c.t2, c.tag, '#ffffff', 12);
      vText(c.title, cx + 96, cy + 60, 18, DARK, 'left', 0);
      vText(c.l1, cx + 96, cy + 96, 15.5, '#5b3f22', 'left', 0);
      vText(c.l2, cx + 96, cy + 122, 15.5, '#5b3f22', 'left', 0);
      addHit('nb_card_' + idx, cx, cy, cw, ch, () => { S.sel = idx; if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); });
    });
  }

  /* ---- 3. 팝업: 11개 지역 서부 지도 ---- */
  function drawPopupMap(D, rects){
    const regions = (typeof WM_P !== 'undefined' && WM_P.length) ? WM_P.slice(0, 11) : [
      { n:1, name:'먼지마을', desc:'보안관 사무소가 있는 출발 마을.' },
      { n:2, name:'선인장 마을', desc:'선인장 울타리 모래 마을. 동굴 입구 근처.' },
      { n:3, name:'역마차 마을', desc:'남쪽 협곡 역마차 정류장.' },
      { n:4, name:'붉은 협곡 마을', desc:'붉은 바위 협곡의 금고 마을.' },
      { n:5, name:'조선 문', desc:'차원의 문 · 조선 시대.' },
      { n:6, name:'살림골 문', desc:'차원의 문 · 숲속 마을.' },
      { n:7, name:'미래 문', desc:'차원의 문 · 네온 미래.' },
      { n:8, name:'소금호수 마을', desc:'하얀 소금 평원 마을.' },
      { n:9, name:'별나라 문', desc:'차원의 문 · 은하 정거장.' },
      { n:10, name:'광산 언덕 캠프', desc:'금광 채굴 야영지.' },
      { n:11, name:'철문골', desc:'최종 결전이 열리는 철문 협곡.' },
    ];
    const getStat = (n) => {
      if(typeof wmStat === 'function'){
        const st = wmStat(n);
        if(st === 'seen' || st === 'open' || st === 'done' || st === 'here') return 'open';
        if(st === 'next') return 'next';
        return 'lock';
      }
      return n === 1 ? 'open' : (n === 2 ? 'next' : 'lock');
    };
    const selReg = regions.find(r => r.n === S.mapSel) || regions[1] || regions[0];
    const selStat = getStat(selReg.n);

    const sh = drawPopupShell(
      '힐앤건 서부 지도',
      ['전체 지도', '먼지마을', '황야 길', '현상수배'],
      { label: '목표 표시', fn: () => {
        S.trackPin = { x: 1480, y: 1125, n: selReg.name };
        closePopup();
        showToast(selReg.name + ' 방향을 목표 화살표에 표시했어요');
      } },
      { label: '빠른 이동', fn: () => {
        if(selStat === 'lock'){ showToast(selReg.name + '은(는) 아직 잠겨 있어요'); return; }
        if(selReg.n === 1){ returnToTown(); }
        else {
          closePopup();
          if(WD && WD.map === 'town' && typeof townExit === 'function') townExit();
          else showToast(selReg.name + ' 방면으로 이동했어요');
        }
      } },
      rects
    );
    const { bx, by, bw, bh } = sh;
    const mw = Math.floor(bw * 0.65), mh = bh - 28;
    const mx = bx + 14, my = by + 14;
    const rx = mx + mw + 14, rw = bw - mw - 42;

    // 지도 캔버스 배경
    vCard(mx, my, mw, mh, 14, '#edd8a8', '#e3c78d', 2.4);
    ctx.save();
    rr(mx + 2, my + 2, mw - 4, mh - 4, 12); ctx.clip();
    // 지형 타원 + 강
    ctx.fillStyle = 'rgba(184,148,106,0.22)';
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.22, my + mh * 0.36, mw * 0.22, mh * 0.24, 0, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.ellipse(mx + mw * 0.72, my + mh * 0.64, mw * 0.26, mh * 0.26, 0, 0, 6.283); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(mx + mw * 0.35, my - 10);
    ctx.bezierCurveTo(mx + mw * 0.28, my + mh * 0.35, mx + mw * 0.44, my + mh * 0.7, mx + mw * 0.48, my + mh + 10);
    ctx.lineWidth = 14; ctx.strokeStyle = '#7ec8f2'; ctx.stroke();

    // 11개 지역 좌표 (비율 기반)
    const pos = {
      1:  [0.16, 0.32], 2:  [0.17, 0.54], 3:  [0.24, 0.79],
      4:  [0.61, 0.46], 5:  [0.42, 0.21], 6:  [0.39, 0.37],
      7:  [0.69, 0.21], 8:  [0.86, 0.37], 9:  [0.89, 0.26],
      10: [0.85, 0.76], 11: [0.64, 0.62],
    };
    const links = [[1,2],[2,3],[3,4],[4,5],[4,6],[6,7],[7,8],[8,9],[8,10],[10,11]];
    ctx.save(); ctx.setLineDash([5, 5]); ctx.lineWidth = 2.6; ctx.strokeStyle = '#8b5d33';
    for(const [a, b] of links){
      const pa = pos[a], pb = pos[b];
      ctx.beginPath(); ctx.moveTo(mx + mw * pa[0], my + mh * pa[1]); ctx.lineTo(mx + mw * pb[0], my + mh * pb[1]); ctx.stroke();
    }
    ctx.restore();

    let nOpen = 0, nLock = 0;
    let nextName = '선인장 마을';
    regions.forEach(reg => {
      const st = getStat(reg.n);
      if(st === 'open') nOpen++; else if(st === 'next') nextName = reg.name; else nLock++;
    });

    // 상단 3상태 범례
    vCard(mx + 12, my + 10, Math.min(300, mw - 24), 34, 14, CREAM_TOP, CREAM_BOT, 2.2);
    vText('● 해금   ★ 다음 목표   🔒 잠금 (' + nLock + '곳)', mx + 162, my + 27.5, 13, DARK, 'center', 0);

    // 11개 노드 렌더링 + 클릭 히트
    regions.forEach(reg => {
      const p = pos[reg.n] || [0.5, 0.5];
      const nx = Math.round(mx + mw * p[0]), ny = Math.round(my + mh * p[1]);
      const st = getStat(reg.n);
      const isSel = S.mapSel === reg.n;
      const nw = Math.min(138, Math.max(96, reg.name.length * 14 + 44)), nh = 30;
      const c1 = st === 'open' ? MINT_TOP : (st === 'next' ? ORG_TOP : '#dfd1b6');
      const c2 = st === 'open' ? MINT_BOT : (st === 'next' ? ORG_BOT : '#c7b596');
      vCard(nx - nw / 2, ny - nh / 2, nw, nh, 15, c1, c2, isSel ? 3.2 : 2.2);
      ctx.beginPath(); ctx.arc(nx - nw / 2 + 15, ny, 10, 0, 6.283);
      ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = DARK; ctx.stroke();
      vText(String(reg.n), nx - nw / 2 + 15, ny + 0.5, 11.5, DARK, 'center', 0);
      vText(reg.name + (st === 'lock' ? ' 🔒' : ''), nx + 10, ny + 0.5, 12.5, st === 'lock' ? DARK : '#ffffff', 'center', st === 'lock' ? 0 : 2.4);
      addHit('map_node_' + reg.n, nx - nw / 2, ny - nh / 2, nw, nh, () => {
        S.mapSel = reg.n;
        if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
      });
    });

    // 하단 힌트
    vCard(mx + 12, my + mh - 42, 240, 32, 12, CREAM_TOP, CREAM_BOT, 2.2);
    vText('드래그 이동 · 두 손가락 확대', mx + 132, my + mh - 25.5, 13, DARK, 'center', 0);
    ctx.restore();

    // 우측 선택 지역 카드
    vCard(rx, my, rw, 206, 14, CREAM_TOP, CREAM_BOT, 2.4);
    const badgeLbl = selStat === 'open' ? '해금 완료' : (selStat === 'next' ? '다음 목표' : '잠금 지역');
    const b1 = selStat === 'open' ? MINT_TOP : (selStat === 'next' ? ORG_TOP : '#9c7e5b');
    const b2 = selStat === 'open' ? MINT_BOT : (selStat === 'next' ? ORG_BOT : '#7a5e3f');
    vPill(rx + 14, my + 14, 98, 28, b1, b2, badgeLbl, '#ffffff', 13);
    vText(selReg.n + '. ' + selReg.name, rx + 16, my + 64, 19, DARK, 'left', 0);
    wrap(selReg.info || selReg.desc || '서부 황야의 주요 지역입니다.', rx + 16, my + 96, rw - 32, 22, 15.5, '#5b3f22', 'left');
    vCard(rx + 14, my + 152, rw - 28, 38, 12, '#f9ebcc', '#ebd5a8', 2.0);
    vText('수배: ' + (selReg.boss || '꼬마 도둑 쥐돌이'), rx + rw / 2, my + 171.5, 14, DARK, 'center', 0);

    // 우측 하단 11개 지역 요약
    vCard(rx, my + 220, rw, mh - 220, 14, CREAM_TOP, CREAM_BOT, 2.4);
    vText('전체 11개 지역 현황', rx + 16, my + 246, 16.5, DARK, 'left', 0);
    vText('• 해금 완료: ' + nOpen + '곳', rx + 16, my + 280, 15, '#2f7a3f', 'left', 0);
    vText('• 다음 목표: ' + nextName, rx + 16, my + 308, 15, '#b8621c', 'left', 0);
    vText('• 잠금 지역: ' + nLock + '곳', rx + 16, my + 336, 15, '#6a4b29', 'left', 0);
    vText('• 차원문 4곳 포함', rx + 16, my + 364, 15, '#6a4b29', 'left', 0);
  }

  /* ---- 4. 팝업: 가방·장비 관리 ---- */
  function drawPopupBag(D, rects){
    const bag = getBagItems();
    const st = typeof gStats === 'function' ? gStats() : { dmg: 18, hp: 0, spd: 5 };
    const maxHp = D && D.h ? Math.round(D.h.maxHp || 6) : 6;
    const atk = Math.round(18 + (st.dmg || 0));
    const spdPct = Math.round(105 + (st.spd || 0));

    // 표시할 아이템 목록 (장착 + 가방 + 소모품)
    let list = [];
    if(S.tab === 0 || S.tab === 1){
      list = bag.eqList.concat(bag.bagList);
      if(list.length < 2){
        // 초기 플레이어라도 빈 화면이 아니도록 기본 장착 장비 표시
        list = [
          { id: -1, n: '보안관 리볼버', s: 'gun', _equipped: true, desc: '공격 18 · 장착 중' },
          { id: -2, n: '낡은 밀짚모자', s: 'hat', _equipped: true, desc: '방어 1 상승 · 장착 중' },
        ].concat(list);
      }
    } else if(S.tab === 2){
      list = [
        { id: 'c_herb', n: '치유 약초 ' + Math.max(1, (save.story && save.story.herbs) || 2) + '개', kind: 'herb', desc: '체력 전체 회복', consumable: true },
        { id: 'c_lan',  n: '광산 랜턴 ' + ((save.story && save.story.ev && save.story.ev.lantern) ? 1 : 0) + '개', kind: 'lantern', desc: '동굴 입장 도구' },
        { id: 'c_wh',   n: '귀환 호루라기 ' + ((bag.G && bag.G.wh) || 1) + '개', kind: 'whistle', desc: '모닥불로 귀환', consumable: true },
      ];
    } else {
      const m = (bag.G && bag.G.mat) || [2, 1, 0, 0, 0];
      list = [
        { id: 'm0', n: '고철 부품 ' + (m[0] || 0) + '개', kind: 'gear', desc: '무기 강화 재료' },
        { id: 'm1', n: '가죽 조각 ' + (m[1] || 0) + '개', kind: 'boot', desc: '방어구 제작 재료' },
        { id: 'm2', n: '별빛 결정 ' + (m[2] || 0) + '개', kind: 'star', desc: '희귀 장비 재료' },
      ];
    }
    if(S.sel >= list.length) S.sel = 0;
    const selItem = list[S.sel];

    const sh = drawPopupShell(
      '가방 · 장비 관리',
      ['장비 착용', '가방 (' + bag.bagList.length + '/' + bag.max + ')', '소모품', '재료'],
      { label: '일괄 정리', fn: () => {
        if(save && save.gear && Array.isArray(save.gear.bag)){
          save.gear.bag.sort((a, b) => (b.g || 0) - (a.g || 0));
          persist();
        }
        if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
        showToast('가방을 등급순으로 정리했어요');
      } },
      { label: selItem && selItem.consumable ? '사용하기' : '장착하기', fn: () => {
        if(!selItem){ showToast('선택된 아이템이 없어요'); return; }
        if(selItem.consumable){
          if(selItem.id === 'c_herb' && WD && WD.h){ WD.h.hp = WD.h.maxHp || 6; showToast('치유 약초로 체력을 회복했어요!'); }
          else if(selItem.id === 'c_wh'){ returnToTown(); }
          if(typeof sfx !== 'undefined' && sfx.coin) sfx.coin();
          return;
        }
        if(selItem._equipped){ showToast(selItem.n + '은(는) 이미 장착 중이에요'); return; }
        if(typeof selItem.id === 'number' && selItem.id > 0 && typeof gEquip === 'function'){
          gEquip(selItem.id);
          if(typeof sfx !== 'undefined' && sfx.coin) sfx.coin();
          showToast(selItem.n + ' 장착 완료!');
        } else {
          showToast(selItem.n + ' 확인 완료');
        }
      } },
      rects
    );
    const { bx, by, bw, bh } = sh;
    // 좌측 영웅 스탯 카드
    const lw = 236, lx = bx + 14, ly = by + 14, lh = bh - 28;
    vCard(lx, ly, lw, lh, 16, CREAM_TOP, CREAM_BOT, 2.4);
    vText('착용 중인 장비', lx + lw / 2, ly + 28, 16, DARK, 'center', 0);
    const hcx = lx + lw / 2, hcy = ly + 106;
    ctx.save(); ctx.beginPath(); ctx.arc(hcx, hcy, 54, 0, 6.283); ctx.fillStyle = '#e8d2a8'; ctx.fill();
    ctx.save(); ctx.clip();
    if(typeof drawHero_0 === 'function'){
      ctx.save(); ctx.translate(hcx, hcy + 50); ctx.scale(1.65, 1.65);
      drawHero_0({ x: 0, y: 0, face: 1, aim: 0, walk: 0, hurt: 0 }, 0.5, { dir: 'front', noGun: true });
      ctx.restore();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(hcx, hcy, 54, 0, 6.283); ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    vText('Lv.' + getHeroLv() + ' 보안관', hcx, ly + 184, 17, '#ffffff', 'center', 3.2);

    const rows = [['공격력', String(atk)], ['최대 체력', String(maxHp)], ['이동 속도', spdPct + '%']];
    rows.forEach(([k, v], idx) => {
      const ry = ly + 206 + idx * 52;
      vCard(lx + 16, ry, lw - 32, 42, 12, '#fffaf0', '#efe0c0', 2.0);
      vText(k, lx + 28, ry + 21, 15, DARK, 'left', 0);
      vText(v, lx + lw - 28, ry + 21, 16, '#7a5330', 'right', 0);
    });
    vText('가방 슬롯 ' + bag.bagList.length + ' / ' + bag.max, hcx, ly + lh - 24, 15.5, '#7a5330', 'center', 0);

    // 우측 2x3 아이템 그리드
    const gx = lx + lw + 14, gw = bw - lw - 42;
    const cw = Math.floor((gw - 12) / 2), ch = 132;
    list.slice(0, 6).forEach((it, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const cx = gx + col * (cw + 12), cy = ly + row * (ch + 12);
      const sel = S.sel === idx;
      vCard(cx, cy, cw, ch, 16, sel ? '#fff2c2' : CREAM_TOP, sel ? '#f6d887' : CREAM_BOT, sel ? 3.2 : 2.2);
      vCard(cx + 14, cy + 16, 62, 62, 14, it._equipped ? MINT_TOP : (sel ? ORG_TOP : '#e7d5b1'), it._equipped ? MINT_BOT : (sel ? ORG_BOT : '#d5be93'), 2.2);
      vIcon(itemIcon(it), cx + 45, cy + 47, 1.05);
      if(it._equipped){
        vPill(cx + 14, cy + 86, 62, 24, '#86e266', '#56b83e', '장착', '#ffffff', 12);
      } else if(sel){
        vPill(cx + 14, cy + 86, 62, 24, ORG_TOP, ORG_BOT, '선택', '#ffffff', 12);
      }
      vText(it.n || '장비', cx + 90, cy + 40, 17, DARK, 'left', 0);
      vText(itemStatText(it), cx + 90, cy + 72, 15, '#6a4b29', 'left', 0);
      addHit('bag_it_' + idx, cx, cy, cw, ch, () => { S.sel = idx; if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); });
    });
  }

  /* ---- 5. 팝업: 떠돌이 상점 마차 ---- */
  function drawPopupShop(D, rects){
    const bank = (save && save.bank) || 0;
    const isSell = S.tab === 1;
    const bag = getBagItems();
    const items = isSell ? bag.bagList : getShopCatalog();
    if(S.sel >= items.length) S.sel = 0;
    const selItem = items[S.sel];

    const sh = drawPopupShell(
      '떠돌이 상점 마차 · 금고 $' + bank,
      ['물건 사기', '가방 팔기', '오늘 특가', '보급품'],
      { label: '품목 갱신', fn: () => { S.shopSeed++; S.sel = 0; if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); showToast('상점 품목을 갱신했어요!'); } },
      { label: isSell ? '판매하기' : '구매하기', fn: () => {
        if(!selItem){ showToast(isSell ? '판매할 아이템이 없어요' : '품목을 선택해 주세요'); return; }
        if(isSell){
          if(typeof gSell === 'function'){ const p = gSell(selItem.id); showToast(selItem.n + ' 판매 완료! (+$' + p + ')'); }
        } else {
          buyShopItem(selItem);
        }
      } },
      rects
    );
    const { bx, by, bw } = sh;
    vCard(bx + 14, by + 14, bw - 28, 54, 14, CREAM_TOP, CREAM_BOT, 2.2);
    vText(
      isSell ? '마차 주인: 「안 쓰는 장비가 있으면 좋은 값에 사 줄게!」' : '마차 주인: 「선인장 언덕에 박쥐가 많대. 랜턴 챙겨 가!」',
      bx + 30, by + 41.5, 16, DARK, 'left', 0
    );

    if(!items.length){
      vText('판매할 가방 아이템이 아직 없어요.', bx + bw / 2, by + 230, 18, '#7a5330', 'center', 0);
      return;
    }
    const cols = 3, gap = 12;
    const cw = Math.floor((bw - 28 - gap * 2) / cols), ch = 166;
    items.slice(0, 6).forEach((it, idx) => {
      const col = idx % cols, row = Math.floor(idx / cols);
      const cx = bx + 14 + col * (cw + gap), cy = by + 82 + row * (ch + gap);
      const sel = S.sel === idx;
      const price = isSell ? (typeof gSellP === 'function' ? gSellP(it) : 20) : it.price;
      vCard(cx, cy, cw, ch, 16, sel ? '#fff2c2' : CREAM_TOP, sel ? '#f6d887' : CREAM_BOT, sel ? 3.2 : 2.2);
      vCard(cx + 14, cy + 16, 60, 60, 14, sel ? ORG_TOP : '#e7d5b1', sel ? ORG_BOT : '#d5be93', 2.2);
      vIcon(itemIcon(it), cx + 44, cy + 46, 1.05);
      vText(it.n, cx + 84, cy + 36, 16.5, DARK, 'left', 0);
      vText(it.desc || itemStatText(it), cx + 84, cy + 64, 14.5, '#6a4b29', 'left', 0);
      vCard(cx + 14, cy + 112, cw - 28, 38, 14, '#7d542d', '#58391c', 2.2);
      vText('$ ' + price, cx + cw / 2, cy + 131.5, 16, '#fffaf0', 'center', 2.4);
      addHit('shop_it_' + idx, cx, cy, cw, ch, () => { S.sel = idx; if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); });
    });
  }

  /* ---- 6. 팝업: 설정 · 일시정지 ---- */
  function drawPopupSettings(D, rects){
    const sh = drawPopupShell(
      '설정 · 일시정지',
      ['사운드', '화면·효과', '조작', '게임 안내'],
      { label: '마을로 복귀', fn: returnToTown },
      { label: '게임 계속', fn: closePopup },
      rects
    );
    const { bx, by, bw } = sh;
    vCard(bx + 14, by + 14, bw - 28, 54, 14, CREAM_TOP, CREAM_BOT, 2.2);
    const headers = [
      '게임 일시정지 중 · 음악 · 소리 · 효과를 여기서 통합 관리합니다',
      '화면 밝기 · 연출 밀도를 조절합니다 (저사양 기기 권장)',
      '자동 조준 및 이동 조작 방식을 설정합니다',
      '힐앤건 2D · v5B 초미니멀 HUD · v3d 서부 팔레트 적용'
    ];
    vText(headers[S.tab] || headers[0], bx + 30, by + 41.5, 15.5, DARK, 'left', 0);

    const mVol = save.musicVol == null ? 78 : save.musicVol;
    const sVol = save.soundVol == null ? 90 : save.soundVol;
    const fVol = save.fxVol == null ? 100 : save.fxVol;
    const fxOn = !save.lowfx;
    const autoAim = !!save.assist;

    const cards = [
      {
        id: 'bgm', icon: 'music', title: '음악 (BGM)', sub: '배경 음악 볼륨', on: !!save.music, val: mVol,
        toggle: () => { save.music = !save.music; if(typeof applyAudioVol === 'function') applyAudioVol(); persist(); if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); },
        setVal: (v) => { save.musicVol = v; if(v > 0 && !save.music) save.music = true; if(typeof applyAudioVol === 'function') applyAudioVol(); }
      },
      {
        id: 'sfx', icon: 'sound', title: '소리 (효과음)', sub: '사격·타격·버튼음', on: !!save.sound, val: sVol,
        toggle: () => { save.sound = !save.sound; if(typeof applyAudioVol === 'function') applyAudioVol(); persist(); if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); },
        setVal: (v) => { save.soundVol = v; if(v > 0 && !save.sound) save.sound = true; if(typeof applyAudioVol === 'function') applyAudioVol(); }
      },
      {
        id: 'fx', icon: 'fx', title: '효과 (연출)', sub: '불꽃·화면 흔들림', on: fxOn, val: fVol,
        toggle: () => { save.lowfx = !save.lowfx; save.fxVol = save.lowfx ? 0 : 100; persist(); if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); },
        setVal: (v) => { save.fxVol = v; save.lowfx = v < 35; }
      },
      {
        id: 'aim', icon: 'star', title: '자동 조준', sub: '가까운 적 자동 조준', on: autoAim, val: null,
        toggle: () => { save.assist = save.assist ? 0 : 1; persist(); if(typeof sfx !== 'undefined' && sfx.click) sfx.click(); },
      }
    ];

    const cw = Math.floor((bw - 42) / 2), ch = 166;
    cards.forEach((st, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const cx = bx + 14 + col * (cw + 14), cy = by + 82 + row * (ch + 14);
      vCard(cx, cy, cw, ch, 16, CREAM_TOP, CREAM_BOT, 2.4);
      vCard(cx + 16, cy + 16, 60, 60, 14, idx % 2 === 0 ? MINT_TOP : ORG_TOP, idx % 2 === 0 ? MINT_BOT : ORG_BOT, 2.2);
      vIcon(st.icon, cx + 46, cy + 46, 1.08);
      vText(st.title, cx + 90, cy + 36, 18, DARK, 'left', 0);
      vText(st.sub, cx + 90, cy + 64, 15, '#6a4b29', 'left', 0);

      // 켜짐/꺼짐 토글 버튼
      const tgx = cx + cw - 104, tgy = cy + 18, tgw = 86, tgh = 34;
      rects['set_tog_' + st.id] = [tgx, tgy, tgx + tgw, tgy + tgh];
      vPill(tgx, tgy, tgw, tgh, st.on ? '#86e266' : '#c8b698', st.on ? '#56b83e' : '#a89678', st.on ? '켜짐' : '꺼짐', '#ffffff', 14);
      addHit('set_tog_' + st.id, tgx, tgy, tgw, tgh, st.toggle);

      if(st.val !== null){
        const sx = cx + 20, sy = cy + 114, sw = cw - 92, shH = 18;
        const pct = clamp(st.val, 0, 100) / 100;
        ctx.save();
        rr(sx, sy, sw, shH, 9); ctx.fillStyle = '#75502c'; ctx.fill();
        if(pct > 0){ rr(sx + 2, sy + 2, Math.max(12, (sw - 4) * pct), shH - 4, 7); ctx.fillStyle = '#86ead7'; ctx.fill(); }
        rr(sx, sy, sw, shH, 9); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
        const kx = sx + sw * pct, ky = sy + shH / 2;
        ctx.beginPath(); ctx.arc(kx, ky, 13, 0, 6.283);
        const kg = ctx.createLinearGradient(0, ky - 13, 0, ky + 13);
        kg.addColorStop(0, ORG_TOP); kg.addColorStop(1, ORG_BOT);
        ctx.fillStyle = kg; ctx.fill(); ctx.lineWidth = 2.8; ctx.strokeStyle = INK; ctx.stroke();
        ctx.restore();
        vText(Math.round(st.val) + '%', cx + cw - 36, sy + 9, 15, DARK, 'center', 0);
        rects['set_sld_' + st.id] = [sx, sy - 10, sx + sw, sy + shH + 10];
        addSlider('set_sld_' + st.id, sx, sy - 12, sw, shH + 24, st.setVal);
      } else {
        vCard(cx + 20, cy + 102, cw - 40, 38, 12, '#f4e4c4', '#e4cea0', 2.0);
        vText('모바일 가로 모드 기본 적용', cx + cw / 2, cy + 121.5, 15, DARK, 'center', 0);
      }
    });
  }

  /* ---- 메인 HUD B 렌더링 ---- */
  function drawHudV5B(D, t){
    if(typeof townLabelFlush === 'function' && typeof townLabelQ !== 'undefined' && townLabelQ){
      const lw = Math.round(VH * W / Math.max(1, H));
      const ex = [];
      if(S.dlg && !S.popup){
        const dw = Math.min(648, lw - 520), dx = Math.round((lw - dw) / 2);
        ex.push([dx - 4, VH - 198, dx + dw + 6, VH]);
      }
      if(S.toast && performance.now() <= S.toast.until && !S.popup){
        const tw = Math.min(540, Math.max(240, S.toast.s.length * 14 + 48));
        const tx = Math.round((lw - tw) / 2);
        ex.push([tx - 4, 54, tx + tw + 6, 106]);
      }
      townLabelFlush(D, ex);
    }
    _hits = [];
    _sliders = [];
    const VW = Math.round(VH * W / Math.max(1, H));
    _vw = VW;
    const Scl = H / VH;
    const rects = {};
    const isTown = !!(D && D.map === 'town');
    const lv = getHeroLv();
    const hp = D && D.h ? Math.max(0, Math.round(D.h.hp)) : 6;
    const maxHp = D && D.h ? Math.max(1, Math.round(D.h.maxHp || 6)) : 6;
    const expPct = getExpPct();
    const coins = (save && save.bank) || 0;
    const caps = getCaptures();
    const cs = getCaseCounts();
    const goal = getActiveGoal(D);
    const distM = (goal && D && D.h) ? Math.max(1, Math.round(Math.hypot(goal.x - D.h.x, goal.y - D.h.y) / 5)) : 61;

    ctx.save();
    ctx.setTransform(dpr * scale * Scl, 0, 0, dpr * scale * Scl, 0, 0);

    // 1. 좌상단 소형 상태 카드
    rects.tl_status = [14, 12, 268, 80];
    vCard(14, 12, 254, 68, 18, CREAM_TOP, CREAM_BOT, 3.4);
    const px = 48, py = 45, pr = 24;
    ctx.save(); ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.283); ctx.fillStyle = '#e8d2a8'; ctx.fill();
    ctx.save(); ctx.clip();
    if(typeof drawHero_0 === 'function'){
      ctx.save(); ctx.translate(px, py + 25); ctx.scale(0.80, 0.80);
      drawHero_0({ x: 0, y: 0, face: 1, aim: 0, walk: 0, hurt: 0 }, 0.5, { dir: 'front', noGun: true });
      ctx.restore();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.283); ctx.lineWidth = 3.0; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    vCard(24, 61, 48, 19, 8, ORG_TOP, ORG_BOT, 2.2);
    vText('Lv.' + lv, 48, 70.5, 11.5, '#ffffff', 'center', 2.8);

    const nHearts = Math.min(6, Math.max(1, maxHp));
    for(let k = 0; k < nHearts; k++){
      heartPath(89 + k * 21, 31, 7.4);
      ctx.save(); ctx.fillStyle = k < hp ? '#e88b9c' : '#cbb89a'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = DARK; ctx.stroke(); ctx.restore();
    }
    vText(hp + '/' + maxHp, 240, 31, 13.5, '#ffffff', 'center', 3.0);
    ctx.save(); rr(80, 50, 174, 16, 8); ctx.fillStyle = '#6f4c2a'; ctx.fill();
    if(expPct > 0){ rr(82, 52, Math.max(12, 170 * (expPct / 100)), 12, 6); ctx.fillStyle = '#86ead7'; ctx.fill(); }
    rr(80, 50, 174, 16, 8); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    vText('EXP ' + expPct + '%', 167, 58.5, 10.5, '#ffffff', 'center', 2.4);

    // 2. 상단 중앙 1줄 목표 알약
    const ow = 448, ox = Math.round((VW - ow) / 2);
    rects.tc_objective = [ox, 14, ox + ow, 50];
    vCard(ox, 14, ow, 36, 16, '#c99754', '#a47236', 3.0);
    const goalName = goal && goal.n ? goal.n : (isTown ? '보안관과 대화' : '무법자 처치');
    const objStr = isTown
      ? ('▶ 먼지마을  |  ' + goalName + ' · 사건 ' + cs.done + '/' + cs.total)
      : ('▶ ' + goalName + ' · ' + distM + 'M  |  사건 ' + cs.done + '/' + cs.total);
    vText(objStr, ox + ow / 2, 32.5, 15.5, '#ffffff', 'center', 3.4);

    // 3. 우상단 재화 칩 + 단일 || 메뉴 버튼
    const mxBtn = VW - 78, chipX = VW - 274;
    rects.tr_currency = [chipX, 16, chipX + 186, 60];
    rects.tr_menu = [mxBtn, 12, mxBtn + 64, 74];
    vCard(chipX, 16, 186, 44, 18, CREAM_TOP, CREAM_BOT, 3.0);
    vText('$ ' + coins + '   ★ ' + caps, chipX + 93, 38.5, 16, '#ffffff', 'center', 3.4);

    vCard(mxBtn, 12, 64, 62, 16, MINT_TOP, MINT_BOT, 3.4);
    vIcon('pause', mxBtn + 32, 34, 1);
    vText('메뉴', mxBtn + 32, 60, 13.5, '#ffffff', 'center', 3.0);
    if(!S.popup) addHit('hud_menu', mxBtn, 12, 64, 62, () => openPopup('menu_home'));

    // 4. 황야 영웅 주변 실제 목표 방향 화살표 (미니맵 대체)
    if(!isTown && D && D.h && D.cam && goal && !S.popup){
      const vwW = W / VIEW_SCALE, vhW = H / VIEW_SCALE;
      const hsx = (D.h.x - D.cam.x) * (VW / vwW);
      const hsy = (D.h.y - D.cam.y) * (VH / vhW);
      const ang = Math.atan2(goal.y - D.h.y, goal.x - D.h.x);
      const orbitR = 72;
      const ax = clamp(hsx + Math.cos(ang) * orbitR, 56, VW - 56);
      const ay = clamp(hsy + Math.sin(ang) * orbitR, 96, VH - 96);
      ctx.save();
      ctx.beginPath();
      ctx.arc(hsx, hsy, orbitR - 14, ang - 0.36, ang + 0.36);
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.72)';
      ctx.lineWidth = 3.2; ctx.setLineDash([6, 5]); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(ax, ay); ctx.rotate(ang);
      ctx.fillStyle = 'rgba(62,47,26,0.28)';
      ctx.beginPath(); ctx.moveTo(19, 3); ctx.lineTo(-9, -11); ctx.lineTo(-3, 3); ctx.lineTo(-9, 17); ctx.closePath(); ctx.fill();
      const ag = ctx.createLinearGradient(-10, -14, 18, 14);
      ag.addColorStop(0, ORG_TOP); ag.addColorStop(1, ORG_BOT);
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13); ctx.closePath();
      ctx.fillStyle = ag; ctx.fill();
      ctx.lineWidth = 3.2; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-3, -6); ctx.lineTo(0, 0); ctx.lineTo(-3, 6); ctx.closePath();
      ctx.fillStyle = '#fff8dc'; ctx.fill();
      ctx.restore();

      const pxA = clamp(hsx + Math.cos(ang) * (orbitR + 34), 40, VW - 40);
      const pyA = clamp(hsy + Math.sin(ang) * (orbitR + 34), 92, VH - 92);
      vCard(pxA - 26, pyA - 11, 52, 22, 10, CREAM_TOP, CREAM_BOT, 2.4);
      vText(distM + 'M', pxA, pyA + 0.5, 11.5, DARK, 'center', 0);
      rects.hero_dir_arrow = [
        Math.round(Math.min(ax - 18, pxA - 26)),
        Math.round(Math.min(ay - 16, pyA - 11)),
        Math.round(Math.max(ax + 18, pxA + 26)),
        Math.round(Math.max(ay + 16, pyA + 11)),
      ];
    }

    // 5. 하단 컨트롤: 좌하단 조이스틱 + 우하단 액션 버튼
    const jx = 116, jy = VH - 118, jr = 82;
    rects.bl_joystick = [jx - jr - 6, jy - jr - 4, jx + jr + 6, jy + jr + 22];
    ctx.save();
    if(S.dlg) ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(jx, jy, jr, 0, 6.283);
    const jg = ctx.createRadialGradient(jx - 16, jy - 18, 8, jx, jy, jr);
    jg.addColorStop(0, 'rgba(255,250,238,0.88)'); jg.addColorStop(1, 'rgba(218,195,152,0.72)');
    ctx.fillStyle = jg; ctx.fill(); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke();
    let kx = jx, ky = jy;
    if(typeof CT !== 'undefined' && CT.mv && !S.dlg && !S.popup){
      const mv = typeof stickVec === 'function' ? stickVec(CT.mv) : { x: 0, y: 0 };
      kx = jx + mv.x * 38; ky = jy + mv.y * 38;
    }
    ctx.beginPath(); ctx.arc(kx, ky, 34, 0, 6.283);
    const kg = ctx.createRadialGradient(kx - 10, ky - 12, 4, kx, ky, 34);
    kg.addColorStop(0, '#fff7df'); kg.addColorStop(1, '#d8b47c');
    ctx.fillStyle = kg; ctx.fill(); ctx.lineWidth = 3.2; ctx.strokeStyle = INK; ctx.stroke();
    vCard(jx - 38, jy + jr - 4, 76, 26, 11, CREAM_TOP, CREAM_BOT, 2.4);
    vText('이동', jx, jy + jr + 9, 13, DARK, 'center', 0);
    ctx.restore();

    // 우하단 버튼 (황야: 교체·폭탄·구르기 / 마을: 대화·구르기만, 대화창 열리면 딤 + 입력 차단)
    const rCx = VW - 84, rCy = VH - 90, rR = 64;
    const bCx = VW - 210, bCy = VH - 78, bR = 52;
    const sCx = VW - 324, sCy = VH - 68, sR = 46;
    rects.br_actions = isTown
      ? [bCx - bR - 4, rCy - rR - 8, rCx + rR + 4, rCy + rR + 8]
      : [sCx - sR - 4, rCy - rR - 8, rCx + rR + 4, rCy + rR + 8];

    ctx.save();
    if(S.dlg) ctx.globalAlpha = 0.34;
    if(!isTown){
      // 교체 버튼
      const qOn = (save && save.gear && save.gear.qsOn != null) ? (save.gear.qsOn + 1) : 1;
      ctx.beginPath(); ctx.arc(sCx, sCy, sR, 0, 6.283);
      const sg = ctx.createLinearGradient(0, sCy - sR, 0, sCy + sR);
      sg.addColorStop(0, CREAM_TOP); sg.addColorStop(1, '#e7d0a6');
      ctx.fillStyle = sg; ctx.fill(); ctx.lineWidth = 3.4; ctx.strokeStyle = INK; ctx.stroke();
      vIcon('gun', sCx, sCy - 6, 1.05);
      vText('교체', sCx, sCy + 24, 15, '#ffffff', 'center', 3.2);
      vPill(sCx + 12, sCy - sR - 4, 44, 24, '#5a3d22', '#3f2a17', qOn + '/3', '#ffffff', 12);
      if(!S.popup && !S.dlg){
        addHit('act_swap', sCx - sR, sCy - sR, sR * 2, sR * 2, () => {
          if(typeof gQsCycle === 'function') gQsCycle();
          if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
        });
      }

      // 폭탄 버튼
      const dynCd = (D && D.h && D.h.dynCd > 0) ? Math.ceil(D.h.dynCd) : 0;
      ctx.beginPath(); ctx.arc(bCx, bCy, bR, 0, 6.283);
      const bg = ctx.createLinearGradient(0, bCy - bR, 0, bCy + bR);
      bg.addColorStop(0, ORG_TOP); bg.addColorStop(1, ORG_BOT);
      ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke();
      vIcon('bomb', bCx, bCy - 8, 1.15);
      vText('폭탄', bCx, bCy + 26, 16.5, '#ffffff', 'center', 3.4);
      vPill(bCx + 16, bCy - bR - 2, 34, 24, '#5a3d22', '#3f2a17', dynCd ? dynCd + 's' : '3', '#ffffff', 12.5);
      if(!S.popup && !S.dlg){
        addHit('act_bomb', bCx - bR, bCy - bR, bR * 2, bR * 2, () => {
          if(D && D.h && typeof actDyn === 'function'){
            const tg = typeof jDynAuto === 'function' ? jDynAuto(D.h) : { x: D.h.x + Math.cos(D.h.aim || 0) * 140, y: D.h.y + Math.sin(D.h.aim || 0) * 140 };
            if(tg) actDyn(tg.x, tg.y);
          }
        });
      }
    } else {
      // 마을 전용: 대화 버튼
      ctx.beginPath(); ctx.arc(bCx, bCy, bR, 0, 6.283);
      const tg = ctx.createLinearGradient(0, bCy - bR, 0, bCy + bR);
      tg.addColorStop(0, ORG_TOP); tg.addColorStop(1, ORG_BOT);
      ctx.fillStyle = tg; ctx.fill(); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke();
      vIcon('talk', bCx, bCy - 8, 1.15);
      vText('대화', bCx, bCy + 26, 16.5, '#ffffff', 'center', 3.4);
      if(!S.popup && !S.dlg){
        addHit('act_talk', bCx - bR, bCy - bR, bR * 2, bR * 2, townTalkNearest);
      }
    }

    // 구르기 버튼 (황야·마을 공통)
    const rollCd = (D && D.h && D.h.rollCd > 0) ? Math.ceil(D.h.rollCd) : 0;
    ctx.beginPath(); ctx.arc(rCx, rCy, rR, 0, 6.283);
    const rg = ctx.createLinearGradient(0, rCy - rR, 0, rCy + rR);
    rg.addColorStop(0, MINT_TOP); rg.addColorStop(1, MINT_BOT);
    ctx.fillStyle = rg; ctx.fill(); ctx.lineWidth = 3.8; ctx.strokeStyle = INK; ctx.stroke();
    vIcon('roll', rCx, rCy - 10, 1.3);
    vText('구르기', rCx, rCy + 30, 18, '#ffffff', 'center', 3.6);
    vPill(rCx + 10, rCy - rR - 4, 52, 24, rollCd ? '#7d542d' : '#7ae062', rollCd ? '#58391c' : '#4db23c', rollCd ? rollCd + 's' : '준비', '#ffffff', 12);
    if(!S.popup && !S.dlg){
      addHit('act_roll', rCx - rR, rCy - rR, rR * 2, rR * 2, () => {
        if(typeof actRoll === 'function') actRoll();
      });
    }
    ctx.restore();

    // 6. 하단 중앙 축소 대화창 (조이스틱과 완전 분리)
    if(S.dlg && !S.popup){
      const dw = Math.min(648, VW - 520), dh = 150;
      const dx = Math.round((VW - dw) / 2), dy = VH - 172;
      rects.town_dialogue = [dx, dy, dx + dw, dy + dh];
      vCard(dx, dy, dw, dh, 20, CREAM_TOP, CREAM_BOT, 3.6);
      // 화자 목재 리본
      vCard(dx + 118, dy - 22, 136, 36, 12, WOOD_TOP, WOOD_BOT, 3.0);
      vText(S.dlg.name || '보안관', dx + 186, dy - 3.5, 16, '#fffaf0', 'center', 3.0);
      // 초상화 원형
      const dpx = dx + 58, dpy = dy + 74;
      ctx.save(); ctx.beginPath(); ctx.arc(dpx, dpy, 40, 0, 6.283); ctx.fillStyle = '#e8d2a8'; ctx.fill();
      ctx.save(); ctx.clip();
      if(typeof a1Person === 'function'){
        ctx.save(); ctx.translate(dpx, dpy + 38); ctx.scale(1.2, 1.2);
        a1Person(0, 0, S.dlg.kind || 'sheriff', 0.2, {});
        ctx.restore();
      }
      ctx.restore();
      ctx.beginPath(); ctx.arc(dpx, dpy, 40, 0, 6.283); ctx.lineWidth = 3.0; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();

      const curLine = S.dlg.lines[S.dlg.lineIdx] || '';
      wrap('「' + curLine + '」', dx + 116, dy + 44, dw - 140, 26, 16.5, DARK, 'left');

      const hasMore = S.dlg.lineIdx + 1 < S.dlg.lines.length;
      const nextLbl = hasMore ? '다음 ▶' : '닫기 ▶';
      const nbW = 108, nbH = 38, nbX = dx + dw - nbW - 18, nbY = dy + dh - nbH - 14;
      vCard(nbX, nbY, nbW, nbH, 12, ORG_TOP, ORG_BOT, 2.8);
      vText(nextLbl, nbX + nbW / 2, nbY + nbH / 2 + 1, 15.5, '#ffffff', 'center', 3.0);
      addHit('dlg_next', nbX, nbY, nbW, nbH, () => {
        if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
        if(S.dlg && S.dlg.lineIdx + 1 < S.dlg.lines.length) S.dlg.lineIdx++;
        else S.dlg = null;
      });
      if(S.dlg.secLabel && S.dlg.secFn){
        const sbW = 114, sbH = 38, sbX = nbX - sbW - 12, sbY = nbY;
        vCard(sbX, sbY, sbW, sbH, 12, MINT_TOP, MINT_BOT, 2.8);
        vText(S.dlg.secLabel, sbX + sbW / 2, sbY + sbH / 2 + 1, 15, '#ffffff', 'center', 3.0);
        addHit('dlg_sec', sbX, sbY, sbW, sbH, () => {
          if(typeof sfx !== 'undefined' && sfx.click) sfx.click();
          const fn = S.dlg && S.dlg.secFn;
          if(fn) fn();
        });
      }
    }

    // 7. 메뉴 홈 / 5종 통합 팝업
    if(S.popup === 'menu_home') drawMenuHome(D, rects);
    else if(S.popup === 'notebook') drawPopupNotebook(D, rects);
    else if(S.popup === 'map') drawPopupMap(D, rects);
    else if(S.popup === 'bag') drawPopupBag(D, rects);
    else if(S.popup === 'shop') drawPopupShop(D, rects);
    else if(S.popup === 'settings') drawPopupSettings(D, rects);

    // 8. 토스트 메시지
    if(S.toast){
      if(performance.now() > S.toast.until){ S.toast = null; }
      else {
        const tw = Math.min(540, Math.max(240, S.toast.s.length * 14 + 48));
        const tx = Math.round((VW - tw) / 2), ty = S.popup ? 16 : 62;
        vCard(tx, ty, tw, 36, 14, '#50371e', '#3e2f1a', 2.6);
        vText(S.toast.s, tx + tw / 2, ty + 18.5, 14.5, '#fffaf0', 'center', 0);
      }
    }

    ctx.restore();
    window.__uiV5BRects = rects;
    window.__uiV5BState = {
      vw: VW, vh: VH, popup: S.popup, tab: S.tab, sel: S.sel, mapSel: S.mapSel,
      dlg: S.dlg ? S.dlg.name : null, paused: !!paused,
      openPopup, closePopup, openDlg: uiV5BOpenDlg, closeDlg: () => { S.dlg = null; },
      talkNearest: townTalkNearest,
    };
  }

  /* ---- 입력 처리 (포인터 · 슬라이더 · 키보드) ---- */
  function uiV5BDown(p, id, type, btn){
    const h = toHud(p.x, p.y);
    // 1) 슬라이더 클릭/드래그
    if(S.popup === 'settings'){
      for(let i = _sliders.length - 1; i >= 0; i--){
        const sl = _sliders[i];
        if(h.x >= sl.x && h.x <= sl.x + sl.w && h.y >= sl.y && h.y <= sl.y + sl.h){
          const v = Math.round(clamp((h.x - sl.x) / sl.w, 0, 1) * 100);
          S.dragSlider = sl;
          sl.onVal(v);
          persist();
          return true;
        }
      }
    }
    // 2) 등록된 히트 영역 (역순: 위 레이어 우선)
    for(let i = _hits.length - 1; i >= 0; i--){
      const r = _hits[i];
      if(h.x >= r.x && h.x <= r.x + r.w && h.y >= r.y && h.y <= r.y + r.h){
        r.fn();
        return true;
      }
    }
    // 3) 팝업이나 대화창이 열려 있으면 배경 클릭/조작 차단
    if(S.popup) return true;
    if(S.dlg) return true;
    return false;
  }
  function uiV5BMove(p, id, type){
    if(S.dragSlider){
      const h = toHud(p.x, p.y);
      const sl = S.dragSlider;
      const v = Math.round(clamp((h.x - sl.x) / sl.w, 0, 1) * 100);
      sl.onVal(v);
      return true;
    }
    if(S.popup || S.dlg) return true;
    return false;
  }
  function uiV5BUp(p, id, type){
    if(S.dragSlider){
      S.dragSlider = null;
      persist();
      return true;
    }
    if(S.popup || S.dlg) return true;
    return false;
  }
  function uiV5BKey(e){
    if(e.key === 'Escape'){
      if(S.popup){ closePopup(); return true; }
      if(S.dlg){ S.dlg = null; return true; }
      openPopup('menu_home');
      return true;
    }
    if(S.dlg){
      if((e.key === 'Enter' || e.key === ' ') && !e.repeat){
        e.preventDefault();
        if(S.dlg.lineIdx + 1 < S.dlg.lines.length) S.dlg.lineIdx++;
        else S.dlg = null;
      }
      return true; // 대화창 열림 시 모든 게임 조작 키 차단
    }
    if(S.popup) return true;
    if((e.key === 'm' || e.key === 'M') && !e.repeat){ openPopup('map'); return true; }
    if((e.key === 'i' || e.key === 'I' || e.key === 'b' || e.key === 'B') && !e.repeat){ openPopup('bag'); return true; }
    return false;
  }

  // 기존 DOM 팝업 호출(gOpenBag, wmOpen, wPause 등)도 통합 팝업으로 연결
  if(typeof gOpenBag === 'function'){
    const _oldBag = gOpenBag;
    gOpenBag = function(){ if(SC === 'wild'){ openPopup('bag'); return; } return _oldBag(); };
  }
  if(typeof wPause === 'function'){
    const _oldPause = wPause;
    wPause = function(){ if(SC === 'wild'){ openPopup('menu_home'); return; } return _oldPause(); };
  }

  window.drawHudV5B = drawHudV5B;
  window.uiV5BDown = uiV5BDown;
  window.uiV5BMove = uiV5BMove;
  window.uiV5BUp = uiV5BUp;
  window.uiV5BKey = uiV5BKey;
  window.uiV5BDlgOn = uiV5BDlgOn;
  window.uiV5BOpenDlg = uiV5BOpenDlg;
})();

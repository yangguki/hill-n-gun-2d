
/* =================== PWA: 앱 설치 / 홈 화면 안내 =================== */
const PWA={def:null,ios:false,stand:false,back:'title'};
(function initPwa(){
  const stand=()=>window.matchMedia('(display-mode:standalone)').matches||window.matchMedia('(display-mode:fullscreen)').matches||!!navigator.standalone;
  PWA.stand=stand();
  PWA.ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); PWA.def=e; if(typeof SC!=='undefined'&&SC==='title'&&$('goStart')) showTitle(); });
  window.addEventListener('appinstalled',()=>{ PWA.def=null; PWA.stand=true; if(typeof SC!=='undefined'&&SC==='title') showTitle(); });
  try{ window.matchMedia('(display-mode:standalone)').addEventListener('change',ev=>{ PWA.stand=ev.matches||stand(); }); }catch(e){}
})();
function pwaView(){
  if(PWA.stand) return {stand:true,btn:false,hint:''};
  if(PWA.ios) return {stand:false,btn:true,hint:'아이폰·아이패드: Safari 공유 메뉴에서 ‘홈 화면에 추가’를 눌러요'};
  if(PWA.def) return {stand:false,btn:true,hint:''};
  return {stand:false,btn:true,hint:''};
}
function pwaBind(back){
  if(back) PWA.back=back;
  const go=()=>{ sfx.click(); pwaInstall(); };
  if($('goPwa')) $('goPwa').onclick=go;
  if($('stPwa')) $('stPwa').onclick=go;
}
async function pwaInstall(){
  if(PWA.def){
    const ev=PWA.def; PWA.def=null;
    try{ ev.prompt(); await ev.userChoice; }catch(e){}
    if(PWA.back==='settings') showSettings(); else showTitle();
    return;
  }
  showPwaHint();
}
function showPwaHint(){
  const ios=PWA.ios;
  const body=ios
    ? '<p>Safari 아래(또는 위)의 <b>공유</b> 버튼을 누른 다음, 목록에서 <b>홈 화면에 추가</b>를 선택해요.</p><p class="mini">Chrome 앱이 아니라 Safari로 이 페이지를 열어야 추가할 수 있어요. 추가하면 홈 화면 아이콘으로 가로 전체 화면에 가까워져요.</p>'
    : '<p>브라우저 메뉴에서 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요.</p><p class="mini">주소창 옆의 설치 아이콘이 보이면 그걸 눌러도 돼요. 설치 알림이 아직 없으면 이 페이지를 한 번 새로고침해 보세요.</p>';
  showOv('<div class="card paper" style="max-width:460px"><h2>앱 설치</h2>'+body+'<button class="big" id="pwaClose">확인</button></div>','center');
  $('pwaClose').onclick=()=>{ sfx.click(); if(PWA.back==='settings') showSettings(); else showTitle(); };
}
window.__pwa={PWA,pwaView,pwaInstall,showPwaHint};

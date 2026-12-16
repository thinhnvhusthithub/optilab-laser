/* =====================================================================
   OptiLab Laser — bootstrap
   ===================================================================== */
function applyLang(){
  document.documentElement.lang=LANG;
  $$('[data-en]').forEach(e=>{const t=LANG==='vi'?e.dataset.vi:e.dataset.en;if(e.dataset.attr)e.setAttribute(e.dataset.attr,t);else e.textContent=t;});
  $('#btnSave').textContent=B('💾 Save / Open','💾 Lưu / Mở');
  $('#lEN').classList.toggle('on',LANG==='en');$('#lVI').classList.toggle('on',LANG==='vi');
  const sel=$('#exSel');sel.innerHTML='';sel.append(h('option',{value:''},B('📂 Examples…','📂 Ví dụ…')),EXAMPLES.map(e=>h('option',{value:e.id},L(e.name))));
  $('#legend').textContent=B('Drag to move · blue dot rotates · wheel zooms · empty-drag pans','Kéo để di chuyển · chấm xanh để xoay · lăn chuột để phóng · kéo nền để di chuyển khung');
}
function setLang(l){LANG=l;store.set('ol_lang',l);applyLang();renderPalette();renderSide(true);if($('#guide').classList.contains('open'))renderGuide();reqTrace();}
function newScene(){loadScene({elements:[],settings:{},vars:[]},true);toast(B('New empty scene','Đã tạo cảnh trống'));}
function saveDialog(){
  const txt=JSON.stringify(JSON.parse(snap()),null,1);const ta=h('textarea',{spellcheck:'false'});ta.value=txt;
  openModal(B('Save / Open scene (JSON)','Lưu / Mở cảnh (JSON)'),h('div',null,h('p',{class:'hint'},B('Copy this text to save your design. To open a design, paste its JSON here and press “Load”.','Sao chép đoạn văn bản này để lưu thiết kế. Để mở, dán JSON vào đây rồi bấm “Nạp”.')),ta),
   [{t:B('Copy','Sao chép'),fn:()=>{ta.select();try{navigator.clipboard.writeText(ta.value).then(()=>toast(B('Copied','Đã chép')),()=>{document.execCommand('copy');toast(B('Copied','Đã chép'));});}catch(e){document.execCommand('copy');toast(B('Copied','Đã chép'));}}},
    {t:B('Load','Nạp'),cls:'pri',fn:()=>{try{const o=JSON.parse(ta.value);if(!o.elements)throw 0;loadScene(o,true);closeModal();toast(B('Scene loaded','Đã nạp cảnh'));}catch(e){toast(B('Invalid JSON','JSON không hợp lệ'));}}},
    {t:B('Close','Đóng'),fn:closeModal}]);
}
function snapDialog(){draw();const url=cv().toDataURL('image/png');openModal(B('Snapshot (right-click → save image)','Ảnh chụp (chuột phải → lưu ảnh)'),h('img',{src:url}),[{t:B('Close','Đóng'),fn:closeModal}]);}
function boot(){
  initCanvas();applyLang();renderPalette();
  $('#exSel').addEventListener('change',e=>{if(e.target.value){loadExample(e.target.value);e.target.value='';}});
  let saved=store.get('ol_scene',null),ok=false;
  if(saved){try{const o=JSON.parse(saved);if(o.elements&&o.elements.length){loadScene(o,true);ok=true;}}catch(e){}}
  if(!ok)loadExample('expander');
  setTool('select');updUndo();
  if(!store.get('ol_seen',null))toggleGuide(true);
  requestAnimationFrame(frame);
  window.addEventListener('resize',()=>{reqDraw();needAna=true;});
}
window.addEventListener('DOMContentLoaded',boot);

/* =====================================================================
   OptiLab Laser — app part 2: panels (palette, properties, analysis, optimise)
   ===================================================================== */
let TAB=store.get('ol_tab','props'),ANDET=null;
/* ---------- modal ---------- */
function openModal(title,body,btns){const m=$('#modal');m.innerHTML='';const box=h('div',{class:'mbox'},h('div',{class:'mh'},h('b',null,title),h('button',{class:'x',onclick:closeModal},'✕')),h('div',{class:'mb'},body),h('div',{class:'mf'},(btns||[]).map(b=>h('button',{class:b.cls||'',onclick:b.fn},b.t))));m.appendChild(box);m.classList.add('open');}
function closeModal(){const m=$('#modal');if(m)m.classList.remove('open');}
function askNumber(msg,def){return new Promise(res=>{const inp=h('input',{type:'number',step:'any',value:def!==undefined?+(+def).toPrecision(6):'',style:'width:100%'});
  const ok=()=>{closeModal();res(parseFloat(inp.value));};inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok();});
  openModal(B('Input','Nhập giá trị'),h('div',null,h('p',null,msg),inp),[{t:'OK',cls:'pri',fn:ok},{t:B('Cancel','Hủy'),fn:()=>{closeModal();res(NaN);}}]);setTimeout(()=>inp.focus(),50);});}

/* ---------- palette ---------- */
function iconFor(type){
  const el=newEl(type,0,0,0),g=geomFor(el);_id--;let a=1e9,b=-1e9,c=1e9,d=-1e9;const add=(x,y)=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);};
  const polys=[];for(const s of g.shapes){polys.push({pts:s.pts,closed:s.closed,st:s.st});s.pts.forEach(q=>add(q[0],q[1]));}
  for(const s of g.surfs){if(s.t==='quad'){const ap=arcPts(s.vx,s.R,s.k,s.sd,10);polys.push({pts:ap,st:'line'});ap.forEach(q=>add(q[0],q[1]));}else if(!g.shapes.length){polys.push({pts:[[s.x1,s.y1],[s.x2,s.y2]],st:'line'});add(s.x1,s.y1);add(s.x2,s.y2);}}
  if(a>b){a=-3;b=3;c=-3;d=3;}if(type==='label'){a=0;b=10;c=-5;d=5;}
  const w=Math.max(b-a,d-c,1)*1.15,cx=(a+b)/2,cy=(c+d)/2,col=DEFS[type].color,S=30;
  const P=q=>`${((q[0]-cx)/w*S+S/2).toFixed(1)},${(S/2-(q[1]-cy)/w*S).toFixed(1)}`;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${S} ${S}`);svg.setAttribute('width',S);svg.setAttribute('height',S);
  svg.innerHTML=type==='label'?`<text x="4" y="21" font-size="16" fill="${col}">Aa</text>`:polys.map(p=>`<${p.closed?'polygon':'polyline'} points="${p.pts.map(P).join(' ')}" fill="${p.closed?col+'33':'none'}" stroke="${col}" stroke-width="1.4" stroke-linejoin="round"/>`).join('');
  return svg;}
function renderPalette(){
  const box=$('#palette');box.innerHTML='';
  box.append(h('div',{class:'ptitle'},B('Components','Linh kiện')),h('div',{class:'phint'},B('Click to add · or drag onto canvas','Nhấp để thêm · hoặc kéo thả vào vùng vẽ')));
  for(const [gk,gn] of GROUPS){const items=Object.values(DEFS).filter(d=>d.group===gk);if(!items.length)continue;
    box.append(h('div',{class:'pgrp'},L(gn)));
    for(const d of items){const b=h('button',{class:'pitem',draggable:'true',title:L(d.name),onclick:()=>addElement(d.type)},iconFor(d.type),h('span',null,L(d.name)));
      b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',d.type);});box.append(b);}}
}

/* ---------- side tabs ---------- */
const TABS=[['props',B('Properties','Thuộc tính')],['ana',B('Analysis','Phân tích')],['opt',B('Optimise','Tối ưu')],['calc',B('Calculators','Máy tính')]];
function renderSide(keep){
  const tb=$('#tabs');tb.innerHTML='';for(const [k,n] of [['props',B('Properties','Thuộc tính')],['ana',B('Analysis','Phân tích')],['opt',B('Optimise','Tối ưu')],['calc',B('Calc','Công cụ')]])tb.append(h('button',{class:TAB===k?'on':'',onclick:()=>{TAB=k;store.set('ol_tab',k);renderSide();}},n));
  const body=$('#sidebody');const sc=keep?body.scrollTop:0;body.innerHTML='';
  if(TAB==='props')renderProps(body);else if(TAB==='ana')renderAnalysis(body);else if(TAB==='opt')renderOptimize(body);else renderCalc(body);
  body.scrollTop=sc;needAna=true;
}
/* ---------- properties ---------- */
const fnum=v=>isNum(v)?+(+v).toFixed(6):v;
function varBtn(id,key){const on=SC.vars.some(v=>v.id===id&&v.key===key);return h('button',{class:'vbtn'+(on?' on':''),title:B('Use as optimisation variable','Dùng làm biến tối ưu'),onclick:e=>{toggleVar(id,key);e.target.classList.toggle('on',SC.vars.some(v=>v.id===id&&v.key===key));}},'V');}
function toggleVar(id,key){const i=SC.vars.findIndex(v=>v.id===id&&v.key===key);if(i>=0){SC.vars.splice(i,1);commit();return;}
  const val=getVar(SC,id,key);let min,max;if(key==='x'||key==='y'){min=val-20;max=val+20;}else if(key==='rot'){min=val-10;max=val+10;}else{const a=val*0.5,b=val*1.5;min=Math.min(a,b);max=Math.max(a,b);if(val===0){min=-5;max=5;}}
  SC.vars.push({id,key,min:+min.toFixed(4),max:+max.toFixed(4),tol:+(Math.abs(val)*0.01||0.01).toFixed(4)});commit();}
function numRow(label,get,set,o={}){
  const inp=h('input',{type:'number',step:o.step||'any',value:fnum(get())});
  inp.addEventListener('input',()=>{let v=parseFloat(inp.value);if(!isFinite(v))return;if(o.int)v=Math.round(v);if(o.min!==undefined)v=Math.max(o.min,v);if(o.max!==undefined)v=Math.min(o.max,v);set(v);reqTrace();refreshInfo();});
  inp.addEventListener('change',()=>commit());
  inp.dataset.sync=o.sync||'';
  return h('div',{class:'row'},h('label',null,label),inp,o.vk?varBtn(o.id,o.vk):h('span',{class:'vph'}));}
function refreshInfo(){const el=getEl(SEL),b=$('#infoBox');if(!el||!b)return;b.innerHTML='';const D=DEFS[el.type];if(D.info)for(const [k,v] of D.info(el,SC.settings))b.append(h('div',{class:'irow'},h('span',null,k),h('b',null,v)));}
function syncPos(){const el=getEl(SEL);if(!el)return;for(const k of ['x','y','rot']){const i=$(`input[data-sync="${k}"]`);if(i&&document.activeElement!==i)i.value=fnum(el[k]);}needAna=true;}
function glassList(){if(!$('#glasslist')){const dl=h('datalist',{id:'glasslist'},GLASS_NAMES.map(g=>h('option',{value:g})));document.body.append(dl);}}
function renderProps(box){
  const el=getEl(SEL);if(!el){renderSceneInfo(box);return;}
  const D=DEFS[el.type];glassList();
  box.append(h('div',{class:'hdr'},iconFor(el.type),h('div',{class:'ht'},h('b',null,L(D.name)),h('small',null,el.id)),h('button',{class:'sm',title:'Ctrl+D',onclick:dupSel},'⧉'),h('button',{class:'sm danger',title:'Del',onclick:delSel},'🗑')));
  const nm=h('input',{type:'text',value:el.name,placeholder:elName(Object.assign({},el,{name:''}),SC)});nm.addEventListener('input',()=>{el.name=nm.value;reqDraw();});nm.addEventListener('change',commit);
  box.append(h('div',{class:'row'},h('label',null,B('Name','Tên')),nm,h('span',{class:'vph'})));
  box.append(h('div',{class:'sec'},B('Placement','Vị trí & hướng')));
  box.append(numRow(B('x [mm]','x [mm]'),()=>el.x,v=>el.x=v,{sync:'x',vk:'x',id:el.id}),numRow(B('y [mm]','y [mm]'),()=>el.y,v=>el.y=v,{sync:'y',vk:'y',id:el.id}),numRow(B('Angle [°] (CCW)','Góc [°] (ngược chiều kim đồng hồ)'),()=>el.rot,v=>el.rot=v,{sync:'rot',vk:'rot',id:el.id}));
  box.append(h('div',{class:'sec'},B('Parameters','Thông số')));
  for(const q of D.params){if(q.show&&!q.show(el.p))continue;
    if(q.type==='num')box.append(numRow(L(q.label),()=>el.p[q.key],v=>el.p[q.key]=v,{min:q.min,max:q.max,step:q.step,int:q.int,vk:q.key,id:el.id}));
    else if(q.type==='text'){const i=h('input',{type:'text',value:el.p[q.key]});i.addEventListener('input',()=>{el.p[q.key]=i.value;reqTrace();});i.addEventListener('change',commit);box.append(h('div',{class:'row'},h('label',null,L(q.label)),i,h('span',{class:'vph'})));}
    else if(q.type==='glass'){const i=h('input',{type:'text',list:'glasslist',value:el.p[q.key]}),nn=h('small',{class:'nval'});const upd=()=>{nn.textContent='n='+nOf(el.p[q.key],SC.settings.lam0).toFixed(4);};upd();i.addEventListener('input',()=>{el.p[q.key]=i.value||'Air';upd();reqTrace();refreshInfo();});i.addEventListener('change',commit);box.append(h('div',{class:'row'},h('label',null,L(q.label)),h('div',{class:'gl'},i,nn),h('span',{class:'vph'})));}
    else if(q.type==='select'){const s=h('select',null,q.opts.map(o=>h('option',{value:o[0]},LANG==='vi'?o[2]:o[1])));s.value=el.p[q.key];s.addEventListener('change',()=>{el.p[q.key]=s.value;commit();renderSide(true);reqTrace();});box.append(h('div',{class:'row'},h('label',null,L(q.label)),s,h('span',{class:'vph'})));}
    else if(q.type==='bool'){const i=h('input',{type:'checkbox'});i.checked=!!el.p[q.key];i.addEventListener('change',()=>{el.p[q.key]=i.checked;commit();reqTrace();});box.append(h('div',{class:'row'},h('label',null,L(q.label)),i,h('span',{class:'vph'})));}
    else if(q.type==='table')box.append(ldeEditor(el));}
  box.append(h('div',{class:'sec'},B('Readouts','Kết quả tính nhanh')),h('div',{id:'infoBox'}));refreshInfo();
  const tip=TIPS[el.type];if(tip)box.append(h('div',{class:'tip'},'💡 '+L(tip)));
}
function ldeEditor(el){
  const rows=el.p.rows,wrap=h('div',{class:'lde'});
  const build=()=>{wrap.innerHTML='';const tb=h('table',null,h('tr',null,['#','R [mm]','k',B('t [mm]','t [mm]'),B('Glass','Kính'),'SD'].map(x=>h('th',null,x)),h('th')));
    rows.forEach((r,i)=>{const mk=(key,type,w)=>{const inp=h('input',{type:type==='n'?'number':'text',step:'any',value:type==='n'?fnum(r[key]):r[key],list:type==='g'?'glasslist':null,style:w?`width:${w}px`:''});inp.addEventListener('input',()=>{if(type==='n'){const v=parseFloat(inp.value);if(isFinite(v))r[key]=v;}else r[key]=inp.value||'Air';reqTrace();refreshInfo();});inp.addEventListener('change',commit);return h('td',null,inp);};
      tb.append(h('tr',null,h('td',null,i+1),mk('R','n'),mk('k','n'),mk('t','n'),mk('glass','g'),mk('sd','n'),h('td',null,h('button',{class:'sm danger',onclick:()=>{if(rows.length>1){rows.splice(i,1);commit();build();reqTrace();refreshInfo();}}},'✕'))));});
    wrap.append(tb,h('div',{class:'btnrow'},h('button',{onclick:()=>{const l=rows[rows.length-1];rows.push({R:0,k:0,t:l.t||0,glass:'Air',sd:l.sd});commit();build();reqTrace();}},B('+ surface','+ mặt')),
      h('button',{onclick:()=>{rows.splice(0,rows.length,{R:50,k:0,t:6,glass:'N-BK7',sd:12.5},{R:-50,k:0,t:0,glass:'Air',sd:12.5});commit();build();reqTrace();refreshInfo();}},B('Reset: biconvex','Mẫu: lồi hai mặt'))),
      h('small',{class:'mut'},B('R: radius (>0 centre on the exit side, 0 = flat). t: thickness to next vertex. Glass: material AFTER the surface (Air or catalog name or n=1.62). SD: semi-diameter.','R: bán kính (>0 tâm ở phía ra, 0 = phẳng). t: khoảng cách tới đỉnh mặt kế. Glass: vật liệu SAU mặt (Air, tên trong danh mục hoặc n=1.62). SD: bán đường kính.')));};
  build();return wrap;}
function renderSceneInfo(box){
  const S=SC.settings;
  box.append(h('div',{class:'sec'},B('Scene','Cảnh')),h('div',{class:'hint'},B('Select an element on the canvas to edit it. Nothing selected: scene settings.','Chọn một linh kiện trên vùng vẽ để chỉnh sửa. Chưa chọn: hiển thị cài đặt cảnh.')));
  const list=h('div',{class:'elist'});SC.elements.forEach(e=>list.append(h('button',{class:'eitem',onclick:()=>select(e.id)},iconFor(e.type),h('span',null,elName(e,SC)),h('small',null,`(${fnum(e.x)}, ${fnum(e.y)})`))));
  if(!SC.elements.length)list.append(h('div',{class:'hint'},B('Empty scene — pick a component on the left or open an example.','Cảnh trống — chọn linh kiện bên trái hoặc mở một ví dụ.')));box.append(list);
  box.append(h('div',{class:'sec'},B('Display & physics','Hiển thị & vật lý')));
  const chk=(k,en,vi,cb)=>{const i=h('input',{type:'checkbox'});i.checked=!!S[k];i.addEventListener('change',()=>{S[k]=i.checked;commit();if(cb)cb();reqTrace();});return h('div',{class:'row'},h('label',null,B(en,vi)),i,h('span',{class:'vph'}));};
  const num=(k,en,vi,o={})=>{const i=h('input',{type:'number',step:o.step||'any',value:S[k]});i.addEventListener('input',()=>{let v=parseFloat(i.value);if(!isFinite(v))return;if(o.min!==undefined)v=Math.max(o.min,v);if(o.max!==undefined)v=Math.min(o.max,v);S[k]=v;reqTrace();});i.addEventListener('change',commit);return h('div',{class:'row'},h('label',null,B(en,vi)),i,h('span',{class:'vph'}));};
  box.append(chk('gauss','Gaussian-beam (ABCD) engine','Bộ tính chùm Gauss (ABCD)'),chk('env','Show Gaussian beam envelope (1/e²)','Hiện đường bao chùm Gauss (1/e²)'),chk('heat','Ray-energy density map (COMSOL-style)','Bản đồ mật độ năng lượng tia (kiểu COMSOL)'),chk('fresnel','Fresnel loss at glass surfaces','Hao phí Fresnel tại mặt kính'),chk('labels','Show element labels','Hiện nhãn linh kiện',reqDraw),chk('snap','Snap to grid (Alt = off while dragging)','Bắt lưới (giữ Alt để tắt khi kéo)'),
    chk('light','Light canvas (for printing)','Nền sáng (để in)',applyTheme),num('grid','Grid [mm]','Lưới [mm]',{min:0.1}),num('far','Ray length [mm]','Độ dài tia [mm]',{min:100}),num('rayAlpha','Ray opacity (0–1)','Độ đậm tia (0–1)',{min:0.1,max:1,step:0.05}),num('lam0','Reference λ for EFL readouts [nm]','λ tham chiếu cho EFL [nm]',{min:200}));
  const sel=h('select',null,h('option',{value:'2d'},B('2-D axisymmetric (beam spots)','2-D đối xứng trục (vết chùm)')),h('option',{value:'1d'},B('1-D slit / cylindrical','1-D khe / trụ')));sel.value=S.pmode;sel.addEventListener('change',()=>{S.pmode=sel.value;commit();reqTrace();});
  box.append(h('div',{class:'row'},h('label',null,B('Statistics mode','Chế độ thống kê')),sel,h('span',{class:'vph'})));
  // background image
  box.append(h('div',{class:'sec'},B('Background image (from a diagram)','Ảnh nền (từ sơ đồ có sẵn)')));
  const file=h('input',{type:'file',accept:'image/*',style:'display:none',onchange:e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{BG.img=im;BG.name=f.name;const c=cv();const [x,y]=s2w(40,40);BG.x=x;BG.y=y;BG.scale=Math.min((c.clientWidth-80)/im.width,(c.clientHeight-80)/im.height)/VIEW.s;BG.visible=true;renderSide(true);reqDraw();toast(B('Image loaded — now calibrate the scale (ruler icon ⟷ in toolbar)','Đã tải ảnh — hãy hiệu chỉnh tỉ lệ (nút thước ⟷ trên thanh công cụ)'),5000);};im.src=rd.result;};rd.readAsDataURL(f);}});
  box.append(file,h('div',{class:'btnrow'},h('button',{class:'pri',onclick:()=>file.click()},B('📂 Load image…','📂 Tải ảnh…')),h('button',{disabled:!BG.img,onclick:()=>{setTool('calib');toast(B('Click two points on the image whose real distance you know','Nhấp hai điểm trên ảnh mà bạn biết khoảng cách thực'),5000);}},B('⟷ Calibrate scale','⟷ Hiệu chỉnh tỉ lệ')),h('button',{disabled:!BG.img,onclick:()=>{BG.img=null;renderSide(true);reqDraw();}},B('Remove','Xóa'))));
  if(BG.img){const bn=(lab,k,st,mn,mx)=>{const i=h('input',{type:'number',step:st||'any',value:fnum(BG[k])});i.addEventListener('input',()=>{const v=parseFloat(i.value);if(!isFinite(v))return;BG[k]=clamp(v,mn===undefined?-1e9:mn,mx===undefined?1e9:mx);reqDraw();});return h('div',{class:'row'},h('label',null,lab),i,h('span',{class:'vph'}));};
    const op=h('input',{type:'range',min:0.05,max:1,step:0.05,value:BG.opacity});op.addEventListener('input',()=>{BG.opacity=+op.value;reqDraw();});
    box.append(h('div',{class:'hint'},BG.name+` — ${BG.img.width}×${BG.img.height} px`),h('div',{class:'row'},h('label',null,B('Opacity','Độ mờ')),op,h('span',{class:'vph'})),bn(B('Scale [mm/px]','Tỉ lệ [mm/px]'),'scale','any',1e-6),bn(B('Image left x [mm]','x góc trái ảnh [mm]'),'x'),bn(B('Image top y [mm]','y góc trên ảnh [mm]'),'y'));}
}

/* ---------- analysis ---------- */
function detectors(){return SC.elements.filter(e=>e.type==='detector');}
function renderAnalysis(box){
  const dets=detectors();
  if(!dets.length){box.append(h('div',{class:'hint big'},B('Add a Detector (green) to see spot, profile, wavefront and fibre-coupling results. The Gaussian-beam plot below works without it.','Hãy thêm một Đầu thu (màu xanh lá) để xem vết chùm, profile, mặt sóng và hiệu suất ghép sợi. Đồ thị chùm Gauss bên dưới vẫn hoạt động khi không có đầu thu.')));}
  else{const sel=h('select',{id:'detSel'},dets.map(d=>h('option',{value:d.id},elName(d,SC))));if(!ANDET||!getEl(ANDET))ANDET=(SEL&&getEl(SEL)&&getEl(SEL).type==='detector')?SEL:dets[0].id;if(SEL&&getEl(SEL)&&getEl(SEL).type==='detector')ANDET=SEL;sel.value=ANDET;sel.addEventListener('change',()=>{ANDET=sel.value;needAna=true;});
    box.append(h('div',{class:'row'},h('label',null,B('Detector','Đầu thu')),sel,h('span',{class:'vph'})));}
  box.append(h('div',{id:'stats'}));
  const cvs=(id,hh)=>h('canvas',{id,class:'plot',style:`height:${hh}px`});
  box.append(h('div',{class:'sec'},B('Beam profile & spot','Profile chùm & vết sáng')),h('div',{class:'two'},cvs('cvBeam',130),cvs('cvProf',130)),
    h('div',{class:'sec'},B('Ray fan (transverse aberration)','Quạt tia (sai lệch ngang)')),cvs('cvFan',150),
    h('div',{class:'sec'},B('Wavefront error (OPD fan)','Sai số mặt sóng (OPD)')),cvs('cvOpd',150),
    h('div',{class:'sec'},B('Gaussian beam radius along the path (ABCD)','Bán kính chùm Gauss dọc đường truyền (ABCD)')),cvs('cvGauss',190),h('div',{id:'waists',class:'hint'}),
    h('div',{class:'sec'},B('Chief-ray trace table','Bảng vết tia chính')),h('div',{id:'evtab',class:'evtab'}),
    h('div',{class:'sec'},B('Power budget','Cân bằng công suất')),h('div',{id:'budget'}));
}
function updateAnalysis(){
  if(TAB!=='ana'||!ST)return;const box=$('#stats');if(!box)return;
  const S=SC.settings,dets=detectors(),el=getEl(ANDET);
  let st=null;box.innerHTML='';
  const row=(k,v,cls)=>box.append(h('div',{class:'irow '+(cls||'')},h('span',null,k),h('b',null,v)));
  if(el&&el.type==='detector'){st=detStats(ST,el,S);
    let Psrc=0;for(const e of SC.elements)if(DEFS[e.type].emit)Psrc+=e.p.P*parseLams(e.p.lam).length;
    row(B('Rays hitting','Số tia chạm'),st.n+'');
    if(!st.empty){
      row(B('Power on detector','Công suất trên đầu thu'),fmt(st.P)+' mW ('+fmt(Psrc>0?100*st.P/Psrc:0,3)+' %)');
      row(B('Centroid u (local)','Trọng tâm u (cục bộ)'),fmt(st.cm)+' mm');
      row(B('RMS radius','Bán kính RMS'),fmt(st.rms)+' mm');
      row(B('Geometric radius','Bán kính hình học'),fmt(st.geo)+' mm');
      row(B('Beam radius w (rays, 1/e²)','Bán kính chùm w (tia, 1/e²)'),fmt(st.w)+' mm');
    }
    if(st.wabcd!==undefined){row('w tangential / sagittal (ABCD)',fmt(st.wt)+' / '+fmt(st.ws)+' mm','hl');row(B('Wavefront R (t / s)','Bán kính mặt sóng R (t / s)'),fmt(st.Rt)+' / '+fmt(st.Rs)+' mm');if(st.chief)row('M²',fmt(st.chief.M2));}
    else if(S.gauss!==false)row('ABCD',B('chief ray does not reach this detector (no laser source on this path)','tia chính không tới đầu thu này (không có laser trên đường này)'),'dim');
    if(!st.empty){if(st.wabcd!==undefined)row(B('Peak irradiance (rays ⊗ diffraction)','Cường độ đỉnh (tia ⊗ nhiễu xạ)'),fmt(st.peak*0.1)+' W/cm²','hl');
      if(st.opdRms!==undefined)row(B('Wavefront RMS / PV','Mặt sóng RMS / PV'),fmt(st.opdRms,3)+' λ / '+fmt(st.opdPV,3)+' λ'+(st.opdRms<0.075?'  ✓ Maréchal':''));
      row(B('OPL mean / range','OPL trung bình / dải'),fmt(st.oplMean)+' / '+fmt(st.oplRange)+' mm');}
    if(st.fiber!==undefined){row(B('Fibre coupling η (Gaussian overlap)','Hiệu suất ghép sợi η (chồng chập Gauss)'),fmt(100*st.fiber,4)+' %','hl');row('η tangential / sagittal',fmt(100*st.etaT,3)+' % / '+fmt(100*st.etaS,3)+' %');if(st.naFrac!==undefined)row(B('Rays within fibre NA','Tia nằm trong NA sợi'),fmt(100*st.naFrac,3)+' %');}
  }
  // plots
  const T=themeColors(),use2d=SC.settings.pmode!=='1d';
  if(st&&!st.empty){drawBeamImage($('#cvBeam'),st);
    drawPlot($('#cvProf'),{series:[{x:st.profX,y:st.profY,color:'#ffb454',fill:true}],xlabel:B('position [mm]','vị trí [mm]'),ylabel:use2d?B('irradiance [mW/mm²]','cường độ [mW/mm²]'):B('line density [mW/mm]','mật độ dài [mW/mm]'),ymin0:true});
    drawPlot($('#cvFan'),{series:[{x:st.fan.map(q=>q[0]),y:st.fan.map(q=>q[1]),color:'#4cc2ff',points:true,r:2.4}],xlabel:B('normalised pupil coordinate','toạ độ pupil chuẩn hoá'),ylabel:B('Δu [mm]','Δu [mm]')});
    if(st.opd)drawPlot($('#cvOpd'),{series:[{x:st.opd.map(q=>q[0]),y:st.opd.map(q=>q[1]),color:'#ff7ac6',points:true,r:2.4}],xlabel:B('normalised pupil coordinate','toạ độ pupil chuẩn hoá'),ylabel:B('OPD [waves]','OPD [bước sóng]')});
    else drawPlot($('#cvOpd'),{series:[]});
  }else{for(const id of ['cvBeam','cvProf','cvFan','cvOpd']){const c=$('#'+id);if(c){const {c:g,w,h:H}=setupCanvas(c);g.fillStyle=T.bg;g.fillRect(0,0,w,H);g.fillStyle=T.mut;g.font='11px system-ui';g.fillText(B('no data','chưa có dữ liệu'),8,16);}}}
  // gaussian
  const series=[],vl=[];let wInfo=[];const pal=['#4cc2ff','#7dffb0','#ffb454','#ff7ac6'];let bi=0;
  for(const p of ST.paths){if(!p.chief)continue;const xs=[],yt=[],ys=[];
    for(const sg of p.segs){const N=24;for(let k=0;k<=N;k++){const z=sg.len*k/N;if(sg.len>1e5&&k>0)break;const qt=[sg.qt[0]+z,sg.qt[1]],qs=[sg.qs[0]+z,sg.qs[1]];xs.push(sg.s0+z);yt.push(gW(qt,{lam:sg.lam,M2:sg.M2},sg.n));ys.push(gW(qs,{lam:sg.lam,M2:sg.M2},sg.n));}xs.push(NaN);yt.push(NaN);ys.push(NaN);}
    const col=pal[bi%pal.length];series.push({x:xs,y:yt,color:col,label:B('w tang.','w tiếp tuyến')});
    if(ys.some((v,i)=>Math.abs(v-yt[i])>1e-6*Math.abs(v)&&isFinite(v)))series.push({x:xs,y:ys,color:col,dash:[4,3],label:B('w sag.','w xuyên tâm')});
    for(let i=1;i<xs.length-1;i++){if(isFinite(yt[i])&&isFinite(yt[i-1])&&isFinite(yt[i+1])&&yt[i]<yt[i-1]&&yt[i]<=yt[i+1]&&xs[i+1]-xs[i]>0)wInfo.push(`s=${fmt(xs[i],5)} mm → w₀=${fmt(yt[i],4)} mm (Ø${fmt(2000*yt[i],4)} µm)`);}
    bi++;}
  for(const e of ST.events){if(e.kind==='absorb'||e.kind==='detector'||e.kind==='bs'||true){const nm=getEl(e.name);if(nm&&['thin','refract','mirror','detector','grating'].includes(e.kind)&&e.s<1e5)vl.push({x:e.s,label:elName(nm,SC).slice(0,14)});}}
  const seen=new Set();const vlu=vl.filter(v=>{const k=v.x.toFixed(2)+v.label;if(seen.has(k))return false;seen.add(k);return true;}).slice(0,24);
  const xmax=series.length?Math.max(...series.flatMap(s=>s.x.filter(isFinite).map(v=>v))):1;
  const lastEv=ST.events.length?Math.max(...ST.events.map(e=>e.s)):0;
  drawPlot($('#cvGauss'),{series:series.length?series:[{x:[0],y:[0],color:'#999'}],vlines:vlu,xlabel:B('path length s [mm]','chiều dài đường đi s [mm]'),ylabel:'w [mm]',ymin0:true,xmax:Math.min(xmax,Math.max(lastEv*1.15,50))});
  const wf=$('#waists');if(wf)wf.innerHTML=series.length?(wInfo.length?B('Waists: ','Eo chùm: ')+wInfo.slice(0,5).join(' · '):B('No internal waist (monotonic)','Không có eo bên trong (đơn điệu)')):B('Add a Laser source for the Gaussian analysis.','Thêm nguồn Laser để phân tích chùm Gauss.');
  // events table
  const et=$('#evtab');if(et){const first=ST.events.length?ST.events[0].src:null;const rows=ST.events.filter(e=>e.src===first).slice(0,40);
    et.innerHTML='<table><tr><th>#</th><th>'+B('Element','Linh kiện')+'</th><th>'+B('Type','Loại')+'</th><th>x</th><th>y</th><th>AOI°</th><th>θ°</th><th>s</th></tr>'+rows.map((e,i)=>{const n=getEl(e.name);return `<tr><td>${i+1}</td><td>${n?elName(n,SC):'?'}</td><td>${e.kind}</td><td>${fmt(e.x,5)}</td><td>${fmt(e.y,5)}</td><td>${fmt(e.aoi,3)}</td><td>${fmt(e.ang,4)}</td><td>${fmt(e.s,5)}</td></tr>`;}).join('')+'</table>';if(!rows.length)et.textContent=B('— no chief-ray events —','— chưa có sự kiện tia chính —');}
  // budget
  const bg=$('#budget');if(bg){bg.innerHTML='';let Pt=0;for(const e of SC.elements)if(DEFS[e.type].emit)Pt+=e.p.P*parseLams(e.p.lam).length;
    const add=(k,v)=>bg.append(h('div',{class:'irow'},h('span',null,k),h('b',null,v)));add(B('Total emitted','Tổng phát'),fmt(Pt)+' mW');
    for(const d of dets){const s=detStats(ST,d,S);add(elName(d,SC),fmt(s.P)+' mW  ('+fmt(Pt>0?100*s.P/Pt:0,3)+' %)');}
    let lost=0;for(const id in ST.lost){lost+=ST.lost[id];}if(Object.keys(ST.lost).length)add(B('Absorbed by stops/edges (1-D weights)','Bị chặn bởi khẩu/viền (trọng số 1-D)'),fmt(lost)+' mW');}
}

/* ---------- optimise ---------- */
let OPT={run:false,stop:false,log:[]};
function paramOptions(){const o=[];for(const el of SC.elements){const D=DEFS[el.type],nm=elName(el,SC);for(const k of ['x','y','rot'])o.push({id:el.id,key:k,label:`${nm} · ${k}`});
  for(const q of D.params){if(q.type==='num')o.push({id:el.id,key:q.key,label:`${nm} · ${L(q.label).replace(/\s*\[.*$/,'').slice(0,26)}`});
    if(q.type==='table')el.p.rows.forEach((r,i)=>{for(const f of ['R','t','k'])o.push({id:el.id,key:`rows.${i}.${f}`,label:`${nm} · ${f}${i+1}`});});}}return o;}
function metricControls(box){
  const dets=detectors();if(!dets.length){box.append(h('div',{class:'hint'},B('Add a detector first.','Hãy thêm đầu thu trước.')));return;}
  const M=SC.metric;if(!getEl(M.det))M.det=dets[0].id;
  const mk=(lab,opts,key,cb)=>{const s=h('select',null,opts.map(o=>h('option',{value:o[0]},o[1])));s.value=M[key];s.addEventListener('change',()=>{M[key]=s.value;commit();if(cb)cb();});return h('div',{class:'row'},h('label',null,lab),s,h('span',{class:'vph'}));};
  box.append(mk(B('Detector','Đầu thu'),dets.map(d=>[d.id,elName(d,SC)]),'det'),
   mk(B('Metric','Hàm đánh giá'),[['rms',B('RMS spot radius [mm]','Bán kính RMS vết [mm]')],['w',B('Beam radius from rays [mm]','Bán kính chùm từ tia [mm]')],['wabcd',B('Gaussian w at detector (ABCD) [mm]','w Gauss tại đầu thu (ABCD) [mm]')],['fiber',B('Fibre coupling η','Hiệu suất ghép sợi η')],['power',B('Power [mW]','Công suất [mW]')],['wfe',B('Wavefront RMS [waves]','Mặt sóng RMS [λ]')],['peak',B('Peak irradiance [mW/mm²]','Cường độ đỉnh [mW/mm²]')]],'kind'),
   mk(B('Goal','Mục tiêu'),[['min',B('Minimise','Cực tiểu')],['max',B('Maximise','Cực đại')],['target',B('Match target','Đạt giá trị đích')]],'goal',()=>renderSide(true)));
  if(M.goal==='target'){const i=h('input',{type:'number',step:'any',value:M.target});i.addEventListener('input',()=>{M.target=parseFloat(i.value)||0;});i.addEventListener('change',commit);box.append(h('div',{class:'row'},h('label',null,B('Target value','Giá trị đích')),i,h('span',{class:'vph'})));}
}
function renderOptimize(box){
  box.append(h('div',{class:'hint'},B('Zemax-style workflow: 1) choose a merit function, 2) mark parameters with the “V” button in Properties (or add below), 3) set bounds, 4) Run. Uses a Nelder–Mead simplex on the real ray trace + Gaussian ABCD.','Quy trình kiểu Zemax: 1) chọn hàm đánh giá, 2) đánh dấu thông số bằng nút “V” ở tab Thuộc tính (hoặc thêm bên dưới), 3) đặt giới hạn, 4) Chạy. Dùng thuật toán simplex Nelder–Mead trên dò tia thật + ABCD Gauss.')));
  box.append(h('div',{class:'sec'},B('Merit function','Hàm đánh giá')));metricControls(box);
  box.append(h('div',{class:'sec'},B('Variables','Biến')));
  const opts=paramOptions(),addSel=h('select',null,h('option',{value:''},B('+ add variable…','+ thêm biến…')),opts.map((o,i)=>h('option',{value:i},o.label)));
  addSel.addEventListener('change',()=>{if(addSel.value==='')return;const o=opts[+addSel.value];if(!SC.vars.some(v=>v.id===o.id&&v.key===o.key))toggleVar(o.id,o.key);renderSide(true);});
  box.append(addSel);
  const tb=h('table',{class:'vtab'},h('tr',null,['',B('Parameter','Thông số'),B('Value','Giá trị'),'min','max','σ tol'].map(x=>h('th',null,x))));
  SC.vars.forEach((v,i)=>{const el=getEl(v.id);if(!el)return;const lab=(opts.find(o=>o.id===v.id&&o.key===v.key)||{label:v.key}).label;const cell=k=>{const inp=h('input',{type:'number',step:'any',value:fnum(v[k])});inp.addEventListener('input',()=>{const x=parseFloat(inp.value);if(isFinite(x))v[k]=x;});inp.addEventListener('change',commit);return h('td',null,inp);};
    tb.append(h('tr',null,h('td',null,h('button',{class:'sm danger',onclick:()=>{SC.vars.splice(i,1);commit();renderSide(true);}},'✕')),h('td',{class:'lab'},lab),h('td',{class:'val'},fmt(getVar(SC,v.id,v.key),5)),cell('min'),cell('max'),cell('tol')));});
  box.append(SC.vars.length?tb:h('div',{class:'hint'},B('No variables yet.','Chưa có biến.')));
  const itIn=h('input',{type:'number',value:store.get('ol_iter','200'),style:'width:70px'});
  const logEl=h('div',{id:'optlog',class:'optlog'},OPT.log.join('\n'));
  box.append(h('div',{class:'btnrow'},h('button',{class:'pri',id:'btnOpt',onclick:()=>runOptimize(+itIn.value||200)},B('▶ Optimise','▶ Tối ưu')),h('button',{onclick:()=>{OPT.stop=true;}},B('■ Stop','■ Dừng')),h('span',{class:'mut'},B('max iter','số lần lặp tối đa')),itIn),logEl,h('canvas',{id:'cvOpt',class:'plot',style:'height:120px'}));
  // sweep
  box.append(h('div',{class:'sec'},B('Parameter sweep (through-focus, scan…)','Quét thông số (through-focus, scan…)')));
  const sw=SWEEP,swSel=h('select',null,opts.map((o,i)=>h('option',{value:o.id+'|'+o.key},o.label)));if(sw.sel)swSel.value=sw.sel;swSel.addEventListener('change',()=>{sw.sel=swSel.value;});
  const mkn=(lab,k)=>{const i=h('input',{type:'number',step:'any',value:sw[k]});i.addEventListener('input',()=>{sw[k]=parseFloat(i.value);});return h('div',{class:'row'},h('label',null,lab),i,h('span',{class:'vph'}));};
  box.append(h('div',{class:'row'},h('label',null,B('Parameter','Thông số')),swSel,h('span',{class:'vph'})),mkn(B('From','Từ'),'a'),mkn(B('To','Đến'),'b'),mkn(B('Steps','Số bước'),'n'),h('div',{class:'btnrow'},h('button',{class:'pri',onclick:()=>runSweep(swSel.value)},B('Run sweep','Chạy quét')),h('button',{onclick:()=>{if(SWEEP.bestX===undefined)return;const [id,key]=swSel.value.split('|');setVar(SC,id,key,SWEEP.bestX);commit();renderSide(true);reqTrace();}},B('Set to best','Đặt giá trị tốt nhất'))),h('canvas',{id:'cvSweep',class:'plot',style:'height:150px'}),h('div',{id:'swres',class:'hint'}));
  // tolerance
  box.append(h('div',{class:'sec'},B('Monte-Carlo tolerancing','Dung sai Monte-Carlo')),h('div',{class:'hint'},B('Perturbs all variables with Gaussian errors (σ tol column) and shows the spread of the merit metric.','Nhiễu tất cả biến theo phân bố Gauss (cột σ tol) và hiển thị độ phân tán của hàm đánh giá.')));
  const runs=h('input',{type:'number',value:'150',style:'width:70px'});
  box.append(h('div',{class:'btnrow'},h('button',{class:'pri',onclick:()=>runTol(+runs.value||100)},B('Run','Chạy')),runs,h('span',{class:'mut'},B('trials','lần thử'))),h('canvas',{id:'cvTol',class:'plot',style:'height:130px'}),h('div',{id:'tolres',class:'hint'}));
  if(OPT.hist)setTimeout(()=>drawPlot($('#cvOpt'),{series:[{x:OPT.hist.map((_,i)=>i),y:OPT.hist,color:'#7dffb0'}],xlabel:B('iteration','vòng lặp'),ylabel:B('merit','merit')}),0);
  if(SWEEP.res)setTimeout(()=>showSweep(),0);
}
const SWEEP={sel:'',a:-5,b:5,n:41,res:null,bestX:undefined};
function evalSpec(work,spec){return meritOf(metricValue(work,spec),spec);}
function runSweep(selv){
  const [id,key]=selv.split('|'),base=deepCopy(SC),x0=getVar(base,id,key),spec=SC.metric;if(!detectors().length)return toast(B('Add a detector','Hãy thêm đầu thu'));
  const n=clamp(Math.round(SWEEP.n)||41,3,201),a=x0+SWEEP.a*1,b=x0+SWEEP.b*1,xs=[],ys=[],vs=[];SWEEP.sel=selv;
  for(let i=0;i<n;i++){const x=a+(b-a)*i/(n-1);setVar(base,id,key,x);const v=metricValue(base,spec);xs.push(x);vs.push(v);ys.push(meritOf(v,spec));}
  let bi=0;ys.forEach((v,i)=>{if(v<ys[bi])bi=i;});SWEEP.res={xs,vs,bi};SWEEP.bestX=xs[bi];SWEEP.x0=x0;showSweep();}
function showSweep(){const r=SWEEP.res;if(!r||!$('#cvSweep'))return;drawPlot($('#cvSweep'),{series:[{x:r.xs,y:r.vs,color:'#4cc2ff'},{x:[r.xs[r.bi]],y:[r.vs[r.bi]],points:true,r:5,color:'#ffb454'}],vlines:[{x:SWEEP.x0,label:B('current','hiện tại')}],xlabel:B('parameter value','giá trị thông số'),ylabel:SC.metric.kind});
  $('#swres').textContent=B('Best at ','Tốt nhất tại ')+fmt(r.xs[r.bi],6)+' → '+fmt(r.vs[r.bi],5)+B('  (range is relative to current value: from/to are offsets)','  (khoảng quét là độ lệch so với giá trị hiện tại)');}
function runTol(N){
  if(!SC.vars.length)return toast(B('Mark some variables first','Hãy đánh dấu biến trước'));const base=deepCopy(SC),spec=SC.metric,vals=[];const nom=metricValue(base,spec);
  const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v);};
  const x0=SC.vars.map(v=>getVar(base,v.id,v.key));
  for(let i=0;i<N;i++){SC.vars.forEach((v,k)=>setVar(base,v.id,v.key,x0[k]+gauss()*v.tol));vals.push(metricValue(base,spec));}
  const m=vals.reduce((a,b)=>a+b,0)/N,sd=Math.sqrt(vals.reduce((a,b)=>a+(b-m)**2,0)/N),mn=Math.min(...vals),mx=Math.max(...vals),nb=24,hist=new Array(nb).fill(0);
  for(const v of vals)hist[Math.min(nb-1,Math.floor((v-mn)/(mx-mn||1)*nb))]++;
  drawPlot($('#cvTol'),{series:[{x:hist.map((_,i)=>mn+(i+.5)*(mx-mn)/nb),y:hist,color:'#ff7ac6',fill:true}],vlines:[{x:nom,label:B('nominal','danh định')}],xlabel:SC.metric.kind,ylabel:B('count','số lần'),ymin0:true});
  $('#tolres').textContent=`nominal ${fmt(nom,5)} · mean ${fmt(m,5)} · σ ${fmt(sd,4)} · min ${fmt(mn,5)} · max ${fmt(mx,5)}`;}
function runOptimize(maxIt){
  if(OPT.run)return;const vars=SC.vars.filter(v=>getEl(v.id));if(!vars.length)return toast(B('Mark at least one variable (V button)','Hãy đánh dấu ít nhất một biến (nút V)'));if(!detectors().length)return toast(B('Add a detector','Hãy thêm đầu thu'));
  store.set('ol_iter',String(maxIt));OPT.run=true;OPT.stop=false;OPT.hist=[];const spec=Object.assign({},SC.metric),work=deepCopy(SC),n=vars.length;
  const lo=vars.map(v=>Math.min(v.min,v.max)),hi=vars.map(v=>Math.max(v.min,v.max));
  const toX=z=>z.map((zi,i)=>lo[i]+clamp(zi,0,1)*(hi[i]-lo[i]));
  let evals=0;const f=z=>{evals++;const x=toX(z);vars.forEach((v,i)=>setVar(work,v.id,v.key,x[i]));return evalSpec(work,spec);};
  const z0=vars.map((v,i)=>hi[i]>lo[i]?clamp((getVar(SC,v.id,v.key)-lo[i])/(hi[i]-lo[i]),0,1):0.5);
  const S=[z0.slice()];for(let i=0;i<n;i++){const z=z0.slice();z[i]=z[i]+(z[i]>0.8?-0.15:0.15);S.push(z);}
  let F=S.map(f);const log=[B('Start merit = ','Merit ban đầu = ')+fmt(F[0],6)];OPT.log=log;const start=F[0];
  const btn=$('#btnOpt');if(btn)btn.disabled=true;let it=0;
  const step=()=>{
    for(let k=0;k<6&&it<maxIt&&!OPT.stop;k++,it++){
      const idx=F.map((v,i)=>i).sort((a,b)=>F[a]-F[b]);const Ss=idx.map(i=>S[i]),Fs=idx.map(i=>F[i]);for(let i=0;i<=n;i++){S[i]=Ss[i];F[i]=Fs[i];}
      OPT.hist.push(F[0]);if(Math.abs(F[n]-F[0])<1e-12*(1+Math.abs(F[0]))&&it>5)break;
      const cen=new Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)cen[j]+=S[i][j]/n;
      const pt=(c)=>cen.map((v,j)=>v+c*(S[n][j]-v)).map(v=>clamp(v,0,1));
      const xr=pt(-1),fr=f(xr);
      if(fr<F[0]){const xe=pt(-2),fe=f(xe);if(fe<fr){S[n]=xe;F[n]=fe;}else{S[n]=xr;F[n]=fr;}}
      else if(fr<F[n-1]){S[n]=xr;F[n]=fr;}
      else{const xc=fr<F[n]?pt(-0.5):pt(0.5),fc=f(xc);if(fc<Math.min(fr,F[n])){S[n]=xc;F[n]=fc;}else{for(let i=1;i<=n;i++){S[i]=S[0].map((v,j)=>v+0.5*(S[i][j]-v));F[i]=f(S[i]);}}}
    }
    const best=Math.min(...F);const lg=$('#optlog');if(lg)lg.textContent=log.concat([`it ${it}  evals ${evals}  merit ${fmt(best,6)}`]).join('\n');
    if(OPT.hist&&$('#cvOpt'))drawPlot($('#cvOpt'),{series:[{x:OPT.hist.map((_,i)=>i),y:OPT.hist,color:'#7dffb0'}],xlabel:B('iteration','vòng lặp'),ylabel:'merit'});
    if(it<maxIt&&!OPT.stop&&!(Math.abs(F[n]-F[0])<1e-12*(1+Math.abs(F[0]))&&it>5)){setTimeout(step,0);return;}
    const bi=F.indexOf(Math.min(...F)),xb=toX(S[bi]);vars.forEach((v,i)=>setVar(SC,v.id,v.key,+xb[i].toFixed(6)));
    log.push(B('Done. Merit ','Xong. Merit ')+fmt(start,6)+' → '+fmt(F[bi],6)+'  ('+evals+' evals)');vars.forEach((v,i)=>log.push('  '+((paramOptions().find(o=>o.id===v.id&&o.key===v.key)||{}).label||v.key)+' = '+fmt(xb[i],6)));
    OPT.log=log;OPT.run=false;commit();reqTrace();renderSide(true);toast(B('Optimisation finished','Đã tối ưu xong'));};
  setTimeout(step,10);
}

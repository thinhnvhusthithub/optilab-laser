/* =====================================================================
   OptiLab Laser — tips, examples, calculators, user guide (EN / VI)
   ===================================================================== */
const TIPS={
 laser:{en:'Beam travels along +x at 0°. w₀ is the 1/e² radius at the waist; z_s shifts the waist behind the source plane (z_s>0 = diverging, <0 = converging). Several wavelengths: “450, 532, 633”.',vi:'Chùm đi theo +x khi góc 0°. w₀ là bán kính 1/e² tại eo; z_s dời eo ra sau mặt nguồn (z_s>0 = phân kỳ, <0 = hội tụ). Nhiều bước sóng: “450, 532, 633”.'},
 thin:{en:'Ideal paraxial lens, no aberration. Perfect for first-order design; replace with a real lens to see aberrations.',vi:'Thấu kính lý tưởng gần trục, không quang sai. Dùng cho thiết kế bậc nhất; thay bằng thấu kính thực để xem quang sai.'},
 lens:{en:'R>0: centre of curvature on the exit (right) side. Biconvex: R₁>0, R₂<0. Plano-convex: set one R = 0 (rotate 180° to flip it). k = conic constant (−1 = parabola) for aspheres.',vi:'R>0: tâm cong ở phía ra (bên phải). Lồi hai mặt: R₁>0, R₂<0. Phẳng-lồi: đặt một R = 0 (xoay 180° để đổi chiều). k = hằng số conic (−1 = parabol) cho mặt phi cầu.'},
 doublet:{en:'Crown + flint cemented lens: reduces chromatic aberration. Try wavelengths “486, 587, 656” on the source and compare the spot with a single lens.',vi:'Thấu kính dán crown + flint giảm sắc sai. Thử nguồn có bước sóng “486, 587, 656” rồi so vết với thấu kính đơn.'},
 lde:{en:'Zemax-like Lens Data Editor. Same sign convention as Zemax: radius > 0 when the centre of curvature is to the right. Paste your prescription row by row.',vi:'Bảng dữ liệu thấu kính như Zemax, cùng quy ước dấu: bán kính > 0 khi tâm cong nằm bên phải. Nhập đơn thuốc quang học theo từng hàng.'},
 mirror:{en:'The reflecting face looks toward −x at 0° (a beam travelling +x hits it head-on). To fold +x → +y set −45°; +x → −y set +45°. R>0 = concave.',vi:'Mặt phản xạ hướng về −x khi góc 0° (chùm đi +x đập thẳng vào). Gập +x → +y: đặt −45°; +x → −y: đặt +45°. R>0 = lõm.'},
 bs:{en:'At 45° a beam along +x is reflected to −y and transmitted along +x (R=0.5 gives 50/50).',vi:'Ở 45° chùm theo +x bị phản xạ sang −y và truyền thẳng theo +x (R=0.5 là 50/50).'},
 grating:{en:'sin θₘ = sin θᵢ + m λ / d. If the diffracted beam goes to the wrong side, flip the sign of m or rotate by 180°.',vi:'sin θₘ = sin θᵢ + m λ / d. Nếu chùm nhiễu xạ đi về phía ngược lại, đổi dấu m hoặc xoay 180°.'},
 prism:{en:'Apex points toward −x at 0°. For minimum deviation the beam should cross the prism perpendicular to its bisector (rotate ±90°).',vi:'Đỉnh lăng kính hướng về −x khi góc 0°. Độ lệch cực tiểu khi chùm đi vuông góc với đường phân giác (xoay ±90°).'},
 plate:{en:'Plane-parallel window: shifts the beam laterally when tilted; adds optical path (n·t).',vi:'Cửa sổ song song: làm dịch ngang chùm khi nghiêng; thêm quang lộ (n·t).'},
 aperture:{en:'Rays outside the opening are blocked. A pinhole at a focus makes a spatial filter.',vi:'Tia ngoài lỗ bị chặn. Pinhole đặt tại tiêu điểm tạo bộ lọc không gian.'},
 detector:{en:'Records rays: power, spot, profile, wavefront. “Fiber” type adds Gaussian-overlap coupling efficiency. Turn on “Transparent” to sample a beam in the middle of a system.',vi:'Ghi nhận tia: công suất, vết, profile, mặt sóng. Loại “Sợi” tính thêm hiệu suất ghép (chồng chập Gauss). Bật “Trong suốt” để lấy mẫu chùm ở giữa hệ.'},
 thermal:{en:'Analytic thermal lens f = π κ w² / (P_h · dn/dT) (end-pumped rod, thin-lens approximation). Use it in resonator/amplifier studies.',vi:'Thấu kính nhiệt giải tích f = π κ w² / (P_h · dn/dT) (thanh bơm đầu, gần đúng thấu kính mỏng). Dùng cho nghiên cứu cộng hưởng/khuếch đại.'},
 pointsrc:{en:'Fan of rays from a point — use it to study imaging, object/image distances and magnification.',vi:'Chùm tia xuất phát từ một điểm — dùng nghiên cứu tạo ảnh, khoảng cách vật/ảnh và độ phóng đại.'},
 collim:{en:'Uniform collimated beam (flat-top). Use several wavelengths to see chromatic effects; tilt for field angles.',vi:'Chùm song song đồng đều (flat-top). Dùng nhiều bước sóng để xem sắc sai; nghiêng để xem góc trường.'}
};

/* ---------- examples ---------- */
function mk(type,x,y,r,p,name){const e=newEl(type,x,y,r,p);if(name)e.name=name;return e;}
function lastSeg(els,lam){const st=traceScene({elements:els,settings:Object.assign({},DEFAULT_SETTINGS)});let best=null;for(const p of st.paths){if(p.chief||(lam&&p.lam!==lam))continue;const n=p.pts.length/2;if(n<2)continue;const Ik=p.I[p.I.length-1];if(!best||Ik>best.I+1e-9){const x1=p.pts[2*n-4],y1=p.pts[2*n-3],x2=p.pts[2*n-2],y2=p.pts[2*n-1],L=Math.hypot(x2-x1,y2-y1);best={I:Ik,x:x1,y:y1,dx:(x2-x1)/L,dy:(y2-y1)/L};}}return best;}
function detAlong(els,lam,dist,D,name){const s=lastSeg(els,lam);if(!s)return mk('detector',100,0,0,{D},name);return mk('detector',s.x+s.dx*dist,s.y+s.dy*dist,Math.atan2(s.dy,s.dx)*R2D,{D,transp:false},name);}
const EXAMPLES=[
 {id:'focus',name:{en:'Focus a laser with a lens',vi:'Hội tụ chùm laser bằng thấu kính'},build:()=>[mk('laser',-120,0,0,{lam:'532',w0:1,P:10},'Laser 532'),mk('thin',0,0,0,{f:100,D:25},'f=100'),mk('detector',100,0,0,{D:2,transp:false},'Focus')]},
 {id:'expander',name:{en:'Galilean 5× beam expander',vi:'Mở rộng chùm Galileo 5×'},build:()=>[mk('laser',-60,0,0,{lam:'1064',w0:1},'Nd:YAG'),mk('thin',0,0,0,{f:-20,D:12.7},'f₁=−20'),mk('thin',80,0,0,{f:100,D:25.4},'f₂=100'),mk('detector',200,0,0,{D:30,transp:false},'Out')]},
 {id:'kepler',name:{en:'Keplerian expander + pinhole spatial filter',vi:'Mở rộng Kepler + lọc không gian pinhole'},build:()=>[mk('laser',-80,0,0,{lam:'633',w0:1},'HeNe'),mk('thin',0,0,0,{f:50,D:25},'f₁=50'),mk('aperture',50,0,0,{d:0.1,jaw:10},'Pinhole'),mk('thin',200,0,0,{f:150,D:50},'f₂=150'),mk('detector',360,0,0,{D:40,transp:false},'Out')]},
 {id:'fiber',name:{en:'Single-mode fibre coupling (optimise position)',vi:'Ghép sợi đơn mode (tối ưu vị trí)'},build:()=>{const f=mk('detector',11.06,0,0,{D:0.1,kind:'fiber',mfd:4.3,na:0.13,dir:'any',transp:false},'SM fibre');return [mk('laser',-60,0,0,{lam:'633',w0:1.2,P:5},'633 nm'),mk('thin',0,0,0,{f:11,D:6.2},'f=11'),f];},
  after:sc=>{const f=sc.elements.find(e=>e.type==='detector');sc.vars=[{id:f.id,key:'x',min:10.9,max:11.25,tol:0.01}];sc.metric={det:f.id,kind:'fiber',goal:'max',target:1};}},
 {id:'michelson',name:{en:'Michelson interferometer layout',vi:'Sơ đồ giao thoa kế Michelson'},build:()=>[mk('laser',-100,0,0,{lam:'633',w0:0.5,n:5},'HeNe'),mk('bs',0,0,45,{D:30,R:0.5},'BS'),mk('mirror',120,0,0,{D:25},'M1'),mk('mirror',0,-90,-90,{D:25},'M2'),mk('detector',0,90,90,{D:20,dir:'any'},'Screen')]},
 {id:'prism',name:{en:'Prism dispersion (3 wavelengths)',vi:'Tán sắc qua lăng kính (3 bước sóng)'},build:()=>{const els=[mk('collim',-90,0,0,{lam:'450, 550, 650',W:4,n:3,P:10},'RGB'),mk('prism',0,-10,123,{apex:60,side:40,glass:'SF11'},'SF11 prism')];els.push(detAlong(els,550,110,90,'Screen'));return els;}},
 {id:'spherical',name:{en:'Spherical vs parabolic mirror (aberration)',vi:'Gương cầu so với parabol (quang sai)'},build:()=>[mk('collim',-150,60,0,{lam:'633',W:40,n:21},'Beam A'),mk('mirror',0,60,0,{D:60,Rm:100,k:0},'Sphere R100'),mk('detector',-50,60,0,{D:6,dir:'neg',transp:false},'Focus A'),
   mk('collim',-150,-60,0,{lam:'633',W:40,n:21},'Beam B'),mk('mirror',0,-60,0,{D:60,Rm:100,k:-1},'Parabola'),mk('detector',-50,-60,0,{D:6,dir:'neg',transp:false},'Focus B')]},
 {id:'grating',name:{en:'Reflection grating (2 wavelengths)',vi:'Cách tử phản xạ (2 bước sóng)'},build:()=>{const els=[mk('collim',-100,0,0,{lam:'532, 633',W:2,n:3},'Source'),mk('grating',0,0,-20,{D:30,lines:600,m:1,mode:'R',eff:0.9},'600 l/mm')];els.push(detAlong(els,532,110,90,'Screen'));return els;}},
 {id:'thermal',name:{en:'Laser rod thermal lens (Nd:YAG)',vi:'Thấu kính nhiệt thanh laser (Nd:YAG)'},build:()=>[mk('laser',-80,0,0,{lam:'1064',w0:1.5,P:100,M2:1.2},'1064 nm'),mk('thermal',0,0,0,{kappa:13,dndT:7.3,Pa:50,wp:1.5,D:6,Lr:30},'Nd:YAG rod'),mk('detector',250,0,0,{D:20,transp:true},'D1')]},
 {id:'cooke',name:{en:'Cooke triplet (real lenses, aberrations)',vi:'Bộ ba Cooke (thấu kính thực, quang sai)'},build:()=>{const l=mk('lde',0,0,0,{},'Cooke triplet');const pa=paraxial(l.p.rows,550);return [mk('collim',-40,0,0,{lam:'486, 587, 656',W:12,n:15},'F,d,C'),l,mk('detector',pa.bfd,0,0,{D:2,transp:false},'Image')];}},
 {id:'doublet',name:{en:'Achromatic doublet vs singlet',vi:'Thấu kính dán (achromat) so với đơn'},build:()=>{const d=mk('doublet',0,60,0,{},'Doublet');const s=mk('lens',0,-60,0,{R1:61,R2:-61,t:6,glass:'N-BK7',D:25},'Singlet');
    const pd=paraxial(rowsDbl(d.p),587),ps=paraxial(rowsLens(s.p),587);return [mk('collim',-60,60,0,{lam:'486, 587, 656',W:14,n:9},'A'),d,mk('detector',pd.bfd+4,60,0,{D:3,transp:false},'D doublet'),mk('collim',-60,-60,0,{lam:'486, 587, 656',W:14,n:9},'B'),s,mk('detector',ps.bfd+4,-60,0,{D:3,transp:false},'D single')];}}
];
function loadExample(id){const ex=EXAMPLES.find(e=>e.id===id);if(!ex)return;_id=1;const sc={elements:ex.build(),settings:Object.assign({},DEFAULT_SETTINGS),vars:[],metric:{det:'',kind:'rms',goal:'min',target:0}};if(ex.after)ex.after(sc);
  const dt=sc.elements.find(e=>e.type==='detector');if(dt&&!sc.metric.det)sc.metric.det=dt.id;if(id==='expander'||id==='kepler'||id==='thermal')sc.metric.kind='wabcd';
  loadScene(sc,true);if(dt){ANDET=dt.id;}toast(L(ex.name)+' ✓',2200);}

/* ---------- calculators ---------- */
const CALCS=[
 {t:{en:'Thin-lens imaging',vi:'Tạo ảnh thấu kính mỏng'},in:[['f','f [mm]',100],['s','object distance s [mm]|khoảng cách vật s [mm]',300]],
  fn:v=>{const si=1/(1/v.f-1/v.s);return [[B('Image distance s′','Khoảng cách ảnh s′'),fmt(si)+' mm'],[B('Magnification m = −s′/s','Độ phóng đại m = −s′/s'),fmt(-si/v.s)]];}},
 {t:{en:'Focusing a Gaussian beam',vi:'Hội tụ chùm Gauss'},in:[['lam','λ [nm]',1064],['w','beam radius at lens w [mm]|bán kính chùm tại thấu kính w [mm]',3],['f','focal length f [mm]|tiêu cự f [mm]',100],['M2','M²',1.1]],
  fn:v=>{const lm=v.lam*1e-6,w0=v.M2*lm*v.f/(Math.PI*v.w),zR=Math.PI*w0*w0/(v.M2*lm);return [[B('Focused waist w₀′','Eo sau hội tụ w₀′'),fmt(w0*1000)+' µm'],[B('Rayleigh range z_R','Khoảng Rayleigh z_R'),fmt(zR)+' mm'],[B('Depth of focus (2 z_R)','Độ sâu tiêu (2 z_R)'),fmt(2*zR)+' mm'],[B('Half-angle divergence θ','Nửa góc phân kỳ θ'),fmt(w0>0?v.M2*lm/(Math.PI*w0)*1000:0)+' mrad'],[B('Required lens diameter ≳ 3w','Đường kính thấu kính cần ≳ 3w'),fmt(6*v.w)+' mm']];}},
 {t:{en:'Beam expander design',vi:'Thiết kế mở rộng chùm'},in:[['M','magnification M|độ phóng đại M',5],['f1','|f₁| [mm]',20]],
  fn:v=>[[B('Galilean: f₁ , f₂','Galileo: f₁ , f₂'),`−${fmt(v.f1)} , +${fmt(v.f1*v.M)} mm`],[B('Galilean spacing f₁+f₂','Khoảng cách Galileo f₁+f₂'),fmt(v.f1*v.M-v.f1)+' mm'],[B('Keplerian: f₁ , f₂','Kepler: f₁ , f₂'),`+${fmt(v.f1)} , +${fmt(v.f1*v.M)} mm`],[B('Keplerian spacing f₁+f₂','Khoảng cách Kepler f₁+f₂'),fmt(v.f1*(1+v.M))+' mm'],[B('Divergence reduced by','Góc phân kỳ giảm'),'× '+fmt(1/v.M)]]},
 {t:{en:'Beam parameters',vi:'Thông số chùm Gauss'},in:[['lam','λ [nm]',532],['w0','w₀ [mm]',0.5],['M2','M²',1]],
  fn:v=>{const lm=v.lam*1e-6,zR=Math.PI*v.w0*v.w0/(v.M2*lm),th=v.M2*lm/(Math.PI*v.w0);return [[B('Rayleigh range z_R','Khoảng Rayleigh z_R'),fmt(zR)+' mm'],[B('Far-field half-angle θ','Nửa góc xa θ'),fmt(th*1000)+' mrad'],[B('Full divergence 2θ','Góc phân kỳ toàn phần 2θ'),fmt(2000*th)+' mrad'],[B('Beam parameter product','Tích thông số chùm'),fmt(v.w0*th*1000)+' mm·mrad'],[B('Diameter 2w₀','Đường kính 2w₀'),fmt(2*v.w0)+' mm']];}},
 {t:{en:'Peak irradiance & fluence',vi:'Cường độ đỉnh & mật độ năng lượng'},in:[['P','CW power [W]|công suất liên tục [W]',10],['w','beam radius w [mm]|bán kính chùm w [mm]',0.5],['E','pulse energy [mJ]|năng lượng xung [mJ]',1]],
  fn:v=>{const A=Math.PI*v.w*v.w/100;return [[B('Peak irradiance 2P/(πw²)','Cường độ đỉnh 2P/(πw²)'),fmt(2*v.P/A)+' W/cm²'],[B('Peak fluence 2E/(πw²)','Mật độ năng lượng đỉnh 2E/(πw²)'),fmt(2*v.E*1e-3/A)+' J/cm²']];}},
 {t:{en:'Lensmaker (thick lens)',vi:'Công thức thấu kính dày'},in:[['R1','R₁ [mm]',50],['R2','R₂ [mm]',-50],['n','n',1.5168],['t','t [mm]',6]],
  fn:v=>{const p=(v.n-1)*((v.R1?1/v.R1:0)-(v.R2?1/v.R2:0)+((v.R1&&v.R2)?(v.n-1)*v.t/(v.n*v.R1*v.R2):0));return [[B('Focal length f','Tiêu cự f'),fmt(1/p)+' mm'],[B('Power','Công suất'),fmt(1000*p)+' D']];}},
 {t:{en:'Stable resonator (2 mirrors)',vi:'Buồng cộng hưởng ổn định (2 gương)'},in:[['R1','R₁ [mm]',1000],['R2','R₂ [mm]',1000],['L','L [mm]',300],['lam','λ [nm]',1064]],
  fn:v=>{const g1=1-v.L/v.R1,g2=1-v.L/v.R2,gg=g1*g2,st=gg>0&&gg<1,lm=v.lam*1e-6;const o=[['g₁ , g₂',fmt(g1)+' , '+fmt(g2)],[B('Stability 0<g₁g₂<1','Ổn định 0<g₁g₂<1'),st?'✓ '+B('stable','ổn định'):'✗ '+B('unstable','không ổn định')]];
    if(st){const k=lm*v.L/Math.PI,w0=Math.sqrt(k*Math.sqrt(gg*(1-gg))/Math.abs(g1+g2-2*gg)),w1=Math.sqrt(k*Math.sqrt(g2/(g1*(1-gg)))),w2=Math.sqrt(k*Math.sqrt(g1/(g2*(1-gg)))),z1=v.L*g2*(1-g1)/(g1+g2-2*gg);o.push([B('Waist w₀ inside','Eo w₀ bên trong'),fmt(w0*1000)+' µm'],[B('Waist position from M1','Vị trí eo từ M1'),fmt(z1)+' mm'],[B('Spot on M1 / M2','Vết trên M1 / M2'),fmt(w1*1000)+' / '+fmt(w2*1000)+' µm']);}return o;}},
 {t:{en:'Mirror fold angle',vi:'Góc gương gập'},in:[['a','incoming direction [°]|hướng tới [°]',0],['b','outgoing direction [°]|hướng ra [°]',90]],
  fn:v=>{const dx=Math.cos(v.b*D2R)-Math.cos(v.a*D2R),dy=Math.sin(v.b*D2R)-Math.sin(v.a*D2R);let r=Math.atan2(dy,dx)*R2D-180;r=((r%360)+540)%360-180;return [[B('Set mirror angle to','Đặt góc gương'),fmt(r)+' °'],[B('Angle of incidence','Góc tới'),fmt(Math.abs(((v.b-v.a+540)%360)-180)/2)+' °']];}},
 {t:{en:'Refraction · Brewster · critical angle',vi:'Khúc xạ · Brewster · góc tới hạn'},in:[['n1','n₁',1],['n2','n₂',1.5],['th','incidence θ₁ [°]|góc tới θ₁ [°]',30]],
  fn:v=>{const s=v.n1/v.n2*Math.sin(v.th*D2R);return [[B('Refraction angle θ₂','Góc khúc xạ θ₂'),Math.abs(s)<=1?fmt(Math.asin(s)*R2D)+' °':B('total internal reflection','phản xạ toàn phần')],[B('Brewster angle','Góc Brewster'),fmt(Math.atan(v.n2/v.n1)*R2D)+' °'],[B('Critical angle','Góc tới hạn'),v.n1>v.n2?fmt(Math.asin(v.n2/v.n1)*R2D)+' °':'—']];}},
 {t:{en:'NA · f-number · half-angle',vi:'NA · f/# · nửa góc'},in:[['f','f [mm]',100],['D','aperture D [mm]|khẩu độ D [mm]',25]],
  fn:v=>{const th=Math.atan(v.D/2/v.f);return [['f/#',fmt(v.f/v.D)],['NA = sin θ',fmt(Math.sin(th))],[B('Half-angle','Nửa góc'),fmt(th*R2D)+' °']];}}
];
const CALCV={};
function renderCalc(box){
  box.append(h('div',{class:'hint'},B('Quick design calculators. Results update as you type.','Công cụ tính nhanh. Kết quả cập nhật khi bạn nhập.')));
  CALCS.forEach((c,ci)=>{const key='c'+ci;const vals=CALCV[key]||(CALCV[key]=Object.fromEntries(c.in.map(i=>[i[0],i[2]])));const out=h('div',{class:'cout'});
    const upd=()=>{out.innerHTML='';try{for(const [k,v] of c.fn(vals))out.append(h('div',{class:'irow'},h('span',null,k),h('b',null,v)));}catch(e){out.textContent='—';}};
    const d=h('details',{open:ci<2},h('summary',null,L(c.t)),...c.in.map(i=>{const inp=h('input',{type:'number',step:'any',value:vals[i[0]]});inp.addEventListener('input',()=>{const x=parseFloat(inp.value);if(isFinite(x)){vals[i[0]]=x;upd();}});return h('div',{class:'row'},h('label',null,(i[1].split('|')[LANG==='vi'?1:0])||i[1]),inp,h('span',{class:'vph'}));}),out);upd();box.append(d);});
}

/* ---------- user guide ---------- */
const GUIDE_TABS=[['quick',{en:'Quick start',vi:'Bắt đầu nhanh'}],['param',{en:'From parameters',vi:'Từ thông số'}],['image',{en:'From a diagram image',vi:'Từ ảnh sơ đồ'}],['laser',{en:'Laser recipes',vi:'Công thức laser'}],['parts',{en:'Components',vi:'Linh kiện'}],['ana',{en:'Analysis & optimise',vi:'Phân tích & tối ưu'}],['conv',{en:'Conventions & limits',vi:'Quy ước & giới hạn'}],['keys',{en:'Shortcuts',vi:'Phím tắt'}]];
const ex=(id,en,vi)=>`<button class="ex" data-ex="${id}">▶ ${B(en,vi)}</button>`;
function guideHTML(k){
  const vi=LANG==='vi';
  if(k==='quick')return vi?`
<h3>5 phút đầu tiên</h3>
<ol class="steps">
<li><b>Mở ví dụ.</b> Thanh trên cùng → menu <i>Ví dụ</i>. Hoặc bấm: ${ex('focus','Hội tụ laser','Hội tụ laser')} ${ex('expander','Mở rộng chùm 5×','Mở rộng chùm 5×')}</li>
<li><b>Thêm linh kiện.</b> Cột trái: bấm tên linh kiện (hoặc kéo thả vào vùng vẽ). Mọi thứ nằm trong mặt phẳng 2-D, đơn vị <b>mm</b>.</li>
<li><b>Di chuyển / xoay.</b> Kéo thân linh kiện để dời; kéo <span class="dot"></span> chấm xanh trên khung chọn để xoay (giữ <kbd>Shift</kbd> = bước 15°, <kbd>Alt</kbd> = bước 0,1°). Phím mũi tên dịch, <kbd>R</kbd> xoay 15°.</li>
<li><b>Nhập số chính xác.</b> Chọn linh kiện → tab <i>Thuộc tính</i> bên phải: x, y, góc và mọi thông số. Gõ số là tia dò lại ngay.</li>
<li><b>Đo kết quả.</b> Đặt một <i>Đầu thu</i> (viền xanh lá) vuông góc chùm. Mở tab <i>Phân tích</i>: công suất, bán kính chùm, vết, mặt sóng, hiệu suất ghép sợi, bán kính Gauss w(z).</li>
<li><b>Lưu.</b> Nút <i>Lưu / Mở</i> → sao chép JSON (dán lại để mở). Cảnh tự lưu trong trình duyệt.</li>
</ol>
<div class="note"><b>Hệ toạ độ:</b> trục <b>x</b> sang phải, <b>y</b> lên trên, góc dương ngược chiều kim đồng hồ. Với góc 0°, laser phát theo +x. Thấu kính, đầu thu, bản chia chùm… đều “đứng” vuông góc trục x khi góc = 0°.</div>
<h3>Màu sắc</h3><p>Tia tô theo bước sóng; độ đậm theo cường độ. Vùng mờ quanh tia chính là <b>đường bao chùm Gauss 1/e²</b> do bộ ABCD tính (khác với tia hình học!).</p>`:`
<h3>Your first 5 minutes</h3>
<ol class="steps">
<li><b>Open an example.</b> Top bar → <i>Examples</i> menu. Or click: ${ex('focus','Focus a laser','Focus a laser')} ${ex('expander','5× beam expander','5× beam expander')}</li>
<li><b>Add components.</b> Left column: click a component (or drag it onto the canvas). Everything lives in a 2-D plane, units are <b>mm</b>.</li>
<li><b>Move / rotate.</b> Drag the body to move; drag the <span class="dot"></span> blue dot on the selection box to rotate (<kbd>Shift</kbd> = 15° steps, <kbd>Alt</kbd> = 0.1° steps). Arrow keys nudge, <kbd>R</kbd> rotates 15°.</li>
<li><b>Type exact numbers.</b> Select a part → <i>Properties</i> tab on the right: x, y, angle and every parameter. The rays re-trace instantly.</li>
<li><b>Measure.</b> Put a <i>Detector</i> (green) across the beam. Open the <i>Analysis</i> tab: power, beam radius, spot, wavefront, fibre-coupling efficiency, Gaussian w(z).</li>
<li><b>Save.</b> <i>Save / Open</i> button → copy the JSON (paste it back to reopen). The scene is also autosaved in your browser.</li>
</ol>
<div class="note"><b>Coordinates:</b> <b>x</b> to the right, <b>y</b> up, positive angles counter-clockwise. At 0° the laser emits along +x. Lenses, detectors, splitters… stand perpendicular to x when the angle is 0°.</div>
<h3>Colours</h3><p>Rays are coloured by wavelength; opacity follows intensity. The soft shaded region around the chief ray is the <b>1/e² Gaussian envelope</b> from the ABCD engine (not the same thing as geometric rays!).</p>`;
  if(k==='param')return vi?`
<h3>Dịch “bảng thông số” thành mô hình</h3>
<table class="gt"><tr><th>Thông số trong bài báo / datasheet</th><th>Điền vào đâu</th></tr>
<tr><td>Bước sóng λ, công suất P, M²</td><td>Laser: <i>Bước sóng [nm]</i>, <i>Công suất</i>, <i>M²</i></td></tr>
<tr><td>Đường kính chùm 1/e² (2w) <i>tại eo</i></td><td>w₀ = (đường kính)/2. Nếu đo ở vị trí cách eo z: đặt z_s = z</td></tr>
<tr><td>Phân kỳ toàn phần 2θ (mrad)</td><td>w₀ = 2·M²·λ/(π·2θ) (xem tab Công cụ → “Thông số chùm”)</td></tr>
<tr><td>Tiêu cự f (thấu kính “lý tưởng”)</td><td>Thấu kính mỏng lý tưởng: <i>f</i>, <i>D</i></td></tr>
<tr><td>Đơn thuốc thật (R, d, vật liệu, SD)</td><td><b>Hệ thấu kính (bảng LDE)</b> — nhập từng mặt giống Zemax: Radius, Thickness, Glass, Semi-Diameter; mặt phẳng R = 0; phi cầu: conic k</td></tr>
<tr><td>Thấu kính đơn ghi R₁, R₂, t, n</td><td>Thấu kính thực: R₁, R₂, độ dày, kính (tên hoặc <code>n=1.62</code>)</td></tr>
<tr><td>Khoảng cách d giữa hai linh kiện</td><td>x của linh kiện sau = x trước + d (dọc trục, chiều dài đo tâm–tâm). Thấu kính thực: x là <u>giữa thấu kính</u>; bảng LDE: x là đỉnh mặt 1</td></tr>
<tr><td>Gương gập 90°, 45°…</td><td>Tab Công cụ → “Góc gương gập” cho góc cần đặt. Quy tắc nhanh: +x→+y: −45°; +x→−y: +45°</td></tr>
<tr><td>Tỉ lệ chia R/T</td><td>Bản chia chùm: <i>Hệ số phản xạ</i></td></tr>
<tr><td>Cách tử N vạch/mm, bậc m</td><td>Cách tử: <i>Số vạch/mm</i>, <i>bậc m</i>, phản xạ/truyền qua</td></tr>
<tr><td>Sợi đơn mode: MFD, NA</td><td>Đầu thu loại “Sợi”: MFD [µm], NA → xem hiệu suất ghép η</td></tr>
</table>
<h3>Ví dụ chạy tay</h3>
<div class="note">Đề bài: laser Nd:YAG 1064 nm, đường kính chùm 2 mm (w₀=1 mm), mở rộng 5× bằng Galileo f₁=−20, f₂=+100 mm; sau đó hội tụ bằng f=200 mm.<br>
<b>Bước 1</b> — Laser tại x=−60, w₀=1, λ=1064. <b>Bước 2</b> — Thấu kính f=−20 tại x=0. <b>Bước 3</b> — f=+100 tại x = f₁+f₂ = <b>80</b>. <b>Bước 4</b> — Thấu kính f=200 tại x=200. <b>Bước 5</b> — Đầu thu tại x = 400 (tiêu điểm). <b>Bước 6</b> — Tab Phân tích: w tại đầu thu phải ≈ λf/(πw) = 1064e-6·200/(π·5) ≈ 13,5 µm.<br>${ex('expander','Mở ví dụ mở rộng 5× (rồi thêm thấu kính f=200)','Mở ví dụ mở rộng 5× (rồi thêm thấu kính f=200)')}</div>`:`
<h3>Turning a “parameter table” into a model</h3>
<table class="gt"><tr><th>Parameter in the paper / datasheet</th><th>Where it goes</th></tr>
<tr><td>Wavelength λ, power P, M²</td><td>Laser: <i>Wavelength [nm]</i>, <i>Power</i>, <i>M²</i></td></tr>
<tr><td>1/e² beam diameter (2w) <i>at the waist</i></td><td>w₀ = diameter/2. If measured a distance z from the waist: set z_s = z</td></tr>
<tr><td>Full divergence 2θ (mrad)</td><td>w₀ = 2·M²·λ/(π·2θ) (Calc tab → “Beam parameters”)</td></tr>
<tr><td>Focal length f (“ideal” lens)</td><td>Ideal thin lens: <i>f</i>, <i>D</i></td></tr>
<tr><td>Real prescription (R, d, material, SD)</td><td><b>Lens system (LDE table)</b> — enter surface by surface like Zemax: Radius, Thickness, Glass, Semi-Diameter; flat R = 0; aspheres: conic k</td></tr>
<tr><td>Single lens R₁, R₂, t, n</td><td>Real lens: R₁, R₂, thickness, glass (name or <code>n=1.62</code>)</td></tr>
<tr><td>Distance d between two parts</td><td>x of next = x of previous + d (along the axis, centre-to-centre). Real lens: x is the <u>lens centre</u>; LDE table: x is vertex 1</td></tr>
<tr><td>Fold mirror 90°, 45°…</td><td>Calc tab → “Mirror fold angle”. Quick rule: +x→+y: −45°; +x→−y: +45°</td></tr>
<tr><td>R/T split ratio</td><td>Beam splitter: <i>Reflectance</i></td></tr>
<tr><td>Grating N lines/mm, order m</td><td>Grating: <i>Lines per mm</i>, <i>order m</i>, reflection/transmission</td></tr>
<tr><td>Single-mode fibre: MFD, NA</td><td>Detector type “Fibre”: MFD [µm], NA → read coupling η</td></tr>
</table>
<h3>Worked example</h3>
<div class="note">Spec: Nd:YAG 1064 nm, 2 mm beam diameter (w₀=1 mm), expand 5× with a Galilean pair f₁=−20, f₂=+100 mm, then focus with f=200 mm.<br>
<b>Step 1</b> — Laser at x=−60, w₀=1, λ=1064. <b>Step 2</b> — thin lens f=−20 at x=0. <b>Step 3</b> — f=+100 at x = f₁+f₂ = <b>80</b>. <b>Step 4</b> — thin lens f=200 at x=200. <b>Step 5</b> — Detector at x=400 (focus). <b>Step 6</b> — Analysis tab: w at the detector should be ≈ λf/(πw) = 1064e-6·200/(π·5) ≈ 13.5 µm.<br>${ex('expander','Open the 5× expander example (then add the f=200 lens)','Open the 5× expander example (then add the f=200 lens)')}</div>`;
  if(k==='image')return vi?`
<h3>Dựng hệ quang từ một ảnh sơ đồ</h3>
<ol class="steps">
<li><b>Tải ảnh.</b> Bấm vào vùng trống (bỏ chọn) → panel phải hiện mục <i>Ảnh nền</i> → <i>Tải ảnh…</i> (PNG/JPG, kéo thả từ ảnh chụp màn hình hoặc hình trong bài báo). Ảnh nằm dưới lưới.</li>
<li><b>Hiệu chỉnh tỉ lệ (quan trọng nhất).</b> Bấm nút <b>⟷</b> trên thanh công cụ → nhấp 2 điểm trên ảnh mà bạn biết khoảng cách thực (thanh tỉ lệ, đường kính một thấu kính, khoảng cách ghi chú “150 mm”, hoặc <i>khoảng lỗ M6 trên bàn quang học = 25 mm</i>) → nhập khoảng cách thực. Ảnh co giãn đúng mm.</li>
<li><b>Đặt trục quang.</b> Chỉnh <i>x/y góc ảnh</i> trong panel để trục quang của sơ đồ trùng y = 0 (không bắt buộc).</li>
<li><b>Giảm độ mờ</b> ảnh xuống 30–50% để vẫn thấy tia mô phỏng đè lên.</li>
<li><b>Thêm linh kiện trùng vị trí.</b> Kéo từng linh kiện từ cột trái thả lên đúng vị trí trong ảnh; xoay cho đúng hướng (gương 45°…). Dùng công cụ <b>thước</b> (<kbd>M</kbd>) để đọc khoảng cách/góc từ ảnh rồi gõ chính xác vào <i>Thuộc tính</i>.</li>
<li><b>Đọc các con số từ chú thích</b> (f, R, d, λ, w) và nhập — số từ chú thích luôn đáng tin hơn đo từ ảnh.</li>
<li><b>Kiểm chứng.</b> So đường tia với ảnh; so w, f, vị trí tiêu điểm trong tab <i>Phân tích</i> với số trong bài báo. Sai lệch lớn thường do sai dấu R hoặc nhầm chiều/khoảng cách.</li>
</ol>
<div class="note"><b>Mẹo:</b> ảnh không nằm trong file JSON — khi mở lại bản lưu hãy tải lại ảnh; tỉ lệ đã hiệu chỉnh nằm ở panel <i>Ảnh nền</i>. Với ảnh chụp thật, vị trí tin cậy hơn kích thước thấu kính; ưu tiên đọc tiêu cự từ nhãn linh kiện.</div>`:`
<h3>Rebuilding a system from a diagram image</h3>
<ol class="steps">
<li><b>Load the image.</b> Click empty canvas (deselect) → the right panel shows <i>Background image</i> → <i>Load image…</i> (PNG/JPG, e.g. a figure from a paper or a photo). It sits under the grid.</li>
<li><b>Calibrate the scale (most important).</b> Click the <b>⟷</b> tool in the toolbar → click two points on the image whose real distance you know (a scale bar, a lens diameter, a labelled “150 mm”, or <i>M6 hole pitch on an optical table = 25 mm</i>) → type the real distance. The image is rescaled to true mm.</li>
<li><b>Place the optical axis.</b> Adjust <i>image x/y</i> so the diagram’s axis sits on y = 0 (optional).</li>
<li><b>Lower the opacity</b> to 30–50 % so you still see the simulated rays on top.</li>
<li><b>Add components on top.</b> Drag each part from the left column onto its place in the picture; rotate to match (mirrors 45°…). Use the <b>ruler</b> (<kbd>M</kbd>) to read distances/angles from the image and type exact values in <i>Properties</i>.</li>
<li><b>Prefer printed numbers</b> (f, R, d, λ, w) from the caption — they beat anything measured off a picture.</li>
<li><b>Verify.</b> Compare ray paths with the picture; compare w, f and focus position in the <i>Analysis</i> tab with the paper. Large mismatches are usually a wrong sign of R or a wrong distance.</li>
</ol>
<div class="note"><b>Tip:</b> the image is not stored in the JSON — reload it when reopening a save; the calibrated scale is shown in the <i>Background image</i> panel. With photos, positions are more reliable than lens sizes; read focal lengths from labels.</div>`;
  if(k==='laser')return vi?`
<h3>Công thức chùm Gauss hay dùng</h3>
<table class="gt"><tr><td>Khoảng Rayleigh</td><td>z_R = π w₀² / (M² λ)</td></tr>
<tr><td>Nửa góc phân kỳ xa</td><td>θ = M² λ / (π w₀)</td></tr>
<tr><td>Bán kính tại z</td><td>w(z) = w₀ √(1 + (z/z_R)²)</td></tr>
<tr><td>Hội tụ bằng thấu kính f (chùm song song, bán kính w tại thấu kính)</td><td>w₀′ = M² λ f / (π w); độ sâu tiêu 2 z_R′</td></tr>
<tr><td>Mở rộng chùm</td><td>M = f₂/|f₁| ; Kepler: d = f₁+f₂ (ảnh ngược, có tiêu điểm trung gian); Galileo: f₁<0, d = f₁+f₂ (không ngược, gọn)</td></tr>
<tr><td>Ghép sợi đơn mode</td><td>Chọn f sao cho w₀′ ≈ MFD/2 ⇒ f ≈ π w (MFD/2) / (M² λ); chú ý lệch ngang δ, nghiêng θ: η ∝ exp[−2δ²/(w₁²+w₂²)]·exp[−(π w₁ w₂ θ/λ)²·2/(w₁²+w₂²)]</td></tr>
<tr><td>Lọc không gian</td><td>Pinhole đặt tại tiêu điểm, đường kính ≈ 3–5 × (2w₀′)</td></tr>
<tr><td>Cường độ đỉnh</td><td>I₀ = 2P/(π w²) — so sánh với ngưỡng hư hại của linh kiện</td></tr></table>
<h3>Công thức mẫu để mở</h3>
<p>${ex('focus','Hội tụ','Hội tụ')} ${ex('expander','Expander Galileo','Expander Galileo')} ${ex('kepler','Kepler + lọc không gian','Kepler + lọc không gian')} ${ex('fiber','Ghép sợi (tối ưu)','Ghép sợi (tối ưu)')} ${ex('thermal','Thấu kính nhiệt','Thấu kính nhiệt')} ${ex('michelson','Michelson','Michelson')}</p>
<div class="note"><b>Ví dụ ghép sợi + tối ưu:</b> mở “Ghép sợi”, tab <i>Tối ưu</i> đã có sẵn biến “x của sợi” và mục tiêu “η cực đại”; bấm <i>Tối ưu</i> → η tăng lên khi sợi nằm đúng eo.</div>`:`
<h3>Gaussian-beam formulas you will use</h3>
<table class="gt"><tr><td>Rayleigh range</td><td>z_R = π w₀² / (M² λ)</td></tr>
<tr><td>Far-field half-angle</td><td>θ = M² λ / (π w₀)</td></tr>
<tr><td>Radius at z</td><td>w(z) = w₀ √(1 + (z/z_R)²)</td></tr>
<tr><td>Focusing with lens f (collimated beam, radius w at the lens)</td><td>w₀′ = M² λ f / (π w); depth of focus 2 z_R′</td></tr>
<tr><td>Beam expander</td><td>M = f₂/|f₁| ; Kepler: d = f₁+f₂ (inverted, real intermediate focus); Galileo: f₁<0, d = f₁+f₂ (erect, compact)</td></tr>
<tr><td>Single-mode fibre coupling</td><td>Choose f so that w₀′ ≈ MFD/2 ⇒ f ≈ π w (MFD/2) / (M² λ); watch lateral offset δ and tilt θ: η ∝ exp[−2δ²/(w₁²+w₂²)]·exp[−(π w₁ w₂ θ/λ)²·2/(w₁²+w₂²)]</td></tr>
<tr><td>Spatial filter</td><td>Pinhole at the focus, diameter ≈ 3–5 × (2w₀′)</td></tr>
<tr><td>Peak intensity</td><td>I₀ = 2P/(π w²) — compare with the damage threshold of each part</td></tr></table>
<h3>Recipes to open</h3>
<p>${ex('focus','Focus','Focus')} ${ex('expander','Galilean expander','Galilean expander')} ${ex('kepler','Kepler + spatial filter','Kepler + spatial filter')} ${ex('fiber','Fibre coupling (optimise)','Fibre coupling (optimise)')} ${ex('thermal','Thermal lens','Thermal lens')} ${ex('michelson','Michelson','Michelson')}</p>
<div class="note"><b>Fibre coupling + optimise:</b> open “Fibre coupling”; the <i>Optimise</i> tab already has the variable “fibre x” and goal “maximise η”; press <i>Optimise</i> → η rises as the fibre lands on the waist.</div>`;
  if(k==='parts')return vi?`
<h3>Danh mục linh kiện</h3>
<table class="gt">
<tr><td><b>Laser (chùm Gauss)</b></td><td>λ (danh sách được), P, w₀, z_s, M², số tia, độ rộng quạt tia. Có bộ ABCD (đường bao Gauss, w(z), ghép sợi).</td></tr>
<tr><td><b>Nguồn điểm / Chùm song song</b></td><td>Cho nghiên cứu tạo ảnh, quang sai, tán sắc. Chỉ có tia hình học.</td></tr>
<tr><td><b>Thấu kính lý tưởng</b></td><td>f (âm = phân kỳ), D. Không quang sai.</td></tr>
<tr><td><b>Thấu kính thực / Doublet / Hệ LDE</b></td><td>Mặt cầu hoặc conic, kính Sellmeier (N-BK7, silica, SF11, CaF₂, ZnSe, Si…), hiển thị EFL/BFD/f#.</td></tr>
<tr><td><b>Thấu kính nhiệt</b></td><td>f = πκw²/(P_h·dn/dT).</td></tr>
<tr><td><b>Gương</b></td><td>Phẳng, cầu, conic/parabol; R>0 = lõm; hệ số phản xạ; ABCD có cả loạn thị của gương nghiêng.</td></tr>
<tr><td><b>Bản chia chùm</b></td><td>Phản xạ R / truyền 1−R; cả hai nhánh được dò tiếp.</td></tr>
<tr><td><b>Cách tử</b></td><td>Bậc m, vạch/mm, hiệu suất; phần còn lại đi theo bậc 0. ABCD tính phóng đại dị hướng.</td></tr>
<tr><td><b>Lăng kính / Bản song song</b></td><td>Khúc xạ Snell thật + phản xạ toàn phần, Fresnel tùy chọn.</td></tr>
<tr><td><b>Khẩu độ / Chặn chùm</b></td><td>Chặn tia (không mô phỏng nhiễu xạ).</td></tr>
<tr><td><b>Đầu thu</b></td><td>Màn / sợi quang; “Trong suốt” để lấy mẫu giữa hệ; chọn chiều tia đếm.</td></tr>
<tr><td><b>Nhãn</b></td><td>Chú thích văn bản.</td></tr></table>
<p class="mut">Nút <b>V</b> cạnh mỗi thông số = đưa vào danh sách biến tối ưu.</p>`:`
<h3>Component catalogue</h3>
<table class="gt">
<tr><td><b>Laser (Gaussian)</b></td><td>λ (list allowed), P, w₀, z_s, M², ray count, ray span. Drives the ABCD engine (Gaussian envelope, w(z), fibre coupling).</td></tr>
<tr><td><b>Point source / Collimated beam</b></td><td>For imaging, aberration, dispersion studies. Geometric rays only.</td></tr>
<tr><td><b>Ideal thin lens</b></td><td>f (negative = diverging), D. Aberration-free.</td></tr>
<tr><td><b>Real lens / Doublet / LDE system</b></td><td>Spherical or conic surfaces, Sellmeier glasses (N-BK7, silica, SF11, CaF₂, ZnSe, Si…), EFL/BFD/f# readout.</td></tr>
<tr><td><b>Thermal lens</b></td><td>f = πκw²/(P_h·dn/dT).</td></tr>
<tr><td><b>Mirror</b></td><td>Flat, spherical, conic/parabolic; R>0 = concave; reflectivity; ABCD includes astigmatism of tilted curved mirrors.</td></tr>
<tr><td><b>Beam splitter</b></td><td>Reflects R / transmits 1−R; both branches are traced further.</td></tr>
<tr><td><b>Grating</b></td><td>Order m, lines/mm, efficiency; the rest goes to order 0. ABCD includes anamorphic magnification.</td></tr>
<tr><td><b>Prism / plate</b></td><td>True Snell refraction + total internal reflection, optional Fresnel loss.</td></tr>
<tr><td><b>Aperture / Beam block</b></td><td>Blocks rays (no diffraction is simulated).</td></tr>
<tr><td><b>Detector</b></td><td>Screen / fibre; “Transparent” samples mid-system; choose which direction counts.</td></tr>
<tr><td><b>Label</b></td><td>Text annotation.</td></tr></table>
<p class="mut">The <b>V</b> button next to each parameter adds it to the optimisation variables.</p>`;
  if(k==='ana')return vi?`
<h3>Đọc tab Phân tích</h3>
<ul>
<li><b>Bán kính chùm w (tia)</b>: từ tia hình học — bao gồm quang sai nhưng <u>không</u> có nhiễu xạ. <b>w ABCD</b>: chùm Gauss lý tưởng (giới hạn nhiễu xạ, không quang sai). Chùm thật ≈ √(w²<sub>tia</sub> + w²<sub>ABCD</sub>) — giá trị này dùng cho cường độ đỉnh ước tính.</li>
<li><b>Quạt tia</b>: sai lệch ngang theo toạ độ pupil. Đường thẳng dốc = lệch tiêu (defocus); đường cong chữ S = cầu sai; hình parabol = coma/…</li>
<li><b>OPD</b>: sai số mặt sóng so với cầu tham chiếu tại ảnh. RMS < 0,07 λ ≈ giới hạn nhiễu xạ (tiêu chuẩn Maréchal).</li>
<li><b>Đồ thị Gauss</b>: w theo quãng đường; đường nét đứt = mặt phẳng xuyên tâm (khác khi gương cong nghiêng → loạn thị). Các vạch dọc là vị trí thấu kính/gương.</li>
<li><b>Chế độ thống kê</b> (Cảnh → Chế độ): “2-D đối xứng trục” cho chùm tròn; “1-D” cho chùm dạng khe/thấu kính trụ.</li></ul>
<h3>Tối ưu · quét · dung sai</h3>
<ol class="steps"><li>Tab <i>Tối ưu</i> → chọn đầu thu, hàm đánh giá và mục tiêu (cực tiểu bán kính RMS, cực đại η…).</li>
<li>Bấm <b>V</b> cạnh các thông số cần thay đổi (vị trí, bán kính, khoảng cách…) hoặc dùng “+ thêm biến”; đặt min/max.</li>
<li><b>▶ Tối ưu</b> (simplex Nelder–Mead trên dò tia thật). Có thể hoàn tác (Ctrl+Z).</li>
<li><b>Quét thông số</b>: ví dụ <i>through-focus</i> — quét x của đầu thu để tìm mặt phẳng ảnh tốt nhất.</li>
<li><b>Dung sai Monte-Carlo</b>: nhiễu các biến theo σ để xem độ nhạy (ví dụ lệch đặt thấu kính ±0,1 mm làm η giảm bao nhiêu).</li></ol>
<p>${ex('cooke','Cooke triplet','Cooke triplet')} ${ex('doublet','Doublet vs đơn','Doublet vs đơn')} ${ex('spherical','Cầu vs parabol','Cầu vs parabol')}</p>`:`
<h3>Reading the Analysis tab</h3>
<ul>
<li><b>Beam radius w (rays)</b>: from geometric rays — includes aberrations but <u>no</u> diffraction. <b>w ABCD</b>: ideal Gaussian beam (diffraction-limited, aberration-free). The real beam ≈ √(w²<sub>rays</sub> + w²<sub>ABCD</sub>) — this feeds the peak-irradiance estimate.</li>
<li><b>Ray fan</b>: transverse aberration vs pupil coordinate. A straight tilted line = defocus; S-shaped cubic = spherical aberration; parabola = coma…</li>
<li><b>OPD</b>: wavefront error against a reference sphere at the image. RMS < 0.07 λ ≈ diffraction-limited (Maréchal criterion).</li>
<li><b>Gaussian plot</b>: w along the path; dashed = sagittal plane (differs for tilted curved mirrors → astigmatism). Vertical lines mark lenses/mirrors.</li>
<li><b>Statistics mode</b> (Scene → Mode): “2-D axisymmetric” for round beams; “1-D” for slit/cylindrical-lens beams.</li></ul>
<h3>Optimise · sweep · tolerance</h3>
<ol class="steps"><li><i>Optimise</i> tab → choose detector, metric and goal (minimise RMS radius, maximise η…).</li>
<li>Press <b>V</b> next to the parameters that may change (position, radius, spacing…) or use “+ add variable”; set min/max.</li>
<li><b>▶ Optimise</b> (Nelder–Mead simplex on the real ray trace). Undo with Ctrl+Z.</li>
<li><b>Sweep</b>: e.g. <i>through-focus</i> — scan the detector x to find the best image plane.</li>
<li><b>Monte-Carlo tolerancing</b>: perturb variables with σ to see sensitivity (e.g. a ±0.1 mm lens placement error → how much does η drop?).</li></ol>
<p>${ex('cooke','Cooke triplet','Cooke triplet')} ${ex('doublet','Doublet vs singlet','Doublet vs singlet')} ${ex('spherical','Sphere vs parabola','Sphere vs parabola')}</p>`;
  if(k==='conv')return vi?`
<h3>Quy ước</h3>
<ul><li>Đơn vị: mm, nm, mW, độ. Góc dương ngược chiều kim đồng hồ.</li>
<li>Bán kính R > 0 khi tâm cong nằm về phía +x (phía chùm đi ra) — giống Zemax. Gương: R>0 là <b>lõm</b>.</li>
<li>Tại góc 0°: mặt phản xạ của gương nhìn về −x; đỉnh lăng kính hướng −x; đầu thu mặc định đếm tia cả hai chiều.</li>
<li>Kính: tên danh mục (N-BK7…), <code>Air</code>, hoặc chiết suất cố định <code>n=1.62</code>.</li></ul>
<h3>Giới hạn (hãy biết để không hiểu nhầm)</h3>
<ul><li>Mô phỏng <b>2-D mặt phẳng tới (meridional)</b>; chùm tròn được suy ra bằng giả thiết đối xứng trục. Không có tia lệch (skew ray) 3-D.</li>
<li>Tia = quang hình học: <b>không có nhiễu xạ, giao thoa, phân cực, lớp phủ</b> (chỉ Fresnel trung bình tùy chọn). Giao thoa kế chỉ cho OPL.</li>
<li>ABCD (chùm Gauss) là gần trục, bỏ qua cắt xén bởi khẩu độ, quang sai, loạn thị tại mặt khúc xạ nghiêng (chỉ gương cong nghiêng và cách tử có loạn thị/dị hướng).</li>
<li>Thấu kính nhiệt là mô hình giải tích đơn giản (không giải phương trình nhiệt như COMSOL).</li></ul>
<h3>Tương ứng với phần mềm chuyên dụng</h3>
<table class="gt"><tr><th>Zemax / LightTools / COMSOL</th><th>OptiLab</th></tr>
<tr><td>Lens Data Editor</td><td>Linh kiện “Hệ thấu kính (bảng LDE)”</td></tr><tr><td>Ray Fan · Spot · Wavefront</td><td>Quạt tia · Vết chùm · OPD (tab Phân tích)</td></tr>
<tr><td>Gaussian Beam / POP (gần trục)</td><td>Bộ ABCD + đường bao + w(z)</td></tr>
<tr><td>Optimization · Tolerancing</td><td>Tab Tối ưu: simplex · quét · Monte-Carlo</td></tr>
<tr><td>Non-sequential (LightTools)</td><td>Toàn bộ cảnh là không tuần tự: tia tự tìm giao điểm gần nhất, chia chùm, TIR</td></tr>
<tr><td>COMSOL Ray Optics · Heat Transfer</td><td>Bản đồ mật độ năng lượng tia · thấu kính nhiệt giải tích</td></tr></table>`:`
<h3>Conventions</h3>
<ul><li>Units: mm, nm, mW, degrees. Positive angles are counter-clockwise.</li>
<li>Radius R > 0 when the centre of curvature lies toward +x (the exit side) — same as Zemax. Mirrors: R>0 means <b>concave</b>.</li>
<li>At 0°: a mirror’s reflecting face looks toward −x; a prism’s apex points toward −x; detectors count rays both ways by default.</li>
<li>Glass: catalogue name (N-BK7…), <code>Air</code>, or a fixed index <code>n=1.62</code>.</li></ul>
<h3>Limitations (know them to avoid misreading)</h3>
<ul><li><b>2-D meridional-plane</b> simulation; round beams follow from an axisymmetric assumption. No 3-D skew rays.</li>
<li>Rays are geometric optics: <b>no diffraction, interference, polarisation, coatings</b> (only optional average Fresnel loss). An interferometer layout yields OPL only.</li>
<li>The ABCD Gaussian engine is paraxial; it ignores aperture clipping, aberrations and astigmatism at tilted refracting surfaces (only tilted curved mirrors and gratings are anamorphic).</li>
<li>The thermal lens is a simple analytic model (it does not solve the heat equation like COMSOL).</li></ul>
<h3>Mapping to professional tools</h3>
<table class="gt"><tr><th>Zemax / LightTools / COMSOL</th><th>OptiLab</th></tr>
<tr><td>Lens Data Editor</td><td>“Lens system (LDE table)” component</td></tr><tr><td>Ray Fan · Spot · Wavefront</td><td>Ray fan · beam spot · OPD (Analysis tab)</td></tr>
<tr><td>Gaussian Beam / paraxial POP</td><td>ABCD engine + envelope + w(z)</td></tr>
<tr><td>Optimisation · Tolerancing</td><td>Optimise tab: simplex · sweep · Monte-Carlo</td></tr>
<tr><td>Non-sequential (LightTools)</td><td>The whole scene is non-sequential: rays find the nearest hit, split, TIR</td></tr>
<tr><td>COMSOL Ray Optics · Heat Transfer</td><td>Ray-energy density map · analytic thermal lens</td></tr></table>`;
  if(k==='keys')return `<table class="gt"><tr><td><kbd>V</kbd> / <kbd>P</kbd> / <kbd>M</kbd></td><td>${B('Select / Pan / Ruler tool','Công cụ Chọn / Kéo nền / Thước')}</td></tr>
<tr><td><kbd>R</kbd> / <kbd>Shift+R</kbd></td><td>${B('Rotate selected ±15°','Xoay phần tử ±15°')}</td></tr>
<tr><td>←↑→↓ (<kbd>Shift</kbd> 1 mm, <kbd>Alt</kbd> 0.1 mm)</td><td>${B('Nudge selected','Dịch phần tử')}</td></tr>
<tr><td><kbd>Del</kbd> · <kbd>Ctrl+D</kbd></td><td>${B('Delete · duplicate','Xóa · nhân đôi')}</td></tr>
<tr><td><kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Y</kbd></td><td>${B('Undo / redo','Hoàn tác / làm lại')}</td></tr>
<tr><td><kbd>F</kbd></td><td>${B('Fit view to scene','Vừa khung nhìn')}</td></tr>
<tr><td><kbd>G</kbd></td><td>${B('Toggle snap to grid','Bật/tắt bắt lưới')}</td></tr>
<tr><td>${B('Wheel · drag on empty · Space+drag · right/middle drag','Lăn chuột · kéo nền · Space+kéo · chuột phải/giữa')}</td><td>${B('Zoom · pan','Phóng to · kéo')}</td></tr>
<tr><td><kbd>H</kbd> / <kbd>?</kbd></td><td>${B('Show / hide this guide','Hiện / ẩn hướng dẫn này')}</td></tr></table>`;
  return '';
}
let GTAB=store.get('ol_gtab','quick');
function renderGuide(){
  const g=$('#guide');g.innerHTML='';
  g.append(h('div',{class:'gh'},h('b',null,B('📖 User guide — build a laser optical system from numbers or from a diagram','📖 Hướng dẫn sử dụng — dựng hệ quang laser từ thông số hoặc ảnh sơ đồ')),h('button',{class:'x',onclick:toggleGuide},'✕')),
    h('div',{class:'gt-tabs'},GUIDE_TABS.map(([k,n])=>h('button',{class:GTAB===k?'on':'',onclick:()=>{GTAB=k;store.set('ol_gtab',k);renderGuide();}},L(n)))),
    h('div',{class:'gbody',html:guideHTML(GTAB)}));
  $$('.ex',g).forEach(b=>b.addEventListener('click',()=>loadExample(b.dataset.ex)));
}
function toggleGuide(force){const g=$('#guide'),on=force===undefined?!g.classList.contains('open'):force;g.classList.toggle('open',on);$('#btnGuide').classList.toggle('on',on);if(on)renderGuide();store.set('ol_seen','1');}

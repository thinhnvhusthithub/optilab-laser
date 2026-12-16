'use strict';
/* =====================================================================
   OptiLab Laser — core: utils, i18n, glass catalog, element definitions
   Units: mm, nm (wavelength), mW, degrees (CCW, y up). 2-D meridional plane.
   ===================================================================== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const D2R=Math.PI/180, R2D=180/Math.PI;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const isNum=v=>typeof v==='number'&&isFinite(v);
function h(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v===false||v==null)continue;if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);}for(const c of kids.flat())if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(c));return e;}
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let LANG=store.get('ol_lang',null)||((navigator.language||'vi').toLowerCase().startsWith('en')?'en':'vi');
const B=(en,vi)=>LANG==='vi'?vi:en;
const L=o=>typeof o==='string'?o:(o?(o[LANG]||o.en):'');
const fmt=(v,d=4)=>{if(v===undefined||v===null||Number.isNaN(v))return '–';if(!isFinite(v))return v>0?'∞':'−∞';if(v===0)return '0';const a=Math.abs(v);if(a>=1e5||a<1e-3)return v.toExponential(Math.max(1,d-2));return (+v.toPrecision(d)).toString();};

/* ---------- glass catalog (Sellmeier, λ in µm) ---------- */
const GL={
 'N-BK7':[1.03961212,0.231792344,1.01046945,0.00600069867,0.0200179144,103.560653],
 'Fused Silica':[0.6961663,0.4079426,0.8974794,0.00467914826,0.0135120631,97.9340025],
 'SF11':[1.73759695,0.313747346,1.89878101,0.013188707,0.0623068142,155.23629],
 'N-SF6':[1.77931763,0.338149866,2.08734474,0.0133714182,0.0617533621,174.01759],
 'F2':[1.34533359,0.209073176,0.937357162,0.00997743871,0.0470450767,111.886764],
 'N-BAF10':[1.5851495,0.143559385,1.08521269,0.00926681282,0.0424489805,105.613573],
 'CaF2':[0.5675888,0.4710914,3.8484723,0.00252643,0.01007833,1200.556],
 'Sapphire':[1.4313493,0.65054713,5.3414021,0.00527993,0.01423826,325.0178],
 'ZnSe':[4.45813734,0.467216334,2.8956629,0.0403448,0.1531,2221.8],
 'Si':[10.6684293,0.0030434748,1.54133408,0.0909,1.2877,1218816]
};
const GLASS_NAMES=['Air','N-BK7','Fused Silica','SF11','N-SF6','F2','N-BAF10','CaF2','Sapphire','ZnSe','Si','Water','PMMA'];
const _nc=new Map();
function nOf(g,lam){
  if(!g||g==='Air')return 1;
  const key=g+'|'+lam; let v=_nc.get(key); if(v!==undefined)return v;
  const x=lam/1000,x2=x*x; let n;
  const m=String(g).trim().match(/^(?:n\s*=\s*)?([0-9]*\.?[0-9]+)$/i);
  if(m)n=parseFloat(m[1]);
  else if(g==='Water')n=1.3199+0.00662/x2;
  else if(g==='PMMA')n=1.4893+0.00478/x2;
  else{const c=GL[g];n=c?Math.sqrt(1+c[0]*x2/(x2-c[3])+c[1]*x2/(x2-c[4])+c[2]*x2/(x2-c[5])):1.5;}
  if(!isFinite(n)||n<1)n=1.5; _nc.set(key,n); return n;
}
function glassTint(g){const n=nOf(g,550);const a=clamp(0.07+(n-1)*0.13,0.08,0.4);return `rgba(110,185,255,${a.toFixed(2)})`;}
function parseLams(s){const a=String(s).split(/[,;\s]+/).map(Number).filter(v=>v>100&&v<20000);return a.length?a:[532];}
function lamRGB(l){let r=0,g=0,b=0;
  if(l<380){r=.55;g=.2;b=1}else if(l<440){r=-(l-440)/60;g=0;b=1}else if(l<490){r=0;g=(l-440)/50;b=1}
  else if(l<510){r=0;g=1;b=-(l-510)/20}else if(l<580){r=(l-510)/70;g=1;b=0}else if(l<645){r=1;g=-(l-645)/65;b=0}
  else if(l<=780){r=1;g=0;b=0}else{r=1;g=.15;b=.35}
  let f=1; if(l>=380&&l<420)f=.35+.65*(l-380)/40; else if(l>700&&l<=780)f=.35+.65*(780-l)/80; else if(l>780)f=.9;
  return [Math.round(255*clamp(r*f,0,1)),Math.round(255*clamp(g*f,0,1)),Math.round(255*clamp(b*f,0,1))];}

/* ---------- geometry helpers (local frame) ---------- */
function sagAt(R,k,y){if(!R)return 0;const k1=1+k;if(Math.abs(k1)<1e-9)return y*y/(2*R);const d=R*R-k1*y*y;return (R-Math.sign(R)*Math.sqrt(Math.max(0,d)))/k1;}
function arcPts(vx,R,k,sd,n=28){const o=[];for(let i=0;i<=n;i++){const y=sd-2*sd*i/n;o.push([vx+sagAt(R,k,y),y]);}return o;}
function polyArea(p){let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return a/2;}
/* sequential refractive group: rows [{R,k,t,glass(after),sd}] ; first vertex at x0 */
function seqLens(rows,x0){
  const surfs=[],shapes=[];let vx=x0,prev='Air';const vxs=[];
  rows=rows.map((s,i)=>({R:+s.R||0,k:+s.k||0,t:+s.t||0,sd:Math.max(0.05,+s.sd||1),glass:i===rows.length-1?'Air':(s.glass||'Air')}));
  rows.forEach(s=>{vxs.push(vx);surfs.push({t:'quad',vx,R:s.R,k:s.k,sd:s.sd,kind:'refract',gneg:prev,gpos:s.glass});prev=s.glass;vx+=s.t;});
  for(let i=0;i<rows.length-1;i++){
    if(rows[i].glass==='Air')continue;
    const a=rows[i],b=rows[i+1];
    const e1=vxs[i]+sagAt(a.R,a.k,a.sd),e2=vxs[i+1]+sagAt(b.R,b.k,b.sd);
    surfs.push({t:'seg',x1:e1,y1:a.sd,x2:e2,y2:b.sd,kind:'absorb',edge:1});
    surfs.push({t:'seg',x1:e1,y1:-a.sd,x2:e2,y2:-b.sd,kind:'absorb',edge:1});
    shapes.push({st:'glass',closed:true,fill:glassTint(a.glass),pts:arcPts(vxs[i],a.R,a.k,a.sd).concat(arcPts(vxs[i+1],b.R,b.k,b.sd).reverse())});
  }
  return {surfs,shapes};
}
/* paraxial EFL / BFD */
function paraxial(rows,lam){
  let y=1,u=0,n=1,ylast=1;
  for(let i=0;i<rows.length;i++){const s=rows[i];const n2=i===rows.length-1?1:nOf(s.glass,lam);const R=+s.R||0;const phi=R?(n2-n)/R:0;ylast=y;u=(n*u-y*phi)/n2;n=n2;y=y+(+s.t||0)*u;}
  if(Math.abs(u)<1e-12)return {efl:Infinity,bfd:Infinity};
  return {efl:-1/u,bfd:-ylast/u};
}

/* ---------- element definitions ---------- */
const DEFS={};
const P=(key,en,vi,def,o={})=>({key,label:{en,vi},type:'num',def,...o});
const PS=(key,en,vi,def,opts,o={})=>({key,label:{en,vi},type:'select',def,opts,...o});
const PG=(key,en,vi,def,o={})=>({key,label:{en,vi},type:'glass',def,...o});
const PT=(key,en,vi,def,o={})=>({key,label:{en,vi},type:'text',def,...o});
const PB=(key,en,vi,def,o={})=>({key,label:{en,vi},type:'bool',def,...o});
function def(type,o){DEFS[type]=Object.assign({type},o);}
const GROUPS=[['src',{en:'Sources',vi:'Nguồn sáng'}],['lens',{en:'Lenses',vi:'Thấu kính'}],['mir',{en:'Mirrors & splitters',vi:'Gương & chia chùm'}],['glass',{en:'Prisms, plates, gratings',vi:'Lăng kính, bản, cách tử'}],['stop',{en:'Stops & absorbers',vi:'Khẩu độ & hấp thụ'}],['det',{en:'Detectors',vi:'Đầu thu'}],['misc',{en:'Other',vi:'Khác'}]];

/* sources */
function rot(el,lx,ly){const a=el.rot*D2R,c=Math.cos(a),s=Math.sin(a);return [el.x+c*lx-s*ly,el.y+s*lx+c*ly];}
function mkRay(el,ly,slope,lam,I,w2,pu,g){const a=el.rot*D2R,c=Math.cos(a),s=Math.sin(a);const n=Math.hypot(1,slope);const ldx=1/n,ldy=slope/n;
  return {x:el.x-s*ly,y:el.y+c*ly,dx:c*ldx-s*ldy,dy:s*ldx+c*ldy,lam,I,I0:I,w2,pu,opl:0,n:1,s:0,src:el.id,g:g||null};}
def('laser',{group:'src',name:{en:'Laser (Gaussian beam)',vi:'Laser (chùm Gauss)'},color:'#ff5e5e',
 params:[PT('lam','Wavelength(s) [nm, list]','Bước sóng [nm, danh sách]','532'),P('P','Power / wavelength [mW]','Công suất / bước sóng [mW]',10,{min:0}),
  P('w0','Waist radius w₀ (1/e²) [mm]','Bán kính eo w₀ (1/e²) [mm]',1,{min:0.001}),P('zs','Distance from waist z_s [mm]','Khoảng cách tới eo z_s [mm]',0),
  P('M2','M² factor','Hệ số M²',1,{min:1}),P('n','Rays per wavelength','Số tia / bước sóng',21,{int:1,min:1,max:301}),P('span','Ray span (× beam radius)','Độ rộng tia (× bán kính chùm)',1.5,{min:0.1,max:4})],
 geom:()=>({surfs:[],shapes:[{st:'src',closed:true,pts:[[-26,-8],[-2,-8],[-2,8],[-26,8]]},{st:'line',pts:[[-2,0],[3,0]]}]}),
 emit(el){const p=el.p,out=[];const lams=parseLams(p.lam),N=Math.max(1,p.n|0);
  for(const lam of lams){const lm=lam*1e-6,zR=Math.PI*p.w0*p.w0/(Math.max(1,p.M2)*lm);const wS=p.w0*Math.sqrt(1+(p.zs/zR)**2);const Rc=p.zs?p.zs*(1+(zR/p.zs)**2):Infinity;
   const us=[],wt=[];let sw=0,sw2=0;for(let j=0;j<N;j++){const u=N===1?0:-p.span+2*p.span*j/(N-1);us.push(u);const w=Math.exp(-2*u*u);wt.push(w);sw+=w;sw2+=w*Math.abs(u);}
   let mx=0;const rr=[];for(let j=0;j<N;j++){const ly=us[j]*wS;const slope=Rc===Infinity?0:ly/Rc;const I=p.P*wt[j]/sw;const w2=sw2>0?p.P*wt[j]*Math.abs(us[j])/sw2:p.P;mx=Math.max(mx,I);const rq=mkRay(el,ly,slope,lam,I,w2,us[j]/p.span);if(Rc!==Infinity)rq.opl=ly*ly/(2*Rc);rr.push(rq);}
   rr.forEach(r=>r.Iref=mx);out.push(...rr);}
  return out;},
 chief(el){const p=el.p,out=[];for(const lam of parseLams(p.lam)){const lm=lam*1e-6,zR=Math.PI*p.w0*p.w0/(Math.max(1,p.M2)*lm);const r=mkRay(el,0,0,lam,p.P,p.P,0,{qt:[p.zs,zR],qs:[p.zs,zR],lam:lm,M2:Math.max(1,p.M2)});r.Iref=p.P;out.push(r);}return out;}});
def('pointsrc',{group:'src',name:{en:'Point source',vi:'Nguồn điểm'},color:'#ffd84d',
 params:[PT('lam','Wavelength(s) [nm]','Bước sóng [nm]','589'),P('P','Power [mW]','Công suất [mW]',10,{min:0}),P('half','Half-angle [°]','Nửa góc mở [°]',10,{min:0.01,max:89}),P('n','Number of rays','Số tia',21,{int:1,min:1,max:401})],
 geom:()=>({surfs:[],shapes:[{st:'src',closed:true,pts:Array.from({length:16},(_,i)=>[3*Math.cos(i/16*6.2832),3*Math.sin(i/16*6.2832)])}]}),
 emit(el){const p=el.p,out=[],N=Math.max(1,p.n|0);for(const lam of parseLams(p.lam)){let sw=0;const th=[];for(let j=0;j<N;j++){const t=N===1?0:-p.half+2*p.half*j/(N-1);th.push(t);sw+=Math.abs(Math.sin(t*D2R));}
  const rr=th.map(t=>{const r=mkRay(el,0,Math.tan(t*D2R),lam,p.P/N,sw>0?p.P*Math.abs(Math.sin(t*D2R))/sw:p.P,t/p.half);return r;});rr.forEach(r=>r.Iref=p.P/N);out.push(...rr);}return out;}});
def('collim',{group:'src',name:{en:'Collimated beam (uniform)',vi:'Chùm song song (đều)'},color:'#7dffb0',
 params:[PT('lam','Wavelength(s) [nm, list]','Bước sóng [nm, danh sách]','550'),P('P','Power [mW]','Công suất [mW]',10,{min:0}),P('W','Beam width [mm]','Độ rộng chùm [mm]',10,{min:0.01}),P('n','Number of rays','Số tia',11,{int:1,min:1,max:401}),P('tilt','Tilt [°]','Độ nghiêng [°]',0,{min:-60,max:60})],
 geom:p=>({surfs:[],shapes:[{st:'src',closed:true,pts:[[-12,-p.W/2],[0,-p.W/2],[0,p.W/2],[-12,p.W/2]]}]}),
 emit(el){const p=el.p,out=[],N=Math.max(1,p.n|0);for(const lam of parseLams(p.lam)){let sw=0;const ys=[];for(let j=0;j<N;j++){const y=N===1?0:-p.W/2+p.W*j/(N-1);ys.push(y);sw+=Math.abs(y);}
  const rr=ys.map(y=>mkRay(el,y,Math.tan(p.tilt*D2R),lam,p.P/N,sw>0?p.P*Math.abs(y)/sw:p.P,y/(p.W/2)));rr.forEach(r=>r.Iref=p.P/N);out.push(...rr);}return out;}});

/* lenses */
const thinShape=(D,f)=>{const a=f>=0?1:-1,t=D/2,o=[];o.push({st:'thin',pts:[[0,-t],[0,t]]});
  o.push({st:'thin',pts:[[-3,t-6*a],[0,t],[3,t-6*a]]});o.push({st:'thin',pts:[[-3,-t+6*a],[0,-t],[3,-t+6*a]]});return o;};
def('thin',{group:'lens',name:{en:'Ideal thin lens',vi:'Thấu kính mỏng lý tưởng'},color:'#5ef2c8',
 params:[P('f','Focal length f [mm] (<0 diverging)','Tiêu cự f [mm] (<0 phân kỳ)',100),P('D','Diameter [mm]','Đường kính [mm]',25,{min:0.1})],
 geom:p=>({surfs:[{t:'seg',x1:0,y1:-p.D/2,x2:0,y2:p.D/2,kind:'thin',f:p.f}],shapes:thinShape(p.D,p.f)})});
def('thermal',{group:'lens',name:{en:'Thermal lens (laser rod)',vi:'Thấu kính nhiệt (thanh laser)'},color:'#ff9d5c',
 params:[P('kappa','Thermal conductivity κ [W/m/K]','Độ dẫn nhiệt κ [W/m/K]',13,{min:0.01}),P('dndT','dn/dT [10⁻⁶ /K]','dn/dT [10⁻⁶ /K]',7.3),P('Pa','Heat load P_h [W]','Công suất nhiệt P_h [W]',50,{min:0}),P('wp','Pump radius [mm]','Bán kính bơm [mm]',1.5,{min:0.01}),P('D','Diameter [mm]','Đường kính [mm]',6,{min:0.1}),P('Lr','Rod length [mm]','Chiều dài thanh [mm]',30,{min:1})],
 f(p){const x=Math.PI*p.kappa*(p.wp*1e-3)**2,y=p.Pa*p.dndT*1e-6;return y===0?0:x/y*1000;},
 geom(p){const f=DEFS.thermal.f(p);return {surfs:[{t:'seg',x1:0,y1:-p.D/2,x2:0,y2:p.D/2,kind:'thin',f}],shapes:[{st:'body',closed:true,fill:'rgba(255,140,60,.18)',pts:[[-p.Lr/2,-p.D/2],[p.Lr/2,-p.D/2],[p.Lr/2,p.D/2],[-p.Lr/2,p.D/2]]}].concat(thinShape(p.D,f||1e6))};},
 info:el=>[[B('Thermal focal length f','Tiêu cự nhiệt f'),fmt(DEFS.thermal.f(el.p))+' mm']]});
const rowsLens=p=>[{R:p.R1,k:p.k1,t:p.t,glass:p.glass,sd:p.D/2},{R:p.R2,k:p.k2,t:0,glass:'Air',sd:p.D/2}];
const paraInfo=(rows,el,set)=>{const lam=(set&&set.lam0)||550;const r=paraxial(rows,lam);const D=2*rows[0].sd;return [['EFL',fmt(r.efl)+' mm'],['BFD',fmt(r.bfd)+' mm'],['f/#',fmt(Math.abs(r.efl)/D,3)]];};
def('lens',{group:'lens',name:{en:'Real lens (spherical/conic)',vi:'Thấu kính thực (cầu/conic)'},color:'#7fc8ff',
 params:[P('R1','R₁ front radius [mm] (0 = flat)','R₁ mặt trước [mm] (0 = phẳng)',50),P('R2','R₂ back radius [mm] (0 = flat)','R₂ mặt sau [mm] (0 = phẳng)',-50),P('t','Center thickness [mm]','Độ dày tâm [mm]',6,{min:0.1}),PG('glass','Glass','Thủy tinh','N-BK7'),P('D','Diameter [mm]','Đường kính [mm]',25,{min:0.5}),P('k1','Conic k₁','Conic k₁',0),P('k2','Conic k₂','Conic k₂',0)],
 geom:p=>seqLens(rowsLens(p),-p.t/2),info:(el,set)=>paraInfo(rowsLens(el.p),el,set)});
const rowsDbl=p=>[{R:p.R1,k:0,t:p.t1,glass:p.g1,sd:p.D/2},{R:p.R2,k:0,t:p.t2,glass:p.g2,sd:p.D/2},{R:p.R3,k:0,t:0,glass:'Air',sd:p.D/2}];
def('doublet',{group:'lens',name:{en:'Cemented doublet',vi:'Thấu kính dán đôi (doublet)'},color:'#9ad0ff',
 params:[P('R1','R₁ [mm]','R₁ [mm]',62),P('R2','R₂ (cemented) [mm]','R₂ (mặt dán) [mm]',-44),P('R3','R₃ [mm]','R₃ [mm]',-128),P('t1','t₁ crown [mm]','t₁ crown [mm]',6,{min:0.1}),P('t2','t₂ flint [mm]','t₂ flint [mm]',3,{min:0.1}),PG('g1','Glass 1 (crown)','Kính 1 (crown)','N-BK7'),PG('g2','Glass 2 (flint)','Kính 2 (flint)','F2'),P('D','Diameter [mm]','Đường kính [mm]',25,{min:0.5})],
 geom:p=>seqLens(rowsDbl(p),-(p.t1+p.t2)/2),info:(el,set)=>paraInfo(rowsDbl(el.p),el,set)});
def('lde',{group:'lens',name:{en:'Lens system (table / LDE)',vi:'Hệ thấu kính (bảng LDE)'},color:'#b9a8ff',
 params:[{key:'rows',label:{en:'Lens Data Editor',vi:'Bảng dữ liệu thấu kính (LDE)'},type:'table',def:[
  {R:22.01,k:0,t:3.26,glass:'N-BAF10',sd:8},{R:-435.76,k:0,t:6.0,glass:'Air',sd:8},{R:-22.21,k:0,t:1.0,glass:'F2',sd:5.5},{R:20.29,k:0,t:4.75,glass:'Air',sd:5.5},{R:79.68,k:0,t:2.95,glass:'N-BAF10',sd:8},{R:-18.39,k:0,t:0,glass:'Air',sd:8}]}],
 geom:p=>seqLens(p.rows,0),info:(el,set)=>paraInfo(el.p.rows,el,set)});

/* mirrors, splitters */
def('mirror',{group:'mir',name:{en:'Mirror (flat/curved/conic)',vi:'Gương (phẳng/cong/conic)'},color:'#e8eef7',
 params:[P('D','Diameter [mm]','Đường kính [mm]',25,{min:0.5}),P('Rm','Radius R [mm] (>0 concave, 0 flat)','Bán kính R [mm] (>0 lõm, 0 phẳng)',0),P('k','Conic k (−1 parabola)','Conic k (−1 parabol)',0),P('refl','Reflectivity','Hệ số phản xạ',1,{min:0,max:1,step:0.01}),P('th','Visual thickness [mm]','Độ dày hiển thị [mm]',5,{min:0.5})],
 geom(p){const R=-(p.Rm||0),sd=p.D/2;const front=arcPts(0,R,p.k,sd,24);const back=front.map(q=>[q[0]+p.th,q[1]]).reverse();
  return {surfs:[{t:'quad',vx:0,R,k:p.k,sd,kind:'mirror',refl:p.refl}],shapes:[{st:'mirror',closed:true,pts:front.concat(back)},{st:'mline',pts:front}]};},
 info:el=>el.p.Rm?[['f = R/2',fmt(el.p.Rm/2)+' mm']]:[]});
def('bs',{group:'mir',name:{en:'Beam splitter (plate)',vi:'Bản chia chùm'},color:'#f0d98a',
 params:[P('D','Length [mm]','Chiều dài [mm]',25,{min:0.5}),P('R','Reflectance (0–1)','Hệ số phản xạ (0–1)',0.5,{min:0,max:1,step:0.01})],
 geom:p=>({surfs:[{t:'seg',x1:0,y1:-p.D/2,x2:0,y2:p.D/2,kind:'bs',R:p.R}],shapes:[{st:'bs',closed:true,pts:[[-1.5,-p.D/2],[1.5,-p.D/2],[1.5,p.D/2],[-1.5,p.D/2]]},{st:'bsline',pts:[[0,-p.D/2],[0,p.D/2]]}]})});
def('grating',{group:'glass',name:{en:'Diffraction grating',vi:'Cách tử nhiễu xạ'},color:'#c9a0ff',
 params:[P('D','Length [mm]','Chiều dài [mm]',25,{min:0.5}),P('lines','Lines per mm','Số vạch / mm',1200,{min:1}),P('m','Order m','Bậc m',1,{int:1,min:-5,max:5}),PS('mode','Mode','Chế độ','R',[['R','Reflection','Phản xạ'],['T','Transmission','Truyền qua']]),P('eff','Efficiency of order m','Hiệu suất bậc m',0.8,{min:0,max:1,step:0.01})],
 geom:p=>({surfs:[{t:'seg',x1:0,y1:-p.D/2,x2:0,y2:p.D/2,kind:'grating',d:1/p.lines,m:p.m,mode:p.mode,eff:p.eff}],shapes:[{st:'grat',pts:[[0,-p.D/2],[0,p.D/2]]}].concat(Array.from({length:9},(_,i)=>({st:'grat2',pts:[[0,-p.D/2+p.D*i/8],[-3,-p.D/2+p.D*i/8-1.5]]})))})});
def('prism',{group:'glass',name:{en:'Prism',vi:'Lăng kính'},color:'#7fc8ff',
 params:[P('apex','Apex angle [°]','Góc chiết quang [°]',60,{min:5,max:150}),P('side','Side length [mm]','Cạnh bên [mm]',40,{min:1}),PG('glass','Glass','Thủy tinh','SF11')],
 geom(p){const a=p.apex*D2R/2,Ls=p.side;let v=[[0,0],[Ls*Math.cos(a),Ls*Math.sin(a)],[Ls*Math.cos(a),-Ls*Math.sin(a)]];const cx=(v[0][0]+v[1][0]+v[2][0])/3;v=v.map(q=>[q[0]-cx,q[1]]);if(polyArea(v)<0)v.reverse();
  const surfs=v.map((q,i)=>{const w=v[(i+1)%3];return {t:'seg',x1:q[0],y1:q[1],x2:w[0],y2:w[1],kind:'refract',gpos:p.glass,gneg:'Air'};});
  return {surfs,shapes:[{st:'glass',closed:true,fill:glassTint(p.glass),pts:v}]};}});
def('plate',{group:'glass',name:{en:'Window / plane-parallel plate',vi:'Bản mặt song song / cửa sổ'},color:'#7fc8ff',
 params:[P('t','Thickness [mm]','Độ dày [mm]',5,{min:0.05}),P('H','Height [mm]','Chiều cao [mm]',25,{min:0.5}),PG('glass','Glass','Thủy tinh','N-BK7')],
 geom:p=>seqLens([{R:0,t:p.t,glass:p.glass,sd:p.H/2},{R:0,t:0,glass:'Air',sd:p.H/2}],-p.t/2)});

/* stops */
def('aperture',{group:'stop',name:{en:'Iris / aperture / pinhole',vi:'Màn chắn / khẩu độ / pinhole'},color:'#ff8a5c',
 params:[P('d','Opening diameter [mm]','Đường kính lỗ [mm]',5,{min:0.001}),P('jaw','Jaw length [mm]','Chiều dài hàm [mm]',12,{min:1})],
 geom:p=>({surfs:[{t:'seg',x1:0,y1:p.d/2,x2:0,y2:p.d/2+p.jaw,kind:'absorb'},{t:'seg',x1:0,y1:-p.d/2,x2:0,y2:-p.d/2-p.jaw,kind:'absorb'}],shapes:[{st:'abs',pts:[[0,p.d/2],[0,p.d/2+p.jaw]]},{st:'abs',pts:[[0,-p.d/2],[0,-p.d/2-p.jaw]]}]})});
def('block',{group:'stop',name:{en:'Beam block / dump',vi:'Chặn chùm / bẫy chùm'},color:'#ff8a5c',
 params:[P('D','Length [mm]','Chiều dài [mm]',20,{min:0.5})],
 geom:p=>({surfs:[{t:'seg',x1:0,y1:-p.D/2,x2:0,y2:p.D/2,kind:'absorb'}],shapes:[{st:'abs',pts:[[0,-p.D/2],[0,p.D/2]]},{st:'abs2',pts:[[0,-p.D/2],[4,-p.D/2+4]]},{st:'abs2',pts:[[0,0],[4,4]]},{st:'abs2',pts:[[0,p.D/2-4],[4,p.D/2]]}]})});

/* detectors */
def('detector',{group:'det',name:{en:'Detector / screen / fiber',vi:'Đầu thu / màn / sợi quang'},color:'#6dff9a',
 params:[P('D','Width [mm]','Độ rộng [mm]',20,{min:0.01}),PS('kind','Type','Loại','screen',[['screen','Screen / power meter','Màn / máy đo công suất'],['fiber','Single-mode fiber','Sợi đơn mode']]),
  P('mfd','Mode-field diameter [µm]','Đường kính trường mode [µm]',6.2,{min:0.1,show:p=>p.kind==='fiber'}),P('na','Fiber NA','NA sợi',0.12,{min:0.01,max:1,show:p=>p.kind==='fiber'}),
  PS('dir','Count rays travelling','Đếm tia truyền theo','any',[['any','either way','cả hai chiều'],['pos','along +x (local)','theo +x (cục bộ)'],['neg','along −x (local)','theo −x (cục bộ)']]),
  PB('transp','Transparent (rays continue)','Trong suốt (tia đi tiếp)',false)],
 geom:p=>({surfs:[{t:'seg',x1:0,y1:-p.D/2,x2:0,y2:p.D/2,kind:'detector',dir:p.dir,transp:p.transp}],shapes:[{st:'det',pts:[[0,-p.D/2],[0,p.D/2]]},{st:'det2',pts:[[0,-p.D/2],[4,-p.D/2]]},{st:'det2',pts:[[0,p.D/2],[4,p.D/2]]}].concat(p.kind==='fiber'?[{st:'body',closed:true,pts:[[0,-2.5],[10,-2.5],[10,2.5],[0,2.5]]},{st:'det2',pts:[[10,0],[22,0]]}]:[])})});
def('label',{group:'misc',name:{en:'Text label',vi:'Nhãn văn bản'},color:'#aab8d4',
 params:[PT('text','Text','Nội dung','Label'),P('size','Size [mm]','Cỡ chữ [mm]',6,{min:1})],geom:()=>({surfs:[],shapes:[]})});

/* ---------- scene model ---------- */
const DEFAULT_SETTINGS={far:2500,maxSeg:60,fresnel:false,gauss:true,heat:false,grid:5,snap:true,labels:true,rayAlpha:0.85,lam0:550,light:false,env:true,pmode:'2d'};
function defaultsOf(type){const o={};for(const q of DEFS[type].params)o[q.key]=JSON.parse(JSON.stringify(q.def));return o;}
let _id=1;
function newEl(type,x,y,rotd,p){const el={id:'e'+(_id++),type,name:'',x:+x||0,y:+y||0,rot:rotd||0,p:Object.assign(defaultsOf(type),p||{})};return el;}
function geomFor(el){const key=el.type+JSON.stringify(el.p);if(el._gk!==key){el._g=DEFS[el.type].geom(el.p,el);el._gk=key;}return el._g;}
function boundsOf(el){const g=geomFor(el);let a=1e9,b=-1e9,c=1e9,d=-1e9;const add=(x,y)=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);};
  for(const s of g.shapes)for(const q of s.pts)add(q[0],q[1]);
  for(const s of g.surfs){if(s.t==='seg'){add(s.x1,s.y1);add(s.x2,s.y2);}else{add(s.vx,-s.sd);add(s.vx,s.sd);add(s.vx+sagAt(s.R,s.k,s.sd),0);}}
  if(el.type==='label'){const w=el.p.text.length*el.p.size*0.6;add(0,-el.p.size);add(w,el.p.size);}
  if(a>b){a=-3;b=3;c=-3;d=3;}return {x0:a,x1:b,y0:c,y1:d};}
function elName(el,sc){if(el.name)return el.name;const same=sc.elements.filter(e=>e.type===el.type);return L(DEFS[el.type].name).split(' (')[0]+(same.length>1?' #'+(same.indexOf(el)+1):'');}
const deepCopy=o=>JSON.parse(JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:v));

/* =====================================================================
   OptiLab Laser — app part 1: state, history, canvas drawing, interaction
   ===================================================================== */
let SC={elements:[],settings:Object.assign({},DEFAULT_SETTINGS),vars:[],metric:{det:'',kind:'rms',goal:'min',target:0}};
let VIEW={ox:400,oy:300,s:2.2};
let SEL=null,TOOL='select',ST=null,SPACE=false;
let BG={img:null,x:0,y:0,scale:0.1,opacity:0.5,visible:true,name:''};
const cv=()=>$('#cv');
const getEl=id=>SC.elements.find(e=>e.id===id);
const w2s=(x,y)=>[VIEW.ox+x*VIEW.s,VIEW.oy-y*VIEW.s];
const s2w=(px,py)=>[(px-VIEW.ox)/VIEW.s,(VIEW.oy-py)/VIEW.s];
let needTrace=true,needDraw=true,needAna=true;
function reqTrace(){needTrace=true;needDraw=true;needAna=true;}
function reqDraw(){needDraw=true;}
function toast(msg,ms=2600){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),ms);}

/* ---------- history ---------- */
let UNDO=[],REDO=[],LAST=null;
const snap=()=>JSON.stringify({elements:SC.elements.map(e=>({id:e.id,type:e.type,name:e.name,x:e.x,y:e.y,rot:e.rot,p:e.p})),settings:SC.settings,vars:SC.vars,metric:SC.metric});
function commit(){const s=snap();if(LAST!==null&&s!==LAST){UNDO.push(LAST);if(UNDO.length>120)UNDO.shift();REDO=[];}LAST=s;store.set('ol_scene',s);updUndo();}
function restore(s){const o=JSON.parse(s);SC.elements=o.elements;SC.settings=Object.assign({},DEFAULT_SETTINGS,o.settings);SC.vars=o.vars||[];SC.metric=o.metric||SC.metric;
  _id=1+Math.max(0,...SC.elements.map(e=>+String(e.id).replace(/\D/g,'')||0));if(!SEL||!getEl(SEL))SEL=null;applyTheme();renderSide();reqTrace();}
function undo(){if(!UNDO.length)return;REDO.push(snap());const s=UNDO.pop();LAST=s;restore(s);store.set('ol_scene',s);updUndo();}
function redo(){if(!REDO.length)return;UNDO.push(snap());const s=REDO.pop();LAST=s;restore(s);store.set('ol_scene',s);updUndo();}
function updUndo(){const u=$('#btnUndo'),r=$('#btnRedo');if(u)u.disabled=!UNDO.length;if(r)r.disabled=!REDO.length;}
function loadScene(o,fit=true){SC.elements=(o.elements||[]).map(e=>({id:e.id||('e'+(_id++)),type:e.type,name:e.name||'',x:e.x,y:e.y,rot:e.rot||0,p:Object.assign(defaultsOf(e.type),e.p||{})})).filter(e=>DEFS[e.type]);
  SC.settings=Object.assign({},DEFAULT_SETTINGS,o.settings||{});SC.vars=o.vars||[];SC.metric=o.metric||{det:'',kind:'rms',goal:'min',target:0};
  _id=1+Math.max(0,...SC.elements.map(e=>+String(e.id).replace(/\D/g,'')||0));SEL=null;UNDO=[];REDO=[];LAST=null;applyTheme();if(fit)fitView();commit();renderSide();reqTrace();}
function applyTheme(){document.body.classList.toggle('light',!!SC.settings.light);}

/* ---------- view ---------- */
function fitView(){const c=cv(),w=c.clientWidth,hh=c.clientHeight;if(!SC.elements.length){VIEW={ox:w*0.3,oy:hh/2,s:2.2};return;}
  let a=1e9,b=-1e9,cc=1e9,d=-1e9;for(const el of SC.elements){const bb=boundsOf(el),n=el.rot*D2R,co=Math.cos(n),si=Math.sin(n);for(const [lx,ly] of [[bb.x0,bb.y0],[bb.x1,bb.y0],[bb.x0,bb.y1],[bb.x1,bb.y1]]){const x=el.x+co*lx-si*ly,y=el.y+si*lx+co*ly;a=Math.min(a,x);b=Math.max(b,x);cc=Math.min(cc,y);d=Math.max(d,y);}}
  const pw=Math.max(40,b-a),ph=Math.max(40,d-cc),s=Math.min((w-120)/pw,(hh-120)/ph,60);VIEW.s=clamp(s,0.05,60);VIEW.ox=w/2-(a+b)/2*VIEW.s;VIEW.oy=hh/2+(cc+d)/2*VIEW.s;reqDraw();}
function zoomAt(px,py,f){const [wx,wy]=s2w(px,py);VIEW.s=clamp(VIEW.s*f,0.03,500);VIEW.ox=px-wx*VIEW.s;VIEW.oy=py+wy*VIEW.s;reqDraw();}

/* ---------- element ops ---------- */
function addElement(type,x,y,rotd,p,select=true){
  if(x===undefined){const c=cv();[x,y]=s2w(c.clientWidth/2,c.clientHeight/2);if(SC.settings.snap){x=Math.round(x/SC.settings.grid)*SC.settings.grid;y=Math.round(y/SC.settings.grid)*SC.settings.grid;}}
  const el=newEl(type,+x.toFixed(3),+y.toFixed(3),rotd||0,p);SC.elements.push(el);if(select)SEL=el.id;commit();renderSide();reqTrace();return el;}
function delSel(){if(!SEL)return;SC.elements=SC.elements.filter(e=>e.id!==SEL);SC.vars=SC.vars.filter(v=>v.id!==SEL);SEL=null;commit();renderSide();reqTrace();}
function dupSel(){const el=getEl(SEL);if(!el)return;const n=newEl(el.type,el.x+10,el.y-10,el.rot,deepCopy(el.p));n.name=el.name;SC.elements.push(n);SEL=n.id;commit();renderSide();reqTrace();}
function select(id){if(SEL===id)return;SEL=id;renderSide(true);reqDraw();}

/* ---------- drawing ---------- */
const STY={
 glass:(T)=>({fill:null,stroke:'#7fc8ff',lw:1.4}),mirror:{fill:'#6f7b8f',stroke:'#dfe7f3',lw:1},mline:{stroke:'#ffffff',lw:2.2},
 thin:{stroke:'#5ef2c8',lw:2},bs:{fill:'rgba(240,217,138,.18)',stroke:'#f0d98a',lw:1},bsline:{stroke:'#f0d98a',lw:1,dash:[4,3]},
 grat:{stroke:'#c9a0ff',lw:2.5},grat2:{stroke:'#c9a0ff',lw:1},det:{stroke:'#6dff9a',lw:3},det2:{stroke:'#6dff9a',lw:1.4},
 abs:{stroke:'#ff8a5c',lw:3.5},abs2:{stroke:'#ff8a5c',lw:1.2},line:{stroke:'#ffffff',lw:1.5},body:{fill:'rgba(150,170,200,.25)',stroke:'#9fb0cc',lw:1},src:{fill:'rgba(70,86,120,.9)',stroke:'#fff',lw:1.4}};
function draw(){
  const {c,w,h:H}=setupCanvas(cv()),T=themeColors(),light=document.body.classList.contains('light');
  c.fillStyle=light?'#f6f8fc':'#080d16';c.fillRect(0,0,w,H);
  if(BG.img&&BG.visible){c.save();c.globalAlpha=BG.opacity;const [sx,sy]=w2s(BG.x,BG.y);c.drawImage(BG.img,sx,sy,BG.img.width*BG.scale*VIEW.s,BG.img.height*BG.scale*VIEW.s);c.restore();}
  if(SC.settings.heat&&ST)drawHeat(c,w,H,light);
  // grid
  let g=SC.settings.grid||5;while(g*VIEW.s<9)g*=5;const col=light?'rgba(30,50,90,':'rgba(120,150,200,';
  const [wx0,wy1]=s2w(0,0),[wx1,wy0]=s2w(w,H);c.lineWidth=1;
  for(let x=Math.floor(wx0/g)*g;x<=wx1;x+=g){const px=Math.round(VIEW.ox+x*VIEW.s)+.5,mj=Math.abs(Math.round(x/g))%5===0;c.strokeStyle=col+(mj?'.16)':'.07)');c.beginPath();c.moveTo(px,0);c.lineTo(px,H);c.stroke();}
  for(let y=Math.floor(wy0/g)*g;y<=wy1;y+=g){const py=Math.round(VIEW.oy-y*VIEW.s)+.5,mj=Math.abs(Math.round(y/g))%5===0;c.strokeStyle=col+(mj?'.16)':'.07)');c.beginPath();c.moveTo(0,py);c.lineTo(w,py);c.stroke();}
  c.strokeStyle=col+'.35)';c.beginPath();c.moveTo(VIEW.ox+.5,0);c.lineTo(VIEW.ox+.5,H);c.moveTo(0,VIEW.oy+.5);c.lineTo(w,VIEW.oy+.5);c.stroke();
  // Gaussian envelope
  if(ST&&SC.settings.env&&SC.settings.gauss!==false){
    for(const p of ST.paths){if(!p.chief)continue;const [r,gg,b]=lamRGB(p.lam);
      for(const sg of p.segs){const dx=(sg.x1-sg.x0)/sg.len,dy=(sg.y1-sg.y0)/sg.len,nx=-dy,ny=dx,N=Math.max(2,Math.min(40,Math.ceil(sg.len*VIEW.s/12)));const up=[],dn=[];let ok=true;
        for(let k=0;k<=N;k++){const z=Math.min(sg.len,sg.len*k/N),q=[sg.qt[0]+z,sg.qt[1]];let ww=gW(q,{lam:sg.lam,M2:sg.M2},sg.n);if(!isFinite(ww)){ok=false;break;}const px=sg.x0+dx*z,py=sg.y0+dy*z;up.push(w2s(px+nx*ww,py+ny*ww));dn.push(w2s(px-nx*ww,py-ny*ww));}
        if(!ok)continue;c.beginPath();up.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));for(let i=dn.length-1;i>=0;i--)c.lineTo(dn[i][0],dn[i][1]);c.closePath();c.fillStyle=`rgba(${r},${gg},${b},.13)`;c.fill();
        c.strokeStyle=`rgba(${r},${gg},${b},.55)`;c.lineWidth=1;c.beginPath();up.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.beginPath();dn.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();}}
  }
  // rays
  if(ST){c.save();c.globalCompositeOperation=light?'source-over':'lighter';c.lineWidth=1.25;c.lineCap='round';const ra=SC.settings.rayAlpha;
    for(const p of ST.paths){if(p.chief)continue;const [r,gg,b]=lamRGB(p.lam),pts=p.pts;
      for(let i=0;i<p.I.length;i++){const a=clamp(0.14+0.86*p.I[i]/p.Iref,0.05,1)*ra*(light?0.9:0.75);c.strokeStyle=`rgba(${r},${gg},${b},${a.toFixed(3)})`;c.beginPath();const a0=w2s(pts[2*i],pts[2*i+1]),a1=w2s(pts[2*i+2],pts[2*i+3]);c.moveTo(a0[0],a0[1]);c.lineTo(a1[0],a1[1]);c.stroke();}}
    c.restore();}
  // elements
  for(const el of SC.elements)drawElement(c,el,el.id===SEL,light);
  // overlays
  drawOverlay(c,w,H,T);
}
function pathShape(c,el,pts,closed){const a=el.rot*D2R,co=Math.cos(a),si=Math.sin(a);c.beginPath();pts.forEach((q,i)=>{const x=el.x+co*q[0]-si*q[1],y=el.y+si*q[0]+co*q[1],s=w2s(x,y);i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1]);});if(closed)c.closePath();}
function drawElement(c,el,sel,light){
  const D=DEFS[el.type],g=geomFor(el);c.lineJoin='round';c.lineCap='round';
  if(el.type==='label'){const s=w2s(el.x,el.y);c.save();c.translate(s[0],s[1]);c.rotate(-el.rot*D2R);c.fillStyle=sel?'#4cc2ff':(light?'#223':'#cfd9ec');c.font=`${Math.max(8,el.p.size*VIEW.s)}px system-ui`;c.fillText(el.p.text,0,0);c.restore();return;}
  const lam0=el.type==='laser'||el.type==='pointsrc'||el.type==='collim'?parseLams(el.p.lam)[0]:0;
  if(sel){c.save();c.strokeStyle='rgba(76,194,255,.45)';c.lineWidth=7;for(const sh of g.shapes){pathShape(c,el,sh.pts,sh.closed);c.stroke();}c.restore();}
  for(const sh of g.shapes){let st=STY[sh.st]||STY.line;if(typeof st==='function')st=st();
    pathShape(c,el,sh.pts,sh.closed);
    if(sh.closed){c.fillStyle=sh.fill||st.fill||'transparent';if(c.fillStyle!=='transparent'&&(sh.fill||st.fill))c.fill();}
    let stroke=st.stroke;if(sh.st==='src'&&lam0){const [r,gg,b]=lamRGB(lam0);stroke=`rgb(${r},${gg},${b})`;}
    if(light&&(stroke==='#ffffff'||stroke==='#dfe7f3'))stroke='#334';
    c.strokeStyle=stroke;c.lineWidth=st.lw;c.setLineDash(st.dash||[]);c.stroke();c.setLineDash([]);}
  // quad outlines for lenses (already in glass shape) — mirror front handled in shapes
  if(sh_hasNoShapes(g)){}
  if(SC.settings.labels){const bb=boundsOf(el),s=w2s(...rot(el,(bb.x0+bb.x1)/2,bb.y1));c.fillStyle=light?'#445':'#8a99b5';c.font='11px system-ui';c.textAlign='center';c.fillText(elName(el,SC),s[0],s[1]-8);c.textAlign='left';}
  if(sel){const bb=boundsOf(el),pad=4/VIEW.s;const pts=[[bb.x0-pad,bb.y0-pad],[bb.x1+pad,bb.y0-pad],[bb.x1+pad,bb.y1+pad],[bb.x0-pad,bb.y1+pad]];c.strokeStyle='#4cc2ff';c.lineWidth=1;c.setLineDash([4,3]);pathShape(c,el,pts,true);c.stroke();c.setLineDash([]);
    const hp=rotHandle(el),o=w2s(...rot(el,(bb.x0+bb.x1)/2,bb.y1+pad)),hs=w2s(hp[0],hp[1]);c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(hs[0],hs[1]);c.stroke();c.fillStyle='#4cc2ff';c.beginPath();c.arc(hs[0],hs[1],5,0,6.283);c.fill();
    const so=w2s(el.x,el.y);c.strokeStyle='#ffb454';c.beginPath();c.moveTo(so[0]-5,so[1]);c.lineTo(so[0]+5,so[1]);c.moveTo(so[0],so[1]-5);c.lineTo(so[0],so[1]+5);c.stroke();}
}
function sh_hasNoShapes(){return false;}
function rotHandle(el){const bb=boundsOf(el);return rot(el,(bb.x0+bb.x1)/2,bb.y1+4/VIEW.s+24/VIEW.s);}
function drawOverlay(c,w,H,T){
  // scale bar
  let L=1;const target=110/VIEW.s;const pw=Math.pow(10,Math.floor(Math.log10(target)));L=[1,2,5,10].map(m=>m*pw).filter(v=>v<=target*1.2).pop()||pw;
  const px=L*VIEW.s;c.strokeStyle=T.fg;c.fillStyle=T.fg;c.lineWidth=2;c.beginPath();c.moveTo(14,H-18);c.lineTo(14+px,H-18);c.moveTo(14,H-22);c.lineTo(14,H-14);c.moveTo(14+px,H-22);c.lineTo(14+px,H-14);c.stroke();c.font='11px system-ui';c.fillText(fmt(L,3)+' mm',14,H-26);
  if(RULER){const a=w2s(RULER.x0,RULER.y0),b=w2s(RULER.x1,RULER.y1);c.strokeStyle='#ffb454';c.lineWidth=2;c.setLineDash([6,4]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.setLineDash([]);
    const d=Math.hypot(RULER.x1-RULER.x0,RULER.y1-RULER.y0),ang=Math.atan2(RULER.y1-RULER.y0,RULER.x1-RULER.x0)*R2D;c.fillStyle='#ffb454';c.font='bold 12px system-ui';c.fillText(`${fmt(d,5)} mm  ∠${fmt(ang,4)}°  Δx ${fmt(RULER.x1-RULER.x0,4)}  Δy ${fmt(RULER.y1-RULER.y0,4)}`,(a[0]+b[0])/2+8,(a[1]+b[1])/2-8);}
  if(CAL){c.fillStyle='#ff5e9a';c.strokeStyle='#ff5e9a';c.lineWidth=2;const a=w2s(CAL.x0,CAL.y0);c.beginPath();c.arc(a[0],a[1],5,0,6.283);c.fill();if(CAL.x1!==undefined){const b=w2s(CAL.x1,CAL.y1);c.beginPath();c.arc(b[0],b[1],5,0,6.283);c.fill();c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();}}
}
function drawHeat(c,w,H,light){
  const N=Math.max(60,Math.round(w/4)),M=Math.round(N*H/w),cw=w/N,ch=H/M,grid=new Float32Array(N*M);
  for(const p of ST.paths){if(p.chief)continue;for(let i=0;i<p.I.length;i++){const x0=p.pts[2*i],y0=p.pts[2*i+1],x1=p.pts[2*i+2],y1=p.pts[2*i+3];const a=w2s(x0,y0),b=w2s(x1,y1);
    let L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<0.5)continue;if(L>4000){const k=4000/L;b[0]=a[0]+(b[0]-a[0])*k;b[1]=a[1]+(b[1]-a[1])*k;L=4000;}
    const steps=Math.ceil(L/(cw*0.5));for(let k=0;k<=steps;k++){const t=k/steps,gx=Math.floor((a[0]+(b[0]-a[0])*t)/cw),gy=Math.floor((a[1]+(b[1]-a[1])*t)/ch);if(gx>=0&&gx<N&&gy>=0&&gy<M)grid[gy*N+gx]+=p.I[i]*L/steps;}}}
  let mx=0;for(let i=0;i<grid.length;i++)mx=Math.max(mx,grid[i]);if(mx<=0)return;
  const tmp=HEATC||(HEATC=document.createElement('canvas'));tmp.width=N;tmp.height=M;const t=tmp.getContext('2d'),im=t.createImageData(N,M);
  for(let i=0;i<grid.length;i++){const v=Math.pow(grid[i]/mx,0.45),col=cmap(v);im.data[4*i]=col[0];im.data[4*i+1]=col[1];im.data[4*i+2]=col[2];im.data[4*i+3]=Math.round(255*Math.min(1,v*1.6)*0.85);}
  t.putImageData(im,0,0);c.save();c.imageSmoothingEnabled=true;c.globalAlpha=0.9;c.drawImage(tmp,0,0,w,H);c.restore();
}
let HEATC=null,RULER=null,CAL=null;

/* ---------- interaction ---------- */
function pick(wx,wy){let best=null,ba=1e18;const tol=7/VIEW.s;
  for(let i=SC.elements.length-1;i>=0;i--){const el=SC.elements[i],bb=boundsOf(el),a=-el.rot*D2R,co=Math.cos(a),si=Math.sin(a),dx=wx-el.x,dy=wy-el.y,lx=co*dx-si*dy,ly=si*dx+co*dy;
    if(lx>=bb.x0-tol&&lx<=bb.x1+tol&&ly>=bb.y0-tol&&ly<=bb.y1+tol){const ar=(bb.x1-bb.x0+2*tol)*(bb.y1-bb.y0+2*tol)*(el.id===SEL?0.5:1);if(ar<ba){ba=ar;best=el;}}}
  return best;}
let DRAG=null;
function setTool(t){TOOL=t;$$('#tools button').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));cv().style.cursor=t==='pan'?'grab':(t==='select'?'default':'crosshair');if(t!=='ruler')RULER=null;if(t!=='calib')CAL=null;reqDraw();}
function initCanvas(){
  const c=cv();
  c.addEventListener('contextmenu',e=>e.preventDefault());
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,[wx,wy]=s2w(px,py);
    if(e.button===1||e.button===2||TOOL==='pan'||SPACE){DRAG={t:'pan',px,py,ox:VIEW.ox,oy:VIEW.oy};c.style.cursor='grabbing';return;}
    if(TOOL==='ruler'){RULER={x0:wx,y0:wy,x1:wx,y1:wy};DRAG={t:'ruler'};return;}
    if(TOOL==='calib'){if(!CAL||CAL.x1!==undefined){CAL={x0:wx,y0:wy};toast(B('Click the second reference point','Nhấp điểm tham chiếu thứ hai'));}else{CAL.x1=wx;CAL.y1=wy;doCalibrate();}reqDraw();return;}
    const sel=SEL&&getEl(SEL);
    if(sel&&DEFS[sel.type].geom){const hp=w2s(...rotHandle(sel));if(Math.hypot(px-hp[0],py-hp[1])<10){DRAG={t:'rot',el:sel,a0:Math.atan2(wy-sel.y,wx-sel.x)*R2D,r0:sel.rot};return;}}
    const hit=pick(wx,wy);
    if(hit){select(hit.id);DRAG={t:'move',el:hit,dx:wx-hit.x,dy:wy-hit.y,moved:false};}
    else{select(null);DRAG={t:'pan',px,py,ox:VIEW.ox,oy:VIEW.oy};}
  });
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,[wx,wy]=s2w(px,py);
    $('#coord').textContent=`x ${wx.toFixed(2)}  y ${wy.toFixed(2)} mm   ×${VIEW.s.toFixed(2)} px/mm`;
    if(!DRAG)return;
    if(DRAG.t==='pan'){VIEW.ox=DRAG.ox+px-DRAG.px;VIEW.oy=DRAG.oy+py-DRAG.py;reqDraw();}
    else if(DRAG.t==='ruler'){RULER.x1=wx;RULER.y1=wy;reqDraw();}
    else if(DRAG.t==='move'){let x=wx-DRAG.dx,y=wy-DRAG.dy;const sn=SC.settings.snap!==e.altKey;if(sn){const g=SC.settings.grid;x=Math.round(x/g)*g;y=Math.round(y/g)*g;}
      if(x!==DRAG.el.x||y!==DRAG.el.y){DRAG.el.x=+x.toFixed(3);DRAG.el.y=+y.toFixed(3);DRAG.moved=true;syncPos();reqTrace();}}
    else if(DRAG.t==='rot'){let a=DRAG.r0+(Math.atan2(wy-DRAG.el.y,wx-DRAG.el.x)*R2D-DRAG.a0);const stp=e.shiftKey?15:(e.altKey?0.1:1);a=Math.round(a/stp)*stp;DRAG.el.rot=+(((a%360)+540)%360-180).toFixed(2);syncPos();reqTrace();}
  });
  const up=e=>{if(DRAG){if(DRAG.t==='move'||DRAG.t==='rot')commit();if(DRAG.t==='pan')c.style.cursor=TOOL==='pan'?'grab':'default';DRAG=null;}};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',e=>{e.preventDefault();const r=c.getBoundingClientRect();zoomAt(e.clientX-r.left,e.clientY-r.top,Math.pow(1.0015,-e.deltaY));},{passive:false});
  c.addEventListener('dragover',e=>e.preventDefault());
  c.addEventListener('drop',e=>{e.preventDefault();const t=e.dataTransfer.getData('text/plain');if(!DEFS[t])return;const r=c.getBoundingClientRect();let [x,y]=s2w(e.clientX-r.left,e.clientY-r.top);if(SC.settings.snap){x=Math.round(x/SC.settings.grid)*SC.settings.grid;y=Math.round(y/SC.settings.grid)*SC.settings.grid;}addElement(t,x,y);});
  window.addEventListener('keydown',e=>{
    const tg=e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'){if(e.key==='Escape')e.target.blur();return;}
    const k=e.key.toLowerCase();
    if(e.key===' '){SPACE=true;e.preventDefault();return;}
    if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
    if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();redo();return;}
    if((e.ctrlKey||e.metaKey)&&k==='d'){e.preventDefault();dupSel();return;}
    if(e.key==='Delete'||e.key==='Backspace'){delSel();e.preventDefault();return;}
    if(k==='r'&&SEL){const el=getEl(SEL);el.rot=((el.rot+(e.shiftKey?-15:15)+540)%360)-180;commit();syncPos();reqTrace();return;}
    if(k==='f'){fitView();return;}
    if(k==='g'){SC.settings.snap=!SC.settings.snap;toast(B('Snap to grid: ','Bắt lưới: ')+(SC.settings.snap?'ON':'OFF'));return;}
    if(k==='?'||k==='h'){toggleGuide();return;}
    if(k==='v')setTool('select');if(k==='m')setTool('ruler');if(k==='p')setTool('pan');
    if(e.key==='Escape'){select(null);closeModal();return;}
    if(e.key.startsWith('Arrow')&&SEL){e.preventDefault();const el=getEl(SEL),st=e.altKey?0.1:(e.shiftKey?1:SC.settings.grid);if(e.key==='ArrowLeft')el.x-=st;if(e.key==='ArrowRight')el.x+=st;if(e.key==='ArrowUp')el.y+=st;if(e.key==='ArrowDown')el.y-=st;el.x=+el.x.toFixed(3);el.y=+el.y.toFixed(3);commit();syncPos();reqTrace();}
  });
  window.addEventListener('keyup',e=>{if(e.key===' ')SPACE=false;});
  new ResizeObserver(()=>{reqDraw();needAna=true;}).observe(c);
}
async function doCalibrate(){
  const d=Math.hypot(CAL.x1-CAL.x0,CAL.y1-CAL.y0);if(d<1e-6){CAL=null;return;}
  const v=await askNumber(B('Real distance between the two points [mm]','Khoảng cách thực giữa hai điểm [mm]'),d);
  if(v&&v>0){const f=v/d;if(BG.img){BG.x=CAL.x0+(BG.x-CAL.x0)*f;BG.y=CAL.y0+(BG.y-CAL.y0)*f;BG.scale*=f;toast(B('Image calibrated: ','Đã hiệu chỉnh ảnh: ')+BG.scale.toPrecision(4)+' mm/px');}
    else toast(B('Load a background image first','Hãy tải ảnh nền trước'));}
  CAL=null;renderSide();reqDraw();
}

/* ---------- main loop ---------- */
function frame(){
  if(needTrace){needTrace=false;try{ST=traceScene(SC);}catch(err){console.error(err);ST=null;}}
  if(needDraw){needDraw=false;draw();}
  if(needAna){needAna=false;if(typeof updateAnalysis==='function')updateAnalysis();}
  requestAnimationFrame(frame);
}

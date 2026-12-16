/* =====================================================================
   OptiLab Laser — ray tracer, Gaussian-beam ABCD engine, analysis, plots
   ===================================================================== */
const EPS=1e-6;
const Hh={t:0,nx:0,ny:0,ly:0};
function hitSurf(s,ox,oy,dx,dy,H){
  const sp=s.sp,rx=ox-s.x,ry=oy-s.y;
  const lx=s.cs*rx+s.sn*ry,ly=-s.sn*rx+s.cs*ry,ldx=s.cs*dx+s.sn*dy,ldy=-s.sn*dx+s.cs*dy;
  let t=0,nlx=1,nly=0,hy=0;
  if(sp.t==='seg'){
    const ex=sp.x2-sp.x1,ey=sp.y2-sp.y1,den=ldx*ey-ldy*ex;
    if(Math.abs(den)<1e-12)return false;
    const qx=sp.x1-lx,qy=sp.y1-ly,tt=(qx*ey-qy*ex)/den,uu=(qx*ldy-qy*ldx)/den;
    if(tt<=EPS||uu<0||uu>1)return false;
    t=tt;const Ln=Math.hypot(ex,ey)||1;nlx=-ey/Ln;nly=ex/Ln;hy=ly+tt*ldy;
  }else{
    const R=sp.R,sd=sp.sd,ox_=lx-sp.vx;
    if(R===0){
      if(Math.abs(ldx)<1e-12)return false;
      const tt=-ox_/ldx;if(tt<=EPS)return false;
      const yy=ly+tt*ldy;if(Math.abs(yy)>sd)return false;
      t=tt;nlx=1;nly=0;hy=yy;
    }else{
      const k1=1+sp.k,a=k1*ldx*ldx+ldy*ldy,b=2*(k1*ox_*ldx+ly*ldy-R*ldx),c=k1*ox_*ox_+ly*ly-2*R*ox_;
      let t1,t2;
      if(Math.abs(a)<1e-14){if(Math.abs(b)<1e-14)return false;t1=t2=-c/b;}
      else{const disc=b*b-4*a*c;if(disc<0)return false;const sq=Math.sqrt(disc),q=-0.5*(b+(b<0?-sq:sq));t1=q/a;t2=q!==0?c/q:t1;if(t1>t2){const z=t1;t1=t2;t2=z;}}
      let found=false;
      for(const tt of [t1,t2]){
        if(!(tt>EPS))continue;
        const xx=ox_+tt*ldx,yy=ly+tt*ldy;
        if(Math.abs(yy)>sd)continue;
        if(k1*xx*R>R*R*(1+1e-9))continue;
        t=tt;hy=yy;const gx=k1*xx-R,gy=yy,gl=Math.hypot(gx,gy)||1,sg=R>0?-1:1;nlx=sg*gx/gl;nly=sg*gy/gl;found=true;break;
      }
      if(!found)return false;
    }
  }
  H.t=t;H.nx=s.cs*nlx-s.sn*nly;H.ny=s.sn*nlx+s.cs*nly;H.ly=hy;return true;
}
function compileScene(sc){
  const S=[];
  for(const el of sc.elements){const D=DEFS[el.type];if(!D||!D.geom)continue;const g=geomFor(el);const a=el.rot*D2R,cs=Math.cos(a),sn=Math.sin(a);
    for(const sp of g.surfs)S.push({el,sp,cs,sn,x:el.x,y:el.y});}
  return S;
}
/* ---- complex / Gaussian ABCD ---- */
const cdiv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
function gABCD(q,A,Bm,C,Dm){return cdiv([A*q[0]+Bm,A*q[1]],[C*q[0]+Dm,C*q[1]]);}
function gW(q,g,n){const d=q[0]*q[0]+q[1]*q[1];const im=-(-q[1]/d);const v=g.lam*g.M2/(Math.PI*n*im);return v>0?Math.sqrt(v):NaN;}
function gR(q){const d=q[0]*q[0]+q[1]*q[1];const re=q[0]/d;return Math.abs(re)<1e-15?Infinity:1/re;}
const cloneG=g=>g&&{qt:[g.qt[0],g.qt[1]],qs:[g.qs[0],g.qs[1]],lam:g.lam,M2:g.M2};
function gApply(g,A,Bm,Ct,Cs,Dm){g.qt=gABCD(g.qt,A,Bm,Ct,Dm);g.qs=gABCD(g.qs,A,Bm,Cs,Dm);}

function traceScene(sc){
  const S=compileScene(sc),set=sc.settings;
  const st={paths:[],hits:{},chiefHits:{},events:[],lost:{},srcP:{},S};
  for(const el of sc.elements){const D=DEFS[el.type];if(!D.emit)continue;
    const rays=D.emit(el);st.srcP[el.id]=rays.reduce((a,r)=>a+r.I,0);
    for(const r of rays)traceOne(r,S,st,set);
    if(D.chief&&set.gauss!==false)for(const r of D.chief(el))traceOne(r,S,st,set);}
  return st;
}
function traceOne(r0,S,st,set){
  const stack=[r0],FAR=set.far||2500,MAXS=set.maxSeg||60,H=Hh;
  while(stack.length){
    const r=stack.pop();
    const path={pts:[r.x,r.y],I:[],lam:r.lam,src:r.src,pu:r.pu,chief:!!r.g,Iref:r.Iref||r.I0||1};
    if(r.g)path.segs=[];
    for(let step=0;step<MAXS;step++){
      let best=null,bt=Infinity,bnx=0,bny=0,bly=0;
      for(let i=0;i<S.length;i++){const s=S[i];if(hitSurf(s,r.x,r.y,r.dx,r.dy,H)&&H.t<bt){bt=H.t;best=s;bnx=H.nx;bny=H.ny;bly=H.ly;}}
      if(!best){const ex=r.x+r.dx*FAR,ey=r.y+r.dy*FAR;path.pts.push(ex,ey);path.I.push(r.I);
        if(r.g)path.segs.push({x0:r.x,y0:r.y,x1:ex,y1:ey,qt:r.g.qt.slice(),qs:r.g.qs.slice(),n:r.n,lam:r.g.lam,M2:r.g.M2,len:FAR,s0:r.s});break;}
      const px=r.x+r.dx*bt,py=r.y+r.dy*bt;
      path.pts.push(px,py);path.I.push(r.I);
      if(r.g){path.segs.push({x0:r.x,y0:r.y,x1:px,y1:py,qt:r.g.qt.slice(),qs:r.g.qs.slice(),n:r.n,lam:r.g.lam,M2:r.g.M2,len:bt,s0:r.s});r.g.qt[0]+=bt;r.g.qs[0]+=bt;}
      r.opl+=r.n*bt;r.s+=bt;
      const sp=best.sp,el=best.el,px0=r.x,py0=r.y;
      r.x=px;r.y=py;
      const aoi=Math.acos(clamp(Math.abs(r.dx*bnx+r.dy*bny),0,1))*R2D;
      let cont=true;
      switch(sp.kind){
        case 'absorb':if(!r.g&&!sp.edge)st.lost[el.id]=(st.lost[el.id]||0)+r.I;else if(!r.g)st.lost[el.id]=(st.lost[el.id]||0)+r.I;cont=false;break;
        case 'detector':{
          const ldx=best.cs*r.dx+best.sn*r.dy;
          if(sp.dir==='pos'&&ldx<0||sp.dir==='neg'&&ldx>0)break;
          if(r.g){const g=r.g,nx=Math.cos(el.rot*D2R),ny=Math.sin(el.rot*D2R);const al=r.dx*nx+r.dy*ny,tr=-r.dx*ny+r.dy*nx;
            (st.chiefHits[el.id]=st.chiefHits[el.id]||[]).push({u:bly,ang:Math.atan2(tr,Math.abs(al)),wt:gW(g.qt,g,r.n),ws:gW(g.qs,g,r.n),Rt:gR(g.qt),Rs:gR(g.qs),lam:r.lam,lamMM:g.lam,s:r.s,src:r.src,M2:g.M2,n:r.n,x:px,y:py,dx:r.dx,dy:r.dy});}
          else (st.hits[el.id]=st.hits[el.id]||[]).push({u:bly,I:r.I,w2:r.w2,opl:r.opl,n:r.n,x:px,y:py,dx:r.dx,dy:r.dy,lam:r.lam,pu:r.pu,src:r.src,px:px0,py:py0});
          if(!sp.transp)cont=false;break;}
        case 'mirror':{
          const dn=r.dx*bnx+r.dy*bny;
          if(r.g){const sg=best.sp;if(sg.t==='quad'&&sg.R!==0){const cw=[best.x+best.cs*(sg.vx+sg.R),best.y+best.sn*(sg.vx+sg.R)];const conc=((cw[0]-px)*r.dx+(cw[1]-py)*r.dy)<0;const Rm=Math.abs(sg.R),ca=Math.max(0.05,Math.abs(dn));const sgn=conc?1:-1;
              gApply(r.g,1,0,-sgn*2/(Rm*ca),-sgn*2*ca/Rm,1);}}
          r.dx-=2*dn*bnx;r.dy-=2*dn*bny;r.I*=sp.refl;r.w2*=sp.refl;break;}
        case 'thin':{
          const f=sp.f;if(!f||!isFinite(f)||Math.abs(f)>1e8)break;
          const ldx=best.cs*r.dx+best.sn*r.dy,ldy=-best.sn*r.dx+best.cs*r.dy,sgn=ldx>=0?1:-1;
          const tn=ldy/Math.max(1e-9,Math.abs(ldx))-bly/f,m=1/Math.sqrt(1+tn*tn);const nx_=sgn*m,ny_=tn*m;
          r.dx=best.cs*nx_-best.sn*ny_;r.dy=best.sn*nx_+best.cs*ny_;r.opl+=Math.sign(f)*(Math.abs(f)-Math.sqrt(f*f+bly*bly));
          if(r.g)gApply(r.g,1,0,-1/f,-1/f,1);break;}
        case 'bs':{
          const R=sp.R,dn=r.dx*bnx+r.dy*bny;
          if(R>0){const rr=Object.assign({},r);rr.dx=r.dx-2*dn*bnx;rr.dy=r.dy-2*dn*bny;rr.I=r.I*R;rr.w2=r.w2*R;rr.g=cloneG(r.g);if(rr.I>r.I0*1e-4)stack.push(rr);}
          r.I*=(1-R);r.w2*=(1-R);if(R>=1)cont=false;break;}
        case 'grating':{
          const ldx=best.cs*r.dx+best.sn*r.dy,ldy=-best.sn*r.dx+best.cs*r.dy;
          const trans=sp.mode==='T',eff=sp.eff;
          if(eff<1){const rr=Object.assign({},r);if(trans){}else{const dn=r.dx*bnx+r.dy*bny;rr.dx=r.dx-2*dn*bnx;rr.dy=r.dy-2*dn*bny;}rr.I=r.I*(1-eff);rr.w2=r.w2*(1-eff);rr.g=cloneG(r.g);if(rr.I>r.I0*1e-4)stack.push(rr);}
          const kt=ldy+sp.m*r.lam*1e-6/sp.d;
          if(Math.abs(kt)>=1||eff<=0){cont=false;break;}
          const kn=Math.sqrt(1-kt*kt)*(trans?Math.sign(ldx)||1:-(Math.sign(ldx)||1));
          if(r.g){const A=Math.abs(kn)/Math.max(1e-6,Math.abs(ldx));r.g.qt=gABCD(r.g.qt,A,0,0,1/A);}
          r.dx=best.cs*kn-best.sn*kt;r.dy=best.sn*kn+best.cs*kt;r.I*=eff;r.w2*=eff;break;}
        case 'refract':{
          const dnf=r.dx*bnx+r.dy*bny;let n1,n2,Nx,Ny;
          if(dnf>0){n1=nOf(sp.gneg,r.lam);n2=nOf(sp.gpos,r.lam);Nx=-bnx;Ny=-bny;}else{n1=nOf(sp.gpos,r.lam);n2=nOf(sp.gneg,r.lam);Nx=bnx;Ny=bny;}
          const ci=-(r.dx*Nx+r.dy*Ny),eta=n1/n2,kk=1-eta*eta*(1-ci*ci);
          if(kk<0){ // TIR
            if(r.g){gApply(r.g,1,0,0,0,1);}
            r.dx+=2*ci*Nx;r.dy+=2*ci*Ny;
          }else{
            const ct=Math.sqrt(kk);
            if(r.g){let Cm=0;if(sp.t==='quad'&&sp.R!==0){const cw=[best.x+best.cs*(sp.vx+sp.R),best.y+best.sn*(sp.vx+sp.R)];const Rv=((cw[0]-px)*r.dx+(cw[1]-py)*r.dy)>0?Math.abs(sp.R):-Math.abs(sp.R);Cm=(n1-n2)/(n2*Rv);}
              gApply(r.g,1,0,Cm,Cm,n1/n2);}
            if(set.fresnel){const rs=((n1*ci-n2*ct)/(n1*ci+n2*ct))**2,rp=((n2*ci-n1*ct)/(n2*ci+n1*ct))**2,T=1-(rs+rp)/2;r.I*=T;r.w2*=T;}
            const f=eta*ci-ct;r.dx=eta*r.dx+f*Nx;r.dy=eta*r.dy+f*Ny;r.n=n2;
          }
          break;}
      }
      if(r.g)st.events.push({src:r.src,name:el.id,kind:sp.kind,x:px,y:py,aoi,ang:Math.atan2(r.dy,r.dx)*R2D,opl:r.opl,s:r.s});
      const m=Math.hypot(r.dx,r.dy);r.dx/=m;r.dy/=m;
      if(!cont||r.I<r.I0*1e-4)break;
    }
    st.paths.push(path);
  }
}

/* ---------- fiber / Gaussian overlap ---------- */
function overlap1D(w1,R1,w2,delta,theta,lam){
  const k=2*Math.PI/lam,c1=[1/(w1*w1),R1===Infinity||!isFinite(R1)?0:k/(2*R1)];
  const a=[c1[0]+1/(w2*w2),c1[1]],b=[2*delta*c1[0],2*delta*c1[1]+k*theta];
  const b2=[b[0]*b[0]-b[1]*b[1],2*b[0]*b[1]],e=cdiv(b2,[4*a[0],4*a[1]]);
  const ex=2*(e[0]-delta*delta*c1[0]);const am=Math.hypot(a[0],a[1]);
  return 2/(am*w1*w2)*Math.exp(ex);
}
/* ---------- detector statistics ---------- */
function i0e(x){x=Math.abs(x);if(x<3.75){const t=(x/3.75)**2;return Math.exp(-x)*(1+t*(3.5156229+t*(3.0899424+t*(1.2067492+t*(0.2659732+t*(0.0360768+t*0.0045813))))));}const t=3.75/x;return (0.39894228+t*(0.01328592+t*(0.00225319+t*(-0.00157565+t*(0.00916281+t*(-0.02057706+t*(0.02635537+t*(-0.01647633+t*0.00392377))))))))/Math.sqrt(x);}
function detStats(st,el,set){
  const hits=st.hits[el.id]||[],ch=(st.chiefHits[el.id]||[])[0]||null,use2=set.pmode!=='1d';
  const o={n:hits.length,use2,chief:ch,P:0,empty:!hits.length};
  const a=el.rot*D2R,nx=Math.cos(a),ny=Math.sin(a);
  if(ch){o.wt=ch.wt;o.ws=ch.ws;o.Rt=ch.Rt;o.Rs=ch.Rs;o.wabcd=Math.sqrt(ch.wt*ch.ws);}
  if(el.p.kind==='fiber'&&ch){const w2=el.p.mfd*1e-3/2;o.etaT=overlap1D(ch.wt,ch.Rt,w2,ch.u,ch.ang,ch.lamMM);o.etaS=overlap1D(ch.ws,ch.Rs,w2,0,0,ch.lamMM);o.fiber=o.etaT*o.etaS;}
  if(!hits.length)return o;
  const wOf=h=>use2?h.w2:h.I;let P=0,su=0,Pi=0;
  for(const q of hits){const w=wOf(q);P+=w;su+=w*q.u;Pi+=q.I;}
  o.P=P;o.Pall=Pi;const cm=P>0?su/P:0;o.cm=cm;
  const ref=use2&&ch?ch.u:cm;o.ref=ref;
  let s2=0,mx=0,opl0=1e30,opl1=-1e30,sopl=0;
  for(const q of hits){const w=wOf(q),d=q.u-ref;s2+=w*d*d;mx=Math.max(mx,Math.abs(d));opl0=Math.min(opl0,q.opl);opl1=Math.max(opl1,q.opl);sopl+=w*q.opl;}
  o.rms=P>0?Math.sqrt(s2/P):0;o.geo=mx;o.w=use2?Math.SQRT2*o.rms:2*o.rms;o.oplMean=P>0?sopl/P:0;o.oplRange=opl1-opl0;
  const weff=o.wabcd>0?Math.max(o.w,o.wabcd):o.w;o.weff=weff;
  if(el.p.kind==='fiber'){const na=el.p.na,lim=Math.asin(Math.min(1,na));let ok=0,tot=0;for(const q of hits){const ang=Math.acos(clamp(Math.abs(q.dx*nx+q.dy*ny),0,1));tot+=q.I;if(ang<=lim)ok+=q.I;}o.naFrac=tot>0?ok/tot:0;}
  // irradiance profile = geometric rays convolved with the diffraction-limited Gaussian (σ = w_abcd/2)
  const nb=48,sig=o.wabcd>0?Math.sqrt(Math.max(0,o.wabcd*o.wabcd-o.w*o.w))/2:0;const rmax=Math.max(mx*1.08,1.7*weff,1e-9);o.rmax=rmax;
  const E=new Array(nb).fill(0),xs=[];
  if(use2){
    for(let k=0;k<nb;k++){const r=(k+0.5)*rmax/nb;xs.push(r);let sum=0;
      if(sig>0){for(const q of hits){const rj=Math.abs(q.u-ref);sum+=q.w2*Math.exp(-(r-rj)*(r-rj)/(2*sig*sig))*i0e(r*rj/(sig*sig));}E[k]=sum/(2*Math.PI*sig*sig);}
      else{const r1=k*rmax/nb,r2=(k+1)*rmax/nb;for(const q of hits){const rj=Math.abs(q.u-ref);if(rj>=r1&&rj<r2)sum+=q.w2;}E[k]=sum/(Math.PI*(r2*r2-r1*r1));}}
    o.rings=E;o.profX=xs.map(v=>-v).reverse().concat(xs);o.profY=E.slice().reverse().concat(E);o.peak=E[0];
  }else{
    const bw=2*rmax/nb;o.profX=[];for(let k=0;k<nb;k++){const x=-rmax+(k+0.5)*bw;o.profX.push(x);let sum=0;
      if(sig>0){for(const q of hits)sum+=q.I*Math.exp(-((x-(q.u-ref))**2)/(2*sig*sig));E[k]=sum/(sig*Math.sqrt(2*Math.PI));}
      else{for(const q of hits)if(Math.abs(x-(q.u-ref))<bw/2)sum+=q.I;E[k]=sum/bw;}}
    o.profY=E;o.peak=Math.max(...E);}
  // fan + OPD for first source / wavelength
  const h0=hits[0],sub=hits.filter(q=>q.src===h0.src&&q.lam===h0.lam).sort((p,q)=>p.pu-q.pu);
  const uc=ch?ch.u:cm;o.fan=sub.map(q=>[q.pu,q.u-uc]);
  let Cx=0,Cy=0,Pw=0;for(const q of sub){Cx+=q.I*q.x;Cy+=q.I*q.y;Pw+=q.I;}
  if(Pw>0){Cx/=Pw;Cy/=Pw;
    // reference surface: Gaussian-beam wavefront (ABCD) through the chief hit; else plane (afocal) / sphere about the centroid
    let mode='sph',rho=0,cxr=Cx,cyr=Cy,pdx=0,pdy=0,ox=Cx,oy=Cy,entry=false;
    if(ch&&ch.x!==undefined){ox=ch.x;oy=ch.y;pdx=ch.dx;pdy=ch.dy;const Rr=ch.Rt;
      if(!isFinite(Rr)||Math.abs(Rr)>1e5)mode='plane';else{rho=Math.abs(Rr);cxr=ox-Rr*pdx;cyr=oy-Rr*pdy;}}
    else{let mdx=0,mdy=0;for(const q of sub){mdx+=q.I*q.dx;mdy+=q.I*q.dy;}const ml=Math.hypot(mdx,mdy)||1;pdx=mdx/ml;pdy=mdy/ml;
      let a2=0;for(const q of sub){const t=Math.asin(clamp(q.dx*pdy-q.dy*pdx,-1,1));a2+=q.I*t*t;}
      if(Math.sqrt(a2/Pw)<2e-4)mode='plane';else{for(const q of sub)rho+=Math.hypot(q.px-Cx,q.py-Cy);rho/=sub.length;entry=true;}}
    const opd=[];let sw=0,sm=0;
    for(const q of sub){let s_;
      if(mode==='plane'){const den=q.dx*pdx+q.dy*pdy;if(Math.abs(den)<1e-9)continue;s_=((ox-q.x)*pdx+(oy-q.y)*pdy)/den;}
      else{const vx=q.x-cxr,vy=q.y-cyr,b=q.dx*vx+q.dy*vy,cc=vx*vx+vy*vy-rho*rho,disc=b*b-cc;if(disc<0)continue;const r1=-b-Math.sqrt(disc),r2=-b+Math.sqrt(disc);s_=entry?r1:(Math.abs(r1)<Math.abs(r2)?r1:r2);}
      const v=q.opl+q.n*s_;opd.push([q.pu,v,q.I]);sw+=q.I;sm+=q.I*v;}
    if(opd.length){const m=sm/sw,lm=h0.lam*1e-6;let v2=0,mn=1e9,mxv=-1e9;o.opd=opd.map(q=>{const w=(q[1]-m)/lm;v2+=q[2]*w*w;mn=Math.min(mn,w);mxv=Math.max(mxv,w);return [q[0],w];});o.opdRms=Math.sqrt(v2/sw);o.opdPV=mxv-mn;o.lamOpd=h0.lam;}
  }
  return o;
}

/* ---------- metrics / optimisation helpers ---------- */
function metricValue(sc,spec,st){
  st=st||traceScene(sc);const el=sc.elements.find(e=>e.id===spec.det);if(!el)return NaN;
  const s=detStats(st,el,sc.settings);
  switch(spec.kind){
    case 'rms':return s.empty?1e3:s.rms;
    case 'w':return s.empty?1e3:s.w;
    case 'wabcd':return s.wabcd===undefined?1e3:s.wabcd;
    case 'fiber':return s.fiber===undefined?0:s.fiber;
    case 'power':return s.P;
    case 'wfe':return s.opdRms===undefined?1e3:s.opdRms;
    case 'peak':return s.peak||0;
  }
  return NaN;
}
function meritOf(v,spec){if(!isFinite(v))return 1e9;if(spec.goal==='max')return -v;if(spec.goal==='target')return Math.abs(v-spec.target);return v;}
function setVar(sc,id,key,val){const el=sc.elements.find(e=>e.id===id);if(!el)return;if(key==='x'||key==='y'||key==='rot')el[key]=val;else if(key.startsWith('rows.')){const [,i,f]=key.split('.');el.p.rows[+i][f]=val;}else el.p[key]=val;}
function getVar(sc,id,key){const el=sc.elements.find(e=>e.id===id);if(!el)return NaN;if(key==='x'||key==='y'||key==='rot')return el[key];if(key.startsWith('rows.')){const [,i,f]=key.split('.');return el.p.rows[+i][f];}return el.p[key];}

/* ---------- plotting ---------- */
function niceStep(range,n){const raw=range/n,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return (f<1.5?1:f<3?2:f<7?5:10)*p;}
function themeColors(){const light=document.body.classList.contains('light');return light?{bg:'#fff',fg:'#223',grid:'#dde3ee',mut:'#667'}:{bg:'#0b111c',fg:'#cfd9ec',grid:'#1e2a40',mut:'#7f8fb0'};}
function setupCanvas(cv){const dpr=window.devicePixelRatio||1,w=cv.clientWidth,hh=cv.clientHeight;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(hh*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(hh*dpr);}const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return {c,w,h:hh};}
function drawPlot(cv,o){
  if(!cv)return;
  const {c,w,h:H}=setupCanvas(cv),T=themeColors();c.clearRect(0,0,w,H);c.fillStyle=T.bg;c.fillRect(0,0,w,H);
  const ml=46,mr=8,mt=16,mb=28,pw=w-ml-mr,ph=H-mt-mb;
  let x0=1e30,x1=-1e30,y0=1e30,y1=-1e30;
  for(const s of o.series)for(let i=0;i<s.x.length;i++){if(!isFinite(s.y[i])||!isFinite(s.x[i]))continue;x0=Math.min(x0,s.x[i]);x1=Math.max(x1,s.x[i]);y0=Math.min(y0,s.y[i]);y1=Math.max(y1,s.y[i]);}
  if(!(x1>x0)){x0=0;x1=1;}if(!(y1>y0)){y0-=1;y1+=1;}
  if(o.ymin0)y0=Math.min(0,y0);if(o.xmin!==undefined)x0=o.xmin;if(o.xmax!==undefined)x1=o.xmax;
  const pad=(y1-y0)*0.06;if(!o.ymin0)y0-=pad;y1+=pad;
  const X=v=>ml+(v-x0)/(x1-x0)*pw,Y=v=>mt+ph-(v-y0)/(y1-y0)*ph;
  c.font='10px system-ui,sans-serif';c.lineWidth=1;c.strokeStyle=T.grid;c.fillStyle=T.mut;
  const sx=niceStep(x1-x0,Math.max(2,Math.floor(pw/62))),sy=niceStep(y1-y0,Math.max(2,Math.floor(ph/34)));
  c.textAlign='center';for(let v=Math.ceil(x0/sx)*sx;v<=x1+1e-9;v+=sx){const px=X(v);c.beginPath();c.moveTo(px,mt);c.lineTo(px,mt+ph);c.stroke();c.fillText(fmt(v,3),px,H-mb+12);}
  c.textAlign='right';for(let v=Math.ceil(y0/sy)*sy;v<=y1+1e-9;v+=sy){const py=Y(v);c.beginPath();c.moveTo(ml,py);c.lineTo(ml+pw,py);c.stroke();c.fillText(fmt(v,3),ml-4,py+3);}
  c.strokeStyle=T.mut;c.strokeRect(ml,mt,pw,ph);
  c.save();c.beginPath();c.rect(ml,mt,pw,ph);c.clip();
  for(const vl of o.vlines||[]){const px=X(vl.x);c.strokeStyle=vl.color||'rgba(255,200,100,.5)';c.setLineDash([3,3]);c.beginPath();c.moveTo(px,mt);c.lineTo(px,mt+ph);c.stroke();c.setLineDash([]);if(vl.label){c.fillStyle=vl.color||T.mut;c.save();c.translate(px+3,mt+6);c.rotate(Math.PI/2);c.textAlign='left';c.fillText(vl.label,0,0);c.restore();}}
  for(const s of o.series){c.strokeStyle=s.color||'#4cc2ff';c.fillStyle=s.color||'#4cc2ff';c.lineWidth=s.lw||1.6;
    if(s.points){for(let i=0;i<s.x.length;i++){if(!isFinite(s.y[i]))continue;c.beginPath();c.arc(X(s.x[i]),Y(s.y[i]),s.r||2.2,0,6.283);c.fill();}}
    else{c.beginPath();let first=true;for(let i=0;i<s.x.length;i++){if(!isFinite(s.y[i])){first=true;continue;}const px=X(s.x[i]),py=Y(s.y[i]);if(first){c.moveTo(px,py);first=false;}else c.lineTo(px,py);}
      if(s.dash)c.setLineDash(s.dash);c.stroke();c.setLineDash([]);
      if(s.fill){c.lineTo(X(s.x[s.x.length-1]),Y(Math.max(y0,0)));c.lineTo(X(s.x[0]),Y(Math.max(y0,0)));c.globalAlpha=.18;c.fill();c.globalAlpha=1;}}}
  c.restore();
  c.fillStyle=T.fg;c.textAlign='center';if(o.xlabel)c.fillText(o.xlabel,ml+pw/2,H-2);
  if(o.ylabel){c.save();c.translate(10,mt+ph/2);c.rotate(-Math.PI/2);c.fillText(o.ylabel,0,0);c.restore();}
  c.textAlign='left';if(o.title){c.fillStyle=T.fg;c.fillText(o.title,ml+4,11);}
  let lx=ml+pw-4;c.textAlign='right';for(const s of [...o.series].reverse()){if(!s.label)continue;c.fillStyle=s.color;c.fillText(s.label,lx,11);lx-=c.measureText(s.label).width+10;}
}
const CMAP=[[0,0,4],[40,11,84],[101,21,110],[159,42,99],[212,72,66],[245,125,21],[250,193,39],[252,255,164]];
function cmap(t){t=clamp(t,0,1)*(CMAP.length-1);const i=Math.min(CMAP.length-2,Math.floor(t)),f=t-i,a=CMAP[i],b=CMAP[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];}
function drawBeamImage(cv,s){
  if(!cv)return;
  const {c,w,h:H}=setupCanvas(cv);c.fillStyle='#000';c.fillRect(0,0,w,H);if(!s||(!s.rings&&!s.profY))return;
  const N=110,tmp=document.createElement('canvas');tmp.width=tmp.height=N;const tc=tmp.getContext('2d'),im=tc.createImageData(N,N);let mx=0;
  if(s.rings)for(const v of s.rings)mx=Math.max(mx,v);else for(const v of s.profY)mx=Math.max(mx,v);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+0.5)/N*2-1,y=(j+0.5)/N*2-1;let v;
    if(s.rings){const r=Math.hypot(x,y);if(r>=1){v=0;}else{const f=r*s.rings.length-0.5,k=clamp(Math.floor(f),0,s.rings.length-2),t=clamp(f-k,0,1);v=s.rings[k]*(1-t)+s.rings[k+1]*t;}}
    else{const k=clamp(Math.floor((x+1)/2*s.profY.length),0,s.profY.length-1);v=s.profY[k]*Math.exp(-y*y*4);}
    const col=cmap(mx>0?Math.sqrt(v/mx):0),p=(j*N+i)*4;im.data[p]=col[0];im.data[p+1]=col[1];im.data[p+2]=col[2];im.data[p+3]=255;}
  tc.putImageData(im,0,0);const sz=Math.min(w,H);c.imageSmoothingEnabled=true;c.drawImage(tmp,(w-sz)/2,(H-sz)/2,sz,sz);
}

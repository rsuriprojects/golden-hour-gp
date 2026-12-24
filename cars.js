// Car bodies, built from lofted cross-sections. They face +z.
'use strict';
const CARS=[
 {name:'Marlin',desc:'Balanced all-rounder',paint:0xe8391f,trim:0xfff3e0,wing:1,top:63,acc:21,grip:35,st:[.78,.78,.78]},
 {name:'Heron',desc:'Sticks to every corner',paint:0x0f9c98,trim:0xffd23f,wing:2,top:61,acc:22,grip:39,st:[.64,.86,.96]},
 {name:'Barracuda',desc:'Fastest on the straights',paint:0xffb70f,trim:0x1c2b30,wing:0,top:66,acc:20,grip:32.5,st:[.96,.7,.62]}];
const RIVALS=[['Vega',0x2f5d9a,0xfff3e0,1],['Okoro',0xf4efe4,0xe2452f,2],['Lindqvist',0x7a2f6b,0xffd23f,0],['Tanaka',0x20282c,0xff7a3c,2],['Moreau',0x7fae3c,0x1c2b30,1]];
function buildCar(env,paint,trim,wing,lit){
 const g=new THREE.Group,body=new THREE.Group;g.add(body);
 const pb=new Batch,dk=new Batch,gl=new Batch,lt=new Batch;
 const loft=(b,st,cross,col,caps=true)=>{const R=st.map(s=>cross(s).map(p=>new V3(p[0],p[1],s[0])));for(let i=0;i<R.length-1;i++)for(let k=0;k<R[0].length-1;k++)b.quad(R[i][k],R[i+1][k],R[i+1][k+1],R[i][k+1],typeof col==='function'?col(i,k):col);
  if(caps)for(const[r,f]of[[R[0],0],[R[R.length-1],1]]){const n=r.length;for(let k=0;k<(n>>1);k++){const q=[r[k],r[k+1],r[n-2-k],r[n-1-k]];f?b.quad(q[0],q[3],q[2],q[1],col):b.quad(...q,col)}}};
 // main hull, listed from left to right over the top
 const hull=([z,w,b,t,sh=.9])=>{const h=[[w*.8,b],[w*.97,b+.1],[w,b+(t-b)*.5],[w*.97,t-.1],[w*sh,t-.02],[w*.52,t+.015],[w*.2,t+.02]];return[...h,...h.slice().reverse().map(p=>[-p[0],p[1]])]};
 loft(pb,[[-2.2,.88,.5,.86],[-2.12,.98,.4,.94],[-1.75,1.06,.24,1.0],[-1.34,1.09,.2,1.01],[-.85,1.04,.2,.92],[-.3,.95,.2,.84],[.4,.94,.2,.81],[.92,1.02,.2,.84],[1.36,1.05,.2,.83],[1.8,.99,.2,.69],[2.12,.86,.22,.52],[2.3,.64,.26,.41]],hull,paint,true);
 // glasshouse and painted roof
 const cab=([z,wb,y0,wr,y1])=>{const h=[[wb,y0],[wr,y1-.04],[wr*.7,y1]];return[...h,...h.slice().reverse().map(p=>[-p[0],p[1]])]};
 loft(gl,[[-1.65,.6,.9,.5,.97],[-.85,.74,.84,.56,1.2],[-.15,.77,.78,.58,1.27],[.35,.77,.76,.56,1.2],[1.15,.72,.72,.62,.8]],cab,0x10181c);
 loft(pb,[[-.95,.6,1.13,.5,1.2],[-.7,.63,1.19,.52,1.255],[-.15,.63,1.23,.53,1.295],[.22,.62,1.19,.52,1.25]],cab,paint);
 for(const s of[-1,1]){dk.add(box(.05,.4,.06),0x15181a,T(s*.68,1.0,.72,0,1,1,1,-1.0,s*.3));dk.add(box(.3,.03,.05),0x15181a,T(s*.86,.98,.62));pb.add(box(.22,.13,.14),paint,T(s*1.02,1.02,.6));
  // intakes, skirts, arches
  dk.add(box(.06,.17,.42),0x121416,T(s*1.0,.66,-.72,s*.14,1,1,1,.3));dk.add(box(.1,.1,1.9),0x15181a,T(s*.95,.2,.02));
  for(const z of[1.36,-1.34])dk.add(cyl(.425,.425,.12,24),0x0c0d0e,T(s*(z<0?1.035:.995),.37,z,0,1,1,1,0,Math.PI/2));
  // lamps
  lt.add(box(.36,.05,.1),0xfff2cf,T(s*.6,.585,1.93,s*.32,1,1,1,.35));lt.add(box(.1,.05,.1),0xfff2cf,T(s*.78,.63,1.8,s*.6));
  for(const u of[.32,.5])dk.add(cyl(.06,.06,.12,14),0x5d5b57,T(s*u*.95,.36,-2.2,0,1,1,1,Math.PI/2));
  pb.add(box(.05,.34,.6),paint,T(s*.86,1.0,-1.88,0,1,1,1,.2,-s*.2))}
 pb.add(box(1.8,.012,.02),paint,T(0,.8,-2.2));
 // rear panel, diffuser, splitter, stripes
 dk.add(box(1.66,.26,.08),0x0f1112,T(0,.72,-2.18));dk.add(box(1.5,.22,.3),0x15181a,T(0,.32,-2.08,0,1,1,1,-.35));for(let k=-3;k<=3;k++)dk.add(box(.03,.24,.36),0x0a0b0c,T(k*.19,.28,-2.14));
 dk.add(box(1.5,.05,.4),0x15181a,T(0,.2,2.12));dk.add(box(.9,.1,.1),0x0c0d0e,T(0,.33,2.26));
 for(let k=0;k<4;k++)dk.add(box(.95-k*.06,.02,.1),0x0f1112,T(0,1.02-k*.012,-1.35-k*.16,0,1,1,1,.3));
 for(const s of[-1,1]){loft(pb,[[-.6,0,0,0,0],[-.12,0,0,0,0]],([z])=>{const y=z<0?1.275:1.275;return[[s*.2+.09,y+(z<-.3?0:.03)],[s*.2-.09,y+(z<-.3?0:.03)]]},trim,false);pb.quad(new V3(s*.2+.09,.835,1.18),new V3(s*.2-.09,.835,1.18),new V3(s*.16-.07,.53,2.1),new V3(s*.16+.07,.53,2.1),trim)}
 if(wing){const y=wing===2?1.42:1.2;pb.add(box(1.86,.05,.36),wing===2?trim:paint,T(0,y,-2.02,0,1,1,1,-.12));for(const s of[-1,1]){dk.add(box(.05,y-.92,.2),0x15181a,T(s*.55,(y+.92)/2,-1.98));pb.add(box(.04,.24,.44),trim,T(s*.94,y,-2.02))}}
 else pb.add(box(1.6,.05,.24),paint,T(0,1.01,-2.1,0,1,1,1,-.35));
 const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,envMap:env,...o}),mk=(b,m,c)=>{const o=new THREE.Mesh(c?crease(b.geo(),c):b.geo(),m);o.castShadow=true;body.add(o);return o};
 mk(pb,std({metalness:.25,roughness:.24,envMapIntensity:.95}),36);mk(dk,std({metalness:.2,roughness:.6,envMapIntensity:.6}));mk(gl,std({metalness:.6,roughness:.08,envMapIntensity:1.1}),40);
 const L=mk(lt,new THREE.MeshBasicMaterial({vertexColors:true,color:new C3(1.6,1.5,1.3)}));L.castShadow=false;
 const tb=new Batch;tb.add(box(1.6,.055,.05),0xffffff,T(0,.79,-2.22));for(const s of[-1,1]){tb.add(box(.34,.09,.05),0xffffff,T(s*.66,.72,-2.22))}
 const tail=new THREE.Mesh(tb.geo(),new THREE.MeshBasicMaterial({color:new C3(1.1,.06,.03)}));body.add(tail);
 // wheels
 const wb=new Batch;wb.add(cyl(.37,.37,.3,22),0x17181a,T(0,0,0,0,1,1,1,0,Math.PI/2));for(const s of[-1,1]){wb.add(cyl(.27,.27,.02,22),0x2a2c2e,T(s*.15,0,0,0,1,1,1,0,Math.PI/2));for(let k=0;k<5;k++){const a=k/5*6.283;wb.add(box(.03,.25,.075),0xd9d4c8,T(s*.165,Math.cos(a)*.13,Math.sin(a)*.13,0,1,1,1,a))}wb.add(cyl(.055,.055,.05,8),trim,T(s*.165,0,0,0,1,1,1,0,Math.PI/2))}
 const wg=wb.geo(),wm=std({metalness:.3,roughness:.5,envMapIntensity:.6}),wheels=[];for(const z of[1.36,-1.34])for(const s of[-1,1]){const h=new THREE.Group,m=new THREE.Mesh(wg,wm);m.castShadow=true;h.position.set(s*(z>0?.89:.93),.37,z);h.add(m);g.add(h);wheels.push({h,m,front:z>0})}
 // nitro flames
 const fm=new THREE.MeshBasicMaterial({color:new C3(1.1,1.7,3),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),fg=new THREE.ConeGeometry(.13,1.5,10,1,true).rotateX(-Math.PI/2).translate(0,0,-.75),fl=new THREE.Group;for(const s of[-1,1])for(const[q,o]of[[1,0],[.55,1]]){const f=new THREE.Mesh(fg,fm);f.scale.set(q,q,q*(o?1.25:1));f.position.set(s*.41,.36,-2.28);fl.add(f)}fl.visible=false;body.add(fl);
 if(lit){const t=canvasTex(128,256,(x,a,b)=>{for(const s of[.36,.64]){const g=x.createRadialGradient(s*a,b*.98,4,s*a,b*.72,b*.62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(s*a,b*.5);x.scale(.3,1);const e=x.createRadialGradient(0,50,2,0,0,b*.49);e.addColorStop(0,'rgba(255,255,255,.9)');e.addColorStop(.5,'rgba(255,255,255,.28)');e.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=e;x.fillRect(-a*2,-b,a*4,b*2);x.restore()}});const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,15).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,.07,8.8),new THREE.MeshBasicMaterial({map:t,color:new C3(.42,.36,.24),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.renderOrder=2;g.add(m)}
 g.scale.setScalar(1.12);
 return{g,body,wheels,tail,flame:fl};
}

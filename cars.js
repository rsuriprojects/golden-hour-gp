// Car bodies, built from lofted cross-sections. They face +z.
'use strict';
const CARS=[
 {name:'Marlin',desc:'Balanced all-rounder',paint:0xe8391f,trim:0xfff3e0,wing:1,top:63,acc:21,grip:35,st:[.74,.7,.68]},
 {name:'Heron',desc:'Sticks to every corner',paint:0x0f9c98,trim:0xffd23f,wing:2,top:61,acc:22,grip:39,st:[.6,.76,.9]},
 {name:'Barracuda',desc:'Built for the straights',paint:0xffb70f,trim:0x1c2b30,wing:0,top:66,acc:20,grip:32.5,pw:.04,st:[.9,.62,.5]},
 {name:'Grizzly',desc:'Muscle car, huge launch',paint:0x2348a8,trim:0xfff3e0,style:'muscle',top:63.4,acc:25,grip:32.5,pw:.02,st:[.82,1,.5]},
 {name:'Gecko',desc:'Rally hatch, grips and goes',paint:0x5fb52e,trim:0x1a1c1e,style:'hatch',top:60.5,acc:25,grip:40,st:[.5,.94,.95]},
 {name:'Manta',desc:'Hypercar, highest top speed',paint:0x7d2bd0,trim:0x15d6e0,style:'hyper',top:66.6,acc:18.5,grip:31.5,pw:.045,st:[1,.52,.46]},
 {name:'Osprey',desc:'Open-top, the best grip',paint:0xf4f1ea,trim:0xe2452f,style:'open',top:61,acc:22,grip:41.5,st:[.52,.73,1]},
 {name:'Tortuga',desc:'Race truck, somehow quick',paint:0xff7a1c,trim:0x20282c,style:'truck',top:62.5,acc:24,grip:35,pw:.01,st:[.7,.88,.68]},
 // everything maxed, endless nitro. op also keeps its times out of the records
 {name:'Overlord',desc:'Everything maxed, endless nitro',paint:0x0c0c12,trim:0xffbe18,style:'op',op:true,top:94,acc:52,grip:105,st:[1,1,1]}];
const RIVALS=[['Vega',0x2f5d9a,0xfff3e0,1],['Okoro',0xf4efe4,0xe2452f,0,'muscle'],['Lindqvist',0x7a2f6b,0xffd23f,0,'hyper'],['Tanaka',0x20282c,0xff7a3c,2],['Moreau',0x7fae3c,0x1c2b30,1,'hatch']];
// Team names only. The colours are simple two-tone paint jobs, not the teams' real liveries or logos.
const F1=[['McLaren',0xff7a0a,0x1c1d20],['Ferrari',0xd3141f,0xfff3e0],['Red Bull',0x1b2c66,0xf0b81c],['Mercedes',0xb4bec4,0x11a398],['Aston Martin',0x0b6353,0xc9e24b],['Alpine',0x1a78cf,0xf48cc2],['Williams',0x123f9f,0x62c6f5],['Racing Bulls',0xeaeef5,0x2846ba],['Audi',0x33363b,0xe03425],['Haas',0xdfe1e4,0xc4212c],['Cadillac',0x17191c,0xdadde2]];
const CUP=[['Hendrick Motorsports',0x1c52a8,0xffffff],['Joe Gibbs Racing',0x5b2f8c,0xff8c1f],['Team Penske',0xf3cf1a,0x1c2a5e],['23XI Racing',0x1a1c20,0xd92d2d],['Trackhouse Racing',0x1f74d6,0xe8353c],['RFK Racing',0x1d3278,0xf4c20d],['Richard Childress Racing',0x2c2d30,0xf6c71a],['Front Row Motorsports',0xe2482b,0xffffff],['Spire Motorsports',0x0f9591,0xffffff],['Legacy Motor Club',0x4ba7e0,0xe23434],['Wood Brothers Racing',0xece6da,0xc6202f],['Kaulig Racing',0x2f8440,0xffffff],['Haas Factory Team',0xd6dade,0x20242a],['Hyak Motorsports',0x8a49b8,0xffd23f],['Rick Ware Racing',0xff7d1c,0x1c1d20]];
function buildCar(env,paint,trim,wing,lit,kind='gt',num=1,lite=false,style='',hq=false){
 if(kind!=='f1')return buildRoad(env,paint,trim,wing,lit,kind,num,lite,style,hq);
 const g=new THREE.Group,body=new THREE.Group;g.add(body);const pb=new Batch,dk=new Batch,gl=new Batch,lt=new Batch;let wx,wz;
 const loft=(b,st,cross,col,caps=true)=>{const R=st.map(s=>cross(s).map(p=>new V3(p[0],p[1],s[0])));for(let i=0;i<R.length-1;i++)for(let k=0;k<R[0].length-1;k++)b.quad(R[i][k],R[i+1][k],R[i+1][k+1],R[i][k+1],typeof col==='function'?col(i,k):col);
  if(caps)for(const[r,f]of[[R[0],0],[R[R.length-1],1]]){const n=r.length;for(let k=0;k<(n>>1);k++){const q=[r[k],r[k+1],r[n-2-k],r[n-1-k]];f?b.quad(q[0],q[3],q[2],q[1],col):b.quad(...q,col)}}};
 const hull=([z,w,b,t,sh=.9])=>{const h=[[w*.8,b],[w*.97,b+.1],[w,b+(t-b)*.5],[w*.97,t-.1],[w*sh,t-.02],[w*.52,t+.015],[w*.2,t+.02]];return[...h,...h.slice().reverse().map(p=>[-p[0],p[1]])]};
 wx=[.86,.84];wz=[1.72,-1.68];const K=0x111315;
 pb.add(podGeo([[-2.35,.1,.36,.56],[-1.9,.2,.24,.72],[-1,.36,.14,.8],[-.2,.41,.12,.77],[.5,.36,.14,.72],[1.2,.27,.22,.63],[2.0,.18,.25,.48],[2.5,.13,.22,.36],[2.74,.09,.2,.3]],2.8),paint);
 for(const s of[-1,1]){pb.add(podGeo([[-1.85,.08,.2,.36],[-1.3,.2,.16,.5],[-.6,.3,.2,.62],[0,.34,.28,.67],[.45,.32,.36,.68],[.62,.3,.4,.66]],3.4,s*.56),paint);dk.add(box(.5,.19,.03),0x050607,T(s*.57,.53,.672));pb.add(podGeo([[-1.4,.03,.4,.44],[-.5,.05,.46,.54],[.4,.05,.52,.6]],2,s*.87),trim);dk.add(wingGeo(1.7,.18,.03).rotateY(Math.PI/2),K,T(s*.78,.14,-.3))}
 pb.add(podGeo([[-2.25,.03,.6,.72],[-1.4,.1,.7,.95],[-.8,.17,.72,1.14],[-.55,.15,.76,1.17]],2.3),trim);dk.add(cyl(.105,.105,.03,20),0x050607,T(0,1.0,-.52,0,1,1,1,Math.PI/2));pb.add(plate([[-2.2,.72],[-1.0,.95],[-1.15,1.13],[-2.1,1.1]],.014),trim,T(0,0,0));
 dk.add(box(.5,.06,.85),0x0c0d0e,T(0,.76,.02));dk.add(new THREE.SphereGeometry(.165,18,14),0xf4efe4,T(0,.93,-.12,0,1,1.05,1.15));dk.add(new THREE.SphereGeometry(.172,16,6,.35,Math.PI-.7,1.2,.5),0x0a0c0e,T(0,.93,-.12,0,1,1.05,1.17));dk.add(box(.26,.08,.1),0x111111,T(0,.95,.03));
 dk.add(new THREE.TorusGeometry(.31,.034,10,24,Math.PI).rotateX(Math.PI/2),0x1a1b1d,T(0,1.09,-.12,0,1,1,1.75));dk.add(cyl(.03,.045,.44,6),0x1a1b1d,T(0,.9,.52,0,1,1,1,.35));for(const s of[-1,1])dk.add(box(.05,.36,.07),0x1a1b1d,T(s*.31,.94,-.14));
 dk.add(box(1.62,.05,3.1),0x141517,T(0,.11,-.35));dk.add(box(1.1,.26,.4),0x141517,T(0,.26,-2.2,0,1,1,1,-.4));for(let k=-2;k<=2;k++)dk.add(box(.03,.26,.42),0x0a0b0c,T(k*.22,.26,-2.26));dk.add(cyl(.07,.07,.2,10),0x77746e,T(0,.6,-2.4,0,1,1,1,Math.PI/2));
 for(const[y,z,c,a,q]of[[.15,2.6,.34,0,trim],[.21,2.42,.2,-.22,paint],[.29,2.27,.15,-.42,trim]])pb.add(wingGeo(1.88,c,.03,-.02),q,T(0,y,z,0,1,1,1,a));
 for(const s of[-1,1]){pb.add(plate([[2.12,.1],[2.82,.1],[2.76,.26],[2.3,.4],[2.12,.4]],.016),paint,T(s*.95,0,0));pb.add(plate([[-2.8,.5],[-2.24,.5],[-2.2,1.14],[-2.8,1.2]],.018),paint,T(s*.78,0,0));dk.add(plate([[-2.5,.5],[-2.34,.5],[-2.4,1.0],[-2.52,1.0]],.02),K,T(s*.12,0,0));
  for(const[z,x]of[[1.72,.52],[-1.68,.5]])for(const y of[.32,.5])for(const e of[-1,1])dk.add(cyl(.014,.017,.66,7),K,T(s*x,y,z+e*.13,e*s*.28,1,1,1,0,Math.PI/2));dk.add(new THREE.SphereGeometry(.075,12,8),K,T(s*.62,.86,.42,0,1.2,.7,.6));dk.add(cyl(.008,.008,.3,5),K,T(s*.5,.8,.42,0,1,1,1,0,1.1))}
 pb.add(wingGeo(1.54,.32,.045,-.02),trim,T(0,1.03,-2.44,0,1,1,1,-.14));pb.add(wingGeo(1.54,.2,.035,-.02),paint,T(0,1.15,-2.68,0,1,1,1,-.55));lt.add(box(.02,.02,.02),0xffffff,T(0,.3,0));
 const tb=new Batch;tb.add(box(.12,.22,.05),0xffffff,T(0,.42,-2.5));for(const s of[-1,1])tb.add(box(.05,.3,.04),0xffffff,T(s*.78,.9,-2.77));
 finishCar(env,{g,body,dk,pb,lt,tb,wz,trim,lit,lite,kind,wr:.37,wx,fx:.41,fy:.36,fz:-2.28});return g.userData.car}
// everything both kinds of car share: loose parts, lamps, wheels with brakes, nitro flames and headlight glow
function finishCar(env,at){const o=at,{g,body,dk,pb,lt,tb,wz,trim,lit,lite,kind,wx,wr}=o;
 const std=q=>new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,envMap:env,...q}),mk=(b,m,c)=>{const q=new THREE.Mesh(c?crease(b.geo(),c):b.geo(),m);q.castShadow=true;body.add(q);return q};
 if(pb.p.length)mk(pb,std({metalness:.28,roughness:.27,envMapIntensity:1}),kind==='f1'?48:0);const dm=mk(dk,std({metalness:.35,roughness:.5,envMapIntensity:.7}));dm.castShadow=!lite||kind==='f1';
 const L=mk(lt,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,color:new C3(1.6,1.5,1.3)}));L.castShadow=false;
 const tail=new THREE.Mesh(tb.geo(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:new C3(1.1,.06,.03)}));body.add(tail);
 const wb=new Batch;wheelGeo(wb,lite,trim,kind);const wg=wb.geo(),wm=std({metalness:.45,roughness:.42,envMapIntensity:.8}),wheels=[],cb=new Batch;cb.add(box(.07,.12,.21),0xc8281e,T(.055,.0,-.165,0,1,1,1,0));const cg=cb.geo(),cm=std({metalness:.2,roughness:.4});
 for(const z of wz)for(const s of[-1,1]){const h=new THREE.Group,m=new THREE.Mesh(wg,wm);m.castShadow=!lite||kind==='f1';m.scale.x=s;h.position.set(s*(z>0?wx[0]:wx[1]),wr,z);const k=wr/.37;h.scale.set(kind==='f1'?(z>0?1.05:1.3):k,k,k);h.add(m);if(!lite&&kind!=='f1'){const c=new THREE.Mesh(cg,cm);c.scale.x=s;h.add(c)}g.add(h);wheels.push({h,m,front:z>0})}
 // nitro flames
 const fm=new THREE.MeshBasicMaterial({color:new C3(.16,.62,2.3),transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),fg=new THREE.ConeGeometry(.16,1.45,10,1,true).rotateX(-Math.PI/2).translate(0,0,-.8),fl=new THREE.Group;for(const s of[-1,1])for(const[q,o]of[[1,0],[.55,1]]){const f=new THREE.Mesh(fg,fm);f.scale.set(q,q,q*(o?1.25:1));f.position.set(s*at.fx,at.fy,at.fz);fl.add(f)}fl.visible=false;body.add(fl);
 if(lit){const t=canvasTex(128,256,(x,a,b)=>{for(const s of[.36,.64]){const g=x.createRadialGradient(s*a,b*.98,4,s*a,b*.72,b*.62);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.4,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(s*a,b*.5);x.scale(.3,1);const e=x.createRadialGradient(0,50,2,0,0,b*.49);e.addColorStop(0,'rgba(255,255,255,.9)');e.addColorStop(.5,'rgba(255,255,255,.28)');e.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=e;x.fillRect(-a*2,-b,a*4,b*2);x.restore()}});const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,15).rotateX(-Math.PI/2).rotateY(Math.PI).translate(0,.07,8.8),new THREE.MeshBasicMaterial({map:t,color:new C3(.42,.36,.24),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.renderOrder=2;g.add(m)}
 g.scale.setScalar(1.12);g.userData.car={g,body,wheels,tail,flame:fl}}

// A car close to the lens is thinned out dot by dot. That needs no other shader, so it can never make the game wait.
function thin(m,u){m.onBeforeCompile=q=>{q.uniforms.see=u;q.fragmentShader='uniform float see;\n'+q.fragmentShader.replace('#include <clipping_planes_fragment>','if(see<.99){vec2 b=mod(floor(gl_FragCoord.xy),4.);float a=mod(b.x,2.)*2.+mod(b.y,2.)*3.-mod(b.x,2.)*mod(b.y,2.)*4.,c=floor(b.x*.5)*2.+floor(b.y*.5)*3.-floor(b.x*.5)*floor(b.y*.5)*4.;if((a*4.+c+.5)/16.>see)discard;}\n#include <clipping_planes_fragment>')};m.customProgramCacheKey=()=>'thin'}

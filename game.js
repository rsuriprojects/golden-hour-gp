// Race rules, driving model, rivals, camera, controls and screens.
'use strict';
{
const $=i=>document.getElementById(i),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// What makes each mode different: field size, cars, brakes, boost, drafting and how fast the rivals are
const MODES=[
 {id:'gt',name:'Street',n:6,slot:5,tracks:[0,1,3,4],ease:[1,1,1],hard:{0:1.068,1:1.165,3:1.07,4:1.03},pedal:'Drift',extra:'Nitro',drift:true,brk:26,bTop:1.25,bAcc:2,use:.3,towR:24,towT:1.05,aiTop:64,cap:65.5,cp:.9,ct:.05,cx:.01,ctm:.15,aiG:1,aiAcc:20,avg:52,pitch:1,tip:'Hold Drift in turns to fill nitro.'},
 {id:'f1',name:'F1',n:11,slot:7,tracks:[0,1,3,4],pedal:'Brake',extra:'Boost',teams:F1,spec:{top:80,acc:29,grip:50},brk:46,bTop:1.13,bAcc:1.6,use:.28,towR:34,towT:1.06,aiTop:81,cap:81.5,cp:.95,ct:.03,cx:.005,ctm:.06,aiG:1.42,aiAcc:28,avg:64,pitch:1.95,ease:[1,.993,1.018],tip:'Brake for tight turns to fill boost.'},
 {id:'stock',name:'NASCAR',n:12,slot:9,tracks:[2],pedal:'Brake',extra:'Push',teams:CUP,spec:{top:71,acc:19,grip:43},brk:24,bTop:1.09,bAcc:1.5,use:.24,towR:42,towT:1.05,aiTop:72,aiG:1.18,aiAcc:19,avg:69,pitch:.74,ease:[1,.993,.976],roll:30,floor:2,tip:'Follow close behind cars to fill push.'}];
const ord=n=>n+([,'st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th'),mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let MD=MODES[0],LAPS=3;
// a mouse or trackpad means a computer: show the keys on the controls
const PC=matchMedia('(hover:hover) and (pointer:fine)').matches;document.body.classList.toggle('pc',PC);
const store={get(){try{return JSON.parse(localStorage.getItem('ghgp')||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem('ghgp',JSON.stringify(o))}catch(e){}}};
const save=Object.assign({car:0,diff:1,track:0,music:true,sfx:true,best:{},seen:false},store.get());
save.car=clamp(save.car|0,0,CARS.length-1);save.diff=clamp(save.diff|0,0,2);save.track=clamp(save.track|0,0,TRACKS.length-1);if(!save.times){const o=save.bests||[save.best||{}];save.times={gt0:o[0]||{},gt1:o[1]||{}}}delete save.best;delete save.bests;save.team=Object.assign({f1:0,stock:0},save.team);
save.mode=clamp(save.mode|0,0,MODES.length-1);MD=MODES[save.mode];if(!MD.tracks.includes(save.track))save.track=MD.tracks[0];const best=()=>save.times[MD.id+save.track]||(save.times[MD.id+save.track]={});
// Rivals adapt to the player. Each mode has its own level x: 0, 1 and 2 are the old Easy, Normal and Hard,
// and it can slide anywhere from -1 to 20. DIFF holds the anchors that it slides between.
// version 9 sold cars for coins and kept them in another order; put its saves back
if(Array.isArray(save.own)){save.car=Math.max(0,CARS.findIndex(c=>c.name===['Marlin','Gecko','Tortuga','Heron','Grizzly','Barracuda','Osprey','Manta','Overlord'][save.car]))}for(const k of['own','coins','up'])delete save[k];
const DIFF=[{ai:.94,help:.55,pull:.06,err:.16,nit:.5,agg:.2},{ai:1.005,help:.32,pull:.06,err:.07,nit:.85,agg:.6},{ai:1.04,help:.12,pull:.035,err:.02,nit:1.1,agg:1}];
if(!save.skill)save.skill={};for(const m of MODES)if(!save.skill[m.id])save.skill[m.id]={x:Math.max(save.diff,m.floor??-1),n:0};
const paceAt=x=>{const P=i=>DIFF[i].ai*(MD.ease?MD.ease[i]:1)*(i===2&&MD.hard?MD.hard[save.track]||1:1);return x<=0?P(0)+x*.06:x<=1?lerp(P(0),P(1),x):x<=2?lerp(P(1),P(2),x-1):P(2)+(x-2)*(MD.roll?.03:.055)+(MD.roll?Math.max(0,x-4)*.02:0)};
const tune=(x=save.skill[MD.id].x)=>{const k=clamp(x,0,2),i=k<1?0:1,o={};for(const n in DIFF[0])o[n]=lerp(DIFF[i][n],DIFF[i+1][n],k-i);o.ai=paceAt(x);o.x=x;o.nit+=clamp((x-2)*.08,0,.9);return o};
const shown=x=>Math.round(1+(x+1)/5*98);
let LV=tune(),moved=0;
// Online race, or null. Set by lobby.js: {cars, host, x, clock(), left(), send(states), over(), lost}
// Each car belongs to one player's device, which moves it and tells the others: people drive themselves, the host moves the bots.
let ON=null,BV=LV,sent=0;
// After a race: how far ahead or behind the best rival was the player, and in which place?
function learn(){
 moved=0;if(me.spec.op||ON||SP||PR)return;const sk=save.skill[MD.id],n=cars.length,was=shown(sk.x),full=LAPS*tr.L;let bestT=1e9;
 for(const c of cars)if(c!==me)bestT=Math.min(bestT,c.fin||time*full/Math.max(1,c.prog));
 const lead=(bestT-me.fin)/me.fin,slope=Math.max(.015,paceAt(sk.x+.5)-paceAt(sk.x-.5)),place=standing().indexOf(me),want=(n-1)*.2;
 let d=.55*(lead+.002)/slope+.35*(want-place)/(n-1);d*=sk.n<3?1.5:1;d=clamp(d,-.6,lead>.02?1:.6);if(place===0)d=Math.max(d,.04);if(place===n-1)d=Math.min(d,-.04);
 sk.x=clamp(sk.x+d,MD.floor??-1,20);// NASCAR never drops below the old Hard
 sk.n++;moved=shown(sk.x)-was}
const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
const die=m=>{$('load').hidden=false;$('load').style.opacity=1;$('lmsg').textContent=m;$('lbar').parentNode.hidden=true};

let R,scene,cam,W,tr,cars=[],me,state='menu',time=0,clock=0,count=0,paused=false,camS={yaw:0,x:0,y:0,z:0,shake:0,fov:60},portrait=true;
const mkInp=()=>({l:0,r:0,pad:0,padOn:false,drift:false,nitro:false}),inp=mkInp();
// A view is one player's share of the screen: their car, camera state, controls and readouts. Solo has one, split screen two.
const mkView=(el,ip,cs)=>({c:null,el,inp:ip,cs,mt:0,last:{},q:id=>el.querySelector('#'+id)}),P1=mkView($('hud'),inp,camS);
let PR=false;// practice: one car, endless laps, and a ghost to chase
let VW=[P1],V=null,SP=null;const viewOf=c=>VW.find(v=>v.c===c),drivers=()=>VW.map(v=>v.c);

function init(){
 if(!window.THREE)return die('The 3D library did not load. Check your connection and reopen the game.');
 try{R=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'})}catch(e){return die('This browser could not start 3D graphics. Try opening the game in Safari or Chrome.')}
 R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();die('The phone paused the graphics. Tap to reload.');$('load').onclick=()=>location.reload()});
 scene=new THREE.Scene;cam=new THREE.PerspectiveCamera(60,1,.4,3200);scene.add(cam);
 $('lbar').style.width='35%';
 const go=f=>{let n=0;const g=()=>n++||f();try{Promise.all(['italic 800 58px','italic 600 20px'].map(k=>document.fonts.load(k+' "Barlow Condensed"'))).then(g,g)}catch(e){g()}setTimeout(g,1800)};
 go(()=>{fx();field();world();requestAnimationFrame(loop);window.game.ready=true});
}
// build the chosen circuit, dropping the one before it
function world(){if(W){for(const c of cars)if(c.m){dropModel(c)}W.dispose()}W=makeWorld(R,scene,TRACKS[save.track]);tr=W.tr;W.live=()=>state!=='menu'&&!paused;R.toneMappingExposure=W.def.expo;if(!post)post=makePost(R);$('lbar').style.width='90%';saver();drawMapBase();menu();size();cam.updateMatrixWorld();warm();$('load').style.opacity=0;setTimeout(()=>{if(!building)$('load').hidden=true},500)}
let building=false;
function field(){for(const c of cars.slice(MD.n))if(c.m)dropModel(c);cars.length=Math.min(cars.length,MD.n);while(cars.length<MD.n)cars.push({id:cars.length});for(const c of cars){if(c.m)dropModel(c);c.team=undefined}me=P1.c=cars[0];me.ctl=inp;me.cs=camS;Snd.pitch=MD.pitch}
function chooseMode(i){if(i===save.mode||building)return;save.mode=i;MD=MODES[i];field();const t=MD.tracks.includes(save.track)?save.track:MD.tracks[save.road&&MD.tracks.includes(save.road)?MD.tracks.indexOf(save.road):0];if(t!==save.track)chooseTrack(t);else menu()}
function chooseTrack(i){if(i===save.track||building)return;building=true;save.track=i;if(!TRACKS[i].oval)save.road=i;$('lmsg').textContent='Loading '+TRACKS[i].name;$('lbar').style.width='30%';$('load').hidden=false;$('load').style.opacity=1;trackUi();setTimeout(()=>{building=false;world()},120)}
function trackUi(){[...$('mode').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===save.mode));$('trk').hidden=MD.tracks.length<2;$('trk').className='seg '+(MD.tracks.length>3?'four':MD.tracks.length>2?'three':'two');$('trk').replaceChildren(...MD.tracks.map(i=>{const b=document.createElement('button');b.textContent=TRACKS[i].name;b.setAttribute('aria-pressed',i===save.track);b.onclick=()=>chooseTrack(i);return b}));$('sub').textContent=MD.tracks.length<2?TRACKS[save.track].name:TRACKS[save.track].tag}
/* ---------- size and automatic quality ---------- */
// graphics setting: 0 battery saver, 1 normal, 2 fancy. It only ever changes when the player asks, never by itself in a race
let post=null;save.gfx=[0,1,2].includes(save.gfx)?save.gfx:save.saver?0:1;delete save.fancy;delete save.saver;const fancy=()=>!!(post&&post.ok&&!SP&&save.gfx===2),look=()=>LOOKS[W.def.lava?'lava':W.def.city?'city':W.def.snow?'snow':W.def.oval?'desert':'sunset'];
function fancyUi(){[...$('gfx').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===save.gfx));$('gsay').textContent=['Coolest phone and longest battery. Runs at 30 frames a second.','Smooth at 60 frames a second. Best for most phones.','Adds glow, movie colors and real reflections. Uses more battery.'][save.gfx]}
let tier=0,still=false;const TIERS=[1.5,1.3,1.1,.95];
function size(){const w=innerWidth,h=innerHeight;if(!w||!h)return;portrait=h>w;R.setPixelRatio(Math.min(devicePixelRatio||1,save.gfx?TIERS[tier]:Math.min(1.1,TIERS[tier])));still=false;R.setSize(w,h,false);if(post&&post.ok){fancy()?post.size(w*R.getPixelRatio(),h*R.getPixelRatio()):post.free()}fancyUi();cam.aspect=w/h;cam.updateProjectionMatrix();if(SP)share()}
// A phone that struggles gets a slightly less sharp picture, but only between races: remaking the picture buffers takes time too.
let fA=0,fN=0,wish=0;
function quality(ms){if(!save.gfx||state!=='race'||paused||ms>200)return;fA+=ms;if(++fN<240)return;const a=fA/fN;fA=fN=0;if(a>19.5)wish=Math.min(TIERS.length-1,Math.max(wish,tier+(a>28?2:1)))}
// Draw everything once, hidden things included, so that every shader and picture is ready before anybody drives.
let cold=true;
function warm(){cold=false;const was=[];scene.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});const g=R.getContext(),px=new Uint8Array(4),ready=()=>{g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px)};
 if(fancy()){mirror(true);if(!post.render(scene,cam,look()))R.render(scene,cam)}else R.render(scene,cam);ready();for(const[o,v,f]of was){o.visible=v;o.frustumCulled=f}R.setRenderTarget(null);draw();prev=performance.now()}

/* ---------- effects ---------- */
let parts,pi=0,skid,si=0,streak;const PN=260,SN=700,PD=[];
function fx(){
 const g=new THREE.BufferGeometry,a=(n,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(PN*s),s).setUsage(THREE.DynamicDrawUsage));a('position',3);a('color',4);a('size',1);
 parts=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800}},vertexShader:'attribute vec4 color;attribute float size;varying vec4 c;uniform float h;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(size*h/max(.6,-p.z),220.);}',
  fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));parts.frustumCulled=false;parts.renderOrder=5;scene.add(parts);
 for(let i=0;i<PN;i++)PD.push({t:1,L:1,p:new V3(0,-99,0),v:new V3,s:1,g:0,c:[1,1,1],a:0,gr:0});
 const s=new THREE.BufferGeometry;s.setAttribute('position',new THREE.BufferAttribute(new Float32Array(SN*18),3).setUsage(THREE.DynamicDrawUsage));skid=new THREE.Mesh(s,new THREE.MeshBasicMaterial({color:0x100e0d,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide}));skid.frustumCulled=false;scene.add(skid);
 const n=46,L=new Float32Array(n*6);streak=new THREE.LineSegments(new THREE.BufferGeometry,new THREE.LineBasicMaterial({color:0xfff1d8,transparent:true,opacity:0,depthWrite:false,fog:false}));for(let i=0;i<n;i++){const a=Math.random()*6.283,r=3+Math.random()*3;L.set([Math.cos(a)*r,Math.sin(a)*r,-Math.random()*40,Math.cos(a)*r,Math.sin(a)*r,0],i*6)}streak.geometry.setAttribute('position',new THREE.BufferAttribute(L,3));streak.frustumCulled=false;cam.add(streak);lineMesh();
}
function puff(x,y,z,vx,vy,vz,L,s,gr,c,a,g=0){if(W.wetU&&c[0]>.7&&c[0]<=1){c=[c[0]*.32,c[1]*.34,c[2]*.38];a*=.6;s*=.8;gr*=.75}const p=PD[pi++%PN];p.p.set(x,y,z);p.v.set(vx,vy,vz);p.t=0;p.L=L;p.s=s;p.gr=gr;p.c=c;p.a=a;p.g=g}
function stepFx(dt){const G=parts.geometry.attributes;for(let i=0;i<PN;i++){const p=PD[i];p.t+=dt;const k=p.t/p.L;if(k<1){p.v.y-=p.g*dt;p.p.addScaledVector(p.v,dt)}G.position.setXYZ(i,p.p.x,k<1?p.p.y:-99,p.p.z);G.color.setXYZW(i,p.c[0],p.c[1],p.c[2],k<1?p.a*(1-k):0);G.size.setX(i,p.s+p.gr*p.t)}G.position.needsUpdate=G.color.needsUpdate=G.size.needsUpdate=true;
}
function streaks(dt){const c=V?V.c:me,cs=V?V.cs:camS;
 const sp=c.v?Math.max(0,c.v-48):0,A=streak.geometry.attributes.position;streak.material.opacity=cs.so=lerp(cs.so||0,state!=='menu'&&!paused?(c.boost?.5:clamp(sp/40,0,.18)):0,.1);streak.visible=streak.material.opacity>.01;if(streak.visible){const d=dt*(70+c.v*1.4);for(let i=0;i<A.count;i+=2){let z=A.getZ(i+1)+d;if(z>4)z=-45-Math.random()*20;A.setZ(i+1,z);A.setZ(i,z-(c.boost?7:3))}A.needsUpdate=true}}
function mark(c){const A=skid.geometry.attributes.position;const o={};for(const s of[0,1]){const u=s?1:-1,x=c.x-Math.sin(c.h)*1.45+Math.cos(c.h)*.95*u,z=c.z-Math.cos(c.h)*1.45-Math.sin(c.h)*.95*u,q=c.sk&&c.sk[s];tr.at(c.s,o);const d=(x-o.x)*-o.tz+(z-o.z)*o.tx,y=c.y+(d-c.d)*Math.tan(o.b)+.035;const w=.15,cx=Math.cos(c.vh)*w,sz=-Math.sin(c.vh)*w,n=[x-cx,y,z-sz,x+cx,y,z+sz];
  if(q&&Math.hypot(q[0]-n[0],q[2]-n[2])<4){const i=(si++%SN)*18;A.array.set([...q,n[3],n[4],n[5],q[0],q[1],q[2],n[3],n[4],n[5],n[0],n[1],n[2]],i)}(c.sk2||(c.sk2=[]))[s]=n}c.sk=c.sk2;c.sk2=null;A.needsUpdate=true}

/* ---------- cars ---------- */
function dropModel(c){scene.remove(c.m.g);c.m.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const v of Object.values(o.material))if(v&&v.isTexture&&v!==W.env&&!v.isRenderTargetTexture)v.dispose();o.material.dispose()}});c.m=null}
function setModel(c,paint,trim,wing,num=1,style=''){if(c.m)dropModel(c);c.m=buildCar(W.env,paint,trim,wing,W.def.snow||W.def.city||W.def.lava,MD.id,num,c!==me,style,c===me);c.m.see={value:1};c.m.g.traverse(o=>{if(o.material&&o.material.blending!==THREE.AdditiveBlending&&!o.material.onBeforeCompile.thin)thin(o.material,c.m.see)});scene.add(c.m.g);cold=true}
const fresh=(c,q,d,last)=>{const o=tr.at(q);Object.assign(c,{s:q,prog:q,d,x:o.x-o.tz*d,z:o.z+o.tx*d,y:o.y+d*Math.tan(o.b),h:Math.atan2(o.tx,o.tz),vh:0,v:0,vx:0,vz:0,lat:0,steer:0,ds:0,dt:0,drift:false,boost:false,mini:0,lap:0,lapT:0,laps:[],fin:0,nit:.35,roll:0,pitch:0,spin:0,sk:null,lane:0,ld:0,wrong:0,stuck:0,on:false,slipA:0,err:0,brk:false,think:Math.random()*.15,tgt:d,react:MD.roll?Math.random()*.12:.08+Math.random()*.3,skill:1,agg:0,nu:null,na:0,gone:false});c.vh=c.h};
const spot=slot=>[MD.roll?-(12+MD.roll*3.5+(slot>>1)*8.5):-(9+slot*8.5),slot%2?3.2:-3.2];
function netGrid(){for(const c of cars){const[q,d]=spot(c.cfg.slot);fresh(c,q,d);c.skill=c.cfg.skill;c.agg=c.cfg.agg;c.name=c.cfg.name;if(c.net)c.react=0}}
const HUE=['#ff5a3c','#ffd23f','#7dff9a','#ff8ad0','#8fc7ff','#c79bff'];
function tag(c){const t=canvasTex(256,64,x=>{x.font='600 40px "Barlow Condensed","Arial Narrow",sans-serif';const w=Math.min(236,x.measureText(c.name).width+30);x.fillStyle='rgba(13,51,64,.82)';x.beginPath();x.rect(128-w/2,6,w,52);x.fill();x.fillStyle=c.hue;x.fillRect(128-w/2,52,w,6);x.fillStyle='#fff8ec';x.textAlign='center';x.textBaseline='middle';x.fillText(c.name,128,31,216)}),m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));m.scale.set(3.6,.9,1);m.position.y=2.35;m.renderOrder=7;c.m.g.add(m);c.tag=m}
// swap the whole field for the one agreed in the lobby; my car always comes first here
function netStart(cfg){
 ON=cfg;for(const c of cars)if(c.m)dropModel(c);cars=[...cfg.cars].sort((a,b)=>(b.mine?1:0)-(a.mine?1:0)).map((q,i)=>({id:i,gid:q.gid,cfg:q,name:q.name,human:q.human,own:q.mine||(cfg.host&&!q.human),net:!(q.mine||(cfg.host&&!q.human)),hue:HUE[q.gid%6]}));me=P1.c=cars[0];me.ctl=inp;me.cs=camS;Snd.pitch=MD.pitch;
 const T=MD.teams;for(const c of cars){const q=c.cfg;if(T){const t=T[q.pick%T.length];setModel(c,t[1],t[2],0,q.pick%T.length+2)}else{const k=q.human?CARS[q.pick%CARS.length]:null;k?setModel(c,k.paint,k.trim,k.wing,1,k.style):setModel(c,...RIVALS[q.pick%5].slice(1,4),1,RIVALS[q.pick%5][4])}if(c.human&&c!==me)tag(c)}
 me.spec=MD.spec||CARS[cfg.cars.find(q=>q.mine).pick];sent=0;start();BV=tune(cfg.x);count=ON.left()+.1}
// leave the online race and put the normal field back
function netStop(){if(!ON)return;ON=null;endAt=0;for(const c of cars)if(c.m)dropModel(c);cars=[];release();field();menu()}
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):0;
// positions from another device: [gid, progress, across, speed, sideways speed, angle, steer, flags, finish]
function netTake(from,t,list){if(!ON||!Array.isArray(list))return;t=num(t,-60,9999);for(const u of list.slice(0,12)){if(!Array.isArray(u))continue;const c=cars.find(c=>c.gid===u[0]);if(!c||!c.net||c.cfg.by!==from||(c.nu&&c.nu.t>t))continue;c.nu={t,p:num(u[1],-900,1e6),d:num(u[2],-11,11),v:num(u[3],0,170),l:num(u[4],-40,40),a:num(u[5],-3.2,3.2),st:num(u[6],-1,1),fl:num(u[7],0,31)|0};if(u[8]>0&&!c.fin){c.fin=num(u[8],1,9999);if(c.human&&!me.fin)say(c.name+' finished',1.8,true)}}}
function netGone(id){if(!ON)return;for(const c of cars)if(c.cfg.by===id&&c.human&&!c.gone){c.gone=true;c.d=99;if(c.m)c.m.g.visible=false;say(c.name+' left',1.8,true)}}
function netCar(c,dt){
 if(c.gone)return;if(state==='count'){MD.roll?rollOn(c,dt):pose(c);return}const u=c.nu;if(!u){pose(c);return}
 const age=clamp(ON.clock()-u.t,0,9),v=age>1.6?0:u.v,aim=u.p+u.v*Math.min(age,.6),err=aim-c.prog;c.v=lerp(c.v,v,1-Math.exp(-dt*12));
 if(Math.abs(err)>30)c.prog=aim;else c.prog+=c.v*dt+err*(1-Math.exp(-dt*6));c.s=c.prog;c.d+=(clamp(u.d+u.l*Math.min(age,.25),-11,11)-c.d)*(1-Math.exp(-dt*9));c.ld=u.l;c.tgt=c.d;c.slipA=0;pose(c);c.na+=wrapA(u.a-c.na)*(1-Math.exp(-dt*10));const o=tr.at(c.s,oB);c.h=Math.atan2(o.tx,o.tz)+c.na;c.steer=u.st;c.drift=!!(u.fl&1);c.boost=!!(u.fl&2);c.dir=u.fl&4?1:-1;c.mini=u.fl&8?.1:0}
function netSend(){const n=clock;if(n-sent<.05)return;sent=n;const f=(v,k)=>Math.round(v*k)/k;ON.send(ON.clock(),cars.filter(c=>c.own).map(c=>{const o=tr.at(c.s,oB),me0=c===me;return[c.gid,f(c.prog,100),f(c.d,100),f(c.v,100),f(me0?c.vx*-o.tz+c.vz*o.tx:c.ld,100),f(wrapA(c.h-Math.atan2(o.tx,o.tz)),1000),f(c.steer,100),(c.drift?1:0)|(c.boost?2:0)|(c.dir>0?4:0)|(c.mini>0?8:0),f(c.fin||0,100)]}))}
function grid(){
 if(ON)return netGrid();if(SP)return splitGrid();if(PR){fresh(me,-RUN,0);me.name='You';me.nit=.6;return}
 const n=MD.n,C=MD.teams?MD.spec:CARS[save.car],mine=save.team[MD.id],T=MD.teams;
 if(T){const used=new Set([mine]);for(const c of cars)if(c!==me){if(used.has(c.team))c.team=undefined;else if(c.team!==undefined)used.add(c.team)}const free=mix(T.map((_,i)=>i).filter(i=>!used.has(i)));for(const c of cars)if(c!==me&&c.team===undefined){c.team=free.pop();if(c.m)dropModel(c)}}
 const order=T?mix(cars.map((_,i)=>i).slice(1)):cars.map((_,i)=>i).slice(1);order.splice(MD.slot,0,0);
 cars.forEach((c,i)=>{const last=i===0,slot=order.indexOf(i),rank=slot-(slot>MD.slot?1:0),[q,d]=spot(slot);fresh(c,q,d);
  c.name=last?'You':T?T[c.team][0]:RIVALS[i-1][0];c.skill=last?1:T?lerp(1.012,MD.roll?.984:.968,rank/(n-2)):[1.01,1.002,.994,.98,.968][i-1];c.agg=T?.3+Math.random()*.7:[0,.9,.5,.3,1,.7][i];
  if(!last&&!c.m)T?setModel(c,T[c.team][1],T[c.team][2],0,c.team+2):setModel(c,RIVALS[i-1][1],RIVALS[i-1][2],RIVALS[i-1][3],1,RIVALS[i-1][4])});
 me=cars[0];me.spec=C;
}
const oA={},oB={};
function control(c,dt){// returns steer -1 (left) .. 1 (right), drift/brake and nitro
 if(c.ctl&&!c.auto){const i=c.ctl;let t=(i.r?1:0)-(i.l?1:0);if(i.padOn)t=i.pad;return[t,i.drift,i.nitro]}
 const look=7+c.v*.34,o=tr.at(c.s+look,oA),tx=o.x-o.tz*o.line,tz=o.z+o.tx*o.line,a=wrapA(Math.atan2(tx-c.x,tz-c.z)-c.vh);tr.at(c.s+c.v*.12,oA);return[clamp(-a*4.2,-1,1),c.v>oA.v*Math.sqrt(MD.aiG)+1,false]}
function rollOn(c,dt){c.v=MD.roll;c.s+=c.v*dt;c.prog+=c.v*dt;pose(c);c.vx=Math.sin(c.h)*c.v;c.vz=Math.cos(c.h)*c.v}
function drive(c,dt){
 if(state==='count'&&MD.roll&&!PR)return rollOn(c,dt);
 const S=c.spec,D=LV,[want,brk,nb]=control(c,dt);
 const o=tr.at(c.s,oB),fx0=Math.sin(c.h),fz=Math.cos(c.h),rx=-fz,rz=fx0;let vf=c.vx*fx0+c.vz*fz,vr=c.vx*rx+c.vz*rz;
 c.steer+=clamp(want-c.steer,-dt*(Math.abs(want)<Math.abs(c.steer)?9:5.5),dt*(Math.abs(want)<Math.abs(c.steer)?9:5.5));
 const off=Math.abs(c.d)>tr.edge;
 // drifting
 // the thumb decides the direction, never the wheels, which lag a moment behind it
 if(MD.drift&&!c.drift&&brk&&Math.abs(want)>.25&&vf>17&&!c.auto){c.drift=true;c.dir=Math.sign(want);c.dt=c.flip=0;if(c.steer*c.dir<.3)c.steer=.3*c.dir}
 // steering the other way in the middle of a drift swings the car over to that side
 if(c.drift&&brk){c.flip=want*c.dir<-.3?(c.flip||0)+dt:0;if(c.flip>.07){if(c.dt>.7)c.mini=Math.min(1.3,.35+c.dt*.35);c.dir=-c.dir;c.dt=c.flip=0;c.steer=.4*c.dir;const keep=Math.exp(-3);vr*=keep}}
 if(c.drift&&(!brk||vf<12)){c.drift=false;if(c.dt>.7){c.mini=Math.min(1.3,.35+c.dt*.35);if(c.ctl){Snd.hiss(.4,.25,1200)}}}
 const tang=Math.atan2(o.tx,o.tz),ang=wrapA(c.h-tang),kA=Math.max(Math.abs(o.k),Math.abs(tr.at(c.s+vf*.35,oA).k));let yaw;const lim=Math.min(S.grip/Math.max(vf,9),S.op?1.5:99);
 if(c.drift){c.dt+=dt;const slip=Math.atan2(Math.abs(vr),Math.max(vf,1));yaw=c.dir*lim*(1.18+c.steer*c.dir*.62)*(1-sstep(.42,.72,slip)*.55)*(1-sstep(.4,.95,-ang*c.dir)*.97);c.nit=Math.min(1,c.nit+dt*(.13+slip*.22))}
 else{// calmer on the straights, full lock in the corners; easier levels also hold the nose near the track
  yaw=c.steer*Math.min(lim,1.7)*sstep(0,7,Math.abs(vf));if(!c.auto){yaw*=.5+.5*sstep(.001,tr.oval?.005:.011,kA);const into=-ang*Math.sign(c.steer);yaw*=1-sstep(.12,.48,into)*(.45+D.help*.95)}}
 const help=c.auto?0:D.help;
 if(!c.drift&&vf>8&&Math.abs(ang)<1){const fr=1-Math.abs(c.steer)*.75;yaw+=(o.k*vf*help+ang*help*2)*fr;const e=Math.abs(c.d)-6.5,sd=Math.sign(c.d);if(e>0&&-ang*sd>0&&!c.auto)yaw+=ang*Math.min(e/3,1)*(1+help*4)}
 c.h-=yaw*dt;c.yaw=yaw;
 // engine, brakes, drag
 c.boost=nb&&c.nit>0&&state==='race'&&!c.drift;if(c.boost)c.nit=Math.max(0,c.nit-dt*MD.use);if(S.op)c.nit=1;if(MD.id==='f1'&&!c.boost)c.nit=Math.min(1,c.nit+dt*(brk&&vf>18?.42:.012+Math.min(Math.abs(o.k)*4,.06)));if(PR&&MD.roll&&!c.boost)c.nit=Math.min(1,c.nit+dt*.06);if(c.mini>0)c.mini-=dt;
 const go=state!=='count';let top=S.top*(c.boost?MD.bTop:c.mini>0?1.12:1),acc=S.acc*(c.boost?MD.bAcc:c.mini>0?1.7:1);
 // slipstream behind a rival
 c.tow=false;if(vf>35)for(const q of cars)if(q!==c){const a=q.prog-c.prog;if(a>4&&a<MD.towR&&Math.abs(q.d-c.d)<1.7){c.tow=true;top*=MD.towT;acc*=1.15;if(MD.roll&&!c.boost)c.nit=Math.min(1,c.nit+dt*.2);break}}
 if(off)top*=.74;
 if(go){if(brk&&!c.drift)vf-=Math.min(vf,(c.auto?Math.max(30,MD.brk):MD.brk)*dt);else if(vf<top)vf+=acc*(1-(vf/top)**2)*dt+.4*dt;else vf-=(off?13:9)*dt;if(c.drift)vf-=2.6*dt}else vf=0;
 vf-=(o.s*6+Math.abs(c.steer)*(c.drift?0:1.6)*vf/60)*dt;
 // sideways grip; most of the slide turns back into forward speed
 const kf=Math.exp(-dt*(c.drift?2.5:off?5:11)),lost=Math.abs(vr)*(1-kf);vr*=kf;vf+=lost*(c.drift?.42:.12);
 const f2=Math.sin(c.h),f3=Math.cos(c.h);
 // rotate the velocity with the wheels only as far as grip allows
 c.vx=fx0*vf+rx*vr;c.vz=fz*vf+rz*vr;c.v=Math.max(0,vf);c.lat=c.vx*-f3+c.vz*f2;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vh=Math.hypot(c.vx,c.vz)>2?Math.atan2(c.vx,c.vz):c.h;
 let mv=0;for(let n=0;n<3;n++){tr.at(c.s,oB);const e=(c.x-oB.x)*oB.tx+(c.z-oB.z)*oB.tz;c.d=(c.x-oB.x)*-oB.tz+(c.z-oB.z)*oB.tx;const q=e/Math.max(.35,1-oB.k*c.d);c.s+=q;mv+=q}c.prog+=mv;
 // barriers
 const lx=10.85;if(Math.abs(c.d)>lx){const s=Math.sign(c.d),ov=Math.abs(c.d)-lx,nx=-oB.tz*s,nz=oB.tx*s,vn=c.vx*nx+c.vz*nz;c.x-=nx*ov;c.z-=nz*ov;c.d=s*lx;
  if(vn>0){c.vx-=nx*vn*1.25;c.vz-=nz*vn*1.25;const p=clamp(vn/14,0,1),k=1-p*.22-dt*.35;c.vx*=k;c.vz*=k;const a=wrapA(c.h-Math.atan2(oB.tx,oB.tz));if(Math.abs(a)<1.4)c.h-=a*Math.min(1,dt*3+p*.35);
   if(c.ctl){if(vn>2.5&&clock-(c.hitT||0)>.2){c.hitT=clock;Snd.hit(clamp(p+.2,0,1));c.cs.shake=Math.max(c.cs.shake,p*.7)}for(let i=0;i<2+p*6;i++)puff(c.x+nx*1.05+(Math.random()-.5),c.y+.6,c.z+nz*1.05+(Math.random()-.5),c.vx*.5-nx*3+(Math.random()-.5)*6,2+Math.random()*3,c.vz*.5-nz*3+(Math.random()-.5)*6,.45,.13,0,[3,1.6,.5],1,12)}if(c.drift&&p>.3)c.drift=false}}
 // stuck or facing backwards
 const back=Math.abs(wrapA(c.h-Math.atan2(oB.tx,oB.tz)))>1.9;c.wrong=back&&state==='race'?c.wrong+dt:0;c.stuck=state!=='count'&&c.v<4?c.stuck+dt:0;if(c.wrong>2.2||c.stuck>2.6)reset(c);
}
function reset(c){const o=tr.at(c.s,oB);c.d=0;c.x=o.x;c.z=o.z;c.h=c.vh=Math.atan2(o.tx,o.tz);c.vx=o.tx*14;c.vz=o.tz*14;c.v=14;c.wrong=c.stuck=0;c.drift=false}
function rival(c,dt){// rivals run in track coordinates: distance along, distance across
 const D=ON?BV:LV,lead=ON||SP?cars.reduce((a,q)=>q.human&&!q.gone&&!q.fin&&(!a||Math.abs(q.prog-c.prog)<Math.abs(a.prog-c.prog))?q:a,null)||me:me;if(state==='count'){MD.roll?rollOn(c,dt):pose(c);return}if(c.react>0){c.react-=dt;pose(c);return}
 const o=tr.at(c.s+c.v*.18,oB),line=o.line,k=Math.abs(o.k),gs=Math.sqrt(MD.aiG),ov=o.v*gs,sk=Math.sign(o.k),ahead=tr.at(c.s+c.v*1.3,oB).v*gs,straight=ahead>60&&k<.007;
 const gap=clamp((lead.prog-c.prog)/140,-1,1),pace=MD.drift?W.def.pace:1+(W.def.pace-1)*.6,m=D.ai*pace*(1+(ON?0:me.spec.pw||0))*c.skill*(1+gap*D.pull);
 // Fair straights: a rival never has more engine than the car you drive. Same top speed, same pull, same nitro. More level means better
 // corners and better use of nitro instead. Only the oval, where everyone is flat out all the time, still works by pure pace.
 const over=MD.cap?Math.max(1,D.ai*pace*MD.aiTop/MD.cap):1,good=clamp((over-1)*4,0,1),E=MD.cap?ON||me.spec.op?{top:MD.aiTop,acc:MD.aiAcc}:me.spec:null;
 let top=E?Math.min(MD.aiTop*m,E.top*Math.min(1,1.01-(1.01-c.skill)*1.6)):MD.aiTop*m,tv=ov*Math.sqrt(m)*Math.pow(over,MD.cp||0),acc=E?E.acc*Math.min(1,m):MD.aiAcc*(m<1.08?m:1.08+(m-1.08)*.9);
 // a slip now and then: brake late, run wide, lose a little time
 if(ov<c.v-3&&!c.brk){c.brk=true;if(Math.random()<D.err)c.err=1.3}else if(ov>c.v+1)c.brk=false;if(c.err>0){c.err=Math.max(0,c.err-dt);tv*=.93}
 // nitro: earned in corners, spent on straights
 c.nit=Math.min(1,c.nit+dt*(.035+Math.min(k*6,.13))*D.nit);if(!c.boost&&c.nit>.55&&straight&&c.v>42&&!c.fin&&!c.err)c.boost=true;if(c.boost){c.nit-=dt*.3;if(c.nit<=0||!straight&&ov<c.v+2)c.boost=false;top*=1+(MD.bTop-1)*(.55+.4*good);acc*=1.6}else if(c.mini>0){top*=1.1;acc*=1.6}if(c.mini>0)c.mini-=dt;
 // the good ones carry speed through a bend, like a player who drifts well; on the next straight it fades again
 if(E&&good&&k>.006&&!c.err){const u=1+Math.min(MD.ctm,MD.ct*good+MD.cx*Math.max(0,D.x-2));if(!c.boost||u>1+(MD.bTop-1)*(.55+.4*good)){top=Math.max(top,E.top*u);acc*=1.6}}
 // slipstream
 let tow=false;for(const q of cars)if(q!==c){const a=q.prog-c.prog;if(a>4&&a<MD.towR+2&&Math.abs(q.d-c.d)<1.7)tow=true}if(tow){top*=1+(MD.towT-1)*.9;acc*=1.12}
 // choose a lane: score several paths for traffic, distance from the racing line and room to pass
 c.think-=dt;if(c.think<=0){c.think=.12;let bc=1e9,bt=c.tgt;const wl=k>.008?.62:.2,md=lead.prog-c.prog,def=md<-3&&md>-24&&lead.v>c.v-2&&k<.009?D.agg*c.agg*.42:0;
  for(const x of tr.oval?[line,-8.6,-5.7,-2.8,.1,3,5.9,8.8]:[line,line-2.6,line+2.6,-6.4,-3.2,0,3.2,6.4]){const X=clamp(x+(c.err>0?-sk*3:0),tr.oval?-9:-6.9,tr.oval?9:6.9);let e=Math.abs(X-line)*wl+Math.abs(X-c.d)*.16+(Math.abs(X-c.tgt)<.6?-.7:0);
   for(const q of cars)if(q!==c){const a=q.prog-c.prog,cl=c.v-q.v,rg=13+Math.max(0,cl)*2.2+(tow?4:0);if(a<-5.6||a>rg)continue;const l=Math.abs((q.ctl||q.net?q.d:lerp(q.d,q.tgt,.5))-X);if(l<2.9)e+=(2.9-l)*5*(a<6?1.3:1-a/rg*.75);if(Math.abs(a)<5.8&&(q.d-c.d)*(q.d-X)<0)e+=22}
   e+=Math.abs(X-lead.d)*def;if(e<bc){bc=e;bt=X}}c.tgt=bt}
 for(const q of cars)if(q!==c){const a=q.prog-c.prog;if(a>0&&a<6.2+Math.max(0,c.v-q.v)*.32&&Math.abs(q.d-c.d)<2.15)tv=Math.min(tv,q.v-.4+Math.max(0,a-5.2)*1.2)}
 tv*=1-Math.min(.13,Math.abs(c.d-line)*.0145)*sstep(.004,.013,k);const free=tv>top;tv=Math.min(tv,top);if(c.fin||(!ON&&drivers().every(q=>q.fin)))tv=Math.min(tv,50);
 // above its top speed after a boost a car only coasts down, like yours
 c.v+=clamp(tv-c.v,-(E&&free?9:Math.max(26,MD.brk)*(m>1.15?m:1))*dt,(c.v<20?23:E&&good?Math.max(0,acc*(1-(c.v/top)**2)+.4):acc*(1-(c.v/Math.max(top*1.1,40))**2)+1.2)*dt);c.v=Math.max(0,c.v);
 const ns=clamp((c.tgt-c.d)*1.25,-6,6)*Math.min(1,c.v/14);c.ld+=clamp(ns-c.ld,-17*dt,17*dt);c.d=clamp(c.d+c.ld*dt,-9.6,9.6);
 // slide through the tight ones
 // the best ones start earlier, hang the tail out further and shoot out of the turn like a good player does
 const k0=.0125-.004*good,sl=MD.drift&&k>k0&&c.v>24?clamp((k-k0)*(55+25*good),.12,.34+.16*good)*sk:0,sr=(1.1+.9*good)*dt;c.slipA+=clamp(sl-c.slipA,-sr,sr);const was=c.drift;c.drift=Math.abs(c.slipA)>.13;c.dir=sk||c.dir||1;
 if(c.drift)c.dt=(was?c.dt:0)+dt;else if(was&&good&&c.dt>.7&&!c.err)c.mini=Math.min(1.2,.3+c.dt*.35)*good;
 const p=c.v/Math.max(.4,1-tr.at(c.s,oB).k*c.d)*dt;c.s+=p;c.prog+=p;pose(c)}
function pose(c){const o=tr.at(c.s,oB),h=Math.atan2(o.tx,o.tz),nh=h-Math.atan2(c.ld,Math.max(c.v,6));c.x=o.x-o.tz*c.d;c.z=o.z+o.tx*c.d;c.yaw=o.k*c.v;c.h=nh-(c.slipA||0);c.vh=nh;c.steer=clamp(o.k*30,-1,1)}
function bump(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>30||a.gone||b.gone||(a.net&&b.net))continue;const kp=ON?[a,b].filter(c=>c.net).map(c=>[c,c.s,c.prog,c.d,c.ld,c.v]):null;const o=tr.at((a.s+b.s)/2,oA),al=b.prog-a.prog,ac=b.d-a.d;const W0=2.2,L0=4.9,pw=W0-Math.abs(ac),pl=L0-Math.abs(al);if(pw<=0||pl<=0)continue;
  const s=Math.sign(ac)||1,t=Math.sign(al)||1,A=!!a.ctl,B=!!b.ctl;
  if(pw<pl*.7)for(const[c,u,mine,other]of[[a,-s,A,B],[b,s,B,A]]){if(mine){c.x+=-o.tz*u*pw*.5;c.z+=o.tx*u*pw*.5;c.vx+=-o.tz*u*2.2;c.vz+=o.tx*u*2.2}else{c.d+=u*pw*(other?.6:.5);c.ld+=u*(other?2.5:1)}}
  else{const f=t>0?b:a,r=t>0?a:b,dv=r.v-f.v;if(dv>0){const mv=(c,k)=>{if(c.ctl){const l=Math.hypot(c.vx,c.vz)||1,q=1+k/l;c.vx*=q;c.vz*=q;c.v=Math.max(0,c.v+k)}else c.v=Math.max(2,c.v+k)};mv(r,-dv*.65);mv(f,dv*.55)}
   for(const[c,u]of[[a,-t],[b,t]])if(c.ctl){c.x+=o.tx*u*pl*.5;c.z+=o.tz*u*pl*.5}else{c.s+=u*pl*.5;c.prog+=u*pl*.5}}
  if(kp)for(const[c,...q]of kp)[c.s,c.prog,c.d,c.ld,c.v]=q;
  for(const m of[a,b])if(m.ctl&&clock-(m.hitT||0)>.25){m.hitT=clock;Snd.hit(.45);m.cs.shake=Math.max(m.cs.shake,.28);const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;for(let k=0;k<8;k++)puff(mx,m.y+.7,mz,m.vx*.7+(Math.random()-.5)*7,1+Math.random()*3,m.vz*.7+(Math.random()-.5)*7,.4,.12,0,[3,1.6,.5],1,12)}}}
const vF=new V3,vU=new V3,vR=new V3,mB=new M4;
function place(c,dt){const o=tr.at(c.s,oB),tb=Math.tan(o.b);c.y=o.y+c.d*tb;const gx=o.tx*o.s-o.tz*tb,gz=o.tz*o.s+o.tx*tb;vU.set(-gx,1,-gz).normalize();vF.set(Math.sin(c.h),0,Math.cos(c.h));vF.addScaledVector(vU,-vF.dot(vU)).normalize();vR.crossVectors(vU,vF);mB.makeBasis(vR,vU,vF);const M=c.m;M.g.quaternion.setFromRotationMatrix(mB);M.g.position.set(c.x,c.y,c.z);
 const acc=dt>0?clamp((c.v-(c.pv||0))/dt,-30,25):0;c.pv=c.v;const k=1-Math.exp(-dt*8);c.roll=lerp(c.roll,clamp((c.yaw||0)*c.v*.0016,-.075,.075),k);c.pitch=lerp(c.pitch,clamp(-acc*.0014,-.03,.045),k);
 M.body.rotation.set(c.pitch,0,-c.roll*-1);const off=Math.abs(c.d)>tr.edge&&c.v>5;M.body.position.y=off?Math.sin(clock*60+c.id)*.025:Math.sin(clock*38+c.id)*.004;
 c.spin+=c.v*dt/.41;for(const w of M.wheels){w.m.rotation.x=c.spin;if(w.front)w.h.rotation.y=-c.steer*.38+(c.drift?-c.dir*-.5:0)}
 M.flame.visible=!!(MD.drift&&(c.boost||c.mini>0));if(M.flame.visible)M.flame.scale.set(1,1,(c.boost?1:.55)*(.8+Math.random()*.5));
 const br=(c.ctl&&c.ctl.drift&&!c.auto)||acc<-7;M.tail.material.color.setRGB(br?3.2:1.1,br?.16:.06,br?.08:.03);
 if(!paused&&state!=='menu'&&dt>0){if(c.ctl){c.slip=Math.min(1,Math.abs(c.lat)/11);if((c.drift||c.slip>.55)&&c.v>10&&!off){mark(c);for(const u of[-1,1])if(Math.random()<.65)puff(c.x-Math.sin(c.h)*1.6+Math.cos(c.h)*u,c.y+.25,c.z-Math.cos(c.h)*1.6-Math.sin(c.h)*u,c.vx*.12+(Math.random()-.5)*2,.9+Math.random(),c.vz*.12+(Math.random()-.5)*2,.85,.7,2.6,[.95,.88,.8],.3)}else c.sk=null}else if(c.drift&&drivers().some(q=>Math.abs(c.prog-q.prog)<70)&&Math.random()<.4){const u=Math.random()<.5?-1:1;puff(c.x-Math.sin(c.h)*1.6+Math.cos(c.h)*u,c.y+.25,c.z-Math.cos(c.h)*1.6-Math.sin(c.h)*u,c.vx||0,.9,c.vz||0,.7,.6,2.3,[.95,.88,.8],.24)}
  if(W.wetU&&c.v>22&&!tr.flag[o.i]&&Math.random()<.3&&(c.ctl||drivers().some(q=>Math.abs(c.prog-q.prog)<60))){const u=Math.random()<.5?-1:1;puff(c.x-Math.sin(c.h)*1.9+Math.cos(c.h)*u,c.y+.18,c.z-Math.cos(c.h)*1.9-Math.sin(c.h)*u,Math.sin(c.h)*c.v*.45,1.5+Math.random()*1.4,Math.cos(c.h)*c.v*.45,.38,.22,1.5,[.30,.34,.40],.10,3)}
  if(off&&Math.random()<.5&&tr.flag[o.i]===0)puff(c.x-Math.sin(c.h)*1.7+(Math.random()-.5)*1.6,c.y+.2,c.z-Math.cos(c.h)*1.7+(Math.random()-.5)*1.6,c.vx*.2,1.3+Math.random(),c.vz*.2,.7,.5,2.2,W.def.dust,.42)}}

/* ---------- camera ---------- */
const cP=new V3,cL=new V3;
function camera(dt,snap){
 const c=V?V.c:me,cs=V?V.cs:camS,w=V?V.w:innerWidth,h=V?V.h:innerHeight,por=V?h>w:portrait,up=V&&V.flip?-1:1;
 if(state==='menu'){const a=clock*.22+2.5,r=por?10.4:9.6;cam.setViewOffset(w,h,por?0:w*.2,por?h*.13:0,w,h);cam.fov=por?52:38;cam.position.set(c.x+Math.sin(c.h+a)*r,c.y+1.75+Math.sin(clock*.17)*.45,c.z+Math.cos(c.h+a)*r);cam.lookAt(c.x,c.y+.7,c.z);cam.updateProjectionMatrix();return}
 if(por)cam.setViewOffset(w,h,0,h*.075*up,w,h);else cam.setViewOffset(w,h,0,h*.09*up,w,h);
 let yaw=c.v>6?c.h+wrapA(c.vh-c.h)*(c.drift?.55:.35):c.h;const k=snap?1:1-Math.exp(-dt*(c.drift?5.5:8));cs.yaw+=wrapA(yaw-cs.yaw)*k;
 const sp=clamp(c.v/63,0,1.3),dist=(por?8.3:7)+sp*.9+(c.boost?.8:0),hi=(por?3.5:2.4);cs.dist=snap||!cs.dist?dist:lerp(cs.dist,dist,1-Math.exp(-dt*4));
 let x=c.x-Math.sin(cs.yaw)*cs.dist,z=c.z-Math.cos(cs.yaw)*cs.dist;const o=tr.at(c.s-cs.dist*.95,oA);const dd=(x-o.x)*-o.tz+(z-o.z)*o.tx,cd=clamp(dd,-10.6,10.6);x+=-o.tz*(cd-dd);z+=o.tx*(cd-dd);
 const gy=o.y+cd*Math.tan(o.b);const ty=Math.max(c.y,gy)*.5+c.y*.5+hi;cs.y=snap?ty:lerp(cs.y,ty,1-Math.exp(-dt*14));cs.shake*=Math.exp(-dt*6);const sh=cs.shake+(c.boost?.035:0)+(Math.abs(c.d)>tr.edge&&c.v>8?.05:0);
 cP.set(x+(Math.random()-.5)*sh,Math.max(cs.y,gy+1.3)+(Math.random()-.5)*sh,z+(Math.random()-.5)*sh);cam.position.copy(cP);const a=tr.at(c.s+9,oA);cL.set(c.x+Math.sin(cs.yaw)*7,lerp(c.y,a.y,.75)+(por?1.35:1.25),c.z+Math.cos(cs.yaw)*7);cam.lookAt(cL);cam.rotateZ(clamp((c.yaw||0)*c.v*.0011,-.05,.05)*-1+(tr.oval?tr.at(c.s,oA).b*.5:0));
 if(up<0)cam.rotateZ(Math.PI);
 const f=(por?70:54)+sp*8+(c.boost?12:c.mini>0?5:0);cs.fov=snap?f:lerp(cs.fov,f,1-Math.exp(-dt*5));cam.fov=cs.fov;cam.updateProjectionMatrix();
}
function light(dt){const zoom=state==='menu'?4:1,sc=W.sun.shadow.camera;if(sc.zoom!==zoom){sc.zoom=zoom;sc.updateProjectionMatrix()}const c=V?V.c:me,cs=V?V.cs:camS,o=tr.at(c.s,oA),t=state!=='menu'&&tr.flag[o.i]===1?1:0;const tunnel=cs.tun=lerp(cs.tun||0,t,1-Math.exp(-dt*6));W.inTun=tunnel;const h0=W.def.hemi[2],d0=W.def.dir[1];W.hemi.intensity=lerp(h0,h0*.7,tunnel)+(W.flash?W.flash.v*(1-tunnel):0);W.sun.intensity=lerp(d0,d0*.06,tunnel);
 const f=state==='menu'?0:34,q=124/W.sun.shadow.mapSize.x*4;let x=c.x+Math.sin(cs.yaw)*f,z=c.z+Math.cos(cs.yaw)*f;x=Math.round(x/q)*q;z=Math.round(z/q)*q;W.sun.target.position.set(x,c.y,z);W.sun.position.set(x+W.light.x*170,c.y+W.light.y*170,z+W.light.z*170);W.sun.target.updateMatrixWorld()}

/* ---------- race flow ---------- */
const say=(t,s=1,small=false,c=null)=>{for(const v of VW)if(!c||v.c===c){const m=v.q('msg');m.textContent=t;m.className='';void m.offsetWidth;m.className=(small?'small ':'')+'pop';v.mt=s}};
const lamp=n=>W.lights.forEach((l,i)=>l.material.color.setRGB(...(n===4?[.3,2.4,.5]:i<n?[3,.25,.12]:[.03,.012,.01])));
function show(id){if(id==='menu'&&window.Lobby&&Lobby.open){id='lobby';Lobby.view()}for(const k of['menu','hud','pmenu','res','lobby','sets'])$(k).hidden=!(k===id||(k==='hud'&&(id==='pmenu')));if(SP)VW[1].el.hidden=$('hud').hidden}
function menu(){flush();state='menu';paused=false;me=P1.c=cars[0];me.ctl=inp;me.cs=camS;me.auto=false;grid();pick(0);lamp(0);show('menu')}
function pick(d){trackUi();if(MD.teams){const n=MD.teams.length;save.team[MD.id]=((save.team[MD.id]|0)+d+n)%n}else save.car=(save.car+d+CARS.length)%CARS.length;const C=CARS[save.car];me.spec=MD.spec||C;$('stats').hidden=$('fan').hidden=true;if(MD.teams){const t=MD.teams[save.team[MD.id]];setModel(me,t[1],t[2],0,save.team[MD.id]+2);$('cname').textContent=t[0];$('cname').classList.toggle('long',t[0].length>17);$('cdesc').textContent=`Team ${save.team[MD.id]+1} of ${MD.teams.length}`;$('fan').hidden=false}else{setModel(me,C.paint,C.trim,C.wing,1,C.style);$('cname').textContent=C.name;$('cname').classList.remove('long');$('cdesc').textContent=`${C.desc} (${save.car+1} of ${CARS.length})`;C.st.forEach((v,i)=>$('s'+i).style.width=v*100+'%');$('stats').hidden=false}{const v=shown(save.skill[MD.id].x);$('lvn').textContent=v;$('lvb').style.width=clamp(v/3,2,100)+'%';$('lvt').textContent=C.op&&!MD.teams?'Stays put in this car':MD.floor?'Win and it gets harder':'Adjusts to how you race'}const b=best();$('best').textContent=C.op&&!MD.teams?"Times in this car don't count as records.":b.lap?`Best lap ${fmt(b.lap)}. Best race ${b.race?fmt(b.race):'not set'}.`:'No lap times yet. Set the first one.';store.set(save);lineUi()}
function start(){endAt=0;setLine();LV=tune();LAPS=PR?1e9:TRACKS[save.track].laps||3;VW.forEach((v,n)=>{const K=n?['↓','↑']:['J','I'];if(n)v.el.querySelectorAll('#pad kbd').forEach((k,i)=>k.textContent='←→'[i]);for(const[id,t,k]of[['drift',MD.pedal,K[0]],['nitro',MD.extra,K[1]]]){v.q(id).textContent=t;if(PC){const b=document.createElement('kbd');b.textContent=k;v.q(id).append(b)}}
  v.q('tip').innerHTML=PC?(n?`Arrow keys: left and right steer, down is ${MD.pedal.toLowerCase()}, up is ${MD.extra.toLowerCase()}.`:`Gas is automatic. A and D steer, J is ${MD.pedal.toLowerCase()}, I is ${MD.extra.toLowerCase()}.`)+'<br>'+(PR&&MD.roll?'Push refills by itself in practice.':MD.tip):'Gas is automatic. Slide left thumb to steer.<br>'+(PR&&MD.roll?'Push refills by itself in practice.':MD.tip);v.mt=0;v.last={};v.q('msg').textContent='';v.q('last').textContent=''});grid();for(const v of VW)v.c.auto=false;state='count';paused=false;time=0;count=3.6;lastN=9;release();skid.geometry.attributes.position.array.fill(0);skid.geometry.attributes.position.needsUpdate=true;show('hud');for(const v of VW)v.q('tip').hidden=!SP&&!!(save.told&&save.told[MD.id+(PC?'pc':'')]);for(const v of VW){v.cs.yaw=v.c.h;v.cs.dist=0}if(SP)size();else camera(0,true);snapV=true;fA=fN=0;if(wish>tier){tier=wish;size()}if(cold)warm()}
let lastN=9,snapV=false;
function countdown(dt){count-=dt;const n=Math.ceil(count-.1);if(n!==lastN&&n<=3&&n>0){lastN=n;say(n,.95);lamp(4-n);Snd.tone(440,.16,.3)}if(count<=.1){state='race';say(MD.roll&&!PR?'Green flag':'Go',1.1,!!MD.roll&&!PR);if(MD.drift&&line&&line.userData.on&&!((save.told=save.told||{}).purple>1)){save.told.purple=(save.told.purple||0)+1;setTimeout(()=>{if(state==='race'&&!paused)say('Purple arrows: drift',2.6,true)},3400)}if(W.party)W.party(1);lamp(4);Snd.tone(880,.5,.35);(save.told=save.told||{})[MD.id+(PC?'pc':'')]=1;store.set(save);setTimeout(()=>{for(const v of VW)v.q('tip').hidden=true},3500)}}
const standing=()=>[...cars].sort((a,b)=>a.gone!==b.gone?(a.gone?1:-1):a.fin&&b.fin?a.fin-b.fin:a.fin?-1:b.fin?1:b.prog-a.prog);
function laps(){for(const c of cars){if(c.net)continue;const n=Math.floor(c.prog/tr.L);if(n>c.lap&&!c.fin||(c.lap===0&&c.prog>=0&&!c.on)){if(c.lap===0&&!c.on&&n===0){c.on=true;if(PR){c.lapT=time;c.rec=null}continue}
   c.lap=n;const t=time-c.lapT;c.laps.push(t);c.lapT=time;const b=best();
   if(c.ctl){const rec=!SP&&!c.spec.op&&(!b.lap||t<b.lap);const old=b.lap;if(rec){b.lap=t;keepGhost(c,t);store.set(save);if(lineWho()==='me')setLine()}c.rec=null;if(PR){c.lastD=null;setGhost(true)}if(!PR)viewOf(c).q('last').textContent='Last '+fmt(t);if(n<LAPS){say(PR?rec?`New best ${fmt(t)}`:`${fmt(t)}${old?` (+${Math.max(0,t-old).toFixed(2)})`:''}`:rec?`Best lap ${fmt(t)}`:n===LAPS-1?'Final lap':fmt(t),1.8,true,c);Snd.tone(660,.12,.25);Snd.tone(990,.25,.25,'square',Snd.fx,Snd.ctx?Snd.ctx.currentTime+.12:0)}}
   if(n>=LAPS){c.fin=time;if(c.ctl)SP?splitFin(c):finish()}}}}
// ---------- practice and ghosts ----------
// A ghost is a whole lap written down ten times a second: distance, side, angle, flags. The best lap on each track is kept
// with the best times. Laps from before ghosts existed only left a time, so their ghost is a computer lap of exactly that time.
const RUN=170,gkey=()=>MD.id+save.track,GS=(()=>{try{const g=JSON.parse(localStorage.getItem('ghgp-g')||'{}');return g&&typeof g==='object'?g:{}}catch(e){return{}}})();
let G=null;
function record(c){// called every step for the player's own car
 const t=time-c.lapT,q=c.rec||(c.rec=[]);if(t<q.length/40)return;const o=tr.at(c.s,oB);
 q.push(Math.round((c.prog-c.lap*tr.L)*10),Math.round(c.d*50),Math.round(wrapA(c.h-Math.atan2(o.tx,o.tz))*200),(c.drift?1:0)|(c.boost?2:0)|(c.dir>0?4:0)|(c.mini>0?8:0))}
function keepGhost(c,t){if(!c.rec||c.rec.length<80)return;GS[gkey()]={t,car:MD.teams?save.team[MD.id]:save.car,q:c.rec};unsaved=true}
let unsaved=false;
function flush(){if(!unsaved)return;unsaved=false;try{localStorage.setItem('ghgp-g',JSON.stringify(GS))}catch(e){}}
function computerLap(T){// a tidy lap along the racing line, stretched or squeezed to take exactly T seconds
 const n=Math.round(tr.L/4),h=tr.L/n,v=[],o={},top=MD.spec?MD.spec.top:64,L=[],K=[];for(let i=0;i<n;i++){tr.at(i*h,o);v.push(Math.min(top,o.v*Math.sqrt(MD.aiG)));L.push(o.line);K.push(o.k)}
 for(let a=0;a<2*n;a++){const i=a%n,j=(i+1)%n;v[j]=Math.min(v[j],Math.sqrt(v[i]**2+2*h*12*(1-(v[i]/(top*1.08))**2)))}for(let a=2*n;a>0;a--){const i=a%n,j=(i-1+n)%n;v[j]=Math.min(v[j],Math.sqrt(v[i]**2+2*h*24))}
 const at=[0];for(let i=0;i<n;i++)at.push(at[i]+2*h/(v[i]+v[(i+1)%n]));if(!T)T=at[n];const f=T/at[n],q=[];let i=0;
 for(let t=0;t<T;t+=.1){while(i<n-1&&at[i+1]*f<=t)i++;const w=(t/f-at[i])/(at[i+1]-at[i]),k=K[i],sl=MD.drift&&Math.abs(k)>.0125?clamp((Math.abs(k)-.0125)*55,.12,.34)*Math.sign(k):0;q.push(Math.round((i+w)*h*10),Math.round(lerp(L[i],L[(i+1)%n],w)*50),Math.round(-sl*200),(sl?1:0)|(k>0?4:0))}return q}
// the robot driver's lap, on tracks where it has one. Overlord has its own, so nobody else has to chase it
const robotLap=()=>(window.ROBOT&&ROBOT[gkey()+(me.spec.op?'op':'')])||null,ghostWho=()=>save.ghost===false?'off':save.gho==='com'&&robotLap()?'com':'me';
function setGhost(live){// the ghost to race on this track, or none until there is a lap to beat
 const b=best(),g=GS[gkey()];let u=null;if(b.lap)u=g&&Array.isArray(g.q)&&g.q.length>=80&&Math.abs(g.t-b.lap)<.03?{t:b.lap,q:g.q,car:g.car,real:true}:{t:b.lap,q:computerLap(b.lap),car:MD.teams?save.team[MD.id]:save.car,real:false};const rl=save.gho==='com'&&robotLap();if(rl)u={t:rl.t,q:rl.q,car:rl.car,real:true};const rob=!!rl;
 if(live&&G){if(rob)return;if(u)Object.assign(G,{...u,car:G.car});return}if(G&&u&&G.car===u.car&&G.key===gkey()&&G.rob===rob){Object.assign(G,u);return}noGhost();if(!u)u={t:1,q:null,car:MD.teams?save.team[MD.id]:save.car,real:true};
 G=Object.assign({id:77,key:gkey(),rob,spin:0,roll:0,pitch:0,s:0,d:0,h:0,v:0,steer:0,mini:0},u);if(MD.teams){const t=MD.teams[u.car%MD.teams.length];setModel(G,t[1],t[2],0,u.car%MD.teams.length+2)}else{const k=CARS[u.car%CARS.length];setModel(G,k.paint,k.trim,k.wing,1,k.style)}
 G.m.g.traverse(o=>{o.castShadow=false;if(o.material){const m=o.material;m.transparent=true;m.opacity=(m.opacity??1)*.42;if(m.emissive){m.emissive.setHex(rob?0xff7a1f:0x3fd8ff);m.emissiveIntensity=.35}o.renderOrder=4}});G.m.g.visible=false;warm()}
function noGhost(){if(G&&G.m)dropModel(G);G=null}
// ---------- racing line ----------
// Arrows on the road that follow a real lap: your best one, a friend's, or the robot driver's. Each arrow knows how fast that lap was
// at that point. Green: keep going. Yellow: ease off. Red: you are too fast to get slow enough by the time you reach it.
// Purple and turned sideways: that lap was drifting here, towards the side the arrow points to.
const LN=620,FL=(()=>{try{const g=JSON.parse(localStorage.getItem('ghgp-f')||'{}');return g&&typeof g==='object'?g:{}}catch(e){return{}}})();let line=null;if(typeof save.line!=='string')save.line='off';
function lineMesh(){const g=new THREE.BufferGeometry,ix=[];for(let i=0;i<LN;i++)for(const k of[0,1,4,0,4,5,1,2,3,1,3,4])ix.push(i*6+k);g.setIndex(ix);for(const n of['position','q'])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(LN*18),3).setUsage(THREE.DynamicDrawUsage));
 line=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{S:{value:0},L:{value:1},v:{value:0},B:{value:7}},vertexShader:'attribute vec3 q;uniform float S,L;varying float D,V,e,F;void main(){D=mod(q.x-S+L,L);V=q.y;F=step(1.5,q.z);e=q.z-2.*F;gl_Position=D>180.?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float v,B;varying float D,V,e,F;void main(){float x=v-sqrt(V*V+2.*B*D);vec3 c=mix(vec3(.0,.78,.20),vec3(1.,.62,.0),smoothstep(-1.2,.8,x));c=mix(c,vec3(.40,.07,1.),F);c=mix(c,vec3(1.,.035,.015),smoothstep(1.4,4.,x-F*3.5));float a=smoothstep(180.,120.,D)*smoothstep(3.,10.,D);gl_FragColor=vec4(c,a*(.66+.30*max(e,F*.8)));\n#include <colorspace_fragment>\n}'}));line.frustumCulled=false;line.renderOrder=1;line.visible=false;scene.add(line)}
// any stored lap as distance, side, speed and drift (1 to the right, -1 to the left), in order round the track
function lapPath(l){const n=l.st||4,q=l.q,N=q.length/n|0,h=n===2?.2:.1,s=[],d=[],v=[],r=n===4||l.dr?[]:null;for(let i=0;i<N;i++){const p=q[i*n]/10;if(s.length&&p<=s[s.length-1]+.05)continue;const a=Math.max(0,i-2),b=Math.min(N-1,i+2);s.push(p);d.push(q[i*n+1]/50);v.push((q[b*n]-q[a*n])/10/((b-a)*h));if(r){const f=n===4?q[i*4+3]:0;r.push(n===4?f&1?f&4?1:-1:0:[0,1,-1][l.dr[i]])}}return{s,d,v,r}}
const lapFor=(w,k=gkey())=>w==='me'?GS[k]&&Array.isArray(GS[k].q)&&GS[k].q.length>=80?GS[k]:null:w==='com'?robotLap()||{q:computerLap()}:w.startsWith('f:')?(FL[k]||{})[w.slice(2)]||null:null;
// on for everybody until they turn it off themselves. Without a lap to follow, the robot's line fills in
const lineWho=()=>save.lset||save.line!=='off'?save.line:'me';
const lineOpts=()=>['off','me',...Object.keys(FL[gkey()]||{}).map(n=>'f:'+n),'com'];
const lineName=()=>{const w=lineWho(),x=lapFor(w)?'':' (robot for now)';return w==='off'?'off':w==='me'?'my best'+x:w==='com'?'robot':w.slice(2)+"'s best"+x};
function setLine(){if(!line)lineMesh();const w=lineWho(),l=SP||w==='off'?null:lapFor(w)||lapFor('com');line.userData.on=!!l;if(!l)return;const P=lapPath(l),L=tr.L,n=Math.min(LN,Math.floor(L/7)),A=line.geometry.attributes,m=P.s.length,o={};if(m<20){line.userData.on=false;return}let j=0;const g=(p)=>{// side and speed of the lap at p metres; the lap closes on itself
   const w=((p%L)+L)%L;while(j>0&&P.s[j]>w)j--;while(j<m-1&&P.s[j+1]<=w)j++;const b=(j+1)%m,s0=P.s[j]>w?P.s[m-1]-L:P.s[j],a=P.s[j]>w?m-1:j,e=P.s[j]>w?0:b,s1=P.s[e]+(P.s[j]<=w&&e===0?L:0),t=clamp((w-s0)/Math.max(.1,s1-s0),0,1);return[lerp(P.d[a],P.d[e],t),lerp(P.v[a],P.v[e],t),P.r?P.r[t<.5?a:e]:0]};
  const D=[],V=[],R=[];for(let i=0;i<n;i++){const r=g(i*L/n);D.push(r[0]);V.push(r[1]);let k=0;if(MD.drift)if(P.r)k=r[2];else{const c=tr.at(i*L/n,o).k;k=Math.abs(c)>.0125?Math.sign(c):0}R.push(k)}
  // no single odd arrows: close gaps of one, drop drifts of one
  for(let i=0;i<n;i++){const a=R[(i+n-1)%n];if(a&&!R[i]&&R[(i+1)%n]===a)R[i]=a}for(let i=0;i<n;i++)if(R[i]&&R[(i+n-1)%n]!==R[i]&&R[(i+1)%n]!==R[i])R[i]=0;
  const sm=(X,i)=>(X[(i+n-1)%n]+2*X[i]+X[(i+1)%n])/4,W1=1.25,SH=[[-W1,-.6],[0,2.3],[W1,-.6],[W1,-2.7],[0,.2],[-W1,-2.7]];
  for(let i=0;i<LN;i++)for(let k=0;k<6;k++){if(i>=n){A.position.setXYZ(i*6+k,0,-99,0);continue}const s=i*L/n,d=sm(D,i),sl=(sm(D,(i+1)%n)-sm(D,(i+n-1)%n))/(2*L/n),w=R[i],c=w?.90:1,y=w*.44,x0=SH[k][0]*(w?1.25:1),z0=SH[k][1]*(w?1.1:1),x=x0*c+z0*y,z=z0*c-x0*y;tr.at(s+z,o);const e=clamp(d+x+sl*z,-10.6,10.6);A.position.setXYZ(i*6+k,o.x-o.tz*e,o.y+e*Math.tan(o.b)+.05,o.z+o.tx*e);A.q.setXYZ(i*6+k,s,sm(V,i),(k<3?1:0)+(w?2:0))}
  A.position.needsUpdate=A.q.needsUpdate=true;const u=line.material.uniforms;u.L.value=L;u.B.value=MD.drift?7:MD.id==='f1'?20:9}
function lineTick(){if(!line)return;line.visible=!!(line.userData.on&&(state==='race'||state==='count')&&!me.fin);if(line.visible){const u=line.material.uniforms;u.S.value=((me.s%tr.L)+tr.L)%tr.L;u.v.value=me.v}}
function ghoUi(){$('gho').textContent='Ghost: '+{me:'my best',com:'robot',off:'off'}[ghostWho()]}
function lineUi(){for(const k of['ln1','ln2','ln3'])$(k).textContent='Racing line: '+lineName()}
function lineNext(){const O=lineOpts(),i=O.indexOf(lineWho());save.line=O[(i+1)%O.length];save.lset=true;store.set(save);if(state!=='menu')setLine();lineUi();still=false}
// laps shared inside a lobby: every other point is enough for a line
const lineOut=()=>{const k=gkey(),g=lapFor('me',k),q=[];if(!g)return null;let dr='';for(let i=0;i<g.q.length;i+=8){q.push(g.q[i],g.q[i+1]);const f=g.q[i+3];dr+=f&1?f&4?1:2:0}return{key:k,t:Math.round(g.t*1000)/1000,q,dr}};
function lineIn(name,m){if(!name||!MODES.some(M=>M.tracks.some(t=>M.id+t===m.key))||typeof m.t!=='number'||!(m.t>10&&m.t<900)||!Array.isArray(m.q)||m.q.length<40||m.q.length>2600||m.q.length%2||!m.q.every(v=>typeof v==='number'&&isFinite(v)))return false;for(let i=2;i<m.q.length;i+=2)if(m.q[i]<m.q[i-2]-20||m.q[i]>m.q[i-2]+400)return false;if(m.q[m.q.length-2]<8000)return false;const q=[];for(let i=0;i<m.q.length;i+=2)q.push(Math.round(num(m.q[i],0,2e5)),Math.round(num(m.q[i+1],-550,550)));const K=FL[m.key]||(FL[m.key]={}),old=K[name];if(old&&old.t===m.t)return false;delete K[name];K[name]={t:m.t,st:2,q};if(typeof m.dr==='string'&&m.dr.length===q.length/2&&/^[012]+$/.test(m.dr))K[name].dr=m.dr;for(const n of Object.keys(K).slice(0,-6))delete K[n];try{localStorage.setItem('ghgp-f',JSON.stringify(FL))}catch(e){}lineUi();return true}
// how long the ghost took to get this far round the lap
function ghostTime(p){const q=G.q,n=q.length/4;p*=10;let a=0,b=n-1;if(p<=q[0])return 0;if(p>=q[b*4]){const e=tr.L*10-q[b*4];return b*.1+(e>1?clamp((p-q[b*4])/e,0,1):1)*(G.t-b*.1)}while(b-a>1){const m=a+b>>1;q[m*4]<=p?a=m:b=m}return(a+(p-q[a*4])/Math.max(1,q[b*4]-q[a*4]))*.1}
function ghostMove(dt){if(!G)return;const on=G.q&&me.on&&state==='race'&&save.ghost!==false;if(!on){G.m.g.visible=false;return}
 const q=G.q,n=q.length/4,lt=time-me.lapT,T=lt%G.t,i=Math.min(n-1,Math.floor(T*10)),last=i===n-1,w=last?(T-i*.1)/Math.max(.01,G.t-i*.1):T*10-i,at=(k,m)=>{const a=q[i*4+k],b=last?(k?q[k]:tr.L*10):q[i*4+4+k];return lerp(a,b,clamp(w,0,1))/m};
 const p=at(0,10),o=(G.s=p,G.d=at(1,50),tr.at(p,oA));G.x=o.x-o.tz*G.d;G.z=o.z+o.tx*G.d;G.h=Math.atan2(o.tx,o.tz)+at(2,200);const fl=q[i*4+3];G.drift=!!(fl&1);G.boost=!!(fl&2);G.dir=fl&4?1:-1;G.mini=fl&8?.1:0;G.v=((last?tr.L*10:q[i*4+4])-q[i*4])/10/(last?Math.max(.02,G.t-i*.1):.1);G.steer=clamp(o.k*30,-1,1);G.vx=Math.sin(G.h)*G.v;G.vz=Math.cos(G.h)*G.v;G.prog=1e9;place(G,dt);
 const d=Math.hypot(G.x-cam.position.x,G.z-cam.position.z);G.m.g.visible=d>7.5&&Math.hypot(G.x-me.x,G.z-me.z)>1.2}
function practice(){if(building||ON||SP||state!=='menu')return;PR=true;for(const c of cars.splice(1))if(c.m)dropModel(c);start();setGhost();
 ghostSay()}
function ghostSay(){const b=best();if(ghostWho()==='off')return;if(G&&G.rob)say('Robot ghost: '+fmt(G.t),3,true);else if(!b.lap)say('Set a lap to make a ghost',3,true);else if(G&&!G.real)say('Ghost of your old best',3,true)}
function practiceStop(){PR=false;noGhost();release();field();menu()}
function finish(){me.auto=true;me.drift=false;const p=standing().indexOf(me)+1,b=best(),rec=!me.spec.op&&(!b.race||me.fin<b.race);if(rec)b.race=me.fin;learn();store.set(save);say(p===1?'You win':'Finish',2.4);if(W.party)W.party(p===1?2:1.2);[523,659,784,1047].forEach((f,i)=>Snd.tone(f,.3,.28,'square',Snd.fx,Snd.ctx?Snd.ctx.currentTime+i*.13:0));const at=clock;endAt=at+2.6;endRec=rec}
let endAt=0,endRec=false;
function results(){flush();endAt=0;const L=standing(),p=L.indexOf(me)+1,n=cars.length;$('rows').style.setProperty('--n',Math.ceil(n/2));$('rh').textContent=p===1?'You won the race':`You finished ${ord(p)}`;$('again').textContent=ON?'Back to lobby':'Race again';$('rmenu').textContent=ON?'Leave the lobby':SP?'Change cars':'Change car';if(SP){const[a,b]=drivers(),w=(a.fin||1e9)<=(b.fin||1e9)?a:b;$('rh').textContent=w.name+' wins';$('rnote').textContent=drivers().filter(c=>c.laps.length).map(c=>`${c.name} best lap ${fmt(Math.min(...c.laps))}`).join('. ')+'.'}else if(ON){if(me.dnf)$('rh').textContent='Out of time';$('rnote').textContent=me.laps.length?`Fastest lap ${fmt(Math.min(...me.laps))}.`:'';$('hud').hidden=true;$('res').hidden=false;return netRows()}
 if(!SP)$('rnote').textContent=`Fastest lap ${fmt(Math.min(...me.laps))}.${endRec?' New best race time.':''} ${me.spec.op?'Rival level stays the same in this car.':moved>0?`Rivals level up to ${shown(save.skill[MD.id].x)}.`:moved<0?`Rivals ease off to ${shown(save.skill[MD.id].x)}.`:`Rivals stay at level ${shown(save.skill[MD.id].x)}.`}`;
 const ref=time;$('rows').replaceChildren(...L.map((c,i)=>{const d=document.createElement('div');if(c.ctl)d.className='me';const t=c.fin||ref+(LAPS*tr.L-c.prog)/MD.avg;for(const v of[i+1,c.name,i?'+'+(t-(L[0].fin||t)).toFixed(2):fmt(t)]){const s=document.createElement('span');s.textContent=v;d.append(s)}return d}));$('hud').hidden=true;if(SP)VW[1].el.hidden=true;$('res').hidden=false}
// the online table keeps filling in while others are still driving
function netRows(){if(!ON||$('res').hidden)return;const L=standing(),t0=L[0].fin;$('rows').replaceChildren(...L.map((c,i)=>{const d=document.createElement('div');if(c===me)d.className='me';for(const v of[i+1,c.name+(c.human&&c!==me?' •':''),c.fin?(i?'+'+(c.fin-t0).toFixed(2):fmt(c.fin)):c.gone?'left':c.dnf?'no time':'racing']){const s=document.createElement('span');s.textContent=v;d.append(s)}return d}));setTimeout(netRows,600)}
function pause(v){if(state!=='race'&&state!=='count')return;if(drivers().every(c=>c.fin))return;paused=v&&!ON;$('restart').hidden=!!ON;$('restart').textContent=PR?'Start again':'Restart race';$('resume').textContent=PR?'Keep driving':'Keep racing';$('gho').hidden=!PR;ghoUi();lineUi();$('ph').textContent=ON?'Race still going':'Paused';$('quit').textContent=ON?'Leave the lobby':SP?'Change cars':'Back to menu';if(v){release();flush()}if(v&&$('pmenu').hidden)fresh0=true;$('pmenu').hidden=!v}
let fresh0=false;// the pause panel has opened and no new touch has started on it yet

/* ---------- head-up display ---------- */
let mBase,mT;
function drawMapBase(){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<tr.N;i++){a=Math.min(a,tr.X[i]);b=Math.max(b,tr.X[i]);c=Math.min(c,tr.Z[i]);d=Math.max(d,tr.Z[i])}const s=Math.min(280/(b-a),232/(d-c));mT=(x,z)=>[312-16-(b-x)*s,16+(z-c)*s];mBase=document.createElement('canvas');mBase.width=312;mBase.height=264;const g=mBase.getContext('2d');g.lineJoin='round';for(const[w,k]of[[17,'#0d3340cc'],[8,'#fff8ec']]){g.beginPath();for(let i=0;i<tr.N;i+=3)g.lineTo(...mT(tr.X[i],tr.Z[i]));g.closePath();g.lineWidth=w;g.strokeStyle=k;g.stroke()}const[x,y]=mT(tr.X[0],tr.Z[0]);g.fillStyle='#ff5a3c';g.fillRect(x-3,y-13,6,26)}
function hud(v){const c=v.c,L=v.last,set=(id,t)=>{if(L[id]!==t){L[id]=t;v.q(id).textContent=t}},p=standing().indexOf(c)+1;if(PR){const lt=me.on?time-me.lapT:0;let t='';if(G&&G.q&&me.on&&save.ghost!==false){const d=lt-ghostTime(c.prog-c.lap*tr.L);t=(d<0?'-':'+')+Math.abs(d).toFixed(1);const up=d<0;if(L.up!==up){L.up=up;v.q('pos').className=up?'up':'down'}}if(L.p!==t){L.p=t;v.q('pos').textContent=t}set('lap',me.on?`Lap ${c.lap+1}`:'Warm up');set('time',fmt(lt));const b=best().lap;set('last',b?'Best '+fmt(b):'')}else if(L.p!==p){L.p=p;v.q('pos').className='';v.q('pos').innerHTML=p+'<sup>'+ord(p).slice(String(p).length)+'</sup>'}if(!PR){set('lap',`Lap ${clamp(c.lap+1,1,LAPS)} of ${LAPS}`);set('time',fmt(c.fin||time))}set('mph',String(Math.round(Math.hypot(c.vx,c.vz)*2.75)));v.q('nfill').style.transform=`scaleX(${c.nit.toFixed(3)})`;v.q('nitro').classList.toggle('off',c.nit<.03);
 {const L2=PR?[]:cars.filter(q=>q!==c&&!q.gone&&q.prog<c.prog-3&&q.prog>c.prog-26).sort((a,b)=>b.prog-a.prog),el=v.q('rear').children;for(let i=0;i<2;i++){const q=L2[i],g=q?c.prog-q.prog:99;el[i].style.opacity=q?clamp(1.25-g/26,.25,1):0;if(q)el[i].style.transform=`translateX(${clamp((q.d-c.d)*22,-150,150)}px) scale(${clamp(1.5-g/26,.6,1.35)})`}}
 const mx=v.mx||(v.mx=v.q('map').getContext('2d'));mx.clearRect(0,0,312,264);mx.drawImage(mBase,0,0);if(PR&&G&&G.q&&me.on&&state==='race'&&save.ghost!==false){const[x,y]=mT(G.x,G.z);mx.beginPath();mx.arc(x,y,10,0,7);mx.fillStyle=G.rob?'#ffa14d':'#8fe9ff';mx.fill();mx.lineWidth=4;mx.strokeStyle='#0d3340';mx.stroke()}for(let i=cars.length-1;i>=0;i--){const q=cars[i];if(q.gone)continue;const[x,y]=mT(q.x,q.z),big=q===c;mx.beginPath();mx.arc(x,y,big?13:q.human?12:9,0,7);mx.fillStyle=(ON||SP)&&q.human?q.hue:big?'#ff5a3c':'#2aa6a0';mx.fill();mx.lineWidth=4;mx.strokeStyle=big?'#fff8ec':'#0d3340';mx.stroke()}
 if(c.wrong>.7&&v.mt<=0)say('Turn around',.6,true,c)}

/* ---------- controls ---------- */
const knob=v=>{v.q('knob').style.transform=`translateX(${v.inp.padOn?v.inp.pad*v.q('pad').clientWidth*.42:0}px)`};
function release(){for(const v of VW){Object.assign(v.inp,mkInp());v.q('drift').classList.remove('on');v.q('nitro').classList.remove('on');knob(v)}}
function bindView(v){const inp=v.inp,pad=v.q('pad');let id=null;const mv=e=>{const r=pad.getBoundingClientRect(),x=(v.flip?-1:1)*(e.clientX-r.left-r.width/2)/(r.width*.36);inp.pad=Math.abs(x)<.1?0:clamp(Math.sign(x)*(.22+Math.abs(x)*.78),-1,1);inp.padOn=true;knob(v)};
 pad.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;try{pad.setPointerCapture(id)}catch(_){}mv(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(k,e=>{if(e.pointerId===id){id=null;inp.padOn=false;inp.pad=0;knob(v)}});
 for(const k of['drift','nitro']){const b=v.q(k);let q=null;b.addEventListener('pointerdown',e=>{e.preventDefault();q=e.pointerId;try{b.setPointerCapture(q)}catch(_){}inp[k]=true;b.classList.add('on');if(k==='nitro'&&v.c.nit>.03)Snd.hiss(.5,.3,700)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(e.pointerId===q){q=null;inp[k]=false;b.classList.remove('on')}})}
 // pointerup as well as click, because a click never comes while other fingers are on the screen
 for(const n of['pointerup','click'])v.q('pause').addEventListener(n,()=>pause(true))}
function binds(){
 bindView(P1);
 const typing=e=>e.target&&e.target.tagName==='INPUT',key=(e,v)=>{if(typing(e))return;if(v&&(e.ctrlKey||e.metaKey||e.altKey))return;const k=(e.key||'').toLowerCase();
  if(SP&&k.startsWith('arrow')){const w=VW[1],i=w.inp;if(paused||state==='menu')return;if(k==='arrowleft')i.l=v;else if(k==='arrowright')i.r=v;else{const n=k==='arrowdown'?'drift':'nitro';i[n]=!!v;w.q(n).classList.toggle('on',!!v)}return e.preventDefault()}
  if(k==='arrowleft'||k==='a')inp.l=v;else if(k==='arrowright'||k==='d')inp.r=v;else if(k==='j'||k===' '||k==='arrowdown'||k==='s'){if(state==='menu'||paused||!$('res').hidden)return;inp.drift=!!v;$('drift').classList.toggle('on',!!v)}else if(k==='i'||k==='shift'||k==='arrowup'||k==='w'){if(v&&!e.repeat&&state==='race'&&!paused&&me.nit>.03)Snd.hiss(.5,.3,700);inp.nitro=!!v;$('nitro').classList.toggle('on',!!v)}else if((k==='escape'||k==='p')&&v&&!e.repeat)return pause($('pmenu').hidden);else return;e.preventDefault()};
 addEventListener('keydown',e=>key(e,1));addEventListener('keyup',e=>key(e,0));
 // two fingers must never zoom or drag the page, wherever they land
 const stop=e=>{if(e.cancelable)e.preventDefault()},np={passive:false,capture:true};
 for(const k of['touchstart','touchmove','touchend'])addEventListener(k,e=>{if(e.touches.length>1||(k!=='touchend'&&e.target.closest&&e.target.closest('#hud,#gl')&&!e.target.closest('#pause'))||(k==='touchmove'&&!(e.target.closest&&e.target.closest('.over'))))stop(e)},np);
 for(const k of['gesturestart','gesturechange','gestureend','contextmenu','selectstart','dblclick'])addEventListener(k,e=>{if(!typing(e))stop(e)},np);addEventListener('wheel',e=>{if(e.ctrlKey)stop(e)},np);
 // every touch wakes the sound, so it also returns after the phone was locked or the app was left
 for(const k of['pointerup','touchend','click','keydown'])addEventListener(k,()=>Snd.start(),{capture:true,passive:true});
 $('mode').replaceChildren(...MODES.map((m,i)=>{const b=document.createElement('button');b.textContent=m.name;b.onclick=()=>chooseMode(i);return b}));$('prev').onclick=()=>pick(-1);$('next').onclick=()=>pick(1);
 for(const k of['ln1','ln2','ln3'])$(k).onclick=lineNext;$('go').onclick=()=>{if(!building&&!ON)start()};$('restart').onclick=()=>{if(building||ON)return;start();if(PR)setGhost()};$('prac').onclick=practice;$('gho').onclick=()=>{const O=robotLap()?['me','com','off']:['me','off'],w=O[(O.indexOf(ghostWho())+1)%O.length];save.ghost=w!=='off';if(w!=='off'&&(w==='com'||robotLap()))save.gho=w;setGhost();ghoUi();still=false;store.set(save)};$('again').onclick=()=>{ON?ON.over():building||start()};// the tap that opens this panel can also land on whichever button appears under the finger
 $('pmenu').addEventListener('pointerdown',()=>{fresh0=false},true);$('pmenu').addEventListener('click',e=>{if(fresh0&&e.detail)e.stopPropagation()},true);$('resume').onclick=()=>pause(false);$('quit').onclick=$('rmenu').onclick=()=>{ON?ON.quit():SP?splitStop():PR?practiceStop():menu()};
 const opt=()=>{for(const[k,n,v]of[['mus','Music',save.music],['snd','Effects',save.sfx]]){$(k).textContent=n+(v?' on':' off');$(k).setAttribute('aria-pressed',!!v)}Snd.opt(save.music,save.sfx);store.set(save)};[...$('gfx').children].forEach((b,i)=>b.onclick=()=>{if(save.gfx===i||building)return;save.gfx=i;tier=wish=0;saver();size();store.set(save);warm()});$('gear').onclick=()=>{if(!building)show('sets')};$('sdone').onclick=()=>show('menu');$('mus').onclick=()=>{save.music=!save.music;opt()};$('snd').onclick=()=>{save.sfx=!save.sfx;opt()};opt();
 const de=document.documentElement;$('full').hidden=!(document.fullscreenEnabled&&de.requestFullscreen);$('full').onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():de.requestFullscreen({navigationUI:'hide'});p&&p.catch&&p.catch(()=>{$('full').hidden=true})}catch(e){$('full').hidden=true}};
 addEventListener('resize',()=>R&&W&&size());document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();pause(true);if(Snd.ctx)Snd.ctx.suspend();if(Snd.el)Snd.el.pause()}else if(Snd.ctx)Snd.start()});addEventListener('blur',release);
}
/* ---------- loop ---------- */
// Split screen: side by side when the screen is wide, face to face (one half turned round) when it is tall.
function share(){const w=innerWidth,h=innerHeight,side=w>=h,B=document.body.classList;B.add('split');B.toggle('side',side);B.toggle('face',!side);const[a,b]=VW;if(side){Object.assign(a,{x:0,y:0,w:w/2,h,flip:false});Object.assign(b,{x:w/2,y:0,w:w/2,h,flip:false})}else{Object.assign(a,{x:0,y:0,w,h:h/2,flip:false});Object.assign(b,{x:0,y:h/2,w,h:h/2,flip:true})}}
// cfg: {bots, picks:[index for player 1, index for player 2]}
function splitStart(cfg){
 if(ON||building)return;SP=cfg;const el=$('hud').cloneNode(true);el.classList.add('h2');$('hud').after(el);const P2=mkView(el,mkInp(),{yaw:0,x:0,y:0,z:0,shake:0,fov:60});VW=[P1,P2];bindView(P2);
 for(const c of cars)if(c.m)dropModel(c);const n=cfg.bots?MD.n:2,T=MD.teams;cars=[...Array(n)].map((_,id)=>({id}));me=P1.c=cars[0];P2.c=cars[1];VW.forEach((v,i)=>{const c=v.c;c.ctl=v.inp;c.cs=v.cs;c.human=true;c.hue=HUE[i];c.name='Player '+(i+1);const k=cfg.picks[i];c.team=k;if(T)setModel(c,T[k][1],T[k][2],0,k+2);else{const q=CARS[k];setModel(c,q.paint,q.trim,q.wing,1,q.style)}c.spec=MD.spec||CARS[k]});
 const free=T?mix(T.map((_,i)=>i).filter(i=>!cfg.picks.includes(i))):[0,1,2,3,4];cars.slice(2).forEach((c,i)=>{const k=c.team=free[i%free.length];T?setModel(c,T[k][1],T[k][2],0,k+2):setModel(c,...RIVALS[k].slice(1,4),1,RIVALS[k][4]);c.name=T?T[k][0]:RIVALS[k][0]});
 Snd.pitch=MD.pitch;for(const v of VW)tag(v.c);start()}
function splitGrid(){const n=cars.length,a=Math.min(MD.slot,n-1),mine=mix([a,a-1]),rest=mix([...Array(n).keys()].filter(i=>!mine.includes(i)));cars.forEach((c,i)=>{const slot=i<2?mine[i]:rest[i-2],[q,d]=spot(slot),nm=c.name;fresh(c,q,d);c.name=nm;if(i>1){c.skill=lerp(1.01,MD.roll?.984:.968,slot/n);c.agg=.3+Math.random()*.7}});firstFin=0}
let firstFin=0;
function splitFin(c){c.auto=true;c.drift=false;const p=standing().indexOf(c)+1,left=drivers().some(q=>!q.fin);say('Finished '+ord(p),left?60:2.4,true,c);[523,659,784].forEach((f,i)=>Snd.tone(f,.3,.25,'square',Snd.fx,Snd.ctx?Snd.ctx.currentTime+i*.13:0));if(!firstFin)firstFin=time;if(!left){if(W.party)W.party(1.5);endAt=clock+2.6}}
function splitStop(){if(!SP)return;release();SP=null;VW[1].el.remove();VW=[P1];endAt=0;document.body.classList.remove('split','side','face');for(const c of cars)if(c.m)dropModel(c);cars=[];field();size();menu()}
let vdt=0;
// a car right in front of the lens turns see-through, so it neither blocks the road nor vanishes; name tags go when too close to read
function clear(own){for(const c of cars){if(!c.m)continue;const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);c.m.g.visible=!c.gone;c.m.see.value=c===own||state==='menu'?1:clamp((d-3.4)/3.8,0,1)*.66+.34;if(c.tag)c.tag.visible=c!==own&&d>17}}
// in the city the road is wet: with fancy graphics it mirrors the real street, otherwise painted mirror images of the lights do
const mA0=new V3,mB0=new V3,mN=new V3;
function mirror(all){if(!W.wetU)return;const on=fancy();if(!all)for(const m of W.wet||[])m.visible=!on;if(!on){W.wetU.wOn.value=0;return}
 let o=tr.at(me.s+3,oA);mA0.set(o.x,o.y,o.z);o=tr.at(me.s+34,oA);mB0.set(o.x,o.y,o.z);const l=Math.max(1,Math.hypot(mB0.x-mA0.x,mB0.z-mA0.z)),k=(mB0.y-mA0.y)/l/l;mN.set(-(mB0.x-mA0.x)*k,1,-(mB0.z-mA0.z)*k).normalize();
 const hide=[...W.dull,...W.wet,parts,skid,streak,...(line?[line]:[])],pts=[];if(W.halo)pts.push({get value(){return W.halo.material.size},set value(v){W.halo.material.size=v}});if(W.fwU)pts.push(W.fwU.h);post.mirror(scene,cam,W.wetU,mA0,mN,hide,pts)}
function draw(){lineTick();
 if(!SP){clear(me);mirror();if(!(fancy()&&post.render(scene,cam,look())))R.render(scene,cam);return}
 const W0=innerWidth,H0=innerHeight,menuOn=state==='menu';R.setScissorTest(true);
 for(const v of VW){V=v;cam.aspect=v.w/v.h;camera(vdt,snapV);light(vdt);streaks(vdt/2);W.tick(clock,cam);parts.material.uniforms.h.value=R.getPixelRatio()*v.h/(2*Math.tan(cam.fov*Math.PI/360));W.pxh=parts.material.uniforms.h.value;if(W.snowU)W.snowU.h.value=W.pxh;clear(v.c);R.setViewport(v.x,v.y,v.w,v.h);R.setScissor(v.x,v.y,v.w,v.h);R.render(scene,cam)}
 V=null;snapV=false;vdt=0;R.setScissorTest(false);R.setViewport(0,0,W0,H0)}
const H=1/90;let acc=0,prev=0;
function sim(dt){if(ON&&state==='count')count=ON.left()+.1+dt;if(state==='count')countdown(dt);if(state==='race')time=ON?Math.max(time,ON.clock()):time+dt;for(const c of cars)c.ctl?drive(c,dt):c.net?netCar(c,dt):rival(c,dt);bump();if(state==='race'){laps();if(me.ctl&&!me.fin&&!SP&&!me.spec.op)record(me)}}
function frame(dt){clock+=dt;if(ON&&ON.late&&ON.late()&&!me.fin&&state==='race'){me.auto=true;me.dnf=true;ON.late=null;endAt=clock}if(!paused){if(state!=='menu'){acc+=dt;while(acc>=H){acc-=H;sim(H)}}for(const c of cars)if(!c.gone&&c.m)place(c,dt);if(PR)ghostMove(dt);if(state!=='menu')for(const v of VW)hud(v);if(ON&&state!=='menu')netSend();stepFx(dt);if(SP)vdt+=dt;else{streaks(dt);camera(dt);light(dt)}if(W.drop)W.drop(state==='count'?clamp((count-.1)/3.5,0,1):state==='menu'?1:0);if(!SP)W.tick(clock,cam);for(const v of VW)if(v.mt>0&&(v.mt-=dt)<=0)v.q('msg').textContent='';if(SP&&firstFin&&!endAt&&$('res').hidden&&time>firstFin+60)endAt=clock;if(endAt&&clock>endAt)results()}
 parts.material.uniforms.h.value=R.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));W.pxh=parts.material.uniforms.h.value;if(W.snowU)W.snowU.h.value=W.pxh;const o=tr.at(me.s,oA);Snd.engine(me.v,me.spec.top,state!=='menu'&&!paused,me.slip||0,me.boost,tr.flag[o.i]===1)}
let hold=false;
function loop(t){requestAnimationFrame(loop);if(hold)return;const ms=t-prev,race=(state==='race'||state==='count')&&$('res').hidden;
 // 60 pictures a second while racing (30 with battery saver), 30 in menus, and none at all while paused
 if(ms<(race&&save.gfx?1000/60:1000/30)-4)return;if(paused&&still){prev=t;return}prev=t;quality(ms);frame(Math.min(ms/1000||0,ON?.12:.05));draw();still=paused}
function saver(){const n=[768,1024,1536][save.gfx],h=W.sun.shadow;if(h.mapSize.x!==n){h.mapSize.set(n,n);if(h.map){h.map.dispose();h.map=null}}fancyUi()}
window.game={ready:false,get fancy(){return fancy()},warm,get tier(){return[tier,wish]},get post(){return post},quality:ms=>quality(ms),MODES,practice,lineOut,lineIn,lineNext,lineName,lineUi,setLine,get line(){return line},get FL(){return FL},get PR(){return PR},get G(){return G},GS,loop:t=>loop(t),get mode(){return save.mode},get busy(){return building},goTo(m,t){if(building||state!=='menu')return false;if(save.mode!==m){chooseMode(m);return false}if(save.track!==t){chooseTrack(t);return false}return true},pick,menu,show,netStart,netStop,netTake,netGone,store:()=>store.set(save),get ON(){return ON},get LV(){return LV},chooseMode,get MD(){return MD},mem:()=>({...R.info.memory}),chooseTrack,sim,frame,inp,save,start,standing,get me(){return me},get cars(){return cars},get state(){return state},get time(){return time},get tr(){return tr},get W(){return W},get cam(){return cam},get scene(){return scene},get info(){return R.info.render},hold(v){hold=v},render(){draw()},splitStart,splitStop,get SP(){return SP},get views(){return VW},free(p,l,f=60){cam.clearViewOffset();cam.fov=f;cam.updateProjectionMatrix();cam.position.set(...p);cam.lookAt(...l);W.tick(clock,cam);R.render(scene,cam)}};
binds();init();
}

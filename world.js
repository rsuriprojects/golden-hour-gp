// Circuits, terrain, sky and scenery. To add a circuit, make another entry like the two below and list it in TRACKS.
'use strict';
const PELICAN={name:'Pelican Island',tag:'Beach, tunnel and a long bridge',inner:-1,pace:1,sun:[.78,.36,.42],light:[.78,.36,.42],fog:[0xe8a97c,.0011],hemi:[0xa9d4f2,0xb98a5a,1.75],dir:[0xffc98a,4.2],expo:.92,dust:[.72,.58,.38],
 sky:{top:'.055,.24,.50',mid:'.36,.60,.74',hor:'.90,.56,.42',hot:'1.25,.56,.17',g1:'1.,.42,.10',g2:'1.,.62,.25',c0:'.62,.44,.50',c1:'1.45,.98,.66',c2:'1.15,.86,.72'},
 pts:[[-180,4,292],[-40,4,300],[110,4,298],[250,5,272],[340,9,190],[332,14,95],[268,20,28],[284,26,-55],[368,31,-125],[405,33,-215],[330,34,-285],[215,32,-248],[95,28,-222],[-20,24,-250],[-130,20,-308],[-250,17,-302],[-350,13,-225],[-392,10,-115],[-325,8,-25],[-235,7,25],[-215,6,100],[-295,5,155],[-345,4,225],[-290,4,284]],
 tunnel:[[150,-228],[10,-242]],bridge:[[-168,-315],[-352,-222]]};
const FROST={name:'Frostpeak Pass',tag:'Switchbacks and snow at dusk',inner:1,snow:true,pace:1.07,sea:7.5,sun:[-.80,.05,.45],light:[-.42,.62,.52],fog:[0x8c92bd,.00125],hemi:[0xa9bdff,0x8b93c4,1.7],dir:[0xffd9c4,2.3],expo:.95,dust:[.85,.9,1],lake:[288,-18],
 sky:{top:'.018,.045,.15',mid:'.10,.19,.42',hor:'.36,.34,.60',hot:'1.20,.50,.34',g1:'1.,.35,.22',g2:'1.,.5,.3',c0:'.13,.15,.32',c1:'.95,.48,.50',c2:'.55,.42,.62'},
 pts:[[170,10,290],[40,10,297],[-90,10,291],[-215,12,266],[-300,16,195],[-285,21,105],[-195,26,70],[-128,31,8],[-185,37,-62],[-290,42,-72],[-372,48,-140],[-345,54,-238],[-235,59,-268],[-130,61,-226],[-30,61,-236],[80,57,-278],[182,51,-252],[214,45,-165],[135,39,-108],[98,34,-28],[176,29,14],[290,25,-18],[383,20,28],[392,15,130],[330,11,205],[268,10,262]],
 tunnel:[[-150,-233],[20,-248]],bridge:[[206,8],[360,8]]};
// A banked oval: two straights joined by two half circles, driven anticlockwise.
const ovalPts=(H,R)=>{const p=[],n=12;for(let x=0;x<H;x+=25)p.push([x,8,R]);for(let k=0;k<=n;k++){const a=Math.PI/2-k/n*Math.PI;p.push([H+Math.cos(a)*R,8,Math.sin(a)*R])}for(let x=H-25;x>-H;x-=25)p.push([x,8,-R]);for(let k=0;k<=n;k++){const a=-Math.PI/2-k/n*Math.PI;p.push([-H+Math.cos(a)*R,8,Math.sin(a)*R])}for(let x=-H+25;x<0;x+=25)p.push([x,8,R]);return p};
const MESA={name:'Red Mesa Speedway',tag:'Banked desert oval',inner:1,dry:true,oval:true,laps:6,base:8,pace:1,sun:[.45,.62,-.64],light:[.42,.66,-.62],fog:[0xdcc3a6,.00062],hemi:[0xbfdcff,0xc98f62,1.75],dir:[0xfff0d6,3.9],expo:.88,dust:[.8,.6,.42],
 sky:{top:'.035,.17,.52',mid:'.17,.43,.80',hor:'.62,.68,.72',hot:'.82,.76,.66',g1:'.30,.24,.16',g2:'.9,.8,.6',c0:'.55,.60,.72',c1:'1.25,1.2,1.12',c2:'1.0,1.0,1.0'},pts:ovalPts(200,145)};
// New Year's Eve in the city. The big sign always shows the year that is about to start.
const METRO={name:'Midnight City',tag:"New Year's Eve, fireworks and neon",inner:-1,city:true,pace:1.045,sun:[.72,.06,-.55],light:[-.35,.74,.45],fog:[0x1d2531,.0019],hemi:[0xa3b2cc,0x6e665e,1.25],dir:[0xd3dcee,1.3],expo:1.02,dust:[.6,.6,.72],
 sky:{top:'.005,.009,.024',mid:'.014,.024,.052',hor:'.060,.072,.112',hot:'.26,.17,.13',g1:'.22,.13,.08',g2:'.14,.1,.08',c0:'.03,.03,.08',c1:'.26,.14,.26',c2:'.16,.12,.24'},
 pts:[[-200,4.5,285],[-60,4.5,286],[90,4.5,286],[205,4.5,284],[262,4.5,255],[282,4.5,195],[284,4.5,115],[306,4.5,52],[366,4.5,18],[398,4.5,-38],[390,5,-104],[340,6,-142],[262,8,-150],[186,10,-166],[146,12,-222],[96,13,-276],[20,14,-292],[-90,14,-292],[-205,12,-290],[-322,9,-274],[-382,7,-222],[-388,5.5,-136],[-348,4.5,-78],[-268,4.5,-64],[-170,4.5,-62],[-112,4.5,-26],[-116,4.5,36],[-172,4.5,74],[-266,4.5,84],[-342,4.5,112],[-376,4.5,178],[-350,4.5,246],[-288,4.5,280]],
 tunnel:[[-318,-66],[-186,-62]],bridge:[[-30,-292],[-210,-290]]};
// A volcano that never sleeps. pools: lakes of lava as [x, z, radius, height]; the first one has the bridge over it.
const EMBER={name:'Ember Island',tag:'Erupting volcano, lava under the bridge',inner:-1,lava:true,pace:1.03,sun:[.62,.05,-.78],light:[-.45,.62,.55],fog:[0x3a1c24,.0013],hemi:[0xb4aed6,0xc2562c,1.6],dir:[0xffd2b4,2.1],expo:1.0,dust:[.34,.29,.30],cone:[-10,-30],
 twin:[880,262,235,270],
 // rivers of lava beside the road: from and to as a share of the lap, and the side (1 right, -1 left, 0 both)
 chan:[[.05,.118,1],[.185,.285,-1],[.335,.405,1],[.475,.548,-1],[.665,.735,1],[.80,.90,0]],
 pools:[[-125,-300,116,27],[-60,178,46,6],[166,30,42,17],[-128,62,44,8]],
 sky:{top:'.012,.010,.028',mid:'.050,.030,.066',hor:'.24,.065,.060',hot:'.78,.17,.045',g1:'.7,.16,.04',g2:'.6,.2,.06',c0:'.045,.032,.050',c1:'.62,.13,.06',c2:'.16,.08,.11'},
 pts:[[-210,8,300],[-80,8,301],[70,8,299],[200,9,290],[292,12,252],[330,17,185],[312,23,112],[262,28,62],[250,33,5],[292,38,-48],[368,42,-84],[402,44,-150],[352,45,-214],[262,44,-226],[190,43,-216],[120,42,-212],[52,40,-244],[-20,37,-290],[-125,34,-304],[-225,33,-288],[-296,29,-232],[-290,23,-164],[-226,20,-124],[-208,18,-68],[-262,16,-26],[-356,14,-8],[-410,12,52],[-396,10,130],[-402,9,208],[-364,8,272],[-290,8,298]],
 tunnel:[[236,-224],[128,-212]],bridge:[[-32,-294],[-216,-290]]};
const TRACKS=[PELICAN,FROST,MESA,METRO,EMBER];
const V3=THREE.Vector3,C3=THREE.Color,M4=THREE.Matrix4;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.28+noise(x*4.3,y*4.3+3)*.17;

/* ---------- track ---------- */
function makeTrack(def){
 const curve=new THREE.CatmullRomCurve3(def.pts.map(p=>new V3(...p)),true,'centripetal');
 curve.arcLengthDivisions=3000;
 const L0=curve.getLength(),N=Math.round(L0/3),X=new Float32Array(N),Y=X.slice(),Z=X.slice(),TX=X.slice(),TZ=X.slice(),K=X.slice(),B=X.slice(),S=X.slice(),LINE=X.slice(),VP=X.slice(),flag=new Uint8Array(N);
 for(let i=0;i<N;i++){const p=curve.getPointAt(i/N);X[i]=p.x;Y[i]=p.y;Z[i]=p.z}
 const LW=def.oval?7.4:5.2,w=i=>((i%N)+N)%N,smooth=(A,n)=>{for(;n--;){const o=A.slice();for(let i=0;i<N;i++)A[i]=(o[w(i-1)]+2*o[i]+o[w(i+1)])/4}};
 smooth(Y,60);
 let L=0;for(let i=0;i<N;i++)L+=Math.hypot(X[w(i+1)]-X[i],Z[w(i+1)]-Z[i]);const ds=L/N;
 for(let i=0;i<N;i++){const a=w(i-1),b=w(i+1),x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);TX[i]=x/l;TZ[i]=z/l;S[i]=(Y[b]-Y[a])/l}
 for(let i=0;i<N;i++){const a=w(i-1),b=w(i+1);K[i]=((TX[b]-TX[a])*-TZ[i]+(TZ[b]-TZ[a])*TX[i])/(2*ds)}
 smooth(K,14);for(let i=0;i<N;i++)B[i]=def.oval?clamp(-K[i]*58,.05,.33):clamp(-K[i]*4.5,-.1,.1);smooth(B,def.oval?260:20);
 if(def.oval){for(let i=0;i<N;i++)Y[i]=def.base+12.2*Math.tan(B[i]);for(let i=0;i<N;i++)S[i]=(Y[w(i+1)]-Y[w(i-1)])/(2*ds)}
 const near=(x,z)=>{let b=0,d=1e9;for(let i=0;i<N;i++){const q=(X[i]-x)**2+(Z[i]-z)**2;if(q<d){d=q;b=i}}return[b,Math.sqrt(d)]};
 const mark=(r,f)=>{const a=near(...r[0])[0],b=near(...r[1])[0];for(let i=a;i!==b;i=w(i+1))flag[i]=f;return[a,b]};
 const tun=def.tunnel&&mark(def.tunnel,1),bri=def.bridge&&mark(def.bridge,2);
 // racing line: relax towards the straightest path that stays on the tarmac
 for(const h of[24,12,6,3])for(let n=0;n<500;n++)for(let i=0;i<N;i++){const a=w(i-h),b=w(i+h),ax=X[a]-TZ[a]*LINE[a],az=Z[a]+TX[a]*LINE[a],bx=X[b]-TZ[b]*LINE[b],bz=Z[b]+TX[b]*LINE[b],t=((ax+bx)/2-X[i])*-TZ[i]+((az+bz)/2-Z[i])*TX[i];LINE[i]=lerp(LINE[i],clamp(t,-LW,LW),.5)}
 smooth(LINE,30);
 // speed profile along that line
 const lk=new Float32Array(N);
 for(let i=0;i<N;i++){const p=j=>{j=w(j);return[X[j]-TZ[j]*LINE[j],Z[j]+TX[j]*LINE[j]]},a=p(i-3),b=p(i),c=p(i+3),u=Math.atan2(b[0]-a[0],b[1]-a[1]);let d=Math.atan2(c[0]-b[0],c[1]-b[1])-u;d=Math.atan2(Math.sin(d),Math.cos(d));lk[i]=Math.abs(d)/(3*ds)}
 smooth(lk,6);for(let i=0;i<N;i++)VP[i]=Math.min(75,Math.sqrt(33/Math.max(lk[i],.0015)));
 for(let n=0;n<2;n++)for(let i=N-1;i>=0;i--)VP[i]=Math.min(VP[i],Math.sqrt(VP[w(i+1)]**2+2*17*ds));
 const o={};
 const at=(s,out=o)=>{s=((s%L)+L)%L;const f=s/ds,i=Math.floor(f)%N,j=(i+1)%N,t=f-Math.floor(f);out.i=i;
  for(const[k,A]of[['x',X],['y',Y],['z',Z],['tx',TX],['tz',TZ],['k',K],['b',B],['s',S],['line',LINE],['v',VP]])out[k]=A[i]+(A[j]-A[i])*t;
  const l=Math.hypot(out.tx,out.tz);out.tx/=l;out.tz/=l;return out};
 const p3=(i,d,y=0,out=new V3)=>{i=w(i);return out.set(X[i]-TZ[i]*d,Y[i]+d*Math.tan(B[i])+y,Z[i]+TX[i]*d)};
 return{chan:def.chan,N,L,ds,X,Y,Z,TX,TZ,K,B,LINE,VP,flag,near,at,p3,w,tun,bri,oval:!!def.oval,edge:def.oval?99:9.3};
}

/* ---------- geometry batching ---------- */
class Batch{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
 add(g,col,m){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,c=new C3(col);
  for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));this.c.push(c.r,c.g,c.b);U?this.u.push(U.getX(i),U.getY(i)):this.u.push(0,0)}return this}
 quad(a,b,c,d,col,uv=[0,0,1,0,1,1,0,1],nn){const n=nn||new V3().subVectors(b,a).cross(new V3().subVectors(d,a)).normalize(),q=[a,b,c,a,c,d],t=[0,1,2,0,2,3],k=Array.isArray(col)?col:null,cc=k?null:new C3(col);
  q.forEach((v,i)=>{this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);const e=k?k[t[i]]:cc;this.c.push(e.r,e.g,e.b);this.u.push(uv[t[i]*2],uv[t[i]*2+1])});return this}
 geo(){const g=new THREE.BufferGeometry;for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));return g}}
// soften normals between faces that meet at a shallow angle
function crease(g,deg=38){const P=g.attributes.position,F=[],map={},cos=Math.cos(deg*Math.PI/180),a=new V3,b=new V3,c=new V3,N=new Float32Array(P.count*3);
 for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);F.push(b.clone().sub(a).cross(c.clone().sub(a)));for(let j=0;j<3;j++){const k=[P.getX(i+j),P.getY(i+j),P.getZ(i+j)].map(v=>Math.round(v*500)).join();(map[k]||(map[k]=[])).push(i/3)}}
 const U=F.map(f=>f.clone().normalize());
 for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*500)).join(),f=i/3|0;a.set(0,0,0);for(const q of map[k])if(U[q].dot(U[f])>cos)a.add(F[q]);a.normalize();N.set([a.x,a.y,a.z],i*3)}
 g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g}
const T=(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0)=>new M4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(sx,sy,sz));
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=8,open=false)=>new THREE.CylinderGeometry(a,b,h,n,1,open);
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}

/* ---------- sky colour shared by dome, sea and haze ---------- */
const SKY=k=>`
vec3 skyBase(vec3 d,vec3 sun){float h=max(d.y,0.);float s=max(dot(d,sun),0.);
 float az=pow(max(dot(normalize(vec2(d.x,d.z)+1e-5),normalize(sun.xz)),0.),2.);
 vec3 top=vec3(${k.top}),mid=vec3(${k.mid}),hor=mix(vec3(${k.hor}),vec3(${k.hot}),az);
 vec3 c=mix(hor,mid,smoothstep(0.,.26,h));c=mix(c,top,smoothstep(.16,.85,h));
 c+=vec3(${k.g1})*pow(s,6.)*.42+vec3(${k.g2})*pow(s,70.)*.9;return c;}
`;
function makeSky(R,scene,def){const SUN=new V3(...def.sun).normalize(),k=def.sky,night=def.snow||def.city||def.lava;
 const rt=new THREE.WebGLRenderTarget(2048,1024,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false});
 rt.texture.mapping=THREE.EquirectangularReflectionMapping;rt.texture.wrapS=THREE.RepeatWrapping;
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{sun:{value:SUN},moon:{value:new V3(...def.light).normalize()}},depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`precision highp float;varying vec2 v;uniform vec3 sun,moon;${SKY(k)}
  float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
  void main(){float a=(v.x-.5)*6.2831853,e=(v.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));
   vec3 c=skyBase(d,sun);float s=max(dot(d,sun),0.);
   ${night?`vec2 sg=v*vec2(420.,210.);vec2 si=floor(sg);float sr=h2(si);vec2 so=vec2(h2(si+7.),h2(si+13.))*.6+.2;c+=vec3(1.,.95,.9)*step(.955,sr)*smoothstep(.16,.0,length(fract(sg)-so))*(sr-.95)*42.*smoothstep(.12,.4,d.y);
   ${def.city||def.lava?'':`for(int i=0;i<2;i++){float q=float(i),w0=a+fb(vec2(a*2.2+q*5.,q))*1.1;float base=.34+q*.13+.09*sin(a*2.+q*2.)+.10*fb(vec2(a*3.+q*9.,2.));float y=d.y-base;float band=smoothstep(-.015,.02,y)*exp(-max(y,0.)*(8.-q*2.));float ray=.45+.75*ns(vec2(w0*26.,q*3.));float on=smoothstep(.1,.7,ns(vec2(a*1.3+4.+q*3.,1.)));c+=mix(vec3(.08,.95,.55),vec3(.45,.25,.95),clamp(y*4.5,0.,1.))*band*ray*on*.75;}`}`:''}
   if(d.y>.015){vec2 p=d.xz/(d.y+.12)*1.25;float n=fb(p*vec2(1.,1.5)+3.),n2=fb(p*vec2(1.,1.5)+3.+sun.xz*.16);
    float m=smoothstep(.50,.74,n)*smoothstep(.015,.14,d.y);float lit=clamp((n-n2)*3.5+.55,0.,1.);
    vec3 cc=mix(vec3(${k.c0}),vec3(${k.c1}),lit)+vec3(1.,.6,.3)*pow(s,8.)*.7;c=mix(c,cc,m*${night?'.6*smoothstep(.55,.1,d.y)':'.88'});
    float w=smoothstep(.45,.9,fb(p*vec2(.35,2.4)+20.))*smoothstep(.1,.4,d.y);c=mix(c,vec3(${k.c2}),w*${night?'.12':'.35'});}
   ${night?'float mo=dot(d,moon);c+=vec3(3.6,3.5,3.2)*smoothstep(.99955,.9997,mo)*(.75+.4*ns(d.xy*90.))+vec3(.35,.42,.6)*pow(max(mo,0.),420.)*.6;':'c+=vec3(14.,9.,3.5)*smoothstep(.9988,.9997,s);'}if(d.y<0.)c=mix(c,vec3(.10,.24,.27),smoothstep(0.,-.2,d.y));
   gl_FragColor=vec4(c,1.);}`}));
 const s2=new THREE.Scene;s2.add(q);const cam=new THREE.Camera,tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;R.setRenderTarget(rt);R.render(s2,cam);R.setRenderTarget(null);
 const pm=new THREE.PMREMGenerator(R),env=pm.fromEquirectangular(rt.texture).texture;R.toneMapping=tm;
 pm.dispose();const dome=new THREE.Mesh(new THREE.SphereGeometry(2400,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:true,uniforms:{t:{value:rt.texture}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform sampler2D t;void main(){vec3 n=normalize(d);float a=atan(n.z,n.x);vec2 u=vec2(a*.15915494+.5,asin(clamp(n.y,-1.,1.))*.31830989+.5);
  gl_FragColor=vec4(textureLod(t,u,0.).rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;}`}));
 dome.renderOrder=-10;dome.frustumCulled=false;scene.add(dome);return{dome,env,rt};
}

/* ---------- the whole world ---------- */
function makeWorld(R,top,def){
 seed=7;const snow=!!def.snow,dry=!!def.dry,city=!!def.city,lava=!!def.lava,sea=def.sea||0,inner=def.inner,scene=new THREE.Group;top.add(scene);
 const tr=makeTrack(def),{N,w,p3}=tr,W={tr,def,root:scene,wetU:city?wetUniforms():null,dull:[],boats:[],balloons:[],tickers:[]};
 const sky=makeSky(R,scene,def);W.rt=sky.rt;W.light=new V3(...def.light).normalize();const SUN=new V3(...def.sun).normalize();W.sky=sky.dome;W.env=sky.env;
 top.fog=new THREE.FogExp2(...def.fog);
 W.hemi=new THREE.HemisphereLight(...def.hemi);scene.add(W.hemi);
 const sun=W.sun=new THREE.DirectionalLight(...def.dir);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const sc=sun.shadow.camera;sc.left=sc.bottom=-62;sc.right=sc.top=62;sc.near=10;sc.far=330;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(sun,sun.target);
 const lam=o=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
 const SEC=12,sec=i=>Math.floor(w(i)/N*SEC),bats=()=>Array.from({length:SEC},()=>new Batch);
 const flush=(bs,mat,cast=false,recv=true)=>bs.forEach(b=>{if(!b.p.length)return;const m=new THREE.Mesh(b.geo(),mat);m.castShadow=cast;m.receiveShadow=recv;m.matrixAutoUpdate=false;scene.add(m)});

 // terrain
 const G=8,X0=-720,Z0=-620,GX=181,GZ=156,H=new Float32Array(GX*GZ);
 const raw=lava?lavaLand(def):city?(x,z)=>{const g=(a,b,q,w)=>Math.exp(-(((x-a)/q)**2+((z-b)/w)**2)),e=Math.sqrt((x/560)**2+(z/470)**2);let h=Math.min(3.4,(.93-e)*70);h=Math.min(h,3.4-(z-318)*.9);h+=9*sstep(-90,-240,z)*sstep(.9,.7,e);return Math.max(-12,h-34*g(-122,-318,72,95))}:dry?(x,z)=>{const e=Math.sqrt((x/520)**2+(z/430)**2),n=fbm(x/120+3,z/120+8),q=sstep(.86,1.12,e);let h=def.base-.7+(n-.5)*5*sstep(.62,.9,e);const t=fbm(x/170+40,z/170+11);return h+q*(sstep(.47,.52,t)*26+sstep(.55,.59,t)*30+sstep(.63,.67,t)*26)}:snow?(x,z)=>{const e=Math.sqrt((x/520)**2+(z/430)**2),g=(a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/(2*r*r)),n=fbm(x/85+9,z/85+4),rg=1-Math.abs(fbm(x/150+30,z/150)*2-1);
  let h=13+44*sstep(210,-230,z)+(n-.4)*24+62*g(-75,-250,75)*(.6+.7*n)+34*g(-235,-165,60)+30*g(20,-150,70)*(.4+n)+sstep(.93,1.3,e)*(70+150*rg*rg);const l=sstep(118,52,Math.hypot((x-def.lake[0])*.92,(z-def.lake[1])*1.05));h=lerp(Math.max(h,9.6),3.5,l);return h}:(x,z)=>{const e=Math.sqrt((x/520)**2+(z/430)**2),g=(a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/(2*r*r)),n=fbm(x/90+9,z/90+4);
  let h=clamp((.83-e)*48,-15,13)+78*g(95,-150,88)*(.7+.6*n)+34*g(-70,60,120)*(.5+n)+26*g(360,-60,60)-70*g(-275,-345,115)+(n-.45)*16*sstep(1.05,.7,e);return h};
 for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=X0+i*G,z=Z0+j*G,[k,d]=tr.near(x,z),f=tr.flag[k],y=tr.Y[k]+(tr.oval?clamp((x-tr.X[k])*-tr.TZ[k]+(z-tr.Z[k])*tr.TX[k],-17,17)*Math.tan(tr.B[k]):0);let h=raw(x,z);
  if(f===2){if(d<34)h=Math.min(h,snow?Math.max(3.5,y-9):lava?def.pools[0][3]-4:-7)}
  else{const a=f===1?15:19,b=f===1?44:60;h=lerp(y-1.5,h,sstep(a,b,d));if(d<17)h=Math.min(h,y-1.5)}
  if(lava&&f!==1){const c=(x-tr.X[k])*-tr.TZ[k]+(z-tr.Z[k])*tr.TX[k];if(lavaSide(tr,k,c)&&d>14){if(d<33)h=Math.min(h,y-4.2);else if(d<50)h=Math.max(h,y+2.6)}}
  H[j*GX+i]=h}
 const hAt=(x,z)=>{const u=clamp((x-X0)/G,0,GX-1.01),v=clamp((z-Z0)/G,0,GZ-1.01),i=u|0,j=v|0,a=u-i,b=v-j;return lerp(lerp(H[j*GX+i],H[j*GX+i+1],a),lerp(H[(j+1)*GX+i],H[(j+1)*GX+i+1],a),b)};
 W.hAt=hAt;
 const cS=new C3(0xf0d3a0),cW=new C3(0xa88f63),cG1=new C3(0x6f9a3a),cG2=new C3(0x9cae4a),cG3=new C3(0x4c7d3c),cR=new C3(0xb08463),cR2=new C3(0x8a6350),tc=new C3;
 const sA=new C3(0xf2f5ff),sB=new C3(0xc9d6f5),sR=new C3(0x5f6484),sR2=new C3(0x464a66);
 const dA=new C3(0xd9a06a),dB=new C3(0xc47e4d),dC=new C3(0xa89a5a),dS=[0xb9502f,0xd97d4a,0x9c4028,0xe6a26c,0xc2603a].map(c=>new C3(c));
 const mA=new C3(0x6d6c6e),mB=new C3(0x595a60),mG=new C3(0x3d6a48);
 const burnt=lava&&lavaGround(def);
 const ground=(x,z,h,slope,out)=>{if(lava)return burnt(x,z,h,slope,out);if(city){const n=noise(x/60+3,z/60),m=noise(x/6,z/6);out.copy(mA).lerp(mB,((Math.floor(x/16)+Math.floor(z/16))&1)*.55);out.lerp(mG,sstep(.66,.72,n)*sstep(.6,.3,slope));if(h<2)out.lerp(tc.set(0x4a4e66),.8);return out.multiplyScalar(.9+m*.15)}if(dry){const n=fbm(x/46,z/46),m=noise(x/8,z/8);out.copy(dA).lerp(dB,sstep(.35,.7,n)).lerp(dC,sstep(.62,.8,noise(x/21+9,z/21))*.45);const q=(h+m*2.5)/5.5,i=Math.floor(q);tc.copy(dS[((i%5)+5)%5]);out.lerp(tc,sstep(.4,.8,slope));return out.multiplyScalar(.92+m*.14)}if(snow){const n=fbm(x/38,z/38),m=noise(x/7,z/7);out.copy(sA).lerp(sB,sstep(.3,.75,n));tc.copy(sR).lerp(sR2,m);out.lerp(tc,sstep(.72,1.05,slope+(m-.5)*.35));return out.multiplyScalar(.93+m*.1)}const n=fbm(x/38,z/38),m=noise(x/9,z/9);out.copy(cG1).lerp(cG2,sstep(.35,.7,n)).lerp(cG3,sstep(.55,.2,n)*.7);out.lerp(cS,sstep(4.6,2.4,h+(m-.5)*1.4));if(h<.4)out.lerp(cW,sstep(.4,-3,h));tc.copy(cR).lerp(cR2,m);out.lerp(tc,sstep(.62,.95,slope));out.multiplyScalar(.92+m*.16);return out};
 {const g=new THREE.BufferGeometry,P=new Float32Array(GX*GZ*3),C=P.slice(),U=new Float32Array(GX*GZ*2),I=[],c=new C3;
  for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const q=j*GX+i,x=X0+i*G,z=Z0+j*G,h=H[q],sx=(H[j*GX+Math.min(i+1,GX-1)]-H[j*GX+Math.max(i-1,0)])/16,sz=(H[Math.min(j+1,GZ-1)*GX+i]-H[Math.max(j-1,0)*GX+i])/16;
   P.set([x,h,z],q*3);U.set([x/14,z/14],q*2);ground(x,z,h,Math.hypot(sx,sz),c);C.set([c.r,c.g,c.b],q*3);
   if(i<GX-1&&j<GZ-1){const mn=Math.min(H[q],H[q+1],H[q+GX],H[q+GX+1]),mx=Math.max(H[q],H[q+1],H[q+GX],H[q+GX+1]);if(mx>-9)(mn,I.push(q,q+GX,q+1,q+1,q+GX,q+GX+1))}}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  W.detail=canvasTex(256,256,(x,a,b)=>{x.fillStyle='#e6e6e6';x.fillRect(0,0,a,b);for(let i=0;i<5200;i++){const v=(snow?226:200)+rnd()*(snow?29:55)|0;x.fillStyle=`rgba(${v},${v},${v},.55)`;const r=1+rnd()*3;x.fillRect(rnd()*a,rnd()*b,r*.7,r*1.6)}for(let i=0;i<900;i++){x.fillStyle=(snow?'rgba(225,230,240,.35)':'rgba(150,150,140,.3)');x.fillRect(rnd()*a,rnd()*b,2,4)}},true);
  const m=new THREE.Mesh(g,lam({map:W.detail}));m.receiveShadow=true;scene.add(m);W.dull.push(m)}

 // sea, coloured by the depth of the ground under it
 if(!snow&&!dry){const D=new Uint8Array(GX*GZ*4);for(let i=0;i<GX*GZ;i++){D[i*4]=clamp((H[i]+12)*14,0,255);D[i*4+3]=255}
  const dt=new THREE.DataTexture(D,GX,GZ);dt.magFilter=dt.minFilter=THREE.LinearFilter;dt.needsUpdate=true;
  const S=128,ND=new Uint8Array(S*S*4),hh=(x,y)=>{let s=0;for(let k=0;k<26;k++){const a=(hash(k,1)*9|0)-4,b=(hash(k,2)*9|0)-4;s+=Math.sin((x*a+y*b)/S*6.28318+hash(k,3)*6.28)/(1+Math.hypot(a,b)*.5)}return s};
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const h=hh(x,y),q=(y*S+x)*4;ND[q]=clamp(128+(hh(x+1,y)-h)*150,0,255);ND[q+1]=clamp(128+(hh(x,y+1)-h)*150,0,255);ND[q+2]=clamp(128+h*18,0,255);ND[q+3]=255}
  const nt=new THREE.DataTexture(ND,S,S);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.magFilter=THREE.LinearFilter;nt.minFilter=THREE.LinearMipmapLinearFilter;nt.generateMipmaps=true;nt.anisotropy=4;nt.needsUpdate=true;
  const m=W.water=new THREE.Mesh(new THREE.CircleGeometry(2350,48).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{t:{value:0},d:{value:dt},n:{value:nt},sun:{value:SUN},fw:{value:new V3},b:{value:new THREE.Vector4(X0,Z0,GX*G,GZ*G)}},
   vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
   fragmentShader:`precision highp float;varying vec3 p;uniform float t;uniform sampler2D d,n;uniform vec3 sun;uniform vec4 b;uniform vec3 fw;${SKY(def.sky)}
   void main(){vec2 u=(p.xz-b.xy)/b.zw;float ins=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);float dep=mix(12.,12.-texture2D(d,clamp(u,0.002,.998)).r*18.2,ins);
    vec3 a=texture2D(n,p.xz*.021+t*vec2(.012,.007)).xyz-.502,c=texture2D(n,p.xz*.055-t*vec2(.013,.018)).xyz-.502,e=texture2D(n,p.xz*.0047+t*.002).xyz-.502;
    vec3 v=cameraPosition-p;float D=length(v);v/=D;float fl=1./(1.+D*.0035);vec3 N=normalize(vec3((a.x+c.x*.8+e.x)*.95*fl,1.,(a.y+c.y*.8+e.y)*.95*fl));
    ${lava?'vec3 deep=vec3(.010,.016,.030),mid=vec3(.022,.034,.050),sh=vec3(.060,.055,.060);':city?'vec3 deep=vec3(.004,.012,.04),mid=vec3(.008,.03,.065),sh=vec3(.03,.06,.09);':'vec3 deep=vec3(.012,.115,.17),mid=vec3(.02,.33,.37),sh=vec3(.34,.62,.52);'}vec3 w=mix(sh,mid,smoothstep(.2,3.2,dep));w=mix(w,deep,smoothstep(2.5,10.5,dep));
    float F=.02+.98*pow(1.-max(dot(N,v),0.),5.);vec3 r=reflect(-v,N);r.y=abs(r.y);vec3 col=mix(w,skyBase(r,sun)*.85,clamp(F,0.,.8));
    float sp=max(dot(r,sun),0.);${city?'float az=atan(v.z,v.x);vec4 q1=texture2D(n,vec2(az*1.3+a.x*.05,.37)),q2=texture2D(n,vec2(az*.7+.3,.71));float cl=smoothstep(.52,.8,q1.b)*(.5+.5*smoothstep(-.1,.25,a.x+c.x));col+=mix(vec3(1.,.55,.2),mix(vec3(.1,.7,1.),vec3(1.,.15,.6),step(.5,q2.r)),step(.45,q2.b))*cl*.3*smoothstep(700.,60.,D)*F*3.;col+=fw*(F*1.6+.05)*(.6+a.x+c.y);':'col+=vec3(1.5,1.,.55)*(pow(sp,260.)*5.+pow(sp,36.)*.22);'}
    float fo=smoothstep(1.15,.1,dep+c.z*1.8+sin(t*.8+dep*3.5+a.z*9.)*.28);col=mix(col,${city?'vec3(.10,.12,.2)':lava?'vec3(.34,.27,.28)':'vec3(1.,.95,.88)'},fo*.85*ins);
    float f=1.-exp(-D*D*1.0e-6);col=mix(col,skyBase(normalize(vec3(-v.x,.004,-v.z)),sun),f);gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));m.position.y=0;scene.add(m)}

 if(snow)frozen(W,scene,def);

 // ribbons that follow the track. cross: [d,y] pairs from the left to the right.
 const ribbon=(bs,cross,col,opt={})=>{const c0=new C3,U=new V3(0,1,0);for(let i=0;i<N;i++){if(opt.when&&!opt.when(i))continue;const b=bs[sec(i)];for(let k=0;k<cross.length-1;k++){const[d0,y0]=cross[k],[d1,y1]=cross[k+1],a=p3(i,d0,y0),e=p3(i,d1,y1),f=p3(i+1,d1,y1),g=p3(i+1,d0,y0);
   const cc=typeof col==='function'?[col(i,d0,a),col(i,d1,e),col(i+1,d1,f),col(i+1,d0,g)]:col,v=i/opt.v||0,v1=(i+1)/opt.v||0;
   b.quad(a,e,f,g,cc,opt.v?[k/(cross.length-1),v,(k+1)/(cross.length-1),v,(k+1)/(cross.length-1),v1,k/(cross.length-1),v1]:[a.x/14,a.z/14,e.x/14,e.z/14,f.x/14,f.z/14,g.x/14,g.z/14],opt.up?U:null)}}};
 const roadTex=canvasTex(512,1024,(x,a,b)=>{x.fillStyle=city?'#4c4d50':lava?'#57535a':'#6b7177';x.fillRect(0,0,a,b);for(let i=0;i<26000;i++){const v=80+rnd()*75|0;x.fillStyle=`rgba(${v-6},${v},${v+6},.5)`;x.fillRect(rnd()*a,rnd()*b,1.6,1.6)}
  for(const c of[.2,.36,.64,.8]){const g=x.createLinearGradient((c-.07)*a,0,(c+.07)*a,0);g.addColorStop(0,'rgba(28,25,24,0)');g.addColorStop(.5,'rgba(28,25,24,.3)');g.addColorStop(1,'rgba(28,25,24,0)');x.fillStyle=g;x.fillRect(0,0,a,b)}
  if(city){for(let k=0;k<9;k++){const X=hash(k,3)*a,Y=hash(k,5)*b;x.fillStyle=k%2?'rgba(20,20,22,.28)':'rgba(120,120,122,.12)';x.fillRect(X,Y,50+hash(k,7)*110,60+hash(k,9)*170)}x.strokeStyle='rgba(12,12,14,.6)';x.lineWidth=1.6;for(let k=0;k<22;k++){let X=hash(k,11)*a,Y=hash(k,13)*b,A=hash(k,15)*6.28;x.beginPath();x.moveTo(X,Y);for(let j=0;j<14;j++){A+=(hash(k*20+j,17)-.5)*1.3;X+=Math.cos(A)*11;Y+=Math.sin(A)*11;x.lineTo(X,Y)}x.stroke()}}
  x.fillStyle='#efe9dc';if(tr.oval){x.fillRect(40,0,9,b);x.fillStyle='#ffd23f';x.fillRect(58,0,6,b);x.fillStyle='#efe9dc';x.fillRect(a-22,0,7,b)}else{x.fillRect(10,0,9,b);x.fillRect(a-19,0,9,b);x.fillRect(a/2-4,0,8,b*.42)}if(snow){for(const[x0,x1]of[[0,a*.13],[a,a*.87]]){const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'rgba(226,234,252,.75)');g.addColorStop(.3,'rgba(226,234,252,.28)');g.addColorStop(1,'rgba(226,234,252,0)');x.fillStyle=g;x.fillRect(0,0,a,b)}for(let i=0;i<9000;i++){const e=Math.pow(rnd(),2.2)*a*.17,q=.8+rnd()*2.2;x.fillStyle=`rgba(230,237,253,${.12+rnd()*.3})`;x.fillRect(rnd()<.5?e:a-e,rnd()*b,q,q*2.2)}}},true);
 const N8=Math.round(N/8);
 {const bs=bats();ribbon(bs,tr.oval?[[-11.9,0],[-6,0],[0,0],[6,0],[11.9,0]]:[[-8,0],[-4,0],[0,0],[4,0],[8,0]],0xffffff,{v:N/N8,up:1});const rm=new THREE.MeshPhongMaterial({map:roadTex,vertexColors:true,specular:city?0x15171c:lava?0x5c2c18:snow?0x51506e:0x6b5238,shininess:city?60:22}),n0=scene.children.length;if(city){rm.color.set(0xb9b6b0);wetten(rm,W.wetU,1);rm.stencilWrite=true;rm.stencilRef=1;rm.stencilFunc=THREE.AlwaysStencilFunc;rm.stencilZPass=THREE.ReplaceStencilOp}flush(bs,rm);if(city)for(const m of scene.children.slice(n0)){m.renderOrder=-3;W.dull.push(m)}}
 const vc=new C3(lava?0x5c5258:0x9a948c),grd=(i,d,p)=>{if(tr.flag[w(i)])return vc.clone();const c=ground(p.x,p.z,p.y+(Math.abs(d)>14?-1:1.5),0,new C3);return c};
 {const bs=bats(),nb=i=>tr.flag[i]!==2;const s0=tr.oval?11.9:8;ribbon(bs,[[-12.2,-.12],[-s0,-.02]],grd,{up:1});ribbon(bs,[[s0,-.02],[12.2,-.12]],grd,{up:1});const bank=snow?[[12.2,-.12],[13.7,.55],[16.5,.15],[24,-3.4]]:[[12.2,-.12],[16,-1.0],[24,-3.4]];ribbon(bs,bank.map(p=>[-p[0],p[1]]).reverse(),grd,{up:1,when:nb});ribbon(bs,bank,grd,{up:1,when:nb});const gm=lam({map:W.detail}),n0=scene.children.length;if(city){gm.color.set(0xa8a49c);wetten(gm,W.wetU,.62)}flush(bs,gm);if(city)W.dull.push(...scene.children.slice(n0))}
 {const bs=bats(),r=new C3(0xe2452f),wh=new C3(snow?0x2a4a86:lava?0x2b2529:0xfff4e4),kc=i=>(i>>1)%2?r:wh;for(let i=0;i<N;i++){if(tr.oval||Math.abs(tr.K[i])<.0062)continue;const c=kc(i),b=bs[sec(i)];for(const s of[-1,1]){const A=[p3(i,s*8,.01),p3(i,s*9.1,.09),p3(i+1,s*9.1,.09),p3(i+1,s*8,.01)];s>0?b.quad(...A,[c,c,c,c]):b.quad(A[1],A[0],A[3],A[2],[c,c,c,c])}}flush(bs,lam())}
 // rails, posts, parapets
 {const bs=bats(),po=bats(),open=i=>!tr.flag[i]&&!tr.oval,wall=i=>tr.flag[i]===2||tr.oval;const rc=0xd9d6cf;
  for(const s of[-1,1]){const x=s*12,o=(a,b)=>s>0?[a,b]:[b,a];ribbon(bs,o([x,.42],[x+s*.09,.6]),rc,{when:open});ribbon(bs,o([x+s*.09,.6],[x,.72]),0xa9a49c,{when:open});ribbon(bs,o([x,.72],[x+s*.02,.95]),rc,{when:open});
   ribbon(bs,o([x-s*.1,-.1],[x,.85]),0xe9e2d6,{when:wall});ribbon(bs,o([x,.85],[x+s*.45,.85]),0xfff6e8,{when:wall});ribbon(bs,o([x+s*.45,.85],[x+s*.45,-1.6]),0xcabfae,{when:wall})}
  for(let i=0;i<N;i+=2)if(open(i))for(const s of[-1,1]){const p=p3(i,s*12.18,.42);po[sec(i)].add(box(.14,1.1,.14),0x7d7973,T(p.x,p.y,p.z))}
  flush(bs,lam({side:THREE.DoubleSide}),true);flush(po,lam(),false)}

 const S=bats();// everything solid and static goes in here
 const put=(i,g,c,m)=>S[sec(i)].add(g,c,m);
 const head=i=>Math.atan2(tr.TX[w(i)],tr.TZ[w(i)]);
 // bridge: deck underside, piers, two pylons with cables
 if(tr.bri){const[a,b]=tr.bri,n=w(b-a),on=i=>tr.flag[i]===2;const u=bats();ribbon(u,[[12.45,-1.6],[-12.45,-1.6]],0x9a8f80,{when:on});flush(u,lam());
  for(let q=4;q<n;q+=9){const i=w(a+q),p=p3(i,0,-1.5);put(i,cyl(snow?2:1.3,snow?2.8:1.7,p.y+12,10),snow?0x8d8fa6:lava?0x4b4248:0xcdbfab,T(p.x,(p.y-12)/2,p.z));put(i,box(20,1.4,2.6),snow?0x8d8fa6:lava?0x4b4248:0xcdbfab,T(p.x,p.y-.6,p.z,head(i)))}
  if(!snow)for(const f of[.3,.7]){const i=w(a+Math.round(n*f)),h=head(i),tp=[];for(const s of[-1,1]){const p=p3(i,s*13.6);put(i,box(1.7,44+p.y,2.4),lava?0x6b5a5c:0xfff3e0,T(p.x,(44+p.y)/2-8,p.z,h));put(i,box(2,1.5,2.7),0xff5a3c,T(p.x,p.y+36.5,p.z,h));tp.push(p)}
   for(const y of[13,30]){const p=p3(i,0,y);put(i,box(27,1.8,1.5),lava?0x6b5a5c:0xfff3e0,T(p.x,p.y,p.z,h))}
   for(const s of[-1,1])for(let k=1;k<=7;k++)for(const dir of[-1,1]){const j=w(i+dir*k*3);if(!on(j))continue;const e=p3(j,s*12.3,.9),t=tp[s>0?1:0].clone();t.y+=35-k*1.3+7;t.y-=7;const m=t.clone().add(e).multiplyScalar(.5),L=t.distanceTo(e),g=cyl(.07,.07,L,4);const M=new M4().compose(m,new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),t.sub(e).normalize()),new V3(1,1,1));put(i,g,0xffe9cf,M)}}}
 // tunnel: lined vault, lamps, planted roof, stone portals
 if(tr.tun){const[a,b]=tr.tun,n=w(b-a),arc=[],R0=12.6;for(let k=0;k<=12;k++){const t=k/12*Math.PI;arc.push([-Math.cos(t)*R0,Math.sin(t)*9.4-.15])}
  const inn=new Batch,out=new Batch,col=(q,k)=>{const l=(k>=5&&k<=6)?1.25:lerp(.55,.95,Math.sin(k/11*Math.PI));const c=new C3(k<2||k>9?(city?0x6a2fb0:snow?0x3f6fa8:lava?0x6e2a18:0xc7663f):(city?0x8f94c8:snow?0xa9b4d6:lava?0x6d5a58:0xc9b596)).multiplyScalar(l*(q%5===0?.7:1));return c};
  for(let q=0;q<n;q++)for(let k=0;k<12;k++){const i=a+q,A=arc[k],B=arc[k+1],c=col(q,k),v=[p3(i,...B),p3(i,...A),p3(i+1,...A),p3(i+1,...B)];inn.quad(...v,[c,c,c,c]);
   const o=(j,P)=>{const e=1.42+noise(j*.7,P[0]*.4)*.2,p=p3(j,P[0]*e,P[1]*1.22+noise(j*.5,P[0]*.3+9)*2.6*(P[1]>1?1:0)-.8);return p},W2=[o(i,A),o(i,B),o(i+1,B),o(i+1,A)];out.quad(...W2,W2.map(p=>ground(p.x,p.z,p.y+9,k<2||k>9?.8:.3,new C3)))}
  const im=new THREE.Mesh(inn.geo(),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,color:0x9c8f84}));scene.add(im);
  const om=new THREE.Mesh(out.geo(),lam({side:THREE.DoubleSide,map:W.detail}));om.castShadow=true;om.receiveShadow=true;scene.add(om);
  const lamp=new Batch;for(let q=1;q<n;q+=3)for(const s of[-1,1]){const p=[p3(a+q,s*4.2-.3,8.62),p3(a+q,s*4.2+.3,8.62),p3(a+q+1,s*4.2+.3,8.62),p3(a+q+1,s*4.2-.3,8.62)];lamp.quad(...p,0xffe9b8)}
  const lm=new THREE.Mesh(lamp.geo(),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,color:new C3(2.6,2.2,1.6)}));scene.add(lm);
  const por=new Batch;for(const[i,f]of[[a,-1],[b,1]])for(let k=0;k<12;k++){const A=arc[k],B=arc[k+1],E=P=>[P[0]*1.5,P[1]*1.34+.4],F=P=>[P[0]*.99,P[1]*.99],j=i,off=f*.35,mv=(P)=>{const v=p3(j,...P);v.x+=tr.TX[w(j)]*off;v.z+=tr.TZ[w(j)]*off;return v},c=(k%2)?(snow?0x9498b4:lava?0x5a4c50:0xf1dcb8):(snow?0x7f84a2:lava?0x483c41:0xe2c79c);por.quad(mv(F(A)),mv(F(B)),mv(E(B)),mv(E(A)),c,undefined,new V3(tr.TX[w(j)]*f,0,tr.TZ[w(j)]*f))}
  const pm=new THREE.Mesh(por.geo(),lam({side:THREE.DoubleSide}));pm.castShadow=true;scene.add(pm)}

 // start area: gantry, chequered line, grandstands, pit building, flags
 {const i=0,h=head(0),g=[-1,1].map(s=>p3(0,s*13));for(const p of g)put(0,box(1.1,10,1.1),0xfff3e0,T(p.x,p.y+4.4,p.z,h));const m=p3(0,0,8.2);put(0,box(27,2.2,1.3),0x0d3340,T(m.x,m.y,m.z,h));put(0,box(27.4,.3,1.6),0xff5a3c,T(m.x,m.y+1.2,m.z,h));
  const bt=canvasTex(1024,96,(x,a,b)=>{x.fillStyle='#0d3340';x.fillRect(0,0,a,b);for(let k=0;k<8;k++)for(let r=0;r<4;r++){x.fillStyle=(k+r)%2?'#fff8ec':'#0d3340';x.fillRect(k*24,r*24,24,24);x.fillRect(a-192+k*24,r*24,24,24)}x.fillStyle='#ffd23f';x.font='italic 800 58px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('GOLDEN HOUR GP',a/2,b/2+4)});
  for(const s of[1,-1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(24,2),new THREE.MeshLambertMaterial({map:bt,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.35}));b.position.set(m.x-tr.TX[0]*.68*s,m.y,m.z-tr.TZ[0]*.68*s);b.rotation.y=h+(s>0?Math.PI:0);scene.add(b)}
  W.lights=[];for(let k=0;k<3;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),new THREE.MeshBasicMaterial({color:0x2a1210}));const p=p3(0,(k-1)*1.7,6.5);l.position.set(p.x-tr.TX[0]*.9,p.y,p.z-tr.TZ[0]*.9);scene.add(l);W.lights.push(l)}put(0,box(5.6,1.3,1),0x15181a,T(...p3(0,0,6.5).toArray(),h));
  const ck=canvasTex(256,64,(x)=>{for(let a=0;a<16;a++)for(let b=0;b<4;b++){x.fillStyle=(a+b)%2?'#fff8ec':'#1b1a1a';x.fillRect(a*16,b*16,16,16)}}),cb=new Batch;cb.quad(p3(0,-7.7,.02),p3(0,7.7,.02),p3(1,7.7,.02),p3(1,-7.7,.02),0xffffff,undefined,new V3(0,1,0));const cm=new THREE.Mesh(cb.geo(),new THREE.MeshLambertMaterial({map:ck,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));cm.receiveShadow=true;scene.add(cm);
  // grandstands on the inland side
  const ppl=[],side=inner;const RW=tr.oval?15:8;for(const st of tr.oval?[-62,-50,-38,-26,-14,-2,10,22,34,46,58]:[-26,-12,4,18]){const c=w(st),h=head(c);const L=34,at=(u,d,y)=>{const j=w(c+Math.round(u/tr.ds)),p=p3(c,side*d,y);p.x+=tr.TX[c]*u;p.z+=tr.TZ[c]*u;return p};
   for(let r=0;r<RW;r++){const p=at(0,18+r*1.3,.4+r*.75);put(c,box(1.35,1.5+r*1.5,L),r%2?0xe8dcc6:0xf7ecd8,T(p.x,p.y-r*.75,p.z,h));for(let q=0;q<26;q++)if(rnd()<(tr.oval?.68:.82)){const v=at((q-12.5)*1.25+rnd()*.3,18+r*1.3,1.75+r*.75);ppl.push(v)}}
   if(tr.oval){const bk=at(0,18.6+RW*1.3,3+RW*.4);put(c,box(.5,6+RW*.9,L),0x8f9aa8,T(bk.x,bk.y,bk.z,h));continue}
   const rf=at(0,23,11.2);put(c,box(14,.35,L+2),0xff5a3c,T(rf.x,rf.y,rf.z,h,1,1,1,0,.1*side));for(const u of[-15,-5,5,15]){const p=at(u,28.8,4);put(c,cyl(.2,.2,15,6),0xfff3e0,T(p.x,p.y,p.z))}const bk=at(0,29,4);put(c,box(.4,9,L),0xd8c9ae,T(bk.x,bk.y,bk.z,h))}
  const pg=new Batch;pg.add(box(.5,.75,.4),0xffffff,T(0,0,0));pg.add(new THREE.IcosahedronGeometry(.2,0),0xc98d66,T(0,.55,0));const pc=[0xff5a3c,0xffd23f,0x2aa6a0,0xfff3e0,0x2f5d8a,0xe98aa0];W.crowd=[0,1,2].map(k=>{const l=ppl.filter((_,i)=>i%3===k),m=new THREE.InstancedMesh(pg.geo(),lam(),l.length);l.forEach((p,i)=>{m.setMatrixAt(i,T(p.x,p.y,p.z,rnd()*3,1,.85+rnd()*.3,1));m.setColorAt(i,new C3(pc[rnd()*6|0]))});m.receiveShadow=false;scene.add(m);return m});
  // flags on the sea side
  const fl=new Batch;for(let k=-34;k<30;k+=4){const p=p3(k,-inner*14.5);put(k,cyl(.07,.09,8,5),0xfff3e0,T(p.x,p.y+3.6,p.z));const c=pc[(k+40)/4%6|0],a=p.clone();a.y+=7.4;const X=new V3(tr.TX[w(k)],0,tr.TZ[w(k)]);let q=a;for(let z=0;z<4;z++){const nx=a.clone().addScaledVector(X,-(z+1)*.6);nx.x+=Math.sin(z*1.4)*.2;nx.z+=Math.sin(z*1.4+k)*.22;const d=v=>v.clone().setY(v.y-1.7);fl.quad(d(q),d(nx),nx,q,c);q=nx}}scene.add(new THREE.Mesh(fl.geo(),lam({side:THREE.DoubleSide})))}

 // sponsor boards and corner chevrons
 {const names=[['PELICAN TYRES','#0d3340','#ffd23f'],['Coral Cola','#e2452f','#fff8ec'],['NOMAD FUEL','#ffd23f','#0d3340'],['Kite Radio','#fff8ec','#2f5d8a'],['TIDEWATER','#2aa6a0','#fff8ec'],['Salt & Lime','#fff8ec','#e2452f']];
  const t=canvasTex(1024,1024,(x,a)=>{names.forEach(([n,b,f],k)=>{x.fillStyle=b;x.fillRect(0,k*128,a,128);x.fillStyle=f;x.font='italic 800 98px "Barlow Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(n,a/2,k*128+68)});for(let k=0;k<4;k++){x.fillStyle=k%2?'#fff8ec':'#fff8ec';x.fillRect(k*256,768,256,256);x.fillStyle='#e2452f';x.beginPath();x.moveTo(k*256+60,788);x.lineTo(k*256+140,788);x.lineTo(k*256+215,896);x.lineTo(k*256+140,1004);x.lineTo(k*256+60,1004);x.lineTo(k*256+135,896);x.fill()}});
  const b=new Batch,uv=(k,f)=>{const y1=1-k/8,y0=y1-1/8;return f?[1,y0,0,y0,0,y1,1,y1]:[0,y0,1,y0,1,y1,0,y1]};
  for(let i=0;i<N;i+=5){if(tr.flag[i]||tr.flag[w(i+4)]||Math.abs(tr.K[i])>.008)continue;const st=i<34||i>N-44;for(const s of[-1,1]){if(!st&&noise(i*.09,s*7)<.62)continue;const k=(i/5+(s>0?3:0))%6|0,y=st?1.15:1;const A=p3(i,s*11.93,.05),B=p3(i+4,s*11.93,.05),C=B.clone().setY(B.y+y),D=A.clone().setY(A.y+y);s<0?b.quad(B,A,D,C,0xffffff,uv(k,1)):b.quad(A,B,C,D,0xffffff,uv(k,1))}}
  for(let i=0;i<N;i+=4){if(Math.abs(tr.K[i])<.0135||tr.flag[i])continue;const s=tr.K[i]>0?-1:1,p=p3(i,s*13.4,1),h=head(i)+Math.PI+s*.75,cx=Math.cos(h),sz=-Math.sin(h);const q=(u,v)=>new V3(p.x+cx*u,p.y+v,p.z+sz*u),r=tr.K[i]>0;b.quad(q(-1.25,.1),q(1.25,.1),q(1.25,2.5),q(-1.25,2.5),0xffffff,r?[0,0,.25,0,.25,.25,0,.25]:[.25,0,0,0,0,.25,.25,.25]);put(i,cyl(.09,.09,2.4,5),0x7d7973,T(p.x,p.y-.6,p.z))}
  const m=new THREE.Mesh(b.geo(),lam({map:t,side:THREE.DoubleSide}));m.receiveShadow=true;scene.add(m)}

 const near=tr.near;
 if(!snow&&!dry&&!city&&!lava){// lighthouse, villas, beach things, boats
 {const[lx,lz]=[448,-255],y=Math.max(hAt(lx,lz),3)-1,i=tr.near(lx,lz)[0];put(i,cyl(7,8,6,10),0xb08463,T(lx,y,lz));for(let k=0;k<6;k++)put(i,cyl(3.6-k*.32,3.9-k*.32,5,16),k%2?0xe2452f:0xfff3e0,T(lx,y+5+k*5,lz));put(i,cyl(3,3,.6,16),0x0d3340,T(lx,y+33,lz));put(i,cyl(1.5,1.5,3,10),0xffe9a8,T(lx,y+34.6,lz));put(i,new THREE.ConeGeometry(2.3,2.4,12),0xe2452f,T(lx,y+37.3,lz))}
 const villa=(x,z,r,s)=>{const[i,d]=near(x,z),y=hAt(x,z);if(d<27||y<2)return;const wc=[0xfff3e0,0xf9dcc0,0xfbe6b9,0xf3c9b2][rnd()*4|0],f=(g,c,a,b,e,rx=0)=>put(i,g,c,T(x,y,z,r,s).multiply(T(a,b,e,rx)));f(box(9,9,7),wc,0,2.2,0);f(box(5,6,6),wc,6,1,.5);
  f(new THREE.ConeGeometry(6.9,2.8,4),0xc7663f,0,8.1,0,Math.PI/4);f(new THREE.ConeGeometry(4.4,1.8,4),0xc7663f,6,4.9,.5,Math.PI/4);for(const u of[-2.7,0,2.7])for(const v of[1.4,4.6])f(box(1.1,1.6,7.1),0x2f6d78,u,v,0);f(box(9.1,1.4,1.1),0x2f6d78,0,4.6,1.5);f(box(1.3,2.4,7.16),0x7b4a33,0,.4,0)};
 for(let k=0;k<70;k++){const a=rnd()*6.28,r=Math.sqrt(rnd()),x=-70+Math.cos(a)*r*150,z=170+Math.sin(a)*r*85;villa(x,z,Math.round(rnd()*4)*1.57+.2,.9+rnd()*.5)}for(const[x,z]of[[205,190],[230,150],[170,205],[-300,60],[-330,80],[-160,-150],[-200,-120],[-240,-150],[255,-140],[290,-180]])villa(x,z,rnd()*3,1.1);
 for(let k=0;k<54;k++){const i=w(-60+k*3+(rnd()*3|0)),d=26+rnd()*13,p=p3(i,d),y=hAt(p.x,p.z);if(y<.7||y>4)continue;const c=[0xff5a3c,0xffd23f,0x2aa6a0,0xe98aa0][k%4];put(i,cyl(.06,.06,2.6,5),0xfff3e0,T(p.x,y+1.2,p.z));put(i,new THREE.ConeGeometry(1.7,.7,8),c,T(p.x,y+2.6,p.z,0,1,1,1,.12));put(i,box(.8,.2,2),0xfff3e0,T(p.x+1.6,y+.35,p.z,rnd()))}
 W.boats=[];{const b=new Batch;const hull=new THREE.SphereGeometry(1,10,6,0,6.3,Math.PI/2,Math.PI/2).toNonIndexed();hull.computeVertexNormals();b.add(hull,0xfff3e0,T(0,1.2,0,0,1.7,1.8,5));b.add(cyl(1,1,.1,12),0xb07a4c,T(0,1.2,0,0,1.65,1,4.9));b.add(cyl(.09,.12,12,5),0x7b4a33,T(0,7,.6));const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([0,1.8,.3,0,12.4,.5,0,1.8,-4.6, 0,1.6,1,0,11,.8,0,1.6,4.8],3));g.computeVertexNormals();b.add(g,0xffffff);
  const geo=b.geo(),mt=lam({side:THREE.DoubleSide});for(const[x,z,s]of[[60,420,1.3],[190,455,1.7],[-60,470,1.5],[330,400,1.4],[480,250,1.6],[560,120,2],[-430,330,1.5],[-300,-470,1.8],[-480,-330,1.6],[-420,-400,1.3],[620,320,2.2]]){const m=new THREE.Mesh(geo,mt);m.position.set(x,0,z);m.scale.setScalar(s);m.rotation.y=rnd()*6;scene.add(m);W.boats.push(m)}}
 // far islands
 {const b=new Batch;for(const[x,z,r,h]of[[1300,-700,330,120],[1700,-300,240,80],[-1500,300,380,140],[-1300,900,260,90],[300,-1700,420,150],[-600,-1500,240,85]]){const g=new THREE.ConeGeometry(r,h,18,5).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const n=fbm(P.getX(i)/70+x,P.getZ(i)/70);P.setXYZ(i,P.getX(i)*(.7+n*.6),P.getY(i)*(.55+n*.9),P.getZ(i)*(.7+n*.6))}g.computeVertexNormals();b.add(g,0x5f7f68,T(x,h*.25,z))}const m=new THREE.Mesh(b.geo(),lam());scene.add(m)}
 // balloons
 W.balloons=[];for(const[x,y,z,c,d]of[[60,120,60,0xff5a3c,0xfff3e0],[-190,150,-60,0xffd23f,0x2aa6a0],[430,105,300,0x2aa6a0,0xfff3e0],[-420,130,-420,0xe98aa0,0xffd23f]]){const b=new Batch;for(let k=0;k<12;k++)b.add(new THREE.SphereGeometry(9,3,12,k*Math.PI/6,Math.PI/6),k%2?c:d,T(0,0,0,0,1,1.12,1));b.add(cyl(3.4,1.4,4,10,true),c,T(0,-10.4,0));b.add(box(2.2,1.8,2.2),0x7b4a33,T(0,-15,0));for(const s of[-1,1])for(const t of[-1,1])b.add(cyl(.06,.06,3.4,3),0x553322,T(s,-13,t));const m=new THREE.Mesh(b.geo(),lam({side:THREE.DoubleSide}));m.position.set(x,y,z);m.userData.y=y;scene.add(m);W.balloons.push(m)}
 }else (dry?desert:city?metro:lava?ember:alpine)(W,scene,{put,p3,w,head,hAt,lam,def,glow:W.glow=new Batch});
 flush(S,lam(),true);

 // plants
 const palm=(()=>{const b=new Batch,bend=.9;let px=0,py=-.6;for(let k=0;k<6;k++){const y=(k+1)*1.35-.6,x=bend*(k/5)**2*1.6,g=cyl(.2-k*.016,.24-k*.016,1.42,6);const L=Math.atan2(x-px,y-py);b.add(g,k%2?0x9b7a55:0x86674a,T((x+px)/2,(y+py)/2,0,0,1,1,1,0,-L));px=x;py=y}
  const c=[new C3(0x4f8a35),new C3(0x7dae44),new C3(0x3c7132)];for(let f=0;f<11;f++){const a=f/11*6.283+.2,len=3.5+(f%3)*.5,up=f%2?.75:.25,q=(t,s=0,d=0)=>{const r=t*len,y=py+up*t*3-t*t*3.3-d;return new V3(px+Math.cos(a)*r-Math.sin(a)*s,y,Math.sin(a)*r+Math.cos(a)*s)};
   for(let k=0;k<8;k++){const t=k/8,t2=t+.17,wd=Math.sin((t*.85+.14)*Math.PI)*1.05;for(const s of[-1,1]){const A=q(t),B=q(Math.min(t2,1)),C=q(Math.min(t2+.16,1.06),s*wd,.38*wd);const n=new V3(Math.cos(a)*.15,.9,Math.sin(a)*.15).normalize(),cc=c[(f+k)%3];b.p.push(A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z);for(let z=0;z<3;z++){b.n.push(n.x,n.y,n.z);const e=z===2?c[1]:cc;b.c.push(e.r,e.g,e.b);b.u.push(0,0)}}}}
  for(let k=0;k<4;k++)b.add(new THREE.IcosahedronGeometry(.2,0),0x6b4426,T(px+Math.cos(k*1.6)*.3,py-.25,Math.sin(k*1.6)*.3));return b.geo()})();
 const blob=(r,d,j)=>{const g=new THREE.IcosahedronGeometry(r,d),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=1+(noise(x*3/r+20+j,y*3/r+z*2/r+20)-.5)*.5;P.setXYZ(i,x*n,y*n*.85,z*n)}g.computeVertexNormals();return crease(g,60)};
 const tint=(b,lo,hi,y0,y1)=>{const a=new C3(lo),c=new C3(hi);for(let i=0;i<b.p.length/3;i++)if(b.c[i*3+1]>.98){const t=sstep(y0,y1,b.p[i*3+1]),k=a.clone().lerp(c,t);b.c[i*3]=k.r;b.c[i*3+1]=k.g;b.c[i*3+2]=k.b}return b.geo()};
 const tree=(()=>{const b=new Batch;b.add(cyl(.22,.4,3.4,6),0x7a5a40,T(0,1,0));for(const[x,y,z,r]of[[0,4.2,0,2.1],[1.3,3.5,.6,1.5],[-1.2,3.6,-.5,1.6],[.2,3.4,-1.3,1.4]])b.add(blob(r,1,r*9),0xffffff,T(x,y,z));return tint(b,0x35652f,0x8fae45,2.4,5.8)})();
 const bush=(()=>{const b=new Batch;b.add(blob(1,1,3),0xffffff,T(0,.45,0,0,1.2,.9,1.1));b.add(blob(.8,1,5),0xffffff,T(1,.35,.3));return tint(b,0x5a7e35,0xffffff,-.2,1)})();
 const rock=(()=>{const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position;for(let i=0;i<P.count;i++){const n=.75+hash(Math.round(P.getX(i)*50),Math.round(P.getY(i)*50+P.getZ(i)*90))*.45;P.setXYZ(i,P.getX(i)*n*1.2,P.getY(i)*n*.8,P.getZ(i)*n)}const h=g.toNonIndexed();h.computeVertexNormals();return new Batch().add(h,0xffffff).geo()})();
 const kinds={palm:[],tree:[],bush:[],rock:[]},okv=(x,z)=>!(x>-240&&x<90&&z>85&&z<262&&hash(x|0,z|0)<.55);
 const add=(k,x,z,s,c,m=0)=>{const[i,d]=near(x,z),y=hAt(x,z);if(d<(k==='bush'?13.6:15.5)+m)return;if(tr.flag[i]===2&&d<(snow?30:18))return;const st=(i<34||i>N-100)&&d<34;if(st&&k!=='bush'){const dx=x-tr.X[i],dz=z-tr.Z[i];if((dx*-tr.TZ[i]+dz*tr.TX[i])*inner>0)return}if(tr.flag[i]===1&&d<30)return;if(y-sea<(k==='rock'?-1.5:1.6)||W.keep&&W.keep(x,z))return;kinds[k].push([sec(i),x,d<24?Math.min(y,tr.Y[i]-.1)-.1+(d<20&&k==='bush'?.6:0):y-.1,z,s,rnd()*6.28,c])};
 if(city){for(let i=0;i<N;i+=6)for(const s of[-1,1]){const p=p3(i,s*17);add('tree',p.x,p.z,.72+rnd()*.25,new C3().setHSL(.6,.2,.7+rnd()*.2))}for(let k=0;k<700;k++){const x=-480+rnd()*960,z=-400+rnd()*760;if(noise(x/60+3,z/60)>.68)add('tree',x,z,.9+rnd()*.6,new C3().setHSL(.6,.2,.7+rnd()*.2),4)}}
 if(!dry&&!city&&!lava)for(let i=0;i<N;i+=3)for(const s of[-1,1]){if(rnd()<.5){const p=p3(i,s*(16.2+rnd()*3));add('palm',p.x,p.z,snow?.7+rnd()*.7:.85+rnd()*.55,new C3().setHSL(.12,.1,.85+rnd()*.15))}}
 if(!city)for(let i=0;i<N;i++)for(const s of[-1,1])if(rnd()<.4&&noise(i*.06,s*3+9)>.42){const p=p3(i,s*(13.9+rnd()*2.6));add('bush',p.x,p.z,.6+rnd()*.7,new C3(lava?[0x5f7a3c,0x4a6a38,0x8a4a2c,0x6c5a44,0x3f5a36][noise(i*.05,s)*5|0]:dry?[0xa9a56a,0x8f9a5e,0xc7b27a,0x9c8f58,0xb5a86e][rnd()*5|0]:snow?[0xffffff,0xe6edff,0xdce6ff,0xffffff,0xeef2ff][rnd()*5|0]:[0xe85a8a,0xff8a5c,0xb7c957,0x9fbf50,0xf7c948][noise(i*.05,s)*5|0]))}
 if(lava)for(let k=0;k<2400;k++){const x=-480+rnd()*960,z=-400+rnd()*800,y=hAt(x,z),n=noise(x/50+3,z/50);if(y<1.2||y>95)continue;const q=rnd();if(n>.56&&y<50)add(q<.75?'palm':'bush',x,z,q<.75?.8+rnd()*.7:.7+rnd(),new C3().setHSL(.12,.18,.62+rnd()*.2),5);else if(q<.16)add('tree',x,z,.8+rnd()*.9,new C3(0xffffff),4);else if(q<.5)add('rock',x,z,.6+rnd()*2.6,new C3([0x4a4349,0x3a3439,0x5a4a4a][rnd()*3|0]),4)}
 else if(dry)for(let k=0;k<1500;k++){const x=-600+rnd()*1200,z=-520+rnd()*1040,y=hAt(x,z),q=rnd();if(near(x,z)[1]<26)continue;add(q<.3?'palm':q<.78?'bush':'rock',x,z,q<.3?.7+rnd()*.6:.5+rnd()*1.3,q<.3?new C3().setHSL(.13,.15,.8+rnd()*.2):q<.78?new C3([0xa9a56a,0x8f9a5e,0xc7b27a][rnd()*3|0]):new C3(0xc4744a),4)}
 else if(snow)for(let k=0;k<3600;k++){const x=-560+rnd()*1120,z=-480+rnd()*960,n=noise(x/60+3,z/60),y=hAt(x,z);if(y>150)continue;if(n>.42)add('palm',x,z,.8+rnd()*1.1,new C3().setHSL(.6,.25,.78+rnd()*.22),5);else if(rnd()<.1)add('rock',x,z,.7+rnd()*2.4,new C3(0x7d82a0),4)}
 else if(!city&&!lava)for(let k=0;k<2600;k++){const x=-480+rnd()*960,z=-400+rnd()*800,y=hAt(x,z);if(y<1.6||y>70||!okv(x,z))continue;const n=noise(x/45+3,z/45);if(y<9){if(rnd()<.45)add('palm',x,z,.8+rnd()*.7,new C3(1,.96,.9),4)}else if(n>.4)add('tree',x,z,.9+rnd()*.9,new C3().setHSL(.13,.25,.72+rnd()*.22),6);if(rnd()<.12)add('rock',x,z,.6+rnd()*2.4,new C3(0xc09a7a),4)}
 if(!snow&&!dry&&!city)for(let k=0;k<420;k++){const x=-560+rnd()*1120,z=-480+rnd()*960,y=hAt(x,z);if(y>-1.4&&y<1.4)add('rock',x,z,.7+rnd()*2.6,new C3(lava?0x3f383e:0xa88a70),14)}
 const pm=lam({side:THREE.DoubleSide}),nm=lam();
 const sway={value:0};W.sway=sway;if(!snow&&!dry)pm.onBeforeCompile=s=>{s.uniforms.sw=sway;s.vertexShader='uniform float sw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat hh=max(position.y,0.);transformed.x+=sin(sw*1.3+instanceMatrix[3].x*.2+position.z*.6)*hh*hh*.0028;transformed.y+=sin(sw*2.1+instanceMatrix[3].z*.3+position.x*1.3)*step(6.,hh)*.09;')};
 for(const[k,g,m,cs]of[['palm',dry?cactusGeo():snow?pineGeo():palm,snow||dry?nm:pm,true],['tree',lava?charGeo():tree,nm,true],['bush',bush,nm,false],['rock',rock,nm,false]])for(let s=0;s<SEC;s++){const l=kinds[k].filter(a=>a[0]===s);if(!l.length)continue;const im=new THREE.InstancedMesh(g,m,l.length);l.forEach((a,i)=>{im.setMatrixAt(i,T(a[1],a[2],a[3],a[5],a[4]));im.setColorAt(i,a[6])});im.castShadow=cs;im.receiveShadow=k!=='palm';im.computeBoundingSphere();scene.add(im)}
 W.counts=Object.fromEntries(Object.entries(kinds).map(([k,v])=>[k,v.length]));
 W.tick=(t,cam)=>{for(const f of W.tickers)f(t,cam);if(W.water)W.water.material.uniforms.t.value=t;sway.value=t;W.sky.position.copy(cam.position);if(W.water){W.water.position.x=cam.position.x;W.water.position.z=cam.position.z}W.boats.forEach((b,i)=>{b.position.y=Math.sin(t*.9+i)*.25;b.rotation.z=Math.sin(t*.7+i*2)*.05});W.balloons.forEach((b,i)=>{b.position.y=b.userData.y+Math.sin(t*.25+i*2)*5});W.crowd.forEach((c,i)=>c.position.y=Math.max(0,Math.sin(t*7+i*2.1))*.22)};
 W.dispose=()=>{const seen=new Set;scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();for(const x of[o.geometry,...[].concat(o.material||[])])if(x&&!seen.has(x)){seen.add(x);if(x.isMaterial){for(const v of Object.values(x))if(v&&v.isTexture)v.dispose();if(x.uniforms)for(const u of Object.values(x.uniforms))if(u.value&&u.value.isTexture&&u.value!==sky.rt.texture)u.value.dispose()}x.dispose()}});sky.rt.dispose();sky.env.dispose();sun.shadow.map&&sun.shadow.map.dispose();sun.dispose();top.remove(scene)};
 return W;
}

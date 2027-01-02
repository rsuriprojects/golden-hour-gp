// Fancy graphics: draw the race into an off-screen picture that keeps its real brightness, let the bright parts glow,
// then give the result each track's own colour look. The normal path in game.js does not use any of this.
'use strict';
// ---------- wet road ----------
// One small repeating texture: red is slow blobs for the puddles, green and blue are fine ripples.
let wetTex=null;function wetNoise(){if(wetTex)return wetTex;const n=256,D=new Uint8Array(n*n*4),h=(x,y,p,s)=>{const q=Math.sin(((x%p+p)%p)*127.1+((y%p+p)%p)*311.7+s*74.7)*43758.5453;return q-Math.floor(q)},vn=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(h(i,j,p,s)*(1-a)+h(i+1,j,p,s)*a)*(1-b)+(h(i,j+1,p,s)*(1-a)+h(i+1,j+1,p,s)*a)*b},fb=(x,y,p,s)=>{let v=0,a=.5,t=0;for(let o=0;o<4;o++){v+=a*vn(x*p/n,y*p/n,p,s+o);t+=a;a*=.5;p*=2}return v/t};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;D[i]=fb(x,y,5,1)*255;D[i+1]=fb(x,y,14,9)*255;D[i+2]=fb(x,y,14,23)*255;D[i+3]=255}
 const t=wetTex=new THREE.DataTexture(D,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const wetUniforms=()=>({tR:{value:null},nz:{value:wetNoise()},wM:{value:new THREE.Matrix4},wOn:{value:0},wT:{value:0}});
// gives a normal road material water: dark damp asphalt, standing puddles, ripples and raindrop rings
function wetten(m,U,k){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{wk:{value:k}});s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=`varying vec3 wP;uniform sampler2D tR,nz;uniform mat4 wM;uniform float wOn,wT,wk;
  vec2 ring(vec2 p,float o){vec2 c=floor(p),f=fract(p)-.5;float h=fract(sin(dot(c,vec2(41.3,289.1))+o)*43758.5),t=fract(wT*1.3+h*7.),q=length(f+vec2(h-.5,fract(h*17.)-.5)*.5);return f/max(q,.02)*sin((q-t*.5)*52.)*smoothstep(.07,0.,abs(q-t*.45))*(1.-t);}
  `+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 V=cameraPosition-wP;float D=length(V);V/=D;
  float a=texture2D(nz,wP.xz/52.).r*.62+texture2D(nz,wP.xz/19.+.37).r*.38,pud=smoothstep(.485,.55,a);
  float F=.10+.90*pow(1.-clamp(V.y,0.,1.),3.2),w=mix(.34,1.,pud)*wk;outgoingLight*=mix(1.,mix(.62,.30,pud),wk);
  vec3 c=vec3(.016,.020,.030);if(wOn>.5){vec2 r1=texture2D(nz,wP.xz*.42+vec2(wT*.06,wT*.045)).gb-.5,r2=texture2D(nz,wP.xz*.15-vec2(wT*.03,-wT*.05)).gb-.5,r3=texture2D(nz,wP.xz*.7).gb-.5;
  vec2 n=mix(r3*.5+r2*.9,r1*.55+r2*.6,pud);if(D<34.)n+=(ring(wP.xz*.9,1.)+ring(wP.xz*1.35+.4,5.))*.16*(.35+.65*pud)*smoothstep(34.,12.,D);
   vec4 q=wM*vec4(wP,1.);vec2 u=q.xy/q.w+n*vec2(.022,.11);float sp=mix(.075,.010,pud);
   c=texture2D(tR,u).rgb*.28+(texture2D(tR,u+vec2(0.,sp*.4)).rgb+texture2D(tR,u-vec2(0.,sp*.4)).rgb)*.2+(texture2D(tR,u+vec2(0.,sp)).rgb+texture2D(tR,u-vec2(0.,sp)).rgb)*.16;}
  outgoingLight+=min(c,vec3(5.))*F*w*1.25;}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'wet';return m}
function makePost(R){
 const gl=R.getContext(),ok=R.capabilities.isWebGL2&&!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
 if(!ok)return{ok:false};
 const opt={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false},main=new THREE.WebGLRenderTarget(4,4,{...opt,samples:4,depthBuffer:true,stencilBuffer:true}),mip=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,{...opt,depthBuffer:false}));
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mat=(u,f,o={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,toneMapped:false,...o});
 const px=()=>({t:{value:null},p:{value:new THREE.Vector2}});
 // keep only what is brighter than white, and cap it so that single hot pixels cannot sparkle
 const pick=mat({...px(),e:{value:1},th:{value:1}},'uniform sampler2D t;uniform vec2 p;uniform float e,th;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*p).rgb*e,vec3(12.));float b=max(c.r,max(c.g,c.b));return c*max(0.,b-th)/max(b,.001)/(1.+b*.12);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}');
 const down=mat(px(),'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+p*vec2(1.,1.)).rgb+texture2D(t,v+p*vec2(-1.,1.)).rgb+texture2D(t,v+p*vec2(1.,-1.)).rgb+texture2D(t,v-p).rgb;gl_FragColor=vec4(c*.125,1.);}');
 const up=mat({...px(),k:{value:1}},'uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v+p*vec2(1.,1.)).rgb+texture2D(t,v+p*vec2(-1.,1.)).rgb+texture2D(t,v+p*vec2(1.,-1.)).rgb+texture2D(t,v-p).rgb;c+=(texture2D(t,v+p*vec2(1.6,0.)).rgb+texture2D(t,v-p*vec2(1.6,0.)).rgb+texture2D(t,v+p*vec2(0.,1.6)).rgb+texture2D(t,v-p*vec2(0.,1.6)).rgb);gl_FragColor=vec4(c*.125*k,1.);}',{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
 const out=mat({t:{value:null},b:{value:null},e:{value:1},k:{value:.5},lo:{value:new THREE.Color},hi:{value:new THREE.Color},s:{value:1},c:{value:0},a:{value:1}},`uniform sampler2D t,b;uniform vec3 lo,hi;uniform float e,k,s,c,a;void main(){gl_FragColor=vec4(texture2D(t,v).rgb+texture2D(b,v).rgb*k/e,1.);
  #include <tonemapping_fragment>
  vec3 q=clamp(gl_FragColor.rgb,0.,1.);float l=dot(q,vec3(.2126,.7152,.0722));q=max(mix(vec3(l),q,s),0.);q*=mix(lo,hi,smoothstep(0.,.42,l));q=mix(q,q*q*(3.-2.*q),0.);q=pow(clamp(q,0.,1.),vec3(1.+c))*(1.+c*1.15);
  vec2 w=(v-.5)*vec2(min(a,1.),min(1./a,1.));q*=1.-.34*smoothstep(.12,.62,dot(w,w)*2.4);gl_FragColor=vec4(q,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;}`,{toneMapped:true});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),out),S=new THREE.Scene,C=new THREE.Camera;q.frustumCulled=false;S.add(q);
 const pass=(m,to)=>{q.material=m;R.setRenderTarget(to);R.render(S,C)};let checked=false;
 const mir=new THREE.WebGLRenderTarget(4,4,{...opt,depthBuffer:true}),vc=new THREE.PerspectiveCamera,pl=new THREE.Plane,a1=new THREE.Vector3,a2=new THREE.Vector3,a3=new THREE.Vector3,cp=new THREE.Vector4,qv=new THREE.Vector4;let mk=1;
 const P={ok:true,main,size(w,h){mk=.5;mir.setSize(Math.max(4,Math.round(w*mk)),Math.max(4,Math.round(h*mk)));w=Math.max(4,Math.round(w));h=Math.max(4,Math.round(h));main.setSize(w,h);mip.forEach((m,i)=>m.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2)))},
  free(){main.dispose();mir.dispose();for(const m of mip)m.dispose()},
  // the street seen from below the road: at is a point on the road, nor its upward direction
  mirror(scene,cam,U,at,nor,hide,pts){cam.updateMatrixWorld();a1.setFromMatrixPosition(cam.matrixWorld);a2.copy(a1).sub(at);const h=a2.dot(nor);if(h<.05){U.wOn.value=0;return}
   vc.position.copy(a1).addScaledVector(nor,-2*h);a3.set(0,0,-1).transformDirection(cam.matrixWorld).reflect(nor);vc.up.set(0,1,0).transformDirection(cam.matrixWorld).reflect(nor);vc.lookAt(a3.add(vc.position));vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);vc.projectionMatrix.elements[8]*=-1;
   U.wM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
   // cut away everything under the road by tilting the near plane onto it
   pl.setFromNormalAndCoplanarPoint(nor,a2.copy(at).addScaledVector(nor,-.03));pl.applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=vc.projectionMatrix.elements;qv.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(qv));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
   const was=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);pts.forEach(p=>p.value*=mk);const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;U.tR.value=null;R.setRenderTarget(mir);R.render(scene,vc);R.setRenderTarget(null);R.shadowMap.autoUpdate=au;pts.forEach(p=>p.value/=mk);hide.forEach((o,i)=>o.visible=was[i]);U.tR.value=mir.texture;U.wOn.value=1},
  render(scene,cam,G){R.setRenderTarget(main);if(!checked){R.clear();checked=true;if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){P.ok=false;R.setRenderTarget(null);return false}}
   R.render(scene,cam);const auto=R.autoClear;R.autoClear=false;
   pick.uniforms.t.value=main.texture;pick.uniforms.p.value.set(1/main.width,1/main.height);pick.uniforms.e.value=R.toneMappingExposure;pick.uniforms.th.value=G.th;pass(pick,mip[0]);
   for(let i=1;i<4;i++){down.uniforms.t.value=mip[i-1].texture;down.uniforms.p.value.set(1/mip[i-1].width,1/mip[i-1].height);pass(down,mip[i])}
   for(let i=3;i>0;i--){up.uniforms.t.value=mip[i].texture;up.uniforms.p.value.set(1/mip[i].width,1/mip[i].height);up.uniforms.k.value=.9;pass(up,mip[i-1])}
   const u=out.uniforms;u.t.value=main.texture;u.b.value=mip[0].texture;u.e.value=R.toneMappingExposure;u.k.value=G.k;u.lo.value.setRGB(...G.lo);u.hi.value.setRGB(...G.hi);u.s.value=G.s;u.c.value=G.c;u.a.value=main.width/main.height;pass(out,null);R.autoClear=auto;return true}};
 return P}
// th: how bright before it glows, k: how much glow, lo and hi: tint of the shadows and the highlights, s: colour strength, c: contrast
const LOOKS={lava:{th:1.15,k:.42,lo:[.94,.96,1.10],hi:[1.08,.99,.88],s:1.06,c:.1},sunset:{th:1.5,k:.3,lo:[.90,.98,1.10],hi:[1.05,1.0,.94],s:1.1,c:.07},snow:{th:1.35,k:.4,lo:[.90,.96,1.12],hi:[1.05,.99,1.02],s:1.1,c:.08},desert:{th:1.6,k:.25,lo:[.96,.97,1.04],hi:[1.06,1.0,.92],s:1.08,c:.08},city:{th:.95,k:.5,lo:[.80,1.0,1.10],hi:[1.10,1.0,.86],s:1.0,c:.16}};

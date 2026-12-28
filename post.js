// Fancy graphics: draw the race into an off-screen picture that keeps its real brightness, let the bright parts glow,
// then give the result each track's own colour look. The normal path in game.js does not use any of this.
'use strict';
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
 const P={ok:true,main,size(w,h){w=Math.max(4,Math.round(w));h=Math.max(4,Math.round(h));main.setSize(w,h);mip.forEach((m,i)=>m.setSize(Math.max(2,w>>i+2),Math.max(2,h>>i+2)))},
  free(){main.dispose();for(const m of mip)m.dispose()},
  render(scene,cam,G){R.setRenderTarget(main);if(!checked){R.clear();checked=true;if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){P.ok=false;R.setRenderTarget(null);return false}}
   R.render(scene,cam);const auto=R.autoClear;R.autoClear=false;
   pick.uniforms.t.value=main.texture;pick.uniforms.p.value.set(1/main.width,1/main.height);pick.uniforms.e.value=R.toneMappingExposure;pick.uniforms.th.value=G.th;pass(pick,mip[0]);
   for(let i=1;i<4;i++){down.uniforms.t.value=mip[i-1].texture;down.uniforms.p.value.set(1/mip[i-1].width,1/mip[i-1].height);pass(down,mip[i])}
   for(let i=3;i>0;i--){up.uniforms.t.value=mip[i].texture;up.uniforms.p.value.set(1/mip[i].width,1/mip[i].height);up.uniforms.k.value=.9;pass(up,mip[i-1])}
   const u=out.uniforms;u.t.value=main.texture;u.b.value=mip[0].texture;u.e.value=R.toneMappingExposure;u.k.value=G.k;u.lo.value.setRGB(...G.lo);u.hi.value.setRGB(...G.hi);u.s.value=G.s;u.c.value=G.c;u.a.value=main.width/main.height;pass(out,null);R.autoClear=auto;return true}};
 return P}
// th: how bright before it glows, k: how much glow, lo and hi: tint of the shadows and the highlights, s: colour strength, c: contrast
const LOOKS={sunset:{th:1.5,k:.3,lo:[.90,.98,1.10],hi:[1.05,1.0,.94],s:1.1,c:.07},snow:{th:1.35,k:.4,lo:[.90,.96,1.12],hi:[1.05,.99,1.02],s:1.1,c:.08},desert:{th:1.6,k:.25,lo:[.96,.97,1.04],hi:[1.06,1.0,.92],s:1.08,c:.08},city:{th:1.0,k:.46,lo:[.95,.92,1.14],hi:[1.04,.99,1.03],s:1.14,c:.08}};

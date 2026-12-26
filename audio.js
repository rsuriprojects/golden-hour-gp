// All sound is synthesised, so there are no audio files to load.
'use strict';
const Snd={ctx:null,pitch:1,music:true,sfx:true,
 // iPhones mute web audio with the silent switch unless the page says it is playing media.
 // Newer iOS has audioSession for that; older iOS needs a real (silent) audio element playing.
 media(){const on=this.music||this.sfx;try{if(navigator.audioSession){navigator.audioSession.type=on?'playback':'ambient';return}}catch(e){}
  if(!/iP(hone|ad|od)/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return;
  if(!this.el){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);this.el=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));this.el.loop=true;this.el.setAttribute('playsinline','')}
  if(on){if(this.el.paused){const p=this.el.play();p&&p.catch&&p.catch(()=>{})}}else this.el.pause()},
 start(){this.media();if(this.ctx){if(this.ctx.state!=='running'){const p=this.ctx.resume();p&&p.catch&&p.catch(()=>{})}return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{
  const c=this.ctx=new A;c.resume();const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
  const comp=c.createDynamicsCompressor();comp.connect(c.destination);this.master=G(1.5,comp);this.fx=G(this.sfx?1:0,this.master);this.mus=G(this.music?.34:0,this.master);
  const nb=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const nz=(type,f,q)=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=G(0,this.fx);s.connect(b).connect(g);s.start();return{b,g}};
  this.eg=G(0,this.fx);const lp=this.lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=2;lp.connect(this.eg);
  this.osc=[['sawtooth',1,.5],['square',.5,.35],['sawtooth',1.503,.2]].map(([t,m,v])=>{const o=c.createOscillator();o.type=t;o.frequency.value=60;o.connect(G(v,lp));o.start();return[o,m]});
  this.wind=nz('bandpass',500,.6);this.tyre=nz('bandpass',1500,5);this.jet=nz('lowpass',900,1);this.step=0;this.nt=c.currentTime+.1;this.tm=setInterval(()=>this.seq(),60)}catch(e){this.ctx=null}},
 set(p,v,k=.05){p.setTargetAtTime(v,this.ctx.currentTime,k)},
 engine(v,top,on,slip,boost,tun){if(!this.ctx||!this.osc)return;const r=clamp(v/top,0,1.2),n=[0,.2,.36,.53,.71,.9,2];let i=0;while(r>=n[i+1])i++;const t=clamp((r-n[i])/((n[i+1]>1?1.25:n[i+1])-n[i]),0,1),f=lerp(i?78:42,150+i*7,t);
  for(const[o,m]of this.osc)this.set(o.frequency,f*m*this.pitch,.045);this.set(this.lp.frequency,(this.pitch>1.3?900:0)+500+t*900+r*900+(boost?900:0));this.set(this.eg.gain,on?.13+(boost?.05:0)+(tun?.05:0):0,.1);this.set(this.wind.g.gain,on?r*r*.12:0,.2);this.set(this.wind.b.frequency,350+r*700);this.set(this.tyre.g.gain,on?clamp(slip,0,1)*.2:0,.06);this.set(this.tyre.b.frequency,1200+slip*500);this.set(this.jet.g.gain,on&&boost?.3:0,.1)},
 tone(f,d,v=.25,type='square',to=this.fx,at=0,f2){if(!this.ctx||!to)return;const c=this.ctx,t=(at||c.currentTime),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(to);o.start(t);o.stop(t+d+.02)},
 hiss(d,v,f,to=this.fx,at=0,type='highpass'){if(!this.ctx||!to)return;const c=this.ctx,t=at||c.currentTime,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;b.type=type;b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(to);s.start(t,Math.random());s.stop(t+d+.02)},
 boom(v){if(!this.ctx)return;const t=this.ctx.currentTime+.25;this.hiss(.9,.2*v,320,this.fx,t,'lowpass');this.hiss(.5,.035*v,3800,this.fx,t+.12)},
 hit(p){this.hiss(.25,.5*p,900,this.fx,0,'lowpass');this.tone(110,.2,.4*p,'triangle',this.fx,0,40)},
 seq(){const c=this.ctx;if(!c||c.state!=='running')return;const s16=60/122/4;if(this.nt<c.currentTime-.3)this.nt=c.currentTime+.05;const ch=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],hz=n=>440*2**((n-69)/12);
  while(this.nt<c.currentTime+.2){const s=this.step++,t=this.nt,b=s%16,C=ch[(s>>4)%4],M=this.mus,sec=(s>>7)%4;this.nt+=s16;if(!this.music)continue;
   if(b%4===0)this.tone(130,.22,.85,'sine',M,t,42);if(b===4||b===12)this.hiss(.16,.42,1700,M,t);if(b%4===2)this.hiss(.05,.22,7500,M,t);
   if(b%2===0||b===7)this.tone(hz(C[0]-(b%8===6?0:12)),.19,.42,'sawtooth',M,t);
   if(sec!==0)this.tone(hz(C[1+[0,1,2,1,0,2,1,2][b%8]]+(b%8>4?12:0)+12),.16,.13,'square',M,t);
   if(b===0)for(const n of C.slice(1))this.tone(hz(n),1.7,.1,'triangle',M,t);
   if(sec>=2){const m=[76,0,0,74,0,0,72,0,69,0,0,72,0,74,0,0][b];if(m)this.tone(hz(m+((s>>4)%4===3?-1:0)),.3,.17,'sawtooth',M,t)}}},
 opt(m,x){this.music=m;this.sfx=x;if(!this.ctx||!this.mus)return;this.media();this.set(this.mus.gain,m?.34:0);this.set(this.fx.gain,x?1:0)}
};

// Connects players in a lobby. Phones find each other through public message relays, using the lobby code
// as the channel, then try to link up directly (WebRTC). Anyone who can't link directly keeps using the relay.
// The relays are open to the public, so nothing private may be sent: only nicknames, car choices and positions.
'use strict';
class Relay{
 constructor(url,topic,got,change){Object.assign(this,{url,topic,got,change,up:false,dead:false,wait:1200,buf:new Uint8Array(0)});this.open()}
 str(s){const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]}
 pack(type,body){const n=[];let l=body.length;do{let d=l%128;l=l>>7;n.push(l?d|128:d)}while(l);const o=new Uint8Array(1+n.length+body.length);o[0]=type;o.set(n,1);o.set(body,1+n.length);return o}
 open(){if(this.dead)return;let ws;try{ws=this.ws=new WebSocket(this.url.split('#')[0],'mqtt')}catch(e){return this.again()}ws.binaryType='arraybuffer';this.buf=new Uint8Array(0);
  const late=setTimeout(()=>{if(!this.up)try{ws.close()}catch(e){}},9000);
  // a relay that wants its public guest login has it after the #, as user:password
  const guest=(this.url.split('#')[1]||'').split(':');
  ws.onopen=()=>ws.send(this.pack(16,[...this.str('MQTT'),4,guest[1]?194:2,0,40,...this.str('ghgp'+Math.random().toString(36).slice(2,12)),...(guest[1]?[...this.str(guest[0]),...this.str(guest[1])]:[])]));
  ws.onmessage=e=>{if(ws!==this.ws)return;const a=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b;this.read()};
  ws.onclose=()=>{clearTimeout(late);clearInterval(this.ping);if(ws!==this.ws)return;if(this.up){this.up=false;this.change()}this.again()};ws.onerror=()=>{}}
 again(){if(this.dead)return;clearTimeout(this.re);this.re=setTimeout(()=>this.open(),this.wait);this.wait=Math.min(8000,this.wait*1.6)}
 read(){for(;;){const b=this.buf;if(b.length<2)return;let l=0,m=1,i=1,d;do{if(i>=b.length)return;if(i>4){this.ws.close();return}d=b[i++];l+=(d&127)*m;m*=128}while(d&128);if(b.length<i+l)return;const p=b.subarray(i,i+l);this.buf=b.slice(i+l);const t=b[0]>>4;
   if(t===2){if(p[1]!==0){this.ws.close();return}this.ws.send(this.pack(130,[0,1,...this.str(this.topic),0]))}
   else if(t===9){this.up=true;this.wait=1200;this.ping=setInterval(()=>{if(this.ws.readyState===1)this.ws.send(new Uint8Array([192,0]))},18000);this.change()}
   else if(t===3){const q=(p[0]<<8)+p[1];if(p.length<20000)this.got(new TextDecoder().decode(p.subarray(2+q)))}}}
 send(text){if(!this.up||this.ws.readyState!==1||this.ws.bufferedAmount>60000)return false;const t=this.str(this.topic),b=new TextEncoder().encode(text),o=new Uint8Array(t.length+b.length);o.set(t);o.set(b,t.length);this.ws.send(this.pack(48,o));return true}
 close(){this.dead=true;clearTimeout(this.re);clearInterval(this.ping);try{this.ws.close()}catch(e){}}
}
class Net{
 // got(message, viaDirect); change() runs when a relay comes up or goes down
 constructor(code,got,change=()=>{}){this.id=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join('');this.n=0;this.got=got;this.seen=new Map;this.peers=new Map;
  this.relays=Net.urls.map(u=>new Relay(u,'goldenhourgp/1/'+code,t=>this.take(t,false),change))}
 get up(){return this.relays.some(r=>r.up)}
 take(t,direct){let m;try{m=JSON.parse(t)}catch(e){return}if(!m||typeof m!=='object'||typeof m.f!=='string'||m.f.length>20||m.f===this.id||(m.to&&m.to!==this.id)||typeof m.n!=='number')return;
  // both relays carry the same messages, so drop the second copy
  let s=this.seen.get(m.f);if(!s){if(this.seen.size>200)this.seen.clear();s={hi:-1,set:new Set};this.seen.set(m.f,s)}if(s.set.has(m.n)||m.n<s.hi-400)return;s.set.add(m.n);s.hi=Math.max(s.hi,m.n);if(s.set.size>500)for(const v of s.set)if(v<s.hi-400)s.set.delete(v);
  if(m.k==='rtc')return this.signal(m);this.got(m,direct)}
 send(o,to){const m={...o,f:this.id,n:++this.n};if(to)m.to=to;const t=JSON.stringify(m);for(const r of this.relays)r.send(t)}
 // positions: straight to each linked player; one relay copy for the others, less often
 fast(o){const t=JSON.stringify({...o,f:this.id,n:++this.n});let rest=false;for(const p of this.peers.values()){if(p.dc&&p.dc.readyState==='open'){if(p.dc.bufferedAmount<40000)try{p.dc.send(t)}catch(e){}}else rest=true}const now=performance.now();if(rest&&now-(this.lastR||0)>105){this.lastR=now;for(const r of this.relays)r.send(t)}}
 linked(id){const p=this.peers.get(id);return!!(p&&p.dc&&p.dc.readyState==='open')}
 // keep exactly these players linked
 want(ids){for(const id of ids)if(id!==this.id&&!this.peers.has(id)){this.peers.set(id,{tries:0,at:0});}for(const[id,p]of this.peers)if(!ids.includes(id)){this.drop(p);this.peers.delete(id)}
  const now=performance.now();for(const[id,p]of this.peers)if(this.id<id&&!this.linked(id)&&p.tries<5&&now>p.at){p.tries++;p.at=now+4500+p.tries*2500;this.call(id,p)}}
 drop(p){if(p.pc)try{p.pc.close()}catch(e){}p.pc=p.dc=null}
 make(id,p){this.drop(p);if(!window.RTCPeerConnection)return null;const pc=p.pc=new RTCPeerConnection({iceServers:Net.ice});pc.onconnectionstatechange=()=>{if(p.pc===pc&&(pc.connectionState==='failed'||pc.connectionState==='closed')){p.dc=null;p.at=Math.min(p.at,performance.now()+1500)}};return pc}
 wire(p,dc){p.dc=dc;dc.onmessage=e=>{if(typeof e.data==='string'&&e.data.length<20000)this.take(e.data,true)};dc.onopen=()=>{p.tries=0}}
 gathered(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,1500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})})}
 async call(id,p){try{const pc=this.make(id,p);if(!pc)return;this.wire(p,pc.createDataChannel('race',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await this.gathered(pc);if(p.pc===pc)this.send({k:'rtc',d:pc.localDescription},id)}catch(e){}}
 async signal(m){try{if(!m.d||typeof m.d.sdp!=='string'||m.d.sdp.length>15000)return;let p=this.peers.get(m.f);
  // an offer can beat the player list here; the next want() drops anyone who isn't in the lobby
  if(!p&&m.d.type==='offer'&&this.peers.size<8)this.peers.set(m.f,p={tries:0,at:0});if(!p)return;if(m.d.type==='offer'){const pc=this.make(m.f,p);if(!pc)return;pc.ondatachannel=e=>this.wire(p,e.channel);await pc.setRemoteDescription(m.d);await pc.setLocalDescription(await pc.createAnswer());await this.gathered(pc);if(p.pc===pc)this.send({k:'rtc',d:pc.localDescription},m.f)}else if(p.pc&&p.pc.signalingState==='have-local-offer')await p.pc.setRemoteDescription(m.d)}catch(e){}}
 close(){for(const p of this.peers.values())this.drop(p);this.peers.clear();for(const r of this.relays)r.close()}
}
// The first uses the normal web port, which strict networks (schools, hotels) usually allow.
Net.urls=['wss://public.cloud.shiftr.io#public:public','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
Net.ice=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];

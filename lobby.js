// The online lobby. One player hosts: their device keeps the player list, picks the track, starts races and drives the bots.
'use strict';
const Lobby={open:false};
{
const $=i=>document.getElementById(i),VER=4,MAX=6,ABC='BCDFGHJKLMNPQRSTVWXZ',CAN=/(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname);
let net=null,host=false,code='',room=null,hostId='',players=new Map,banned=new Set,timer=0,seenHost=0,off=0,rtt=1e9,race=null,st='lobby',tries=0,bots=true,ready=new Set,lastRoom='',lock=null,busy=false;
const save=()=>game.save,now=()=>performance.now()/1000,hostNow=()=>now()+off;
const clean=s=>String(s==null?'':s).replace(/[^\p{L}\p{N} _.'!-]/gu,'').replace(/\s+/g,' ').trim().slice(0,12);
const int=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):a;
const note=t=>{$('lnote').textContent=t||''};
const mine=()=>{const s=save(),car=CARS[s.car]?s.car:0;return{name:clean(s.nick)||'Player',gt:car,f1:s.team.f1|0,stock:s.team.stock|0}};
const pickOf=(p,m)=>m===0?int(p.gt,0,CARS.length-1):m===1?int(p.f1,0,F1.length-1):int(p.stock,0,CUP.length-1);
const pickName=(p,m)=>m===0?CARS[pickOf(p,0)].name:(m===1?F1:CUP)[pickOf(p,m)][0];

/* ---------- opening, joining, leaving ---------- */
function openScreen(){Lobby.open=true;splitOn=false;view();game.show('lobby');$('nick').value=save().nick||''}
function shut(){leave();splitOn=false;Lobby.open=false;game.show('menu')}
function nickOk(){const n=clean($('nick').value);if(!n){note('Type a nickname first.');$('nick').focus();return false}save().nick=n;$('nick').value=n;game.store();return true}
const later=ms=>new Promise(r=>setTimeout(r,ms));
async function online(n){for(let i=0;i<50&&!n.up;i++)await later(200);return n.up}
async function create(){if(busy||!nickOk())return;if(!navigator.onLine)return note('You need internet for this.');busy=true;note('Making a lobby...');
 for(let a=0;a<4;a++){code=Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>ABC[b%ABC.length]).join('');let taken=false;const n=new Net(code,(m,d)=>{if(n!==net){if(m.k==='room')taken=true}else got(m,d)});if(!(await online(n))){n.close();busy=false;return note('Could not reach the lobby server. Check your internet and try again.')}n.send({k:'who'});await later(900);if(taken){n.close();continue}
  net=n;host=true;hostId=n.id;off=0;rtt=0;players=new Map([[n.id,{...mine(),st:'lobby',at:now()}]]);banned=new Set;begin();busy=false;return}
 busy=false;note('Could not make a lobby. Try again.')}
async function join(c){if(busy)return;c=String(c||'').toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4)return note('Codes have 4 letters.');if(!nickOk())return;if(!navigator.onLine)return note('You need internet for this.');busy=true;note('Looking for '+c+'...');code=c;let why='';
 const n=new Net(c,(m,d)=>{if(m.k==='no'){why=m.why==='full'?'That lobby is full.':m.why==='old'?'You and the host have different versions. Both of you: close the game fully and open it again.':'The host removed you from that lobby.';if(net===n)leave(why)}else got(m,d)});
 if(!(await online(n))){n.close();busy=false;return note('Could not reach the lobby server. Check your internet and try again.')}
 net=n;host=false;hostId='';room=null;rtt=1e9;off=0;hello();for(let i=0;i<35&&!room&&!why&&net===n;i++){await later(200);if(i%8===7)hello()}busy=false;
 if(net!==n)return;if(!room){leave(why||'No lobby found with the code '+c+'.');return}begin()}
function begin(){st='lobby';seenHost=now();note('');clearInterval(timer);timer=setInterval(tick,1000);tick();view();awake()}
function leave(msg){clearInterval(timer);if(net){try{net.send({k:'bye'})}catch(e){}const n=net;setTimeout(()=>n.close(),150)}net=null;told='';room=null;race=null;host=false;st='lobby';if(game.ON)game.netStop();if(lock){lock.release().catch(()=>{});lock=null}if(location.hash)history.replaceState(null,'',location.pathname);view();note(msg||'')}
async function awake(){try{if(navigator.wakeLock&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}}catch(e){}}

/* ---------- messages ---------- */
const hello=()=>net&&net.send({k:'hi',v:VER,p:mine(),st,x:save().skill[game.MODES[room?room.mode:0].id].x});
function got(m,direct){if(!net)return;const t=now();
 if(m.k==='lap'){const p=players.get(m.f);if(p)game.lineIn(p.name,m);return}
 if(m.k==='s'){if(race&&race.on&&m.r===race.id)game.netTake(m.f,m.t,m.c);const p=players.get(m.f);if(p)p.at=t;if(m.f===hostId)seenHost=t;return}
 if(host){
  if(m.k==='who')return cast(true);
  if(m.k==='hi'){if(banned.has(m.f))return net.send({k:'no',why:'out'},m.f);if(m.v!==VER)return net.send({k:'no',why:'old'},m.f);let p=players.get(m.f);const nu=!p;if(nu&&players.size>=MAX)return net.send({k:'no',why:'full'},m.f);const q=m.p&&typeof m.p==='object'?m.p:{};p={name:clean(q.name)||'Player',gt:int(q.gt,0,99),f1:int(q.f1,0,99),stock:int(q.stock,0,99),st:m.st==='race'?'race':'lobby',x:Math.max(-1,Math.min(20,+m.x||0)),at:t};players.set(m.f,p);cast(nu)}
  else if(m.k==='bye'){gone(m.f)}
  else if(m.k==='rdy'&&race&&m.r===race.id){ready.add(m.f);tryGo()}
  else if(m.k==='tick')net.linked(m.f)?net.fast({k:'tock',a:m.a,b:t,for:m.f}):net.send({k:'tock',a:m.a,b:t},m.f);
  return}
 // guests
 if(m.k==='room'&&typeof m.mode==='number'&&Array.isArray(m.ps)&&(!hostId||hostId===m.f)){if(m.v!==VER){leave('You and the host have different versions. Both of you: close the game fully and open it again.');return}hostId=m.f;seenHost=t;const mode=int(m.mode,0,2),tr=game.MODES[mode].tracks;room={mode,track:tr.includes(m.track)?m.track:tr[0],bots:!!m.bots,ps:m.ps.slice(0,MAX).map(p=>({id:String(p.id).slice(0,20),name:clean(p.name)||'Player',gt:p.gt,f1:p.f1,stock:p.stock,st:p.st}))};const ids=room.ps.map(p=>p.id);for(const id of players.keys())if(!ids.includes(id)&&id!==net.id){if(race)game.netGone(id);players.delete(id)}for(const p of room.ps)players.set(p.id,{...p,at:t});if(!ids.includes(net.id))hello();view()}
 else if(m.f!==hostId)return;
 else if(m.k==='tock'&&(!m.for||m.for===net.id)){const d=t-m.a;if(d>=0&&d<3&&d<rtt*1.15+.004){rtt=Math.min(rtt,d);off=m.b-(m.a+t)/2}else rtt*=1.03}
 else if(m.k==='race')begun(m);
 else if(m.k==='bye')leave('The host closed the lobby.');
}
function gone(id){if(!players.delete(id))return;if(race){game.netGone(id);ready.delete(id);tryGo()}cast(true)}
function cast(show){if(!host||!net)return;const me0=players.get(net.id);Object.assign(me0,mine(),{st,at:now(),x:save().skill[game.MD.id].x});room={mode:game.mode,track:save().track,bots,ps:[...players].map(([id,p])=>({id,name:p.name,gt:p.gt,f1:p.f1,stock:p.stock,st:p.st}))};net.send({k:'room',v:VER,...room});if(show)view()}

/* ---------- once a second ---------- */
let beat=0,told='';
// tell the others my best lap here, so they can turn on its racing line; again when somebody joins or the lap changes
function lap(){if(st!=='lobby'||race||game.busy||!room||game.mode!==room.mode||save().track!==room.track)return;const m=game.lineOut(),k=m?m.key+m.t+[...players.keys()].join():'';if(!m||k===told)return;told=k;net.send({k:'lap',...m})}
function tick(){if(!net)return;beat++;if(beat%2)lap();const t=now();
 if(host){for(const[id,p]of[...players])if(id!==net.id&&t-p.at>20)gone(id);cast(beat%2===0);if(race&&race.msg&&beat%2===0&&hostNow()<race.t0+3)net.send(race.msg);if(race&&!race.msg&&t-race.made>14)tryGo(true)}
 else{if(beat%2===0)hello();if(t-seenHost>20)return leave('Lost the connection to the lobby.');if(beat<8||beat%3===0){const a=now();net.linked(hostId)?net.fast({k:'tick',a}):net.send({k:'tick',a},hostId)}
  if(room&&!race&&st==='lobby')game.goTo(room.mode,room.track)}
 net.want([...players.keys()]);
 if(race&&!race.on&&!race.told&&game.goTo(race.mode,race.track)){race.told=true;if(host){ready.add(net.id);tryGo()}else net.send({k:'rdy',r:race.id},hostId)}
 if(st==='lobby'||beat%2===0)links()}

/* ---------- racing ---------- */
function begunBy(){if(!host||race||busy)return;const t=[...players.values()];if(t.some(p=>p.st==='race'))return note('Someone is still racing.');if(players.size<2&&!bots)return note('Invite a friend or turn bots on.');
 const mode=game.mode,track=save().track,M=game.MODES[mode],ids=[...players.keys()],n=bots?M.n:ids.length,slots=[...Array(n).keys()].sort(()=>Math.random()-.5);
 const cars=ids.map((id,i)=>{const p=players.get(id),k=pickOf(p,mode);return{g:i,id,h:1,nm:p.name,k,sl:slots[i]}});
 const names=mode===0?RIVALS.map(r=>r[0]):(mode===1?F1:CUP).map(r=>r[0]),free=names.map((_,i)=>i).filter(i=>mode===0||!cars.some(c=>c.k===i)).sort(()=>Math.random()-.5);
 for(let i=ids.length;i<n;i++){const k=free[(i-ids.length)%free.length];cars.push({g:i,id:net.id,h:0,nm:names[k],k,sl:slots[i],sk:+(.965+Math.random()*.045).toFixed(3),ag:+(.3+Math.random()*.7).toFixed(2)})}
 const xs=ids.map(i=>players.get(i).x??1),x=Math.max(M.floor??-1,xs.reduce((a,b)=>a+b,0)/xs.length);
 ready=new Set;race={id:Math.random().toString(36).slice(2,8),mode,track,cars,x,made:now()};note('Getting everyone ready...');tick();net.send({k:'race',r:race.id,mode,track,x,c:cars})}
function tryGo(force){if(!host||!race||race.msg||!race.told)return;if(!force&&[...players.keys()].some(id=>race.cars.some(c=>c.id===id)&&!ready.has(id)))return;
 race.t0=hostNow()+5.2;race.msg={k:'race',r:race.id,mode:race.mode,track:race.track,x:race.x,c:race.cars,t0:race.t0};net.send(race.msg);arm()}
function begun(m){// a guest hears about a race, first without and then with its start time
 if(!race||race.id!==m.r){if(race||st!=='lobby'||typeof m.r!=='string'||!Array.isArray(m.c))return;const mode=int(m.mode,0,2),M=game.MODES[mode];const cars=m.c.slice(0,M.n).map((c,i)=>({g:int(c.g,0,11),id:String(c.id).slice(0,20),h:c.h?1:0,nm:c.h?clean(c.nm)||'Player':String(c.nm).slice(0,28),k:int(c.k,0,20),sl:int(c.sl,0,11),sk:c.sk,ag:c.ag}));if(!cars.some(c=>c.h&&c.id===net.id)||M.tracks.indexOf(m.track)<0)return;race={id:m.r,mode,track:m.track,cars,x:Math.max(-1,Math.min(20,+m.x||0)),made:now()};note('Getting ready...');tick()}
 if(typeof m.t0==='number'&&!race.t0){race.t0=m.t0;arm()}}
function arm(){const id=race.id;const wait=()=>{if(!race||race.id!==id||race.on)return;const left=race.t0-hostNow();if(left>3.55)return setTimeout(wait,Math.max(10,Math.min(400,(left-3.5)*1000)));if(!race.told||!game.goTo(race.mode,race.track)){if(left>-8)return setTimeout(wait,200);race=null;return note('That race started without you. You are in for the next one.')}go()};wait()}
function go(){const R=race;R.on=true;st='race';note('');game.netStart({host,x:R.x,clock:()=>hostNow()-R.t0,left:()=>R.t0-hostNow(),send:(t,c)=>net&&net.fast({k:'s',r:R.id,t:Math.round(t*1000)/1000,c}),over:back,quit:shut,
  // a minute after the first person finishes, the race is over for everyone
  late:()=>{const f=game.cars.filter(c=>c.human&&c.fin).map(c=>c.fin);return f.length>0&&hostNow()-R.t0>Math.min(...f)+60},
  cars:R.cars.map(c=>({gid:c.g,by:c.id,human:!!c.h,mine:!!c.h&&c.id===net.id,name:c.h&&c.id===net.id?'You':c.nm,pick:c.k,slot:c.sl,skill:typeof c.sk==='number'?Math.max(.9,Math.min(1.05,c.sk)):1,agg:typeof c.ag==='number'?Math.max(0,Math.min(1,c.ag)):.5}))});if(host)cast(false);else hello()}
function back(){race=null;st='lobby';game.netStop();if(host)cast(true);else hello();view();awake()}

/* ---------- screen ---------- */
function links(){for(const d of $('plist').children){const id=d.dataset.id;if(id)d.dataset.link=!net||id===net.id?'me':net.linked(id)?'direct':'relay'}}
function view(){const on=!!net&&!!(host||room);$('lentry').hidden=on||splitOn;$('lroom').hidden=!on;$('lsplit').hidden=on||!splitOn;$('lonline').hidden=!CAN;if(!on){if(splitOn)splitView();return}
 const mode=host?game.mode:room.mode,track=host?save().track:room.track,ps=[...players],M=game.MODES[mode];$('lcode').textContent=code;
 $('plist').replaceChildren(...ps.map(([id,p])=>{const d=document.createElement('div'),a=document.createElement('b'),b=document.createElement('span');d.dataset.id=id;a.textContent=(id===net.id?mine().name+' (you)':p.name);b.textContent=(p.st==='race'?'Racing':pickName(id===net.id?mine():p,mode))+(id===hostId?' · host':'');d.append(document.createElement('i'),a,b);if(host&&id!==net.id){const x=document.createElement('button');x.textContent='Remove';x.setAttribute('aria-label','Remove '+p.name);x.onclick=()=>{banned.add(id);net.send({k:'no',why:'out'},id);gone(id)};d.append(x)}return d}));links();
 const seg=(el,list,cur,f)=>{el.replaceChildren(...list.map(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',v===cur);b.disabled=!host||!!race;b.onclick=()=>f(v);return b}))};
 seg($('lmode'),game.MODES.map((m,i)=>[i,m.name]),mode,i=>{if(!race&&!game.busy){game.goTo(i,game.MODES[i].tracks.includes(save().track)?save().track:game.MODES[i].tracks[0]);setTimeout(()=>cast(true),30)}});
 seg($('ltrk'),M.tracks.map(i=>[i,TRACKS[i].name]),track,i=>{if(!race&&!game.busy){game.goTo(mode,i);setTimeout(()=>cast(true),30)}});$('ltrk').className='seg '+(M.tracks.length>3?'four':M.tracks.length>2?'three':'one');
 seg($('lbots'),[[true,'Fill with bots'],[false,'No bots']],host?bots:room.bots,v=>{bots=v;cast(true)});
 $('lcar').textContent=pickName(mine(),mode);const some=ps.some(([id,p])=>id!==net.id&&p.st==='race');$('lstart').hidden=!host;$('lstart').disabled=!!race||some;$('lstart').textContent=race?'Getting ready':some?'Waiting for racers':'Start race';$('lwait').hidden=host;$('lwait').textContent=race?'Getting ready...':ps.some(([id,p])=>id===hostId&&p.st==='race')?'A race is on. You are in for the next one.':'Waiting for the host to start.'}
function change(d){if(race)return;const m=host?game.mode:room.mode;if(game.mode!==m||game.busy)return;game.pick(d);host?cast(true):(hello(),view())}
async function share(){const url=location.origin+location.pathname.replace(/index\.html$/,'')+'#'+code,text='Race me in Golden Hour GP. Lobby code '+code;try{if(navigator.share)return await navigator.share({text,url});await navigator.clipboard.writeText(text+': '+url);note('Invite copied. Paste it to a friend.')}catch(e){if(e&&e.name!=='AbortError')note('Tell your friends the code '+code+'.')}}
/* ---------- split screen setup ---------- */
let splitOn=false,sbots=true;
// each player's pick, by mode; player 1 shares the menu's choice
const pick2=()=>save().p2||(save().p2={gt:1,f1:1,stock:1}),listOf=m=>m===0?CARS.map(c=>c.name):(m===1?F1:CUP).map(t=>t[0]);
const picks=()=>{const m=game.mode,k=game.MODES[m].id,n=listOf(m).length,s=save();return[(m===0?s.car:s.team[k]|0)%n,(pick2()[k]|0)%n]};
function splitView(){const m=game.mode,M=game.MODES[m],P=picks(),L=listOf(m);
 const seg=(el,list,cur,f)=>el.replaceChildren(...list.map(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',v===cur);b.onclick=()=>f(v);return b})),go=(a,b)=>{if(game.busy)return;game.goTo(a,b);const w=setInterval(()=>{if(game.busy)return;if(game.goTo(a,b)){clearInterval(w);if(splitOn)splitView()}},120)};
 seg($('smode'),game.MODES.map((q,i)=>[i,q.name]),m,i=>{const T=game.MODES[i].tracks;go(i,T.includes(save().track)?save().track:T[0])});seg($('strk'),M.tracks.map(i=>[i,TRACKS[i].name]),save().track,i=>go(m,i));$('strk').className='seg '+(M.tracks.length>3?'four':M.tracks.length>2?'three':'one');
 seg($('sbots'),[[true,'With bots'],[false,'Just us two']],sbots,v=>{sbots=v;splitView()});
 for(const i of[0,1]){const e=$('p'+(i+1)+'c');e.textContent=L[P[i]];e.classList.toggle('long',L[P[i]].length>14)}
 $('show').textContent=matchMedia('(hover:hover) and (pointer:fine)').matches?'Player 1 uses A, D, J and I. Player 2 uses the arrow keys.':'Hold it sideways to sit side by side, or upright to sit face to face.'}
function splitPick(who,d){if(game.busy)return;const m=game.mode,k=game.MODES[m].id,n=listOf(m).length;if(who===0)game.pick(d);else{pick2()[k]=((pick2()[k]|0)+d+n)%n;game.store()}splitView()}
for(const i of[0,1]){$('p'+(i+1)+'l').onclick=()=>splitPick(i,-1);$('p'+(i+1)+'r').onclick=()=>splitPick(i,1)}
$('sgo').onclick=()=>{if(!game.busy)game.splitStart({bots:sbots,picks:picks()})};
Object.defineProperties(Lobby,Object.getOwnPropertyDescriptors({screen:openScreen,view,get code(){return code},get net(){return net},get host(){return host},get race(){return race},get rtt(){return rtt},get off(){return off},get players(){return players},create,join,leave,start:begunBy}));
$('friends').onclick=openScreen;$('lmake').onclick=create;$('ljoin').onclick=()=>join($('lin').value);$('lback').onclick=()=>{if(splitOn&&!net){splitOn=false;return view()}shut()};$('lsame').onclick=()=>{splitOn=true;note('');view()};$('lleave').onclick=()=>shut();$('lstart').onclick=begunBy;$('lprev').onclick=()=>change(-1);$('lnext').onclick=()=>change(1);$('lshare').onclick=share;
$('lin').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4)});for(const[i,f]of[['lin',()=>$('ljoin').click()],['nick',()=>$('nick').blur()]])$(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();f()}});
addEventListener('pagehide',()=>{if(net)net.send({k:'bye'})});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&net){seenHost=Math.max(seenHost,now()-10);if(!host)hello();awake()}});
// an invite link carries the code after the #
if(CAN){const h=location.hash.slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h)){const w=setInterval(()=>{if(!game.ready||game.busy)return;clearInterval(w);openScreen();$('lin').value=h;if(save().nick)join(h);else note('Type a nickname, then tap Join.')},200)}}
}
window.Lobby=Lobby;

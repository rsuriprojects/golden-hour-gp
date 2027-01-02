// Keeps a complete copy of the game on the device and always opens that copy first,
// so it starts with no signal or bad WiFi. Change the version to send out an update.
const C='ghgp-22',F=['index.html','world.js','alpine.js','speedway.js','metro.js','ember.js','bodies.js','cars.js','audio.js','post.js','net.js','robot.js','game.js','lobby.js','three.min.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const FONT='https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;1,600;1,800&display=swap';
async function font(c){const r=await fetch(FONT,{mode:'cors'});if(!r.ok)return;const t=await r.clone().text();await c.put(FONT,r);await Promise.all([...t.matchAll(/url\((https:[^)]+)\)/g)].map(async m=>{const f=await fetch(m[1],{mode:'cors'});if(f.ok)await c.put(m[1],f)}))}
addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(F.map(u=>new Request(u,{cache:'reload'})));await Promise.race([font(c).catch(()=>{}),new Promise(r=>setTimeout(r,5000))]);await c.put('saved',new Response('yes'));await skipWaiting()})()));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C&&k.startsWith('ghgp-'))await caches.delete(k);await clients.claim()})()));
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;e.respondWith((async()=>{const c=await caches.open(C),here=new URL(q.url).origin===location.origin;
 const hit=q.mode==='navigate'?await c.match('index.html'):await c.match(q.url,{ignoreSearch:here});if(hit)return hit;
 try{return await fetch(q)}catch(err){return new Response('',{status:504})}})())});

'use strict';
// Only this game's entry page and two local icons are cached. Prefer the latest online version.
const id='mistwatch-web-f1b6eecbed82e745';
const scope=self.registration.scope, resources=['index.html','manifest.webmanifest','mistwatch.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(id);await cache.addAll(resources.map(p=>new Request(p,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('mistwatch-web-')&&k!==id).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const url=new URL(r.url);url.search='';url.hash='';
 const file=url.href===scope?resources[0]:url.href;
 if(!resources.includes(file))return;
 event.respondWith((async()=>{
  try{const online=await fetch(r);if(online.ok||online.status<500)return online}catch{}
  const saved=await caches.open(id);return await saved.match(file)||Response.error()
 })())
});

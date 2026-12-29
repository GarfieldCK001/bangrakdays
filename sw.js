const CACHE='bang-rak-days-v13';
const FILES=[
  './birth-regions.js','./education-path.js','./start-path-ui.js','./start-path.css',
  './','./index.html','./styles.css','./lifecycle.css','./play-shell.css','./main.js','./asset.js','./labels.js','./simulation.js',
  './story.js','./onboarding.js','./help.js','./legacy.js','./milestones.js','./catalogs.js','./career-kpi.js','./interview.js','./interview-content.js','./interview-business-content.js','./interview-ui.js','./clock.js','./weather-audio.js','./world.js','./people.js','./manifest.webmanifest',
  './life-cycle.js','./life-story.js','./life-finance.js','./life-ui.js','./career-ledger.js','./month-plan.js',
  './economy.js','./business-economy.js','./life-health.js',
  './daily-activities.js','./activity-capacity.js','./scene-audio.js','./achievements.js','./achievement-ui.js',
  './business-staff.js','./business-staff-ui.js',
  './minigames.js','./mother-letter.js','./work-ethics.js','./home-life.js','./home-life-ui.js',
  './generation-cast.js','./growth-events.js','./work-growth.js','./work-growth-ui.js',
  './rival-market.js','./rival-market-ui.js',
  './assets/icon-192.png','./assets/icon-512.png','./assets/prompt-medium.ttf','./assets/silkscreen.ttf',
  './assets/support-qr.jpg',
  './assets/sprites/raven.png','./assets/sprites/skyline.png','./assets/sprites/coffee.png','./assets/sprites/takeout.png',
  './assets/sprites/room-fan.png','./assets/sprites/room-fridge.png','./assets/sprites/room-washer.png',
  './assets/sprites/room-kit.png','./assets/sprites/hospital-monitor.png',
  './assets/sfx/click.wav','./assets/sfx/success.wav','./assets/sfx/warning.wav','./assets/sfx/day.wav',
  './assets/sfx/theme.m4a','./assets/sfx/theme.ogg','./assets/sfx/street.m4a',
];
self.addEventListener('install',event=>{
  const install=async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(FILES.map(async path=>{
      const key=new URL(path,self.registration.scope);
      const versioned=new URL(key);
      versioned.searchParams.set('build',CACHE);
      const response=await fetch(versioned,{cache:'no-store'});
      if(!response.ok)throw new Error('Could not cache '+key.pathname);
      await cache.put(key,response);
    }));
    await self.skipWaiting();
  };
  event.waitUntil(install());
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(names=>Promise.all(
    names.filter(name=>name.startsWith('bang-rak-days-')&&name!==CACHE).map(name=>caches.delete(name))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(()=>caches.match('./index.html')));
    return;
  }
  event.respondWith((async()=>{
    const cached=await caches.match(request);
    if(!cached)return fetch(request);
    const header=request.headers.get('range');
    if(!header)return cached;
    const range=/^bytes=(\d*)-(\d*)$/.exec(header);
    if(!range)return fetch(request);
    const data=await cached.arrayBuffer();
    const total=data.byteLength;
    const start=range[1]?Number(range[1]):Math.max(0,total-Number(range[2]));
    const end=range[1]&&range[2]?Math.min(total-1,Number(range[2])):total-1;
    if(start>end||start>=total)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
    return new Response(data.slice(start,end+1),{
      status:206,
      headers:{'Content-Type':cached.headers.get('Content-Type')??'application/octet-stream','Accept-Ranges':'bytes',
        'Content-Range':'bytes '+start+'-'+end+'/'+total,'Content-Length':String(end-start+1)}
    });
  })());
});

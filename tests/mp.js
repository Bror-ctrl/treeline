const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:480,height:270}});await c.addInitScript(()=>{window.TL_PEER={host:'127.0.0.1',port:9111,path:'/',config:{iceServers:[]}};localStorage.setItem('tl-low','1')});
const W=ms=>new Promise(r=>setTimeout(r,ms));let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
const mk=async n=>{const p=await c.newPage();p.on('console',m=>m.type()==='error'&&console.log(n,m.text().slice(0,250)));p.on('pageerror',e=>{bad++;console.log(n,'PE',e.stack.slice(0,400))});await p.goto('file:///home/user/treeline/index.html');await p.waitForFunction(()=>window.TL,null,{timeout:60000});await p.evaluate(()=>{TL.three.render=()=>{}});await p.fill('#name',n);return p};
const join=async(p,code)=>{await p.fill('#code',code);await p.click('#join');await p.waitForFunction(()=>TL.view()[0]==='join',null,{timeout:20000});await p.evaluate(()=>{TL.play=true})};
const until=async(p,f,a,t=9000)=>{try{await p.waitForFunction(f,a,{timeout:t});return true}catch{return false}};
const h=await mk('Anna');await h.click('#host');await h.waitForFunction(()=>TL.view()[0]==='host',null,{timeout:20000});const code=await h.evaluate(()=>TL.net.code);await h.evaluate(()=>{TL.play=true});
const x=await mk('Ben');await join(x,code);
ok('Ben sees host and defenders',await until(x,()=>TL.mates.size===1&&TL.pals.size===3));
await h.evaluate(()=>{const f=TL.addFoe(0,2,-20);f.init=1;f.st=1;f.hold=1e9;f.bt=f.th=1e9;window.F=f.id;const t=TL.addFoe(3,-9,-30);t.stop=-30;t.out=1;t.th=1e9;window.V=t.id;for(const p of TL.pals.values())p.th=1e9});
ok('Ben sees enemies',await until(x,()=>TL.foes.size===2));
// Ben really aims and shoots
await x.evaluate(()=>{Object.assign(TL.me,{x:2,z:4,y:0,pitch:0,yaw:Math.PI,aim:true});TL.T0=setInterval(()=>{const f=[...TL.foes.values()].find(f=>f.t===0&&f.st!==3),m=TL.me;if(!f){TL.fire=false;return}const c=TL.cam.position,dx=f.x-c.x,dz=f.z-c.z;m.yaw=Math.atan2(dx,dz);m.pitch=Math.atan2(f.y+(f.cr?.7:1.1)-c.y,Math.hypot(dx,dz));TL.fire=true},60)});
ok('Ben shoots an enemy',await until(h,()=>{const f=TL.foes.get(window.F);return !f||f.st===3}),await h.evaluate(()=>JSON.stringify(TL.g.k)));
await x.evaluate(()=>{clearInterval(TL.T0);TL.fire=false;TL.me.aim=false});
ok('Ben gets points',await until(x,()=>Object.values(TL.g.e).some(v=>v>0)));
ok('both see the body',await until(x,()=>TL.corpses.size>0)&&await until(h,()=>TL.corpses.size>0));
// Ben's rocket at the vehicle
await x.evaluate(()=>{TL.swap(3);const m=TL.me;setTimeout(()=>{const f=[...TL.foes.values()].find(f=>f.t===3),c=TL.cam.position;m.yaw=Math.atan2(f.x-c.x,f.z-c.z);m.pitch=Math.atan2(f.y+1.2-c.y,Math.hypot(f.x-c.x,f.z-c.z));m.aim=true},100);setTimeout(()=>{const f=[...TL.foes.values()].find(f=>f.t===3),c=TL.cam.position;m.yaw=Math.atan2(f.x-c.x,f.z-c.z);m.pitch=Math.atan2(f.y+1.2-c.y,Math.hypot(f.x-c.x,f.z-c.z));TL.fire=true},1500)});
ok('Ben destroys the armored vehicle',await until(h,()=>TL.foes.get(window.V)?.st===3),await h.evaluate(()=>JSON.stringify([...TL.foes.values()].map(f=>[f.t,f.hp,f.st]))));
await x.evaluate(()=>{TL.fire=false;TL.me.aim=false});
// host's enemy hurts Ben
await h.evaluate(()=>{Object.assign(TL.me,{x:60,z:90});for(let i=0;i<4;i++){const f=TL.addFoe(2,-1+i*1.5,-9);f.init=1;f.st=1;f.hold=1e9}});
ok('enemies hit Ben until down',await until(x,()=>TL.me.st===1,null,15000),await x.evaluate(()=>TL.me.hp));
await h.evaluate(()=>{for(const f of TL.foes.values())if(f.t<3)TL.hitFoe(f.id,999,1,1,'host');const m=[...TL.mates.values()][0];Object.assign(TL.me,{x:m.x+1,z:m.z,st:0,hp:100});TL.keys.add('KeyE')});
ok('host revives Ben',await until(x,()=>TL.me.st===0&&TL.me.hp>30,null,12000));await h.evaluate(()=>TL.keys.clear());
// drone by Ben
await x.evaluate(()=>{TL.me.spent=-999;TL.me.mag[4]=2;TL.launch()});ok('host sees the drone',await until(h,()=>[...TL.mates.values()][0].dr));
await h.evaluate(()=>{const f=TL.addFoe(1,0,-40);f.init=1;f.st=1;f.hold=1e9;f.th=1e9;window.F=f.id});await W(400);await x.evaluate(()=>{const d=TL.me.dr,f=[...TL.foes.values()].find(f=>f.t===1);Object.assign(d,{x:f.x,y:f.y+2,z:f.z});TL.crash()});
ok('drone blast counts',await until(h,()=>{const f=TL.foes.get(window.F);return !f||f.st===3}));
// supplies through the host
await x.evaluate(()=>{TL.me.shop=true;TL.buy(8)});ok('Ben adds a defender',await until(h,()=>[...TL.pals.values()].filter(p=>p.st!==3).length>=4));
// more players, full room
const y=await mk('Cleo'),z=await mk('Dan');await join(y,code);await join(z,code);ok('four players',await until(h,()=>TL.mates.size===3)&&await until(z,()=>TL.mates.size===3));
const q=await mk('Eva');await q.fill('#code',code);await q.click('#join');ok('fifth is refused',await until(q,()=>/full/.test(document.getElementById('msg').textContent)));await q.close();
await y.evaluate(()=>TL.ask('ready'));ok('attack starts for everyone',await until(z,()=>TL.g.ph==='fight'&&TL.g.left>5,null,20000),await z.evaluate(()=>JSON.stringify(TL.g)));
await W(9000);ok('enemies in step',await z.evaluate(()=>TL.foes.size)>0,JSON.stringify([await h.evaluate(()=>TL.foes.size),await z.evaluate(()=>TL.foes.size),await x.evaluate(()=>TL.foes.size)]));
await h.evaluate(()=>{TL.g.hold=0});ok('defeat shown',await until(x,()=>TL.g.ph==='lost'));await x.evaluate(()=>TL.ask('go'));ok('restart for all',await until(y,()=>TL.g.ph==='prep'&&TL.g.w===1&&TL.g.run===2&&TL.me.spent===0),await y.evaluate(()=>JSON.stringify([TL.g.run,TL.me.spent])));
await z.click('#leave',{force:true}).catch(()=>z.evaluate(()=>document.getElementById('leave').click()));ok('leaving works',await until(h,()=>TL.mates.size===2));
await h.close();ok('host gone is noticed',await until(x,()=>TL.view()[0]==='menu',null,20000));
console.log(bad?bad+' problems':'all good');await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})

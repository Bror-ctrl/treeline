const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:560}});p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,500)));p.on('pageerror',e=>console.log('PE',e.stack.slice(0,500)));const W=ms=>new Promise(r=>setTimeout(r,ms));
await p.goto('file:///home/user/treeline/index.html');await p.waitForFunction(()=>window.TL,null,{timeout:60000});await p.evaluate(()=>TL.tune(1));await p.click('#solo');await W(300);await p.mouse.move(500,280);
const S=async n=>p.screenshot({path:'/tmp/t/'+n+'.png'});
await p.keyboard.press('KeyB');await W(500);await S('shop');await p.keyboard.press('Digit2');await p.keyboard.press('KeyB');console.log('after buying',await p.evaluate(()=>[TL.me.band,TL.me.spent,TL.me.shop]));
await p.evaluate(()=>{Object.assign(TL.me,{x:-32,z:18.2,y:-1.2,yaw:Math.PI,hp:100});TL.g.w=5;TL.ask('ready')});await W(200);
await p.evaluate(()=>{for(let i=0;i<30*26;i++){TL.me.hp=100;TL.sim(1/30)}});await p.evaluate(()=>{const m=TL.me;const f=[...TL.foes.values()].filter(f=>f.st!==3&&f.t<3).sort((a,b)=>b.z-a.z)[0];if(f)m.yaw=Math.atan2(f.x-m.x,f.z-m.z);m.pitch=0;m.cr=0});await W(1500);await S('fight1');
await p.mouse.down({button:'right'});await p.mouse.down();await W(900);await S('fight2');await p.mouse.up();console.log('mag',await p.evaluate(()=>[TL.me.mag[0],TL.me.hp,TL.foes.size]));
await p.evaluate(()=>{const m=TL.me;m.have[2]=1;m.mag[2]=10;TL.swap(2);m.aim=true;m.hp=100;const f=[...TL.foes.values()].filter(f=>f.st!==3&&f.t<3)[0];if(f){m.yaw=Math.atan2(f.x-m.x,f.z-m.z);m.pitch=Math.atan2(f.y+1-m.y-1.6,Math.hypot(f.x-m.x,f.z-m.z))}});await W(1200);await S('scope');await p.mouse.up({button:'right'});
await p.evaluate(()=>{const m=TL.me;m.hp=100;m.aim=false;TL.swap(3);m.yaw=Math.PI;m.cr=0;for(let i=0;i<5;i++){const a=TL.addFoe(0,-29+i*1.6,8+i%2*2);a.init=1;a.st=1;a.hold=99}TL.boom(-25,0,9,6,150,'host',1)});await W(700);await S('blast');
await p.evaluate(()=>{const m=TL.me;m.hp=100;m.mag[4]=3;TL.launch();Object.assign(m.dr,{x:4,y:12,z:-20,yaw:Math.PI+.1,pitch:-.25});const t=TL.addFoe(4,0,-44);t.halt=-99;t.th=1e9});await W(500);await S('fpv2');
console.log('frame ms',await p.evaluate(()=>{const t=performance.now();for(let i=0;i<100;i++)TL.sim(.016);return ((performance.now()-t)/100).toFixed(2)}));
await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})

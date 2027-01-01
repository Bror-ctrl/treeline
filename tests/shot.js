const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:+process.env.DPR||1});p.on('console',m=>(m.type()==='error'||/THREE/.test(m.text()))&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('PE',e.stack.slice(0,500)));
const W=ms=>new Promise(r=>setTimeout(r,ms));const t0=Date.now();
await p.goto('file:///home/user/treeline/index.html');await p.waitForFunction(()=>window.TL,null,{timeout:60000});console.log('load ms',Date.now()-t0);await p.evaluate(()=>TL.tune(1));
const want=process.argv.slice(2);if(want[0]==='menu'){await W(2500);await p.screenshot({path:'/tmp/t/menu.png'});want.shift()}
if(want.length){await p.click('#solo');await W(600);
const S={
 start:()=>{},
 trench:()=>{Object.assign(TL.me,{x:-32,z:18.2,y:-1.2,yaw:Math.PI-.3,face:Math.PI-.3,pitch:-.02})},
 field:()=>{Object.assign(TL.me,{x:-14,z:-2,yaw:Math.PI+.3,face:Math.PI+.3,pitch:-.03})},
 village:()=>{Object.assign(TL.me,{x:14,z:52,yaw:-.95,face:-.95,pitch:.05})},
 sun:()=>{Object.assign(TL.me,{x:22,z:-28,yaw:2.6,face:2.6,pitch:-.05})},
 enemies:()=>{TL.g.tm=999;Object.assign(TL.me,{x:0,z:6,yaw:Math.PI,face:Math.PI,pitch:-.03,safe:true});for(let i=0;i<6;i++){const f=TL.addFoe(i%3,-3+i*1.3,-1);f.init=1;f.st=1;f.hold=1e9;f.th=1e9;f.bt=1e9;f.yaw=i*.25-.6}},
 armor:()=>{TL.foes.clear();const m=TL.me;Object.assign(m,{x:0,z:6,yaw:Math.PI,face:Math.PI,pitch:-.03});let f=TL.addFoe(4,4,-9);f.halt=0;f.th=1e9;f.ty=.5;f=TL.addFoe(3,-5,-9);f.stop=-20;f.out=1;f.th=1e9;f.ty=-.4;TL.swap(3);m.aim=false;m.x=-1},
 boom:()=>{TL.boom(3,.2,-6,6,150,'x',1)},
 fpv:()=>{const m=TL.me;m.mag[4]=3;TL.launch();Object.assign(m.dr,{x:0,y:9,z:-30,pitch:-.3,yaw:0});TL.keys.add('KeyS')},
 front:()=>{TL.foes.clear();const m=TL.me;Object.assign(m,{x:0,z:30,yaw:0,face:.4,pitch:0});m.have[1]=1;m.mag[1]=100;TL.swap(1);const r=TL.three.render;TL.three.render=function(s,c){c.position.set(m.x+1.3,m.y+1.5,m.z+2.1);c.lookAt(m.x,m.y+1.1,m.z);c.updateMatrixWorld();r.call(TL.three,s,c)}}};
for(const k of want){await p.evaluate(S[k]);await W(k==='boom'?450:k==='fpv'?900:2600);await p.screenshot({path:'/tmp/t/'+k+'.png'});console.log(k,await p.evaluate(()=>JSON.stringify([TL.info.render.calls,TL.info.render.triangles,TL.me.y.toFixed(2)])))}}
await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})

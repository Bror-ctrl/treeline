// plays whole battles without drawing: a stand-in player with a given aim, to see how hard each attack is
const {chromium}=require('playwright');
(async()=>{const[skill,extra]=[+process.argv[2],process.argv[3]];const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:320,height:180}});p.on('pageerror',e=>console.log('PE',e.stack.slice(0,500)));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));
await p.goto('file:///home/user/treeline/index.html');await p.waitForFunction(()=>window.TL,null,{timeout:60000});await p.click('#solo');
const out=await p.evaluate(([skill])=>{const T=TL,m=T.me,out=[];T.play=false;const t00=performance.now();m.safe=false;let w=1,t0=0,deaths=0,was=0,dmg=0,hp=100,cd=0,rk=0;T.ask('ready');T.play=true;
 for(let i=0;i<30*60*45&&performance.now()-t00<50000;i++){const dt=1/30;const g=T.g;
  if(g.ph==='prep'){if(g.w!==w||i===0){if(i)out.push([w,Math.round(g.t-t0)+'s','hold '+Math.round(g.hold),'deaths '+deaths,'dmg '+Math.round(dmg),'pts '+(150+(g.e.host||0)-m.spent),'pals '+T.pals.size]);deaths=0;dmg=0;w=g.w}T.buy(7);T.buy(1);T.buy(3);if(g.hold<80)T.buy(9);T.buy(8);m.mag[0]=30;m.ammo[0]=200;if(g.tm>4)T.ask('ready');t0=g.t}
  if(g.ph==='lost'||g.ph==='won'){out.push([w,g.ph,'hold '+Math.round(g.hold),'deaths '+deaths,'dmg '+Math.round(dmg),'kills '+g.k.host,'left: '+[...T.foes.values()].filter(f=>f.st!==3).map(f=>f.t+'@'+Math.round(f.z)).join(' ')]);break}
  if(m.st===1&&was===0)deaths++;was=m.st;if(m.hp<hp)dmg+=hp-m.hp;hp=m.hp;
  if(!m.st){if(m.z>40)Object.assign(m,{x:m.x<0?-26:26,z:20,y:-1.2});if(i<3)Object.assign(m,{x:-26,z:20,y:-1.2});
   const hurt=m.hp<45;m.cr=hurt?1:0;if(hurt&&m.band&&!m.heal)m.heal=2;
   cd-=dt;if(cd<0&&!hurt&&!m.heal){cd=.5;let b=null,bd=110;for(const f of T.foes.values())if(f.st!==3){const d=Math.hypot(f.x-m.x,f.z-m.z);if(d<bd&&T.sees(m.x,m.y+1.5,m.z,f,f.y+(f.t>2?1.5:f.cr?1:1.3))){bd=d;b=f}}
     if(b){if(b.t===3||b.t===4){if(bd<75&&g.t>rk&&(m.ammo[3]>0)){rk=g.t+5;m.ammo[3]--;T.boom(b.x,b.y+1,b.z,4.6,500,'host',1)}}else if(Math.random()<skill*Math.max(.15,1.1-bd/100)*(b.cr?.6:1))T.hitFoe(b.id,40,1,1,'host',false)}}}
  T.sim(dt)}
 out.push('time ms '+Math.round(performance.now()-t00)+' sim '+Math.round(T.g.t)+'s left '+T.g.left);if(T.g.ph==='fight')out.push(JSON.stringify([...T.foes.values()].filter(f=>f.st!==3).map(f=>[f.t,f.st,+f.x.toFixed(1),+f.z.toFixed(1),+f.v.toFixed(1),f.hold|0])));return out},[skill]);
for(const o of out)console.log(typeof o==='string'?o:o.join('  '));await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})

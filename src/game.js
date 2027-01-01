setTimeout(()=>{
const $=i=>document.getElementById(i),txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},rand=(a,b)=>a+Math.random()*(b-a),F=v=>Number.isFinite(v)?v:0,r1=v=>Math.round(v*100)/100;
const save=(k,v)=>{try{if(v===undefined)return localStorage.getItem('tl-'+k);localStorage.setItem('tl-'+k,v)}catch{return null}};
// ---------- renderer ----------
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.14,1100);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new THREE.Fog(0xffffff,40,190);
MAT=grainy();CMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});CMAT.shadowSide=THREE.DoubleSide;SMAT=CMAT.clone();SMAT.color.setScalar(.68);
const hemi=new THREE.HemisphereLight(0xffffff,0x7c7a58,.6),sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:190});sun.shadow.bias=-.0024;sun.shadow.normalBias=.09;
scene.add(hemi,sun,sun.target);
const torchOff=0;//new THREE.SpotLight(0xfff0cc,0,38,.5,.5,1.2);cam.add(torch,torch.target);torch.position.set(.25,-.1,0);torch.target.position.set(0,0,-10);
const skyU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Vector3()},l:{value:new THREE.Color()},k:{value:1},t:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:skyU,
  vertexShader:'varying vec3 v;void main(){v=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b,s,l;uniform float k,t;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float f4(vec2 p){float r=0.,m=.5;for(int i=0;i<5;i++){r+=n(p)*m;p=p*2.03+7.1;m*=.5;}return r;}
  void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(b,a,smoothstep(0.,.5,y));float q=max(dot(d,s),0.);c+=l*(pow(q,10.)*.22+pow(q,90.)*.35)*k;
    if(d.y>.01){vec2 p=d.xz/(y+.16)*1.15+t*.004;float m=f4(p),e=f4(p+s.xz*.16);float cv=smoothstep(.47,.66,m)*smoothstep(.02,.16,y);float lit=clamp(.62+(m-e)*3.2,0.,1.);vec3 cc=mix(b*.72+.03,mix(vec3(1.),l,.35)*(.25+.75*k)+b*.1*(1.-k),lit);c=mix(c,cc,cv*(.35+.55*k));}
    c=mix(c,vec3(1.,.97,.88),smoothstep(.9991,.9995,q)*k);
    if(k<.5&&d.y>.05){vec2 g=floor(d.xz/(y+.3)*170.);c+=step(.9965,h(g))*(.5-k)*1.1*smoothstep(.05,.3,y);}gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=10;
// low hills far behind the map, hazed with the sky colour
const peaks=(()=>{const p=[],N=[],C=[],put=(...t)=>{const[a,b,c]=t,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)*(n[1]<0?-1:1);n=n.map(v=>v/l);const my=(a[1]+b[1]+c[1])/3,q=hash(Math.round(a[0]/40),Math.round(b[2]/40)),k=q<.35?[.42,.36,.17]:q<.6?[.2,.25,.12]:[.3,.32,.15];for(const v of t){p.push(...v);N.push(...n);C.push(...k)}};
  for(const[R0,step,hi,seed]of[[300,40,30,3],[470,70,58,11]]){const A=112,rows=5,P=(i,j)=>{const a=((i%A)+(j%2)*.5)/A*6.2832,r=R0+j*step+hash(i%A+seed,j)*step*.5,rg=.25+.75*smooth((vn(Math.cos(a)*3.2+seed,Math.sin(a)*3.2+seed)-.2)*1.7),pk=[-.06,.34,.72,1,.6,.1][j];return[Math.cos(a)*r,-6+hi*rg*pk*(.72+hash(i%A,j+seed)*.5),Math.sin(a)*r]};
    for(let j=0;j<rows;j++)for(let i=0;i<A;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j%2){put(a,b,c);put(a,c,d)}else{put(a,b,d);put(b,c,d)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,fog:false,toneMapped:false,uniforms:skyU,vertexShader:'varying vec3 n,c,w;void main(){n=normal;c=color;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n,c,w;uniform vec3 a,b,s,l;uniform float k;void main(){float d=max(dot(normalize(n),s),0.);vec3 o=c*(a*.55+b*.25+l*d*.95*k);float r=length(w.xz),z=clamp(.38+(r-330.)/900.,0.,.72)+(1.-smoothstep(0.,95.,w.y))*.5;gl_FragColor=vec4(mix(o,b,clamp(z,0.,1.)),1.);}'}));m.frustumCulled=false;return m})();
scene.add(peaks);
sky.frustumCulled=false;scene.add(sky);
buildWorld(scene,MAT);
let low=save('low')==='1';
function size(){ren.setPixelRatio((low?Math.min(1,devicePixelRatio):Math.min(1.5,devicePixelRatio||1))*(auto<.7?.8:1));ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
let auto=1;                                // drops a little detail by itself on slow PCs
function quality(){sun.castShadow=!low;plants.dens=(low?.35:1)*auto;plants.nearD=low?24:52;size()}addEventListener('resize',size);quality();

// ---------- day and night: 1 game hour is 20 seconds ----------
const C=h=>new THREE.Color(h),K={dt:C('#6a95ba'),db:C('#ccd4d1'),st:C('#5f76a6'),sb:C('#efb27a'),nt:C('#070d18'),nb:C('#16212e')};
let nightK=0;
function light(hour,x,z){   // x, z: what the shadows follow
  const e=hour>5&&hour<21?Math.sin((hour-5)/16*Math.PI):-.2,day=smooth(e/.35),dusk=smooth((e+.05)/.12)*(1-smooth((e-.12)/.4)),az=(hour-13)/16*Math.PI;
  nightK=1-smooth(e/.22);
  const u=skyU;u.a.value.copy(K.nt).lerp(K.st,dusk).lerp(K.dt,day);u.b.value.copy(K.nb).lerp(K.db,day).lerp(K.sb,dusk*.85);
  scene.fog.color.copy(u.b.value).lerp(K.st,.12*day).convertSRGBToLinear().multiplyScalar(lerp(.8,.62,day));scene.fog.near=lerp(38,6,nightK);scene.fog.far=lerp(330,95,nightK);
  const el=Math.max(.2,e*.8),dir=nightK>.9?new THREE.Vector3(.5,.7,.35):new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),.5*Math.cos(el));dir.normalize();
  u.s.value.copy(dir);u.k.value=1-nightK;u.l.value.set('#ffe9c4').lerp(C('#ff9d58'),dusk);
  sun.color.set('#ffe6bd').lerp(C('#ff9450'),dusk).lerp(C('#7f9fd0'),nightK).convertSRGBToLinear();sun.intensity=lerp(lerp(1.4,2.5,day),.34,nightK);
  hemi.color.set('#a9c6e6').lerp(C('#54709a'),nightK).convertSRGBToLinear();hemi.groundColor.set('#6e6a48').lerp(C('#1a2024'),nightK).convertSRGBToLinear();hemi.intensity=lerp(1.1,.62,nightK);
  x=Math.round(x);z=Math.round(z);const y=height(x,z);sun.target.position.set(x,y,z);sun.position.set(x+dir.x*95,y+dir.y*95,z+dir.z*95);
}

// ---------- sound ----------
let ac=null,master,vol=+(save('vol')??.6),noiseBuf;
function wake(){try{if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=vol;master.connect(ac.destination);noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
function burst(freq,dur,v,type='lowpass',rate=1){if(!ac||ac.state!=='running'||v<.004)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;s.buffer=noiseBuf;s.playbackRate.value=rate;f.type=type;f.frequency.setValueAtTime(freq*3,t);f.frequency.exponentialRampToValueAtTime(freq*.4,t+dur);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(q).connect(master);s.start(t,Math.random()*.5,dur+.05)}
function tone(a,b,dur,v,type='sawtooth',lp=600){if(!ac||ac.state!=='running'||v<.004)return;const o=ac.createOscillator(),f=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.linearRampToValueAtTime(b,t+dur);f.type='lowpass';f.frequency.value=lp;q.gain.setValueAtTime(.001,t);q.gain.linearRampToValueAtTime(v,t+dur*.25);q.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(f).connect(q).connect(master);o.start(t);o.stop(t+dur+.05)}
const far=(x,z)=>1/(1+Math.hypot(x-me.x,z-me.z)*.09);
const gunSound=(w,k)=>{const s=WEP[w].snd;if(s){burst(s[0],s[1]*1.6,s[2]*k);tone(140,45,.12,s[2]*k*.5,'triangle')}else burst(900,.12,.12*k,'bandpass')};


// ---------- extra sounds ----------
function whistle(dur,v){if(!ac||ac.state!=='running'||v<.004)return;const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.type='sine';o.frequency.setValueAtTime(1500,t);o.frequency.exponentialRampToValueAtTime(420,t+dur);q.gain.setValueAtTime(.001,t);q.gain.linearRampToValueAtTime(v,t+dur*.85);q.gain.linearRampToValueAtTime(.001,t+dur);o.connect(q).connect(master);o.start(t);o.stop(t+dur+.02)}
const bang=k=>{burst(150,1.5,1.1*k);burst(60,2.2,1.2*k);burst(900,.2,.5*k);tone(75,28,.7,.8*k,'sine',300)};
const hums={};      // steady motor sounds: my drone, the nearest enemy drone, the nearest vehicle
function hum(k,f,v,lp){if(!ac||ac.state!=='running')return;let h=hums[k];if(!h){if(v<.003)return;const o=ac.createOscillator(),o2=ac.createOscillator(),l=ac.createBiquadFilter(),q=ac.createGain();o.type=o2.type='sawtooth';l.type='lowpass';q.gain.value=0;o.connect(l);o2.connect(l);l.connect(q).connect(master);o.start();o2.start();h=hums[k]={o,o2,l,q}}const t=ac.currentTime;h.o.frequency.setTargetAtTime(f,t,.06);h.o2.frequency.setTargetAtTime(f*1.51,t,.06);h.l.frequency.value=lp;h.q.gain.setTargetAtTime(v,t,.08)}

// ---------- state ----------
let mode='menu',playing=false,nolock=false,hadLock=false,name=save('name')||'Soldier';
const LAST=10;
const newGame=()=>({t:0,w:1,ph:'prep',tm:45,hold:100,left:0,run:0,k:{},e:{}});
let g=newGame();const foes=new Map(),pals=new Map(),mates=new Map();      // enemies, computer-run defenders, other players
const me={x:0,y:0,z:0,vy:0,v:0,face:0,yaw:Math.PI,pitch:-.03,hp:100,arm:0,stam:100,st:0,bleed:0,w:0,cr:0,have:[1,0,0,1,1],mag:[30,0,0,1,1],ammo:[150,0,0,2,0],nade:3,band:2,spent:0,cd:0,re:0,heal:0,sh:0,rv:null,rvT:0,recoil:0,aim:false,hurt:0,calm:0,dr:null,shake:0,shop:false};
const mine={m:null};
const everyone=()=>[{id:net.id,x:me.x,y:me.y,z:me.z,st:me.st,cr:me.cr,v:me.v,safe:me.safe},...mates.values()];
const cash=()=>Math.max(0,150+(g.e[net.id]||0)-me.spent);
function outfit(c){const m=playerModel(c);m.wm=WEP.map((_,i)=>{const w=weaponModel(i);w.visible=false;m.up.add(w);return w});
  m.back=[0,1,2,3].map(i=>{const w=weaponModel(i);w.visible=false;m.up.add(w);w.position.set([-.05,.05,.02,.06][i],[.2,.18,.16,.22][i],[-.37,-.38,-.36,-.4][i]);w.rotation.set(-Math.PI/2,Math.PI/2,[-.42,.36,-.12,.3][i],'ZYX');w.i=i;return w});scene.add(m.g);return m}
function fresh(full){
  if(full)Object.assign(me,{have:[1,0,0,1,1],mag:[30,0,0,1,1],ammo:[150,0,0,2,0],nade:3,band:2,arm:0,spent:0});
  else{me.ammo[0]=Math.max(me.ammo[0],90);me.band=Math.max(me.band,1)}
  Object.assign(me,{hp:100,stam:100,st:0,bleed:0,w:0,cr:0,cd:0,re:0,heal:0,vy:0,rv:null,dr:null,hurt:0});
  me.x=(net.slot-1.5)*2.4+rand(-.4,.4);me.z=full?33:52+rand(-1,1);me.y=height(me.x,me.z);me.yaw=me.face=Math.PI;me.pitch=-.03}

// ---------- finding the way: one distance map to the village square for everyone ----------
const FN=HALF*2,FD=new Uint16Array(FN*FN).fill(65535);
{const q=new Int32Array(FN*FN);let h=0,t=0;for(const[a,b]of[[3.5,0],[-3.5,0],[0,3.5],[0,-3.5]]){const i=Math.floor(FLAG[1]+b+HALF)*FN+Math.floor(FLAG[0]+a+HALF);if(!block[i]){FD[i]=0;q[t++]=i}}
 while(h<t){const i=q[h++],v=FD[i]+1,x=i%FN,z=i/FN|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Z=z+b;if(X<6||Z<6||X>=FN-6||Z>=FN-6)continue;const j=Z*FN+X;if(FD[j]!==65535||block[j])continue;FD[j]=v;q[t++]=j}}}
function flowDir(f){let cx=Math.floor(f.x)+HALF,cz=Math.floor(f.z)+HALF;const at=(x,z)=>x<0||z<0||x>=FN||z>=FN?65535:FD[z*FN+x];let best=at(cx,cz);
  for(let k=0;k<3;k++){let bx=cx,bz=cz;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b||a&&b&&(at(cx+a,cz)===65535||at(cx,cz+b)===65535))continue;const v=at(cx+a,cz+b);if(v<best){best=v;bx=cx+a;bz=cz+b}}if(bx===cx&&bz===cz)break;cx=bx;cz=bz}
  const ax=cx-HALF+.5-f.x,az=cz-HALF+.5-f.z,m=Math.hypot(ax,az);if(m<.05||best===65535){const X=FLAG[0]-f.x,Z=FLAG[1]-f.z,l=Math.hypot(X,Z)||1;return[X/l,Z/l]}return[ax/m,az/m]}

// ---------- the enemy (run by the host) ----------
// 0 rifleman, 1 assault, 2 machine gunner, 3 fighting vehicle, 4 tank, 5 drone
const TYPES=[{hp:80,v:4.1,d:8,pay:20,s:1,n:[3,4],gap:[1.7,3.2]},{hp:65,v:5.5,d:7,pay:25,s:.98,n:[4,6],gap:[1.2,2.4]},{hp:170,v:3.1,d:8,pay:40,s:1.07,n:[8,13],gap:[2.2,3.8]},{hp:480,v:5,pay:150,veh:'ifv'},{hp:950,v:3.2,pay:300,veh:'tank'},{hp:24,v:8,pay:40}];
const eyeY=(p,cr)=>height(p.x,p.z)+(cr?1.0:1.56);
const sees=(x,y,z,p,py)=>{const dx=p.x-x,dy=py-y,dz=p.z-z,d=Math.hypot(dx,dy,dz)||.01;return ray(x,y,z,dx/d,dy/d,dz/d,d)>=d-.35};
let fid=1,queue=[],spawnT=0,arty=[];
function addFoe(t,x,z){const T=TYPES[t];const f={id:fid++,t,x,z,y:height(x,z)+(t===5?14:0),yaw:0,ty:0,hp:T.hp,st:0,cr:0,k:0,v:0,ax:0,ay:0,az:0,tg:null,th:rand(0,.6),bt:rand(1,3),bn:0,hold:0,stuck:0,use:0};foes.set(f.id,f);return f}
function planWave(){
  const n=1+mates.size,s=1+.55*(n-1),w=g.w,inf=Math.round((7+w*2.2)*s),L=[];
  for(let i=0;i<inf;i++){const q=Math.random();L.push(w>=3&&q<.06+w*.012?2:w>=2&&q<.3+w*.015?1:0)}
  const put=(t,c)=>{for(let i=0;i<c;i++)L.splice(Math.floor(rand(L.length*.2,L.length*.85)),0,t)};
  put(3,Math.round((w===3||w===4||w===5?1:w>=6?1+Math.floor((w-4)/3):0)*(n>2?1.5:1)));put(4,w<5?0:w<8?1:Math.min(4,w-7+(n>2?1:0)));put(5,w<4?0:Math.min(5,Math.ceil((w-3)/2)+(n>2?1:0)));
  queue=L;spawnT=0;g.left=L.length;
  if(w>=2){const c=Math.min(14,3+w);for(let i=0;i<c;i++)arty.push({t:1.5+i*rand(.5,1.3),x:rand(-62,62),z:rand(9,27)})}
  for(const s of['Enemy attack from the north!',w===3?'Armored vehicles are coming. Use the anti-tank launcher or your drone.':w===4?'Watch the sky for enemy drones.':w===5?'A tank is coming down the road.':''])if(s)say(s)}
const say=s=>{log(s);net.event({k:'log',s})};
function spawn(dt){
  spawnT-=dt;const alive=[...foes.values()].filter(f=>f.st!==3).length;if(!queue.length||spawnT>0||alive>=26+mates.size*5)return;
  const lane=[-48,-22,24,50][Math.random()*4|0],n=Math.min(queue.length,3+(Math.random()*3|0));spawnT=rand(4,8)*(g.w>6?.8:1);
  for(let i=0;i<n;i++){const t=queue.shift();if(t===4)addFoe(4,0,-146);else if(t===3){const f=addFoe(3,Math.random()<.5?-9.5-rand(0,2):9.5+rand(0,2),-146);f.stop=rand(-40,-30)}else if(t===5)addFoe(5,lane+rand(-20,20),-140);
    else for(let j=0;j<12;j++){const x=lane+rand(-9,9),z=rand(-122,-108);if(inFree(x,z)){addFoe(t,x,z);break}}}}
function nextCover(f){let b=null,bs=1e9;for(const c of COVER){const dz=c.z-f.z,dx=Math.abs(c.x-f.x);if(dz<5||dz>27||dx>17||c.by&&c.by!==f.id&&foes.get(c.by)?.st<3)continue;const s=dz*.5+dx+rand(0,12);if(s<bs){bs=s;b=c}}
  if(f.cv)f.cv.by=0;f.cv=b;if(b){b.by=f.id;f.goal=[b.x+rand(-.4,.4),b.z,.6]}else if(f.z<2)f.goal=[clamp(f.x+rand(-7,7),-76,76),f.z+rand(9,15),1];else f.goal=null;f.st=0;f.mt=0}
function kill(f,by,kx,kz,hd){f.st=3;f.dt=0;f.dx=clamp(kx||0,-16,16);f.dz=clamp(kz||0,-16,16);f.hd=hd?1:0;g.k[by]=(g.k[by]||0)+1;g.e[by]=(g.e[by]||0)+TYPES[f.t].pay;if(f.cv)f.cv.by=0;
  if(TYPES[f.t].veh){boom(f.x,f.y+1.2,f.z,5,30,'x',1);const n=by===net.id?name:mates.get(by)?.n;say((n||'A defender')+' destroyed '+(f.t===4?'a tank':'an armored vehicle'))}else if(f.t===5)boom(f.x,f.y,f.z,2,10,'x',1)}
function hitFoe(i,d,kx,kz,by,hd){const f=foes.get(i);if(!f||f.st===3||TYPES[f.t].veh)return;f.hp-=d;f.al=6;if(f.st===1&&f.t<3&&!f.bn){f.cr=1;f.bt=Math.max(f.bt,rand(.6,1.5))}if(f.hp<=0)kill(f,by,kx,kz,hd)}
// chance that a bullet hits: distance, how much of the target shows, and whether it runs
const chance=(d,p,b)=>b*clamp(1.12-d/88,.09,1)*(inTrench(p.x,p.z)?.45:1)*(p.cr?.6:1)*((p.v||0)>4.5?.55:1);
function simFoes(dt){
  const pl=everyone().filter(p=>p.st===0&&!p.safe),al=[...pals.values()].filter(p=>p.st!==3),tg=[...pl,...al],aimed={};
  for(const f of foes.values())if(f.st!==3&&f.bn&&f.tg)aimed[f.tg]=(aimed[f.tg]||0)+1;
  let near=0;
  for(const f of foes.values()){
    const T=TYPES[f.t];if(f.st===3){f.dt+=dt;f.v=0;if(f.dt>(T.veh?110:2.5))foes.delete(f.id);continue}
    f.th-=dt;f.bt-=dt;const ey=T.veh?f.y+2:f.t===5?f.y:f.y+(f.cr&&!f.bn?1.45:1.5)*T.s;
    if(f.th<0){f.th=rand(.35,.6);let b=null,bd=T.veh?115:f.t===5?200:92;for(const p of tg){const d=Math.hypot(p.x-f.x,p.z-f.z)*(p.id===f.tg?.8:1)*(p.post?1.1:1);if(d<bd&&(f.t===5||sees(f.x,ey,f.z,p,p.y+(p.cr?1.0:1.6)))){bd=d;b=p}}f.tg=b?b.id:null;f.td=bd}
    const p=f.tg!==null?tg.find(q=>q.id===f.tg):null,ox=f.x,oz=f.z;
    if(f.t===5){                                 // drops grenades from above until it is shot down
      const q=p||tg[0],gx=q?q.x:0,gz=q?q.z:30,dx=gx-f.x+Math.sin(g.t*.9+f.id)*2.2,dz=gz-f.z+Math.cos(g.t*.7+f.id)*2.2,d=Math.hypot(dx,dz)||1,v=Math.min(T.v,d*1.2);f.x+=dx/d*v*dt;f.z+=dz/d*v*dt;f.y=lerp(f.y,height(f.x,f.z)+12.5+Math.sin(g.t*1.3+f.id),dt);f.yaw=turn(f.yaw,Math.atan2(dx,dz),dt*3);f.v=v;
      if(q&&d<3.2&&f.bt<0){f.bt=rand(5,7.5);const e={x:f.x+rand(-1.2,1.2),z:f.z+rand(-1.2,1.2)};const m={k:'drop',x:r1(e.x),y:r1(f.y),z:r1(e.z)};fxDrop(m);net.event(m);later(1.45,()=>boom(e.x,height(e.x,e.z)+.1,e.z,4.2,55,'x',2))}continue}
    if(T.veh){const stop=f.halt>(f.t===3?50:55)?FLAG[1]-15-(f.t===3?f.id%2*7:0):f.t===3?f.stop:-34;let v=0;
      if(f.z<stop){v=T.v;f.z+=v*dt;if(f.t===3&&f.out){const q=Math.sign(f.x)*2.6-f.x;f.x+=clamp(q,-1.4*dt,1.4*dt);f.yaw=turn(f.yaw,Math.abs(q)>.1?Math.sign(q)*.27:0,dt)}}else if(f.t===4||f.out)f.halt=(f.halt||0)+dt;else{f.out=1;const n=4+(g.w>6?1:0);for(let i=0;i<n;i++){addFoe(i===0&&g.w>4?2:i%2,f.x+(i-1.5)*1.1,f.z-4.5-i%2)}g.left+=n}
      f.y=height(f.x,f.z);f.v=v;if(Math.abs(f.z-FLAG[1])<23)near+=f.t===4?2:1.5;
      if(p){const a=Math.atan2(p.x-f.x,p.z-f.z);f.ty=turn(f.ty,a,dt*.9);const off=Math.abs(Math.atan2(Math.sin(a-f.ty),Math.cos(a-f.ty)));
        if(f.bt<0&&off<.05){const d=Math.hypot(p.x-f.x,p.z-f.z);if(f.t===4){f.bt=rand(7.5,10.5);const x=p.x+rand(-3.4,3.4),z=p.z+rand(-3.4,3.4),y=height(x,z);f.k++;f.ax=x;f.ay=y+.5;f.az=z;later(d/130,()=>boom(x,y+.2,z,5.2,70,'x',2))}
          else{if(!f.bn)f.bn=6;f.bn--;f.bt=f.bn?.22:rand(2.6,4.2);shoot(f,p,d,.42,15,1)}}}continue}
    // soldiers: run from cover to cover, fire from behind it, storm the trench and then the village
    let mx=0,mz=0,v=0;f.hold-=dt;f.use-=dt;
    if(!f.init){f.init=1;nextCover(f)}
    if(f.st===0){v=T.v*(f.bn?.4:1);f.mt=(f.mt||0)+dt;if(f.mt>10){f.mt=0;f.use=3.5;if(f.goal){const a=rand(0,6.28);f.x+=Math.cos(a)*.3;f.z+=Math.sin(a)*.3;f.goal=[clamp(f.x+rand(-9,9),-76,76),f.z+rand(10,16),1.2]}}let last=false;
      if(f.goal){const dx=f.goal[0]-f.x,dz=f.goal[1]-f.z,d=Math.hypot(dx,dz);if(d<f.goal[2]){f.st=1;f.hold=rand(2.5,6.5)*(f.t===1?.6:1);f.cr=1;v=0}else if(f.use>0)[mx,mz]=flowDir(f);else{mx=dx/d;mz=dz/d}}
      else{const d=Math.hypot(FLAG[0]-f.x,FLAG[1]-f.z);if(d<6+f.id%4*1.4){f.st=1;f.hold=1e9;f.cr=f.id%2;v=0}else[mx,mz]=flowDir(f)}
      if(p&&f.td<15&&f.t!==1||p&&f.td<7){f.st=1;f.hold=rand(1.5,3);v=0}
      f.cr=0}
    else{if(f.bn)f.cr=0;else f.cr=f.bt<.45&&p?0:1;if(f.hold<0&&!f.bn)nextCover(f)}
    const dF=Math.hypot(FLAG[0]-f.x,FLAG[1]-f.z);if(dF<13)near++;
    if(p){if(!v||f.bn)f.yaw=turn(f.yaw,Math.atan2(p.x-f.x,p.z-f.z),dt*7);
      if(f.bt<0&&(f.st===1||f.td<34)&&!f.cr){if(!f.bn)f.bn=T.n[0]+(Math.random()*(T.n[1]-T.n[0]+1)|0);f.bn--;f.bt=f.bn?.115:rand(...T.gap);shoot(f,p,f.td,.42*Math.min(1,3.2/(aimed[p.id]||1))*(1+Math.min(.5,g.w*.035)),T.d,0)}}
    else if(f.bn){f.bn=0;f.bt=rand(.5,1.5)}
    if(v&&!f.bn)f.yaw=turn(f.yaw,Math.atan2(mx,mz),dt*8);
    for(const o of foes.values())if(o!==f&&o.st!==3&&o.t<3){const dx=f.x-o.x,dz=f.z-o.z,d=dx*dx+dz*dz;if(d<.9&&d>0){const l=Math.sqrt(d);f.x+=dx/l*dt*1.2;f.z+=dz/l*dt*1.2}}
    f.x+=mx*v*dt;f.z+=mz*v*dt;push(f,.32,f.y);f.y=height(f.x,f.z);f.v=v?Math.hypot(f.x-ox,f.z-oz)/dt:0;
    if(v&&f.v<v*.35){f.stuck+=dt;if(f.stuck>.5){f.stuck=0;f.use=1.6;if(!f.goal)f.x+=rand(-.4,.4)}}else f.stuck=0;
  }
  if(g.ph==='fight'){const def=pl.filter(p=>Math.hypot(p.x-FLAG[0],p.z-FLAG[1])<14).length;g.taking=near;if(near)g.hold=Math.max(0,g.hold-Math.min(6,near)*(def?.3:.55)*dt)}
}
function shoot(f,p,d,b,dmg,big){const hit=Math.random()<chance(d,p,b),y=p.y+(p.cr?.8:1.25),m=hit?.12:rand(.5,1.6),a=rand(0,6.28);f.k++;f.ax=p.x+Math.cos(a)*m;f.ay=y+(hit?0:rand(-.3,1.1));f.az=p.z+Math.sin(a)*m;
  if(hit){const q=dmg*rand(.8,1.2);if(p.post){p.hp-=q;if(p.hp<=0&&p.st!==3)palDown(p,f)}else if(p.id===net.id)hurt(q,f.x,f.z);else net.event({k:'dmg',d:r1(q),x:r1(f.x),z:r1(f.z)},p.id)}}
const timers=[];const later=(t,f)=>timers.push({t,f});

// ---------- computer-run defenders ----------
let pid=1;
function addPal(){const used=new Set([...pals.values()].filter(p=>p.st!==3).map(p=>p.post)),i=[1,4,2,3,0,5].find(i=>!used.has(i+1));if(i===undefined)return false;const[x,z]=POSTS[i];pals.set('p'+pid,{id:'p'+pid,n:pid,post:i+1,x,z,y:height(x,z),face:Math.PI,hp:130,w:pid%3===0?1:0,cr:0,k:0,ax:0,ay:0,az:0,st:0,v:0,bt:rand(0,2),bn:0,th:0,tg:null});pid++;return true}
function palDown(p,f){p.st=3;p.dt=0;const d=Math.hypot(p.x-f.x,p.z-f.z)||1;p.dx=(p.x-f.x)/d*5;p.dz=(p.z-f.z)/d*5;say('A defender is wounded and out of the fight')}
function simPals(dt){for(const p of pals.values()){if(p.st===3){p.dt+=dt;if(p.dt>2.5)pals.delete(p.id);continue}
    p.th-=dt;p.bt-=dt;if(p.th<0){p.th=rand(.4,.7);let b=null,bd=88;for(const f of foes.values()){if(f.st===3||TYPES[f.t].veh)continue;const d=Math.hypot(f.x-p.x,f.y-p.y,f.z-p.z);if(d<bd&&sees(p.x,p.y+1.55,p.z,f,f.y+(f.t===5?0:f.cr?1:1.4))){bd=d;b=f}}p.tg=b?b.id:null}
    const f=p.tg!==null&&foes.get(p.tg);if(!f||f.st===3){p.bn=0;p.cr=g.ph==='fight'?1:0;p.face=turn(p.face,Math.PI,dt*2);continue}
    p.cr=p.bn||p.bt<.5?0:1;p.face=turn(p.face,Math.atan2(f.x-p.x,f.z-p.z),dt*6);
    if(p.bt<0){if(!p.bn)p.bn=p.w?9:4;p.bn--;p.bt=p.bn?.12:rand(1.8,3.6);const d=Math.hypot(f.x-p.x,f.z-p.z),hit=Math.random()<.2*clamp(1.15-d/95,.12,1)*(f.cr?.5:1)*(f.t===5?.5:1);p.k++;p.ax=f.x+(hit?0:rand(-1,1));p.ay=f.y+(f.t===5?0:1.1)+(hit?0:rand(-.5,.8));p.az=f.z+(hit?0:rand(-1,1));if(hit)hitFoe(f.id,26,(f.x-p.x)/d*3,(f.z-p.z)/d*3,'pal',false)}}}

// ---------- the battle: prepare, fight, win or lose ----------
function simGame(dt){
  g.t+=dt;for(let i=timers.length-1;i>=0;i--)if((timers[i].t-=dt)<=0)timers.splice(i,1)[0].f();
  for(const a of arty)if((a.t-=dt)<0){a.on=1;const m={k:'arty',x:r1(a.x),z:r1(a.z)};fxArty(m);net.event(m);later(1.7,()=>boom(a.x,height(a.x,a.z)+.2,a.z,6,80,'x',2))}arty=arty.filter(a=>!a.on);
  if(g.ph==='prep'){if(everyone().every(p=>p.safe))return;g.tm-=dt;if(g.tm<=0){g.ph='fight';planWave()}}
  else if(g.ph==='fight'){spawn(dt);g.left=queue.length+[...foes.values()].filter(f=>f.st!==3).length;
    if(g.hold<=0){g.ph='lost';g.tm=0;queue=[];say('The village has fallen')}
    else if(!g.left&&!arty.length){for(const p of everyone())g.e[p.id]=(g.e[p.id]||0)+120+g.w*15;g.hold=Math.min(100,g.hold+10);while([...pals.values()].filter(p=>p.st!==3).length<3&&addPal());
      if(g.w===LAST){g.ph='won';say('You held the village!')}else{g.w++;g.ph='prep';g.tm=35;say('Attack beaten back. Get ready for the next one.')}}}
  simFoes(dt);simPals(dt)}
function restart(){const run=g.run+1;foes.clear();pals.clear();queue=[];arty=[];timers.length=0;for(const c of COVER)c.by=0;g=newGame();g.run=run;for(let i=0;i<3;i++)addPal();fresh(true)}
function command(c,from){                       // things only the host may change
  if(c==='ready'&&g.ph==='prep'&&g.tm>4){g.tm=4;say((from===net.id?name:mates.get(from)?.n||'A player')+' is ready. The attack starts now.')}
  if(c==='pal')addPal();if(c==='fix')g.hold=Math.min(100,g.hold+25);
  if(c==='go'&&g.ph==='won'){g.w++;g.ph='prep';g.tm=35}else if(c==='go'&&g.ph==='lost')restart()}
const ask=c=>net.host?command(c,net.id):net.event({k:'cmd',c});

// ---------- explosions. team 1 is ours, team 2 the enemy's ----------
function boom(x,y,z,r,d,by,team,quiet){fxBoom(x,y,z,r);
  if(!quiet)net.event({k:'boom',x:r1(x),y:r1(y),z:r1(z),r,d,by,team});
  if(net.host&&!quiet||quiet===2)boomHost(x,y,z,r,d,by,team);
  if(!me.st&&!me.safe&&d>15&&(team===2||by===net.id)){const k=Math.hypot(me.x-x,me.y+.8-y,me.z-z);if(k<r*1.15){let q=d*(1-k/(r*1.2))*(team===1?.45:1);if(!sees(x,y+.5,z,me,me.y+(me.cr?.7:1.3)))q*=.18;hurt(q,x,z)}}}
function boomHost(x,y,z,r,d,by,team){
  if(team===1)for(const f of[...foes.values()]){if(f.st===3)continue;const V=TYPES[f.t].veh,k=Math.max(0,Math.hypot(f.x-x,(f.y+(V?1.1:f.t===5?0:.8))-y,f.z-z)-(V?2.2:0));if(k>r)continue;const q=V?(d>=300?d*(k<1.6?1:1-k/r):d*.12):d*(1.15-k/r);
      if(V){f.hp-=q;if(f.hp<=0)kill(f,by,0,0)}else{const l=Math.hypot(f.x-x,f.z-z)||1;hitFoe(f.id,q,(f.x-x)/l*14*(1.2-k/r),(f.z-z)/l*14*(1.2-k/r),by,false)}}
  else for(const p of pals.values()){if(p.st===3)continue;const k=Math.hypot(p.x-x,p.y+.8-y,p.z-z);if(k<r){let q=d*(1-k/(r*1.2));if(!sees(x,y+.5,z,p,p.y+1))q*=.18;p.hp-=q;if(p.hp<=0)palDown(p,{x,z})}}}

// ---------- network glue ----------
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+clamp(d,-k,k)*Math.min(1,Math.abs(d)*3+.05)};
const pack=()=>({n:name,c:net.slot,p:[r1(me.x),r1(me.y),r1(me.z),r1(me.face),r1(me.pitch)],v:r1(me.v),w:me.w,st:me.st,hp:Math.ceil(me.hp),sh:me.sh,cr:me.cr?1:0,rv:me.rv,re:me.re>0?1:0,bl:Math.ceil(me.bleed),sf:me.safe?1:0,a:me.act?1:0,hv:me.hv||0,dr:me.dr?[r1(me.dr.x),r1(me.dr.y),r1(me.dr.z),r1(me.dr.yaw),r1(me.dr.pitch)]:0});
function takeState(id,s){
  if(!s||!Array.isArray(s.p))return;let m=mates.get(id);if(!m){m={id,x:F(s.p[0]),y:F(s.p[1]),z:F(s.p[2]),face:F(s.p[3]),sh:F(s.sh)};mates.set(id,m)}
  m.n=clean(s.n);m.tx=clamp(F(s.p[0]),-160,160);m.ty=clamp(F(s.p[1]),-5,60);m.tz=clamp(F(s.p[2]),-160,160);m.tf=F(s.p[3]);m.pitch=clamp(F(s.p[4]),-1.5,1.5);m.v=F(s.v);m.w=clamp(F(s.w)|0,0,4);m.hp=F(s.hp);m.cr=!!s.cr;m.rv=s.rv||null;m.bl=F(s.bl);m.safe=!!s.sf;m.act=!!s.a;m.hv=F(s.hv);m.re=!!s.re;m.dr=Array.isArray(s.dr)?s.dr.map(F):null;
  const c=clamp(F(s.c)|0,0,3);if(c!==m.c){if(m.m)scene.remove(m.m.g);m.c=c;m.m=outfit(c)}
  const st=F(s.st);if(st===1&&m.st===0)log(m.n+' is down');m.st=st;
  if(s.sh!==m.sh){if(F(s.sh)>m.sh&&!WEP[m.w].rocket&&!WEP[m.w].drone)mateShot(m);m.sh=F(s.sh)}m.raw=s;
}
function mateGone(id){const m=mates.get(id);if(!m)return;scene.remove(m.m.g);if(m.dm)scene.remove(m.dm);mates.delete(id);log(m.n+' left')}
const lim=(v,a,b)=>clamp(F(v),a,b);
net.on={join:(id,slot,n)=>log(n+' joined'),leave:mateGone,
  state:(id,s)=>{if(mode!=='menu'&&s){s.c=net.conns.get(id)?.slot;takeState(id,s)}},
  event:(from,e)=>{if(!e||mode==='menu')return;const host=net.host;
    if(e.k==='hit'&&host)hitFoe(e.i,lim(e.d,0,400),lim(e.x,-9,9),lim(e.z,-9,9),from,e.h);
    if(e.k==='cmd'&&host)command(e.c,from);
    if(e.k==='boom'){const a=[lim(e.x,-170,170),lim(e.y,-5,90),lim(e.z,-170,170),lim(e.r,0,9),lim(e.d,0,700)];if(host){boom(...a,from,1,2);net.relay(from,{...e,by:from,team:1})}else boom(...a,e.by,e.team,1)}
    if(e.k==='rkt'||e.k==='nade'){fly2(e,false);if(host)net.relay(from,e)}
    if(e.k==='drop')fxDrop(e);if(e.k==='arty')fxArty(e);if(e.k==='log')log(String(e.s).slice(0,90));if(e.k==='dmg')hurt(lim(e.d,0,60),F(e.x),F(e.z));
    if(e.k==='rev'){if(e.to===net.id)revived();else if(host)net.event(e,e.to)}},
  world:m=>{if(mode!=='join'||!m.g||!Array.isArray(m.z))return;const run=g.run;g={...m.g,k:m.g.k||{},e:m.g.e||{}};if(run!==g.run&&!first){fresh(true);clearBodies()}first=false;
    const got=new Set();for(const a of m.z){const id=a[0];got.add(id);let f=foes.get(id);const x=F(a[2])/10,z=F(a[3])/10,y=F(a[4])/10;if(!f){f={id,t:clamp(a[1]|0,0,5),x,z,y,yaw:F(a[5])/10,ty:0,k:a[7],v:0};foes.set(id,f)}f.tx=x;f.tz=z;f.tY=y;f.tyaw=F(a[5])/10;f.st=a[6];f.k=a[7];f.v=F(a[8])/10;f.cr=a[9];f.hpk=a[10];
      if(f.st===3){f.dx=F(a[11]);f.dz=F(a[12]);f.hd=a[13]}else{f.ax=F(a[11]);f.ay=F(a[12]);f.az=F(a[13]);f.tty=F(a[14])}}
    for(const id of foes.keys())if(!got.has(id))foes.delete(id);
    const gp=new Set();for(const a of m.a){gp.add(a[0]);let p=pals.get(a[0]);if(!p){p={id:a[0],n:a[1],post:1,w:a[2],x:a[3],z:a[4],y:height(a[3],a[4]),k:a[7],v:0,face:a[5]};pals.set(p.id,p)}p.tf=a[5];p.st=a[6];p.k=a[7];p.cr=a[8];p.ax=a[9];p.ay=a[10];p.az=a[11];p.dx=a[12];p.dz=a[13]}for(const id of pals.keys())if(!gp.has(id))pals.delete(id);
    for(const id in m.p)if(id!==net.id)takeState(id,m.p[id]);for(const id of[...mates.keys()])if(!m.p[id])mateGone(id)},
  lost:()=>{if(mode==='join'){quit();$('msg').textContent='The connection to the host was lost.'}}};
let sendT=0,first=true;
function netTick(now){
  if(mode==='menu'||mode==='solo'||now-sendT<62)return;sendT=now;net.check();
  if(net.host){if(!net.conns.size)return;const p={[net.id]:pack()};for(const[id,m]of mates)if(m.raw)p[id]=m.raw;const R=v=>Math.round(v*10);
    net.world({t:'w',g:{t:r1(g.t),w:g.w,ph:g.ph,tm:r1(g.tm),hold:r1(g.hold),left:g.left,run:g.run,k:g.k,e:g.e,taking:g.taking||0},p,
      z:[...foes.values()].map(f=>[f.id,f.t,R(f.x),R(f.z),R(f.y),R(f.yaw),f.st,f.k,R(f.v),f.cr?1:0,Math.round(f.hp/TYPES[f.t].hp*100),...(f.st===3?[r1(f.dx),r1(f.dz),f.hd]:[r1(f.ax),r1(f.ay),r1(f.az),r1(f.ty)])]),
      a:[...pals.values()].map(p=>[p.id,p.n,p.w,r1(p.x),r1(p.z),r1(p.face),p.st,p.k,p.cr?1:0,r1(p.ax),r1(p.ay),r1(p.az),r1(p.dx||0),r1(p.dz||0)])})}
  else net.state(pack());
}

// ---------- supplies ----------
const full=()=>WEP.every((W,i)=>!me.have[i]||W.rocket||W.drone||me.ammo[i]>=W.max&&me.mag[i]>=W.mag);
const SHOP=[
  ['Refill ammo',50,()=>full()?'Full':'',()=>{for(let i=0;i<3;i++)if(me.have[i]){me.mag[i]=WEP[i].mag;me.ammo[i]=WEP[i].max}}],
  ['2 bandages',30,()=>me.band>=6?'Full':'',()=>me.band+=2],
  ['3 grenades',50,()=>me.nade>=9?'Full':'',()=>me.nade+=3],
  ['2 rockets',110,()=>me.ammo[3]>=4?'Full':'',()=>me.ammo[3]+=2],
  ['FPV drone',90,()=>me.mag[4]>=6?'Full':'',()=>me.mag[4]++],
  ['Machine gun',300,()=>me.have[1]?'Owned':'',()=>{me.have[1]=1;me.mag[1]=100;me.ammo[1]=200;swap(1)}],
  ['Sniper rifle',250,()=>me.have[2]?'Owned':'',()=>{me.have[2]=1;me.mag[2]=10;me.ammo[2]=40;swap(2)}],
  ['Body armor',150,()=>me.arm>=100?'Full':'',()=>me.arm=100],
  ['One more defender',140,()=>[...pals.values()].filter(p=>p.st!==3).length>=6?'All posts filled':'',()=>ask('pal')],
  ['Repair the village +25%',160,()=>g.hold>=100?'Not needed':'',()=>ask('fix')]];
const atSupply=()=>SUPPLY.some(s=>Math.hypot(s[0]-me.x,s[1]-me.z)<5),canShop=()=>!me.st&&!me.dr&&(g.ph==='prep'||atSupply());
function buy(i){const s=SHOP[i];if(!s||!canShop())return;const no=s[2]();if(no||cash()<s[1]){tone(180,120,.15,.15,'square');return}me.spent+=s[1];s[3]();burst(1500,.08,.2,'bandpass');log('Bought: '+s[0].toLowerCase())}

// ---------- input ----------
const keys=new Set();let fire=false,fired=false,sens=+(save('sens')||1);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text')return;
  if(nolock&&e.code==='Escape'&&playing){pause();return}if(!playing)return;if(e.code==='Tab'||e.code==='Space'||e.ctrlKey)e.preventDefault();if(e.repeat)return;keys.add(e.code);
  const dg=/^Digit(\d)$/.exec(e.code);if(dg){if(me.shop)buy((+dg[1]+9)%10);else if(+dg[1]>=1&&+dg[1]<=5)swap(+dg[1]-1)}
  if(e.code==='KeyB')me.shop=!me.shop&&canShop();
  if(e.code==='Enter'){if(g.ph==='prep')ask('ready');else if(g.ph==='won'||g.ph==='lost')ask('go')}
  if(me.dr){if(e.code==='KeyE')crash();return}
  if(e.code==='KeyR')reload();if(e.code==='KeyC'&&!me.st)me.cr=me.cr?0:1;if(e.code==='KeyG')nade();
  if(e.code==='KeyH'&&!me.st&&me.band&&me.hp<100&&!me.heal){me.heal=2;me.re=0}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();fire=me.aim=false});
addEventListener('mousemove',e=>{if(!playing)return;const o=me.dr||me,k=.0022*sens*(me.dr?.8:me.aim?(WEP[me.w].scope?.2:.55):1);o.yaw-=clamp(e.movementX,-300,300)*k;o.pitch=clamp(o.pitch-clamp(e.movementY,-300,300)*k,-1.4,1.3)});
addEventListener('mousedown',e=>{if(!playing||e.target.closest?.('.card'))return;wake();if(me.dr){if(e.button===0)crash();return}if(e.button===0){fire=true;fired=false}if(e.button===2)me.aim=true});
addEventListener('mouseup',e=>{if(e.button===0)fire=false;if(e.button===2)me.aim=false});addEventListener('contextmenu',e=>{if(mode!=='menu')e.preventDefault()});
addEventListener('wheel',e=>{if(!playing||me.dr)return;let w=me.w;for(let i=0;i<5;i++){w=(w+(e.deltaY>0?1:4))%5;if(me.have[w])break}swap(w)},{passive:true});
function swap(w){if(me.st||!me.have[w]||w===me.w)return;me.w=w;me.re=0;me.cd=.3;burst(1200,.05,.08,'bandpass')}
function reload(){const W=WEP[me.w];if(me.st||W.drone||me.re||me.mag[me.w]>=W.mag||!me.ammo[me.w])return;me.re=W.re;me.heal=0;burst(1800,.06,.15,'bandpass')}

// ---------- my attacks ----------
const v3=(x,y,z)=>new THREE.Vector3(x,y,z),dirOf=(y,p)=>v3(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)),fwd=()=>dirOf(me.yaw,me.pitch);
function foeRay(o,d,max,wrecks){let best=null,bt=max;for(const f of foes.values()){const T=TYPES[f.t];if(f.st===3&&!(T.veh&&wrecks))continue;
  if(T.veh){const s=Math.sin(f.yaw),c=Math.cos(f.yaw),X=o.x-f.x,Z=o.z-f.z,lx=X*c-Z*s,lz=X*s+Z*c,dx=d.x*c-d.z*s,dz=d.x*s+d.z*c;let a=0,b=bt;for(const[p,v,l,h]of[[lx,dx,-1.65,1.65],[o.y-f.y,d.y,.05,2.2],[lz,dz,-3.2,3.2]]){if(Math.abs(v)<1e-9){if(p<l||p>h)b=-1;continue}let m=(l-p)/v,n=(h-p)/v;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}if(a<=b&&a>0){bt=a;best={f,t:a,veh:1}}continue}
  const ox=o.x-f.x,oz=o.z-f.z;if(f.t===5){const oy=o.y-f.y,B=ox*d.x+oy*d.y+oz*d.z,C2=ox*ox+oy*oy+oz*oz-.36,D=B*B-C2;if(D>0){const t=-B-Math.sqrt(D);if(t>0&&t<bt){bt=t;best={f,t,head:false}}}continue}
  const hs=f.cr?.68:1,hx=-ox,hh=f.y+1.72*T.s*hs-o.y,hz=-oz,tc=hx*d.x+hh*d.y+hz*d.z,q=hx*hx+hh*hh+hz*hz-tc*tc,r=.19*T.s;if(tc>0&&q<r*r&&tc-r<bt){bt=tc-r;best={f,t:bt,head:true};continue}
  const A=d.x*d.x+d.z*d.z,B=ox*d.x+oz*d.z,R=.36*T.s,D=B*B-A*(ox*ox+oz*oz-R*R);if(D<0||A<1e-6)continue;const t=(-B-Math.sqrt(D))/A,y=o.y+d.y*t;if(t>0&&t<bt&&y>f.y&&y<f.y+1.56*T.s*hs){bt=t;best={f,t,head:false}}}return best}
function deal(f,d,dx,dz,head){const e={k:'hit',i:f.id,d:Math.round(d),x:r1(dx),z:r1(dz),h:head?1:0};net.host?hitFoe(e.i,e.d,e.x,e.z,net.id,head):net.event(e);markT=.15;markH=head;tone(head?900:500,head?700:350,.05,.12,'square',2000)}
let markT=0,markH=false;
const muzzle=()=>v3(me.x-Math.cos(me.yaw)*.16,me.y+(me.cr?1.12:1.56),me.z+Math.sin(me.yaw)*.16);
function aimPoint(){const f=fwd(),o=cam.position.clone().addScaledVector(f,camD+.2);let t=ray(o.x,o.y,o.z,f.x,f.y,f.z,230);const h=foeRay(o,f,t,1);if(h)t=h.t;return o.addScaledVector(f,Math.max(t,1.5))}
function attack(){
  const W=WEP[me.w];if(me.cd||me.re||me.heal||me.st||me.dr)return;
  if(W.drone){if(fired)return;fired=true;if(!me.mag[4]){log('No drones left. Buy one with B.');return}launch();return}
  if(!me.mag[me.w]){if(!fired){burst(2600,.03,.15,'bandpass');fired=true}reload();return}
  me.cd=W.rate;me.lastShot=performance.now();me.mag[me.w]--;me.sh++;fired=true;gunSound(me.w,1);
  const src=muzzle(),base=aimPoint().sub(src).normalize(),still=me.v<.5,sp=(me.aim?(W.ads??W.sp*.22):W.sp*(me.cr?.75:1))*(still?1:me.v>3?2.6:1.6)*(1+me.hot*1.3);
  const d=base.clone().add(v3(rand(-sp,sp),rand(-sp,sp),rand(-sp,sp))).normalize();
  if(W.rocket){const e={k:'rkt',p:[r1(src.x),r1(src.y),r1(src.z)],d:[d.x,d.y,d.z].map(v=>Math.round(v*1e4)/1e4)};net.event(e);fly2(e,true);smoke(src.x-d.x,src.y,src.z-d.z,7,.5,'#b9b2a4');reload()}
  else{let m=ray(src.x,src.y,src.z,d.x,d.y,d.z,230);const h=foeRay(src,d,m,1);if(h)m=h.t;const e=src.clone().addScaledVector(d,m);
    if(h&&h.veh){spark(e.x,e.y,e.z,4);burst(3000,.05,.12*far(e.x,e.z),'bandpass');if(!me.toldV&&h.f.st!==3){me.toldV=1;log('Bullets do nothing here. Use the launcher (4) or a drone (5).')}}
    else if(h){deal(h.f,W.d*(h.head?2.7:1),d.x*3,d.z*3,h.head);h.f.t===5?spark(e.x,e.y,e.z,5):blood(e.x,e.y,e.z,7)}else if(m<229)puff(e.x,e.y,e.z,4);
    tracer(src.clone().addScaledVector(d,.9),e)}
  flash(src.addScaledVector(base,.85));me.pitch=Math.min(1.2,me.pitch+W.kick*(me.cr?.7:1)*(me.aim?.8:1));me.yaw+=rand(-1,1)*W.kick*.45;me.recoil=1;me.hot=Math.min(1,me.hot+(W.auto?.09:0));
}
me.hot=0;
function mateShot(m){gunSound(m.w,far(m.x,m.z));const s=v3(m.x,m.y+(m.cr?1.1:1.5),m.z),d=dirOf(m.tf,m.pitch),t=ray(s.x,s.y,s.z,d.x,d.y,d.z,120),h=foeRay(s,d,t),e=s.clone().addScaledVector(d,h?h.t:t);tracer(s.clone().addScaledVector(d,.9),e);flash(s.addScaledVector(d,.9))}
// rockets and grenades: the shooter's own game decides where they land
const shots=[],nadeGeo=(()=>{const b=new Build();b.ball(0,0,0,.055,'#3f4a30',1.25);b.box(0,.075,0,.03,.05,.03,'#777a72');return b.geo()})(),rktGeo=(()=>{const b=new Build();b.cyl(0,0,0,.05,.05,.5,'#4b5238',8,1,Math.PI/2).cyl(0,0,.34,.01,.06,.2,'#6d5a2c',8,1,Math.PI/2);for(let i=0;i<4;i++)b.box(0,0,-.22,.26,.01,.12,'#22241f',0,0,i*.785);return b.geo()})();
function fly2(e,own){if(!Array.isArray(e.p)||!Array.isArray(e.d))return;const r=e.k==='rkt',m=new THREE.Mesh(r?rktGeo:nadeGeo,CMAT),p=v3(...e.p.map(F)),d=v3(...e.d.map(F)),s=r?75:1;m.position.copy(p);scene.add(m);shots.push({r,own,m,p,v:d.multiplyScalar(s),t:0,tr:0});if(!own&&r)gunSound(3,far(p.x,p.z))}
function nade(){if(me.st||!me.nade||me.cd||me.heal)return;me.nade--;me.cd=.7;me.thr=1;const f=fwd(),s=muzzle(),v=f.multiplyScalar(17).add(v3(0,3.6,0)),e={k:'nade',p:[r1(s.x),r1(s.y+.2),r1(s.z)],d:[r1(v.x),r1(v.y),r1(v.z)]};net.event(e);fly2(e,true);burst(700,.15,.12,'bandpass')}
function simShots(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i],l=s.v.length()||.01,d=s.v.clone().divideScalar(l);s.t+=dt;let end=false;
    if(s.r){const st=l*dt;let t=ray(s.p.x,s.p.y,s.p.z,d.x,d.y,d.z,st+.1);const h=foeRay(s.p,d,Math.min(t,st+.1),1);if(h)t=h.t;if(t<st){s.p.addScaledVector(d,Math.max(0,t-.05));end=true}else s.p.addScaledVector(s.v,dt);s.v.y-=2.4*dt;s.m.lookAt(s.p.clone().add(s.v));if((s.tr-=dt)<0){s.tr=.018;smoke(s.p.x-d.x*.6,s.p.y,s.p.z-d.z*.6,1,.22,'#cfcac0')}if(s.t>5)end=true;
      if(end&&s.own)boom(s.p.x,s.p.y,s.p.z,4.6,500,net.id,1)}
    else{s.v.y-=13*dt;const st=l*dt,t=ray(s.p.x,s.p.y,s.p.z,d.x,d.y,d.z,st+.08,false);if(t<st+.08){s.v.x*=-.3;s.v.z*=-.3}s.p.addScaledVector(s.v,dt);const gy=height(s.p.x,s.p.z)+.06;if(s.p.y<gy){s.p.y=gy;s.v.y=Math.abs(s.v.y)*.3;s.v.x*=.55;s.v.z*=.55}s.m.rotation.x+=l*dt*2;if(s.t>2.4){end=true;if(s.own)boom(s.p.x,s.p.y+.1,s.p.z,6,150,net.id,1)}}
    s.m.position.copy(s.p);if(end){scene.remove(s.m);shots.splice(i,1)}}}
// the FPV drone: fly it into something
let myDrone=null;
function launch(){me.mag[4]--;me.dr={x:me.x+Math.sin(me.yaw)*1.2,y:me.y+2.4,z:me.z+Math.cos(me.yaw)*1.2,yaw:me.yaw,pitch:.12,v:6,bat:32};me.cr=1;fire=me.aim=false;me.shop=false;keys.clear();if(!myDrone){myDrone=droneModel(0)}log('Fly into the target. Click to set it off.')}
function crash(){const d=me.dr;if(!d)return;me.dr=null;me.cd=.8;fire=false;me.stat=.45;boom(d.x,d.y,d.z,5.6,560,net.id,1)}
function simDrone(dt){const d=me.dr;if(!d)return;const on=k=>playing&&keys.has(k);d.bat-=dt;const far0=Math.hypot(d.x-me.x,d.z-me.z);d.sig=clamp(1.25-far0/190,0,1);
  d.v=lerp(d.v,on('KeyS')?3:on('ShiftLeft')||on('ShiftRight')?25:on('KeyW')?18:11,1-Math.exp(-dt*3));const f=dirOf(d.yaw,d.pitch),s=(on('KeyD')-on('KeyA'))*7,u=(on('Space')-(on('KeyC')||on('ControlLeft')))*7;d.roll=lerp(d.roll||0,-(on('KeyD')-on('KeyA'))*.3,dt*5);
  const v=f.multiplyScalar(d.v).add(v3(-Math.cos(d.yaw)*s,u,Math.sin(d.yaw)*s)),l=v.length(),n=v.clone().divideScalar(l||1),o=v3(d.x,d.y,d.z);let t=ray(o.x,o.y,o.z,n.x,n.y,n.z,l*dt+.25);const h=foeRay(o,n,Math.min(t,l*dt+.5),1);
  if(h){d.x+=n.x*h.t;d.y+=n.y*h.t;d.z+=n.z*h.t;return crash()}d.x+=v.x*dt;d.y=Math.min(60,d.y+v.y*dt);d.z+=v.z*dt;
  if(t<l*dt+.25||d.y<height(d.x,d.z)+.12||d.bat<0||d.sig<=0||Math.abs(d.x)>156||Math.abs(d.z)>156)return crash();
  for(const f of foes.values())if(f.st!==3&&Math.hypot(f.x-d.x,f.y+(TYPES[f.t].veh?1.2:f.t===5?0:1)-d.y,f.z-d.z)<(TYPES[f.t].veh?2.4:1))return crash()}

// ---------- effects ----------
const N=300,bits=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial({emissive:0xffffff,emissiveIntensity:.12}),N),bp=[];bits.frustumCulled=false;scene.add(bits);let bi=0;const O=new THREE.Object3D();
const PN=340,puffs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({transparent:true,opacity:.52,depthWrite:false}),PN),pp=[];puffs.frustumCulled=false;puffs.renderOrder=12;scene.add(puffs);let pi=0;
const FN2=70,fires=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({toneMapped:false}),FN2),fp=[];fires.frustumCulled=false;scene.add(fires);let fi=0;
O.scale.setScalar(0);O.updateMatrix();for(const[m,a,n]of[[bits,bp,N],[puffs,pp,PN],[fires,fp,FN2]])for(let i=0;i<n;i++){a.push({l:0});m.setColorAt(i,C('#fff'));m.setMatrixAt(i,O.matrix)}
function bit(x,y,z,vx,vy,vz,s,l,c){const i=bi++%N;Object.assign(bp[i],{x,y,z,vx,vy,vz,s,l});bits.setColorAt(i,c);bits.instanceColor.needsUpdate=true}
const cc={};const colr=s=>cc[s]??=lin(s);
function puffAt(x,y,z,vx,vy,vz,s0,s1,l,c){const i=pi++%PN;Object.assign(pp[i],{x,y,z,vx,vy,vz,s0,s1,l,L:l,r:rand(0,6)});puffs.setColorAt(i,colr(c));puffs.instanceColor.needsUpdate=true}
function flame(x,y,z,vy,s,l){const i=fi++%FN2;Object.assign(fp[i],{x,y,z,vx:rand(-.6,.6),vy,vz:rand(-.6,.6),s,l,L:l,r:rand(0,6)});fires.setColorAt(i,C(Math.random()<.4?'#fff0b0':Math.random()<.6?'#ffb03a':'#f2701f'));fires.instanceColor.needsUpdate=true}
const smoke=(x,y,z,n,s,c)=>{for(let i=0;i<n;i++)puffAt(x+rand(-s,s),y+rand(-s,s)*.6,z+rand(-s,s),rand(-.7,.7),rand(.3,1.2),rand(-.7,.7),s*.6,s*1.9,rand(.7,1.5),c)};
const cb=lin('#5c120d'),cp=lin('#8c7656'),cs=lin('#ffd27a');
const blood=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-1.6,1.6),rand(-.5,2.2),rand(-1.6,1.6),rand(.025,.07),rand(.3,.7),cb)},spark=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-3,3),rand(0,3.5),rand(-3,3),rand(.02,.04),.3,cs)};
const puff=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-1.2,1.2),rand(.6,2.8),rand(-1.2,1.2),rand(.025,.07),.5,cp);puffAt(x,y+.1,z,rand(-.3,.3),.7,rand(-.3,.3),.09,.38,.55,'#8f7d60')};
const scorch=[],scGeo=new THREE.CircleGeometry(1,13).rotateX(-Math.PI/2),scMat=new THREE.MeshLambertMaterial({color:lin('#241d17'),transparent:true,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false});
function fxBoom(x,y,z,r){const k=Math.max(.05,Math.min(1,r/5)),gy=height(x,z),low=y<gy+1.6;
  for(let i=0;i<13*k+3;i++)flame(x+rand(-.5,.5)*r*.3,y+rand(0,.8)*r*.4,z+rand(-.5,.5)*r*.5,rand(1,5),r*rand(.09,.22),rand(.18,.42));
  for(let i=0;i<9*k+2;i++)puffAt(x+rand(-1,1)*r*.25,y+rand(0,1)*r*.2,z+rand(-1,1)*r*.25,rand(-2,2)*k,rand(1.4,5)*k,rand(-2,2)*k,r*.12,r*rand(.24,.42),rand(1.1,2.4),i%3?'#5c5247':'#37332f');
  if(low){for(let i=0;i<26*k;i++)bit(x,y+.2,z,rand(-6,6)*k,rand(3,11)*k,rand(-6,6)*k,rand(.05,.2),rand(.8,1.7),i%3?colr('#4b3828'):colr('#76603f'));if(r>3){const m=new THREE.Mesh(scGeo,scMat);m.position.set(x,gy+.03,z);const n=v3(height(x-.8,z)-height(x+.8,z),1.6,height(x,z-.8)-height(x,z+.8)).normalize();m.quaternion.setFromUnitVectors(v3(0,1,0),n);m.scale.setScalar(r*.36);m.receiveShadow=true;scene.add(m);scorch.push(m);if(scorch.length>36)scene.remove(scorch.shift())}}
  const d=Math.hypot(x-me.x,z-me.z);bang(clamp(1.15-d/150,.07,1)*(.35+.65*k));me.shake=Math.max(me.shake,clamp(1-d/(r*7),0,1)*k*.9);fl.position.set(x,y+1,z);bigFl=.16;
  for(const c of corpses.values())if(Math.hypot(c.rag.p[0].x-x,c.rag.p[0].z-z)<r)for(const p of c.rag.p){p.o.x-=(p.x-x)*.02;p.o.y-=.07;p.o.z-=(p.z-z)*.02;c.rag.sleep=false;c.rag.still=0;c.rag.t=Math.min(c.rag.t,4)}}
const falls=[];
function fxDrop(m){const o=new THREE.Mesh(nadeGeo,CMAT);o.scale.setScalar(1.8);o.position.set(F(m.x),F(m.y),F(m.z));scene.add(o);falls.push({o,v:0,t:1.45});if(Math.hypot(o.position.x-me.x,o.position.z-me.z)<9)whistle(1.4,.1)}
function fxArty(m){const d=Math.hypot(F(m.x)-me.x,F(m.z)-me.z);whistle(1.7,.28*clamp(1.2-d/70,.05,1))}
const lines=Array.from({length:40},()=>{const l=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:'#ffe3a0',transparent:true,toneMapped:false}));l.visible=false;scene.add(l);return l});let li=0;
function tracer(a,b,c='#ffe3a0',w=.02){const l=lines[li++%40],D=a.distanceTo(b),v=260;l.a=a.clone();l.d=b.clone().sub(a).normalize();l.D=D;l.s=0;l.v=v;l.w=w;l.len=Math.min(9,D);l.lookAt(l.d.clone().add(l.position));l.material.color.set(c);l.visible=true;moveLine(l,.012)}
function moveLine(l,dt){l.s+=l.v*dt;if(l.s-l.len>l.D){l.visible=false;return}const a=Math.max(0,l.s-l.len),b=Math.min(l.D,l.s);l.position.copy(l.a).addScaledVector(l.d,(a+b)/2);l.lookAt(_x.copy(l.position).add(l.d));l.scale.set(l.w,l.w,Math.max(.01,b-a))}
const fl=new THREE.PointLight(0xffc060,0,16,1.5);scene.add(fl);let flT=0,bigFl=0;
const flash=(p,s=.11)=>{if(bigFl<=0&&Math.hypot(p.x-me.x,p.z-me.z)<12){fl.position.copy(p);flT=.05}const i=fi++%FN2;Object.assign(fp[i],{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,s,l:.05,L:.05,r:rand(0,6)});fires.setColorAt(i,C('#ffe39a'));fires.instanceColor.needsUpdate=true};
let burnT=0;
function fx(dt){for(let i=0;i<N;i++){const b=bp[i];if(b.l<=0&&!b.on)continue;b.l-=dt;b.on=b.l>0;b.vy-=11*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const g0=height(b.x,b.z)+.02;if(b.y<g0){b.y=g0;b.vx=b.vz=0}O.position.set(b.x,b.y,b.z);O.rotation.set(b.l*5,b.l*3,0);O.scale.setScalar(b.on?b.s:0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)}bits.instanceMatrix.needsUpdate=true;
  for(const[a,n,M]of[[pp,PN,puffs],[fp,FN2,fires]]){for(let i=0;i<n;i++){const b=a[i];if(b.l<=0&&!b.on)continue;b.l-=dt;b.on=b.l>0;const k=1-Math.max(0,b.l)/b.L,q=Math.exp(-dt*1.6);b.vx*=q;b.vz*=q;if(M===puffs){b.vy=lerp(b.vy,.8,1-q);b.x+=.45*dt*k}b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;O.position.set(b.x,b.y,b.z);O.rotation.set(b.r,b.r*2+k,0);O.scale.setScalar(!b.on?0:M===puffs?lerp(b.s0,b.s1,Math.sqrt(k))*(k>.6?1-(k-.6)/.4:1)*clamp((Math.hypot(b.x-cam.position.x,b.y-cam.position.y,b.z-cam.position.z)-.8)/5,0,1):b.s*(k<.2?.5+k*2.5:1-(k-.2)/.8));O.updateMatrix();M.setMatrixAt(i,O.matrix)}M.instanceMatrix.needsUpdate=true}
  for(const l of lines)if(l.visible)moveLine(l,dt);flT-=dt;bigFl-=dt;fl.intensity=bigFl>0?7*bigFl/.16:flT>0?2.2:0;fl.distance=bigFl>0?30:10;
  for(let i=falls.length-1;i>=0;i--){const f=falls[i];f.t-=dt;f.v+=11*dt;f.o.position.y-=f.v*dt;f.o.rotation.x+=dt*4;if(f.t<0){scene.remove(f.o);falls.splice(i,1)}}
  burnT-=dt;if(burnT<0){burnT=.3;for(const s of SMOKE){const d=Math.hypot(s[0]-cam.position.x,s[2]-cam.position.z);if(d<190&&Math.random()<.8)puffAt(s[0]+rand(-.5,.5),s[1]+height(s[0],s[2])*0,s[2]+rand(-.5,.5),rand(-.2,.2),rand(1.6,2.4),rand(-.2,.2),.5,rand(1.5,2.6)*(.7+s[3]),rand(4,6.5),Math.random()<.5?'#4a4641':'#5f5a53')}
    for(const f of foes.values())if(f.st===3&&TYPES[f.t].veh){puffAt(f.x+rand(-.6,.6),f.y+2,f.z+rand(-.6,.6),rand(-.3,.3),2.2,rand(-.3,.3),.6,rand(1.8,2.8),rand(2.5,4),'#2e2b28');for(let i=0;i<2;i++)flame(f.x+rand(-.7,.7),f.y+1.6,f.z+rand(-1,1),rand(1,2.4),rand(.2,.5),rand(.3,.6))}}}

// ---------- my soldier ----------
const near={mate:null};
function hurt(d,x,z){if(me.st||me.safe||mode==='menu')return;if(me.arm>0){const a=Math.min(me.arm,d*.6);me.arm-=a;d-=a}me.hp-=d;me.hurt=Math.min(1,me.hurt+.3+d/40);me.calm=0;if(x!==undefined)me.from={x,z,t:1.6};burst(260,.18,.4);
  if(me.dr&&me.hp<35){log('You are being hit. The drone is on its own.')}
  if(me.hp<=0){me.hp=0;me.st=1;me.bleed=[...mates.values()].some(m=>m.st===0)?35:4;me.re=me.heal=0;me.rv=null;if(me.dr)crash();me.shop=false}}
function revived(){if(me.st!==1)return;me.st=0;me.hp=50;log('You are back on your feet')}
function simMe(dt){
  me.cd=Math.max(0,me.cd-dt);me.hurt=Math.max(0,me.hurt-dt*1.6);me.recoil=Math.max(0,me.recoil-dt*8);me.hot=Math.max(0,me.hot-dt*1.1);me.shake=Math.max(0,me.shake-dt*1.7);me.stat=Math.max(0,(me.stat||0)-dt);me.thr=Math.max(0,(me.thr||0)-dt*2.2);me.calm+=dt;if(me.from&&(me.from.t-=dt)<0)me.from=null;
  if(g.ph==='prep'&&me.wv!==g.w){if(g.w>1){me.ammo[0]=Math.min(WEP[0].max,me.ammo[0]+60);me.ammo[3]=Math.max(me.ammo[3],2);me.band=Math.max(me.band,1);log('New supplies: rifle ammo and rockets')}me.wv=g.w}   // nobody is ever left without a way to stop armor
  if(me.shop&&!canShop())me.shop=false;
  if(me.st){me.v=0;me.rv=null;const up=[...mates.values()].some(m=>m.st===0);if(!up)me.bleed=Math.min(me.bleed,5);if(![...mates.values()].some(m=>m.rv===net.id))me.bleed-=dt;if(me.bleed<=0){if(me.st===1){me.st=2;me.bleed=4}else fresh(false)}return}
  if(me.calm>6&&me.hp<60)me.hp=Math.min(60,me.hp+7*dt);
  simDrone(dt);
  const on=k=>playing&&!me.dr&&keys.has(k),W=WEP[me.w];let f=on('KeyW')-on('KeyS')||on('ArrowUp')-on('ArrowDown'),s=on('KeyD')-on('KeyA')||on('ArrowRight')-on('ArrowLeft');
  if(me.rv)f=s=0;const l=Math.hypot(f,s),run=l&&f>=0&&!me.aim&&!me.heal&&!fire&&(on('ShiftLeft')||on('ShiftRight'))&&me.stam>(me.tired?25:0);if(run)me.cr=0;me.tired=me.stam<1||(me.tired&&me.stam<25);
  const gy=height(me.x,me.z),ah=height(me.x+(me.vx||0)*.12,me.z+(me.vz||0)*.12),sp=(l?(run?6.8:me.aim||me.heal?2.1:me.cr?2.2:4.2):0)*(W.slow||1)*(ah-gy>.12?.62:1);me.stam=clamp(me.stam+(run?-12:l?11:18)*dt,0,100);
  const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),k=1-Math.exp(-12*dt);me.vx=lerp(me.vx||0,l?(sy*f-cy*s)/l*sp:0,k);me.vz=lerp(me.vz||0,l?(cy*f+sy*s)/l*sp:0,k);
  if(on('Space')&&me.y<=gy+.08){if(me.cr)me.cr=0;else if(me.stam>8){me.vy=5.2;me.stam-=8}keys.delete('Space')}
  me.vy-=15*dt;me.y+=me.vy*dt;me.x+=me.vx*dt;me.z+=me.vz*dt;push(me,.34,me.y);for(const v of foes.values())if(TYPES[v.t].veh)for(const t of[-1.7,0,1.7]){const vx=v.x+Math.sin(v.yaw)*t,vz=v.z+Math.cos(v.yaw)*t,d=Math.hypot(me.x-vx,me.z-vz);if(d<2&&d>0){me.x=vx+(me.x-vx)/d*2;me.z=vz+(me.z-vz)/d*2}}
  const g2=height(me.x,me.z);if(me.y<g2||(me.vy<=0&&me.y<g2+.45&&me.vy>-3)){me.y=me.y<g2?Math.max(g2-.35,lerp(me.y,g2,1-Math.exp(-dt*22))):lerp(me.y,g2,1-Math.exp(-dt*18));if(me.y>g2-.02&&me.y<g2+.05)me.y=g2;me.vy=0}
  me.v=Math.hypot(me.vx,me.vz);const act=me.aim||fire||me.cd>0;me.face=act||me.dr?turn(me.face,me.yaw,dt*16):l?turn(me.face,Math.atan2(me.vx,me.vz),dt*11):me.face;
  me.stp=(me.stp||0)+me.v*dt;if(me.stp>2.1){me.stp=0;burst(inTrench(me.x,me.z)?620:420,.06,me.cr?.03:.07)}
  if(me.re&&(me.re-=dt)<=0){me.re=0;const w=me.w,n=Math.min(WEP[w].mag-me.mag[w],me.ammo[w]);me.mag[w]+=n;me.ammo[w]-=n;burst(2200,.05,.2,'bandpass')}
  if(me.heal&&(me.heal-=dt)<=0){me.heal=0;me.band--;me.hp=Math.min(100,me.hp+60)}
  if(playing&&fire&&(W.auto||!fired))attack();
  near.mate=[...mates.values()].find(m=>m.st===1&&Math.hypot(m.x-me.x,m.z-me.z)<2.2)||null;
  if(near.mate&&on('KeyE')){if(me.rv!==near.mate.id){me.rv=near.mate.id;me.rvT=0}me.rvT+=dt;if(me.rvT>3){const e={k:'rev',to:me.rv};net.event(e,net.host?me.rv:undefined);me.rv=null;me.rvT=-2;keys.delete('KeyE')}}else me.rv=null;
  // fallen soldiers have ammunition on them
  for(const c of corpses.values())if(!c.done&&c.foe&&Math.hypot(c.rag.p[0].x-me.x,c.rag.p[0].z-me.z)<1.6){c.done=true;const n=20+(c.id%3)*5;me.ammo[0]=Math.min(WEP[0].max,me.ammo[0]+n);let t='+'+n+' rifle rounds';if(c.id%4===0&&me.nade<9){me.nade++;t+=', 1 grenade'}else if(c.id%5===0&&me.band<6){me.band++;t+=', 1 bandage'}log(t);burst(1500,.08,.12,'bandpass')}
}

// ---------- bodies ----------
let camD=3,fov=62;
const corpses=new Map(),BODY_T=75,BODY_N=24;
function fell(s,foe){const key=(foe?'':'')+s.id;let m=models.get(key);if(m)models.delete(key);else m=soldierModel(s,foe);
  m.g.visible=true;for(const w of m.wm)if(w)w.visible=false;m.hips.position.set(0,.95,0);const dx=F(s.dx),dz=F(s.dz),l=Math.hypot(dx,dz)||1,f=1.2+Math.min(6,l*.42);
  corpses.set(key,{id:s.id,key,foe,m,rag:new Ragdoll(m,dx/l*f+Math.sin(s.yaw||0)*s.v*.6,dz/l*f+Math.cos(s.yaw||0)*s.v*.6,s.hd,l>8?2.2:1),t:0,done:false});burst(200,.2,.2*far(s.x,s.z));
  if(corpses.size>BODY_N){const o=[...corpses.values()].sort((a,b)=>b.t-a.t)[0];o.t=Math.max(o.t,BODY_T)}}
function bury(c){scene.remove(c.m.g);c.m.skin.skeleton.dispose();corpses.delete(c.key)}
const clearBodies=()=>{for(const c of[...corpses.values()])bury(c)};
function simBodies(dt){for(const c of corpses.values()){c.t+=dt;c.rag.update(dt);const p=c.rag.p[0];c.m.g.visible=Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<150;if(c.t>BODY_T){c.m.g.position.y=-(c.t-BODY_T)*.15;if(c.t>BODY_T+4)bury(c)}}}
const birds=Array.from({length:7},(_,i)=>{const b=new Build();b.add(tri([0,0,.16,0,0,-.2,.5,.05,-.06]),ID,'#23262a');const w=b.geo(),B=new THREE.Group(),mt=new THREE.MeshBasicMaterial({color:'#2a2e33',side:THREE.DoubleSide,fog:false});B.r=new THREE.Mesh(w,mt);B.l=new THREE.Mesh(w,mt);B.l.scale.x=-1;B.add(B.r,B.l);B.i=i;scene.add(B);return B});
function flock(t){for(const B of birds){const i=B.i,a=t*.05+(i%6)*.035,R=80+(i%3)*3;B.position.set(Math.cos(a)*R,38+(i%4)*1.6,40+Math.sin(a)*R);B.rotation.y=-a;const f=Math.sin(t*7+i*1.7)*.5+.12;B.r.rotation.z=f;B.l.rotation.z=-f}}
// the flag over the square
const flag=(()=>{const G=new THREE.PlaneGeometry(3.6,2.3,12,6).toNonIndexed(),n=G.attributes.position.count,c=new Float32Array(n*3),p=G.attributes.position,b=lin('#1f63c4'),y=lin('#f5cf1b');for(let i=0;i<n;i+=3){const m=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,k=m>0?b:y;for(let j=0;j<3;j++)c.set([k.r,k.g,k.b],(i+j)*3)}G.setAttribute('color',new THREE.BufferAttribute(c,3));G.translate(1.85,0,0);const m=new THREE.Mesh(G,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.position.set(FLAG[0],8.7,FLAG[1]);m.rotation.y=.35;m.castShadow=true;m.b=Float32Array.from(p.array);scene.add(m);return m})();
function wave(t){const p=flag.geometry.attributes.position,b=flag.b;for(let i=0;i<p.count;i++){const x=b[i*3],k=x/3.6;p.setZ(i,Math.sin(x*2-t*5)*.22*k+Math.sin(x*4.3-t*7+b[i*3+1])*.07*k);p.setY(i,b[i*3+1]-k*k*.25)}p.needsUpdate=true;flag.geometry.computeVertexNormals()}

// ---------- poses ----------
const models=new Map(),_g=new THREE.Vector3();
function soldierModel(s,foe){const m=foe?enemyModel(s.t,s.id):allyModel(s.n||0),i=foe?(s.t===2?1:0):s.w;m.wm=[];m.wm[i]=weaponModel(i);m.up.add(m.wm[i]);m.wi=i;m.k=s.k;scene.add(m.g);return m}
function dress(m,s,dt){
  const v=s.st&&!s.foe?0:s.v;if(!m.rag||!s.st){m.g.position.set(s.x,s.y,s.z);m.g.rotation.set(0,s.face,0,'YXZ');walk(m,v,dt)}m.wm.forEach((w,i)=>w.visible=i===s.w&&!s.st);if(m.back)for(const w of m.back)w.visible=w.i!==s.w&&!!(s.hv>>w.i&1);
  if(m.rag){if(s.st){for(const w of m.wm)w.visible=false;const h=m.rag.p[0],dx=s.x-h.x,dz=s.z-h.z,d=Math.hypot(dx,dz);if(d>.8){const k=(d>4?1:Math.min(1,dt*3))*(d-.75)/d;for(const p of m.rag.p){p.x+=dx*k;p.z+=dz*k;p.o.x+=dx*k;p.o.z+=dz*k}m.rag.sleep=false;m.rag.still=0}m.rag.update(dt);return}m.rag=null;m.hips.position.set(0,.95,0);m.hips.rotation.set(0,0,0)}
  if(s.st){m.g.updateMatrixWorld(true);const a=Math.random()*.8-.4+s.face;m.rag=new Ragdoll(m,-Math.sin(a)*1.4,-Math.cos(a)*1.4,false);return}m.g.visible=true;
  m.up.rotation.x+=Math.sin(performance.now()/900+m.ph)*.012;m.cq=lerp(m.cq||0,s.cr?1:0,1-Math.exp(-dt*12));const c=m.cq,sw=Math.min(1,v/2.2);
  if(c>.01){m.hips.position.y-=.36*c;m.LR.rotation.x=lerp(m.LR.rotation.x,-1.45+m.LR.rotation.x*.45*sw,c);m.LRk.rotation.x=lerp(m.LRk.rotation.x,1.62-.25*sw,c);m.LL.rotation.x=lerp(m.LL.rotation.x,lerp(-.12,-1.2+m.LL.rotation.x*.45,sw),c);m.LLk.rotation.x=lerp(m.LLk.rotation.x,lerp(1.75,1.5,sw),c);if(sw<.3)m.hips.position.y-=.06*c;m.up.rotation.x+=.12*c}
  if(s.rv){m.hips.position.y=.56;m.up.rotation.x=.55;m.LR.rotation.x=-1.5;m.LRk.rotation.x=1.55;m.LL.rotation.x=.05;m.LLk.rotation.x=1.6;m.R.rotation.set(-1,0,.1);m.L.rotation.set(-1.1,0,-.1);m.Re.rotation.x=-.4;m.Le.rotation.x=-.4+Math.sin(performance.now()/160)*.2;m.wm.forEach(w=>w.visible=false);return}
  m.hold+=((s.act?1:0)-m.hold)*(1-Math.exp(-dt*13));const q=m.hold,p=(s.pitch||0),w=m.wm[s.w],run=clamp((v-4.6)/1.6,0,1),G=GRIP[s.w];
  if(WEP[s.w].drone){w.position.set(0,.18,.34);w.rotation.set(.25,0,0);w.updateMatrix();m.head.rotation.x=.3;m.up.rotation.y=0;grip(m,'R',w,G[0],HOLD.R,-.75,-.8,-.25);grip(m,'L',w,G[1],HOLD.LP,.7,-.9,-.1);return}
  m.up.rotation.x=lerp(m.up.rotation.x,.05-p*.7,q);m.up.rotation.y=lerp(m.up.rotation.y+.12,.42,q);m.head.rotation.y=lerp(-.1,-.38,q);m.head.rotation.x=lerp(m.head.rotation.x,-p*.25,q);
  if(s.w===3){w.position.set(-.19,lerp(.5,.5,q),lerp(.1,.12,q)-(s.recoil||0)*.08);w.rotation.set(lerp(-.28,-p*.28,q),lerp(-.05,-.42,q),0,'YXZ')}
  else{w.position.set(lerp(-.1,-.09,q),lerp(.27+run*.04,.4,q),lerp(.17,.2,q)-(s.recoil||0)*.05);w.rotation.set(lerp(.36-run*.6,-p*.28,q),lerp(.95+run*.2,-.42,q),lerp(.25,0,q),'YXZ')}w.updateMatrix();
  if(s.thr){const t=s.thr;m.R.rotation.set(lerp(-.6,-2.7,t>.5?(1-t)*2:t*2),0,.3);m.Re.rotation.x=-.5}else grip(m,'R',w,G[0],HOLD.R,-.75,-.8,-.25);
  if(s.re){_g.set(.06,.16+Math.sin(performance.now()/130)*.06,.2);reach(m,'L',_g,.7,-.9,-.1)}else grip(m,'L',w,G[1],HOLD.L,.7,-.9,-.1)}
function heard(s,foe){                          // somebody else's shot: tracer, flash, sound, and the snap of a near miss
  const T=foe?TYPES[s.t]:null,tank=foe&&s.t===4,a=foe&&T.veh?s.ty:s.yaw??s.face,h=foe&&T.veh?(tank?1.72:1.95):s.cr?1.1:1.45,l=tank?5.6:foe&&T.veh?2.8:.75,o=v3(s.x+Math.sin(a)*l,s.y+h,s.z+Math.cos(a)*l),e=v3(s.ax,s.ay,s.az),d=e.clone().sub(o).normalize(),k=far(s.x,s.z);
  if(!tank){const D=o.distanceTo(e),m=ray(o.x,o.y,o.z,d.x,d.y,d.z,D+25);const E=o.clone().addScaledVector(d,m);tracer(o,E,foe?'#ff9d6a':'#ffe3a0',foe&&T.veh?.05:.02);if(m<D+24)puff(E.x,E.y,E.z,2);const near=v3(me.x,me.y+1.4,me.z).distanceTo(e);if(foe&&near<3)burst(3400,.05,.2,'bandpass')}
  else tracer(o,e,'#ffc27a',.09);
  flash(o,tank?.7:foe&&T.veh?.25:.12);if(tank){bang(.6*k+.15);smoke(o.x,o.y,o.z,6,.6,'#a59c8a')}else if(foe&&T.veh)burst(420,.22,.7*k);else gunSound(foe?(s.t===2?1:0):s.w,k*.75)}
function view(dt,now){
  if(mine.m){me.act=me.aim||fire||me.cd>0||now-(me.lastShot||0)<1600;me.hv=me.have.reduce((s,h,i)=>s|(h&&i<4&&!(i===3&&!me.mag[3]&&!me.ammo[3])?1<<i:0),0);dress(mine.m,me,dt);if(me.aim)for(const w of mine.m.back)w.visible=false}
  let nd=1e9,nv=1e9,vv=0;
  for(const m of mates.values()){const k=1-Math.exp(-dt*13);m.x=lerp(m.x,m.tx,k);m.y=lerp(m.y,m.ty,k);m.z=lerp(m.z,m.tz,k);m.face=turn(m.face,m.tf,dt*12);dress(m.m,m,dt);
    if(m.dr){if(!m.dm){m.dm=droneModel(0);scene.add(m.dm)}m.dm.visible=true;const p=m.dm.position,d=Math.hypot(p.x-m.dr[0],p.z-m.dr[2]);const t=d>15?1:k;p.set(lerp(p.x,m.dr[0],t),lerp(p.y,m.dr[1],t),lerp(p.z,m.dr[2],t));m.dm.rotation.set(-m.dr[4]*.4+.25,m.dr[3],0,'YXZ');spin(m.dm)}else if(m.dm)m.dm.visible=false}
  for(const[id,m]of models)if(!foes.has(id)&&!pals.has(id)){scene.remove(m.g);m.skin?.skeleton.dispose();models.delete(id)}
  for(const p of pals.values()){if(p.tf!==undefined&&!net.host)p.face=turn(p.face,p.tf,dt*9);if(p.st===3){if(!corpses.has(p.id))fell(p,false);continue}let m=models.get(p.id);if(!m)models.set(p.id,m=soldierModel(p,false));if(p.k!==m.k){m.k=p.k;heard(p,false)}p.act=g.ph==='fight'&&!p.cr;p.pitch=p.act?Math.atan2(p.ay-p.y-1.45,Math.hypot(p.ax-p.x,p.az-p.z)||1)*(p.k?1:0):0;dress(m,p,dt)}
  for(const f of foes.values()){const T=TYPES[f.t];
    if(!net.host&&f.tx!==undefined){const k=1-Math.exp(-dt*11);f.x=lerp(f.x,f.tx,k);f.z=lerp(f.z,f.tz,k);f.yaw=turn(f.yaw,f.tyaw,dt*9);f.y=f.t===5?lerp(f.y,f.tY,k):height(f.x,f.z);if(f.tty!==undefined)f.ty=turn(f.ty,f.tty,dt*3)}
    const D=Math.hypot(f.x-me.x,f.z-me.z);
    if(T.veh){let m=models.get(f.id);if(!m){m=vehicleModel(T.veh);m.k=f.k;scene.add(m.g);models.set(f.id,m)}if(f.k!==m.k){m.k=f.k;m.rc=1;heard(f,true)}m.rc=Math.max(0,(m.rc||0)-dt*3);
      const s=Math.sin(f.yaw)*2,c=Math.cos(f.yaw)*2,a=height(f.x+s,f.z+c),b=height(f.x-s,f.z-c);m.g.position.set(f.x,(a+b)/2-(f.st===3?.12:0)+Math.sin(now/45)*.006*(f.st===3?0:1),f.z);m.g.rotation.set(Math.atan2(b-a,4)+(f.st===3?.04:0),f.yaw,0,'YXZ');m.t.rotation.y=f.ty-f.yaw;m.t.position.z=-m.rc*.1;
      if(f.st===3){if(!m.dead){m.dead=1;m.h.geometry=m.K.bh;m.t.geometry=m.K.bt;m.t.position.y=.12;m.t.rotation.z=.12}}else{if(D<nv){nv=D;vv=f.v}if(f.v>.5&&Math.random()<dt*9)puffAt(f.x-s*1.5+rand(-1,1),f.y+.3,f.z-c*1.5,rand(-.5,.5),.6,-.5,.3,rand(.9,1.5),1.6,'#8f7d60')}continue}
    if(f.t===5){if(f.st===3)continue;let m=models.get(f.id);if(!m){m={g:droneModel(1)};scene.add(m.g);models.set(f.id,m)}m.g.position.set(f.x,f.y,f.z);m.g.rotation.set(.12,f.yaw,Math.sin(now/300)*.06,'YXZ');spin(m.g);if(D<nd)nd=D;continue}
    if(f.st===3){if(!corpses.has(f.id))fell(f,true);continue}
    let m=models.get(f.id);if(!m)models.set(f.id,m=soldierModel(f,true));if(f.k!==m.k){m.k=f.k;m.la=now;heard(f,true)}
    const act=!f.cr&&(f.v<3||now-(m.la||-1e9)<500);dress(m,{x:f.x,y:f.y,z:f.z,face:f.yaw,v:f.v,cr:f.cr,w:m.wi,act,pitch:act&&m.la?Math.atan2(f.ay-f.y-1.4,Math.hypot(f.ax-f.x,f.az-f.z)||1):0,st:0,foe:1},dt)}
  hum('ed',190,mode==='menu'?0:.13/(1+nd*nd*.004),1400);hum('veh',34+vv*3,mode==='menu'?0:.5/(1+nv*.05)*(nv<150?1:0),220);
  if(myDrone){if(me.dr&&!myDrone.parent)scene.add(myDrone);else if(!me.dr&&myDrone.parent)scene.remove(myDrone)}hum('my',me.dr?150+me.dr.v*7:150,me.dr?.07:0,1900);
  // camera
  if(mode==='menu'){const a=now/30000;cam.position.set(Math.sin(a)*22,0,26+Math.cos(a)*5);cam.position.y=2.6;cam.lookAt(Math.sin(a*1.7)*14,1.6,-14);setFov(58,dt);sky.position.copy(cam.position);return}
  if(me.dr){const d=me.dr;cam.position.set(d.x,d.y,d.z);cam.rotation.set(d.pitch,d.yaw+Math.PI,d.roll||0);setFov(88,dt*3);myDrone.position.set(0,-99,0);sky.position.copy(cam.position);return}
  const W=WEP[me.w],scope=W.scope&&me.aim&&!me.st&&!me.re,f=fwd(),base=me.y+(me.st?.7:me.cr?1.22:1.62);me.eh=lerp(me.eh??base,base,1-Math.exp(-dt*14));const head=v3(me.x,me.eh,me.z);
  if(inTrench(me.x,me.z)&&!me.st&&!scope)head.y=Math.max(head.y,.5);
  if(scope){head.y=me.y+(me.cr?1.12:1.6);cam.position.copy(head);camD=0}
  else{const side=me.aim?.5:.62,rx=-Math.cos(me.yaw),rz=Math.sin(me.yaw),sd=Math.max(0,ray(head.x,head.y,head.z,rx,0,rz,side+.25,false)-.25);head.x+=rx*sd;head.z+=rz*sd;
    const wantD=me.aim?1.3:2.75,free=Math.max(.25,ray(head.x,head.y,head.z,-f.x,-f.y,-f.z,wantD+.25)-.25);camD=free<camD?free:lerp(camD,Math.min(free,wantD),1-Math.exp(-dt*9));cam.position.copy(head).addScaledVector(f,-camD)}
  cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+.22);const sh=me.shake*me.shake;cam.rotation.set(me.pitch+rand(-1,1)*.035*sh,me.yaw+Math.PI+rand(-1,1)*.035*sh,rand(-1,1)*.03*sh);
  if((camD<.7||scope)&&mine.m)mine.m.g.visible=false;setFov(scope?11:me.aim?36:64,dt);sky.position.copy(cam.position);
}
const spin=d=>{for(const r of d.r)r.rotation.y+=1.9};
function setFov(n,dt){if(Math.abs(n-fov)>.1){fov=lerp(fov,n,1-Math.exp(-dt*14));cam.fov=fov;cam.updateProjectionMatrix()}}
// ---------- HUD ----------
const logs=[];function log(s){logs.push([s,performance.now()]);if(logs.length>5)logs.shift()}
$('comp').innerHTML=['N','NE','E','SE','S','SW','W','NW'].map(s=>`<span>${s}</span>`).join('');
$('slots').innerHTML=WEP.map((w,i)=>`<span>${i+1} ${w.n}</span>`).join('');
const tags=new Map();
function tag(id,x,y,z,t,c){let e=tags.get(id);if(!e){e=document.createElement('div');e.className='tag';$('tags').append(e);tags.set(id,e)}e.live=true;const p=v3(x,y,z).project(cam);e.hidden=p.z>1;e.style.left=(p.x*.5+.5)*innerWidth+'px';e.style.top=(-p.y*.5+.5)*innerHeight+'px';e.style.color=c;txt(e,t)}
let teamKey='',shopKey='';
function hud(dt,now){
  if(mode==='menu')return;const W=WEP[me.w],dr=me.dr;
  txt($('clock'),g.ph==='prep'?`Attack ${g.w}${g.w<=LAST?' of '+LAST:''} in ${Math.ceil(g.tm)} s`:g.ph==='fight'?`Attack ${g.w}${g.w<=LAST?' of '+LAST:''}: ${g.left} ${g.left===1?'enemy':'enemies'} left`:g.ph==='won'?'Victory':'Defeat');
  $('hold').style.width=g.hold+'%';$('hold').style.background=g.taking&&now%600<300?'#e2583a':'#e9c53a';txt($('holdt'),g.taking?'The enemy is taking the village!':'Village '+Math.ceil(g.hold)+'%');
  const yw=dr?dr.yaw:me.yaw,cw=$('comp').clientWidth;[...$('comp').children].forEach((e,i)=>{let a=(Math.PI-i*Math.PI/4-yw)%(Math.PI*2);if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;e.style.left=cw/2-a*cw/2.6+'px';e.style.opacity=Math.abs(a)<1.25?1:0});
  $('hp').style.width=me.hp+'%';$('st').style.width=me.stam+'%';$('ar').style.width=me.arm+'%';$('arb').hidden=me.arm<=0;txt($('hpn'),Math.ceil(me.hp)+' health');txt($('inv'),me.band+(me.band===1?' bandage':' bandages')+' (H), '+me.nade+(me.nade===1?' grenade':' grenades')+' (G)');txt($('cash'),cash()+' points');
  $('ammo').innerHTML=W.drone?`${me.mag[4]} <small>${me.mag[4]===1?'drone':'drones'}</small>`:`${me.mag[me.w]} <small>/ ${me.ammo[me.w]}</small>`;
  [...$('slots').children].forEach((e,i)=>{e.className=i===me.w?'on':me.have[i]?'':'no'});
  $('hurt').style.opacity=Math.min(1,me.hurt*.8+(me.hp<30&&!me.st?.35+.15*Math.sin(now/250):0));
  const sc=W.scope&&me.aim&&!me.st&&!me.re&&!dr;$('scope').hidden=!sc;$('fpv').hidden=!dr&&!me.stat;$('fpv').className=me.stat?'dead':'';if(dr){txt($('fpvt'),`Battery ${Math.max(0,Math.ceil(dr.bat/32*100))}%   Signal ${Math.round((dr.sig||0)*100)}%   Height ${Math.round(dr.y-height(dr.x,dr.z))} m   Speed ${Math.round(dr.v*3.6)} km/h`);$('fpv').style.setProperty('--n',clamp(.75-(dr.sig||0),.04,.6))}
  $('gun').hidden=$('vit').hidden=!!dr;
  markT-=dt;$('mark').style.opacity=markT>0?1:0;$('mark').style.color=markH?'#ff6a4a':'#fff';const cr=$('cross');cr.style.opacity=me.st||sc||dr?0:1;cr.style.transform='scale('+(me.aim?.7:1+me.hot*.8+Math.min(1,me.v/5)*.5)+')';
  if(!dr&&!me.st&&(now>(me.bk||0))){me.bk=now+120;const s=muzzle(),a=aimPoint(),D=a.clone().sub(s),L=D.length();D.divideScalar(L);me.blk=L>4&&ray(s.x,s.y,s.z,D.x,D.y,D.z,Math.min(L,6))<Math.min(L,6)-.6}cr.className=me.blk&&!sc?'blk':'';
  const fr=me.from;$('dir').style.opacity=fr?Math.min(1,fr.t):0;if(fr){const a=Math.atan2(fr.x-me.x,fr.z-me.z)-me.yaw;$('dir').style.transform='rotate('+(-a)+'rad)'}
  txt($('room'),mode==='solo'?'':'Room '+net.code);
  const team=[{id:net.id,n:name,hp:me.hp,c:net.slot,st:me.st,safe:me.safe},...mates.values()],nd=[...pals.values()].filter(p=>p.st!==3).length,key=JSON.stringify([nd,team.map(m=>[m.n,Math.ceil(m.hp),m.c,m.st,m.safe,g.k[m.id]])]);
  if(key!==teamKey){teamKey=key;const el=team.map(m=>{const d=document.createElement('div');d.style.setProperty('--c',PCOL[m.c]);d.textContent=`${m.n}: ${m.st===1?'down':m.st===2?'out':m.safe?'getting ready':(g.k[m.id]||0)+(g.k[m.id]===1?' kill':' kills')}`;const u=document.createElement('u'),i=document.createElement('i');i.style.width=clamp(m.hp,0,100)+'%';u.append(i);d.append(u);return d}),d=document.createElement('div');d.textContent=nd+(nd===1?' defender with you':' defenders with you');$('team').replaceChildren(...el,d)}
  $('shop').hidden=!me.shop;if(me.shop){const k=cash()+SHOP.map(s=>s[2]()).join();if(k!==shopKey){shopKey=k;$('shopc').textContent=cash()+' points';$('shopl').replaceChildren(...SHOP.map((s,i)=>{const r=document.createElement('div'),no=s[2]();r.className=no||cash()<s[1]?'no':'';for(const t of[(i+1)%10,s[0],no||s[1]]){const b=document.createElement('span');b.textContent=t;r.append(b)}return r}))}}
  for(const e of tags.values())e.live=false;const P=dr||me;
  for(const m of mates.values())if(m.st<2){const d=Math.round(Math.hypot(m.x-P.x,m.z-P.z));tag(m.id,m.x,m.y+(m.st?1.1:m.cr?1.7:2.15),m.z,m.n+(m.st?' needs help, '+m.bl+' s':d>12?' '+d+' m':''),m.st?'#ff8b6e':'#fff')}
  if(g.ph==='prep'&&!sc)SUPPLY.forEach((s,i)=>{const d=Math.round(Math.hypot(s[0]-me.x,s[1]-me.z));if(d>6&&i===0)tag('s'+i,s[0],height(s[0],s[1])+3.6,s[1],'Supplies '+d+' m','#bfe3b4')});
  if(g.taking||g.ph==='prep'&&g.w===1)tag('flag',FLAG[0],11.2,FLAG[1],g.taking?'Defend the village!':'Protect this flag',g.taking?'#ff8b6e':'#ffe08a');
  for(const f of foes.values())if(f.st!==3&&TYPES[f.t].veh)tag('v'+f.id,f.x,f.y+3.4,f.z,(f.t===4?'Tank ':'Armored vehicle ')+Math.round(Math.hypot(f.x-P.x,f.z-P.z))+' m, '+Math.ceil(net.host?f.hp/TYPES[f.t].hp*100:f.hpk)+'%','#ffb08a');else if(f.st!==3&&f.t===5&&Math.hypot(f.x-P.x,f.z-P.z)<60)tag('v'+f.id,f.x,f.y+.7,f.z,'Enemy drone','#ffb08a');else if(f.st!==3&&f.t<3&&!sc){const m=models.get(f.id);if(m?.la&&now-m.la<1800&&Math.hypot(f.x-P.x,f.z-P.z)>22)tag('e'+f.id,f.x,f.y+2.5,f.z,'▾','#ff5a3c')}
  for(const[k,e]of tags)if(!e.live){e.remove();tags.delete(k)}
  const helper=[...mates.values()].find(m=>m.rv===net.id);
  txt($('tip'),me.st||dr?'':me.rv?'Reviving '+(mates.get(me.rv)?.n||'')+' '+Math.min(100,Math.max(0,Math.round(me.rvT/3*100)))+'%':me.heal?'Bandaging…':me.re?'Reloading…':near.mate?'Hold E to revive '+near.mate.n:me.shop?'':me.hp<50&&me.band?'H: use a bandage':me.blk?'Something is blocking your shot'+(me.cr?'. C: stand up':''):W.mag&&!W.drone&&!me.mag[me.w]&&!me.ammo[me.w]?'Out of ammo. Go to the supplies or pick another weapon':g.ph==='prep'?'B: buy supplies. Enter: start the attack now':atSupply()?'B: buy supplies':'');
  const big=me.st===1?['You are down',helper?helper.n+' is helping you':[...mates.values()].some(m=>m.st===0)?'A friend can revive you. '+Math.ceil(me.bleed)+' s left':'']:me.st===2?['You are out','Back at the village in '+Math.ceil(me.bleed)+' s']:g.ph==='won'?['You held the village!','All '+LAST+' attacks beaten. Enter: keep fighting, it only gets harder']:g.ph==='lost'?['The village has fallen','You reached attack '+g.w+'. Enter: try again']:['',''];
  const bk=big.join('|');if($('big').k!==bk){$('big').k=bk;$('big').textContent=big[0];if(big[1]){const s=document.createElement('small');s.textContent=big[1];$('big').append(s)}}
  while(logs[0]&&now-logs[0][1]>6000)logs.shift();const lt=logs.map(l=>l[0]).join('\n');if($('log').k!==lt){$('log').k=lt;$('log').replaceChildren(...logs.map(l=>{const d=document.createElement('div');d.textContent=l[0];return d}))}
}

// ---------- menus ----------
$('name').value=save('name')||'';$('sens').value=sens;$('vol').value=vol;$('low').checked=low;
$('sens').oninput=e=>save('sens',sens=+e.target.value);$('vol').oninput=e=>{save('vol',vol=+e.target.value);if(master)master.gain.value=vol};$('low').onchange=e=>{low=e.target.checked;save('low',low?'1':'0');quality()};
function begin(m){
  mode=m;name=clean($('name').value);save('name',name);foes.clear();pals.clear();mates.clear();clearBodies();first=true;g=newGame();if(mine.m)scene.remove(mine.m.g);mine.m=outfit(net.slot);if(net.host)restart();else fresh(true);me.safe=true;me.shop=false;
  $('menu').hidden=true;$('hud').hidden=false;$('invite').hidden=m==='solo';$('pcode').textContent=net.code;$('ptitle').textContent=m==='host'?'Your room is open':m==='join'?'You are in':'Paused';$('pmsg').textContent='';
}
function quit(){playing=false;if(document.pointerLockElement)document.exitPointerLock();mode='menu';me.dr=null;net.close();for(const m of mates.values()){scene.remove(m.m.g);if(m.dm)scene.remove(m.dm)}mates.clear();foes.clear();pals.clear();clearBodies();if(mine.m){scene.remove(mine.m.g);mine.m=null}for(const e of tags.values())e.remove();tags.clear();g=newGame();$('menu').hidden=false;$('pause').hidden=true;$('hud').hidden=true}
function pause(){playing=false;keys.clear();fire=me.aim=false;if(mode!=='menu')$('pause').hidden=false}
function play(){wake();$('pmsg').textContent='';const go=()=>{playing=true;$('pause').hidden=true};if(nolock)return go();
  const bad=()=>{if(hadLock)$('pmsg').textContent='Click Play again in a second.';else{nolock=true;go()}};try{const p=$('c').requestPointerLock();if(p?.catch)p.catch(bad)}catch{bad()}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){hadLock=true;playing=true;$('pause').hidden=true}else if(!nolock)pause()});
const busy=b=>{for(const i of['host','solo','join'])$(i).disabled=b};
$('solo').onclick=()=>{begin('solo');$('pause').hidden=false;play()};
$('host').onclick=async()=>{wake();busy(true);$('msg').textContent='Opening a room…';try{await net.hostGame();$('msg').textContent='';begin('host');$('pause').hidden=false}catch(e){net.close();$('msg').textContent=e.message}busy(false)};
$('join').onclick=async()=>{wake();const code=$('code').value.trim().toUpperCase();if(code.length!==5){$('msg').textContent='Type the 5-letter code your friend sees after pressing Host a game.';return}busy(true);$('msg').textContent='Connecting to '+code+'…';try{await net.joinGame(code,clean($('name').value));$('msg').textContent='';begin('join');$('pause').hidden=false}catch(e){$('msg').textContent=e.message}busy(false)};
$('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
$('resume').onclick=play;$('leave').onclick=quit;
$('copy').onclick=()=>{const t=location.protocol.startsWith('http')?location.href.split('#')[0]+'#'+net.code:'Treeline room code: '+net.code;navigator.clipboard?.writeText(t).then(()=>$('pmsg').textContent='Copied: '+t,()=>$('pmsg').textContent=t)};
const fromLink=()=>{const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(c)){$('code').value=c;$('msg').textContent='Invited to room '+c+'. Type your name and press Join friends.'}};fromLink();addEventListener('hashchange',fromLink);
addEventListener('beforeunload',()=>net.close());

// ---------- loop. A worker keeps the host's world running while its tab is in the background ----------
let last=performance.now();
function sim(dt){if(playing)me.safe=false;if(mode==='menu'||(mode==='solo'&&!playing))return;if(net.host)simGame(dt);else g.tm=Math.max(0,g.tm-dt);simMe(dt);simShots(dt)}
let slow=0,tuned=0;
function tune(dt){if(document.hidden||dt>.2)return;tuned+=dt;if(tuned<6||auto<.4)return;slow+=((dt>1/38?1:0)-slow)*dt*.5;if(slow>.75){auto*=.6;slow=0;tuned=2;quality()}}
function step(now){const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;for(let r=dt;r>0;r-=.034)sim(Math.min(r,.034));netTick(now);return dt}
let hour=15.4;const wantHour=()=>mode==='menu'?17.9:Math.min(18.7,15+g.w*.37);
function frame(now){requestAnimationFrame(frame);try{const dt=step(now);hour=lerp(hour,wantHour(),1-Math.exp(-dt*(mode==='menu'?9:.3)));light(hour,cam.position.x,cam.position.z);view(dt,now);simBodies(dt);flock(now/1000);wave(now/1000);skyU.t.value=now/1000;eye.value.copy(cam.position);peaks.position.set(cam.position.x*.6,0,cam.position.z*.6);updatePlants(scene,cam.position.x,cam.position.z,dt);tune(dt);fx(dt);ren.render(scene,cam);hud(dt,now)}catch(e){console.error(e)}}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),66)'])));w.onmessage=()=>{if(document.hidden)step(performance.now())}}catch{}
window.TL={corpses,hitFoe,sees,view,three:ren,cam,scene,tune:v=>{auto=v;tuned=-1e9;quality()},me,foes,pals,mates,net,keys,info:ren.info,hurt,addFoe,swap,boom,launch,crash,attack,buy,ask,sim,foeRay,muzzle,aimPoint,shots,COVER,get g(){return g},get queue(){return queue},set queue(v){queue=v},set play(v){playing=v},set fire(v){fire=v;fired=false},set hour(v){hour=v},view:()=>[mode,playing]};
// draw one of everything once, so nothing has to be prepared in the middle of a fight
{const tmp=new THREE.Group(),on=lines.map(o=>o.visible);lines.forEach(o=>o.visible=true);scene.add(tmp);view(0,0);eye.value.copy(cam.position);updatePlants(scene,cam.position.x,cam.position.z,0);light(17.9,0,0);
 const f=new THREE.Vector3();cam.getWorldDirection(f);let i=0;const put=o=>{o.position.set(cam.position.x+f.x*9+(i%6-3)*.8,cam.position.y-1,cam.position.z+f.z*9+(i/6|0)*.8);i++;tmp.add(o)};
 for(let c=0;c<4;c++)put(playerModel(c).g);for(let k=0;k<6;k++)put(allyModel(k).g);for(let t=0;t<3;t++)for(let k=0;k<3;k++)put(enemyModel(t,k).g);for(let k=0;k<5;k++)put(weaponModel(k));put(droneModel(0));put(droneModel(1));
 for(const k of['ifv','tank']){const v=vehicleModel(k);put(v.g);put(new THREE.Mesh(v.K.bh,CMAT));put(new THREE.Mesh(v.K.bt,CMAT))}put(new THREE.Mesh(scGeo,scMat));put(new THREE.Mesh(nadeGeo,CMAT));put(new THREE.Mesh(rktGeo,CMAT));
 tmp.traverse(o=>o.frustumCulled=false);ren.render(scene,cam);scene.remove(tmp);lines.forEach((o,k)=>o.visible=on[k])}
if($('msg').textContent==='Loading the battlefield…')$('msg').textContent='';busy(false);last=performance.now();requestAnimationFrame(frame);
},60);   // let the menu appear before the world is built

// Characters and weapons, built from code. Models face +z; their right hand is on -x.
// Every character is one skinned mesh with 13 rigid bones, so a crowd stays cheap to draw.
const PCOL=['#d8652f','#3f8fc4','#d9b13a','#7fae4b'];
let MAT,CMAT,SMAT;
const mesh=(b,sh=true)=>{const m=new THREE.Mesh(b.geo(),CMAT);m.castShadow=sh;m.receiveShadow=true;return m};
const UPA=.285,LOA=.255,THI=.445;
const BONES=[['hips',-1,0,.95,0],['up',0,0,.03,0],['head',1,0,.51,.01],['R',1,-.182,.405,0],['Re',3,0,-UPA,0],['Rh',4,0,-LOA,0],['L',1,.182,.405,0],['Le',6,0,-UPA,0],['Lh',7,0,-LOA,0],['LR',0,-.1,-.02,0],['LRk',9,0,-THI,0],['LL',0,.1,-.02,0],['LLk',11,0,-THI,0]];
const BPOS=[];BONES.forEach(([,p,x,y,z])=>{const q=p<0?[0,0,0]:BPOS[p];BPOS.push([q[0]+x,q[1]+y,q[2]+z])});
const shade=(c,k)=>lin(Array.isArray(c)?c[0]:c).multiplyScalar(k);
class Body extends Build{constructor(){super();this.sk=[]}on(n){const i=BONES.findIndex(b=>b[0]===n);this.bi=i;this.M=mat4(...BPOS[i]);return this}}

function buildBody(o){
  const b=new Body(),k=o.big||1,z=o.zed,sk=o.skin,skD=shade(sk,.74),sh=o.shirt,pa=o.pants,paD=shade(pa,.76),sd=o.seed||1;
  const vary=(c,lo=.88,am=.2,q=0)=>(r,i)=>shade(Array.isArray(c)?c[hash(r*3+i*5+q*2,sd+4)*c.length|0]:c,lo+hash(r*7+i+q,sd)*am);   // a list of colours makes camouflage
  const cloth=o.plaid?(r,i)=>shade((r+i)%2?sh:o.plaid,.86+hash(r+i*3,sd)*.18):vary(sh,.86,.24);
  // a ragged patch lying on a lofted surface: a = angle round the body, y = height
  const at=(rings,y)=>{let i=0;while(i<rings.length-2&&rings[i+1][0]<y)i++;const p=rings[i],q=rings[i+1],t=clamp((y-p[0])/(q[0]-p[0]),0,1);return[lerp(p[1],q[1],t),lerp(p[2],q[2],t),lerp(p[3],q[3],t),lerp(p[4]||0,q[4]||0,t)]};
  const patch=(rings,a,y,r,col,out=.006,n=8,sq=1.2)=>{const v=[],P=(u,h)=>{const s=at(rings,y+h),A=a+u/Math.max(.05,s[0]),S=Math.sin(A),C=Math.cos(A);return[S*(s[0]+out)+s[3],y+h,C*(s[1]+out)+s[2]]};for(let i=0;i<n;i++){const f=j=>{const q=(j%n)/n*6.283,d=r*(.55+hash(j%n+a*9,y*31)*.75);return P(Math.sin(q)*d,Math.cos(q)*d*sq)};v.push(...P(0,0),...f(i),...f(i+1))}b.add(tri(v),ID,col)};
  const wound=(rings,a,y,r)=>{patch(rings,a,y,r*1.35,'#3a1210',.004,9,1.25);patch(rings,a,y,r*.8,'#6b1f18',.008,7);patch(rings,a+.05,y+r*.1,r*.35,'#8d4336',.011,6);patch(rings,a+.03,y-r*1.7,r*.35,'#3a1210',.004,6,3)};
  // ---- head (a little oversized, as in the reference) ----
  b.on('head');b.M.multiply(mat4(0,0,0,1.09,1.07,1.09));
  const gaunt=z?.93:1,hr=[[-.014,.03,.036,.036],[.012,.05,.058,.026],[.045,.066*gaunt,.078,.016],[.082,.074*gaunt,.089,.007],[.118,.081,.094,.002],[.15,.081,.094,0],[.186,.083,.0985,-.004],[.226,.077,.094,-.007],[.258,.056,.071,-.011],[.275,.02,.026,-.014]];
  b.loft(hr,(r,i)=>shade(sk,(r<2?.84:r===2&&(i<3||i>8)?.93:r===3&&(i===2||i===9)?(z?.72:.9):r>6?1:.96)+hash(r*5+i,sd)*.07),12,ID,.9);
  b.loft([[-.1,.055,.057,-.006],[-.03,.05,.053,-.006],[.03,.052,.056,-.003]],(r,i)=>shade(sk,.72+hash(r,i)*.12),9);
  b.add(tri([0,.163,.092,-.012,.112,.093,0,.121,.121, 0,.163,.092,0,.121,.121,.012,.112,.093]),ID,shade(sk,1.05)).add(tri([-.017,.112,.09,.017,.112,.09,0,.121,.121,-.017,.112,.09,0,.121,.121,-.012,.128,.095,.017,.112,.09,.012,.128,.095,0,.121,.121]),ID,shade(sk,.86));
  for(const s of[-1,1]){
    b.bev(s*.034,.149,.086,.042,.026,.018,shade(sk,z?.42:.66));b.box(s*.034,.148,.0935,.029,.012,.008,z?'#c9c79c':'#d9d3c7');b.box(s*.033,.148,.0975,.0115,.0125,.004,z?'#7b1c14':'#2b2119');
    b.box(s*.034,.1575,.0945,.036,.008,.012,shade(sk,z?.5:.8),0,.2,s*.1);b.box(s*.035,.1405,.094,.032,.005,.008,shade(sk,.78));
    b.bev(s*.036,.1705,.093,.045,.0135,.02,z?shade(sk,.62):o.brow||o.hair||'#33241a',s*.12,.1,s*(z?.3:.16));
    b.bev(s*.0835,.138,-.012,.018,.05,.034,shade(sk,.9),s*.3)}
  if(z){b.bev(0,.063,.081,.058,.04,.022,'#260a08');for(let i=-2;i<=2;i++){b.box(i*.0105,.078,.091+(.004-Math.abs(i)*.002),.0085,.011,.005,'#bdb58c',i*.12);b.box(i*.0105,.05,.09+(.003-Math.abs(i)*.002),.0085,.009,.005,'#aaa27c',i*.12)}
    wound(hr,sd%2?.9:-.9,.105,.024);wound(hr,sd%3?-.7:.6,.2,.02);patch(hr,-.35,.025,.025,'#3a1210',.004)}
  else{b.box(0,.0745,.0945,.046,.0065,.01,shade('#8c5546',.9));b.box(0,.067,.0935,.036,.008,.011,shade(sk,.9));b.bev(0,.022,.083,.036,.026,.014,shade(sk,.98))}
  const shell=(g,y0,y1,col,skip=()=>false)=>{const j=b.j;b.j=.05;b.loft(hr.map(r=>[r[0]+(r[0]>.2?g*.8:0),r[1]+g,r[2]+g,r[3]]),(r,i)=>hr[r][0]<y0-.001||hr[r+1][0]>y1+.001||skip(r,i)?null:typeof col==='function'?col(r,i):col,12,ID,.9,false);b.j=j};
  const front=(i,w)=>i<=w||i>=12-w,covered=o.helmet||o.cap||o.beanie;
  const lock=(x,y,Z,l,w,ry,rx,c)=>b.loft([[0,w,w*.5,0],[l*.5,w*.85,w*.45,.006],[l,.003,.003,.022]],c,5,mat4(x,y,Z,1,1,1,ry,rx,0));        // one clump of hair
  if(o.hair){const h=o.hair,c=(r,i)=>shade(h,.78+hash(r*3+i,7)*.45),top=covered?.19:.3;shell(.01,.045,top,c,(r,i)=>r<7&&front(i,r<6?3:2));
    if(!covered){for(let i=0;i<13;i++){const a=(i-6)*.3,q=hash(i,sd);lock(Math.sin(a)*.062,.236+Math.cos(a*1.2)*.012,.035+Math.cos(a)*.03-(i%2)*.035,.062+q*.03,.019,a*.9+(q-.5)*.5,.75+q*.5,shade(h,.85+q*.5))}for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.33;lock(Math.sin(a)*.085,.17+hash(i,3)*.05,Math.cos(a)*.1-.006,.07,.02,a,2.5,shade(h,.75+hash(i,9)*.4))}}
    if(o.long)b.loft([[-.06,.07,.028,-.07],[.06,.09,.045,-.058],[.18,.09,.05,-.04]],c,9)}
  if(o.beard){const B=o.beard;shell(.013,-.02,.083,(r,i)=>shade(B,.78+hash(r+i*2,3)*.45),(r,i)=>i>4&&i<8);for(let i=0;i<9;i++){const a=(i-4)*.28,q=hash(i,5);lock(Math.sin(a)*.055,.03+Math.abs(a)*.02,.03+Math.cos(a)*.052,.052+q*.022,.017,a,2.75,shade(B,.8+q*.45))}for(const s of[-1,1])b.bev(s*.017,.087,.099,.036,.013,.014,shade(B,.95),s*.3,0,s*-.25)}
  if(o.mask){shell(.011,-.02,.119,vary(o.mask,.84,.3));b.add(tri([0,.132,.106,-.036,.09,.1,0,.1,.138,0,.132,.106,0,.1,.138,.036,.09,.1,-.036,.09,.1,.036,.09,.1,0,.1,.138,-.036,.09,.1,0,.03,.1,.036,.09,.1]),ID,shade(o.mask,1.12));b.j=.1;b.loft([[-.1,.074,.074,-.006],[-.04,.07,.076,.0],[.02,.064,.078,.012]],vary(o.mask,.75,.25),10,ID,.9,false);b.j=0}
  if(o.helmet){const H=o.helmet;b.j=.03;b.loft([[.168,.103,.118,-.007],[.2,.106,.121,-.008],[.24,.099,.113,-.01],[.277,.076,.089,-.012],[.3,.04,.05,-.013],[.306,.008,.01,-.013]],vary(H,.82,.28),12,ID,.92);b.j=0;b.loft([[.158,.112,.136,.0],[.176,.107,.124,-.004]],shade(H,.72),12,ID,.92,false);
    b.bev(0,.232,.108,.046,.044,.02,shade(H,.6),0,-.2);b.bev(0,.262,-.105,.09,.05,.03,shade(H,.7),0,.4);for(const s of[-1,1]){b.box(s*.1,.19,-.01,.014,.022,.1,shade(H,.65));b.box(s*.085,.085,.02,.007,.16,.016,'#3a3428',0,.25,s*-.18)}b.bev(0,-.008,.066,.05,.02,.03,'#3a3428')}
  if(o.cap){const H=o.cap;b.j=.03;b.loft([[.176,.092,.107,-.005],[.215,.092,.106,-.007],[.255,.075,.088,-.01],[.283,.034,.042,-.012],[.288,.006,.006,-.012]],vary(H,.84,.26),12,ID,.92);b.j=0;for(let i=0;i<5;i++){const x=(i-2)*.033,c=.012*(1-(i-2)**2/4);b.box(x,.183+c,.145-(i-2)**2*.005,.035,.009,.088,shade(H,.7+i%2*.08),0,.16,-(i-2)*.13)}b.bev(0,.226,.1,.05,.034,.01,shade(H,1.35),0,-.15)}
  if(o.beanie){const H=o.beanie;b.j=.05;b.loft([[.168,.094,.109,-.005],[.186,.099,.114,-.005],[.212,.097,.112,-.006]],(r,i)=>shade(H,.68+i%2*.12),12,ID,.92,false);b.loft([[.206,.093,.107,-.007],[.25,.081,.093,-.012],[.285,.05,.058,-.018],[.3,.012,.014,-.022]],vary(H,.88,.26),12,ID,.92);b.j=0}
  if(o.glasses)for(const s of[-1,1]){for(const[x,y,w,h]of[[0,.018,.05,.006],[0,-.016,.05,.006],[-.024,0,.006,.038],[.024,0,.006,.038]])b.box(s*.035+x,.15+y,.108,w,h,.007,'#141517');b.box(s*.035,.15,.106,.044,.03,.002,'#7e98a3');b.box(s*.08,.156,.05,.004,.008,.112,'#141517')}
  if(o.goggles){const y=o.goggles;b.loft([[y,.097,.113,-.004],[y+.02,.098,.114,-.005]],'#3a3428',12,ID,.92,false);for(const s of[-1,1]){b.cyl(s*.036,y+.012,.116,.031,.034,.03,'#26282a',9,1,Math.PI/2);b.cyl(s*.036,y+.012,.132,.025,.025,.006,'#8c6a35',9,1,Math.PI/2)}}
  // ---- chest: sloping shoulders that run into the arms ----
  b.on('up');const w=k,tor=[[-.05,.137*w,.097*w,0],[.03,.128*w,.091*w,.003],[.11,.135*w,.097*w,.005],[.2,.155*w,.109*w,.007],[.28,.176*w,.119*w,.006],[.345,.19*w,.115*w,.0],[.395,.192*w,.1*w,-.006],[.432,.148*w,.086*w,-.009],[.472,.07*w,.068,-.008]];
  b.j=.055;b.loft(tor,cloth,12,ID,.84);b.j=0;
  if(o.collar!==0)b.loft([[.445,.088,.078,-.006],[.5,.07,.072,.004]],shade(sh,.72),10,ID,.92,false);
  if(o.hood){b.j=.08;b.loft([[.36,.1,.045,-.105],[.42,.135,.07,-.085],[.49,.12,.066,-.07],[.53,.075,.04,-.075]],vary(sh,.76,.22),10,ID,.85);b.loft([[.43,.115,.09,.005],[.475,.1,.092,.012],[.5,.08,.08,.008]],vary(sh,.8,.2),10,ID,.9,false);b.j=0;for(const s of[-1,1])b.box(s*.03,.38,.113,.007,.12,.007,'#cbc4b2',0,-.12)}
  const over=(g,y0,y1,col,gap,dz=.004)=>{const R=tor.map(r=>[r[0],r[1]+g,r[2]+g+dz,r[3]]);b.j=.05;b.loft(R,(r,i)=>tor[r][0]<y0-.001||tor[r+1][0]>y1+.001||gap(r,i)?null:col(r,i),12,ID,.84,false);b.j=0;return R};
  if(o.jacket){const c=vary(o.jacket,.82,.26);over(.018,-.06,.446,c,(r,i)=>i===0||i===11&&r<8&&0);b.loft([[-.13,.166*w,.124*w,0],[-.04,.158*w,.117*w,0]],(r,i)=>i===0?null:c(r,i),12,ID,.84,false);for(const s of[-1,1]){b.box(s*.047,.2,.131*w,.02,.4,.012,shade(o.jacket,.65),s*.1,-.03);b.add(tri([s*.03,.44,.095,s*.1,.45,.06,s*.055,.33,.132]),ID,shade(o.jacket,1.15));b.bev(s*.1,.07,.118*w,.075,.075,.016,shade(o.jacket,.8),s*.3);b.bev(s*.095,.28,.128*w,.07,.07,.016,shade(o.jacket,.82),s*.25)}b.loft([[.44,.1,.09,-.012],[.51,.092,.09,-.02]],(r,i)=>i<2||i>10?null:shade(o.jacket,.9),12,ID,.92,false)}
  if(o.vest){const v=o.vest,V=over(.023,.02,.412,vary(v,.84,.2),(r,i)=>r>4&&(i===3||i===2||i===8||i===9)||r>5&&!(i===1||i===10||i===4||i===7||i===5||i===6));
    b.bev(0,.225,.137*w,.2*w,.25,.034,shade(v,.95),0,-.03);b.bev(0,.225,-.128*w,.21*w,.27,.03,shade(v,.85));
    for(const s of[-1,1]){b.loft([[-.03,.036*w,.105,0],[.004,.042*w,.112,0],[.02,.032*w,.09,0]],shade(v,.78),8,mat4(s*.098*w,.425,-.004,1,1,1,0,0,s*-.42),.6);
      if(o.pad){b.j=.06;b.loft([[-.055,.05,.082,0],[-.02,.064,.092,0],[.02,.056,.082,0],[.042,.03,.05,0]],vary(o.pad,.86,.26),9,mat4(s*.196*w,.415,-.002,1,1,1,0,0,s*-.62),.7);b.j=0;b.box(s*.226*w,.392,-.002,.012,.02,.15,shade(o.pad,.6),0,0,s*-.55)}
      for(const y of[.13,.06])b.box(s*.158*w,y+.02,.0,.012,.028,.2*w,shade(v,.6))}
    for(const[x,y,W,H,D]of[[-.072,.115,.056,.1,.04],[-.012,.115,.056,.1,.04],[.048,.115,.056,.1,.04],[.112,.1,.062,.09,.05],[-.13,.11,.05,.08,.05],[.06,.262,.085,.066,.026]]){const a=x/(.17*w),Z=.152*w-x*x*1.2;b.bev(x*w,y,Z,W,H,D,shade(v,.92+hash(x,y)*.2),a*.7);b.box(x*w,y+H*.27,Z+D*.44,W*.94,H*.3,.012,shade(v,.7),a*.7);b.box(x*w,y+H*.14,Z+D*.56,.011,.018,.006,'#22221e',a*.7)}
    b.bev(-.07,.27,.158*w,.045,.1,.03,'#23251f');b.cyl(-.055,.345,.155*w,.005,.005,.09,'#17181a',5);b.box(.06,.325,.157*w,.07,.022,.008,'#a59d84')}
  if(o.rig){const v=o.rig;b.loft([[.135,.17*w,.127*w,.005],[.245,.181*w,.134*w,.007]],(r,i)=>i>3&&i<9?null:shade(v,.8+hash(i,2)*.2),12,ID,.84,false);for(let i=-2;i<=2;i++){const x=i*.062;b.bev(x*w,.185,.15*w-x*x*1.6,.055,.12,.042,shade(v,.9+Math.abs(i)*.08),i*.3);b.box(x*w,.225,.171*w-x*x*1.7,.05,.036,.01,shade(v,.66),i*.3)}}
  if(!o.vest&&!o.hood&&!o.jacket&&!o.plain){b.box(0,.2,.121*w,.014,.38,.008,shade(sh,.62),0,-.03);for(let i=0;i<4;i++)b.box(0,.07+i*.09,.127*w-(i===0?.012:0),.012,.012,.005,'#bdb6a2')}
  if(o.tie){b.add(tri([-.014,.44,.092,.014,.44,.092,0,.41,.112,-.014,.415,.108,.014,.415,.108,.022,.13,.124,-.014,.415,.108,.022,.13,.124,-.018,.15,.124,.022,.13,.124,-.018,.15,.124,.004,.1,.118]),ID,o.tie)}
  if(o.braces)for(const s of[-1,1]){b.box(s*.07,.2,.121*w,.026,.42,.008,o.braces,s*.2,-.02);b.box(s*.07,.2,-.114*w,.026,.42,.008,o.braces)}
  if(o.scarf){b.j=.12;b.loft([[.43,.1,.096,.0],[.465,.108,.106,.006],[.505,.084,.09,.01]],vary(o.scarf,.8,.36),11,ID,.92);b.j=0;b.add(tri([-.07,.45,.1,.07,.45,.1,.0,.31,.142]),ID,shade(o.scarf,.95))}
  if(o.strap)for(const s of[-1,1]){b.box(s*.105*w,.32,.131*w,.032,.22,.012,o.strap,s*.2,-.12,s*.06);b.box(s*.1*w,.437,.02,.034,.012,.2,o.strap,0,-.12,s*-.3);b.box(s*.105*w,.25,.143*w,.04,.024,.01,'#8d8a78',s*.2)}
  if(o.pack){const p=o.pack,pd=shade(p,.76),q=vary(p,.84,.26);b.j=.05;
    b.loft([[.0,.12,.055,-.2],[.03,.15,.085,-.208],[.13,.162,.1,-.214],[.26,.16,.1,-.214],[.35,.146,.088,-.207],[.4,.11,.06,-.198]],q,12,ID,.62);b.loft([[.33,.158,.105,-.21],[.395,.15,.092,-.204],[.43,.1,.06,-.196],[.44,.04,.03,-.196]],vary(p,.68,.2),12,ID,.62);
    b.loft([[.045,.095,.03,-.325],[.07,.112,.046,-.325],[.18,.11,.044,-.322],[.215,.085,.022,-.312]],q,10,ID,.6);b.j=0;b.box(0,.185,-.368,.19,.05,.01,pd,0,-.06);
    for(const s of[-1,1]){b.j=.06;b.loft([[.03,.026,.048,-.21,s*.182],[.08,.036,.058,-.21,s*.184],[.17,.034,.054,-.21,s*.184],[.195,.02,.034,-.21,s*.18]],vary(p,.76,.2),9,ID,.7);b.j=0;b.box(s*.075,.24,-.321,.02,.3,.008,'#2f2b20',0,.04);b.box(s*.075,.33,-.328,.032,.022,.012,'#8d8a78');b.box(s*.075,.2,-.376,.018,.05,.008,'#2f2b20')}
    b.j=.04;b.loft([[-.19,.05,.05,0],[-.175,.062,.062,0],[.175,.062,.062,0],[.19,.05,.05,0]],vary(o.roll||'#857650',.82,.26),10,mat4(0,.495,-.2,1,1,1,0,0,Math.PI/2));b.j=0;for(const x of[-.11,.11])b.cyl(x,.495,-.2,.067,.067,.02,'#2f2b20',10,1,0,Math.PI/2);b.cyl(.197,.25,-.2,.027,.027,.16,'#48606c',9);b.cyl(.197,.342,-.2,.016,.016,.03,'#22272a',7);b.bev(-.19,.27,-.2,.04,.07,.06,shade('#7a5a38',1))}
  if(z&&!o.vest){const q=n=>hash(n,sd*7),A=(q(1)-.5)*2.2;wound(tor,A,.13+q(2)*.14,.045);if(sd%2)for(let i=0;i<3;i++)patch(tor,A,.1+q(2)*.14+i*.032,.032,'#a89d78',.012,6,.16);wound(tor,A>0?-.8+q(3)*.4:.4+q(3)*.4,.3+q(4)*.06,.022+q(5)*.02);wound(tor,2.7,.25,.05);patch(tor,(q(6)-.5)*1.5,.03,.05,'#3a1210',.005,9,1.5)}else if(z)patch(tor,.2,.4,.03,'#3a1210',.03);
  // ---- hips ----
  b.on('hips');const hp=[[-.13,.1*w,.088*w,0],[-.08,.142*w,.108*w,-.003],[-.02,.148*w,.108*w,-.002],[.04,.137*w,.098*w,0]];b.j=.05;b.loft(hp,vary(pa,.82,.22),12,ID,.84);b.j=0;
  b.loft([[-.002,.151*w,.113*w,-.001],[.034,.147*w,.11*w,0]],'#2b2419',12,ID,.84,false);b.bev(0,.016,.114*w,.046,.036,.012,'#948a66');
  if(o.gear){for(const[x,Z,q]of[[.13,.07,.8],[.155,-.02,1.57],[-.105,-.095,2.6],[.05,-.12,3.1],[-.075,.105,-.4]]){b.bev(x,-.018,Z,.066,.086,.046,shade(o.gear,.85+Math.abs(x)),q);b.box(x+Math.sin(q)*.022,.006,Z+Math.cos(q)*.022,.06,.026,.008,shade(o.gear,.62),q)}}
  if(!o.vest&&!o.jacket&&!o.tuck){b.j=.09;b.loft([[-.085-(z?.02:0),.153*w,.117*w,-.002],[-.03,.154*w,.115*w,-.001],[.045,.143*w,.103*w,0]],z?(r,i)=>r===0&&hash(i,sd)>.55?null:cloth(r+9,i):(r,i)=>cloth(r+9,i),12,ID,.84,false);b.j=0}
  // ---- arms ----
  for(const[S,s]of[['R',-1],['L',1]]){const bare=o.bare||(z&&s===(sd%2?1:-1)),slv=o.jacket||sh,a=k>1?1.35:1,cs=o.jacket?vary(slv,.82,.26,s):(r,i)=>cloth(r+4,i+s);b.on(S);
    const ua=[[-UPA-.014,.04*a,.042*a,0],[-.2,.047*a,.05*a,0],[-.11,.054*a,.058*a,.001],[-.04,.059*a,.066*a,0,s*-.002],[.0,.052*a,.062*a,0,s*-.009],[.022,.034*a,.044*a,0,s*-.02],[.03,.01,.012,0,s*-.028]];
    b.j=.07;b.loft(ua,bare?(r,i)=>r>1?cs(r,i):shade(sk,.86+hash(r+i,s+4)*.16):cs,10,ID,.94);if(bare)b.loft([[-.225,.057*a,.061*a,0],[-.13,.06*a,.064*a,0]],z?(r,i)=>hash(i,sd+s)>.4?cs(1,i):null:cs,10,ID,.94,false);
    if(o.band)b.loft([[-.155,.063*a,.067*a,.001],[-.095,.066*a,.071*a,.001]],(r,i)=>shade(o.band,.9+hash(i,s)*.15),10,ID,.94,false);
    b.on(S+'e');const long=(o.longs||o.jacket)&&!bare,fa=[[-LOA,.028*a,.03*a,0],[-.19,.034*a,.037*a,.002],[-.1,.045*a,.048*a,.003],[-.03,.046*a,.048*a,0],[.024,.038*a,.04*a,0]];
    b.loft(fa,long?(r,i)=>cs(r+6,i):(r,i)=>r>2&&!bare?cs(r,i):shade(sk,.84+hash(r+i*2,s+8)*.16),10,ID,.94);
    if(long)b.loft([[-LOA-.004,.037*a,.039*a,0],[-LOA+.035,.041*a,.043*a,0]],shade(slv,.7),10,ID,.94);else if(!bare)b.loft([[-.075,.055*a,.057*a,.002],[-.045,.06*a,.062*a,.001],[-.012,.054*a,.056*a,0]],shade(slv,.76),10,ID,.94);b.j=0;
    if(z)wound(fa,s*.9,-.12,.026);if(o.watch&&s>0)b.bev(.03,-LOA+.03,0,.014,.03,.034,'#1c1e20');
    // hand: palm, four curled fingers, thumb. Palm looks towards the body when the arm hangs.
    b.on(S+'h');const h=o.glove||sk,hc=q=>shade(h,.84+q*.16);b.loft([[-.082,.034,.017,.002],[-.05,.04,.021,.0],[-.012,.032,.023,0],[.012,.028,.028,0]],(r,i)=>hc(hash(r,i)),9,ID,.75);
    for(let i=0;i<4;i++){const x=(-.0285+i*.019)*s*-1;let y=-.078,Z=.002;[[.036,.3],[.03,1.35],[.022,2.3]].forEach(([l,A],j)=>{l*=[.9,1.05,1,.85][i];const c=Math.cos(A),n=Math.sin(A);b.bev(x,y-c*l/2,Z+n*l/2,.0185,l+.012,.0205-j*.001,hc((i%2)*.6+j*.2),0,-A);y-=c*l;Z+=n*l})}      // fingers half closed, so they can hold things
    b.bev(s*.041,-.036,.014,.021,.044,.024,hc(.9),0,-.5,s*.4);b.bev(s*.043,-.068,.036,.018,.036,.02,hc(.5),0,-.9,s*-.15);if(o.glove)b.loft([[.0,.034,.034,0],[.022,.037,.037,0]],shade(h,.62),9,ID,.9,false)}
  // ---- legs ----
  for(const[S,s]of[['LR',-1],['LL',1]]){const a=k>1?1.22:1.08;b.on(S);
    const th=[[-THI-.012,.054*a,.058*a,.004],[-.38,.057*a,.063*a,.005],[-.28,.066*a,.073*a,.004],[-.15,.077*a,.088*a,.001],[-.05,.083*a,.097*a,-.003],[.03,.07*a,.086*a,-.004]];b.j=.06;b.loft(th,vary(pa,.82,.24,s),11,ID,.92);b.j=0;
    if(o.gear||o.cargo){b.bev(s*.078*a,-.22,.004,.036,.13,.1,paD);b.box(s*.096*a,-.178,.004,.008,.04,.104,shade(pa,.62))}
    if(o.gear&&s<0){b.loft([[-.15,.083*a,.094*a,.001],[-.125,.085*a,.096*a,0]],'#2b271d',11,ID,.92,false);b.bev(-.098*a,-.1,.012,.036,.17,.07,'#25231d');b.bev(-.1*a,.0,.0,.028,.06,.045,'#17181a',0,.3)}
    b.on(S+'k');const sn=[[-.36,.044*a,.049*a,-.008],[-.3,.055*a,.061*a,-.01],[-.24,.052*a,.06*a,-.013],[-.13,.058*a,.07*a,-.014],[-.05,.054*a,.06*a,-.002],[.024,.05*a,.054*a,.004]];b.j=.08;b.loft(sn,z?(r,i)=>r<2&&hash(i+r,sd+s)>.6?shade(sk,.72):vary(pa,.8,.24,s+5)(r,i):vary(pa,.8,.24,s+5),11,ID,.92);b.j=0;
    if(o.knee){b.loft([[-.085,.036,.014,.052],[-.05,.05,.022,.054],[.01,.053,.026,.056],[.045,.036,.014,.05]],vary(o.knee,.85,.3),9,ID,.75);b.loft([[-.075,.059*a,.066*a,-.004],[-.06,.059*a,.066*a,-.004]],'#201e19',11,ID,.92,false)}else if(z&&s>0)wound(sn,.2,-.05,.035);else patch(sn,.1,-.03,.035,paD,.004);
    const bt=o.boot||'#3a2d22',bc=vary(bt,.84,.28,s);b.loft([[-.43,.046,.058,-.006],[-.36,.05,.057,-.01],[-.29,.057,.063,-.012],[-.262,.06,.066,-.012]],bc,10,ID,.9);b.loft([[-.474,.046,.128,.046],[-.45,.05,.13,.045],[-.42,.046,.108,.034],[-.392,.04,.07,.01],[-.37,.034,.045,-.004]],bc,11,ID,.74);b.loft([[-.492,.052,.136,.045],[-.468,.052,.135,.045]],'#191613',11,ID,.74);b.bev(0,-.452,.142,.07,.04,.05,shade(bt,.72));
    for(let i=0;i<4;i++)b.box(0,-.405+i*.032,.072-i*.008-(i?.012:0),.044,.006,.008,'#94876a',0,-.3);b.bev(0,-.268,-.012,.122,.022,.134,shade(bt,.62))}
  const g=b.geo();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.9);return g;
}
const bodyCache=new Map();
function human(o){
  const key=JSON.stringify(o);let geo=bodyCache.get(key);if(!geo)bodyCache.set(key,geo=buildBody(o));
  const bones=BONES.map(([n,,x,y,z])=>{const q=new THREE.Bone();q.name=n;q.position.set(x,y,z);return q}),g=new THREE.Group(),m={g,ph:Math.random()*6,hold:0};
  BONES.forEach(([n,p],i)=>{m[n]=bones[i];if(p>=0)bones[p].add(bones[i])});
  const s=new THREE.SkinnedMesh(geo,SMAT);s.add(bones[0]);s.bind(new THREE.Skeleton(bones));s.castShadow=s.receiveShadow=true;g.add(s);g.scale.setScalar(o.size||1);m.skin=s;return m;
}
const UA=['#6d7048','#87855a','#4f5638','#7b6b48'],RU=['#4a5240','#5b6450','#3b4335','#68684f'];      // woodland mixes for the two sides
const PLOOK=[
  {skin:'#c98f68',helmet:'#666b47',mask:'#2f3329',hair:'#3a2a1e',glasses:1,pad:'#7a7650',pack:'#646842',knee:'#33352b'},
  {skin:'#b98461',helmet:'#7d7a55',beard:'#5a3a26',hair:'#5a3a26',goggles:.225,pack:'#70694a',knee:'#33352b'},
  {skin:'#c08e6b',cap:'#666b47',beard:'#2b2030',hair:'#2f2438',scarf:'#5c6440',pack:'#5a5f40'},
  {skin:'#a97450',beanie:'#474c36',hair:'#1f1814',glasses:1,pad:'#6d6a48',pack:'#646842',knee:'#33352b'}];
const kit={shirt:UA,pants:UA,vest:'#5f6240',longs:1,glove:'#3d3a2f',gear:'#55573a',strap:'#3a3a2b',boot:'#6a5438',cargo:1,band:'#e7c12c'};
const playerModel=c=>human({...kit,...PLOOK[c],seed:c+11});
const allyModel=id=>human({...kit,...[{skin:'#c98f68',helmet:'#6d7048',hair:'#3a2a1e'},{skin:'#b98461',helmet:'#7d7a55',mask:'#3a3f30',hair:'#2b211a'},{skin:'#d0a07c',helmet:'#5c6342',beard:'#7a5a38',hair:'#6a4c2e'}][id%3],seed:id%3+21,band:id%2?'#3f7ac2':'#e7c12c'});
function enemyModel(t,id){const v=id%3,b={shirt:RU,pants:RU,longs:1,glove:'#26272a',boot:'#241f1c',cargo:1,band:'#b8322a',seed:v+31,skin:['#c79a7c','#b58a6c','#d2a88a'][v]};
  if(t===2)return human({...b,vest:'#3b4236',pad:'#3b4236',helmet:'#454d3e',mask:'#22262a',goggles:.22,knee:'#25282a',size:1.07,big:1.1,gear:'#3b4236'});
  if(t===1)return human({...b,vest:'#2f352e',helmet:'#3b4338',mask:'#1f2326',glasses:1,knee:'#25282a',size:.98});
  return human({...b,vest:'#434a3a',helmet:'#4c5444',pack:v?undefined:'#4b5242',mask:v===1?'#2a2e2c':undefined,beard:v===2?'#4a3626':undefined,hair:'#33281f'})}

// weapons: 0 rifle, 1 machine gun, 2 marksman rifle, 3 anti-tank launcher, 4 drone controller
const WEP=[
  {n:'Rifle',full:'Assault rifle',d:34,rate:.1,auto:1,mag:30,max:210,re:2,sp:.011,kick:.0085,snd:[1200,.16,.6]},
  {n:'Machine gun',full:'Machine gun',d:40,rate:.082,auto:1,mag:100,max:300,re:4.2,sp:.019,kick:.0065,snd:[850,.2,.7],slow:.82},
  {n:'Sniper',full:'Sniper rifle',d:125,rate:.75,mag:10,max:50,re:2.6,sp:.022,ads:.0004,kick:.03,snd:[700,.42,.95],scope:1},
  {n:'Anti-tank',full:'Anti-tank launcher',rate:1,mag:1,max:4,re:2.8,sp:.004,kick:.03,snd:[320,.6,1],rocket:1,slow:.88},
  {n:'Drone',full:'FPV drone',rate:1,mag:6,max:0,re:0,drone:1}];
const GRIP=[[[0,-.055,-.05],[0,.02,.3]],[[0,-.055,-.05],[0,-.02,.22]],[[0,-.05,-.05],[0,.015,.32]],[[0,-.13,.05],[0,-.13,.3]],[[-.13,0,.02],[.13,0,.02]]];
const wgeo={};
function weaponGeo(w){const b=new Build(),M='#33373a',M2='#23262a',ML='#6d7376',W='#7d4b2c',WD='#5f3820';
  if(w===0){b.box(0,.02,.05,.04,.065,.26,M).box(0,.06,.03,.034,.02,.22,M2).extr([[.19,-.005],[.19,.05],[.38,.045],[.38,.0]],.044,'#2b2c2b').box(0,.067,.28,.03,.022,.18,'#2b2c2b').cyl(0,.028,.52,.0095,.0095,.32,M2,7,1,Math.PI/2).cyl(0,.028,.69,.016,.016,.07,M2,7,1,Math.PI/2).box(0,.06,.6,.008,.06,.014,M2).box(0,.092,.06,.034,.034,.1,M2).box(0,.095,.115,.024,.024,.01,'#a4442c').box(.03,.05,.33,.02,.024,.09,M2)
    .extr([[-.075,-.01],[-.02,-.01],[-.045,-.12],[-.09,-.115]],.03,'#2b2c2b').extr([[.075,-.01],[.135,-.01],[.15,-.09],[.185,-.19],[.13,-.215],[.09,-.1]],.026,'#4a3326').box(0,-.03,.02,.008,.007,.07,M2).extr([[-.08,.045],[-.08,.0],[-.3,-.05],[-.33,-.075],[-.33,.035]],.03,'#2b2c2b').box(0,-.02,-.335,.036,.12,.014,M2).box(.024,.035,.1,.02,.008,.014,ML)}
  if(w===1){b.box(0,.02,.06,.055,.085,.34,M).box(0,.07,.04,.05,.02,.3,M2).cyl(0,.03,.55,.014,.014,.66,M2,8,1,Math.PI/2).cyl(0,.03,.9,.022,.017,.09,M2,8,1,Math.PI/2).cyl(0,-.005,.42,.011,.011,.4,M,6,1,Math.PI/2).box(0,.1,.3,.014,.05,.16,M).box(0,.09,.8,.008,.07,.014,M2).extr([[-.075,-.015],[-.02,-.015],[-.045,-.125],[-.09,-.12]],.034,WD).extr([[-.1,.05],[-.1,-.01],[-.16,-.02],[-.36,-.085],[-.38,.045]],.036,W).box(0,-.115,.12,.1,.13,.16,'#4b5238').box(0,-.045,.12,.108,.018,.168,'#383e2a').box(.05,.03,.12,.05,.02,.06,'#b08a3c');for(const s of[-1,1])b.box(s*.045,-.03,.68,.012,.012,.3,ML,s*.12,.18)}
  if(w===2){b.box(0,.02,.05,.038,.065,.28,M).box(0,.058,.03,.032,.018,.24,M2).extr([[.19,-.008],[.19,.05],[.46,.042],[.46,.004]],.042,W).cyl(0,.028,.72,.0095,.0095,.54,M2,7,1,Math.PI/2).cyl(0,.028,1.02,.015,.015,.1,M2,7,1,Math.PI/2).extr([[-.08,.045],[-.08,.01],[-.05,-.1],[-.09,-.11],[-.13,-.03],[-.36,-.085],[-.38,.03],[-.2,.045]],.034,W).box(0,-.03,-.375,.038,.12,.016,M2).box(0,-.06,.1,.024,.1,.075,M2).cyl(0,.12,.04,.021,.021,.26,M2,9,1,Math.PI/2).cyl(0,.12,.19,.03,.025,.07,M2,9,1,Math.PI/2).cyl(0,.12,-.1,.026,.026,.05,M2,9,1,Math.PI/2).box(0,.085,.04,.02,.04,.08,M)}
  if(w===3){b.cyl(0,0,.1,.058,.058,1.05,'#5b6340',10,1,Math.PI/2).cyl(0,0,.64,.075,.07,.1,'#3b4030',10,1,Math.PI/2).cyl(0,0,-.45,.075,.085,.12,'#3b4030',10,1,Math.PI/2).cyl(0,0,.695,.05,.05,.02,'#1b1c1b',10,1,Math.PI/2).box(0,-.1,.05,.03,.14,.05,M2).box(0,-.1,.3,.03,.12,.045,M2).box(0,-.06,-.12,.05,.05,.2,'#2e3029').box(-.075,.05,.18,.05,.08,.16,M2).cyl(-.075,.06,.27,.02,.02,.03,'#7e98a3',8,1,Math.PI/2).box(0,.0,-.1,.12,.02,.14,'#d6bd3a')}
  if(w===4){b.bev(0,0,0,.24,.05,.15,'#2a2d30').box(0,.075,.05,.19,.12,.015,'#1a1c1e',0,-.35).box(0,.077,.043,.17,.1,.01,'#5c8b93',0,-.35);for(const s of[-1,1]){b.cyl(s*.07,.045,-.02,.008,.008,.05,ML,6);b.cyl(s*.07,.07,-.02,.014,.012,.014,M2,7);b.cyl(s*.1,.12,.07,.005,.005,.2,M2,5)}}
  return b.geo()}
function weaponModel(w){const m=new THREE.Mesh(wgeo[w]??=weaponGeo(w),CMAT);m.castShadow=true;return m}
const TANK={};
function vehicleModel(kind){const g=new THREE.Group(),K=TANK[kind]??={h:tankHull(kind),t:tankTurret(kind),bh:tankHull(kind,1),bt:tankTurret(kind,1)},h=new THREE.Mesh(K.h,CMAT),t=new THREE.Mesh(K.t,CMAT);h.castShadow=t.castShadow=h.receiveShadow=t.receiveShadow=true;g.add(h,t);return{g,h,t,K}}
let dgeo,rotor;
function droneModel(enemy){const g=new THREE.Group();if(!dgeo){const mk=c=>{const b=new Build();b.bev(0,0,0,.2,.1,.36,'#26292c').box(0,.07,-.02,.12,.06,.22,'#3a3d40').box(0,.02,.2,.09,.08,.06,'#16181a').cyl(0,.02,.24,.03,.03,.03,'#5c8b93',7,1,Math.PI/2);for(const s of[-1,1])for(const t of[-1,1]){b.box(s*.17,.01,t*.17,.42,.03,.045,'#2e3134',s*t*-.785);b.cyl(s*.32,.05,t*.32,.045,.045,.08,'#6d7376',7)}b.cyl(0,-.1,.04,.05,.05,.36,'#5b6340',8,1,Math.PI/2);b.cyl(0,-.1,.26,.01,.05,.12,'#8a6a2c',8,1,Math.PI/2);b.box(0,.105,-.04,.13,.012,.05,c);return b.geo()};dgeo=[mk('#e7c12c'),mk('#b8322a')];const r=new Build();r.box(0,0,0,.36,.008,.035,'#1b1d1f').box(0,.0,0,.035,.008,.36,'#1b1d1f');rotor=r.geo()}
  const m=new THREE.Mesh(dgeo[enemy?1:0],CMAT);m.castShadow=true;g.add(m);const r=[];for(const s of[-1,1])for(const t of[-1,1]){const q=new THREE.Mesh(rotor,CMAT);q.position.set(s*.32,.1,t*.32);g.add(q);r.push(q)}g.r=r;g.scale.setScalar(enemy?1.35:1);return g}

// ---- posing ----
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_d=new THREE.Vector3(),DOWN=new THREE.Vector3(0,-1,0),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion();
function reach(m,S,target,px,py,pz){                // bend the arm so the wrist lands on target (chest space)
  const s=m[S].position;_a.copy(target).sub(s);let d=_a.length();const mx=UPA+LOA-.004;if(d>mx){_a.multiplyScalar(mx/d);d=mx}d=Math.max(d,.12);
  const c=(UPA*UPA+d*d-LOA*LOA)/(2*UPA*d),A=Math.acos(clamp(c,-1,1));_b.copy(_a).normalize();_c.set(px,py,pz);_c.addScaledVector(_b,-_c.dot(_b)).normalize();
  _d.copy(_b).multiplyScalar(Math.cos(A)*UPA).addScaledVector(_c,Math.sin(A)*UPA);_q1.setFromUnitVectors(DOWN,_c.copy(_d).normalize());m[S].quaternion.copy(_q1);
  _c.copy(_a).sub(_d).normalize();_q2.setFromUnitVectors(DOWN,_c);m[S+'e'].quaternion.copy(_q1.invert()).multiply(_q2)}
const quat=(x,y,z)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x),new THREE.Vector3(...y),new THREE.Vector3(...z)));
// how each hand sits on a gun (right: round the grip, left: under the fore-end or round the other hand) and where the palm is
const HOLD={R:quat([0,-1,0],[0,0,-1],[1,0,0]).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-.25))),L:quat([0,0,1],[.94,-.34,0],[.34,.94,0]),LP:quat([0,1,0],[.3,0,-.954],[-.954,0,-.3])},PALM=new THREE.Vector3(0,-.066,.03);
function grip(m,S,w,pt,q,px,py,pz){             // put the palm on a point of the weapon and close the hand round it
  const Q=_q3.copy(w.quaternion).multiply(q);_gp.fromArray(pt).applyMatrix4(w.matrix).sub(_gf.copy(PALM).applyQuaternion(Q));reach(m,S,_gp,px,py,pz);
  _q1.copy(m[S].quaternion).multiply(m[S+'e'].quaternion).invert();m[S+'h'].quaternion.copy(_q1.multiply(Q))}
const _q3=new THREE.Quaternion(),_gp=new THREE.Vector3(),_gf=new THREE.Vector3();
function walk(m,v,dt,limp=0){                       // legs, hips and loose arm swing
  const run=clamp((v-4.3)/2,0,1),k=Math.min(1,v/3.4);m.ph+=dt*(v<.1?0:3+v*1.35);const s=Math.sin(m.ph),c=Math.cos(m.ph),A=k*(.5+run*.35);
  m.hips.position.y=.95-k*(.02+run*.03)+Math.abs(c)*k*(.025+run*.03);m.hips.rotation.set(run*.12*k,s*.1*k,0);
  m.LR.rotation.set(-s*A-.04-run*.15*k,0,.015);m.LL.rotation.set(s*A*(1-limp)-.04-run*.15*k,0,-.015);
  const bend=p=>.07+k*(.18+Math.max(0,p)*(.75+run*.75));m.LRk.rotation.set(bend(c),0,0);m.LLk.rotation.set(bend(-c)*(1-limp*.6),0,0);
  m.up.rotation.set(run*.16*k+.02,-s*.14*k,0);m.head.rotation.set(-run*.16*k,s*.08*k,0);
  m.R.rotation.set(s*A*.85+.1,0,-.17);m.L.rotation.set(-s*A*.85+.04,0,.15);m.Re.rotation.set(-.36-k*.25-run*.75,0,.1);m.Le.rotation.set(-.28-k*.3-run*.75,0,-.1);if(v<.1){m.hips.rotation.z=.025;m.up.rotation.set(.05,.05,-.045);m.head.rotation.set(-.03,-.08,.02);m.LL.rotation.set(-.12,.2,.07);m.LLk.rotation.x=.16;m.LR.rotation.set(-.02,-.12,-.055);m.LRk.rotation.x=.03}m.Rh.rotation.set(-.12,1.25,.08,'YXZ');m.Lh.rotation.set(-.12,-1.25,-.08,'YXZ')}

// ---- ragdoll: 15 points joined by sticks, which then steer the bones ----
const RP=[['hips',0],['head',0],['head',.21],['R',0],['Re',0],['Rh',-.06],['LR',0],['LRk',0],['LRk',-.43],['L',0],['Le',0],['Lh',-.06],['LL',0],['LLk',0],['LLk',-.43]];
const RR=[.12,.1,.11,.09,.055,.05,.1,.065,.06,.09,.055,.05,.1,.065,.06];
const STICK=[[0,1],[0,3],[0,9],[1,3],[1,9],[3,9],[0,6],[0,12],[6,12],[3,6],[9,12],[3,12],[9,6],[1,6],[1,12],[1,2],[3,4],[4,5],[9,10],[10,11],[6,7],[7,8],[12,13],[13,14]];
const LIMIT=[[2,3,.21],[2,9,.21],[2,0,.62],[3,5,.24],[9,11,.24],[6,8,.42],[12,14,.42],[7,13,.13],[8,14,.14],[4,0,.2],[10,0,.2],[5,0,.17],[11,0,.17]];
const _m=new THREE.Matrix4(),_x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3(),_w=new THREE.Vector3();
const QH=new THREE.Quaternion(),QU=new THREE.Quaternion(),QT=new THREE.Quaternion(),QL=new THREE.Quaternion();
const floorAt=(x,z)=>{const g=height(x,z);for(const o of grid[gi(z)*GN+gi(x)])if(!o.r&&o.y0>=3&&x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1)return g+.13;return g+(roadD(x,z)<3.6?.05:0)};
class Ragdoll{
  constructor(m,vx,vz,head,hit=1){
    this.m=m;m.g.updateMatrixWorld(true);this.s=m.g.scale.x;this.t=0;this.acc=0;this.still=0;this.sleep=false;
    this.p=RP.map(([n,o])=>{const v=new THREE.Vector3(0,o,0).applyMatrix4(m[n].matrixWorld);v.o=v.clone();return v});
    this.len=STICK.map(([a,b])=>this.p[a].distanceTo(this.p[b]));const sp=Math.hypot(vx,vz)||.01,h=1/60,tw=(Math.random()-.5)*2.2,nx=-vz/sp,nz=vx/sp;
    this.p.forEach((p,i)=>{const up=(p.y-this.p[0].y)*1.1,k=i===2&&head?2.1:i===1||i===2?1.25:[3,9].includes(i)?1.15:i===0?.75:[8,14].includes(i)?.1:.6,sd=i>=9?1:i>=3?-1:0;
      p.o.x-=(vx*k+nx*tw*sd*.6+(Math.random()-.5)*.7)*h;p.o.z-=(vz*k+nz*tw*sd*.6+(Math.random()-.5)*.7)*h;p.o.y-=((head?.8:.35)*hit+up*.3+(Math.random()-.5)*.5)*h})}
  kick(x,y,z,f){let b=null,bd=.5;for(const p of this.p){const d=Math.hypot(p.x-x,p.y-y,p.z-z);if(d<bd){bd=d;b=p}}if(b){b.o.x-=f.x/60;b.o.y-=f.y/60;b.o.z-=f.z/60;this.sleep=false;this.still=0;this.t=Math.min(this.t,5)}}
  step(){const P=this.p,q={x:0,z:0};let mv=0;
    for(let i=0;i<15;i++){const p=P[i],o=p.o,vx=(p.x-o.x)*.992,vy=(p.y-o.y)*.996,vz=(p.z-o.z)*.992;o.copy(p);p.x+=clamp(vx,-.3,.3);p.y+=clamp(vy,-.3,.3)-9.8/3600;p.z+=clamp(vz,-.3,.3)}
    for(let it=0;it<9;it++){
      for(let k=0;k<STICK.length;k++){const a=P[STICK[k][0]],b=P[STICK[k][1]],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||1e-4,f=(d-this.len[k])/d*.5;a.x+=dx*f;a.y+=dy*f;a.z+=dz*f;b.x-=dx*f;b.y-=dy*f;b.z-=dz*f}
      for(const[i,j,l0]of LIMIT){const a=P[i],b=P[j],l=l0*this.s,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||1e-4;if(d<l){const f=(d-l)/d*.35;a.x+=dx*f;a.y+=dy*f;a.z+=dz*f;b.x-=dx*f;b.y-=dy*f;b.z-=dz*f}}
      // knees and elbows only bend the right way
      _x.copy(P[12]).sub(P[6]);_y.copy(P[1]).sub(P[0]);_z.crossVectors(_x,_y).normalize();
      for(const[h,k,f,s]of[[6,7,8,1],[12,13,14,1],[3,4,5,-1],[9,10,11,-1]]){const A=P[h],K=P[k],B=P[f],d=((K.x-(A.x+B.x)/2)*_z.x+(K.y-(A.y+B.y)/2)*_z.y+(K.z-(A.z+B.z)/2)*_z.z)*s;if(d<.015){const c=(.015-d)*.4*s;K.addScaledVector(_z,c);A.addScaledVector(_z,-c*.5);B.addScaledVector(_z,-c*.5)}}
      for(let i=0;i<15;i++){const p=P[i],r=RR[i]*this.s,g=(it===0?p.g=floorAt(p.x,p.z):p.g)+r;if(p.y<g){p.y=g;const fr=.32;p.o.x+=(p.x-p.o.x)*fr;p.o.z+=(p.z-p.o.z)*fr}}}
    for(let i=0;i<15;i++){const p=P[i];q.x=p.x;q.z=p.z;push(q,RR[i],p.y-.5);if(q.x!==p.x||q.z!==p.z){p.x=q.x;p.z=q.z;p.o.x+=(p.x-p.o.x)*.5;p.o.z+=(p.z-p.o.z)*.5}mv=Math.max(mv,Math.abs(p.x-p.o.x)+Math.abs(p.y-p.o.y)+Math.abs(p.z-p.o.z))}
    this.still=mv<.004?this.still+1/60:0;this.t+=1/60;if(this.still>.4||this.t>7)this.sleep=true}
  frame(q,y,x){_y.copy(y).normalize();_x.copy(x).addScaledVector(_y,-x.dot(_y)).normalize();_z.crossVectors(_x,_y);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}
  update(dt){
    if(this.sleep)return;this.acc=Math.min(this.acc+dt,.12);while(this.acc>=1/60){this.step();this.acc-=1/60}
    const P=this.p,m=this.m,V=(a,b,t)=>t.copy(P[b]).sub(P[a]);m.g.position.set(0,0,0);m.g.rotation.set(0,0,0);
    const x=new THREE.Vector3(),y=new THREE.Vector3(),hx=V(6,12,new THREE.Vector3());_w.copy(P[6]).add(P[12]).multiplyScalar(.5);y.copy(P[1]).sub(_w);this.frame(QH,y,hx);m.hips.position.copy(P[0]).divideScalar(this.s);m.hips.quaternion.copy(QH);
    V(3,9,x);y.copy(P[1]).sub(P[0]);this.frame(QU,y,x);const inv=(b,Q,par)=>b.quaternion.copy(QT.copy(par).invert()).multiply(Q);inv(m.up,QU,QH);
    this.frame(QL,V(1,2,y),x);inv(m.head,QL,QU);
    for(const[A,B,a,k,c,par,h]of[['R','Re',3,4,5,QU,x],['L','Le',9,10,11,QU,x],['LR','LRk',6,7,8,QH,hx],['LL','LLk',12,13,14,QH,hx]]){const q1=new THREE.Quaternion(),q2=new THREE.Quaternion();this.frame(q1,V(k,a,y),h);inv(m[A],q1,par);this.frame(q2,V(c,k,y),h);inv(m[B],q2,q1)}
    m.skin.geometry.boundingSphere;m.skin.frustumCulled=false}
}

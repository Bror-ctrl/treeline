// World: battlefield terrain, trenches, village, trees, colliders, ray casts. The same on every PC (fixed seed).
const HALF=160;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const lin=h=>{const c=new THREE.Color(h),g=c.r*.3+c.g*.59+c.b*.11,k=.3;c.setRGB(lerp(c.r,g*1.02,k),lerp(c.g,g,k),lerp(c.b,g*.95,k));return c.convertSRGBToLinear()};   // slightly muted, like faded paint
const rectD=(x,z,a,b,c,d)=>Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d));
// The enemy comes from the north (-z). The trench line runs east-west around z=18, the village lies behind it.
const FLAT=[[-84,84,8,116],[-7,7,-160,160]];
const TRENCH=[[[-74,20],[-62,16],[-50,20],[-38,16],[-26,20],[-14,16],[-7.6,18]],[[7.6,18],[14,16],[26,20],[38,16],[50,20],[62,16],[74,20]],[[-38,16],[-36,26],[-40,34],[-37,41]],[[38,16],[36,26],[40,34],[37,41]]];
const FLAG=[0,62],SUPPLY=[[10,31],[-33.5,40],[33.5,40]],POSTS=[[-56,18],[-32,18],[-20,18],[20,18],[32,18],[56,18]];
const CRATERS=(()=>{const R=rng(515),a=[];for(let i=0;i<900&&a.length<46;i++){const x=(R()-.5)*150,z=-108+R()*118,r=1.7+R()*1.7;if(Math.abs(x)<7.5+r||a.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+r+2.5))continue;a.push({x,z,r,d:.55+r*.2})}a.push({x:-12,z:34,r:2.2,d:.8},{x:22,z:36,r:1.9,d:.7},{x:-52,z:33,r:2.4,d:.9},{x:58,z:30,r:2,d:.7});return a})();
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const trenchD=(x,z)=>{let d=99;if(z<10||z>47||Math.abs(x)>80)return d;for(const l of TRENCH)for(let i=0;i<l.length-1;i++)d=Math.min(d,segD(x,z,l[i],l[i+1]));return d};
const HR=.5,HN=HALF*2/HR+1,HF=new Float32Array(HN*HN),DIG=new Float32Array(HN*HN);      // terrain height and how dug-up the soil is
{for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=-HALF+i*HR,z=-HALF+j*HR;let d=1e9;for(const f of FLAT)d=Math.min(d,rectD(x,z,...f));
    const e=Math.max(0,Math.max(Math.abs(x),Math.abs(z))-140),roll=Math.max(0,.9+1.1*Math.sin(x*.041+1)*Math.cos(z*.036)+.5*Math.sin(x*.08+z*.06));HF[j*HN+i]=roll*smooth(d/16)+e*e*.022;}
  for(const c of CRATERS)for(let j=Math.floor((c.z-c.r*1.7+HALF)/HR);j<=(c.z+c.r*1.7+HALF)/HR;j++)for(let i=Math.floor((c.x-c.r*1.7+HALF)/HR);i<=(c.x+c.r*1.7+HALF)/HR;i++){const q=Math.hypot(-HALF+i*HR-c.x,-HALF+j*HR-c.z)/c.r,k=j*HN+i;if(q>1.7)continue;HF[k]+=q<1?-c.d*(1-q*q)+.2*q*q:.2*(1-smooth((q-1)/.65));DIG[k]=Math.max(DIG[k],1-smooth((q-.9)/.7))}
  for(let j=(10+HALF)/HR;j<(47+HALF)/HR;j++)for(let i=(-80+HALF)/HR;i<(80+HALF)/HR;i++){const d=trenchD(-HALF+i*HR,-HALF+j*HR),k=j*HN+i;if(d>4)continue;HF[k]+=-1.2*(1-smooth((d-.75)/.6))+.2*smooth((d-1.1)/.5)*(1-smooth((d-2)/1.6));DIG[k]=Math.max(DIG[k],1-smooth((d-1.8)/1.6))}}
const samp=(A,x,z)=>{const u=clamp((x+HALF)/HR,0,HN-1.001),v=clamp((z+HALF)/HR,0,HN-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*HN+i;return(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+HN]*(1-a)+A[k+HN+1]*a)*b};
const height=(x,z)=>samp(HF,x,z),inTrench=(x,z)=>trenchD(x,z)<1.15;
const ID=new THREE.Matrix4(),tri=v=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return g};
// ---- geometry builder: everything is flat-shaded, vertex-coloured triangles ----
class Build{
  constructor(){this.p=[];this.n=[];this.c=[];this.M=null;this.sk=null;this.bi=0}
  add(geo,m,col,jit=0){
    const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);if(this.M)g.applyMatrix4(this.M);const a=g.attributes.position.array,c=col.isColor?col:lin(col);
    for(let i=0;i<a.length;i+=9){
      const ux=a[i+3]-a[i],uy=a[i+4]-a[i+1],uz=a[i+5]-a[i+2],vx=a[i+6]-a[i],vy=a[i+7]-a[i+1],vz=a[i+8]-a[i+2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      const k=1+(jit?(Math.sin(i*12.9+a[i]*7.1+a[i+2]*3.3)*jit):0);
      for(let j=0;j<9;j+=3){this.p.push(a[i+j],a[i+j+1],a[i+j+2]);this.n.push(nx,ny,nz);this.c.push(c.r*k,c.g*k,c.b*k);if(this.sk)this.sk.push(this.bi,0,0,0)}
    }return this}
  // loft: stacked rings [y, half width, half depth, z shift]; col can be a function(ring, side) and return null to leave a gap. Side 0 faces +z.
  loft(rings,col,n=10,m=ID,e=.8,cap=true){
    const J=this.j||0,P=(r,i)=>{if(J){const q=1+(hash(r[0]*91+r[1]*37,((i%n)+n)%n+(r[4]||0)*50)-.5)*J;r=[r[0],r[1]*q,r[2]*q,r[3],r[4]]}const a=(i+.5)/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a);return[Math.sign(s)*Math.abs(s)**e*r[1]+(r[4]||0),r[0],Math.cos(a)>=0?Math.abs(c)**e*r[2]+r[3]:-(Math.abs(c)**e)*r[2]+r[3]]};
    const by=new Map(),put=(c,...v)=>{if(c===null)return;if(!by.has(c))by.set(c,[]);by.get(c).push(...v.flat())},f=typeof col==='function'?col:()=>col;
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){const a=P(rings[k],i-1),b=P(rings[k],i),c=P(rings[k+1],i),d=P(rings[k+1],i-1);put(f(k,i),a,b,c,a,c,d)}
    if(cap)for(const[k,t]of[[0,0],[rings.length-1,1]])for(let i=1;i<n-1;i++){const a=P(rings[k],0),b=P(rings[k],i),c=P(rings[k],i+1);put(f(Math.min(k,rings.length-2),i),...(t?[a,b,c]:[a,c,b]))}
    for(const[c,v]of by)this.add(tri(v),m,c);return this}
  extr(pts,w,col,top=w){                       // side outline [z,y] stretched across x; top: width at the highest point
    const y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1])),X=y=>lerp(w,top,(y-y0)/(y1-y0||1))/2,v=[],V=pts.map(p=>new THREE.Vector2(p[0],p[1]));
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],a=X(p[1]),b=X(q[1]);v.push(a,p[1],p[0],-a,p[1],p[0],-b,q[1],q[0],a,p[1],p[0],-b,q[1],q[0],b,q[1],q[0])});
    for(const t of THREE.ShapeUtils.triangulateShape(V,[]))for(const s of[1,-1])for(const k of t)v.push(s*X(pts[k][1]),pts[k][1],pts[k][0]);
    return this.add(tri(v),ID,col)}
  bev(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){          // box with soft, faceted edges
    return this.loft([[-h/2,w*.41,d*.38,0],[-h*.34,w/2,d/2,0],[h*.34,w/2,d/2,0],[h/2,w*.41,d*.38,0]],col,8,mat4(x,y,z,1,1,1,ry,rx,rz),.42)}
  box(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){return this.add(BOX,mat4(x,y,z,w,h,d,ry,rx,rz),col)}       // x,y,z = centre
  cyl(x,y,z,r1,r2,h,col,n=8,sz=1,rx=0,rz=0,ry=0){return this.add(new THREE.CylinderGeometry(r1,r2,h,n),mat4(x,y,z,1,1,sz,ry,rx,rz),col)}
  ball(x,y,z,r,col,sy=1,sz=1,d=1,ry=0,j=.06){return this.add(new THREE.IcosahedronGeometry(r,d),mat4(x,y,z,1,sy,sz,ry),col,j)}
  roof(x,y,z,w,h,d,col,ry=0){return this.add(PRISM,mat4(x,y,z,w,h,d,ry),col)}                      // ridge along x
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(this.sk){g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.sk,4));const w=new Float32Array(this.sk.length);for(let i=0;i<w.length;i+=4)w[i]=1;g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4))}return g}
}
const BOX=new THREE.BoxGeometry(1,1,1),PRISM=(()=>{const g=new THREE.BufferGeometry(),a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0];
  g.setAttribute('position',new THREE.Float32BufferAttribute([a,b,f,a,f,e,c,d,e,c,e,f,d,a,e,b,c,f,a,d,c,a,c,b].flat(),3));return g})();
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function mat4(x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),new THREE.Vector3(w,h,d))}

// ---- colliders ----
const CELL=4,GN=HALF*2/CELL,grid=Array.from({length:GN*GN},()=>[]),cols=[],loot=[];
const gi=v=>clamp(Math.floor((v+HALF)/CELL),0,GN-1);
function solid(o){o.q=0;cols.push(o);const r=o.r||0,a=o.r?o.x-r:o.x0,b=o.r?o.x+r:o.x1,c=o.r?o.z-r:o.z0,d=o.r?o.z+r:o.z1;for(let i=gi(a);i<=gi(b);i++)for(let j=gi(c);j<=gi(d);j++)grid[j*GN+i].push(o)}
const solidBox=(x,z,w,d,y0,y1)=>solid({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1});
function push(p,r,foot){                    // slide a circle out of everything it touches
  for(let i=gi(p.x-r);i<=gi(p.x+r);i++)for(let j=gi(p.z-r);j<=gi(p.z+r);j++)for(const o of grid[j*GN+i]){
    if(o.y0>foot+1.6||o.y1<foot+.35)continue;
    if(o.r){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=o.r+r;if(d<m&&d>0){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}continue}
    const cx=clamp(p.x,o.x0,o.x1),cz=clamp(p.z,o.z0,o.z1),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;
    if(d>1e-6){p.x=cx+dx/d*r;p.z=cz+dz/d*r}
    else{const a=p.x-o.x0,b=o.x1-p.x,c=p.z-o.z0,e=o.z1-p.z,m=Math.min(a,b,c,e);if(m===a)p.x=o.x0-r;else if(m===b)p.x=o.x1+r;else if(m===c)p.z=o.z0-r;else p.z=o.z1+r}
  }
  p.x=clamp(p.x,-148,148);p.z=clamp(p.z,-148,148);
}
let stamp=0;
function ray(x,y,z,dx,dy,dz,max,ground=true){   // distance to the first wall, tree or hill
  let best=max;stamp++;
  for(let t=0;t<=best+CELL;t+=CELL*.5){
    const c=gi(z+dz*t)*GN+gi(x+dx*t);
    for(const o of grid[c]){
      if(o.q===stamp)continue;o.q=stamp;let a,b;
      if(o.r){const ox=x-o.x,oz=z-o.z,A=dx*dx+dz*dz,B=ox*dx+oz*dz,C=ox*ox+oz*oz-o.r*o.r,D=B*B-A*C;if(D<0||A<1e-9)continue;const s=Math.sqrt(D);a=(-B-s)/A;b=(-B+s)/A}
      else{a=-1e9;b=1e9;for(const[p,v,l,h]of[[x,dx,o.x0,o.x1],[z,dz,o.z0,o.z1]]){if(Math.abs(v)<1e-9){if(p<l||p>h){b=-1e9}continue}let m=(l-p)/v,n=(h-p)/v;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}}
      if(Math.abs(dy)<1e-9){if(y<o.y0||y>o.y1)continue}else{let m=(o.y0-y)/dy,n=(o.y1-y)/dy;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}
      if(a<=b&&b>0&&a<best&&a>0)best=a;
    }
  }
  if(ground)for(let t=0;t<best;t+=t<9?.35:1)if(y+dy*t<height(x+dx*t,z+dz*t)-.02)return Math.max(0,t-(t<9?.2:.5));
  return best;
}
const inFree=(x,z)=>!block[(Math.floor(z)+HALF)*HALF*2+Math.floor(x)+HALF];
const block=new Uint8Array(HALF*2*HALF*2);
function bakeBlock(){for(const o of cols){const g=o.r?height(o.x,o.z):0;if(o.y0>g+1.6||o.y1<g+.35)continue;const k=.33,a=o.r?o.x-o.r:o.x0,b=o.r?o.x+o.r:o.x1,c=o.r?o.z-o.r:o.z0,d=o.r?o.z+o.r:o.z1;
  for(let i=Math.floor(a-k);i<=b+k;i++)for(let j=Math.floor(c-k);j<=d+k;j++){const x=i+.5,z=j+.5;if(Math.abs(x)>=HALF||Math.abs(z)>=HALF)continue;
    if(Math.hypot(x-clamp(x,a,b),z-clamp(z,c,d))<k)block[(j+HALF)*HALF*2+i+HALF]=1}}}

// ---- noise ----
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=smooth(x-i),b=smooth(z-j);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.28+vn(x*4.3+1,z*4.3+9)*.17;
const roadD=(x,z)=>Math.min(Math.abs(x),Math.abs(x)<78&&z>30?Math.abs(z-FLAG[1]):99);
const inWheat=(x,z)=>rectD(x,z,-80,-12,-104,-12),inSun=(x,z)=>rectD(x,z,14,80,-84,-34),inTown=(x,z)=>rectD(x,z,-72,72,38,114)===0;
const BELT=[[-92,-84,-122,118],[84,92,-122,118],[-92,-12,-134,-122],[12,92,-134,-122],[14,80,-25,-20]];   // windbreaks between the fields
const woodAt=(x,z)=>{let d=99;for(const b of BELT)d=Math.min(d,rectD(x,z,...b));const m=Math.max(Math.abs(x),Math.abs(z));return Math.max(1-smooth(d/4),smooth((fbm(x*.03+4,z*.03+8)-.45)*6)*smooth((m-104)/14))};
const digAt=(x,z)=>samp(DIG,x,z);
const dirtAt=(x,z)=>Math.max(digAt(x,z),smooth((fbm(x*.07+30,z*.07)-.62)*9)*(inTown(x,z)?.8:.5),1-smooth((roadD(x,z)-4)/2.4),inSun(x,z)===0?.55:0);
const PAL=Object.fromEntries(Object.entries({g1:'#56602f',g2:'#747a3b',g3:'#938c4c',wood:'#4a4b29',dirt:'#5a4431',dirt2:'#76603f',rock:'#6f716b',soil:'#4b3828',wheat:'#b7924a',wheat2:'#9c7c3d'}).map(([k,v])=>[k,new THREE.Color(v)]));
function groundCol(x,z,c){                     // sRGB colour of the ground
  const n=fbm(x*.05,z*.05),f=vn(x*.9,z*.9),D=dirtAt(x,z),dg=digAt(x,z);
  c.copy(PAL.g1).lerp(PAL.g2,smooth((n-.3)*2.6)).lerp(PAL.g3,smooth((fbm(x*.11+9,z*.11)-.5)*4)*.7).lerp(PAL.wood,woodAt(x,z)*.7);
  if(Math.abs(x)>96||z<-138){const q=hash(Math.floor((x+z*.2)/34),Math.floor((z-x*.1)/46));c.lerp(q<.35?PAL.wheat:q<.6?PAL.soil:PAL.g2,.45)}
  const w=1-smooth(inWheat(x,z)/1.5);if(w)c.lerp(f>.5?PAL.wheat:PAL.wheat2,w*(.75+.2*Math.sin(x*2.1)));
  c.lerp(f>.5?PAL.dirt2:PAL.dirt,D*(.8+f*.2));if(dg)c.lerp(PAL.soil,dg*.65);return c.multiplyScalar(.86+f*.16+hash(Math.floor(x*3),Math.floor(z*3))*.07)}

// ---- materials with world-space grain, wind and soft foliage light ----
const wind={value:0},eye={value:new THREE.Vector3()};
const NOISE='float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
function grainy(o={}){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,...o});m.shadowSide=THREE.DoubleSide;
  m.onBeforeCompile=s=>{s.uniforms.uEye=eye;s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vWp;uniform vec3 uEye;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat gA=n3(vWp*.8),gB=n3(vWp*vec3(5.,9.,5.)),gC=h3(floor(vWp*34.));float gF=1.-smoothstep(10.,45.,length(vWp-uEye));diffuseColor.rgb*=.8+.24*gA+(.16*gB+.1*gC)*gF;')};return m}
function foliage(kind){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.shadowSide=THREE.DoubleSide;
  m.onBeforeCompile=s=>{s.uniforms.uT=wind;s.uniforms.uEye=eye;s.vertexShader='uniform float uT;uniform vec3 uEye;varying float vD;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 wo=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);`+(kind==='grass'?`float dd=distance(wo.xz,uEye.xz);transformed*=1.-smoothstep(40.,58.,dd);
    float ww=transformed.y*transformed.y*.35;transformed.x+=sin(uT*1.7+wo.x*.35+wo.z*.2)*ww+sin(uT*4.1+wo.x*2.)*ww*.25;transformed.z+=cos(uT*1.3+wo.z*.3)*ww*.7;`
    :`float ww=transformed.y*.0035;transformed.x+=sin(uT*.9+wo.x*.2+transformed.y*.4)*ww*4.;transformed.z+=cos(uT*.7+wo.z*.2)*ww*3.;`)+'\nvD=distance((modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz,uEye);');
    s.fragmentShader='varying float vD;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='grass'?'':'if(vD<3.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>(vD-2.2)/.8)discard;')).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  m.customProgramCacheKey=()=>'fol-'+kind;return m}

// ---- plants ----
class Leaf{constructor(){this.p=[];this.n=[];this.c=[]}
  t(a,b,c,ca,cb,cc,n){this.p.push(...a,...b,...c);for(let i=0;i<3;i++)this.n.push(...n);for(const k of[ca,cb,cc])this.c.push(k.r,k.g,k.b)}
  geo(){return Build.prototype.geo.call(this)}}
const mul=(c,k)=>lin(c).multiplyScalar(k);
function tuft(R,n,hgt,w,spread,lean,c0,c1){const L=new Leaf();for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*spread,x=Math.sin(a)*d,z=Math.cos(a)*d,h=hgt*(.55+R()*.6),b=a+(R()-.5)*1.4,l=h*lean*(.4+R()),dx=Math.sin(b),dz=Math.cos(b),f=R()*3.1,px=Math.cos(f)*w,pz=Math.sin(f)*w,k=.72+R()*.5,A=mul(c0,k*.8),M=mul(c0,k).lerp(mul(c1,k),.55),T=mul(c1,k*1.08),n0=[dx*.25,.94,dz*.25],m=[x+dx*l*.35,h*.55,z+dz*l*.35];
    L.t([x-px,-.05,z-pz],[x+px,-.05,z+pz],[m[0]+px*.8,m[1],m[2]+pz*.8],A,A,M,n0);L.t([x-px,-.05,z-pz],[m[0]+px*.8,m[1],m[2]+pz*.8],[m[0]-px*.8,m[1],m[2]-pz*.8],A,M,M,n0);L.t([m[0]-px*.8,m[1],m[2]-pz*.8],[m[0]+px*.8,m[1],m[2]+pz*.8],[x+dx*l,h,z+dz*l],M,M,T,n0)}return L.geo()}
function flowerGeo(R){const L=new Leaf(),st=lin('#5f7434'),w=lin('#ffffff'),y=lin('#ffd75a');for(let i=0;i<6;i++){const x=(R()-.5)*.5,z=(R()-.5)*.5,h=.3+R()*.3,up=[0,1,0];L.t([x-.012,0,z],[x+.012,0,z],[x,h,z],st,st,st,up);L.t([x,.05,z],[x+.1,h*.5,z+.03],[x+.02,.12,z],st,st,st,up);const r=.055+R()*.03;for(let k=0;k<6;k++){const a=k/6*6.283,b=a+.9;L.t([x,h,z],[x+Math.sin(a)*r,h+.025,z+Math.cos(a)*r],[x+Math.sin(b)*r,h+.025,z+Math.cos(b)*r],w,w,w,up)}}return L.geo()}
const plants={mats:{},near:[],far:[],trees:[],chunks:[],dens:1,nearD:52};
const KIND=4;


// ---- fighting vehicles, facing +z. Hull and turret are separate so the turret can turn ----
const shadeV=(c,k)=>lin(c).multiplyScalar(k);
function tankHull(kind,burnt){const b=new Build(),T=kind==='tank',c=burnt?'#3a332d':T?'#59603f':'#626849',d=shadeV(c,.72),k='#1c1d1c',tr='#262523',W=T?3.3:2.9,L=T?3.3:3.05,sl=T?1.42:1.25;
  b.extr(T?[[-3.2,.55],[-3.45,1.0],[-3.15,1.38],[1.9,1.38],[3.35,.98],[2.95,.5]]:[[-3.1,.55],[-3.2,1.7],[1.0,1.72],[3.35,1.12],[2.75,.5]],W*.62,c);b.extr(T?[[-3.3,.95],[-3.25,1.36],[1.95,1.36],[3.1,1.02],[3.1,.95]]:[[-3.1,1.02],[-3.1,1.7],[1.0,1.72],[3.2,1.14],[3.1,1.02]],W,d,W*.94);
  for(const s of[-1,1]){b.M=mat4(s*sl,0,0);b.extr([[-L+.35,.06],[-L-.02,.48],[-L+.1,.86],[L-.15,.92],[L+.05,.62],[L-.5,.06]],.5,tr);const n=T?6:6;for(let i=0;i<n;i++)b.cyl(s*.06,.4,lerp(-L+.62,L-.95,i/(n-1)),.36,.36,.46,shadeV(c,burnt?.7:.62),11,1,0,Math.PI/2);for(let i=0;i<n;i++)b.cyl(s*.3,.4,lerp(-L+.62,L-.95,i/(n-1)),.12,.12,.06,k,7,1,0,Math.PI/2);for(let i=0;i<20;i++)b.box(0,.035,lerp(-L+.4,L-.55,i/19),.54,.05,.1,'#34332f');
    b.box(s*.24,.86,-.1,.05,.36,L*1.8,shadeV(c,.8));for(let i=-3;i<=3;i++)b.box(s*.275,.86,i*.78,.02,.34,.03,shadeV(c,.45));b.M=null}
  if(T){for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)b.box(i*.52,1.27-j*.17,2.32+j*.5,.46,.13,.44,shadeV(c,.88+hash(i,j)*.2),0,.33);b.box(0,1.42,-2.3,1.9,.1,1.3,d);for(let i=0;i<6;i++)b.box(0,1.48,-2.8+i*.2,1.7,.03,.06,k);for(const s of[-1,1])b.cyl(s*.75,1.2,-3.55,.26,.26,1.1,shadeV(c,.8),9,1,0,Math.PI/2)}
  else{for(const s of[-1,1]){b.box(s*.62,1.2,-3.18,1.05,.95,.08,shadeV(c,.85));b.box(s*.25,1.25,-3.24,.05,.3,.05,k);for(let i=0;i<3;i++)b.box(s*1.38,1.45,-2.2+i*.8,.05,.14,.28,k)}b.box(0,1.46,2.35,2.2,.05,.7,shadeV(c,.8),0,.27);b.box(-.75,1.76,.4,.6,.08,.6,d)}
  for(const s of[-1,1]){b.box(s*W*.36,1.12,T?3.05:3.02,.2,.16,.14,k);b.box(s*W*.36,1.12,T?3.13:3.1,.14,.1,.03,burnt?k:'#cfc9ae');b.bev(s*W*.42,T?1.5:1.84,-1.4,.42,.26,.9,shadeV(burnt?c:'#7a6f4c',.9))}
  return b.geo()}
function tankTurret(kind,burnt){const b=new Build(),T=kind==='tank',c=burnt?'#322c28':T?'#59603f':'#626849',d=shadeV(c,.75),k='#1c1d1c';
  if(T){b.loft([[1.36,1.1,1.25,0],[1.5,1.32,1.5,.05],[1.8,1.2,1.35,0],[2.02,.75,.9,-.1]],(r,i)=>shadeV(c,.86+hash(r,i)*.2),12);for(let i=-3;i<=3;i++){const a=i*.33;b.box(Math.sin(a)*1.38,1.68,Math.cos(a)*1.5+.05,.42,.34,.16,shadeV(c,.8+hash(i,3)*.25),a,-.3)}
    b.cyl(0,1.72,3.55,.075,.095,4.3,d,9,1,Math.PI/2);b.cyl(0,1.72,3.1,.14,.14,.75,c,9,1,Math.PI/2);b.cyl(0,1.72,5.66,.1,.1,.16,k,9,1,Math.PI/2);b.box(0,1.7,1.45,.5,.4,.4,d);b.cyl(-.45,2.1,-.25,.36,.4,.2,d,9);b.cyl(.45,2.06,-.2,.3,.34,.14,d,9);b.box(-.45,2.36,.05,.06,.06,1.1,k);b.box(-.45,2.26,-.1,.16,.18,.26,k);b.cyl(.9,2.6,-1,.012,.02,1.6,k,4);b.box(0,1.75,-1.45,1.9,.42,.5,shadeV('#6d6446',burnt?.4:.9));
    for(const s of[-1,1]){for(let i=0;i<3;i++)b.cyl(s*(1.25+i*.05),1.78,.55-i*.24,.06,.06,.3,k,6,1,.9,0,s*.6);for(const Z of[-1.3,1.1])b.box(s*1.15,2.4,Z,.05,1,.05,k)}for(let i=0;i<8;i++)b.box(-1.2+i*.343,2.92,-.1,.035,.03,2.7,k);for(let i=0;i<7;i++)b.box(0,2.92,-1.4+i*.43,2.5,.03,.035,k)}
  else{b.loft([[1.7,.78,.85,0],[1.86,.82,.9,0],[2.14,.6,.66,-.03]],(r,i)=>shadeV(c,.86+hash(r,i)*.2),10);b.cyl(0,1.95,1.75,.035,.045,2,k,7,1,Math.PI/2);b.cyl(0,1.95,2.72,.06,.06,.16,k,7,1,Math.PI/2);b.box(0,1.95,.75,.3,.24,.3,d);b.cyl(0,2.16,-.15,.3,.33,.1,d,9);b.cyl(.35,2.3,.2,.06,.06,.8,'#4a4f36',7,1,Math.PI/2);b.box(-.35,2.24,.35,.16,.2,.2,k);b.cyl(-.5,2.7,-.5,.01,.016,1.3,k,4)}
  return b.geo()}

// ---- leafy trees, sunflowers ----
function leafTree(seed,fine,kind){                 // kind 0-1 round, 2 poplar, 3 shot to pieces
  const R=rng(seed),L=new Leaf(),B=new Build(),H=kind===2?11:kind===3?5.5:7.2,bark=kind===3?'#3b322b':'#5a4a3a';
  B.loft([[-.4,.3,.3,0],[.4,.2,.2,0],[H*.45,.14,.14,.05],[H*(kind===3?1:.8),kind===3?.07:.03,.05,.12]],(r,i)=>mul(bark,.8+hash(r,i+seed)*.4),fine?8:5,ID,1,false);
  const br=kind===3?6:fine?6:3;for(let i=0;i<br;i++){const a=i*2.4+R(),y=H*(.3+R()*.35),l=kind===3?.6+R()*1.4:1.2+R();B.M=mat4(0,y,0,1,1,1,a,.75-R()*.35);B.loft([[0,.075,.075,0],[l,.02,.02,0]],bark,fine?6:4,ID,1,false);B.M=null}
  if(kind!==3){const cy=H*(kind===2?.56:.68),rx=kind===2?1.05:2.1,ry=kind===2?4.4:2.1,dark=lin('#2c3a1a'),mid=lin(kind===1?'#5e6a2c':'#4c5f27'),tip=lin(kind===1?'#a39a48':'#86944a'),n=fine?(kind===2?30:34):12;
    for(let i=0;i<n;i++){const t=(i+.5)/n,h=1-2*t,a=i*2.4,q=Math.sqrt(1-h*h)*(.72+R()*.28),X=Math.sin(a)*q*rx,Y=cy+h*ry*.92,Z=Math.cos(a)*q*rx,r=(kind===2?.62:.88)*(.8+R()*.45),lit=clamp((h+1)/2*.75+.2,0,1);
      const g=new THREE.IcosahedronGeometry(r*(fine?.8:1.15),0),p=g.attributes.position;for(let k=0;k<p.count;k+=3){const T=[0,1,2].map(j=>{const x=p.getX(k+j),y=p.getY(k+j),z=p.getZ(k+j),w=.82+hash(Math.round(x*40)+i,Math.round(y*40)+Math.round(z*40)*3)*.4;return[X+x*w,Y+y*w*.8,Z+z*w]}),mx=(T[0][0]+T[1][0]+T[2][0])/3,my=(T[0][1]+T[1][1]+T[2][1])/3,mz=(T[0][2]+T[1][2]+T[2][2])/3,nn=new THREE.Vector3(mx,(my-cy)*rx/ry+.7,mz).normalize().toArray(),c=dark.clone().lerp(mid,lit).multiplyScalar(.8+R()*.4);L.t(...T,c,c,c,nn)}
      if(fine)for(let k=0;k<15;k++){const u=R()*6.283,v=R()*2-1,s=Math.sqrt(1-v*v),nx=Math.sin(u)*s,ny=v,nz=Math.cos(u)*s,P=[X+nx*r*.92,Y+ny*r*.76,Z+nz*r*.92],w=.17+R()*.16,f=R()*6.3,dx=Math.sin(f)*w,dy=(R()-.3)*w,dz=Math.cos(f)*w,nn=new THREE.Vector3(P[0],(P[1]-cy)*rx/ry+.7,P[2]).normalize().toArray(),c=mid.clone().lerp(tip,R()*lit).multiplyScalar(.8+R()*.45);L.t([P[0]-dx,P[1]-dy,P[2]-dz],[P[0]+dx,P[1]+dy,P[2]+dz],[P[0]+nx*w*1.7,P[1]+w*(.5-R()*1.4),P[2]+nz*w*1.7],c,c,c.clone().lerp(tip,.4),nn)}}}
  const g=B.geo();L.p.push(...g.attributes.position.array);L.n.push(...g.attributes.normal.array);L.c.push(...g.attributes.color.array);return L.geo()}
function sunflowerGeo(){const L=new Leaf(),st=lin('#55682c'),lf=lin('#5f7a30'),y=lin('#f2b51f'),y2=lin('#d98f14'),br=lin('#3a2413'),up=[0,.8,.6];L.t([-.03,0,0],[.03,0,0],[0,1.5,.02],st,st,st,up);L.t([0,0,-.03],[0,0,.03],[0,1.5,.02],st,st,st,up);
  for(let i=0;i<4;i++){const a=i*1.7,h=.45+i*.24,s=Math.sin(a),c=Math.cos(a);L.t([0,h,0],[s*.3+c*.12,h+.08,c*.3-s*.12],[s*.5,h-.06,c*.5],lf,lf,st,up);L.t([0,h,0],[s*.3-c*.12,h+.08,c*.3+s*.12],[s*.5,h-.06,c*.5],lf,lf,st,up)}
  for(let k=0;k<10;k++){const a=k/10*6.283,b=a+.72,m=a+.36,P=(q,r,z)=>[Math.sin(q)*r,1.52+Math.cos(q)*r*.94,.06+z+Math.cos(q)*-.05];L.t(P(a,.1,0),P(b,.1,0),P(m,.27,.02),y2,y2,y,up);L.t([0,1.52,.09],P(a,.12,.02),P(b,.12,.02),br,br,br,up)}return L.geo()}
const GC=20;
function grassChunk(ix,iz,R){                   // one 20 m square of grass or wheat
  const x0=-HALF+ix*GC,z0=-HALF+iz*GC,pts=[],wh=[],fl=[],c=new THREE.Color();
  for(let i=0;i<1500;i++){const x=x0+R()*GC,z=z0+R()*GC,m=Math.max(Math.abs(x),Math.abs(z));if(m>152)continue;const dg=digAt(x,z),w=inWheat(x,z)===0,town=inTown(x,z),d=dirtAt(x,z),cl=smooth((fbm(x*.16+5,z*.16)-.33)*4);
    if(dg>.25||R()>(w?1-dg*2:(1-d*1.3)*(town?.5:.3+cl*.75)*(1-woodAt(x,z)*.35))||!FREE(x,z))continue;(w?wh:cl>.45&&!town&&R()<.02?fl:pts).push([x,z,(w?.82:town?.38:.45+cl*.36)*(.78+R()*.42)])}
  const mk=(a,geo,mat,col)=>{if(!a.length)return null;const m=new THREE.InstancedMesh(geo,mat,a.length),t=new THREE.Matrix4();a.forEach(([x,z,s],i)=>{t.compose(new THREE.Vector3(x,height(x,z),z),_q.setFromEuler(_e.set(0,R()*6.3,0)),new THREE.Vector3(s*1.1,s,s*1.1));m.setMatrixAt(i,t);m.setColorAt(i,col(x,z))});m.receiveShadow=true;m.full=a.length;
    const g=geo.clone();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(x0+GC/2,height(x0+GC/2,z0+GC/2),z0+GC/2),GC*.8);m.geometry=g;return m};
  const F=['#7f8be0','#d8472f','#f0c53c','#d8472f','#efe9dd'],ff=F[hash(ix,iz)*5|0];
  return[mk(pts,plants.grass,plants.mats.grass,(x,z)=>{const n=fbm(x*.09+3,z*.09);return c.set('#949a5c').lerp(PAL.g3,smooth((n-.35)*3)).lerp(new THREE.Color('#5d7436'),woodAt(x,z)*.6).convertSRGBToLinear().multiplyScalar(1.5)}),mk(wh,plants.wheat,plants.mats.grass,(x,z)=>c.set('#d9b469').multiplyScalar(.85+hash(Math.floor(x*2),Math.floor(z))*.25).convertSRGBToLinear().multiplyScalar(1.35)),mk(fl,plants.flower,plants.mats.grass,()=>c.set(R()<.7?ff:F[R()*5|0]).convertSRGBToLinear())].filter(Boolean)}
let grassT=0,treeT=0;
function updatePlants(scene,x,z,dt){
  wind.value+=dt;grassT-=dt;treeT-=dt;
  if(grassT<0){grassT=.1;const todo=[];const N=HALF*2/GC;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=j*N+i,cx=-HALF+(i+.5)*GC,cz=-HALF+(j+.5)*GC,d=Math.hypot(cx-x,cz-z);let c=plants.chunks[k];
    if(d>72||!plants.dens){if(c)for(const m of c)m.visible=false;continue}if(!c){todo.push([d,i,j,k]);continue}
    for(const m of c){m.visible=true;m.count=Math.ceil(m.full*plants.dens*(d<26?1:d<42?.6:.35))}}
    todo.sort((a,b)=>a[0]-b[0]);for(const[,i,j,k]of todo.slice(0,plants.warm?1:60)){plants.chunks[k]=grassChunk(i,j,rng(k*77+5));for(const m of plants.chunks[k])scene.add(m)}plants.warm=true}
  if(treeT<0){treeT=.3;const nn=Array(KIND).fill(0),nf=Array(KIND).fill(0);for(const t of plants.trees){const v=t.v,d=Math.hypot(t.x-x,t.z-z);if(d<plants.nearD)plants.near[v].setMatrixAt(nn[v]++,t.m);else plants.far[v].setMatrixAt(nf[v]++,t.m)}
    for(let v=0;v<KIND;v++){plants.near[v].count=nn[v];plants.far[v].count=nf[v];plants.near[v].instanceMatrix.needsUpdate=plants.far[v].instanceMatrix.needsUpdate=true}}
}

// ---- the map ----
const COVER=[],SMOKE=[];                        // where attackers can take cover; what burns
function buildWorld(scene,mat){
  const R=rng(7331),CH=80,chunks=new Map(),at=(x,z)=>{const k=Math.floor((x+HALF)/CH)+','+Math.floor((z+HALF)/CH);if(!chunks.has(k))chunks.set(k,new Build());const b=chunks.get(k);b.M=null;return b};
  const tint=(c,k)=>lin(c).multiplyScalar(k);
  // ground: 20 m tiles, fine where the soil is dug up, with a painted colour map
  {const T=1024,d=new Uint8Array(T*T*4),c=new THREE.Color();for(let j=0;j<T;j++)for(let i=0;i<T;i++){groundCol((i+.5)/T*320-160,(j+.5)/T*320-160,c);const k=(j*T+i)*4;d[k]=clamp(c.r,0,1)*255;d[k+1]=clamp(c.g,0,1)*255;d[k+2]=clamp(c.b,0,1)*255;d[k+3]=255}
   const tx=new THREE.DataTexture(d,T,T);tx.encoding=THREE.sRGBEncoding;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.magFilter=THREE.LinearFilter;tx.generateMipmaps=true;tx.anisotropy=8;tx.needsUpdate=true;
   const gm=grainy({map:tx,vertexColors:false,side:THREE.FrontSide});gm.customProgramCacheKey=()=>'ground';
   const fine=(a,b)=>{const x0=-160+a*20,z0=-160+b*20;if(a<0||b<0||a>15||b>15)return true;for(let x=x0-2;x<=x0+22;x+=1)for(let z=z0-2;z<=z0+22;z+=1)if(digAt(x,z)>.01)return true;return false};
   for(let a=0;a<16;a++)for(let b=0;b<16;b++){const f=fine(a,b),n=f?40:10,s=20/n,p=[],u=[],N=[],ix=[],x0=-160+a*20,z0=-160+b*20,co=f?{w:!fine(a-1,b),e:!fine(a+1,b),n:!fine(a,b-1),s:!fine(a,b+1)}:{};
     for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*s,z=z0+j*s;let y=height(x,z);if(f){if((i===0&&co.w||i===n&&co.e)&&j%4){const q=Math.floor(j/4)*2;y=lerp(height(x,z0+q),height(x,z0+q+2),j%4/4)}if((j===0&&co.n||j===n&&co.s)&&i%4){const q=Math.floor(i/4)*2;y=lerp(height(x0+q,z),height(x0+q+2,z),i%4/4)}}
       p.push(x,y,z);u.push((x+160)/320,(z+160)/320);const e=f?.5:1,v=new THREE.Vector3(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize();N.push(v.x,v.y,v.z)}
     for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(ix);const m=new THREE.Mesh(g,gm);m.receiveShadow=true;scene.add(m)}}
  // roads
  const tar='#4b4a47',flatB=(x,z,y,w,d,c,ry=0)=>at(x,z).box(x,y,z,w,.012,d,c,ry);
  for(let v=-150;v<150;v+=10){at(0,v).box(0,.01,v+5,7,.08,10,tint(tar,.92+R()*.12));for(let s=0;s<10;s+=2)for(const q of[-1,1])if(R()<.6)flatB(q*3.2,v+s+1,.06,.12,1.5,'#b9b5a6')}
  for(let v=-76;v<76;v+=8)at(v,62).box(v+4,.012,62,8,.08,7,tint(tar,.92+R()*.12));
  for(let i=0;i<150;i++){const t=R()*290-145,o=(R()-.5)*6,h=Math.abs(t)<74&&R()<.35,x=h?t:o,z=h?62+o:t,a=R()*3;if(R()<.45)flatB(x,z,.056,.6+R()*2,.5+R()*1.6,R()<.5?'#38373a':'#5d5648',a);else{let px=x,pz=z,an=a;for(let k=0;k<4;k++){const l=.3+R()*.7;px+=Math.sin(an)*l/2;pz+=Math.cos(an)*l/2;flatB(px,pz,.058,.035,l,'#2b2b2b',an);px+=Math.sin(an)*l/2;pz+=Math.cos(an)*l/2;an+=(R()-.5)*1.3}}}
  // houses. face: side the front door is on. Even sizes keep doors on the path grid.
  function house(x,z,w,d,face,wall,top,o={}){
    const b=at(x,z),H=o.h||3,T=.24,flat=o.flat,ns=face==='n'||face==='s',trim=o.trim||'#ddd6c4',rowH=flat?.6:.27;
    b.box(x,.0,z,w+.3,.22,d+.3,'#7b776d');b.box(x,.09,z,w-.1,.08,d-.1,o.floor||'#7d5d3e');
    if(!o.floor)for(let i=-w/2+.6;i<w/2-.2;i+=.8)b.box(x+i,.132,z,.03,.01,d-.4,'#5a4129');
    const out={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
    const side=(s,ops)=>{
      const hor=s==='n'||s==='s',L=hor?w:d,sg=out[s][hor?1:0],f=hor?(s==='n'?z-d/2+T/2:z+d/2-T/2):(s==='w'?x-w/2+T/2:x+w/2-T/2),c=hor?x:z;
      const bar=(a0,a1,y0,y1,col,t=T,df=0)=>{const m=c+(a0+a1)/2,l=a1-a0;if(l<=0)return;hor?b.box(m,(y0+y1)/2,f+df,l,y1-y0,t,col):b.box(f+df,(y0+y1)/2,m,t,y1-y0,l,col)};
      const piece=(a0,a1,y0,y1)=>{if(a1-a0<=0)return;
        if(o.ruin){for(let u=a0;u<a1-.01;u+=.7){const v=Math.min(a1,u+.7),top=Math.min(y1,.5+3.4*vn(u*.33+x,sg*3+z+L));for(let r=Math.floor(y0/rowH+.001);r*rowH<top-.001;r++){const a=Math.max(y0,r*rowH),e=Math.min(top,(r+1)*rowH);if(e>a)bar(u,v,a,e,tint(hash(u*3,r)>.75?'#8d5a45':wall,(.62+hash(r,u)*.3)*(1-.35*smooth((e-1)/2)))) }}return}
        for(let r=Math.floor(y0/rowH+.001);r*rowH<y1-.001;r++){const a=Math.max(y0,r*rowH),e=Math.min(y1,(r+1)*rowH),k=(.9+hash(r,x+z)*.16)*(a<.5?.8:1);bar(a0,a1,a,e,tint(wall,k),T-(flat?0:.02));if(!flat)bar(a0,a1,a,a+.035,tint(wall,k*.62),T+.03)}};
      const hit=(a0,a1,y0,y1)=>{if(o.ruin){if(y0>.5)return;y1=Math.min(y1,1.35)}const m=c+(a0+a1)/2,l=a1-a0;if(l>0)hor?solidBox(m,f,l,T,y0,y1):solidBox(f,m,T,l,y0,y1)};
      let p=-L/2;for(const q of[...ops].sort((a,b)=>a.c-b.c)){const a=q.c-q.w/2,e=q.c+q.w/2;piece(p,a,0,H);hit(p,a,0,H);
        const hi=q.k==='d'?(q.h||2.3):2.15;piece(a,e,hi,H);hit(a,e,hi,H);
        if(o.ruin){if(q.k==='w'){piece(a,e,0,1);hit(a,e,0,1)}p=e;continue}
        if(q.k==='w'){piece(a,e,0,1);hit(a,e,0,1);bar(a-.12,e+.12,.92,1.03,trim,T+.2);bar(a-.1,e+.1,2.12,2.26,trim,T+.12);const mode=hash(q.c+x,z+L);
          if(mode<.45)for(let k=0;k<3;k++){const y=1.2+k*.36,m=c+(a+e)/2,l=e-a+.35,rz=(hash(k+x,z+q.c)-.5)*.24;hor?b.box(m,y,f+sg*.17,l,.17,.04,tint('#77583a',.8+k*.15),0,0,rz):b.box(f+sg*.17,y,m,.04,.17,l,tint('#77583a',.8+k*.15),0,rz,0)}
          else{bar((a+e)/2-.025,(a+e)/2+.025,1,2.15,trim,.07);bar(a,e,1.55,1.6,trim,.07);if(mode<.8){bar(a+.05,lerp(a,e,.42),1.05,1.5,'#33444c',.02);bar(lerp(a,e,.56),e-.05,1.65,2.1,'#3b4d55',.02)}}}
        for(const v of[a,e])bar(v-.07,v+.07,q.k==='d'?0:1,hi,trim,T+.12);
        if(q.k==='d'){bar(a-.1,e+.1,hi,hi+.14,trim,T+.12);if(q.w<=2&&!o.nowin){const ang=1.15+hash(x,q.c)*.4,hx=c+a+.1,ln=q.w*.48,cc=tint(flat?'#54646b':'#6b3f2c',1);const dx=Math.cos(ang)*ln/2,dz=-sg*Math.sin(ang)*ln/2;hor?b.box(hx+dx,1.17,f+dz-sg*.1,ln,2.2,.07,cc,Math.atan2(-dz,dx)):b.box(f+dz-sg*.1,1.17,hx+dx,ln,2.2,.07,cc,Math.atan2(-dx,dz))}}
        p=e}
      piece(p,L/2,0,H);hit(p,L/2,0,H)};
    const L=ns?w:d,D=ns?d:w,op={n:'s',s:'n',e:'w',w:'e'}[face],q=Math.max(2,Math.round(L/4)+.5|0);
    side(face,[{c:0,w:o.door||2,k:'d',h:o.doorh},...(L>=8&&!o.nowin?[{c:-q-.5,w:o.shop?2.4:1.4,k:'w'},{c:q+.5,w:o.shop?2.4:1.4,k:'w'}]:[])]);
    side(op,o.nowin?[]:[{c:Math.min(2,L/2-2),w:2,k:'d'},{c:-2.2,w:1.4,k:'w'}]);
    for(const s of ns?['e','w']:['n','s'])side(s,o.nowin?[]:[{c:0,w:1.5,k:'w'}]);
    if(o.ruin){for(let i=0;i<34;i++){const X=x+(R()-.5)*(w+2.5),Z=z+(R()-.5)*(d+2.5),q=.15+R()*.4;b.box(X,.12+q*.2,Z,q,q*.7,q*.8,tint(['#8d5a45','#a59c8a','#6c6459','#3a3531'][R()*4|0],.7+R()*.4),R()*3,R(),R())}
      for(let i=0;i<7;i++)b.box(x+(R()-.5)*w*.8,.35+R()*1.1,z+(R()-.5)*d*.6,.16,.18,2.5+R()*3.5,tint('#2e2823',.7+R()*.6),R()*3,(R()-.5)*.9);return}
    for(const s of[-1,1])for(const t of[-1,1])b.box(x+s*(w/2-.08),H/2,z+t*(d/2-.08),.26,H,.26,flat?tint(wall,.75):trim);
    if(flat){b.box(x,H+.15,z,w+.3,.3,d+.3,tint(top,.8));for(const s of[-1,1]){b.box(x,H+.55,z+s*(d/2),w+.3,.5,.3,wall);b.box(x+s*(w/2),H+.55,z,.3,.5,d+.3,wall);b.box(x,H+.83,z+s*(d/2),w+.45,.08,.42,trim);b.box(x+s*(w/2),H+.83,z,.42,.08,d+.45,trim)}solidBox(x,z,w,d,H,H+.5);
      b.box(x+w*.2,H+.8,z-d*.2,1.4,.9,1.1,'#8b918c');b.cyl(x+w*.2,H+1.28,z-d*.2,.4,.4,.08,'#3a3f40',9);b.cyl(x-w*.3,H+.8,z+d*.2,.12,.12,1,'#777c78',7);
      const v=out[face],fx=x+v[0]*(w/2+.75),fz=z+v[1]*(d/2+.75);for(let i=0;i<7;i++){const t=(i-3)*1.05;ns?b.box(fx+t,2.62,fz,1.05,.06,1.5,i%2?'#d9d2c0':top,0,v[1]*.22):b.box(fx,2.62,fz+t,1.5,.06,1.05,i%2?'#d9d2c0':top)}}
    else{const rh=o.rh||2.4,l=(ns?w:d)+1,sp=(ns?d:w)/2+.55,n=6,an=Math.atan2(rh,sp),sl=Math.hypot(rh,sp)/n;b.box(x,H+.04,z,w,.08,d,'#b9ae98');b.M=mat4(x,H,z,1,1,1,ns?0:Math.PI/2);
      b.roof(0,0,0,(ns?w:d)-.1,rh-.2,(ns?d:w),tint(wall,.85));for(const s of[-1,1]){for(let k=0;k<n;k++){const t=(k+.5)/n;for(let j=0;j<4;j++)b.box((j-1.5)*l/4,rh*(1-t)+.06,s*sp*t,l/4+.01,.09,sl*1.16,tint(top,.78+hash(k*3+j,x+s)*.36),0,s*(an-.07))}b.box(0,.02,s*(sp+.06),l,.13,.1,'#8f8b80');for(const e of[-1,1])b.box(e*(l/2),rh/2+.02,s*sp/2,.1,.2,Math.hypot(rh,sp),trim,0,s*an)}
      b.box(0,rh+.12,0,l,.1,.34,tint(top,.7));b.M=null;solidBox(x,z,w,d,H,H+rh*.6);
      if(!o.nochim){const cx=x+w*.25,cz=z+(ns?-d*.18:d*.25);for(let i=0;i<7;i++)b.box(cx,H+.4+i*.36,cz,.72+(i>5?.14:0),.35,.72+(i>5?.14:0),tint('#80463a',.8+hash(i,x)*.35))}
      if(!o.empty){const v=out[face],px=x+v[0]*(w/2+.9),pz=z+v[1]*(d/2+.9);b.M=mat4(px,0,pz,1,1,1,ns?0:Math.PI/2);const g=ns?v[1]:v[0];b.box(0,.05,0,3.8,.16,1.9,'#8a6a48');for(let i=-4;i<=4;i++)b.box(i*.42,.135,0,.02,.012,1.9,'#5b432c');b.box(0,.0,g*1.15,1.8,.1,.5,'#8d897e');for(const e of[-1,1]){b.box(e*1.75,1.25,g*.8,.13,2.5,.13,trim);b.box(e*1.75,.8,-g*.05,.06,.07,1.6,trim);for(let i=0;i<5;i++)b.box(e*1.75,.45,-g*.75+g*i*.33,.05,.7,.05,trim)}b.box(0,2.62,g*.05,4.1,.1,2.2,tint(top,.95),0,g*.2);b.M=null;for(const e of[-1,1])solid({x:px+(ns?e*1.75:v[0]*.8),z:pz+(ns?v[1]*.8:e*1.75),r:.1,y0:0,y1:2.5})}}
    if(o.empty)return;
    const f=(dx,dz,fw,fd,h,col,y=0)=>{b.box(x+dx,y+h/2+.1,z+dz,fw,h,fd,col);solidBox(x+dx,z+dz,fw,fd,0,y+h)};
    const cx=w/2-1,cz=d/2-1;
    if(o.shop){for(const s of[-1,1])if(ns){const sx=s*(w/2-2.4),l=d-4.5;solidBox(x+sx,z,.8,l,0,1.7);b.box(x+sx,.95,z,.08,1.7,l,'#8d8a7e');for(const y of[.25,.8,1.35]){b.box(x+sx,y,z,.8,.05,l,'#b9b4a4');for(let i=0;i<9;i++)if(R()<.6)b.box(x+sx+(R()<.5?-.22:.22),y+.15,z+(i-4)*l/10,.16+R()*.1,.24,.2,['#b8532f','#3e7a8c','#c79a35','#d8d2c2','#55753f'][R()*5|0])}}}
    else{f(-cx+.1,-cz+.2,1.7,1.3,.35,'#6d513a');b.box(x-cx+.1,.53,z-cz+.2,1.6,.18,1.2,'#b7b19d');b.box(x-cx+.3,.63,z-cz+.2,1.15,.06,1.24,'#55707f');b.box(x-cx-.45,.66,z-cz+.2,.35,.1,.7,'#dcd6c6');
      f(cx,cz-.1,1.3,.6,1.9,'#5f422b');for(const y of[.5,1.0,1.5])for(let i=0;i<4;i++)b.box(x+cx-.45+i*.3,y+.14,z+cz-.42,.2,.26,.05,['#8a3f2e','#3f5d6b','#b59a55','#59673b'][(i+y*2|0)%4]);
      f(cx-.1,-cz+.1,1.2,1.2,.08,'#9a7049',.66);for(const a of[-1,1])for(const c of[-1,1])b.box(x+cx-.1+a*.5,.43,z-cz+.1+c*.5,.07,.7,.07,'#6d4c30');b.box(x+cx-.1,.9,z-cz+.1,.2,.2,.2,'#a8a08a',.5)}
    for(let i=0;i<6;i++)b.box(x+(R()-.5)*(w-2),.15,z+(R()-.5)*(d-2),.2+R()*.3,.02,.15+R()*.3,['#cfc8b4','#8d6b48','#6e685c'][R()*3|0],R()*3);
    for(const[a,c]of[[-cx+1.6,cz-.4],[cx-1.6,-cz+1.6],[0,0]].slice(0,o.n||2))loot.push({x:x+a,z:z+c,k:o.loot||'town'});
  }

  const cream='#d6ccb0',white='#dcdacd',blue='#8fa8b8',green='#a2ae8c',brick='#96604c',slate='#5b6268',rust='#7a4a3a',brown='#5f4835',sky='#4f7fae';
  house(-60,46,10,8,'s',white,slate,{trim:sky});house(-20,46,10,8,'s',cream,rust,{ruin:1});house(20,46,10,8,'s',blue,slate,{trim:'#e6e1d2'});house(60,46,10,8,'s',cream,brown,{ruin:1});
  house(-62,78,10,8,'n',green,rust,{trim:'#e6e1d2'});house(-40,78,10,8,'n',white,brown,{trim:sky});house(-20,79,12,10,'n',brick,'#6d6a63',{flat:1,shop:1});house(22,79,12,10,'n','#cfcdbf','#5b6268',{flat:1,trim:'#b8b2a0'});house(44,78,10,8,'n',white,slate,{trim:'#3f7a58'});house(64,78,10,8,'n',brick,rust,{ruin:1});
  house(-16,100,8,10,'e',blue,slate,{trim:'#e6e1d2'});house(16,100,8,10,'w',white,rust,{trim:sky});house(40,102,10,8,'n',cream,slate,{ruin:1});
  // church with a golden dome
  {const x=-42,z=102,b=at(x,z),w='#e3e0d4',gd='#cf9a2e',tl='#3d7a6a';b.box(x,.15,z,9.4,.3,13.4,'#8d897e');for(let i=0;i<9;i++)b.box(x,.6+i*.6,z,8.6,.62,12.6,tint(w,.92+i%2*.07));b.roof(x,5.7,z,13.2,2.6,9.4,tl,Math.PI/2);b.box(x,4.2,z-7.2,4,8.4,3.6,w);for(const s of[-1,1]){for(let i=0;i<4;i++){b.box(x+s*4.33,3,z-4+i*3,.06,2.2,.9,'#2b3942');b.box(x+s*4.36,4.2,z-4+i*3,.08,.18,1.2,'#f3f0e6')}b.box(x+s*2.02,3.4,z-7.2,.06,1.6,.8,'#2b3942')}
   b.box(x,1.5,z-9.02,1.8,3,.1,'#5a3c28');b.box(x,3.2,z-9.03,2.2,.25,.2,'#f3f0e6');b.box(x,8.5,z-7.2,4.4,.3,4,tl);b.cyl(x,9.4,z-7.2,1.35,1.35,1.6,w,8);
   const dome=(X,Y,Z,s)=>{b.loft([[0,1.35,1.35,0],[.35,1.75,1.75,0],[.9,1.9,1.9,0],[1.5,1.5,1.5,0],[2.1,.75,.75,0],[2.7,.25,.25,0],[3.3,.06,.06,0]].map(r=>[r[0],r[1],r[2],0]),(r,i)=>tint(gd,.85+hash(r,i)*.35),12,mat4(X,Y,Z,s,s,s),1);b.box(X,Y+3.9*s,Z,.09,1.3*s,.09,gd);b.box(X,Y+4.1*s,Z,.62*s,.09,.09,gd);b.box(X,Y+3.75*s,Z,.36*s,.08,.08,gd,0,0,.35)};
   dome(x,10.2,z-7.2,1);b.cyl(x,8.4,z+1.5,1.2,1.2,1.6,w,8);dome(x,9.2,z+1.5,.85);solidBox(x,z,8.6,12.6,0,6);solidBox(x,z-7.2,4,3.6,0,10)}
  // village square: flag pole, sandbagged command post
  {const[x,z]=FLAG,b=at(x,z);b.cyl(x,.2,z,2.1,2.3,.4,'#a39c8b',12);b.cyl(x,.42,z,1.8,1.8,.06,'#55632f',12);for(let i=0;i<14;i++)b.ball(x+Math.sin(i*.45)*1.5,.5,z+Math.cos(i*.45)*1.5,.17,i%2?'#e9c23c':'#3f74b8',1,1,0);b.cyl(x,5,z,.06,.1,10,'#c9ccc8',8);b.ball(x,10.05,z,.14,'#d3a23a');solid({x,z,r:2.1,y0:0,y1:1.2})}
  const bags=(x,z,len,rows,ry)=>{const b=at(x,z),y=height(x,z);b.M=mat4(x,y,z,1,1,1,ry);for(let k=0;k<rows;k++)for(let i=0;i<Math.round(len/.72);i++)b.bev((i-(Math.round(len/.72)-1)/2)*.72+(k%2)*.2,.13+k*.23,(hash(i,k)-.5)*.08,.76,.27,.44,tint('#8f8058',.78+hash(i+k*7,x)*.35),(hash(i,k+3)-.5)*.2);b.M=null};
  const bagWall=(x,z,len,rows,ry=0)=>{bags(x,z,len,rows,ry);const n=Math.ceil(len/.8);for(let i=0;i<n;i++){const t=(i-(n-1)/2)*.8;solid({x:x+Math.cos(ry)*t,z:z-Math.sin(ry)*t,r:.42,y0:height(x,z)-.2,y1:height(x,z)+rows*.23+.06})}};
  bagWall(-6,57,5,4,.5);bagWall(6,57,5,4,-.5);bagWall(-7.5,63,4,4,Math.PI/2);bagWall(7.5,63,4,4,Math.PI/2);
  // trenches: plank walls, duckboards, sandbags on the lip, firing gaps
  for(const[li,l]of TRENCH.entries())for(let i=0;i<l.length-1;i++){const[a,c]=[l[i],l[i+1]],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),nx=dz/L,nz=-dx/L;
    for(let t=.3;t<L;t+=.42){const x=a[0]+dx*t/L,z=a[1]+dz*t/L;if(R()<.9)at(x,z).box(x,height(x,z)+.05,z,.95,.05,.3,tint('#806443',.7+R()*.45),ry,0,(R()-.5)*.06)}
    for(const s of[-1,1])for(let t=.1;t<L;t+=.24){const x=a[0]+dx*t/L+nx*s*.92,z=a[1]+dz*t/L+nz*s*.92;if(trenchD(x,z)<.86)continue;const h=1.0+R()*.22;at(x,z).box(x+nx*s*.06,-1.2+h/2+.02,z+nz*s*.06,.06,h,.22,tint('#7a5f41',.62+R()*.5),ry,0,s*-.09)}
    if(li<2)for(let t=1;t<L-.6;t+=.78){const x=a[0]+dx*t/L-(nz>0?nx:-nx)*1.55,z=a[1]+dz*t/L-Math.abs(nz)*1.55;if(hash(Math.floor(t/3.2)+i*5,li)<.3)continue;for(let k=0;k<(R()<.4?2:1);k++)at(x,z).bev(x+(R()-.5)*.1,height(x,z)+.08+k*.17,z+k*.05,.78,.22,.46,tint('#8f8058',.75+R()*.35),ry+Math.PI/2+(R()-.5)*.25)}}
  // covered dugouts over the trench, supply points
  for(const[x,z,ry]of[[-38,30,0],[38,30,0]]){const b=at(x,z);for(let i=-4;i<=4;i++)b.cyl(x+i*.32,1.02,z,.15,.15,3.6,tint('#6b5138',.8+R()*.4),7,1,Math.PI/2);b.loft([[1.1,1.7,2,0],[1.5,1.4,1.6,0],[1.72,.7,.9,0]],(r,i)=>tint('#6b5a3a',.8+hash(r,i)*.35),9,mat4(x,0,z),.7);for(const s of[-1,1])for(const t of[-1,1])b.box(x+s*1.2,-.1,z+t*.85,.16,2.2,.16,'#6b5138');solidBox(x,z,2.8,3.4,.85,1.7)}
  const crate=(x,z,s,y=0,ry=.3,col='#5e6a3c')=>{const b=at(x,z),g=height(x,z);b.M=mat4(x,g+y+s*.3,z,1,1,1,ry);b.box(0,0,0,s*1.3,s*.6,s*.8,col);for(const a of[-1,1]){b.box(a*s*.5,0,0,s*.08,s*.64,s*.84,tint(col,.65));b.box(a*s*.66,.02,0,.03,.05,s*.3,'#2a2b27')}b.box(0,s*.05,s*.41,s*.5,s*.18,.02,'#d5cda2');b.M=null;if(!y)solid({x,z,r:s*.55,y0:g,y1:g+s*.6})};
  for(const[x,z]of SUPPLY){crate(x,z,1.05,0,.2);crate(x+1.35,z+.2,.95,0,-.3);crate(x+.3,z,.85,.63,.5);const b=at(x,z);b.cyl(x-1.1,.45,z+.3,.28,.28,.85,'#5b6b3a',10);b.box(x+.6,1.5,z+.75,.05,3,.05,'#6d6f66');b.box(x+.6,2.72,z+.75,.95,.62,.04,'#e9e5d6');b.box(x+.6,2.72,z+.71,.5,.14,.03,'#3f7a4a');b.box(x+.6,2.72,z+.71,.14,.5,.03,'#3f7a4a');b.box(x+.6,2.72,z+.79,.5,.14,.03,'#3f7a4a');b.box(x+.6,2.72,z+.79,.14,.5,.03,'#3f7a4a')}
  // hedgehogs and barbed wire in front of the line
  const hog=(x,z)=>{const b=at(x,z),y=height(x,z);for(const[a,c]of[[.75,0],[-.75,.5],[0,1.57]])b.box(x,y+.62,z,.15,.15,1.95,tint('#6a4a39',.8+R()*.4),c+x,a);solid({x,z,r:.5,y0:y,y1:y+1.1});COVER.push({x,z:z-1})};
  for(const x of[-66,-58,-44,-34,-22,-13,13,21,33,45,57,66])hog(x+(R()-.5)*3,-1+R()*4);hog(-5.4,8);hog(5.4,8.5);
  for(let x=-72;x<72;x+=2.6){if(Math.abs(x)<6.5||R()<.18)continue;const z=8+Math.sin(x*.3)*.8,y=height(x,z),b=at(x,z);b.box(x,y+.5,z,.06,1.05,.06,'#5d4a36',0,.1);for(let k=0;k<9;k++){const a=k/9*6.283,q=.42;b.box(x+1.3+(k-4)*.28,y+.42+Math.sin(a*2)*q*.8,z+Math.cos(a*2)*q,.34,.018,.018,'#7c7f7d',a*2,0,Math.cos(a*2)*.9)}}
  // wrecks, hay, field walls
  const wreck=(x,z,ry,kind,tr=.5)=>{const b=at(x,z),y=height(x,z),h=tankHull(kind,1),t=tankTurret(kind,1);const put=(g,m)=>{b.add(g,m,lin('#fff'));const n=g.attributes.color.array,o=b.c.length-n.length;for(let i=0;i<n.length;i++)b.c[o+i]=n[i]};put(h,mat4(x,y-.12,z,1,1,1,ry,.03,.05));put(t,mat4(x,y-.1,z,1,1,1,ry+tr,-.04,.06));for(let i=-1;i<=1;i++)solid({x:x+Math.sin(ry)*i*1.9,z:z+Math.cos(ry)*i*1.9,r:1.5,y0:y,y1:y+1.7});COVER.push({x:x-1.2,z:z-2.8},{x:x+1.6,z:z-2.9});for(let i=0;i<12;i++)b.box(x+(R()-.5)*7,y+.1,z+(R()-.5)*7,.2+R()*.4,.08,.2+R()*.4,'#2d2723',R()*3)};
  wreck(-30,-34,.5,'tank',1.2);wreck(38,-14,-.6,'ifv',2);wreck(-3.4,-62,.25,'ifv',-.6);wreck(56,-66,.2,'tank',-1);SMOKE.push([-30,1.6,-34,.5],[38,1.4,-14,.3],[60,1,46,.7],[-20,1,46,.45],[40,1,102,.5]);
  for(let i=0;i<26;i++){const x=(R()-.5)*150,z=-98+R()*88;if(Math.abs(x)<9||digAt(x,z)>.1||inSun(x,z)<2)continue;const y=height(x,z),a=R()*3;at(x,z).cyl(x,y+.68,z,.75,.75,1.3,tint('#c4a052',.85+R()*.25),12,1,Math.PI/2,0,a);for(const s of[-1,1])at(x,z).cyl(x+Math.sin(a)*s*.66,y+.68,z+Math.cos(a)*s*.66,.5,.5,.02,'#a6813b',10,1,Math.PI/2,0,a);solid({x,z,r:.78,y0:y,y1:y+1.4});COVER.push({x,z:z-1.3})}
  for(const c of CRATERS)if(c.z<8)COVER.push({x:c.x,z:c.z,cr:1});
  // village fences, power poles, cars, stacks of wood
  for(const[x,z,s]of[[-50,46,1],[-30,78,1],[-51,78,1],[33,78,1],[54,78,1],[10,46,1],[30,46,1]]){for(let i=-3.4;i<=3.4;i+=.32)if(R()<.85){const b=at(x,z);b.M=mat4(x,0,z+i);b.extr([[-.1,0],[-.1,.98],[0,1.12],[.1,.98],[.1,0]],.04,tint(x>0?'#5c86ad':'#6f9a78',.8+R()*.3));b.M=null}at(x,z).box(x+.04,.35,z,.05,.08,7,'#8d8a78');solidBox(x,z,.12,7,0,1)}
  const poles=[];for(let z=-100;z<=120;z+=24){const x=6.2,b=at(x,z),y=height(x,z),t=hash(z,3)*.12-.06;if(Math.abs(z-62)<5)continue;b.cyl(x,y+4,z,.1,.16,8,'#5e4a38',7,1,0,t);b.box(x,y+7.4,z,2,.12,.12,'#4d3a2b',0,0,t);for(const s of[-.85,0,.85])b.cyl(x+s,y+7.55,z,.05,.06,.18,'#a9b0a8',6);solid({x,z,r:.18,y0:y,y1:y+8});poles.push([x,y+7.5,z])}
  for(let i=0;i<poles.length-1;i++)for(const s of[-.85,0,.85]){const[a,c]=[poles[i],poles[i+1]];if(a[2]<20)continue;for(let k=0;k<5;k++){const u=k/5,v=(k+1)/5,Y=t=>lerp(a[1],c[1],t)-3*t*(1-t),z0=lerp(a[2],c[2],u),z1=lerp(a[2],c[2],v);at(a[0],(z0+z1)/2).box(a[0]+s,(Y(u)+Y(v))/2,(z0+z1)/2,.02,.02,Math.hypot(z1-z0,Y(v)-Y(u)),'#1d1f20',0,-Math.atan2(Y(v)-Y(u),z1-z0))}}
  const car=(x,z,ry,c)=>{const b=at(x,z),y=height(x,z)+.04;b.M=mat4(x,y,z,1,1,1,ry);b.extr([[-2,.34],[-2.05,.85],[-1.2,.92],[.9,.92],[1.95,.82],[2.05,.34]],1.6,c,1.5);b.extr([[-1.35,.9],[-.95,1.42],[.25,1.42],[.85,.9]],1.42,'#1f282d',1.18);b.box(0,1.43,-.35,1.2,.05,1.25,c);for(const s of[-1,1]){b.box(s*.66,1.15,-.35,.07,.5,.08,c,0,0,s*.22);for(const q of[-1.25,1.25]){b.cyl(s*.72,.31,q,.31,.31,.2,'#202122',12,1,0,Math.PI/2);b.cyl(s*.83,.31,q,.17,.17,.02,'#8b8e8c',8,1,0,Math.PI/2)}b.cyl(s*.55,.66,2.02,.11,.11,.06,'#d9d3b4',8,1,Math.PI/2);b.box(s*.6,.66,-2.05,.2,.12,.04,'#6a1c14')}b.bev(0,.42,2.06,1.6,.14,.12,'#9a9d99');b.bev(0,.42,-2.08,1.6,.14,.12,'#9a9d99');b.M=null;for(const t of[-1,0,1])solid({x:x+Math.sin(ry)*t*1.25,z:z+Math.cos(ry)*t*1.25,r:.85,y0:y,y1:y+1.4})};
  car(-30,59.6,1.5,'#7d8f6a');car(32,64.6,1.7,'#a9553f');car(9.5,92,.2,'#5d7f9a');car(-9.5,74,2.9,'#c9c2ab');
  for(const[x,z]of[[-52,42],[28,41],[-10,97]]){const b=at(x,z);for(let k=0;k<4;k++)for(let i=0;i<7-k;i++)b.cyl(x+(i-3+k/2)*.26,.14+k*.23,z,.13,.13,1.1,tint('#8a6a47',.75+R()*.45),7,1,Math.PI/2);solidBox(x,z,1.9,1.1,0,.95)}
  for(let i=0;i<260;i++){const x=(R()-.5)*150,z=-20+R()*130;if(!FREE(x,z)||inTrench(x,z))continue;const y=height(x,z),q=R();at(x,z).box(x,y+.05,z,.08+R()*.25,.05+q*.08,.08+R()*.2,['#6c6459','#8d5a45','#4a4038','#a59c8a'][i%4],R()*3,R()*.4)}
  // trees
  const taken=[],tree=(x,z,s,v)=>{const y=height(x,z);plants.trees.push({x,z,v,m:mat4(x,y-.1,z,s*(.9+R()*.25),s*(.9+R()*.25),s*(.9+R()*.25),R()*6.3)});taken.push([x,z]);solid({x,z,r:.24*s,y0:y-1,y1:y+5*s})};
  for(const[bi,b]of BELT.entries()){const w=b[1]-b[0],h=b[3]-b[2],n=w*h/(bi===4?17:12);for(let i=0;i<n*3;i++){const x=b[0]+R()*w,z=b[2]+R()*h;if(taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<(bi===4?3.4:2.7))||Math.abs(z-62)<5&&0)continue;tree(x,z,.75+R()*.5,bi===4?(R()<.75?3:1):R()<.12?3:bi<2&&R()<.25?2:R()*2|0)}}
  for(let i=0;i<5000&&plants.trees.length<900;i++){const x=(R()-.5)*312,z=(R()-.5)*312;if(Math.max(Math.abs(x),Math.abs(z))<104||Math.abs(x)<9||R()>woodAt(x,z)||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<3.4))continue;tree(x,z,.75+R()*.6,R()*3|0)}
  for(const[x,z,v]of[[-70,52,0],[-52,55,1],[-70,70,2],[-28,90,0],[-56,92,1],[30,92,0],[50,92,1],[70,56,2],[70,90,0],[10,84,2],[-10,88,2],[-9,42,0],[9.5,38,3],[50,53,1],[34,54,0],[-34,54,1],[-68,34,0],[68,34,3],[-48,30,3],[12,112,0],[-24,112,1]])tree(x,z,.7+R()*.3,v);
  plants.mats={grass:foliage('grass'),leaf:foliage('leaf'),pine:foliage('pine')};const G=rng(99);plants.grass=tuft(G,11,.72,.032,.3,.55,'#5b6233','#c9c58c');plants.wheat=tuft(G,10,.95,.022,.34,.3,'#8f7440','#f0d692');plants.flower=flowerGeo(G);
  const put=(a,geo,scale,cols,shadow,turn)=>{const m=new THREE.InstancedMesh(geo,plants.mats.leaf,a.length),c=new THREE.Color();a.forEach(([x,z],i)=>{const s=scale[0]+R()*scale[1];m.setMatrixAt(i,mat4(x,height(x,z)-.04,z,s,s*(.85+R()*.3),s,turn===undefined?R()*6.3:turn+(R()-.5)*.8));m.setColorAt(i,c.set(cols[R()*cols.length|0]).convertSRGBToLinear().multiplyScalar(1.25))});m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;scene.add(m)};
  const pick=(n,test)=>{const a=[];for(let i=0;i<n*8&&a.length<n;i++){const x=(R()-.5)*290,z=(R()-.5)*290;if(test(x,z)&&FREE(x,z)&&roadD(x,z)>4.5&&digAt(x,z)<.1)a.push([x,z])}return a};
  put(pick(330,(x,z)=>woodAt(x,z)>.5),tuft(G,46,.95,.085,.42,.75,'#3f4f26','#90a052'),[.8,.9],['#7f9450','#8f9a55','#6c8547'],true);
  {const a=[];for(let x=14;x<=80;x+=1.05)for(let z=-84;z<=-34;z+=1.5){const X=x+(R()-.5)*.4,Z=z+(R()-.5)*.4;if(digAt(X,Z)<.12&&FREE(X,Z)&&vn(X*.12,Z*.12)>.27)a.push([X,Z])}put(a,sunflowerGeo(),[.85,.3],['#ffffff','#f4ecd8'],false,.5)}
  for(let i=0;i<90;i++){const x=(R()-.5)*304,z=(R()-.5)*304;if(roadD(x,z)<6||inTown(x,z)||digAt(x,z)>.1||!FREE(x,z))continue;const s=.2+R()*R()*.9,y=height(x,z);at(x,z).ball(x,y+s*.2,z,s,tint('#858880',.85+R()*.25),.7,1,1,R()*6,.08);if(s>.6)solid({x,z,r:s*.8,y0:y-1,y1:y+s*.6})}
  bakeBlock();
  for(const b of chunks.values()){const m=new THREE.Mesh(b.geo(),mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
  for(let v=0;v<KIND;v++)for(const[k,f]of[['near',true],['far',false]]){const m=new THREE.InstancedMesh(leafTree(41+v*13,f,v),plants.mats.pine,plants.trees.length);m.count=0;m.frustumCulled=false;m.castShadow=f;m.receiveShadow=true;plants[k].push(m);scene.add(m)}
}
const FREE=(x,z)=>{for(let i=gi(x-.5);i<=gi(x+.5);i++)for(let j=gi(z-.5);j<=gi(z+.5);j++)for(const o of grid[j*GN+i])if(o.r?Math.hypot(o.x-x,o.z-z)<o.r+.5:x>o.x0-.5&&x<o.x1+.5&&z>o.z0-.5&&z<o.z1+.5)return false;return true};

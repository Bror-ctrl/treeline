// Network: the host's browser runs the world; friends connect straight to it with a room code (WebRTC through PeerJS).
const PROTO=1,PFX='treeline-'+PROTO+'-';
const net={peer:null,host:true,code:'',id:'host',slot:0,conns:new Map(),up:null,last:0,on:{},
  opts(){return{debug:0,...(window.TL_PEER||{})}},
  makeCode(){const a='ABCDEFGHJKMNPQRSTUVWXYZ';return Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>a[v%a.length]).join('')},
  hostGame(){return new Promise((ok,no)=>{let tries=0;const go=()=>{const code=net.makeCode(),p=net.peer=new Peer(PFX+code,net.opts());
      const t=setTimeout(()=>no(new Error('The connection service did not answer. Check the internet connection and try again.')),15000);
      p.on('open',()=>{clearTimeout(t);net.host=true;net.code=code;ok(code)});
      p.on('connection',c=>net.accept(c));
      p.on('disconnected',()=>{if(net.peer===p&&!p.destroyed)setTimeout(()=>{try{p.disconnected&&!p.destroyed&&p.reconnect()}catch{}},2000)});
      p.on('error',e=>{if(e.type==='unavailable-id'&&tries++<4){clearTimeout(t);p.destroy();go()}else if(!net.code){clearTimeout(t);no(new Error('Could not open a room ('+e.type+').'))}})};go()})},
  accept(c){
    c.on('data',m=>{if(!m||typeof m!=='object')return;let q=net.conns.get(c.peer);
      if(m.t==='hi'){if(q&&q.c===c)return;if(m.v!==PROTO){c.send({t:'no',why:'Your game version is different from the host. Reload the page.'});return}
        const used=[0,...[...net.conns.values()].map(x=>x.slot)],slot=[1,2,3].find(i=>!used.includes(i));if(!slot){c.send({t:'no',why:'That game is full (4 players).'});return}
        q={c,slot,at:performance.now()};net.conns.set(c.peer,q);c.send({t:'ok',slot,id:c.peer});net.on.join?.(c.peer,slot,clean(m.n));return}
      if(!q||q.c!==c)return;q.at=performance.now();
      if(m.t==='s')net.on.state?.(c.peer,m.s);else if(m.t==='e')net.on.event?.(c.peer,m.e);else if(m.t==='bye')net.drop(c.peer)});
    c.on('close',()=>{if(net.conns.get(c.peer)?.c===c)net.drop(c.peer)});c.on('error',()=>{})},
  drop(id){const q=net.conns.get(id);if(!q)return;net.conns.delete(id);net.on.leave?.(id);setTimeout(()=>q.c.close(),200)},
  joinGame(code,name){return new Promise((ok,no)=>{const p=net.peer=new Peer(undefined,net.opts());let done=false;
      const fail=s=>{if(done)return;done=true;clearTimeout(t);try{p.destroy()}catch{}net.peer=null;no(new Error(s))},t=setTimeout(()=>fail('Could not connect to the host. One of your networks may block direct connections.'),20000);
      p.on('error',e=>fail(e.type==='peer-unavailable'?'No game found with the code '+code+'.':'Could not connect ('+e.type+').'));
      p.on('open',()=>{const c=p.connect(PFX+code,{serialization:'json',reliable:true});
        c.on('open',()=>c.send({t:'hi',v:PROTO,n:name}));
        c.on('data',m=>{net.last=performance.now();if(m.t==='ok'){done=true;clearTimeout(t);net.host=false;net.up=c;net.id=m.id;net.slot=m.slot;net.code=code;ok()}
          else if(m.t==='no')fail(m.why);else if(m.t==='w')net.on.world?.(m);else if(m.t==='e')net.on.event?.(m.from,m.e)});
        c.on('close',()=>{if(done&&net.up===c)net.on.lost?.()})})})},
  room(c){return c.open&&(c.dataChannel?.bufferedAmount||0)<30000},
  world(m){for(const q of net.conns.values())if(net.room(q.c))q.c.send(m)},
  state(s){if(net.up&&net.room(net.up))net.up.send({t:'s',s})},
  event(e,to){if(net.host){for(const[id,q]of net.conns)if(!to||to===id)if(q.c.open)q.c.send({t:'e',from:net.id,e})}else if(net.up?.open)net.up.send({t:'e',e})},
  relay(from,e){for(const[id,q]of net.conns)if(id!==from&&q.c.open)q.c.send({t:'e',from,e})},
  check(){const n=performance.now();if(net.host){for(const[id,q]of net.conns)if(n-q.at>12000)net.drop(id)}else if(net.up&&n-net.last>12000)net.on.lost?.()},
  close(){try{net.up?.send({t:'bye'})}catch{}const p=net.peer;net.peer=null;net.up=null;net.conns.clear();net.host=true;net.code='';net.id='host';net.slot=0;if(p)setTimeout(()=>p.destroy(),150)}
};
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,14)||'Soldier';

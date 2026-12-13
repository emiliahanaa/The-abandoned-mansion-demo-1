(()=>{
const $=s=>document.querySelector(s),T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),KEY='mansion-save';
const canvas=$('#c'),R=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.1,90);
scene.background=new T.Color(0x1b2422);scene.fog=new T.FogExp2(0x1b2422,.055);
scene.add(new T.HemisphereLight(0x8fa6b0,0x20180f,.65));
const moon=new T.DirectionalLight(0x9fb4d0,.6);moon.position.set(10,25,12);moon.castShadow=true;
Object.assign(moon.shadow.camera,{left:-35,right:35,top:35,bottom:-35});scene.add(moon);
const lantern=new T.PointLight(0xe0a030,1,11);scene.add(lantern);
const flash=new T.PointLight(0xffd080,0,10);scene.add(flash);

const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshStandardMaterial({color:c,roughness:.9}));
function box(w,h,d,c,x,y,z,parent=scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const walls=[];
function wall(x,z,w,d,h=4,c=0x4a453c){const m=box(w,h,d,c,x,h/2,z);const b=new T.Box3().setFromObject(m);b.mesh=m;walls.push(b);return b}

// World: village (z>0), mansion (z<0)
box(52,.2,62,0x2b3024,0,-.1,0);box(24,.02,30,0x3a2a20,0,.02,-15);
wall(-25,0,1,62);wall(25,0,1,62);wall(0,31,50,1);wall(0,-31,50,1);
wall(-13.5,0,23,1,6);wall(13.5,0,23,1,6);
const door=wall(0,0,4,.6,4,0x6b2f1c);
wall(-12,-15,1,30,5);wall(12,-15,1,30,5);wall(-7,-17,10,1);wall(7,-17,10,1);
[[-14,18],[13,20],[-12,7],[15,8]].forEach(([x,z])=>{wall(x,z,6,5,3,0x51412f);box(6.6,.5,5.6,0x2a1c16,x,3.2,z);box(1,1.2,.1,0xe0a030,x,1.5,z+2.53)});
[[-6,-8],[6,-9],[-5,-24],[5,-24]].forEach(([x,z])=>wall(x,z,1,1,4,0x77705f));
for(let i=0;i<60;i++){const x=(i%2?1:-1)*(18+Math.random()*6),z=Math.random()*29+1;box(.4,4,.4,0x2e2118,x,2,z);box(1.8,2,1.8,0x17251a,x,4,z)}
const rain=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0x8899aa,size:.05}));
const drops=new Float32Array(1800);for(let i=0;i<600;i++)drops.set([Math.random()*50-25,Math.random()*10,Math.random()*31],i*3);
rain.geometry.setAttribute('position',new T.BufferAttribute(drops,3));scene.add(rain);

function human(skin,cloth,s=1){const g=new T.Group(),limb=(x,y,len,c,w)=>{const p=new T.Group();p.position.set(x,y,0);box(w,len,w,c,0,-len/2,0,p);g.add(p);return p};
box(.6,.7,.35,cloth,0,1.2,0,g);box(.34,.34,.34,skin,0,1.73,0,g);
g.legs=[limb(-.17,.85,.85,0x24242a,.22),limb(.17,.85,.85,0x24242a,.22)];g.arms=[limb(-.41,1.5,.75,cloth,.17),limb(.41,1.5,.75,cloth,.17)];
g.scale.setScalar(s);scene.add(g);return g}
const hero=human(0xc99a78,0x35506b);
const gun=box(.1,.14,.5,0x111111,0,-.78,-.1,hero.arms[1]);gun.rotation.x=Math.PI/2;

const W=[{n:'Handgun',mag:10,dmg:34,cd:.4,rel:1.3,pel:1,spread:.008,len:.4},
{n:'Shotgun',mag:5,dmg:22,cd:.95,rel:2,pel:8,spread:.07,len:.8},
{n:'Rifle',mag:5,dmg:120,cd:1.2,rel:1.8,pel:1,spread:.001,len:1.1}];
const TYPES={villager:[90,1.3,10,1,0x7d8a63,0x5b4a36],runner:[60,3.4,8,.92,0x9aa17a,0x6e2a22],brute:[260,1.1,24,1.35,0x6f6a55,0x33302a],spitter:[80,1.2,9,1,0x8fbf55,0x3d4a2a],boss:[800,2,30,1.8,0x8a4a4a,0x241418]};
const spawns=[['villager',-5,14],['villager',8,12],['villager',-18,13],['runner',17,15],['villager',4,4],['spitter',-6,-13],['runner',7,-14],['brute',0,-11],['boss',0,-26]];
const enemies=spawns.map(([t,x,z],id)=>{const d=TYPES[t];return{id,t,x,z,max:d[0],speed:d[1],dmg:d[2],s:d[3],m:human(d[4],d[5],d[3])}});
const loot=[['handgun',2,16,0xc8b060],['shotgun',-18,21,0x886644],['heal',18,24,0x44aa55],['key',-14,13,0xffd23f],['rifle',9,-4,0x556677],['handgun',-9,-5,0xc8b060],['shells',9,-14,0xaa3322],['heal',-9,-15,0x44aa55],['rounds',-8,-20,0x99bbcc],['handgun',8,-20,0xc8b060],['heal',8,-27,0x44aa55],['note',-3,4,0xeeeedd],['radio',0,-29,0x33ccff]]
.map(([t,x,z,c],id)=>({id,t,x,z,m:box(.4,.3,.4,c,x,.5,z)}));

let S,state='menu',yaw=0,pitch=0,cool=0,reload=0,recoil=0,swing=0,walk=0,msgT=0,taken,dead;
const keys={},btn={},joy={x:0,y:0};
const say=(t,s=3)=>{$('#msg').textContent=t;msgT=s};

let ac,vol;
function audio(){if(ac)return ac.resume();ac=new(window.AudioContext||window.webkitAudioContext);vol=ac.createGain();vol.gain.value=+$('#vol').value;vol.connect(ac.destination);
[55,58.3].forEach(f=>tone(f,0,.05,'sawtooth'))}
function tone(f,dur,g=.2,type='square'){if(!ac)return;const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.value=g;o.connect(a);a.connect(vol);o.start();
if(dur){a.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.stop(ac.currentTime+dur)}}

function reset(saved){S=saved||{x:0,z:27,hp:100,w:0,own:[1,0,0],clip:[10,5,5],ammo:[30,0,0],heals:1,key:false,open:false,taken:[],dead:[]};
taken=new Set(S.taken);dead=new Set(S.dead);yaw=0;pitch=-.1;cool=reload=0;btn.aim=false;$('[data-a=aim]').classList.remove('on');
hero.position.set(S.x,0,S.z);loot.forEach(l=>l.m.visible=!taken.has(l.id));
door.mesh.visible=!S.open;const i=walls.indexOf(door);if(S.open&&i>=0)walls.splice(i,1);if(!S.open&&i<0)walls.push(door);
enemies.forEach((e,i)=>{const[,x,z]=spawns[i];e.hp=dead.has(e.id)?0:e.max;e.seen=false;e.cd=1;e.hit=0;e.m.position.set(x,0,z);e.m.rotation.set(0,Math.PI,0);e.m.visible=e.hp>0});gunLook()}
function save(){Object.assign(S,{x:hero.position.x,z:hero.position.z,taken:[...taken],dead:[...dead]});try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
function menu(mode,text){state=mode;$('#menu').hidden=false;$('#resume').hidden=mode!=='pause';$('#cont').hidden=!load();if(text)$('#text').textContent=text;joy.x=joy.y=0;document.exitPointerLock?.()}
function play(){audio();state='play';$('#menu').hidden=true;resize()}

function blocked(x,z,r){return walls.some(b=>x>b.min.x-r&&x<b.max.x+r&&z>b.min.z-r&&z<b.max.z+r)}
function move(p,dx,dz,r=.4){if(!blocked(p.x+dx,p.z,r))p.x+=dx;if(!blocked(p.x,p.z+dz,r))p.z+=dz}
function wallDist(ray){let d=60;const p=V();walls.forEach(b=>{if(ray.intersectBox(b,p))d=Math.min(d,p.distanceTo(ray.origin))});return d}
function hurtEnemy(e,n){e.hp-=n;e.seen=true;e.hit=.25;if(e.hp<=0){dead.add(e.id);tone(70,.6,.3,'sawtooth');if(e.t==='boss')say('It is down. Find the transmitter.',5)}}

function gunLook(){gun.scale.z=W[S.w].len/.4}
function shoot(){const w=W[S.w];if(!btn.aim)return say('Hold Aim first',1);if(cool>0||reload>0)return;
if(!S.clip[S.w]){tone(900,.05);return say('Empty. Reload.',1)}
S.clip[S.w]--;cool=w.cd;recoil=.25;flash.intensity=3;tone(S.w===1?70:S.w===2?110:170,.25,.5,'sawtooth');
const dir=V();cam.getWorldDirection(dir);
for(let i=0;i<w.pel;i++){const d=dir.clone().add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(w.spread*2)).normalize(),ray=new T.Ray(cam.position.clone(),d);
let best=wallDist(ray),who,head;enemies.forEach(e=>{if(e.hp<=0)return;[[1.72,.25,1],[1.15,.45,0],[.55,.35,0]].forEach(([y,r,h])=>{const p=V(),s=new T.Sphere(V(e.m.position.x,y*e.s,e.m.position.z),r*e.s);if(ray.intersectSphere(s,p)){const k=p.distanceTo(ray.origin);if(k<best){best=k;who=e;head=h}}})});
if(who)hurtEnemy(who,w.dmg*(head?2:1))}
pitch+=S.w?.06:.025;enemies.forEach(e=>{if(e.m.position.distanceTo(hero.position)<18)e.seen=true})}
function doReload(){const i=S.w;if(reload>0||S.clip[i]===W[i].mag||!S.ammo[i])return;reload=W[i].rel;tone(300,.15)}
function knife(){if(cool>0)return;cool=.6;swing=.35;tone(600,.1,.15,'triangle');enemies.forEach(e=>{const d=e.m.position.clone().sub(hero.position);if(e.hp>0&&d.length()<1.9&&(-d.x*Math.sin(yaw)-d.z*Math.cos(yaw))>0)hurtEnemy(e,30)})}
function swap(){let i=S.w;do i=(i+1)%3;while(!S.own[i]);S.w=i;reload=0;gunLook();say(W[i].n,1)}
function heal(){if(!S.heals||S.hp>=100)return;S.heals--;S.hp=Math.min(100,S.hp+50);tone(500,.3,.2,'sine')}
function use(){const p=hero.position;
if(!S.open&&Math.abs(p.x)<3&&Math.abs(p.z)<2){if(!S.key)return say('Locked. The key is near the western house.');S.open=true;door.mesh.visible=false;walls.splice(walls.indexOf(door),1);tone(90,.8,.3,'sawtooth');save();return say('Checkpoint. The mansion is open.')}
const l=loot.find(l=>!taken.has(l.id)&&Math.hypot(l.x-p.x,l.z-p.z)<1.8);if(!l)return say('Nothing here',1);
if(l.t==='note')return say('"Dr. Voss took the sick below the mansion. Do not trust the singing." The key was left west.',7);
if(l.t==='radio'){if(!dead.has(8))return say('Something still guards it.');try{localStorage.removeItem(KEY)}catch(e){}return menu('end','You silenced the transmission and escaped Harrow. Chapter one complete.')}
taken.add(l.id);l.m.visible=false;tone(800,.2,.2,'sine');
const a={handgun:[0,15],shells:[1,8],rounds:[2,6]}[l.t];
if(a){S.ammo[a[0]]+=a[1];say(W[a[0]].n+' ammo +'+a[1])}
else if(l.t==='shotgun'){S.own[1]=1;S.ammo[1]+=10;say('Found the shotgun')}
else if(l.t==='rifle'){S.own[2]=1;S.ammo[2]+=8;say('Found the rifle')}
else if(l.t==='heal'){S.heals++;say('Herbal tonic +1')}
else{S.key=true;say('Found the mansion key')}
save()}
const actions={shoot,reload:doReload,knife,swap,heal,use};

// Input
document.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();audio();if(state!=='play')return;
if(a==='aim'||a==='run'){btn[a]=!btn[a];b.classList.toggle('on',btn[a])}else actions[a]()}});
const J=$('#joy'),K=$('#knob');let jid=null,look=null;
function stick(e){const r=J.getBoundingClientRect();let x=(e.clientX-r.left-65)/50,y=(e.clientY-r.top-65)/50,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;K.style.transform=`translate(${x*40}px,${y*40}px)`}
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);stick(e)};J.onpointermove=e=>{if(e.pointerId===jid)stick(e)};
J.onpointerup=J.onpointercancel=()=>{jid=null;joy.x=joy.y=0;K.style.transform=''};
function turn(dx,dy){const k=.005*$('#sens').value*(btn.aim?.6:1);yaw-=dx*k;pitch=Math.max(-.6,Math.min(.5,pitch-dy*k))}
canvas.onpointerdown=e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement!==canvas){canvas.requestPointerLock?.()}}else look={id:e.pointerId,x:e.clientX,y:e.clientY}};
canvas.onpointermove=e=>{if(look&&e.pointerId===look.id){turn(e.clientX-look.x,e.clientY-look.y);look.x=e.clientX;look.y=e.clientY}};
canvas.onpointerup=canvas.onpointercancel=e=>{if(look&&e.pointerId===look.id)look=null};
addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&state==='play')turn(e.movementX*.5,e.movementY*.5)});
addEventListener('mouseup',e=>{if(e.button===2)btn.aim=false});
addEventListener('mousedown',e=>{if(document.pointerLockElement===canvas&&state==='play'){if(e.button===2)btn.aim=true;else if(e.button===0)shoot()}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{keys[e.code]=true;if(state!=='play')return;const a={KeyR:'reload',KeyE:'use',KeyF:'knife',KeyQ:'swap',KeyH:'heal'}[e.code];if(a&&!e.repeat)actions[a]();if(e.code==='KeyP'||e.code==='Escape')menu('pause')});
addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')menu('pause')});
$('#pause').onclick=()=>menu('pause','Paused');
$('#new').onclick=()=>{reset();save();play();say('Find a way into the mansion.',4)};
$('#cont').onclick=()=>{reset(load());play()};
$('#resume').onclick=play;
$('#full').onclick=()=>document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock?.('landscape')).catch(()=>{});
$('#vol').oninput=e=>{if(vol)vol.gain.value=+e.target.value};
$('#low').onchange=resize;
function resize(){const low=$('#low').checked;R.setPixelRatio(low?.75:Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=!low;Object.values(mats).forEach(m=>m.needsUpdate=true);rain.visible=!low;R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);

function update(dt){const p=hero.position;cool-=dt;msgT-=dt;recoil=Math.max(0,recoil-dt);swing=Math.max(0,swing-dt);flash.intensity*=.7;
if(msgT<0)$('#msg').textContent='';
if(reload>0&&(reload-=dt)<=0){const i=S.w,n=Math.min(W[i].mag-S.clip[i],S.ammo[i]);S.clip[i]+=n;S.ammo[i]-=n}
let ix=joy.x+(keys.KeyD?1:0)-(keys.KeyA?1:0),iy=joy.y+(keys.KeyS?1:0)-(keys.KeyW?1:0);
const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
const run=btn.run||keys.ShiftLeft,sp=btn.aim?0:(run?5:2.6),s=Math.sin(yaw),c=Math.cos(yaw),moving=sp&&l>.1;
if(moving){move(p,(ix*c+iy*s)*sp*dt,(iy*c-ix*s)*sp*dt);const before=walk;walk+=dt*sp*2.6;if(Math.floor(before/Math.PI)!==Math.floor(walk/Math.PI))tone(60,.08,.15,'triangle')}
hero.rotation.y=yaw;const a=moving?Math.sin(walk)*.7:0;hero.legs[0].rotation.x=a;hero.legs[1].rotation.x=-a;
hero.arms[0].rotation.x=btn.aim?1.45:-a;
hero.arms[1].rotation.x=swing?1.8-swing*4:btn.aim?1.57+recoil*2:reload>0?.8:a;
enemies.forEach(e=>{const m=e.m;if(e.hp<=0){m.rotation.x=Math.max(-1.55,m.rotation.x-dt*3);m.position.y=.2;return}
const dx=p.x-m.position.x,dz=p.z-m.position.z,d=Math.hypot(dx,dz);e.cd-=dt;e.hit-=dt;
if(!e.seen&&d<11&&wallDist(new T.Ray(V(m.position.x,1,m.position.z),V(dx,0,dz).normalize()))>d){e.seen=true;tone(95,.7,.2,'sawtooth')}
if(!e.seen)return;m.rotation.y=Math.atan2(-dx,-dz);
const reach=e.t==='spitter'?7:1.3*e.s;let w=0;
if(e.hit<=0&&d>reach){const v=e.speed*(e.t==='boss'&&e.hp<400?1.7:1)*dt/d;move(m.position,dx*v,dz*v,.35*e.s);w=Math.sin(performance.now()/1000*e.speed*4+e.id)*.6}
else if(e.hit<=0&&e.cd<0){e.cd=1.6;if(wallDist(new T.Ray(V(m.position.x,1,m.position.z),V(dx,0,dz).normalize()))>d){S.hp-=e.dmg;tone(45,.3,.5,'sawtooth');document.body.style.filter='sepia(1) hue-rotate(-50deg) saturate(3)';setTimeout(()=>document.body.style.filter='',150)}}
m.legs[0].rotation.x=w;m.legs[1].rotation.x=-w;m.arms.forEach(q=>q.rotation.x=e.cd>1.3?2:1.4);m.rotation.x=e.hit>0?.25:0});
if(S.hp<=0)return menu('over','You were overrun. Continue from your last checkpoint.');
const drop=rain.geometry.attributes.position;for(let i=0;i<600;i++){let y=drop.getY(i)-12*dt;drop.setY(i,y<0?10:y)}drop.needsUpdate=true}

function view(){const p=hero.position,f=V(-Math.sin(yaw),0,-Math.cos(yaw)),r=V(Math.cos(yaw),0,-Math.sin(yaw)),head=V(p.x,1.75,p.z);
const want=head.clone().addScaledVector(f,btn.aim?-1.5:-3.2).addScaledVector(r,btn.aim?.75:.55).add(V(0,.25,0)),to=want.clone().sub(head),len=to.length(),ray=new T.Ray(head,to.normalize());
cam.position.copy(head).addScaledVector(to,Math.min(len,Math.max(.3,wallDist(ray)-.2)));
cam.lookAt(cam.position.clone().addScaledVector(f,Math.cos(pitch)).add(V(0,Math.sin(pitch),0)));
lantern.position.set(p.x,2.6,p.z);flash.position.copy(head).addScaledVector(f,1)}
function hud(){$('#hp').style.width=Math.max(0,S.hp)+'%';$('#ammo').textContent=`${W[S.w].n} ${reload>0?'reloading':S.clip[S.w]+' / '+S.ammo[S.w]} | Tonics ${S.heals}${S.key?' | Key':''}`;
$('#obj').textContent=!S.key?'Find the mansion key':!S.open?'Unlock the mansion door':!dead.has(8)?'Destroy the creature in the back hall':'Take the transmitter';
$('#cross').style.display=btn.aim?'block':'none'}
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(state==='play')update(dt);view();hud();R.render(scene,cam)}
reset();resize();menu('menu');requestAnimationFrame(loop);
})();

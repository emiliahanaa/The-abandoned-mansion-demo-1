import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const game = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111716);
scene.fog = new THREE.FogExp2(0x111716, 0.012);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.1, 100);
let renderer;
try { renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'}); }
catch (err) {
  const loading = document.querySelector('#loading');
  loading.innerHTML = '<b>3D SCENE COULD NOT START</b><small>Is browser hardware acceleration / WebGL enabled? Try opening the game in Chrome.</small>';
  throw err;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
game.prepend(renderer.domElement);

const clock = new THREE.Clock();
const mats = {};
function mat(name,color,rough=0.9,extra={}){return mats[name]=new THREE.MeshStandardMaterial({color,roughness:rough,...extra})}
mat('stone',0x56564c); mat('darkStone',0x292e2b); mat('wood',0x49372a); mat('wood2',0x73553a);
mat('floor',0x393b34); mat('metal',0x77786c,0.45, {metalness:.55}); mat('cloth',0x303a37);
mat('skin',0xb18a6b); mat('black',0x171c1b); mat('gold',0xa88c4f,0.55,{metalness:.4});
mat('key',0xd4b55f,0.35,{metalness:.7, emissive:0x49300b, emissiveIntensity:.3});
mat('enemy',0x4a5a48); mat('eye',0xb79b63,0.3,{emissive:0x594019,emissiveIntensity:1});
mat('glass',0x17211e,.2,{transparent:true,opacity:.45});
const texCanvas=document.createElement('canvas'); texCanvas.width=128;texCanvas.height=128;
const ctx=texCanvas.getContext('2d');ctx.fillStyle='#55544a';ctx.fillRect(0,0,128,128);
for(let i=0;i<900;i++){let v=60+Math.random()*70;ctx.fillStyle=`rgba(${v},${v},${v-5},${Math.random()*.16})`;ctx.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*3,1+Math.random()*3)}
const stoneTex=new THREE.CanvasTexture(texCanvas);stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;stoneTex.repeat.set(2,2);mats.stone.map=stoneTex;
function box(w,h,d,material,x,y,z, parent=scene, cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function cyl(rt,rb,h,material,x,y,z,parent=scene,seg=10){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function light(color,intensity,pos,dist=14){const l=new THREE.PointLight(color,intensity,dist,2);l.position.set(...pos);l.castShadow=true;scene.add(l);return l}
scene.add(new THREE.HemisphereLight(0x9ba8a0,0x201b16,1.15));
const moon=new THREE.DirectionalLight(0xa9b8b2,1.25);moon.position.set(-5,10,6);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);

// Forest clearing and mansion approach
box(80,.2,80,mat('ground',0x202820),0,-.18,0);
for(let i=0;i<34;i++){const x=(Math.random()-.5)*48,z=(Math.random()-.5)*48;if(Math.abs(x)<7&&z>-13&&z<9)continue;
 const trunk=cyl(.18,.28,3.8,mat('bark',0x29251e),x,1.8,z);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.5,4,7),mat('leaves',0x1c2922));crown.position.set(x,4.3,z);crown.castShadow=true;scene.add(crown);}
const pathMat=mat('path',0x34352e);box(8,.05,24,pathMat,0,-.04,3);
function buildRoom(cx,cz,w,d,h=5,openFront=false){
 box(w,.35,d,mats.floor,cx,-.05,cz);
 box(w,.35,d,mats.darkStone,cx,h,cz);
 // side walls
 box(.45,h,d,mats.stone,cx-w/2,h/2,cz);box(.45,h,d,mats.stone,cx+w/2,h/2,cz);
 box(w,h,.45,mats.stone,cx,h/2,cz-d/2);
 // Leave the entrance side open so the third-person camera can see into the room.
 if(!openFront) box(w,h,.45,mats.stone,cx,h/2,cz+d/2);
 // wall trim
 box(w,.18,.5,mats.wood2,cx,.65,cz-d/2+.25);box(w,.18,.5,mats.wood2,cx,h-.65,cz-d/2+.25);
}
buildRoom(0,0,12,18,5.6,true);
buildRoom(0,-15,12,12,5.6,true);
// Connect hallway openings visually with door frames and interior arch
// Entrance front wall with central doorway gap: cover left/right and lintel
box(3.5,5.6,.45,mats.stone,-4.25,2.8,9);
box(3.5,5.6,.45,mats.stone,4.25,2.8,9);
box(5,1.2,.5,mats.stone,0,5,9);
for(let x=-5;x<=5;x+=2.5){box(.12,5.5,.14,mats.wood2,x,2.75,-8.7);box(.12,5.5,.14,mats.wood2,x,2.75,8.7)}
// side rooms furniture
for(const z of [-5,5]){box(2.8,.45,1.2,mats.wood,-3.7,.65,z);box(2.5,.12,1,mats.wood2,-3.7,.93,z);cyl(.08,.08,.7,mats.metal,-4.6,.28,z-.35);cyl(.08,.08,.7,mats.metal,-2.8,.28,z-.35);}
box(1.8,2.8,.3,mats.wood2,0,1.4,-17.5);
for(let i=0;i<4;i++)box(1.6,.13,.35,mats.wood,0,.5+i*.55,-16.9);
// Pillars, lamps
for(const x of [-5.2,5.2])for(const z of [-7,0,7]){box(.65,5,.65,mats.darkStone,x,2.5,z);box(.85,.25,.85,mats.wood2,x,4.9,z);light(0xe3a85f,1.1,[x,3.7,z],7);}
light(0xffc27a,2.0,[0,4.8,-2],12);light(0xffc27a,1.5,[0,4.6,13],10);
// Chandeliers
const chain=cyl(.035,.035,1.3,mats.metal,0,4.8,0);const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.06,6,12),mats.gold);ring.rotation.x=Math.PI/2;ring.position.set(0,4,0);scene.add(ring);
for(let i=0;i<6;i++){let a=i*Math.PI/3; cyl(.07,.07,.35,mats.gold,Math.cos(a)*.7,3.85,Math.sin(a)*.7);light(0xffb96b,.18,[Math.cos(a)*.7,3.7,Math.sin(a)*.7],4)}
// Door at rear, key pedestal in front chamber
const exitDoor=new THREE.Group();scene.add(exitDoor);
box(2.7,4.2,.32,mats.wood2,0,2.1,-8.45,exitDoor);box(2.35,3.8,.12,mats.wood,0,2.1,-8.25,exitDoor);
for(let y=.55;y<4;y+=.65)box(2.2,.07,.08,mats.gold,0,y,-8.15,exitDoor);
cyl(.11,.11,.12,mats.gold,1,2,-8.08,exitDoor);
const keyGroup=new THREE.Group();scene.add(keyGroup);
cyl(.16,.16,.08,mats.key,-3,1.3,-5,keyGroup,12);
const keyRing=new THREE.Mesh(new THREE.TorusGeometry(.14,.035,6,12),mats.key);keyRing.rotation.x=Math.PI/2;keyRing.position.set(-3,1.48,-5);keyGroup.add(keyRing);
box(.45,.65,.45,mats.wood2,-3,.42,-5);
light(0xd6b35d,.7,[-3,2,-5],4);

// Character: original stylized agent model, procedural limb animation
const player=new THREE.Group();scene.add(player);
const torso= new THREE.Group();player.add(torso);
const body= new THREE.Mesh(new THREE.BoxGeometry(.72,.9,.38),mats.cloth);body.position.y=1.35;body.castShadow=true;torso.add(body);
const vest=new THREE.Mesh(new THREE.BoxGeometry(.75,.48,.4),mats.darkStone);vest.position.set(0,1.4,-.01);vest.castShadow=true;torso.add(vest);
const head=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),mats.skin);head.position.y=2.05;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.235,10,7,0,Math.PI*2,0,Math.PI*.55),mats.wood);hair.position.y=2.1;player.add(hair);
const legs=[];
for(const x of [-.22,.22]){const g=new THREE.Group();g.position.set(x,.95,0);player.add(g);const leg=new THREE.Mesh(new THREE.BoxGeometry(.25,.85,.3),mats.darkStone);leg.position.y=-.35;leg.castShadow=true;g.add(leg);const boot=new THREE.Mesh(new THREE.BoxGeometry(.29,.18,.43),mats.black);boot.position.set(0,-.75,-.06);g.add(boot);legs.push(g);}
const arms=[];
for(const x of [-.48,.48]){const g=new THREE.Group();g.position.set(x,1.65,0);player.add(g);const arm=new THREE.Mesh(new THREE.BoxGeometry(.22,.72,.24),mats.cloth);arm.position.y=-.3;arm.castShadow=true;g.add(arm);arms.push(g);}
player.position.set(0,0,5.7);

// Enemy in the far room, atmospheric stalking presence
const enemy=new THREE.Group();scene.add(enemy);enemy.position.set(2.5,0,-15);
const ebody=new THREE.Mesh(new THREE.BoxGeometry(.65,1.05,.42),mats.enemy);ebody.position.y=1.25;ebody.castShadow=true;enemy.add(ebody);
const ehead=new THREE.Mesh(new THREE.SphereGeometry(.26,10,8),mats.enemy);ehead.position.y=2;enemy.add(ehead);
for(const x of [-.1,.1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),mats.eye);e.position.set(x,2.03,-.22);enemy.add(e);}
for(const x of [-.2,.2]){const l=new THREE.Mesh(new THREE.BoxGeometry(.22,.8,.25),mats.enemy);l.position.set(x,.45,0);enemy.add(l);}
light(0x9a372b,.6,[2.5,2,-15],5);

// Decorative windows
for(const x of [-5.75,5.75])for(const z of [-14,14]){box(.08,2.2,1.5,mats.glass,x,3,z);box(.12,2.4,.12,mats.wood2,x,3,z-.8);box(.12,2.4,.12,mats.wood2,x,3,z+.8);box(.12,.12,1.6,mats.wood2,x,3,z);}
const collisionBounds={minX:-5.3,maxX:5.3,minZ:-20.4,maxZ:8.15};
const keys={};let joy={x:0,y:0},look={x:0,y:0},running=false,hasKey=false,paused=false,won=false,health=100;
let yaw=0,pitch=-.08,toastTimer=0,lastPrompt='',enemyActive=false;
const isMobile=matchMedia('(pointer:coarse)').matches||innerWidth<800;
function showToast(t){const el=document.querySelector('#toast');el.textContent=t;el.style.opacity=1;toastTimer=2.2;}
function setObjective(t){document.querySelector('#objective').textContent=t;}
function interact(){if(paused||won)return;
 const kp=new THREE.Vector3(-3,0,-5).distanceTo(player.position);
 const dp=new THREE.Vector3(0,0,-8.2).distanceTo(player.position);
 if(!hasKey&&kp<2.2){hasKey=true;keyGroup.visible=false;document.querySelector('#inventory').textContent='KEY: YES';setObjective('Unlock the main exit.');showToast('Old brass key collected.');return;}
 if(dp<3.2){if(!hasKey){showToast('The door is locked. Find the brass key.');}else{won=true;document.querySelector('#overlay-title').textContent='ESCAPED';document.querySelector('#overlay-text').textContent='You escaped the mansion… but the mystery remains.';document.querySelector('#resume').style.display='none';document.querySelector('#overlay').classList.remove('hidden');}}
 else showToast('Nothing to interact with here.');
}
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if(e.code==='Escape')togglePause(true);});
document.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!isMobile)renderer.domElement.setPointerCapture(e.pointerId);});
let mouseDown=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){mouseDown=true;lastX=e.clientX;lastY=e.clientY;}});
window.addEventListener('pointerup',()=>mouseDown=false);
window.addEventListener('pointermove',e=>{if(mouseDown&&!isMobile){yaw-= (e.clientX-lastX)*.004;pitch=Math.max(-.48,Math.min(.28,pitch+(e.clientY-lastY)*.002));lastX=e.clientX;lastY=e.clientY;}});
const zone=document.querySelector('#stick-zone'),stick=document.querySelector('#stick');let joyId=null;
zone.addEventListener('pointerdown',e=>{joyId=e.pointerId;zone.setPointerCapture(joyId);updateJoy(e);});
zone.addEventListener('pointermove',e=>{if(e.pointerId===joyId)updateJoy(e);});
function updateJoy(e){const r=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy);if(len>max){dx*=max/len;dy*=max/len;}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;}
function resetJoy(){joy={x:0,y:0};joyId=null;stick.style.transform='translate(0,0)';}
zone.addEventListener('pointerup',resetJoy);zone.addEventListener('pointercancel',resetJoy);
const lookEl=document.querySelector('#touch-look');let lookId=null,lx=0,ly=0;
lookEl.addEventListener('pointerdown',e=>{lookId=e.pointerId;lx=e.clientX;ly=e.clientY;lookEl.setPointerCapture(lookId);});
lookEl.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;let dx=e.clientX-lx,dy=e.clientY-ly;yaw-=dx*.008;pitch=Math.max(-.5,Math.min(.25,pitch+dy*.004));lx=e.clientX;ly=e.clientY;});
lookEl.addEventListener('pointerup',()=>lookId=null);lookEl.addEventListener('pointercancel',()=>lookId=null);
document.querySelector('#interact').addEventListener('pointerdown',e=>{e.preventDefault();interact()});
document.querySelector('#run').addEventListener('pointerdown',()=>running=true);document.querySelector('#run').addEventListener('pointerup',()=>running=false);document.querySelector('#run').addEventListener('pointercancel',()=>running=false);
function togglePause(force){paused=force??!paused;document.querySelector('#overlay').classList.toggle('hidden',!paused);if(paused){document.querySelector('#overlay-title').textContent='PAUSED';document.querySelector('#overlay-text').textContent='The mansion is waiting.';document.querySelector('#resume').style.display='inline-block';}}
document.querySelector('#pause').onclick=()=>togglePause(true);document.querySelector('#resume').onclick=()=>togglePause(false);
document.querySelector('#restart').onclick=()=>location.reload();
function update(dt,t){
 if(paused||won)return;
 let forward=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y;
 let side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
 const len=Math.hypot(forward,side);if(len>1){forward/=len;side/=len;}
 const moving=len>.08;const sprint=running||keys.ShiftLeft||keys.ShiftRight;const speed=sprint?4.2:2.5;
 const angle=yaw;
 const dx=(Math.sin(angle)*forward+Math.cos(angle)*side)*speed*dt;
 const dz=(-Math.cos(angle)*forward+Math.sin(angle)*side)*speed*dt;
 const nx=THREE.MathUtils.clamp(player.position.x+dx,collisionBounds.minX,collisionBounds.maxX);
 const nz=THREE.MathUtils.clamp(player.position.z+dz,collisionBounds.minZ,collisionBounds.maxZ);
 // Restrict movement around the dividing wall between front and rear hall; doorway is central.
 if(nz< -8.2 && Math.abs(nx)>1.9){player.position.x=nx;player.position.z=Math.max(player.position.z,-8.15);showToast('The passage is blocked.');}
 else {player.position.x=nx;player.position.z=nz;}
 if(moving){player.rotation.y=Math.atan2(dx,-dz);const swing=Math.sin(t*(sprint?11:7))*.55;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.6;arms[1].rotation.x=swing*.6;}else{legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,8,dt));arms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,8,dt));}
 torso.position.y=moving?Math.abs(Math.sin(t*8))*.035:0;
 // Follow camera, over-the-shoulder
 const target=new THREE.Vector3(player.position.x,1.55,player.position.z);
 const back=new THREE.Vector3(Math.sin(yaw)*5.2,2.15+pitch*3,Math.cos(yaw)*5.2);
 const desired=target.clone().add(back);camera.position.lerp(desired,1-Math.exp(-5*dt));camera.lookAt(target.x,target.y+pitch,target.z);
 // Enemy begins to approach when player reaches back room
 if(player.position.z<-8.5)enemyActive=true;
 if(enemyActive){const dir=player.position.clone().sub(enemy.position);dir.y=0;const d=dir.length();if(d>1.8){dir.normalize();enemy.position.addScaledVector(dir,dt*.62);enemy.rotation.y=Math.atan2(dir.x,dir.z);}else if(d<1.8){health=Math.max(20,health-dt*3);document.querySelector('#healthbar').style.width=health+'%';}}
 const kp=new THREE.Vector3(-3,0,-5).distanceTo(player.position),dp=new THREE.Vector3(0,0,-8.2).distanceTo(player.position);
 let prompt='';if(!hasKey&&kp<2.2)prompt='[ E ] PICK UP BRASS KEY';else if(dp<3.2)prompt=hasKey?'[ E ] UNLOCK EXIT':'[ E ] DOOR LOCKED';document.querySelector('#prompt').style.display=prompt?'block':'none';document.querySelector('#prompt').textContent=prompt;
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)document.querySelector('#toast').style.opacity=0;}
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;update(dt,t);renderer.render(scene,camera);}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
document.querySelector('#loading').style.display='none';
window.addEventListener('error', e => {
  const el=document.querySelector('#loading');
  if(el && el.style.display!=='none'){el.style.display='flex';el.innerHTML='<b>GAME LOAD ERROR</b><small>'+String(e.message||'Unknown error').slice(0,140)+'</small>'; }
});

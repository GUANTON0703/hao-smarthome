(()=>{
const host=document.getElementById('home3d');if(!host||!window.THREE)return;
const SCALE=.015;
const world=(x,z)=>[(x-345.5)*SCALE,(z-376)*SCALE];
const FLOOR_PLAN=[
 ['living','客廳','◇',300,0,691,365,[[530,186.744,'客廳燈','','ct']]],
 ['bedroom','主臥','◇',0,0,300,380,[[150,148.696,'臥室燈','','ct']]],
 ['study','書房','◇',0,495,310,691,[[245,587.781,'書房燈','','ct'],[110,587.781,'書房燈2','','ct'],[60,558.787,'夜燈','','ct']]],
 ['wardrobe','衣物間','◇',490,480,691,691,[[540,588.94,'衣服燈','','ct']]],
 ['kitchen','廚房','◇',310,495,490,691,[[390,587.781,'廚房燈','','sw']]],
 ['ensuite','主臥廁所','◇',0,380,230,495,[[80,440,'浴室燈','','ct']]],
 ['bath','客用廁所','◇',580,345,691,480,[[620,425,'外浴室燈','','ct']]],
 ['hall','走道','◇',230,365,580,495,[]],
 ['balcony','陽台','◇',310,691,490,752,[[400,722,'陽台燈','','sw']]]
].map(([id,name,icon,x1,z1,x2,z2,lamps],i)=>{const [x,z]=world((x1+x2)/2,(z1+z2)/2);return {id,name,icon,x,z,w:(x2-x1)*SCALE,d:(z2-z1)*SCALE,bounds:[x1,z1,x2,z2],lamps,on:i!==2,brightness:75,temperature:3200};});
FLOOR_PLAN.forEach(r=>{r.lampStates=r.lamps.map(([,,name,entity,kind])=>({name,entity,kind,on:r.on,brightness:kind==='sw'?100:r.brightness,temperature:r.temperature}));});
const DEVICES=[
 [455,450,'空氣清淨機','','hall',0x9fd8e6],
 [60,667,'除濕機','','study',0xd9e2ea],
 [190,667,'風扇','','study',0xf0f0f0],
 [8,665.5,'書房空調','','study',0xe9eef2],
 [175,8,'臥室空調','','bedroom',0xe9eef2],
 [495,15,'客廳空調','','living',0xe9eef2]
];
const WALLS=[
 [0,0,80,0],[270,0,345,0],[400,0,570,0],[0,0,0,691],[691,0,691,691],
 [0,691,200,691],[290,691,370,691],[445,691,555,691],[610,691,691,691],
 [300,0,300,365],[0,380,135,380],[190,380,235,380],[0,495,235,495],
 [230,380,230,495],[300,365,300,380],
 [580,345,691,345],[580,345,580,365],[580,410,580,480],[580,480,691,480],
 [300,495,395,495],[470,495,500,495],[575,480,580,480],
 [310,495,310,691],[490,495,490,691]
];
const WINDOWS=[[80,0,270,0],[345,0,400,0],[200,691,290,691],[370,691,445,691],[555,691,610,691]];
const DOORS=[[135,380,190,380,'plastic'],[235,380,300,380,'wood'],[235,495,300,495,'wood'],[395,495,470,495,'wood'],[500,480,575,480,'wood'],[580,365,580,410,'plastic'],[570,0,691,0,'entry']];
// [x1,z1,x2,z2,height,colour,type,front]; front is the side the piece faces (N/E/S/W).
const FURNITURE=[
 [300,105,380,260,.8,0x8a8fa0,'sofa','E'],[425,0,565,30,.9,0xe9e4da,'cabinet','S'],[655,110,691,255,.5,0xc8a67c,'tv','W'],[400,144.5,450,220.5,.42,0xb98c5e,'table','E'],
 [0,127.5,185,252.5,.55,0x7f9bbd,'bed','E'],[125,430,155,475,.45,0xf4f4f1,'toilet','N'],[195,455,230,495,.82,0xc8a67c,'basin','W'],
 [305,378,440,395,.85,0xc8a67c,'shelf','S'],[300,395,455,425,.45,0xe6e1d6,'cabinet','S'],
 [660,375,691,405,.45,0xf4f4f1,'toilet','W'],[665,405,691,440,.82,0xc8a67c,'basin','W'],
 [0,497,115,635,.55,0xb7a17f,'bed','S'],[0,640,40,691,.75,0xc8a67c,'desk','E'],[48,650,81,683,.85,0x4f5d6b,'chair','W'],
 [455,530,490,650,.88,0xeeece6,'counter','W'],[585,482,691,518,1.1,0xe6dccb,'wardrobe','S'],[652,518,691,650,1.1,0xe6dccb,'wardrobe','W']
];


const still=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch{return;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,120);

scene.add(new THREE.HemisphereLight(0xb8c6d8,0x4a443c,.10));const sun=new THREE.DirectionalLight(0xaabbd0,.07);sun.position.set(-5,9,5);scene.add(sun);
const WALL_H=1.25,FT=.05,WALL=0xe7e7e2,WOOD=0x8f6442,LW=0xc8a67c,LINEN=0xf2eee6,WHITE=0xf4f4f1,DARK=0x2a2d33,STONE=0x8d9296,STEEL=0xb4bbc1,SEAM=0x7a6f62,GAIN=.82;
const PRIORITY=['bedroom','bath','wardrobe','ensuite','study','kitchen','balcony','living','hall'],RANKED=[...FLOOR_PLAN].sort((a,b)=>PRIORITY.indexOf(a.id)-PRIORITY.indexOf(b.id));
const roomAt=(px,pz)=>RANKED.find(r=>px>=r.bounds[0]&&px<=r.bounds[2]&&pz>=r.bounds[1]&&pz<=r.bounds[3]);
const roomLabels=[],pickables=[],hitTargets=[],lights=[],matCache=new Map(),tmp=new THREE.Color();let owner=null,selfGlow=0;
FLOOR_PLAN.forEach(r=>{r.mats=[];r.glow=0;r.tint=new THREE.Color(0xffc58a);});
function matFor(color,opts){const key=(owner?owner.id:'-')+':'+color+':'+selfGlow+(opts?JSON.stringify(opts):'');let m=matCache.get(key);if(!m){m=new THREE.MeshLambertMaterial({color,...opts});matCache.set(key,m);m.emissive.copy(m.color).multiplyScalar(selfGlow);if(owner)owner.mats.push({m,base:m.color.clone(),amb:selfGlow});}return m;}
function add(parent,geo,color,x,y,z,opts){const m=new THREE.Mesh(geo,matFor(color,opts));m.position.set(x,y,z);parent.add(m);if(owner){m.userData.room=owner;pickables.push(m);}return m;}
const B=(p,x,y,z,w,h,d,c)=>add(p,new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z);
const C=(p,x,y,z,rt,rb,h,c,s=18)=>add(p,new THREE.CylinderGeometry(rt,rb,h,s),c,x,y+h/2,z);
const lighter=(c,l)=>new THREE.Color(c).offsetHSL(0,0,l).getHex();

function floorTexture(room){
 const wood=['bedroom','study','wardrobe'].includes(room.id),pink=room.id==='kitchen',canvas=document.createElement('canvas');
 canvas.width=Math.max(64,Math.round(room.w*100));canvas.height=Math.max(64,Math.round(room.d*100));const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 if(wood){
  const plank=22,length=120;
  for(let x=0,col=0;x<W;x+=plank,col++){ctx.fillStyle=['#bc9469','#c5a077','#b78e64','#c09a71'][col%4];ctx.fillRect(x,0,plank,H);
   for(let y=-length;y<H;y+=length){const seam=y+(col%3)*40;ctx.fillStyle='#8f735655';ctx.fillRect(x,seam,plank,1);}
   for(let n=0;n<6;n++){ctx.strokeStyle=n%2?'#e2bc8a38':'#79573430';ctx.lineWidth=.6;ctx.beginPath();const grain=x+3+n*3;ctx.moveTo(grain,0);for(let y=0;y<=H;y+=8)ctx.lineTo(grain+Math.sin(y*.035+col+n)*1.3,y);ctx.stroke();}
   ctx.fillStyle='#81644855';ctx.fillRect(x,0,1,H);
  }
 }else{
  ctx.fillStyle=pink?'#e4c9ca':'#d0d2d1';ctx.fillRect(0,0,W,H);const tile=60;
  for(let x=0;x<W;x+=tile)for(let y=0;y<H;y+=tile){ctx.fillStyle=(x/tile+y/tile)%2?(pink?'#e9d0d0':'#d8d9d7'):(pink?'#e6cdcd':'#d4d6d4');ctx.fillRect(x+1,y+1,tile-2,tile-2);}
  ctx.strokeStyle=pink?'#f0ece8':'#e8e9e5';ctx.lineWidth=1.2;ctx.beginPath();for(let x=0;x<=W;x+=tile){ctx.moveTo(x,0);ctx.lineTo(x,H);}for(let y=0;y<=H;y+=tile){ctx.moveTo(0,y);ctx.lineTo(W,y);}ctx.stroke();
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}
FLOOR_PLAN.forEach(r=>{owner=r;const texture=floorTexture(r);r.floor=add(scene,new THREE.BoxGeometry(r.w,.1,r.d),0xffffff,r.x,.003*(PRIORITY.length-PRIORITY.indexOf(r.id)),r.z,{map:texture,emissiveMap:texture});owner=null;
});
// Walls are split at room edges into two half-thickness skins, each lit by the room on its side.
const XS=[...new Set(FLOOR_PLAN.flatMap(r=>[r.bounds[0],r.bounds[2]]))],ZS=[...new Set(FLOOR_PLAN.flatMap(r=>[r.bounds[1],r.bounds[3]]))];
function wall([x1,z1,x2,z2],h,y0,color=WALL){const horiz=z1===z2,lo=Math.min(horiz?x1:z1,horiz?x2:z2)-3,hi=Math.max(horiz?x1:z1,horiz?x2:z2)+3,pts=[lo,...(horiz?XS:ZS).filter(v=>v>lo&&v<hi).sort((a,b)=>a-b),hi];
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],mid=(a+b)/2,len=(b-a)*SCALE;for(const s of [-1,1]){owner=roomAt(horiz?mid:x1+s*6,horiz?z1+s*6:mid)||null;const [wx,wz]=world(horiz?mid:x1,horiz?z1:mid);B(scene,wx+(horiz?0:s*.025),y0,wz+(horiz?s*.025:0),horiz?len:.05,h,horiz?.05:len,color);}}owner=null;}
selfGlow=.2;WALLS.forEach(w=>wall(w,WALL_H,0));
WINDOWS.forEach(w=>{wall(w,.32,0);wall(w,.3,WALL_H-.3);const [x1,z1,x2,z2]=w,[x,z]=world((x1+x2)/2,(z1+z2)/2);B(scene,x,.32,z,Math.max((x2-x1)*SCALE,.02),WALL_H-.62,Math.max((z2-z1)*SCALE,.02),0xbcd6e6).material=new THREE.MeshLambertMaterial({color:0xbcd6e6,transparent:true,opacity:.35,depthWrite:false});});
DOORS.forEach(([x1,z1,x2,z2,kind])=>{wall([x1,z1,x2,z2],.22,WALL_H-.22);const [x,z]=world((x1+x2)/2,(z1+z2)/2);B(scene,x,.02,z,Math.max((x2-x1)*SCALE,.1),.04,Math.max((z2-z1)*SCALE,.1),kind==='plastic'?0xd4d7d5:0xa56e48);});selfGlow=0;
function fronts(g,W,D,H,y0,n){for(let i=1;i<n;i++)B(g,-W/2+W*i/n,y0+.04,D/2,.012,H-.08,.012,SEAM);for(let i=0;i<n;i++)B(g,-W/2+W*(i+(i%2?.18:.82))/n,y0+H*.5,D/2+.008,.02,Math.min(.16,H*.3),.02,DARK);}
const BUILD={
 bed(g,W,D,H,c){B(g,0,0,0,W,.28,D,WOOD);B(g,0,.28,.04,W-.08,.17,D-.16,LINEN);B(g,0,.45,D*.14,W-.02,.05,D*.6,c);B(g,0,0,-D/2+.04,W,.85,.08,WOOD);const n=W>1.3?2:1,pw=(W-.3)/n-.06;for(let i=0;i<n;i++)B(g,-W/2+.15+(i+.5)*(W-.3)/n,.45,-D/2+.3,pw,.1,.34,WHITE);},
 sofa(g,W,D,H,c){const seat=lighter(c,.06);B(g,0,.06,0,W,.3,D,c);for(let i=0;i<3;i++)B(g,-(W-.4)/2+(i+.5)*(W-.4)/3,.36,.09,(W-.4)/3-.03,.1,D-.32,seat);B(g,0,.06,-D/2+.12,W-.36,H-.06,.24,c);for(const s of [-1,1])B(g,s*(W/2-.09),.06,0,.18,.56,D,c);for(const s of [-1,1])B(g,s*(W/2-.5),.46,-D/2+.32,.38,.3,.12,lighter(c,.15));},
 tv(g,W,D,H){B(g,0,.08,0,W,.34,D,LW);fronts(g,W,D,.34,.08,3);B(g,0,.42,-D/2+.16,.28,.03,.18,DARK);B(g,0,.45,-D/2+.16,.05,.12,.04,DARK);B(g,0,.55,-D/2+.16,W*.72,.66,.05,DARK);},
 table(g,W,D,H,c){B(g,0,H-.04,0,W,.04,D,c);for(const sx of [-1,1])for(const sz of [-1,1])B(g,sx*(W/2-.05),0,sz*(D/2-.05),.04,H-.04,.04,WOOD);},
 cabinet(g,W,D,H,c){B(g,0,0,0,W,H,D,c);fronts(g,W,D,H,0,Math.max(2,Math.round(W/.5)));B(g,0,H,0,W+.02,.03,D+.02,LW);},
 shelf(g,W,D,H){for(const s of [-1,1])B(g,s*(W/2-.015),0,0,.03,H,D,LW);for(const y of [0,H/3,H*2/3,H-.03])B(g,0,y,0,W,.03,D,LW);B(g,0,0,-D/2+.01,W,H,.02,WOOD);[[-.6,0x9b4b3b],[-.15,0x3f6d8c],[.45,0x6c8b4e]].forEach(([x,col],i)=>B(g,x*W/2,H/3*(1+i%2)+.03,0,.3,.2,D*.7,col));},
 toilet(g,W,D){B(g,0,.36,-D/2+.09,W*.85,.36,.18,WHITE);C(g,0,0,.04,.11,.13,.26,WHITE);const bowl=C(g,0,.24,.05,W*.42,W*.34,.16,WHITE);bowl.scale.z=1.35;const lid=C(g,0,.4,.05,W*.44,W*.44,.03,0xe4e4e0);lid.scale.z=1.35;},
 basin(g,W,D,H){B(g,0,0,0,W,H-.05,D,LW);B(g,0,H-.05,0,W+.02,.05,D+.02,WHITE);C(g,0,H-.005,.03,Math.min(W,D)*.36,Math.min(W,D)*.3,.01,0x9fb0b8);C(g,0,H,-D/2+.07,.015,.015,.16,STEEL,8);B(g,0,H+.14,-D/2+.07,.02,.02,.1,STEEL);B(g,0,H+.18,-D/2+.01,W*.85,.42,.02,0xcfe0ea);},
 counter(g,W,D,H){B(g,0,0,0,W,H-.04,D,0xeeece6);fronts(g,W,D,H-.04,0,4);B(g,0,H-.04,0,W+.02,.04,D+.03,STONE);B(g,-W*.22,H-.035,.02,.42,.012,D*.62,0x4f565c);C(g,-W*.22,H,-D/2+.06,.015,.015,.22,STEEL,8);for(const s of [-1,1])C(g,W*.25+s*.15,H,.03,.08,.08,.012,DARK);},
 wardrobe(g,W,D,H,c){B(g,0,0,0,W,H,D,c);fronts(g,W,D,H,0,Math.max(2,Math.round(W/.55)));B(g,0,H,0,W+.02,.03,D+.02,LW);},
 desk(g,W,D,H){B(g,0,H-.04,0,W,.04,D,LW);for(const sx of [-1,1])for(const sz of [-1,1])B(g,sx*(W/2-.03),0,sz*(D/2-.03),.04,H-.04,.04,DARK);B(g,0,H,-D/2+.1,.12,.02,.1,DARK);B(g,0,H+.02,-D/2+.1,.03,.12,.03,DARK);B(g,0,H+.12,-D/2+.1,.55,.32,.03,DARK);B(g,0,H,.06,.4,.015,.14,0x55595e);},
 chair(g,W,D,H,c){for(const sx of [-1,1])for(const sz of [-1,1])B(g,sx*(W/2-.04),0,sz*(D/2-.04),.03,.42,.03,DARK);B(g,0,.42,0,W,.06,D,c);B(g,0,.48,-D/2+.03,W,H-.48,.05,c);}
};
const FRONT={S:0,E:Math.PI/2,N:Math.PI,W:-Math.PI/2};
FURNITURE.forEach(([x1,z1,x2,z2,h,color,type,front])=>{const [cx,cz]=world((x1+x2)/2,(z1+z2)/2),side=front==='E'||front==='W';owner=roomAt((x1+x2)/2,(z1+z2)/2)||null;const g=new THREE.Group();g.position.set(cx,FT,cz);g.rotation.y=FRONT[front];scene.add(g);BUILD[type](g,(side?z2-z1:x2-x1)*SCALE,(side?x2-x1:z2-z1)*SCALE,h,color);});owner=null;
DEVICES.forEach(([px,pz,name,,roomId,color])=>{const [x,z]=world(px,pz);const ac=name.endsWith('空調'),west=roomId==='study'&&ac;owner=FLOOR_PLAN.find(r=>r.id===roomId)||null;B(scene,x,ac?1.6:FT,z,ac?(west?.2:.6):.3,ac?.22:.6,ac?(west?.6:.2):.3,color);owner=null;});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

// Floor-sized canvas so a lamp's pool of light is clipped at its own room's edges (and at rooms drawn over it).
function lightPool(r,px,pz){const [x1,z1,x2,z2]=r.bounds,W=x2-x1,D=z2-z1,k=160/Math.max(W,D),c=document.createElement('canvas');c.width=Math.max(8,Math.round(W*k));c.height=Math.max(8,Math.round(D*k));const g=c.getContext('2d');g.scale(c.width/W,c.height/D);const gr=g.createRadialGradient(px-x1,pz-z1,0,px-x1,pz-z1,160);gr.addColorStop(0,'#fff');gr.addColorStop(.45,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,D);
 RANKED.slice(0,RANKED.indexOf(r)).forEach(o=>{const a=Math.max(x1,o.bounds[0]),b=Math.max(z1,o.bounds[1]),e=Math.min(x2,o.bounds[2]),f=Math.min(z2,o.bounds[3]);if(e>a&&f>b)g.clearRect(a-x1,b-z1,e-a,f-b);});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(W*SCALE,D*SCALE),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:0}));m.rotation.x=-Math.PI/2;m.position.set(r.x,FT+.035,r.z);m.visible=false;scene.add(m);return m;}
const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64;{const g=haloCanvas.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);}const haloMap=new THREE.CanvasTexture(haloCanvas);
FLOOR_PLAN.forEach((r,ri)=>r.lamps.forEach(([px,pz,name],j)=>{const [x,z]=world(px,pz),y=WALL_H+.45;
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.11,16,10),new THREE.MeshLambertMaterial({color:0x8a8f96,emissive:0}));bulb.position.set(x,y,z);scene.add(bulb);
 const cord=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.25,6),new THREE.MeshBasicMaterial({color:0x555b62}));cord.position.set(x,y+.17,z);scene.add(cord);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloMap,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,color:0}));halo.position.set(x,y,z);halo.scale.set(.7,.7,1);scene.add(halo);
 const hit=new THREE.Mesh(new THREE.SphereGeometry(.32,8,6),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(x,y,z);hit.userData.lamp={room:ri,index:j};scene.add(hit);hitTargets.push(hit);
 bulb.name=hit.name=name;lights.push({bulb,halo,hit,pool:lightPool(r,px,pz),room:r,state:r.lampStates[j],name,level:0,color:new THREE.Color(0xffc58a)});}));

{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,50,128,128,128);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(.55,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(14.6,15.6),new THREE.MeshBasicMaterial({color:0x000000,map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=-.3;scene.add(m);}
const pins=[[552,40],[175,30],[600,392],[330,405]].map(([px,pz],i)=>{
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.beginPath();g.arc(64,64,54,0,7);g.fillStyle='#f5b82e';g.fill();g.lineWidth=7;g.strokeStyle='#10262d';g.stroke();
 g.fillStyle='#10262d';g.font='900 66px "Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(i+1,64,68);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const p=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,opacity:0}));const [x,z]=world(px,pz);
 p.position.set(x,1.7,z);p.scale.setScalar(.95);p.renderOrder=9;scene.add(p);return p;});
const all=(k,b)=>()=>[k,b];
const SCENES={
 wall:{room:all(4300,55),pins:1},
 home:{room:r=>r==='living'?[3400,95]:null},
 sleep:{room:r=>['living','bedroom','study'].includes(r)?[2700,10]:null,from:[6500,90],secs:7},
 out:{room:()=>null}
};
let cur='wall',since=0,angle=-.5,drag=null,clock=0;
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
const kelvin=k=>new THREE.Color(0xffad60).lerp(new THREE.Color(0xd4e6ff),(k-2700)/3800);
const level=s=>s?.24+.56*Math.sqrt(s[1]/100):0;
function wanted(id){const s=SCENES[cur],to=s.room(id);if(!to||!s.from||still.matches)return to;const u=smooth((since-1)/s.secs);return [s.from[0]+(to[0]-s.from[0])*u,s.from[1]+(to[1]-s.from[1])*u];}
function place(){
 const el=.98+.1*Math.cos(clock*.21),f=Math.tan(camera.fov*Math.PI/360),d=Math.max(16.4/(2*f*camera.aspect),14.6/(2*f));
 camera.position.set(Math.sin(angle)*Math.cos(el)*d,Math.sin(el)*d,Math.cos(angle)*Math.cos(el)*d);camera.lookAt(0,.2,0);}
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();place();}
function draw(dt){
 since+=dt;if(!still.matches)clock+=dt;if(!still.matches&&!drag)angle+=dt*.06;
 const rate=still.matches?60:2.6;
 lights.forEach(l=>{const s=wanted(l.room.id);l.level=THREE.MathUtils.damp(l.level,level(s),rate,dt);if(s)l.color.lerp(kelvin(s[0]),1-Math.exp(-rate*dt));
  l.bulb.material.emissive.copy(l.color).multiplyScalar(l.level*1.2);l.halo.material.color.copy(l.color).multiplyScalar(l.level*.9);l.pool.visible=l.level>.01;l.pool.material.color.copy(l.color).multiplyScalar(l.level*.3);});
 FLOOR_PLAN.forEach(r=>{const s=r.lamps.length?wanted(r.id):null,v=level(s);r.glow=THREE.MathUtils.damp(r.glow,s?1-Math.pow(1-v*.85,Math.min(r.lamps.length,1.4)):0,rate,dt);if(s)r.tint.lerp(kelvin(s[0]),1-Math.exp(-rate*dt));
  const f=r.glow*GAIN;r.mats.forEach(({m,base,amb})=>{m.emissive.copy(base).multiply(r.tint).multiplyScalar(f);m.emissive.add(tmp.copy(base).multiplyScalar(amb+.05));});});
 pins.forEach(p=>{p.material.opacity=THREE.MathUtils.damp(p.material.opacity,SCENES[cur].pins?1:0,still.matches?60:5,dt);p.visible=p.material.opacity>.01;});
 place();renderer.render(scene,camera);}
let raf=0,last=0,onscreen=true;
function tick(now){raf=requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.06);last=now;draw(dt);}
function run(){const go=onscreen&&!document.hidden;if(go&&!raf){last=performance.now();raf=requestAnimationFrame(tick);}else if(!go&&raf){cancelAnimationFrame(raf);raf=0;}}
new IntersectionObserver(e=>{onscreen=e[0].isIntersecting;run();}).observe(host);
document.addEventListener('visibilitychange',run);
host.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX};host.setPointerCapture(e.pointerId);});
host.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;angle-=(e.clientX-drag.x)*.007;drag.x=e.clientX;});
for(const n of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(n,()=>{drag=null;});
renderer.domElement.setAttribute('aria-hidden','true');host.appendChild(renderer.domElement);host.classList.add('ready');
new ResizeObserver(resize).observe(host);resize();run();
window.home3d={show(s){if(SCENES[s]){cur=s;since=0;}},pose(a){angle=a;}};
})();

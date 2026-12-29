'use strict'
const erinShips=[
 ['Krátký fuchan',30,8,405,-175,0,[15,13,30],8,'Tři paluby, dvanáct závěsných lůžek a tři oddělené sklady.'],
 ['Mrtvý kraken',45,12,474,-33,0,[24,18,46],13,'Čtyři paluby a osm kajut. Tlačítkem vlevo nahoře vstoupíš na loď.'],
 ['Líbezný zpěv mořské panny',120,28,801.103592,99.181465,-1.38,[116,60,70],22,'Čtyři řady stěžňů a jedenáct sekcí. Na přídi najdeš lektvary, lihoviny a obě kuřárny. F8 zobrazí výkon.']
]

function installErinShips(models,{cam,canvas,town,gpu,display,getStats,enter,exit,refresh}){
 const V=(x,y,z)=>new Vector3(x,y,z),flotila=erinShips
 // Rekonstrukce kolizí ze stejných průřezů, jaké používá generátor.
 function shipMesh({id,K,vertices}){
  const g=new BufferGeometry()
  ;['position','normal','color'].forEach((a,i)=>g.setAttribute(a,new BufferAttribute(vertices[i],3)))
  const {blocks}=K
  if(id===1){
 const lines=[[-22.5,3.8],[-18.5,4.59],[-14,5.25],[-10,5.68],[-6,5.89],[-2.5,6],[1.6,6],[5.5,5.86],[9.3,5.51],[13.2,4.94],[17,4.21],[20,3.09],[22.5,1.9]]
 function half(x){for(let i=1;i<lines.length;i++){let [a,b]=lines[i-1],[u,v]=lines[i];if(x<=u)return b+(x-a)*(v-b)/(u-a)}return 1.9}
 const ranges=[[-15.1,19],[-18.1,21.5],[-22.5,22.5],[-18.45,-2.5]]
 const edge=(x,i)=>half(x)*[.751,.924,1,.922][i]
 function can(i,x,z){
  const r=.173
  if(x<ranges[i][0]+.29||x>ranges[i][1]-.29||Math.abs(z)>edge(x,i)-.322)return false
  if(i===2&&x>=-18.45&&x<=-2.5&&Math.abs(z)>edge(x,3)-.21)return false
  return !blocks[i].some(([u,v,w,h])=>Math.abs(u-x)<w+r&&Math.abs(v-z)<h+r)
 }

   Object.assign(K,{can,edge})
  }else{
   const big=id===2,{walls,ranges}=K
 const profiles=big?[[-50,7.4],[-44,11.3],[-34,13],[-24,13.8],[-14,14],[14,14],[24,13.7],[34,13.7],[44,13.7],[54,12.6],[64,9.3],[70,3.8]]:[[-15,2.4],[-12,3.28],[-8,3.8],[-3,4],[4,4],[9,3.77],[12,3.13],[15,.95]]
 const ratios=big?[.715,.827,.91,.972,1,1]:[.748,.914,1]
 function edge(x,i){
  if(i>4)return [7,5.6,5.4][i-5]
  for(let n=1;n<profiles.length;n++){
   const [a,u]=profiles[n-1],[b,v]=profiles[n]
   if(x<=b+.001)return ratios[i]*(u+(v-u)*(x-a)/(b-a))
  }
  return .8
 }
 function index(x){const t=walls.findIndex(v=>x<v);return t===-1?walls.length:t}
 function can(i,x,z){
  const [a,b]=ranges[i]
  return x>a+.36&&x<b-.36&&Math.abs(z)<edge(x,i)-.43&&!blocks[i].some(([u,v,w,h])=>Math.abs(u-x)<w+.188&&Math.abs(v-z)<h+.188)
 }

   Object.assign(K,{can,edge,index})
  }
  const m=new Mesh(g,krakenLight(K))
  m.userData.K=K
  return m
 }
function krakenLight(K){
 const lights=Array.from({length:7},()=>new Vector3())
 const cut={value:100},time={value:0}
 K.update=(x,y,z,t)=>{
  time.value=t
  if(K.prevLit&&Math.abs(x-K.prevLit[0])+Math.abs(z-K.prevLit[1])<.28&&K.prevLit[2]===y)return
  K.prevLit=[x,z,y]
  const d=a=>(a[0]-x)**2+(a[2]-z)**2+15*(a[1]-y)**2
  K.lights.sort((a,b)=>d(a)-d(b));lights.forEach((v,i)=>v.fromArray(K.lights[i]))
  time.value=t
 }
 K.cut=cut;K.update(0,4,0,0)
 return new ShaderMaterial({vertexColors:true,side:DoubleSide,uniforms:{deck:{value:K.top||0},lamps:{value:lights},limit:cut,t:time},
 vertexShader:`
 varying vec3 p,n,c;
 void main(){p=position;n=normal;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 p,n,c;uniform vec3 lamps[7];uniform float deck,limit,t;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);}
 void main(){
 if(p.y>limit)discard;
 vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
 float inside=1.-step(3.094,p.y);
 if(p.x< -2.46&&p.x> -18.46&&abs(p.z)<5.4&&p.y<5.96)inside=1.;
 if(p.y>3.1&&abs(N.z)>.72&&N.z*p.z>0.)inside=0.;
 if(p.y<3.09&&abs(p.z)>3.96&&N.z*p.z>0.)inside=0.;
 if(deck>0.){
   inside=1.-step(deck-.004,p.y);
   if(p.z*N.z>0.&&abs(N.z)>.64&&abs(p.z)>(deck>5.?8.4:2.6))inside=0.;
   if(abs(N.x)>.7&&p.x*N.x>0.&&abs(p.x)>(deck>5.?(p.x>0.?63.:43.):12.))inside=0.;
 }
 vec3 lit=vec3(.59,.66,.72)+vec3(1.,.86,.68)*max(dot(N,normalize(vec3(-.84,.69,.32))),0.);
 if(inside>.5){
   float bottom=mod(p.y-(deck>0.?deck:3.1)+.004,2.9);
   vec3 warm=vec3(.21,.166,.149)+max(N.y,0.)*vec3(.1,.088,.087);
   for(int i=0;i<7;i++){
    vec3 L=lamps[i]-p;float d=dot(L,L);
    float v=max(dot(N,normalize(L)),.0);
    float strength=1.-smoothstep(2.19,2.73,abs(L.y));
    warm+=strength*vec3(1.0,.62,.31)*(1.+.037*sin(4.5*t+lamps[i].x))*(.36+v*1.95)/(d+.58);
   }
   warm+=vec3(.11,.222,.33)*smoothstep(2.7,4.7,abs(p.z))*(.6+.4*sin(p.x*1.65));
   lit=warm*(.73+.27*smoothstep(.0,.25,bottom+.28*abs(N.y)));
 }
 vec2 uv=abs(N.y)>.75?p.xz:abs(N.x)>.7?p.zy:p.xy;
 float gr=noise(uv*vec2(4.,62.)+noise(uv*4.)*2.);
 float grain=.8+.24*gr+.1*noise(uv*vec2(1.2,9.));
 if(c.r>c.g*1.25)lit*=grain;else lit*=.95+.075*gr;
 vec3 col=c*lit;
 if(c.g>.98&&c.b>.4&&c.r<.2)col=vec3(.21,1.5,.86);
 if(c.r>.995&&c.g>.88&&c.b<.37)col=vec3(2.,1.26,.39);
 if(c.g>.745&&c.b>.66&&c.r<.5)col=vec3(.68,1.08,1.25);
 gl_FragColor=vec4(col,1.);
 #include <encodings_fragment>
 }`})
}

// Sarindarské džunky • rozměry v metrech, osa x od zádi k přídi
function krakenUI(fleet,cam,canvas,enter,exit,refresh,mini){
 let ship=fleet[1],K=ship.userData.K,lv=K.levels,pos=ship.position
 const oldDecks=['Nákladní paluba','Spodní paluba','Hlavní paluba','Velitelská paluba']
 const oldRooms=[
 ['Hlavní paluba',2,16.3,1.022,-1,.064],
 ['Zadní paluba',2,-19.2,-2.62,-1,.96],
 ['Důstojnická chodba',2,-3.042,.53,-1,0],
 ['Pokoj pro hosty',2,-16.03,-1.43,-.32,-1],
 ['Kapitánova kajuta',2,-12.1,-1.51,-.14,-1],
 ['Kapitánova pracovna',2,-8.71,-1.39,.4,-1],
 ['Zbrojnice',2,-4.19,-2.16,0,-1],
 ['Pokoj prvního důstojníka',2,-16.23,1.39,0,1],
 ['Pokoj druhého důstojníka',2,-12,1.4,-.17,1],
 ['Šatna',2,-8,1.45,0,1],
 ['Lodní lékař',2,-4.39,1.47,0,1],
 ['Kormidlo a čluny',3,-17.03,1.36,1,-.38],
 ['Důstojnický sál',1,-15.99,.23,1,-.18],
 ['Ubikace posádky',1,-1.98,1.77,1,.04],
 ['Jídelna a kuchyně',1,9.97,.45,1,.19],
 ['Latríny',1,17.74,.01,1,.32],
 ['Loďmistr a hospodář',0,-12.53,.81,-1,-.42],
 ['Zadní náklad',0,-11.44,-.16,1,.65],
 ['Prostřední náklad',0,-7.55,.02,1,-.63],
 ['Přední náklad',0,-3.32,.42,1,-.39],
 ['Sprchy',0,2.14,.55,.49,-1],
 ['Zbrojmistr',0,3.54,1.6,.01,1],
 ['Zvěřinec',0,5.98,-.02,1,.96],
 ['Zásoby vína a rumu',0,9.86,.52,1,-.265],
 ['Nakládka u jeřábu',2,3.85,3.8,-1,0]]
 let cargo
 function updateCargo(dt){
  const near=on&&selected===1&&i===2&&!cut&&Math.hypot(x,z-3.8)<12
  if(!near){if(cargo)cargo.stage.visible=false;return}
  if(!cargo)cargo=erinNakladka(ship)
  cargo.stage.visible=true
  cargo.tick(dt,x,z)
 }
 const dom=document.createElement('section')
 dom.id='kui'
 dom.innerHTML=`<style>
 #kui{position:fixed;inset:0;pointer-events:none;z-index:45;font:14px/1.36 system-ui;color:#faeac9;--bk:#0a1a1fec;--line:#ecbc6650}
 body.krakenIn>#ui{display:none!important}
 body.krakenIn #compass,body.krakenIn #cil{display:none!important}
 #kui button,#kui select{font:500 14px system-ui;cursor:pointer;background:var(--bk);color:#ffe4ae;border:1px solid var(--line);border-radius:8px;padding:10px 15px;pointer-events:auto}
 #kui button:hover,#kui select:hover{border-color:#efb359;color:#fff}
 #kui #board{position:absolute;top:82px;left:25px;background:#ffda8b;color:#2c1e19;font-weight:650}
 #kui #bar{display:flex;position:absolute;left:18px;top:18px;gap:7px;align-items:center;flex-wrap:wrap}
 #kui #legend{position:absolute;bottom:18px;left:18px;border:1px solid var(--line);background:var(--bk);padding:13px 19px;border-radius:10px;color:#c5d3d0}
 #kui #legend small{color:#eab45f;font:600 11px system-ui;letter-spacing:1.55px;text-transform:uppercase}
 #kui #legend strong{font:24px Georgia;display:block;margin:4px 0;color:#ffebc6}
 #kui #action{position:absolute;left:50%;transform:translateX(-50%);bottom:152px;background:#ffda8b;color:#2c1e19;font-weight:650;max-width:90vw}
 #kui #km{position:absolute;right:18px;bottom:18px;width:min(34vw,420px);height:auto;background:var(--bk);border:1px solid var(--line);border-radius:10px}
 #kui #arrows{position:absolute;bottom:20px;right:8px;display:none}
 #kui #arrows button{touch-action:none;width:42px}
 #kui [hidden]{display:none!important}
 .clean #board{display:none}
 @media(max-width:1180px){#kui #board{top:147px;left:12px}}
 @media(pointer:coarse),(max-width:830px){#kui #km,#kui #legend span{display:none}#kui #arrows{display:block}#kui #legend{bottom:7px;left:7px;padding:8px;max-width:55vw}#kui #legend strong{font-size:17px}#kui #bar{left:6px;top:8px}#kui #bar>*{padding:7px;font-size:12px;max-width:46vw}}
 #kui #board{top:var(--port-top,90px);left:clamp(10px,2vw,25px)}
 #kui #board[hidden]{display:none}
 @media(max-width:680px){
 #kui #bar{right:6px;gap:4px}#kui #bar #kr{flex-basis:100%;max-width:100%}
 #kui #bar button{max-width:100%;font-size:12px}
 #kui #legend{max-height:30vh;overflow:auto}#kstock{font-size:12px!important}
 #kui #action{bottom:36vh;max-width:89vw;white-space:normal}
 }
 @media(max-height:500px){#kui #legend{display:none}#kui #action{bottom:12px}}
 </style>
 <button id="board" hidden>Na palubu Krakena ↗</button>
 <div id="kpanel" hidden><div id="bar"><select aria-label="Místnost" id="kr"></select><button id="cut">Řez palubou</button><button id="return">Zpět do přístavu</button></div>
 <div id="legend"><small id="kp"></small><strong id="ks"></strong><div id="kstock" style="color:#efd393;font:15px Georgia;max-width:min(47vw,435px);margin:5px 0 8px"></div><span id="kh"></span></div>
 <button id="action" hidden></button><canvas id="km" width="840" height="242"></canvas>
 <div id="arrows"><button data-k="KeyW">↑</button><br><button data-k="KeyA">←</button><button data-k="KeyS">↓</button><button data-k="KeyD">→</button></div></div>`
 document.body.append(dom)
 const $=n=>dom.querySelector('#'+n),m=$('km').getContext('2d')
 let rooms=oldRooms,decks=oldDecks,selected=1
 function choose(k){
  if(k<0){$('board').hidden=true;return}
  selected=k;ship=fleet[k];K=ship.userData.K;lv=K.levels;pos=ship.position
  rooms=K.rooms||oldRooms;decks=K.decks||oldDecks
  $('board').hidden=false;$('board').textContent=['Na menší fuchan ↗','Na palubu Krakena ↗','Na palubu gnavie ↗'][k]
  $('kr').replaceChildren()
  for(let j=lv.length-1;j>=0;j--){
   let o=document.createElement('optgroup');o.label=decks[j]
   rooms.forEach(([s,i],k)=>{if(i===j)o.append(new Option(s,k))});$('kr').append(o)
  }
  links.length=0;connect()
 }
 let on=false,i=2,x=16,z=1,angle=0,pitch=0,cut=false,drag=null,act=null,timer=0
 const held=new Set()
 const links=[]
 function link(a,b,t,v,r=1.43){links.push([a,b,t,r],[b,a,v,r])}
 function connect(){for(let h of K.hatches){
  let {i,x,z,label}=h
  link([i,x,z],[h.to??i-1,x,z],'Dolů · '+label,'Nahoru · '+decks[i],i===1?1.39:1.67)
 }
 if(selected!==1)return
 link([2,-3.12,3.61],[1,-3.61,4.35],'Odklopit panel za lůžkem','Tajný průchod k lékaři',1.18)
 for(let s of [-1,1])link([2,.18,4.26*s],[3,-2.94,4.24*s],'Nahoru ke kormidlu','Zpět na hlavní palubu',1.44)
 }
 function nearest(j,u,v){
  if(K.can(j,u,v))return [u,v]
  for(let n=1;n<80;n++)for(let r=0;r<40;r++){
   let a=u+n*.04*Math.cos(r*.1571),b=v+n*.04*Math.sin(r*.1571)
   if(K.can(j,a,b))return [a,b]
  }
  throw Error('Neprůchozí bod '+[j,u,v])
 }
 function show(j,u,v,a,b){
  if(!on){enter();on=true;document.body.classList.add('krakenIn');$('board').hidden=true;$('kpanel').hidden=false}
  if(selected===1) cargo?.reset()
  i=j;[x,z]=nearest(i,u,v);angle=Math.atan2(b,a);pitch=-.144;held.clear()
  cut=false;K.cut.value=110;$('cut').textContent='Řez palubou';redraw()
 }
 function current(){
  if(K.rooms){
   if(i===K.U)return rooms[0][0]
   if(i>K.U)return rooms.find(a=>a[1]===i)[0]
   return rooms.find(a=>a[1]===i&&K.index(x)===K.index(a[2]))[0]
  }
  if(i===3)return 'Kormidlo a čluny'
  if(i===2){
   if(selected===1&&x>=-1&&x<=5.8&&z>2.65)return 'Nakládka u jeřábu'
   if(x< -18.45)return 'Zadní paluba'
   if(x> -2.5)return 'Hlavní paluba'
   if(Math.abs(z)<1)return 'Důstojnická chodba'
   return rooms[(z<0?3:7)+(x< -14?0:x< -10?1:x< -6?2:3)][0]
  }
  if(i===1)return rooms[x< -2.51?12:x<9.315?13:x<17.16?14:15][0]
  return rooms[x< -12?16:x< -8?17:x< -4?18:x<1.45?19:x<5.46?z<1.18?20:21:x<9.3?22:23][0]
 }
 function map(){
  m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,840,242);const ms=[24,17.5,6.56][selected];m.setTransform(ms,0,0,ms,selected===2?354.4:420,121)
  const [a,b]=K.ranges?K.ranges[i]:[[-15.1,19],[-18.1,21.5],[-22.5,22.5],[-18.45,-2.5]][i]
  m.beginPath()
  for(let s of [-1,1])for(let n=0;n<=90;n++){let v=a+(b-a)*(s<0?n:90-n)/90;m.lineTo(v,s*K.edge(v,i))}
  m.closePath();m.strokeStyle='#e3b976';m.lineWidth=.104;m.stroke();m.fillStyle='#be89599c'
  K.blocks[i].forEach(([a,b,w,h])=>m.fillRect(a-w,b-h,w*2,h*2))
  for(let [[j,u,v],[f]] of links)if(j===i){m.fillStyle=f>i?'#86e2cf':'#f6c55c';m.fillRect(u-.33,v-.33,.66,.66)}
  m.translate(x,z);m.scale(17.5/ms,17.5/ms);m.rotate(angle);m.fillStyle='white';m.beginPath();m.moveTo(.79,0);m.lineTo(-.58,.5);m.lineTo(-.38,0);m.lineTo(-.58,-.5);m.fill()
 }
 function redraw(){
  if(!on)return
  updateCargo(0)
  K.update(x,lv[i]+1.6,z,performance.now()/1000)
  if(cut){
   const [left,right]=K.ranges?K.ranges[i]:[[-15.1,19],[-18.1,21.5],[-22.5,22.5],[-18.45,-2.5]][i]
   const u=(left+right)/2
   cam.position.set(pos.x+u,lv[i]+Math.max((K.edge(u,i)*2+3)*1.13,(right-left+3)*1.08/cam.aspect),pos.z+.001)
   cam.rotation.set(-Math.PI/2,0,0,'YXZ')
  }else{
   cam.position.set(pos.x+x,lv[i]+1.595,pos.z+z)
   cam.rotation.set(pitch,-angle-Math.PI/2,0,'YXZ')
  }
  if(ship.rotation.y){
   cam.position.sub(pos).applyAxisAngle(new Vector3(0,1,0),ship.rotation.y).add(pos)
   cam.rotation.y+=ship.rotation.y
  }
  const label=current();if($('ks').textContent!==label||!$('kp').textContent.startsWith(ship.name)){$('ks').textContent=label;$('kp').textContent=ship.name+'  /  '+decks[i]
  const stock=$('kstock')
  stock.textContent=label==='Nakládka u jeřábu'?'Vejdi do cesty před bednou. Pak couvni a sleduj posádku.':K.catalog?.[label]||''
  stock.hidden=!stock.textContent
  $('kr').value=rooms.findIndex(r=>r[0]===label)
  $('kh').textContent=cut?'Řez odkrývá vybavení. Kliknutím se vrátíš na palubu.':'WASD · tažením se rozhlédneš · E průchod · F8 výkon · H skrýt'
  }
  act=null;let d=1e3
  for(const [[j,u,v],dest,t,r] of links)if(i===j&&Math.hypot(u-x,v-z)<Math.min(d,r)){
   act=[dest,t];d=Math.hypot(u-x,v-z)
  }
  $('action').hidden=!act||cut;if(act)$('action').textContent='E  ·  '+act[1]
  if(!held.size||performance.now()-timer>80){map();timer=performance.now()}refresh()
 }
 function use(){
  if(!act||cut)return
  const [[j,a,b]]=act
  show(j,a,b,a>9?-1:1,b>1?-.7:b< -1?.7:.06)
 }
 function leave(restore=true){
  on=false;if(cargo)cargo.stage.visible=false;cut=false;K.cut.value=110;held.clear();drag=null
  $('kpanel').hidden=true;$('kpanel').style.visibility='';document.body.classList.remove('krakenIn');$('board').hidden=false
  K.update(0,4,0,0);if(restore)exit(selected)
 }
 function go(k){const [,j,u,v,a,b]=rooms[k];show(j,u,v,a,b)}
 function slicer(){
  cut=!cut;K.cut.value=cut?lv[i]+2.56:110
  $('cut').textContent=cut?'Zpět na palubu':'Řez palubou';redraw()
 }
 $('board').onclick=()=>go(0);$('return').onclick=leave;$('cut').onclick=slicer;$('action').onclick=use
 $('kr').onchange=()=>{go(+$('kr').value);$('kr').blur()}
 addEventListener('keydown',e=>{
  if(!on||e.altKey||e.ctrlKey||e.metaKey||(e.target.tagName==='SELECT'&&e.code!=='Escape'))return
  e.stopImmediatePropagation()
  if(e.code==='Escape'){leave();return}
  if(!e.repeat&&e.code==='KeyE')use()
  if(!e.repeat&&e.code==='KeyH')$('kpanel').style.visibility=$('kpanel').style.visibility==='hidden'?'':'hidden'
  if(!e.repeat&&e.code==='KeyR')slicer()
  held.add(e.code)
 },true)
 addEventListener('keyup',e=>held.delete(e.code),true);addEventListener('blur',()=>held.clear())
 for(let b of dom.querySelectorAll('[data-k]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.k)}
  b.onlostpointercapture=()=>held.delete(b.dataset.k)
 }
 for(let type of ['pointerdown','pointermove','pointerup','pointercancel','wheel','dblclick'])canvas.addEventListener(type,e=>{
  if(!on)return
  e.stopImmediatePropagation()
  if(type==='pointerdown'){if(cut){slicer();return}drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
  if(type==='pointermove'&&drag){
   angle+=(e.clientX-drag[0])*.005;pitch=Math.max(-1.48,Math.min(1.48,pitch-(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];redraw()
  }
  if(type==='pointerup'||type==='pointercancel')drag=null
 },true)
 function tick(dt){
  if(!on||cut)return
  const k=a=>Number(held.has(a)),u=k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown'),v=k('KeyD')-k('KeyA')
  const s=k('ArrowRight')-k('ArrowLeft')
  if(!u&&!v&&!s){if(cargo?.stage.visible){updateCargo(dt);refresh()}return}
  angle+=dt*s*1.76
  let d=dt*(k('ShiftLeft')?3.7:1.69)/Math.max(1,Math.hypot(u,v)),n=Math.ceil(d/.064)
  let a=d*(u*Math.cos(angle)-v*Math.sin(angle))/n,b=d*(u*Math.sin(angle)+v*Math.cos(angle))/n
  const free=(u,v)=>K.can(i,u,v)&&(!cargo?.stage.visible||cargo.free(u,v))
  for(let j=0;j<n;j++){if(free(x+a,z))x+=a;if(free(x,z+b))z+=b;updateCargo(dt/n)}
  redraw()
 }
 return {choose,get loading(){return cargo?.stage.visible?cargo.state:null},get selected(){return selected},get on(){return on},tick,show,go,leave,slicer,get rooms(){return rooms},links,use,get state(){return [i,x,z,current(),act?.[1]]},get cut(){return cut},get fov(){return cut?56:76}}
}
// Sectors have independent draw ranges but share vertex buffers across both scenes.
function divideVessel(src,id){
 const root=new Group(),g=src.geometry,K=src.userData.K
 root.userData=src.userData;root.geometry=g
 const interior=new Scene(),shell=new Group()
 interior.background=new Color(0x261815)
 interior.add(shell)
 const [,,,x,z,ry]=flotila[id]
 shell.position.set(x,0,z);shell.rotation.y=ry
 const hidden=[],sections=[],vertex=V(0,0,0)
 const attrs=g.attributes
 for(const [j,[start,label]] of K.spans.entries()){
  const end=K.spans[j+1]?.[0]??attrs.position.count
  if(end<=start)continue
  const part=new BufferGeometry()
  for(const key of Object.keys(attrs))part.setAttribute(key,attrs[key])
  const bb=new Box3()
  for(let k=start;k<end;k++)bb.expandByPoint(vertex.fromBufferAttribute(attrs.position,k))
  part.boundingBox=bb;part.boundingSphere=bb.getBoundingSphere(new Sphere())
  part.setDrawRange(start,end-start)
  const m=new Mesh(part,src.material);m.name=label
  const section=/^[0-9]+ · /.test(label)?parseInt(label,10):0
  const onlyInside=section||/^(Podpalubí|Dolní paluba|Sály|Galerie|Tržiště ·|Obytná paluba|Kajuta a posádka|Tři oddělené|Nákladní podlaha|Spodní podlaha|Důstojnický sál|Ubikace|Jídelna|Kajuta loďmistra|Sprchy|Zvěřinec|Osobní věci|Zásoby)/.test(label)
  if(onlyInside){hidden.push(m);m.visible=false}
  else m.castShadow=true
  m.receiveShadow=true;root.add(m)
  if(onlyInside||/^(Obšívka|Hlavní paluba$|Hlavní podlaha)/.test(label)){
   const inner=new Mesh(part,src.material);shell.add(inner)
   if(section)sections.push([inner,section])
  }
 }
 // Průsvitné stuhy nad miskami ve dvou kuřárnách. Stejné hodiny jako světla.
 if(id===2){
  const vapor=new ShaderMaterial({transparent:true,side:DoubleSide,depthWrite:false,
   uniforms:{clockV:src.material.uniforms.t},vertexShader:
   'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:
   'varying vec2 v;uniform float clockV;void main(){float y=v.y;float t=clockV*1.3;float a=v.x-.5-.21*y*sin(10.*y-t)-.082*y*sin(19.*y-1.6*t);float h=.046+.176*y;float w=exp(-a*a/(h*h));gl_FragColor=vec4(.71,.76,.82,.22*(1.-y)*w*(.62+.38*sin(15.*y-t*1.5)));}'})
  const ribbon=new PlaneGeometry(1.165,1.826)
  for(const j of [2,3])for(const a of [-1,1])for(const b of [-1,1]){
   const m=new Mesh(ribbon,vapor)
   m.position.set(49+a*3.732,K.levels[j]+1.677,b*4.574)
   m.rotation.y=.27*a
   shell.add(m);sections.push([m,10])
  }
 }


 root.cutView=flag=>{for(const m of hidden)m.visible=flag}
 root.cabin=pos=>{
  const n=K.index?1+K.index(pos):0
  for(const [m,b] of sections)m.visible=n===b
  return interior
 }
 return root
}
let cutShip=null
function belowDeck(){
 const vessel=krak.on?lodstvo[krak.selected]:null
 const target=krak.cut?vessel:null
 if(target!==cutShip){cutShip?.cutView(false);target?.cutView(true);cutShip=target}
 if(!vessel||target)return false
 const [i,x]=krak.state
 if(i>=(vessel.userData.K.U??2))return false
 cam.fov=krak.fov;cam.near=.043;cam.far=135;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 vessel.userData.K.update(x,vessel.userData.K.levels[i]+1.6,krak.state[2],performance.now()/1000);display(vessel.cabin(x));
 return true
}
const meterGpu=document.createElement('div')
meterGpu.style.cssText='position:fixed;right:18px;top:76px;background:#081e26ef;color:#ffe4ad;border:1px solid #efcd87a1;padding:8px 13px;border-radius:8px;font:13px system-ui;pointer-events:none'
meterGpu.hidden=true
const gpuName=gpu.replace(/^ANGLE \([^,]+, /,'').split(' (0x')[0].slice(0,58)
let startGpu=0,framesGpu=0,lastGpu=-1
function sampleGpu(now){
 if(meterGpu.hidden)return
 const frameStats=getStats()
 if(frameStats[2]!==lastGpu){lastGpu=frameStats[2];framesGpu++}
 if(now-startGpu>750){
  meterGpu.textContent=gpuName+'  ·  '+Math.round(framesGpu*1000/(now-startGpu))+' FPS  ·  '+Math.round(frameStats[0]/1000)+' tis. △'
  framesGpu=0;startGpu=now
 }
}
addEventListener('keydown',e=>{
 if(e.code!=='F8'||e.repeat)return
 e.preventDefault();e.stopImmediatePropagation();meterGpu.hidden=!meterGpu.hidden
 meterGpu.textContent=gpuName;framesGpu=0;startGpu=performance.now()
},true)


const lodstvo=flotila.map(([title,l,b,x,z,r],i)=>{
 const obj=divideVessel(shipMesh(models[i]),i);obj.name=title;obj.position.set(x,0,z);obj.rotation.y=r;town.add(obj);return obj
})

 const krak=krakenUI(lodstvo,cam,canvas,enter,exit,refresh,false)
 document.getElementById('kui').appendChild(meterGpu)
 document.getElementById('board').hidden=true
 return {krak,ships:lodstvo,belowDeck,sampleGpu}
}

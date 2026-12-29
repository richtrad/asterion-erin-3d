// Mrtvý kraken · pracovní pohyby posádky jsou výtvarná rekonstrukce.
// Lokální osy scény: x přes palubu, z k přídi. Jednotky v metrech.
function erinNakladka(ship){
let W,G,R,M,C,S,haul,feed,tail
const tan=0xc47e50,gold=0xe5ae42,ink=0x251920,boot=0x422624,wood=0x844321,hemp=0xb48548,cloth=0xe0cfa6,sea=0x136660,red=0x993523,metal=0x35414b
const add=(p,o,x,y,z)=>{p.add(o);o.position.set(x,y,z);return o},group=(p,...v)=>add(p,new Group(),...v)
function mesh(p,geo,c,x,y,z){return add(p,new Mesh(geo,new MeshLambertMaterial({color:new Color(c).convertSRGBToLinear(),flatShading:true})),x,y,z)}
function ball(p,c,x,y,z,a,b=a,d=a){let o=mesh(p,new SphereGeometry(1,12,9),c,x,y,z);o.scale.set(a,b,d);return o}
function box(p,c,x,y,z,a,b,d){return mesh(p,new BoxGeometry(a,b,d),c,x,y,z)}
function tube(p,c,x,y,z,a,b,h,n=12){return mesh(p,new CylinderGeometry(a,b,h,n),c,x,y,z)}
function link(o,a,b){let v=new Vector3(...a),d=new Vector3(...b).sub(v);o.position.copy(v).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(new Vector3(0,1,0),d.normalize())}
function line(p,c,a,b,r){let o=tube(p,c,0,0,0,r,r,1,8);link(o,a,b);return o}
function shade(p,x,z,w,d){let o=ball(p,0x211119,x,.029,z,w,.005,d);o.material.transparent=true;o.material.opacity=.34;o.material.depthWrite=false;return o}
function sailor(x,z,shirt,hair,lady=false){
 let root=group(W,x,.033,z),wide=!lady,skin=lady?0xe0a377:tan,h=wide?.49:.78,w=wide?.31:.228
 shade(root,0,0,.4,.24)
 let body=group(root,0,h,0),head=group(body,0,.654,0),arms=[],legs=[]
 if(!wide)head.scale.setScalar(.85)
 tube(body,shirt,0,.213,0,w,w*.81,.48);ball(body,shirt,0,.42,0,w,.12,w)
 tube(body,boot,0,.1,0,w*.91,w*.88,.102);box(body,gold,0,.1,w*.92,.122,.084,.023)
 box(body,boot,.107,.316,w*.887,.082,.438,.028).rotation.z=-.49
 tube(body,cloth,0,.49,0,w*.79,w*.88,.078)
 ball(head,skin,0,.052,0,.204,.238,.19)
 ball(head,hair,0,.136,-.06,.231,.222,.208)
 ball(head,skin,0,.018,.193,.055,.06,.059)
 ball(head,ink,0,-.061,.177,.054,.009,.009)
 for(let s of [-1,1]){
  ball(head,skin,s*.203,.03,0,.043,.063,.029);ball(head,gold,s*.217,-.015,.009,.019)
  ball(head,cloth,s*.078,.066,.17,.039,.028,.018);ball(head,ink,s*.073,.065,.187,.016,.024,.011)
  ball(head,hair,s*.085,.113,.18,.066,.018,.019).rotation.z=s*.21
  let leg=group(root,s*w*.54,h,0);legs.push(leg)
  tube(leg,metal,0,-h*.26,0,.123,.093,h*.53)
  if(lady&&s===1){
   tube(leg,wood,0,-h*.73,0,.075,.038,h*.54)
   for(let j=0;j<5;j++)tube(leg,[gold,sea,red][j%3],0,-h*.55-j*.03,0,.08,.08,.025)
  }else{
   tube(leg,boot,0,-h*.69,0,.115,.084,h*.48);ball(leg,boot,0,-h+.065,.049,.112,.081,.166)
  }
  let arm=group(body,s*w,.421,0),elbow=group(arm,0,-.274,0),hand=group(elbow,0,-.236,0)
  arms.push({arm,elbow,hand})
  ball(arm,shirt,0,-.092,0,.117,.18,.128);tube(arm,cloth,0,-.223,0,.106,.091,.063)
  ball(elbow,skin,0,-.084,0,.076,.146,.076);tube(elbow,boot,0,-.177,0,.083,.073,.12)
  tube(elbow,gold,0,-.22,0,.076,.075,.018);ball(hand,lady?skin:boot,0,-.05,0,.069,.083,.05)
  for(let i=-1;i<=1;i++)ball(hand,lady?skin:boot,i*.037,-.115,0,.021,.063,.033)
  ball(hand,lady?skin:boot,-s*.069,-.051,.018,.032,.066,.03).rotation.z=-s*.32
  if(wide){
   for(let i=0;i<4;i++)ball(head,hair,s*(.04+i*.042),-.116+i*.025,.127-i*.012,.065,.159,.079)
   ball(head,hair,s*.079,-.027,.206,.098,.041,.045).rotation.z=-s*.25
  }
 }
 if(lady){
  for(let i=0;i<8;i++){ball(head,hair,.2,.16-i*.064,-.127,.106-i*.006);if(i%2)ball(head,gold,.24,.14-i*.064,-.051,.024)}
  ball(head,hair,-.071,.223,.118,.181,.099,.098).rotation.z=.34
  tube(body,sea,0,.008,0,.188,.31,.26)
 }else{
  tube(head,shirt,0,.242,0,.198,.238,.136);ball(head,shirt,0,.299,0,.2,.082,.2);tube(head,gold,0,.184,0,.24,.24,.021)
  ball(head,gold,0,.234,.224,.036)
 }
 return {root,head,body,arms,legs,h}
}
function setup(world){
 W=world

 G=sailor(1.45,.97,red,0x5b2b1d);R=sailor(.41,.06,0x37534c,0x5b2b1d);M=sailor(-1.82,.56,sea,0xad3815,true)
 C=group(W,0,0,0)
 for(let i=-2;i<=2;i++)box(C,i%2?0xa35b28:0xbb7135,i*.144,0,0,.141,.68,.67)
 for(let s of [-1,1]){
  for(let j of [-1,1]){
   box(C,wood,0,j*.289,s*.346,.747,.09,.04)
   box(C,metal,s*.274,0,j*.35,.055,.717,.043)
   box(C,metal,s*.274,j*.35,0,.055,.038,.72)
   ball(C,gold,s*.274,j*.285,.378,.015)
   line(C,hemp,[s*.29,.37,j*.3],[0,.785,0],.021)
  }
  box(C,wood,s*.363,0,0,.032,.68,.684)
 }
 box(C,wood,0,0,.348,.68,.082,.027).rotation.z=.638
 ball(C,metal,0,.785,0,.062)
 S=shade(W,0,0,.55,.44)
 haul=line(W,hemp,[0,0,0],[0,4,0],.023)
 feed=line(W,hemp,[0,0,0],[0,4,0],.019)
 tail=line(W,hemp,[0,0,0],[0,4,0],.019)
 line(W,wood,[.92,3.54,-.36],[-.65,3.54,.9],.069)
 line(W,wood,[.92,2.7,-.36],[-.65,3.54,.9],.044)
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}

 const stage=new Group()
 stage.position.set(0,ship.userData.K.levels[2],3.8)
 stage.rotation.y=Math.PI/2
 ship.add(stage)
 setup(stage)
 // Combine rigid pieces (e.g. all features of one face) into one draw call.
 const paint=new MeshLambertMaterial({vertexColors:true,flatShading:true})
 function batch(parent){
  const pos=[],rgb=[]
  for(const part of [...parent.children]){
   if(part.isGroup){batch(part);continue}
   if(part.material.transparent||[haul,feed,tail].includes(part))continue
   part.updateMatrix()
   const geo=part.geometry,att=geo.attributes.position,v=new Vector3()
   for(let j=0;j<(geo.index?.count??att.count);j++){
    v.fromBufferAttribute(att,geo.index?geo.index.getX(j):j).applyMatrix4(part.matrix)
    pos.push(v.x,v.y,v.z)
    const {r,g,b}=part.material.color
    rgb.push(r,g,b)
   }
   parent.remove(part);geo.dispose();part.material.dispose()
  }
  if(pos.length){
   const geo=new BufferGeometry()
   geo.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
   geo.setAttribute('color',new BufferAttribute(new Float32Array(rgb),3))
   geo.computeVertexNormals()
   parent.add(new Mesh(geo,paint))
  }
 }
 batch(stage)
 // Reserve the standing positions and the load's swing envelope.
 const obstacles=[[.97,2.35,.49],[.06,3.39,.46],[.56,5.62,.39]]
 function free(x,z){
  return !(x>.24&&x<1.56&&z>3.54&&z<5.36)&&
   obstacles.every(([u,v,r])=>(x-u)**2+(z-v)**2>r*r)
 }
 let t=0,cycle=0,blocked=false,stop=0,sway=0,signal=4,armed=false
 function reset(){cycle=0;blocked=false;stop=0;sway=0;signal=4;armed=false}
 function pose(down,dx,swing,nod,wave){
 C.position.set(-.65+dx,1.71-down+.185*dx*dx,.9);C.rotation.y=.17+.062*dx;C.rotation.z=dx*.13
 S.position.x=C.position.x;S.position.z=.9
 link(haul,[-.65,3.54,.9],new Vector3(0,.785,0).applyQuaternion(C.quaternion).add(C.position).toArray())
 G.root.rotation.y=-.92;G.head.rotation.y=stop*(blocked?.27:-.54);G.head.rotation.x=-.19*stop+.15*wave
 M.root.rotation.y=.96;M.head.rotation.y=.18+dx*.86+.36*Math.sin(10*t)*swing;M.head.rotation.x=.02+.21*down+.52*nod
 R.root.rotation.y=.31;R.head.rotation.y=.59*stop-.87*(1-stop);R.head.rotation.x=-.13+.3*down
 for(let i=0;i<2;i++){
  let s=i*2-1
  let a=G.arms[i];a.arm.rotation.z=s*(.22+(i?0:.45*wave));a.arm.rotation.x=i?-.15:-.23-1.63*stop-1.44*wave;a.elbow.rotation.x=i?-.27:-.4-1.05*stop-.87*wave
  a.hand.rotation.x=i?0:-.42*stop
  M.arms[i].arm.rotation.z=s*.19;M.arms[i].elbow.rotation.x=-.44
  let q=R.arms[i];q.arm.rotation.x=-1.2+s*.38+.32*s*Math.sin(12*down);q.arm.rotation.z=-s*.32;q.elbow.rotation.x=-.67
 }
 let tip=i=>W.worldToLocal(R.arms[i].hand.localToWorld(new Vector3(0,-.065,0))).toArray()
 link(feed,[-.65,3.54,.9],tip(0));link(tail,tip(0),tip(1))

 }
 function tick(dt,x,z){
  // The main passage is wider than one movement substep, even at sprint speed.
  const inside=x>=1.50&&x<=3.02&&z>=3.02&&z<=5.08
  if(inside&&!blocked){if(signal>=2.16)sway=2.18;armed=true}
  blocked=inside
  t+=dt
  sway=Math.max(0,sway-dt)
  if(blocked||sway>0)signal=0
  else if(armed)signal=Math.min(2.16,signal+dt)
  if(signal>=2.16&&!blocked){armed=false;cycle=(cycle+dt)%12}
  const down=1.31*(ease(cycle/5)-ease((cycle-6)/5))
  const swing=ease(sway/2.18)
  const dx=.205*swing*Math.cos((2.18-sway)*4.3)
  stop=Math.max(0,Math.min(1,stop+(signal<.94?1:-1)*dt*4))
  const nod=Math.sin(Math.PI*ease(signal/.87))
  const wave=Math.sin(Math.PI*ease((signal-.94)/1.18))
  pose(down,dx,swing,nod,wave)
 }
 return {stage,tick,free,reset,get state(){return {blocked,sway,signal,cycle,stop}}}
}

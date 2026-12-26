// Erin • doplňky k městskému modelu. Metry, Y vzhůru, místní +Z k jižnímu průčelí.
function erinHouses(D,cache,geometry,variants){
 'use strict'
 const {sin,cos,hypot,PI,abs}=Math, ground=3.24,step=3.7
 const beam=0x5c362a,oak=0x995630,ink=0x382934,brass=0xe6a24f,stone=0xb08561,
  honey=0xffd686,parch=0xf5dfb1,green=0x146155,blue=0x24576a,wine=0x912f44,clay=0xbc5f3c
 const stops=[],hashes=[],rooms=[]
 function site(title,x,z,w,d,a=0){
  const c=cos(a),s=sin(a)
  const r={title,x,z,w,d,a,entry:[x,ground,z,a,1,1,1],blocks:[],
   local:(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c],
   world:(u,v)=>[x+u*c+v*s,z-u*s+v*c]}
  rooms.push(r);return r
 }
 const house=site('Palác Bdících',167.25,233.1,32,26)
 const feather=site('Pírko',174.17029,196.22757,7.2,7.35)
 const vine=site('U Liány',-808.62775,86.48784,7.98,9.83,.54902)
 const mirror=site('U Zrcadla',46.526,194.26184,10.66,9.78,3.15659)
 const priest=site('Dům kněžky Zagraxis',656,-17.6,18,16)
 const ends=[[feather.x,feather.z],[178.66388,224.88329]]
 const [tx,tz]=ends[0],dx=ends[1][0]-tx,dz=ends[1][1]-tz,angle=Math.atan2(dx,dz),len=hypot(dx,dz)
 const lots=[[159.04268,241.47946],[172.06137,241.28416],[154.39127,225.24741],[165.52090,225.08044],ends[1],ends[0],[vine.x,vine.z],[mirror.x,mirror.z]]
 const homes=g=>/^Dům [0-9][0-9] • 2/.test(g[0])
 for(const g of D.groups)if(homes(g))
  g[7]=g[7].filter(([x,,z])=>!lots.some(([X,Z])=>abs(x-X)<.04&&abs(z-Z)<.04))
 D.groups=D.groups.filter(g=>g[0]!=='Za portálem • Dům kněžky Zagraxis'&&g[7].length)
 // Remove the old hanging sign at the replaced front and update map footprints.
 for(const g of D.groups)if(g[0].startsWith('Zářící znamení')&&g[7].length>1)
  g[7]=g[7].filter(([x,,z])=>hypot(x+804.37134,z-91.19592)>.05)
 D.rows=D.rows.filter(([x,y])=>!lots.some(([X,Z])=>abs(x-X)<.04&&abs(y+Z)<.04))
 for(const r of [house,feather,vine,mirror])D.rows.push([r.x,-r.z,r.w,r.d,r.a])
 // The original shell mesh also contains banquet furniture. Keep the tiled floor and all walls.
 const old=geometry(D.groups.find(g=>g[0]==='Dům kněžky Zagraxis')[1])
 const xyz=old.attributes.position,kept=[],inside=i=>abs(xyz.getX(i))<7.7&&abs(xyz.getZ(i))<6.85&&xyz.getY(i)<2.06
 for(let i=0,I=old.index.array;i<I.length;i+=3){
  if(inside(I[i])&&inside(I[i+1])&&inside(I[i+2]))continue
  kept.push(I[i],I[i+1],I[i+2])
 }
 old.setIndex(kept)
 const cube=new BoxGeometry(),round=new CylinderGeometry(1,1,1,10),orb=new SphereGeometry(1,12,8)
 let points=[],colors=[],tri=[]
 function part(shape,x,y,z,w,h,d,color,turn=0,tag=0){
  const q=typeof turn==='number'?new Quaternion().setFromAxisAngle(new Vector3(0,1,0),turn):turn
  const p=shape.attributes.position,v=new Vector3(),start=points.length/3
  for(let i=0;i<p.count;i++){
   v.set(w*p.getX(i),h*p.getY(i),d*p.getZ(i)).applyQuaternion(q)
   points.push(x+v.x,y+v.y,z+v.z);colors.push(color>>16,(color>>8)&255,color&255,tag)
  }
  for(const i of shape.index.array)tri.push(i+start)
 }
 function box(x,z,y,w,d,h,c,a=0,t=0){part(cube,x,y+h/2,z,w,h,d,c,a,t)}
 function pot(x,z,y,r,h,c){part(round,x,y+h/2,z,r,h,r,c)}
 function ball(x,z,y,w,d,h,c){part(orb,x,y,z,w,h,d,c)}
 function rod(x,y,z,X,Y,Z,r,c,shape=round){
  const axis=new Vector3(X-x,Y-y,Z-z),h=axis.length()
  part(shape,(x+X)/2,(y+Y)/2,(z+Z)/2,r,h,r,c,new Quaternion().setFromUnitVectors(new Vector3(0,1,0),axis.normalize()))
 }
 function finish(label,entries,range){
  const id=D.geom.length,g=new BufferGeometry(),n=points.length/3
  g.setAttribute('position',new BufferAttribute(new Float32Array(points),3))
  g.setAttribute('pigment',new BufferAttribute(new Uint8Array(colors),4,true))
  g.setAttribute('curved',new BufferAttribute(new Float32Array(n),1))
  g.setIndex(tri);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
  D.geom.push([0,0,0,0,n,tri.length,g.boundingBox.min.toArray(),g.boundingBox.getSize(new Vector3()).toArray(),false])
  cache.set(id,g);D.groups.push([label,id,id,id,0,0,range,entries]);points=[];colors=[];tri=[]
 }
 function block(r,x,z,w,d,k=0){r.blocks.push([x,z,w/2+.24,d/2+.24,k])}
 function lamp(x,z,y){
  box(x,z,y,.29,.29,.08,beam);box(x,z,y+.08,.22,.22,.39,honey,0,17)
  box(x,z,y+.47,.32,.32,.07,brass);pot(x,z,y+.54,.05,.11,beam)
 }
 function jug(x,z,y,c){
  ball(x,z,y+.16,.135,.135,.17,c);pot(x,z,y+.25,.073,.12,c);pot(x,z,y+.35,.095,.03,brass)
  rod(x+.06,y+.29,z,x+.19,y+.25,z,.023,c);rod(x+.19,y+.25,z,x+.1,y+.1,z,.023,c)
 }
 function rug(x,z,w,d,c,y=.025){
  box(x,z,y,w,d,.02,c);box(x,z,y+.02,w-.21,d-.21,.008,brass);box(x,z,y+.028,w-.31,d-.31,.008,c)
  for(const i of [-1,1])for(let j=-2;j<=2;j++)box(x+j*w/7,z+i*(d/2-.36),y+.04,.21,.21,.01,parch,PI/4)
 }
 function table(r,x,z,w,d,k=0){
  const y=k*step
  block(r,x,z,w,d,k);box(x,z,y+.83,w,d,.13,oak)
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.13),z+b*(d/2-.13),y,.13,.13,.84,beam)
  jug(x,z,y+.96,green)
 }
 function shelf(r,x,z,w,k=0){
  const y=k*step
  block(r,x,z,w,.53,k);box(x,z,y,w,.41,2.52,beam)
  for(let i=0;i<5;i++){
   box(x,z,y+i*.5,w+.08,.58,.075,oak)
   for(let j=0;j<w*5-1;j++){
    const t=j*17+i*7
    box(x-w/2+.18+j*.2,z,y+i*.5+.075,.16,.51,.26+(t%6)*.026,[clay,green,brass,wine,parch,blue,oak][(t+i)%7])
   }
  }
 }
 // U Mořského válečníka. Původní stánek zůstává v úsporné podobě.
 const stall=D.groups.find(g=>g[0]==='DS · Elixíry, sklo a odměrky')
 variants.set(stall[7],false)
 const pointDown=new CylinderGeometry(.052,.001,.137,4)
 const steel=0x9abdc5,edge=0xdff4ee,iron=0x304353,sea=0x126067
 box(0,-.36,0,3.8,.22,2.77,ink)
 for(let i=-9;i<=9;i++)box(i*.19,-.23,.1,.18,.07,2.45,i%2?0x183e49:0x1e4950)
 for(const i of [-1,1]){
  box(i*1.79,0,0,.19,.47,2.77,beam)
  for(const y of [.12,.87,2.38,2.59])box(i*1.79,0,y,.23,.5,.083,brass)
  lamp(i*1.7,.32,1.71)
  for(let k=0;k<3;k++){
   const x=i*(.68+k*.346),l=1.02-k*.122
   part(pointDown,x,1.112,-.115,1.31,1,.87,steel,PI/4)
   box(x,-.115,1.18,.098,.064,l,steel)
   box(x-.032,-.077,1.18,.025,.014,l,edge)
   box(x,-.089,1.18+l,.304,.12,.064,brass)
   pot(x,-.09,1.24+l,.044,.252,k===1?wine:oak)
   ball(x,-.09,1.51+l,.069,.069,.067,brass)
  }
 }
 for(const [z,y,w,d,h,c] of [[0,2.61,4,.86,.16,oak],[0,2.78,4.14,.94,.06,brass],[.18,0,3.48,.67,.88,beam],[.18,.88,3.62,.80,.095,brass],[.18,.97,3.78,.81,.065,oak]])box(0,z,y,w,d,h,c)
 for(let i=-4;i<=4;i++){
  box(i*.38,.534,.09,.349,.052,.72,i%2?sea:0x143e4c)
  ball(i*.38,.58,.67,.038,.03,.038,brass)
 }
 for(const [r,d,c] of [[.511,0,brass],[.46,.04,wine],[.376,.07,iron],[.108,.102,brass]])
  rod(0,1.81,d,0,1.81,d+.08,r,c)
 for(let i=0;i<10;i++)ball(.423*cos(i*PI/5),.136,1.81+.423*sin(i*PI/5),.027,.023,.027,brass)
 for(const x of [-1.22,1.22]){
  ball(x,.224,1.066,.237,.202,.24,steel)
  pot(x,.224,1.046,.249,.056,brass)
  box(x,.416,1,.068,.071,.22,iron)
 }
 finish('DS · Výloha U Mořského válečníka',[[-445.52,2.32,-443.76,-PI/2,.63,.94,.75]],98)
 variants.set(D.groups.at(-1)[7],true)
 // Local +z faces out of the doorway, both on the pier and above the lagoon.
 for(let k=0;k<2;k++){
  const a=k?.088:0,c=cos(a),s=sin(a)
  const origin=k?[-78.4-5.9*c,4.91,416+5.9*s]:[-445.04,2.32,-446.10]
  const trim=k?wine:sea
  for(const side of [-1,1]){
   const u=side*1.003
   box(u,-.19,0,.197,.91,2.76,beam)
   box(u,.29,.03,.146,.11,2.65,trim)
   for(const h of [.07,.34,2.29,2.54])box(u,.24,h,.231,.26,.073,brass)
  }
  box(0,-.19,2.58,2.26,.98,.18,beam)
  box(0,.27,2.45,2.41,.2,.17,trim)
  box(0,.31,2.61,2.58,.26,.056,brass)
  for(let i=-1;i<=1;i++)ball(i*.215,.405,2.54,.043,.051,.043,brass)
  // Conceal the sawn edge and the seam between the city deck and the floor.
  box(0,-.04,-.048,1.96,1.02,.079,oak)
  box(0,.43,.018,1.93,.074,.02,brass)
  box(0,-.56,2.69,2.04,.16,.68,beam)
  if(!k){
   lamp(-1.36,.32,1.83)
   for(let j=0;j<2;j++){
    const u=-1.87-j*.76
    pot(u,.49,.01,.37,.85,oak)
    for(const y of [.12,.68])pot(u,.49,y,.385,.066,iron)
    for(let i=0;i<5;i++){
     const v=u-.17+i*.084,h=1.5+.25*cos(i)
     rod(v,.81,.49,v-.05,h,.49,.032,oak)
     rod(v-.05,h,.49,v-.05,h+.19,.49,.046,steel)
    }
   }
  }else{
   // A low landing, 21 steps and the level deck are one continuous walk.
   for(let i=-9;i<=9;i++)box(i*.36,1.36,-.17,.352,2.22,.17,i%2?oak:0x85482c)
   for(const side of [-1,1]){
    for(const u of [1.13,2.96]){
     pot(u*side,2.37,-5.24,.104,6.35,beam)
     pot(u*side,2.37,.89,.124,.091,brass)
    }
    lamp(1.13*side,2.37,1.105)
    rod(side*1.13,1.03,2.37,side*2.96,1.03,2.37,.055,stone)
    for(const j of [1.57,2.48]){
     pot(side*j,1.015,0,.39,.87,oak)
     for(const y of [.092,.66])pot(side*j,1.015,y,.418,.061,iron)
    }
    rod(side*.86,-.235,2.38,side*.86,-4.315,9.24,.146,beam)
    for(const i of [2,5])pot(side*.86,2.46+.96*i,-5.45,.125,5.25-4.08*i/7,beam)
    for(let i=0;i<=7;i++){
     const y=-4.08*i/7,z=2.46+.96*i
     pot(side*.971,z,y-.47,.063,1.46,beam)
     if(i)rod(side*.971,y+.983,z,side*.971,y+.983+4.08/7,z-.96,.061,brass)
    }
    pot(1.34*side,11.13,-5.23,.158,1.92,beam)
    lamp(1.34*side,11.13,-3.32)
   }
   for(let i=0;i<21;i++){
    const y=-4.08*(i+.5)/21,z=2.62+.32*i
    box(0,z,y-.223,2.04,.33,.222,i%2?oak:0x85482c)
    box(0,z+.148,y-.037,2.04,.049,.035,stone)
   }
   for(let i=0;i<7;i++)box(0,9.34+i*.32,-4.23,3.03,.311,.15,i%2?oak:0x85482c)
   // Fish sign, beside the opening towards the harbour.
   rod(-2.01,2.09,.07,-2.01,2.09,.35,.735,brass)
   rod(-2.01,2.09,.35,-2.01,2.09,.38,.678,wine)
   for(const j of [-1,1]){
    rod(-2.53,2.09,.398,-2.07,2.09+j*.259,.398,.033,parch)
    rod(-2.07,2.09+j*.259,.398,-1.47,2.09-j*.218,.398,.033,parch)
   }
   ball(-2.28,.411,2.1,.052,.044,.052,parch)
  }
  finish(k?'Schodiště a molo u Hospy':'DS · Otevřený krám zbrojíře',[[...origin,-PI/2+a,1,1,1]],k?290:120)
  variants.set(D.groups.at(-1)[7],true)
 }

 // Sluneční odsolování. Zkorodovaná aparatura věže a udržované soupravy na hřebenech.
 function still(worn){
  const metal=worn?0x98603f:0xb66e38,glass=worn?0x69aaa2:0x68bdbc
  for(const i of [-1,1])for(const j of [-1,1])box(i*.87,j*.46,worn?0:-1.22,.13,.13,worn?.48:1.7,beam)
  for(let i=-2;i<=2;i++)box(0,i*.25,.48,2.05,.235,.12,oak)
  pot(-.39,0,.6,.51,.18,metal);ball(-.39,0,1.15,.52,.52,.59,glass)
  for(let i=0;i<10;i++){
   const a=i*PI/5,b=a+PI/5
   rod(-.39+.535*cos(a),1.16,.535*sin(a),-.39+.535*cos(b),1.16,.535*sin(b),.036,brass)
   if(worn)ball(-.39+.48*cos(a),.48*sin(a),.98+.07*sin(3*a),.108,.11,.08,parch)
  }
  pot(-.39,0,1.68,.125,.23,metal)
  rod(-.39,1.9,0,.69,1.58,0,.067,metal);pot(.69,0,1.26,.056,.34,metal)
  pot(.69,0,.60,.29,.46,metal);pot(.69,0,1.03,.31,.05,brass);pot(.69,0,1.078,.26,.01,blue)
  ball(.69,0,1.19,.028,.028,.044,0xb7f7ff)
 }
 still(true)
 rod(-.1,.05,-1.32,-1,2.45,-2.62,.043,beam);rod(-1,2.45,-2.62,-1,.16,-2.62,.009,parch)
 finish('Hulova věž • odsolování',[[313.2,7.36,582.75,-.24,1,1,1]],195)
 const roofs=[]
 // Intersect the actual sloping roof of each template, then apply its instance transform.
 for(const group of D.groups.filter(homes)){
  const g=geometry(group[1]),p=g.attributes.position,I=g.index.array
  let top=-Infinity
  for(let k=0;k<I.length;k+=3){
   const a=I[k],b=I[k+1],c=I[k+2],x=p.getX(a),z=p.getZ(a)
   const u=p.getX(b)-x,v=p.getZ(b)-z,s=p.getX(c)-x,t=p.getZ(c)-z,det=u*t-s*v
   if(abs(det)<1e-7)continue
   const f=((.07-x)*t-(2.6-z)*s)/det,l=((2.6-z)*u-(.07-x)*v)/det
   if(f>=0&&l>=0&&f+l<=1)top=Math.max(top,p.getY(a)*(1-f-l)+f*p.getY(b)+l*p.getY(c))
  }
  if(!Number.isFinite(top))continue
  for(const [x,y,z,a,sx,sy,sz,era] of group[7]){
   if(y!==ground||Math.abs(Math.round(x*37+z*13))%29)continue
   roofs.push([x+2.6*sz*sin(a),y+top*sy,z+2.6*sz*cos(a),a,1,1,1,era||0])
  }
 }
 if(roofs.length){still(false);finish('Erin • sluneční odsolování',roofs,155)}
 // Salon Zagraxis. Vnější zdi a původní průchod zůstávají.
 for(const side of [-1,1]){
  for(let i=0;i<19;i++){
   const a=PI*i/36,b=a+PI/36,r=2.54+.085*sin(6*a)
   rod(side*r*cos(a),3.36+r*sin(a),8.56,side*(2.54+.085*sin(6*b))*cos(b),3.36+(2.54+.085*sin(6*b))*sin(b),8.56,.048,brass)
  }
  for(let i=0;i<16;i++){
   const x=5.1+i*.2
   rod(side*x,1.3+.095*sin(i),8.15,side*(x+.2),1.3+.095*sin(i+1),8.15,.048,brass)
  }
  for(const z of [-3.6,.2,4]){
   const x=side*5.25
   block(priest,x,z,2.4,2.9)
   box(x,z,.04,1.8,2.76,.36,green);box(x+side*.78,z,.38,.28,2.76,.79,blue)
   for(let j=-1;j<2;j++){
    box(x-.08*side,z+j*.9,.4,1.34,.83,.21,j?0x388684:blue)
    ball(x+side*.33,z+j*.9,.9,.29,.45,.39,j?0x20877d:0x5075ad)
    ball(x+.044*side,z+j*.9,.91,.044,.058,.056,brass)
   }
   pot(3.43*side,z,.09,.43,.51,oak);jug(3.43*side,z,.6,0x4ab4bc)
   block(priest,3.43*side,z,.85,.85)
  }
  for(let i=0;i<23;i++){
   const t=i*.32
   const X=side*(t+.44)
   for(let j=0;j<2;j++){
    const Y=1.02+j*.43+.21*sin(t*2+j),Z=-7.19+.085*j
    rod(X,Y,Z,X+side*.32,1.02+j*.43+.21*sin(t*2+.64+j),Z,.057,j?brass:green)
   }
  }
 }
 rug(0,0,4.8,8.35,blue,.11)
 const silver=0xc6d9db
 block(priest,0,-6,2.58,2.58)
 for(const [y,r,h,c] of [[.06,1.34,.19,blue],[.23,1.2,.32,silver],[.545,1.11,.02,0x42c8d1],[.55,.18,.84,silver],[1.3,.57,.17,silver],[1.47,.5,.025,0x66ccda],[1.49,.08,.51,silver]])pot(0,-6,y,r,h,c)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  rod(.5*cos(a),1.49,-6+.5*sin(a),.77*cos(a),.56,-6+.77*sin(a),.024,0x8cddf4)
 }
 ball(0,-6,2,.17,.17,.17,brass)
 finish('Zagraxis • salonek',[priest.entry],105)
 function frame(x,z,y,w,h,tint,s){
  box(x,z,y,w,.16,h,beam);box(x,z+.075*s,y+.11,w-.2,.09,h-.24,tint)
  box(x,z+.12*s,y,w+.19,.28,.13,stone)
  for(const i of [-1,0,1])box(x+i*w*.25,z+.15*s,y+.12,.055,.05,h-.23,i?ink:oak)
  box(x,z+.13*s,y+.15,w-.19,.06,.053,honey,0,17)
 }
 function wall(r,x,z,w,d,k,c){
  box(x,z,k*step,w,d,step,c);block(r,x,z,w,d,k)
 }
 function shell(r,c,levels){
  const W=r.w,L=r.d,w=W/2,d=L/2,pal=r===house,s=pal?-1:1,H=levels*step
  for(let k=0;k<levels;k++){
   const y=k*step
   if(pal&&k){
    // Leave the opening for the spiral stair clear.
    for(const i of [-1,1])box(0,i*7.45,y-.2,W,11.1,.22,oak)
    box(-10.45,0,y-.2,11.1,3.8,.22,oak);box(7.45,0,y-.2,17.1,3.8,.22,oak)
   }else box(0,0,y-.2,W,L,.22,k?oak:stone)
   for(const i of [-1,1]){
    box(i*(w-.17),0,y,.34,L,step,c)
    if(!k&&(i===s||pal)){
     for(const j of [-1,1])box(j*(w+1.18)/2,i*(d-.17),y,w-1.18,.34,step,c)
     box(0,d*i,2.86,2.5,.4,.84,c)
     for(const j of [-1,1])box(j*1.17,d*i,y,.19,.59,2.93,beam)
     box(0,d*i,2.73,2.6,.55,.19,beam)
    }else box(0,i*(d-.17),y,W,.34,step,c)
    box(0,i*d,y+step-.26,W+.21,.32,.26,beam)
    box(i*w,0,y+step-.26,.32,L,.26,beam)
    for(const j of [-1,1])box(j*w,i*d,y,.32,.34,step,beam)
    const n=pal?9:3
    for(let j=0;j<n;j++){
     const x=W*((j+.5)/n-.5)
     if(!k&&abs(x)<1.9)continue
     frame(x,d*i,y+.96,pal?1.54:1.28,1.93,pal?0x38212a:green,i)
     if(pal)frame(x,(d-.36)*i,y+.96,1.54,1.93,wine,-i)
    }
   }
   for(let xx=-w+1.6;xx<w;xx+=3.4)if(!pal||abs(xx+3)>1.93)box(xx,0,y+3.37,.19,L,.18,beam)
  }
  if(pal){
   for(const i of [-1,1])box(0,i*7.1,H-.22,W,11.8,.23,beam)
   box(-2.2,0,H-.22,27.6,2.4,.23,beam);box(14.55,0,H-.22,2.9,2.4,.23,beam)
   for(let i=-14;i<=14;i+=4)for(const j of [-1,1])rod(i,H,12.5*j,i,H+2.16,0,.18,oak,cube)
   for(let i=0;i<42;i++)box(9.9*sin(i*7),4*cos(i*67),H+.02,.25+i%5*.19,.28,.014,stone,i)
  }else box(0,0,H-.22,W,L,.23,beam)
  const rise=pal?2.45:1.83
  for(const i of [-1,1]){
   const pitch=Math.atan2(rise,d)
   part(cube,0,H+rise/2,i*d/2,W+.88,.25,hypot(d,rise)+.78,pal?0x526062:clay,new Quaternion().setFromAxisAngle(new Vector3(1,0,0),i*pitch))
   for(let j=0;j<12;j++)box(i*(w-.14),0,H+j*rise/12,.28,L*(1-j/12),rise/12+.012,c)
  }
  box(0,0,H+rise,W+.76,.29,.22,beam)
  box(-w*.6,.8,H,.62,.65,rise+.9,stone);box(-w*.6,.8,H+rise+.81,.85,.86,.27,beam)
  for(const i of [-1,1])lamp(1.47*i,s*(d+.19),1.98)
  for(const side of [-1,1]){
   for(const y of [.08,.32,H-.62])for(const i of [-1,1])box(i*(w+1.24)/2,side*(d+.025),y,w-1.24,.12,.095,stone)
   for(const x of [-w+.16,w-.16]){
    for(let i=0;i<levels*5;i++)box(x,side*d,i*.73,.52+(i%2)*.24,.44,.28,stone)
   }
  }
  box(0,s*(d+.37),2.95,3.72,.91,.17,pal?green:wine)
  box(0,s*(d+.85),2.87,3.72,.08,.13,brass)
  finish(r.title+' • plášť',[r.entry],1800)
 }
 function sign(r,c){
  const s=r===house?-1:1,z=s*(r.d/2+.24)
  box(0,z,3.21,1.55,.22,1.43,beam);box(0,z+s*.125,3.27,1.43,.06,1.31,c)
  const f=z+s*.19
  if(r===house){
   for(const i of [-1,1]){
    box(i*.29,f,3.57,.53,.09,.69,parch,i*.19)
    for(let j=0;j<4;j++)box(i*.29,f-.09,3.67+.12*j,.34,.02,.025,oak)
   }
  }else if(r===feather){
   rod(-.45,3.39,f,.4,4.42,f,.03,brass)
   for(let i=0;i<8;i++){
    const x=-.3+.08*i,y=3.63+.095*i
    for(const t of [-1,1])rod(x,y,f,x+.13+t*.18,y+.15-t*.13,f,.05,parch)
   }
  }else if(r===mirror)ball(0,f,3.92,.43,.09,.56,silver)
  else for(let j=0;j<4;j++)for(let i=0;i<=j;i++)ball((i-j/2)*.21,f,3.56+.21*j,.125,.11,.125,brass)
 }
 for(const r of [vine,mirror,feather]){
  const w=r.w/2,d=r.d/2,F=r===feather,L=r===vine
  shell(r,F?0xb96c59:L?0xd4ad71:0xe1bb8b,F?3:2);sign(r,F?wine:L?green:blue)
  rug(0,.35,2.35,r.d-2,F?wine:L?green:blue)
  for(const i of [-1,1]){
   table(r,i*(w-1.32),.58,1.02,1.94)
   box(i*(w-.64),.58,.08,.52,2.17,.54,beam)
   box(i*(w-.64),.58,.62,.54,2.17,.13,F?wine:green)
   for(const j of [-1,1]){
    box(i*(w-1.8),j*1.94,.04,.16,.16,3.43,beam)
    block(r,i*(w-1.8),j*1.94,.17,.17)
   }
   if(F||L){
    for(let k=0;k<7;k++)box(i*(w-.56-k*.13),-1.95,.06,.16,.16,3.31,k%2?(F?wine:green):(F?0xbe4963:0x408158))
   }
  }
  if(F){
   for(let i=-1;i<=1;i++)box(i*.87,-d+.47,.12,.87,.23,3.21,i?wine:0xba455b)
   box(0,-d+.69,.21,2.92,.9,.44,oak);box(0,-d+.69,.65,2.94,.91,.19,wine)
   block(r,0,-d+.69,3,.94)
  }else{
   table(r,0,-d+1.5,4,.79)
   for(let i=-2;i<=2;i++)jug(i*.69,-d+1.5,.96,i%2?clay:blue)
  }
  if(L){
   for(let j=-3;j<=3;j++){
    for(let i=0;i<15;i++){
     const x=-3.48+i*.46,z=j*1.17+.28*sin(i+j),y=3.14+.15*cos(i*.9)
     rod(x,y,z,x+.46,3.14+.15*cos((i+1)*.9),j*1.17+.28*sin(i+j+1),.044,beam)
     box(x,z,y-.08,.25,.53,.072,[0x357743,0x749438,0x367556][(i+j+3)%3],i)
    }
    for(const s of [-1,1])rod(s*3.47,.02,j*1.17,s*3.51,3.14,j*1.17+.19,.072,green)
   }
  }
  if(r===mirror){
   box(0,-d+.39,.51,6.42,.19,2.74,oak)
   for(let i=-5;i<=5;i++)box(i*.55,-d+.53,.65,.56,.14,2.46,[0x879a98,0x94adae,0x9caead][(i+6)%3],.038*sin(i))
   for(let j=0;j<24;j++){
    const x=2.7*sin(j*4),y=1.3+.69*(1+cos(j*8))
    rod(x,y,-d+.64,x+.28*sin(j),y+.24*cos(j),-d+.64,.011,j%2?parch:blue)
   }
  }
  for(const side of [-1,1])lamp(side*1.47,-d+.68,2.07)
  finish(r.title+' • lokál',[r.entry],93)
 }
 shell(house,0xc3a47e,5);sign(house,green)
 // Knihkupectví, dílny a zadní vchod.
 function partition(z,k,gaps){
  let x=-15.7
  for(const g of gaps.concat(16.7)){
   wall(house,(x+g-1)/2,z,g-1-x,.22,k,0xbfa37e);x=g+1
   if(g<16)box(g,z,k*step+2.7,2,.25,1,beam)
  }
 }
 function bed(x,z,k){
  block(house,x,z,1.52,3,k)
  box(x,z,k*step+.08,1.51,3,.43,beam);box(x,z,k*step+.51,1.48,2.95,.19,parch)
  box(x,z+.34,k*step+.7,1.49,2.25,.12,green);box(x,z-1.11,k*step+.7,1,.48,.21,honey)
 }
 for(const i of [-1,1]){
  wall(house,i*4.4,-9.6,.24,6.1,0,stone)
  shelf(house,i*2.7,-6.76,2.8)
  for(const x of [2.83,6.46,10.06,13.55]){
   box(i*x,-13.21,1.02,1.75,.39,.09,oak)
   for(let b=0;b<6;b++)box(i*x+(b-2.5)*.188,-13.22,1.11,.16,.18,.31+.063*(b%3),[wine,parch,green][b%3])
  }
 }
 partition(-6.34,0,[-10,0,11.41])
 table(house,-2.62,-9.52,2.5,1.04)
 for(let i=0;i<5;i++)box(-2.2,-9.43,.97+i*.082,.65,.46,.075,i%2?parch:green,.07*i)
 for(const i of [-1,1]){
  // Printed sheets and bindings in the workshop.
  for(let j=0;j<6;j++){
   const x=(6+j*1.36)*i
   box(x,-7.12,2.38,.68,.032,.91,parch,.09*sin(j))
   for(let k=0;k<4;k++)box(x,-7.17,2.6+k*.112,.45-.1*(k%2),.04,.024,k?ink:wine)
  }
  rod(i*5.2,3.28,-7.13,i*14,3.28,-7.13,.027,beam)
 }
 for(const x of [6.8,13.74,-8.6,-12.8]){
  table(house,x,-9.6,1.62,3.8)
  box(x,-10.51,.97,1.14,.91,.016,parch)
  pot(x-.3,-9.92,.98,.12,.17,ink);rod(x-.3,1.1,-9.92,x+.04,1.61,-9.85,.022,parch)
  lamp(x+.38,-8.64,.96)
 }
 rug(11.41388,-8.21671,2.83,3.16,wine)
 for(const x of [-13,-9,9,13]){
  table(house,x,4,1.7,4.27)
  for(let i=-1;i<=1;i++)pot(x,4+i*1.52,.98,.46,.42,x<0?clay:blue)
 }
 for(let i=0;i<2;i++){
  const z=8+i*2.4
  box(-10,z,.08,4.3,1.55,.93,oak);block(house,-10,z,4.3,1.55)
  rod(-12,1.27,z,-8,1.27,z,.27,beam)
 }
 for(let k=0;k<5;k++){
  const y=k*step
  if(k<4)for(let i=0;i<20;i++){
   const a=i*PI/10
   box(-3+1.12*sin(a),1.12*cos(a),y+i*step/20,1.47,.56,.14,oak,a-PI/2)
   pot(-3+1.74*sin(a),1.74*cos(a),y+i*step/20,.043,.93,brass)
  }
  block(house,-3,0,3.38,3.38,k);pot(-3,0,y,.27,step,beam)
  for(const i of [-1,1]){
   for(const z of [-5,5]){
    const x=i*3.48
    box(x,z,y,.39,.39,step,beam);block(house,x,z,.39,.39,k)
    lamp(x-.33*i,z,y+1.84)
   }
  }
  if(k===1){
   for(const x of [-12,-6,0,6,12]){
    shelf(house,x,-12.18,5.75,k);table(house,x,-8,3.5,1.35,k)
    table(house,x,8,4.5,2,k)
    for(const z of [6.32,9.68]){box(x,z,y+.11,4.3,.57,.45,beam);block(house,x,z,4.3,.57,k)}
   }
   for(const z of [-2,1,4])shelf(house,-11,z,6,k)
  }
  if(k===2||k===3){
   partition(-4,k,[-10,0,10])
   for(const x of [-5,5])wall(house,x,-8.45,.23,8.7,k,stone)
   for(const x of [-13,-8,-3,3,8,13])bed(x,-9,k)
   for(const x of [-8,8]){rug(x,6,7,6,green,y+.025);table(house,x,6,2.4,1.47,k)}
   if(k===2)for(const x of [-12,-8,-4,0,4]){
    pot(x,11,y+.02,.86,.82,oak);pot(x,11,y+.82,.72,.04,blue);block(house,x,11,1.72,1.72,k)
   }
  }
  if(k===4){
   partition(-4,k,[-10,0,10])
   for(const x of [-5,5])wall(house,x,-8.45,.23,8.7,k,stone)
   for(const x of [-10,10]){
    wall(house,x,-4,2,.18,k,beam);box(x,-3.84,y+1.14,.25,.16,.33,brass)
    bed(x,8.6,k)
   }
   shelf(house,0,-12.2,7,k);table(house,0,-8,3,1,k)
   for(const x of [12,12.85])box(x,.84,y,.1,.1,3.98,oak)
   for(let j=0;j<10;j++)box(12.42,.84,y+.3*j,.92,.11,.08,oak)
   block(house,12.4,.84,1,.2,k)
  }
 }
 finish('Palác • podlaží',[house.entry],100)
 // Podzemní propojení má vlastní souřadnice, výšku i hranici průchodu.
 for(const i of [-1,1])for(let j=0;j<32;j++){
  const z=j*.91+.1
  for(let k=0;k<4;k++)box(i*1.25,z+(k%2)*.455,k*.72,.055,.893,.695,[0x795b47,0x876b55,0x815e47,0x8c6754][(j*j+k+j)%4])
 }
 box(0,len/2,-.18,2.96,len+2.7,.19,stone)
 box(0,len/2,2.95,2.97,len+2.7,.26,beam)
 for(const s of [-1,1]){
  box(s*1.37,len/2,0,.24,len+2.7,3,0x775541)
  box(0,s<0?-1.24:len+1.24,0,2.8,.22,3,0x745440)
  for(let j=0;j<12;j++){
   const z=j*len/11
   box(s*1.17,z,0,.15,.26,2.88,beam)
   rod(s*1.16,2,z,s*.57,2.86,z,.18,oak,cube)
   if(s===1)box(0,z,2.8,2.59,.26,.18,oak)
   if(j%2===(s+1)/2)lamp(s*.99,z,1.55)
  }
 }
 for(const z of [-.97,len+.97]){
  for(const x of [-.4,.4])box(x,z,0,.12,.12,3,oak)
  for(let i=0;i<9;i++)box(0,z,.23+i*.32,.8,.13,.09,oak)
 }
 for(let i=0;i<45;i++)box(0,-.8+i*.698,.012,2.45,.68,.02,i%2?0x966d50:0x986e52)
 finish('Podzemí • spojnice',[[tx,-2.7,tz,angle,1,1,1]],74)
 function stop(r,key,desc,u,v,a,b,h,ds=2){
  const [x,z]=r.world(u,v),[X,Z]=r.world(a,b)
  hashes.push('#'+key);stops.push([r.title,desc,x,-z,X,-Z,h,ds,0])
 }
 stop(house,'bdici','Na Erinské třídě má výlohu malé knihkupectví. Projděte mezi regály až k točitému schodišti. U něj přejdete klávesou E do dalšího podlaží. Umístění podle Spletence lží je přibližné.',0,-21.38,0,-13,7.15)
 stop(feather,'pirko','Pírko poznáte podle zlatého brku a červených závěsů. Dům naproti knihkupectví je jednou z možných poloh na Erinské třídě.',0,9.8,0,3.6,5.9)
 stop(priest,'zagraxis','Zlaté vlnky kolem vchodu, prošívané polštáře a v salonku stříbrná fontánka. Dům stojí u chrámu Bílého delfína podle dobrodružství Kouzlo moci.',0,5.62,0,-4,4.54,0)
 stop(vine,'liana','Za hostinským Jastkem Ramickým se vydejte na Kawalek. Podívejte se pod strop a do postranních salonků. Přesná poloha je odhad.',0,11.15,0,3.5,6.11,1)
 stop(mirror,'zrcadlo','Na stěně za výčepem visí velký poškrábaný plech. Vinárnu Mjaška Synčiče jsme umístili poblíž Nové radnice podle Spletence lží.',0,8.85,0,3.5,6.28)
 hashes.push('#odsolovani')
 stops.push(['Hulova věž • odsolování','Sklo s nánosy soli a měděná trubice ústící do nádoby. V režimu letu můžete hledat podobná zařízení i na střechách měšťanských domů.',315.67,-586.28,313.2,-582.75,8.31,0,-20])
 D.stops[35][1]+=' Rodina Joachima Silezia udržuje tradici Joachimova běhu, který se koná 20. ovocna.'
 D.stops[42][1]='Vejděte pod zlatými vlnkami do salonku se stříbrnou fontánkou. Přesnou polohu domu u chrámu odhadujeme.'
 const levels=['walk','bd1','bd2','bd3','bd4'],names=['Knihkupectví a dílny','Knihovna, studovny a jídelna','Obytné pokoje a umývárny','Tiché obytné patro','Archiv a zamčené komnaty']
 function valid(x,z,m){
  if(m==='bd5')return abs(x-house.x)<15.26&&abs(z-house.z)<2.04&&!(abs(x-house.x-12.4)<.83&&abs(z-house.z)<1.22)
  if(m==='chodba'){
   const u=(x-tx)*cos(angle)-(z-tz)*sin(angle),v=(x-tx)*sin(angle)+(z-tz)*cos(angle)
   return abs(u)<.88&&v>-.61&&v<len+.61
  }
  const k=levels.indexOf(m)
  if(k<0)return
  for(const r of rooms){
   if(k&&r!==house||abs(x-r.x)+abs(z-r.z)>r.w+r.d+3)continue
   const [u,v]=r.local(x,z),a=abs(u),b=abs(v),w=r.w/2,d=r.d/2
   if(r===priest&&(a>7.93||b>7.11))continue
   if(!k&&r!==priest&&a<.83&&b>=d-.58&&b<d+2.35&&(r===house||v>0))return true
   if(a>w+.19||b>d+.19)continue
   if(a>w-.57||b>d-.57)return !k&&a<.83&&b>d-.61&&(r===house||v>0)
   return !r.blocks.some(([X,Z,W,L,K])=>k===K&&abs(u-X)<W&&abs(v-Z)<L)
  }
  if(k)return false
 }
 function action(x,z,m){
  const k=levels.indexOf(m)
  if((m==='bd5'||m==='bd4')&&hypot(x-house.x-12.4,z-house.z-.84)<2.42){
   const up=m==='bd4'
   return [up?'Na půdu':'Dolů',up?'bd5':'bd4',house.x+10.98,house.z,PI/2,'Palác Bdících',up?'Prašná půda':names[4]]
  }
  if(k>=0&&hypot(x-house.x+3,z-house.z)<3.54){
   const n=(k+1)%5
   return [n?'Do '+n+'. patra':'Do přízemí',levels[n],house.x-.52,house.z,n?0:PI,'Palác Bdících',names[n]]
  }
  if(k!==0&&m!=='chodba')return
  for(let i=0;i<2;i++){
   const [X,Z]=ends[i]
   if(hypot(x-X,z-Z)>1.65)continue
   if(m==='chodba')return ['Po žebříku','walk',X,Z,i?-.6:PI,i?'Dílna':'Pírko','Zpět v přízemí']
   return ['Pod koberec','chodba',X,Z,angle+(i?0:PI),'Pod ulicí','Na konci chodby vylezete po žebříku klávesou E.']
  }
  if(m==='chodba')return ['K žebříku']
 }
 return {stops,hashes,action,valid,roofCount:roofs.length,eye:m=>m==='bd5'?23.26:m==='chodba'?-1.02:m==='fly'?10.94:levels.indexOf(m)>0?4.92+step*levels.indexOf(m):null}
}

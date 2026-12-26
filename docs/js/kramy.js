// Kupecká cesta · interiéry a nabídka Atlas Křemen. Lokální souřadnice
// u = šířka vpravo, t = hloubka od prahu dovnitř. Y míří vzhůru.
function erinMarket(D,geometry,cache,variants,town,refresh){
 'use strict'
 const goods=[
 [
  "Erin",
  "U Mořského válečníka",
  [
   [
    "Palubní meč",
    64,
    "Záštita se stáčí k ruce. Když tasíš pod plachtou, nezachytíš o první provaz. V ceně je i první broušení."
   ],
   [
    "Nůž na lana",
    12,
    "Pod omotávkou najdeš zářez. Nahmatáš ho i ve tmě a hned víš, na které straně je ostří."
   ],
   [
    "Konopné lano",
    6,
    "Deset sáhů, oba konce ovázané rudou přízí. Po plavbě ho rozviň a nech vyschnout ve stínu."
   ]
  ]
 ],
 [
  "Erin",
  "Hospa na pilotech",
  [
   [
    "Rybí kotlík",
    3,
    "Dnes je v něm okoun, kořenová zelenina a hrst kopru. Když se molo houpe, přidám ti hustší ode dna."
   ],
   [
    "Kmínový bochník",
    1,
    "Tři zářezy dělá pekař palcem od mouky. Rozlom ho ještě teplý a střídou vytři kotlík."
   ],
   [
    "Pěnivý ležák",
    2,
    "První doušek je sladový, poslední chutná po pražené kůrce. Korbel mi tu prosím nech, už mi jich pár odplavalo."
   ]
  ]
 ]
], urls=["data/valecnik.bin?v=7e1ecb1eadd265", "data/hospa.bin?v=9f4706eb0fb482"]
 const rooms=[[-445.04,-446.10,2.32,0],[-78.4-5.9*Math.cos(.088),416+5.9*Math.sin(.088),4.91,.088]]
  .map(([x,z,y,a],k)=>{
   const c=Math.cos(a),s=Math.sin(a)
   const r={x,z,y,a,k,group:new Group(),ready:false,
    local:(X,Z)=>[(X-x)*s+(Z-z)*c,(X-x)*c-(Z-z)*s],
    world:(u,t,h=0)=>new Vector3(x+t*c+u*s,y+h,z-t*s+u*c)}
   r.group.position.copy(r.world(0,3));r.group.rotation.y=a-Math.PI/2
   r.group.visible=false;town.add(r.group)
   return r
  })

 // Split triangles in the local coordinates of this instance. Never cut the
 // shared mesh: other houses and the original simple variants keep it intact.
 function opening(id,row,r){
  const src=geometry(id),seen=new Map(),out=[],I=src.index.array,A=src.attributes
  const [x,y,z,,sx,sy,sz]=row
  const [u,t]=r.local(x,z)
  const bounds=[[2,(-.94-u)/sz,(.94-u)/sz],[1,(r.y-y-.055)/sy,(r.y-y+2.67)/sy],[0,(-.35-t)/sx,(.82-t)/sx]]
  function vertex(j){
   if(seen.has(j))return seen.get(j)
   const p=A.position,n=A.normal,c=A.pigment
   const q=[p.getX(j),p.getY(j),p.getZ(j),n.getX(j),n.getY(j),n.getZ(j),A.curved.getX(j),c.getX(j),c.getY(j),c.getZ(j),c.getW(j)]
   seen.set(j,q);return q
  }
  function emit(poly){
   for(let j=2;j<poly.length;j++)out.push(poly[0],poly[j-1],poly[j])
  }
  for(let i=0;i<I.length;i+=3){
   let poly=[vertex(I[i]),vertex(I[i+1]),vertex(I[i+2])]
   if(bounds.some(([j,lo,hi])=>poly.every(v=>v[j]<=lo)||poly.every(v=>v[j]>=hi))){emit(poly);continue}
   for(const [j,lo,hi] of bounds)for(const edge of [lo,hi]){
    const keep=[],inside=[]
    for(let n=0;n<poly.length;n++){
     const v=poly[n],b=poly[(n+1)%poly.length],d=v[j]-edge,f=b[j]-edge
     ;((d<0)===(edge===lo)?keep:inside).push(v)
     if((d<0)!==(f<0)){
      const q=v.map((w,m)=>w+(b[m]-w)*d/(d-f))
      keep.push(q);inside.push(q)
     }
    }
    emit(keep);poly=inside
   }
  }
  const unique=[...new Set(out)],index=new Map(unique.map((v,i)=>[v,i]))
  const g=new BufferGeometry()
  for(const [name,start,count] of [['position',0,3],['normal',3,3],['curved',6,1],['pigment',7,4]]){
   const attr=new Float32Array(count*unique.length)
   unique.forEach((v,i)=>{for(let j=0;j<count;j++)attr[count*i+j]=v[start+j]})
   g.setAttribute(name,name==='pigment'?new BufferAttribute(Uint8Array.from(attr,x=>Math.round(x*255)),4,true):new BufferAttribute(attr,count))
  }
  g.setIndex(out.map(v=>index.get(v)));g.computeBoundingBox();g.computeBoundingSphere()
  const key=D.geom.length
  D.geom.push([0,0,0,0,unique.length,out.length,g.boundingBox.min.toArray(),g.boundingBox.getSize(new Vector3()).toArray(),true])
  cache.set(key,g);return key
 }
 for(const r of rooms){
  const g=D.groups.find(q=>q[0]===(r.k?'Nakloněná Hospa':'DS · Arkýře a podloubí 070'))
  const ix=g[7].findIndex(q=>Math.abs(q[2]-(r.k?416:-446.10))<.01&&Math.abs(q[0]-(r.k?-78.4:-439.76))<.01)
  if(ix<0)throw Error('Chybí průčelí '+goods[r.k][1])
  const [row]=g[7].splice(ix,1),base=[row],detail=[row],ids=new Map()
  const lod=g.slice(1,4).map(n=>{if(!ids.has(n))ids.set(n,opening(n,row,r));return ids.get(n)})
  const name=r.k?'Hospa na pilotech':'DS · U Mořského válečníka'
  D.groups.push([name+' · zavřeno',...g.slice(1,7),base],[name+' · průchod',...lod,...g.slice(4,7),detail])
  variants.set(base,false);variants.set(detail,true)
 }
 // Bake the two lanterns and daylight through the open door into vertex colours.
 // No second canvas, camera, render loop or extra scene lighting.
 function mesh([name,verts,faces]){
  const xyz=[],rgb=[],colors=new Map()
  const e=new Vector3(),fwd=new Vector3(),origin=new Vector3()
  for(const [a,b,c,h] of faces){
   origin.fromArray(verts[a])
   const normal=e.fromArray(verts[b]).sub(origin).cross(fwd.fromArray(verts[c]).sub(origin)).normalize()
   const light=.71+.53*Math.max(0,-.55*normal.x-.47*normal.y+.69*normal.z)
   if(!colors.has(h))colors.set(h,new Color().setRGB(...h.match(/../g).map(v=>Math.pow(parseInt(v,16)/255,2.2))))
   const color=colors.get(h)
   for(const j of [a,b,c]){
    const [u,v,y]=verts[j]
    xyz.push(u,y,-v)
    const lamp=1/(.64+(Math.abs(u)-1.95)**2+(v-.16)**2+(y-2.51)**2)
    const sky=1/(1+.2*u*u+.48*(v+3)**2)
    const f=light*(.67+.40*sky+.14*y)
    rgb.push(color.r*(f+.96*lamp),color.g*(f+.62*lamp),color.b*(f+.29*lamp))
   }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new Float32BufferAttribute(rgb,3));g.computeBoundingBox()
  const m=new Mesh(g,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}))
  m.name=name
  return m
 }
 async function load(r){
  r.loading=true
  try{
   const res=await fetch(urls[r.k],{credentials:'omit'})
   if(!res.ok)throw Error('HTTP '+res.status)
   const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
   r.group.add(...data.map(mesh));r.ready=true;r.failed=false
  }catch(err){console.error(err);r.failed=true;r.retry=performance.now()+15000}
  finally{r.loading=false;refresh()}
 }
 function update(p,on,ds,evening){
  for(const r of rooms){
   const near=on&&(r.k||ds)&&Math.hypot(p.x-r.x,p.z-r.z,p.y-r.y)<54
   if(near&&!r.ready&&!r.loading&&(!r.retry||performance.now()>=r.retry))load(r)
   r.group.visible=!!(near&&r.ready)
   if(r.group.visible&&r.evening!==evening){
    r.evening=evening
    for(const m of r.group.children)m.material.color.setRGB(1,evening?.8:1,evening?.59:1)
   }
  }
 }
 function at(x,z,ds){
  if(ds&&Math.abs(x+445)<9&&Math.abs(z+446.1)<4.5)return rooms[0]
  if(Math.abs(x+86)<11&&Math.abs(z-416)<6)return rooms[1]
 }
 function floor(t){return 4.91+Math.max(-4.08,Math.min(0,(t+2.46)*4.08/6.72))}
 function walk(x,z,ds){
  const r=at(x,z,ds)
  if(!r)return
  const [u,t]=r.local(x,z),w=Math.abs(u)
  if(r.k){
   if(t< -11.48||t>6.5||w>3.55)return
   if(t< -9.18)return t>=-11.18&&w<1.17
   if(t< -2.46)return w<.78
   if(t< -.34)return w<2.96&&!(w>.82&&t> -1.84)
  }else{
   if(t< -2.42||w>3.29||t>6.32)return
   if(t< -.34)return w<.91||t< -1.81
  }
  if(t<.68)return w<.66&&(r.ready||t< -.18)
  if(!r.ready||t>3.02||w>2.42)return false
  if(w>1.39&&(r.k||t<2.61))return false
  return true
 }
 function height(x,z,ds){
  const r=at(x,z,ds)
  if(!r)return
  const [u,t]=r.local(x,z)
  if(r.k&&t>=-11.5&&t<=6.3&&Math.abs(u)<3.55)return floor(t)+1.68
  if(!r.k&&t>=-1.91&&t<6.32&&Math.abs(u)<3.29)return r.y+1.68
 }
 function blocksBoat(x,z){
  if(Math.abs(x+90)>7||Math.abs(z-417)>6)return false
  const [u,t]=rooms[1].local(x,z)
  return t> -12.35&&t<0&&Math.abs(u)<(t< -9?2.16:t< -2.45?1.87:4.15)
 }
 function target(r,i){
  const g=r.group.children.find(m=>m.name==='ware_'+r.k+'_'+i).geometry
  const p=g.boundingBox.getCenter(new Vector3())
  return [r.world(p.x,3-p.z,p.y),g.boundingBox.getSize(new Vector3())]
 }
 const ray=new Raycaster()
 function pick(r,cam,x,y){
  ray.setFromCamera({x,y},cam)
  const m=ray.intersectObjects(r.group.children,false)[0]?.object
  return m?.name.startsWith('ware_')?Number(m.name.slice(-1)):-1
 }
 return {rooms,load,target,at,walk,height,blocksBoat,update,pick,goods}
}

// Kupecká cesta · modely, nabídka a záběry Atlas Křemen. Prohlídka nad stejným místem v Erinu.
function erinMarket(){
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
 const $=id=>document.getElementById(id), dialog=$('market'), canvas=$('mkView')
 const status=$('mkState'), rows=$('mkGoods'), tools=$('mkTools')
 const world=new Scene(), camera=new PerspectiveCamera(50,1,.03,30), ray=new Raycaster()
 let renderer,objects=[],k=0,i=0,mode=1,px=0,py=-2.65,yaw=0,request=0
 const cache=[]
 camera.up.set(0,0,1)
 world.background=new Color(0x152329)
 world.add(new HemisphereLight(0xfff1de,0x927c88,.45))
 function light(x,y,z,c,p){const l=new PointLight(c,p,6);l.position.set(x,y,z);world.add(l)}
 light(-1.88,.12,2.3,0xffb665,1.65);light(1.88,.12,2.3,0xffb665,1.65)
 light(0,-1.7,2.5,0xffecd4,.68);light(0,2.3,2.6,0xbbeaff,.65)
 const key=new SpotLight(0xffefd6,.92,9,1.1,.55)
 key.position.set(-1.3,-1.7,3.04);key.target.position.set(.1,.8,1)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.007
 world.add(key,key.target)
 function draw(){
  if(!dialog.open||!objects.length)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
  camera.aspect=w/h
  const x=mode===2?(i-1)*1.24:0
  if(mode===3){
   camera.position.set(px,py,1.65);camera.lookAt(px+Math.sin(yaw),py+Math.cos(yaw),1.46);camera.fov=65
  }else{
   camera.position.set(x,[-2.8,-1.69,-.38][mode],mode===2?1.64:1.75)
   camera.fov=Math.max([53,42,k===0&&i===0?66:34][mode],360/Math.PI*Math.atan([3,1.98,.54][mode]/((.84-camera.position.y)*camera.aspect)))
   camera.lookAt(x,.84,mode===2?(k===0&&i<2?(i?1.38:1.6):1.23):1.39)
  }
  for(const b of tools.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(+b.dataset.view===mode))
  camera.updateProjectionMatrix();renderer.render(world,camera)
 }
 function select(n){
  i=n
  const [name,price,desc]=goods[k][2][i]
  $('mkName').textContent=name
  $('mkPrice').textContent=price+' stř.'
  $('mkDesc').textContent='„'+desc+'“'
  ;[...rows.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
  for(const m of objects)m.material.emissive.setHex(m.name==='ware_'+k+'_'+i?0x190b02:0)
  draw()
 }
 function mesh([name,v,f]){
  const points=[],colors=[],col=new Color()
  for(const [a,b,c,h] of f){
   col.set('#'+h)
   if(ColorManagement.legacyMode)col.convertSRGBToLinear()
   for(const j of [a,b,c]){points.push(...v[j]);colors.push(col.r,col.g,col.b)}
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals()
  const m=new Mesh(g,new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.72}))
  m.castShadow=m.receiveShadow=true;m.name=name
  return m
 }
 async function load(n){
  const res=await fetch(urls[n],{credentials:'omit'})
  if(!res.ok)throw Error('HTTP '+res.status)
  return (await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()).map(mesh)
 }
 async function open(n,show){
  if(dialog.open)return
  const token=++request
  k=n;mode=1
  $('mkTitle').textContent=goods[n][1]
  rows.replaceChildren()
  $('mkDetail').hidden=tools.hidden=canvas.hidden=true
  status.hidden=false;status.textContent='Připravuji místnost…'
  show(dialog)
  try{
   if(!renderer){
    renderer=new WebGLRenderer({canvas,antialias:true})
    renderer.outputEncoding=sRGBEncoding;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap
   }
   cache[n]??=load(n).catch(err=>{cache[n]=null;throw err})
   const list=await cache[n]
   if(token!==request||!dialog.open)return
   objects=list
   world.add(...list)
   goods[n][2].forEach(([name,price],j)=>{
    const b=document.createElement('button'),p=document.createElement('span')
    b.textContent=name;p.textContent=price+' stř.';b.append(p)
    b.onclick=()=>{mode=2;select(j)};rows.append(b)
   })
   $('mkDetail').hidden=tools.hidden=canvas.hidden=false;status.hidden=true
   select(0)
  }catch(err){
   if(request!==token)return
   console.error(err);status.hidden=false
   status.textContent='Místnost se nepodařilo načíst. Vraťte se do Erinu a zkuste vstoupit znovu.'
  }
 }
 function move(c){
  if(mode!==3){mode=3;px=0;py=-2.65;yaw=0}
  if(c==='a'||c==='d')yaw+=(c==='a'?-1:1)*Math.PI/12
  else{
   const step=c==='w'?.23:-.23
   px=Math.max(-1.27,Math.min(1.27,px+step*Math.sin(yaw)))
   py=Math.max(-2.67,Math.min(-.06,py+step*Math.cos(yaw)))
  }
  draw()
 }
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
  const name=ray.intersectObjects(objects,false)[0]?.object.name
  if(name?.startsWith('ware_')){mode=2;select(+name.slice(-1))}
 }
 for(const b of tools.querySelectorAll('button'))b.onclick=()=>{
  if(b.dataset.move)move(b.dataset.move)
  else{mode=+b.dataset.view;draw()}
 }
 dialog.addEventListener('keydown',e=>{
  if(!objects.length||e.altKey||e.metaKey||e.ctrlKey)return
  const c=e.key.toLowerCase()
  if(['w','a','s','d'].includes(c))move(c)
  else if(['ArrowLeft','ArrowRight'].includes(e.key))select((i+(e.key==='ArrowRight'?1:2))%3)
  else return
  e.preventDefault()
 })
 $('mkBack').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{request++;for(const m of objects)world.remove(m);objects=[]})
 new ResizeObserver(draw).observe(canvas)
 return {open,dialog}
}

// Prasklá baňka • Dvojí svět, východní molo, 868 k. l.
// The shelf and the inspection view share the same five meshes and GLSL materials.
function erinBanka(D,cache,town,raw,clock,cam,variants){
 'use strict'
 const {pieces,flasks}=JSON.parse(new TextDecoder().decode(raw))
 function shape([rows,indices],glass=false){
  const g=new BufferGeometry()
  function attr(name,offset,count,ArrayType,normalized=false){
   const a=new ArrayType(rows.length*count)
   rows.forEach((v,i)=>{for(let j=0;j<count;j++)a[i*count+j]=v[offset+j]})
   g.setAttribute(name,new BufferAttribute(a,count,normalized))
  }
  attr('position',0,3,Float32Array)
  if(glass){
   attr('normal',3,3,Float32Array)
   attr('part',6,1,Float32Array)
  }else{
   attr('normal',3,3,Int8Array,true)
   attr('curved',6,1,Int8Array,true)
   attr('pigment',7,4,Uint8Array,true)
  }
  g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere()
  return g
 }
 // Only this house has a cut doorway. Keep the six other instances untouched.
 const facade=D.groups.find(g=>g[0]==='DS · Arkýře a podloubí 040')
 const pos=facade[7].findIndex(r=>Math.abs(r[0]+439.76)<.01&&Math.abs(r[2]+485.95)<.01)
 const pier=D.groups.find(g=>g[0]==='DS · U krámků')
 const booth=D.groups.find(g=>g[0]==='DS · Elixíry, sklo a odměrky.001')
 if(pos<0||!pier||!booth)throw Error('Chybí parcela Prasklé baňky')
 const oldBooth=booth.slice(),oldPier=pier.slice()
 oldPier[7]=pier[7].slice()
 const oldFront=['DS · Původní krám Baňky',...facade.slice(1,7),[facade[7][pos]]]
 const ids=pieces.map(p=>{
  const g=shape(p),id=D.geom.length
  D.geom.push([0,0,0,0,g.attributes.position.count,g.index.count,g.boundingBox.min.toArray(),g.boundingBox.getSize(new Vector3()).toArray(),false])
  cache.set(id,g)
  return id
 })
 D.groups.push(['DS · Průčelí Prasklé baňky',...ids.slice(0,3),...facade.slice(4,7),facade[7].splice(pos,1)])
 const front=D.groups.at(-1)
 front[7]=front[7].slice()
 pier[1]=pier[2]=pier[3]=ids[3]
 const origin=[-445.04,2.28,-485.95,-Math.PI/2,1,1,1]
 booth.splice(0,8,'DS · Výdejna Prasklé baňky',ids[4],ids[4],ids[4],0,0,145,[origin])
 for(const g of [oldBooth,oldPier,oldFront]){
  variants.set(g[7],false)
  D.groups.push(g)
 }
 for(const g of [booth,pier,front])variants.set(g[7],true)
 const stop=D.ds.body.find(s=>s[0]==='Prasklá baňka')
 stop[1]='Vejděte pod mosazný oblouk. Tlačítkem Lektvary nebo klávesou E otevřete polici s pěti vzorky.'
 stop[6]=4.21
 return erinFlasks(flasks,shape,town,clock,cam,origin)
}
function erinFlasks(flasks,shape,town,clock,cam,origin){
 const shelf=new Group()
 shelf.position.set(...origin.slice(0,3));shelf.rotation.y=origin[3]
 town.add(shelf)
 const vertexShader=`
 attribute float part;
 varying vec3 v,n;
 varying float materialId;
 void main(){
  v=position;n=normal;materialId=part;
  vec3 p=position;
  if(part==3.)p.z+=.015;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
 const fragmentShader=`
 varying vec3 v,n;
 varying float materialId;
 uniform vec2 gaze;

uniform float t,energy,tilt,H,R;
uniform int kind;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fb(vec2 p){float f=0.,a=.54;for(int j=0;j<5;j++){f+=a*noise(p);p=mat2(1.71,1.12,-1.12,1.71)*p+3.1;a*=.49;}return f;}
void main(){
 int m=int(materialId+.5);
 vec3 N=normalize(n);float light=max(0.,dot(N,normalize(vec3(-.6,.65,.7))));
 vec2 p=vec2(v.x/R,v.y/H);
 vec3 col;
 if(m==3||m==10||m==4){
  float k=light*.75+.25;
  if(m==10){col=mix(vec3(.15,.06,.04),vec3(.75,.4,.18),k)*(.68+.35*noise(p*vec2(70.,170.)));}
  else if(m==3){col=mix(vec3(.34,.115,.04),vec3(1.,.8,.39),k)+.32*pow(max(0.,N.z),13.)+.22*pow(max(0.,-N.x),8.);}
  else{col=mix(vec3(.44,.16,.07),vec3(1.,.86,.52),k)+.28*max(0.,N.x);col+=vec3(.22,.15,.07)*pow(1.-abs(v.x/R),8.);}
 }else{
  vec3 hue=kind==0?vec3(.02,.85,.85):kind==1?vec3(.67,.45,1.):kind==2?vec3(1.,.52,.045):kind==3?vec3(1.,.13,.37):vec3(.18,1.,.52);
  float x=p.x,y=p.y,phase=t*2.+float(kind)*2.1;
  float level=(kind==0?.58:kind==1?.645:.63)+tilt*x+(.008+.042*energy)*sin(x*4.+phase*1.5)+.013*x*x;
  vec3 empty=vec3(.068,.036,.08)+hue*(.09+.18*light+.09*noise(p*3.+t*.08));
  vec3 juice;
  vec2 q=vec2(x,(y-.31)*H/R);
  if(kind==0){
   float d=length(q);float a=2.8*d-t*.92-1.6*energy;
   q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
   float f=fb(q*2.15+1.6*vec2(sin(t*.61),cos(t*.61)));
   float ribbon=sin(8.*q.y+9.*f+2.7*q.x+t*.72);
   juice=mix(vec3(.012,.065,.28),vec3(.02,.85,.74),smoothstep(-.85,.85,ribbon)*.66+.36*f);
   juice+=vec3(.43,.88,.62)*pow(.5+.5*ribbon,11.)*(.25+.64*f);
  }else if(kind==1){
   vec2 drift=vec2(sin(t*.65+q.y*2.)*.37,-t*.47);
   vec2 w=vec2(fb(q*1.55+drift),fb(q*1.77+drift.yx+3.));
   float f=fb(q*2.35+drift+w*(2.5+energy));
   juice=mix(vec3(.105,.025,.26),vec3(.58,.31,.94),smoothstep(.2,.62,f));
   juice=mix(juice,vec3(.99,.74,.98),smoothstep(.53,.8,f));
   juice+=vec3(.3,.18,.36)*smoothstep(.55,.74,w.x);
   empty+=hue*.56*smoothstep(.35,.76,f)*exp(-7.*max(0.,y-level));
  }else if(kind==4){
   // A narrow pupil suspended in green fluid; the lids close briefly after a shake.
   float wisps=fb(q*2.7+vec2(.3*t,-.55*t));
   juice=mix(vec3(.006,.045,.089),vec3(.06,.68,.41),wisps);
   float blink=1.-.98*pow(max(0.,cos(t*1.41)),88.);
   vec2 eye=q-vec2(.0,.015);
   eye.y/=max(.012,blink*(1.-.93*energy));
   float lid=abs(eye.y)+.68*eye.x*eye.x;
   vec2 iris=eye-gaze*vec2(.31,.14);
   float ir=length(iris);
   float rays=sin(atan(iris.y,iris.x+.00001)*45.+sin(37.*ir));
   vec3 sclera=mix(vec3(.32,.88,.57),vec3(1.,.98,.65),1.-smoothstep(.0,.49,lid));
   vec3 ring=mix(vec3(1.,.72,.1),vec3(.01,.19,.16),smoothstep(.15,.37,ir)+.07*rays);
   vec3 orb=mix(ring,sclera,smoothstep(.36,.39,ir));
   orb=mix(vec3(.005,.022,.052),orb,smoothstep(.086,.112,length(iris*vec2(1.,.37))));
   orb+=vec3(.96)*smoothstep(.0,.055,max(0.,.078-length(iris-vec2(-.085,.14))));
   juice=mix(juice,orb,1.-smoothstep(.38,.421,lid));
   juice+=vec3(.16,.67,.29)*exp(-45.*abs(lid-.43));
  }else{
   juice=mix(vec3(.42,.046,.006),vec3(1.,.64,.06),clamp(.65-y*.88+.47*fb(q*3.-vec2(0.,t*.38))-.32*x*x,0.,1.));
   if(kind==3)juice=mix(vec3(.21,.006,.097),vec3(.98,.11,.39),.29+.59*y+.14*sin(x*5.+t));
   for(int j=0;j<26;j++){
    float a=float(j);float u=hash(vec2(a,1.)),sp=hash(vec2(a,.2));
    float z=fract(t*(.22+.33*sp)+u*14.);
    if(kind==3)z=1.-z;
    vec2 b=vec2((u-.5)*1.61+.054*sin(t*3.+a+z*4.),.024+z*(level-.015));
    vec2 delta=(p-b)*vec2(1.,H/R);
    float rad=(.019+.061*sp*sp)*(.57+.6*z)*(1.+energy*.55);
    float d=length(delta)/rad;
    float strength=smoothstep(.0,.13,z)*(1.-smoothstep(.93,1.,z));
    juice+=strength*((kind==3?vec3(1.,.64,.86):vec3(1.,.85,.38))*(.72*exp(-23.*(d-.85)*(d-.85))+.99*exp(-12.*pow(length(delta/rad-vec2(-.26,.39)),2.)))-vec3(.24,.12,.02)*(1.-smoothstep(.35,.85,d)));
   }
  }
  float z=clamp(v.z/R,0.,1.);
  col=mix(empty,juice*(.66+.32*z+.19*light+.14*energy),1.-smoothstep(-.004,.003,y-level));
  col+=hue*(kind==1?.19:.68)*exp(-abs(y-level)*150.);
  col+=hue*(.07+.35*pow(1.-max(0.,N.z),2.))+.18*pow(1.-z,3.)*hue;
  col+=vec3(.71,.91,1.)*pow(max(0.,dot(N,normalize(vec3(-.56,.42,.71)))),21.)*.51;
  col+=vec3(1.,.86,.6)*pow(max(0.,dot(N,normalize(vec3(.9,.06,.42)))),34.)*.57;
  col+=vec3(.6,.95,1.)*.39*exp(-pow(abs(x+.64)*22.,2.))*smoothstep(.14,.37,y)*(1.-smoothstep(.46,.61,y));
  col*=.74+.26*smoothstep(.0,.062,y);
 }
 gl_FragColor=vec4(col,1.);
}
 `
 function bottle(i){
  const [height,radius,mesh]=flasks[i]
  const uniforms={t:{value:0},energy:{value:0},tilt:{value:0},H:{value:height},
    R:{value:radius},kind:{value:i},gaze:{value:new Vector2()}}
  return new Mesh(shape(mesh,true),new ShaderMaterial({uniforms,vertexShader,fragmentShader}))
 }
 const samples=flasks.map((_,i)=>{
  const mesh=bottle(i)
  mesh.position.set(.009+(i-2)*.327,1.395,-2.05)
  shelf.add(mesh)
  return mesh
 })
 const near=(p,mode,ds)=>ds&&mode==='walk'&&p.x>=-449.45&&p.x<=-443.94&&Math.abs(p.z+485.95)<2.05
 const dialog=document.getElementById('banka')
 const grid=dialog.querySelector('.pb-grid'),buttons=Array.from(grid.querySelectorAll('button'))
 const focus=new Vector2(),target=new Vector2()
 const hit=flasks.map(()=>-100),boost=flasks.map(()=>0)
 let closeRenderer,closeScene,closeCamera,closeMeshes,raf,prev=0
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
 function update(ds){
  const p=cam.position
  shelf.visible=ds&&Math.hypot(p.x+443,p.z+485.95,p.y-3.85)<32
  if(!shelf.visible)return
  const dx=Math.max(.4,-442.99-p.x)
  samples.forEach((b,i)=>{
   const u=b.material.uniforms
   u.t.value=motion.matches?0:clock.value
   if(i===4)u.gaze.value.set(Math.tanh((p.z+485.95-b.position.x)/dx*2),Math.tanh((p.y-3.8)/dx*2))
  })
 }
 function layout(){
  const rect=grid.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  closeRenderer.setSize(rect.width,rect.height,false)
  Object.assign(closeCamera,{left:0,right:rect.width,top:rect.height,bottom:0})
  closeCamera.updateProjectionMatrix()
  buttons.forEach((b,i)=>{
   const r=b.getBoundingClientRect(),s=Math.min(r.width*2.85,r.height*1.72)
   const obj=closeMeshes[i]
   obj.scale.setScalar(s)
   obj.position.set(r.left-rect.left+r.width/2,rect.bottom-r.bottom+r.height*.22,0)
   obj.userData.base=obj.position.y
  })
 }
 function animate(ms){
  if(!dialog.open)return
  const now=ms/1000
  focus.lerp(target,1-Math.exp(-7*Math.max(0,now-prev)))
  prev=now
  closeMeshes.forEach((b,i)=>{
   const dt=Math.max(0,now-hit[i]),e=Math.exp(-1.5*dt),u=b.material.uniforms
   b.rotation.z=.24*Math.sin(dt*14)*e
   b.position.y=b.userData.base+b.scale.x*.042*e*(1-Math.exp(-16*dt))
   u.t.value=(motion.matches?0:now)+boost[i]-2.1*e
   u.energy.value=e;u.tilt.value=-b.rotation.z*.35+.112*Math.sin(10*dt)*Math.exp(-1.2*dt)
   if(i===4)u.gaze.value.copy(focus)
  })
  closeRenderer.render(closeScene,closeCamera)
  raf=requestAnimationFrame(animate)
 }
 function shake(i){
  const now=performance.now()/1000
  boost[i]+=2.1*(1-Math.exp(-1.5*(now-hit[i])))
  hit[i]=now
 }
 function track(e){
  const r=buttons[4].getBoundingClientRect()
  target.set(Math.tanh((e.clientX-r.left-r.width*.5)/r.width*2),Math.tanh((r.top+r.height*.56-e.clientY)/r.height*3))
 }
 buttons.forEach((b,i)=>b.onclick=()=>shake(i))
 dialog.addEventListener('pointermove',track)
 dialog.addEventListener('pointerdown',track)
 dialog.addEventListener('pointerleave',()=>target.set(0,0))
 dialog.querySelector('.pb-close').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>cancelAnimationFrame(raf))
 window.addEventListener('resize',()=>{if(dialog.open)layout()})
 function open(show,selected=-1){
  if(dialog.open)return
  if(!closeRenderer){
   closeRenderer=new WebGLRenderer({canvas:grid.querySelector('canvas'),antialias:true,alpha:true})
   closeRenderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
   closeScene=new Scene()
   closeCamera=new OrthographicCamera(0,1,1,0,.1,4000);closeCamera.position.z=1000
   closeMeshes=flasks.map((_,i)=>bottle(i))
   closeScene.add(...closeMeshes)
   new ResizeObserver(()=>{if(dialog.open)layout()}).observe(grid)
  }
  show(dialog);layout()
  if(selected>=0)shake(selected)
  cancelAnimationFrame(raf);raf=requestAnimationFrame(animate)
 }
 // Pick the actual animated mesh only. Rotating the view or walking by touch never opens the shelf.
 function pick(canvas,enabled,show){
  const ray=new Raycaster(),cursor=new Vector2()
  let tap=null
  canvas.addEventListener('pointerdown',e=>{
   tap=e.isPrimary&&e.button===0&&!document.pointerLockElement&&enabled()?[e.clientX,e.clientY]:null
  })
  canvas.addEventListener('pointermove',e=>{
   if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>7)tap=null
  })
  canvas.addEventListener('pointercancel',()=>{tap=null})
  canvas.addEventListener('click',e=>{
   if(!tap||!enabled()||document.pointerLockElement)return
   tap=null
   const r=canvas.getBoundingClientRect()
   cursor.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height)
   ray.setFromCamera(cursor,cam)
   const hit=ray.intersectObjects(samples,false)[0]
   if(hit)open(show,samples.indexOf(hit.object))
  })
 }
 return {near,update,open,dialog,pick}
}

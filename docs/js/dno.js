// Lokální podvodní vrstva. Souřadnice X a Z jsou společné s městem, hladina je Y = 0.
// Kouzlo moci, s. 14–15, 19, 21–22. Hloubky a tvar průrvy jsou výtvarný odhad.
function hulovaLaguna(places,time,afterDusk){
 'use strict'
 const X=313.6,Z=580.8,{sin,cos,hypot,abs,max,min,PI}=Math
 const clamp=t=>max(0,min(1,t))
 const bed=(x,z)=>{
  const t=clamp((hypot(x,z)-5.8)/22)
  return -3.76-t*(3.52+1.24*sin(.21*x+.09*z)+.61*cos(.32*z)+.23*sin(.86*x-.77*z))-.04*sin(3*x+z)*t
 }
 const stops=[
 ['Dno u Hulovy věže','Plavte rovně k trhlině mezi kameny. WASD určuje směr, výšku držíte nad dnem automaticky. E vás vrátí do člunu.',X,-Z-13.6,X,-Z-3.8,-2.95,3,-21],
 ['Zatopené přízemí','Za přepážkou leží severní místnost. Otočte se a jižní puklinou vyplujte do zátoky. E vás vrátí na hladinu.',X,-Z-2.95,X,-Z+2.42,-2.48,3,-21]]
 places.hashes.push('#dno','#zatopeno');places.stops.push(...stops)
 let scene
 function valid(x,z){
  x-=X;z-=Z
  if(hypot(x,z)>29)return false
  if(abs(x)>4.34||abs(z)>4.34)return true
  if(z>3.37)return abs(x)<.68
  if(z< -3.37||abs(x)>3.37)return false
  if(abs(z)<.38&&abs(x)>.43)return false
  if(x>1.49&&z< -2.37||x>2.7&&z< -1.42)return false
  return true
 }
 function build(){
  scene=new Scene()
  const origin=new Group();origin.position.set(X,0,Z);scene.add(origin)
  let seed=848
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const vert=[],rgb=[],idx=[],motion=[]
  const V=(x,y,z)=>new Vector3(x,y,z),up=V(0,1,0)
  function pt(x,y,z,c,m=0){
   vert.push(x,y,z);rgb.push(c>>16,c>>8&255,c&255);motion.push(m)
  }
  const cube=new BoxGeometry(),rock=new IcosahedronGeometry(1,0),egg=new SphereGeometry(1,9,6),rod=new CylinderGeometry(1,1,1,7)
  const part=(g,x,y,z,w,h,d,c,a=0)=>{
   const p=g.attributes.position,q=typeof a==='number'?new Quaternion().setFromAxisAngle(up,a):a,b=vert.length/3
   const v=V(0,0,0)
   for(let i=0;i<p.count;i++){
    v.set(w*p.getX(i),h*p.getY(i),d*p.getZ(i)).applyQuaternion(q)
    pt(x+v.x,y+v.y,z+v.z,c)
   }
   if(g.index)for(const i of g.index.array)idx.push(i+b)
   else for(let j=0;j<p.count;j++)idx.push(b+j)
  }
  function box(x,z,y,w,d,h,c,a){part(cube,x,y+h/2,z,w,h,d,c,a)}
  function line(a,b,r,c){
   const v=V(...b).sub(V(...a)),p=V(...a).addScaledVector(v,.5)
   part(rod,p.x,p.y,p.z,r,v.length(),r,c,new Quaternion().setFromUnitVectors(up,v.normalize()))
  }
  // Bank sloping into a muddy channel. Keep the terrain below the two room floors.
  const n=192
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
   const x=(j-n/2)*.62,z=(i-n/2)*.62,y=bed(x,z),v=vert.length/3
   const l=sin(x*.6+z*.37)+.33*cos(z*2.7+x*.72)+rand()*.36
   pt(x,y,z,l<-.43?0x876f4c:l<.3?0xab9067:l<1.09?0xbea373:0xc9ae7a)
   if(i*j)idx.push(v-n-2,v-1,v,v-n-2,v,v-n-1)
  }
  // Rebuild only the submerged walls so the crack is an actual opening.
  const stone=0x65736a,wood=0x93542e,iron=0x38443f,silt=0x718365
  box(0,0,-3.85,8,8,.17,stone)
  for(let i=0;i<24;i++){
   const x=-3.833+i/3
   if(i>=2&&i<=4){
    for(const side of [-1,1])box(x,side*2.25,.12,.329,3.5,.18,0x5b4129)
   }else box(x,0,.12,.329,8,.18,i%2?0x60432f:0x4c3525)
  }
  for(const z of [-2.83,-.69,.69,2.83])box(0,z,-.11,7.7,.22,.24,wood)
  for(const s of [-1,1])box(s*3.825,0,-3.77,.35,8,4.04,stone)
  box(0,-3.825,-3.77,8,.35,4.04,stone)
  box(0,3.825,-.87,8,.35,1.12,stone)
  for(let i=0;i<9;i++){
   const y=-3.74+i*.44
   for(const s of [-1,1]){
    let a=i>5?0:1.23+.28*sin(i*1.72+s)+.26*rand()
    box(s*(4+a)/2,3.82,y,4-a,.36,.45,stone)
    if(i<6){
     const u=s*(a+.06)
     part(rock,u,y+.2,3.84,.22,.32,.44,0x838775,rand()*3)
     for(let q=0;q<4;q++)part(rock,u+s*(.26+rand()*.42),y+rand()*.38,4,.23+rand()*.15,.18,.19+rand()*.17,q%2?0x717459:0x857663,rand())
    }
   }
   for(let side=0;side<4;side++){
    for(let j=0;j<8;j++){
     const x=-3.52+j+(i%2?.15:-.15)
     if(!side&&i<6&&abs(x)<1.9)continue
     const a=side*PI/2,c=[0x697b6d,0x869281,0x868773,0x8c917b,0x747767][Math.floor(rand()*5)]
     box(x*cos(a)+3.828*sin(a),3.828*cos(a)-x*sin(a),y+.018,.968,.4+rand()*.055,.404,c,a)
    }
   }
  }
  for(let i=0;i<42;i++){
   const x=(i%2?1:-1)*(1.57+rand()*2.2),y=-3.6+rand()*3.24
   for(let j=0;j<7;j++){
    const u=x+.34*rand(),v=y+.23*rand()
    part(rock,u,v,4.05,.085,.064,.083,j%2?0xc0ad76:0x64745c,rand()*4)
    part(rock,u,v,4.106,.037,.036,.034,0x413730)
   }
  }
  for(const s of [-1,1]){
   box(2.16*s,0,-3.68,2.95,.19,3.84,stone)
   for(let i=0;i<7;i++)box(.73*s,0,-3.68+i*.37,.23,.29,.35,0x91947c)
  }
  box(0,0,-1.15,1.48,.26,1.34,stone)
  // Thorn threads catch debris. The denser webs stay in the corners.
  for(let i=0;i<7;i++)line([-3.61,-3.52+rand()*2.9,.45+rand()*2.5],[3.62,-3.62+rand()*3,.45+rand()*2.5],.006,0xbae3d0)
  for(let i=0;i<21;i++){
   line([3.62,-3.6+rand()*1.7,.28+rand()],[2.12+rand(),-3.68,.17+rand()],.008,0xbad9b6)
   part(egg,2.68+rand()*.64,-3.58+rand()*.18,.4+rand()*.52,.085,.12,.08,0xffd69a)
  }
  box(2.33,-3.04,-3.68,1.32,.81,.64,wood)
  box(2.33,-3.04,-3.04,1.38,.85,.14,0xb26b37)
  for(const s of [-1,1])box(2.33+s*.45,-3.04,-3.68,.09,.88,.81,iron)
  box(2.33,-2.61,-3.34,.16,.09,.19,0xf0af42)
  part(egg,3.13,-3.27,-1.91,.24,.48,.24,0xd18c52)
  part(rod,3.13,-2.86,-1.91,.15,.23,.15,0xe7be86)
  part(rod,3.13,-2.74,-1.91,.11,.016,.11,iron)
  line([3.13,-2.74,-1.91],[2.8,-1.41,-2],.032,wood)
  for(const i of [-1,0,1])line([2.8,-1.41,-2],[2.74+i*.17,-1.06,-2],.021,0xb09d68)
  for(let i=0;i<20;i++)box((i%5-2)*1.44,(Math.floor(i/5)-1.5)*1.79,-3.69,1.41,1.76,.04,0x797665)
  // Fallen planks, fragments of a hoop and the wreckage pushed up to the wall.
  for(let i=0;i<29;i++){
   const x=(rand()>.5?1:-1)*(1.55+rand()*5),z=4.46+rand()*4
   box(x,z,bed(x,z)+.027,.1+rand()*.19,.68+rand()*1.94,.07,i%2?wood:0x735238,rand()*3)
  }
  for(let i=0;i<18;i++){
   const p=a=>[2.62+.61*cos(a),-3.54+.09*sin(a),5.24+.61*sin(a)]
   line(p(.3*i),p(.3*i+.3),.038,iron)
  }
  for(let i=0;i<1770;i++){
   const a=rand()*6.28,r=4.32+Math.pow(rand(),1.42)*28,x=r*cos(a),z=r*sin(a)
   if(max(abs(x),abs(z))<4.09||abs(x)<1.3&&z>0&&z<9)continue
   const s=.032+rand()**5*.57
   part(rock,x,bed(x,z)+s*.055,z,s,s*(.42+.49*rand()),s*.73,[silt,0x566044,0x958672,0x656356][i%4],a)
  }
  // Blades with anchored roots and a flexible tip.
  for(let k=0;k<230;k++){
   let x=rand()*54-27,z=rand()*54-27
   if(k<37){x=(k%2?1:-1)*(1.47+rand()*4.6);z=4.24+rand()*5.28}
   if(max(abs(x),abs(z))<4.6||abs(x)<1.42&&z>0)continue
   for(let j=0;j<12;j++){
    const a=rand()*PI*2,t=.26+rand()*1.4,w=.035+.071*rand(),u=x+.45*cos(a),v=z+.45*sin(a),y=bed(u,v)
    for(let i=0;i<=5;i++){
     const s=i/5,spread=.44*s*s,dx=w*(1-.96*s),b=vert.length/3
     for(const f of [-1,1])pt(u+spread*cos(a)+dx*f*sin(a),y-.07+t*s,v+spread*sin(a)-dx*f*cos(a),[0x589151,0x92af45,0x9f7135,0x4d875a][j%4],s*s)
     if(i)idx.push(b-2,b-1,b,b,b-1,b+1)
    }
   }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vert,3))
  g.setAttribute('base',new BufferAttribute(new Uint8Array(rgb),3,true))
  g.setAttribute('bend',new Float32BufferAttribute(motion,1))
  g.setIndex(idx);g.computeVertexNormals()
  const shader=(water,fish=false)=>new ShaderMaterial({
   side:DoubleSide,uniforms:{t:time,dusk:afterDusk},
   defines:{WATER:Number(water),FISH:fish?1:0},
   vertexShader:`
    uniform float t;
    attribute vec3 base;attribute float bend;
    varying vec3 p,n,albedo;
    void main(){
     vec3 q=position;
     #if WATER == 0 && FISH == 0
       q.x+=bend*(.18+.13*sin(t*1.35+q.x+q.z*.6));
       q.z+=bend*.085*cos(q.y+q.x+t);
     #endif
     #if FISH == 1
       q.z+=.13*max(0.,-q.x)*sin(6.*t+q.x*3.);
     #endif
     vec4 wp=modelMatrix*vec4(q,1.);
     p=wp.xyz;n=mat3(modelMatrix)*normal;
     albedo=base;
     gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
   fragmentShader:`
    uniform float t,dusk;
    varying vec3 p,n,albedo;
    float noise2(vec2 st){
     vec2 a=floor(st),b=fract(st);b=b*b*(3.-2.*b);
     vec4 s=fract(sin(dot(a,vec2(23.3,96.2))+vec4(0.,23.3,96.2,119.5))*6541.);
     return mix(mix(s.x,s.y,b.x),mix(s.z,s.w,b.x),b.y);
    }
    void main(){
     vec3 ray=p-cameraPosition;
     float d=length(ray),sky=clamp(normalize(ray).y*.72+.49,0.,1.);
     vec3 mist=mix(vec3(.006,.078,.092),vec3(.055,.37,.391),sky);
     vec2 u=(p.xz+vec2(.35,.15)*p.y)*2.1;
     float tt=t*.45;
     vec2 f=u+.46*sin(u.yx*1.94+tt)+.58*cos(u*.92-tt);
     float caustic=pow(max(0.,1.-abs(sin(f.x+tt)+sin(f.y*.92-tt*.71)+.5*sin(f.y*1.7+f.x))),5.);
     vec3 col;
     #if WATER == 1
      if(max(abs(p.x-313.6),abs(p.z-580.8))<3.73&&max(abs(p.x-310.77),abs(p.z-580.8))>.5)discard;
      vec2 uv=vec2(u.x+sin(u.y*1.25+tt),u.y*2.6+.7*sin(u.x*1.5+tt));
      float w=noise2(uv*.61+tt*.4)+.32*noise2(uv*1.9-tt);
      col=mix(vec3(.031,.28,.32),vec3(.49,.92,.79),smoothstep(.2,1.3,w))+.27*caustic;
     #elif WATER == 2
      col=mist;
     #else
      float light=.48+.45*max(0.,dot(normalize(n),normalize(vec3(.23,1.,.51))));
      float inside=1.-smoothstep(3.35,4.,max(abs(p.x-313.6),abs(p.z-580.8)));
      float v=.79+.23*noise2(p.xz*4.12+p.yy*6.)+.16*noise2(p.xz*26.+p.yy*28.);
      vec3 a=albedo;
      #if FISH == 1
        a=mix(vec3(.92,.93,.8),vec3(.18,.48,.52),smoothstep(-.4,.4,n.y));
      #endif
      col=a*a*vec3(.46,.93,.85)*v*light*(1.+.8*caustic)*(1.-inside*.61);
      col+=a*vec3(.50,.37,.19)*(inside*.91+.14)*exp(-d*.37);
     #endif
     col=mix(col,mist,1.-exp(-.072*d-.002*d*d));
     float shaft=noise2(vec2(u.x*.42+sin(tt)*.17,u.y*.087+tt*.1));
     col+=vec3(.11,.24,.18)*smoothstep(.59,.98,shaft)*min(1.,d*.12)*exp(-d*.084);
     col*=mix(vec3(1.),vec3(.28,.45,.65),dusk);
     gl_FragColor=vec4(col,1.);
     #include <encodings_fragment>
    }`
  })
  origin.add(new Mesh(g,shader(false)))
  origin.add(new Mesh(new SphereGeometry(96,32,16),shader(2)))
  const surface=new Mesh(new PlaneGeometry(136,136),shader(true))
  surface.rotation.x=PI/2;origin.add(surface)
  const school=[],scales=shader(false,true)
  const tail=new ConeGeometry(.24,.42,3)
  for(let i=0;i<24;i++){
   const fish=new Group(),body=new Mesh(egg,scales),fin=new Mesh(tail,scales)
   body.scale.set(.49,.165,.11);fin.scale.z=.22;fin.rotation.z=-PI/2;fin.position.x=-.5
   fish.add(body,fin);fish.scale.setScalar(.28+rand()*.36);origin.add(fish)
   school.push([fish,(i%8)*.21+Math.floor(i/8)*4.65,7.1+rand()*2.12,-1.6-rand()*1.91])
  }
  const scatter=[]
  for(let i=0;i<3600;i++)scatter.push(rand()*68-34,-rand()*6.8,rand()*68-34)
  const particles=new BufferGeometry()
  particles.setAttribute('position',new Float32BufferAttribute(scatter,3))
  const motes=new Points(particles,new PointsMaterial({size:.019,color:0xbbf3c6,transparent:true,opacity:.32,depthWrite:false}))
  origin.add(motes)
  scene.userData.update=()=>{
   const t=time.value
   motes.position.set(.66*sin(t*.4),.12*sin(t*.6),.82*cos(t*.27))
   for(const [fish,ph,r,y] of school){
    const a=ph*.45+t*.108
    fish.position.set(r*sin(a),y+.21*sin(ph+t*1.2),r*cos(a))
    fish.rotation.y=a+.085*cos(t*4+ph)
   }
  }
 }
 return {
  scene(){if(!scene)build();scene.userData.update();return scene},
  valid,eye:(x,z)=>bed(x-X,z-Z)+1.45,
  near:(x,z,m)=>(m==='boat'||m==='fly')&&hypot(x-X,z-Z)<46,
  start:stops[0]
 }
}

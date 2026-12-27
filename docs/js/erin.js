(async function(){
'use strict'
const $=q=>document.getElementById(q),canvas=$('scene'), meta=$('info'), V=(x,y,z)=>new Vector3(x,y,z), rad=Math.PI/180
const meter=$('wait').querySelector('span')
if(location.protocol==='file:')throw Error('Pro spuštění z disku použijte soubor Erin.html z vydání na GitHubu.')
if(!window.DecompressionStream)throw Error('Je potřeba aktuální prohlížeč s podporou rozbalování gzip.')
const streaming=typeof erinStream==='function'
let total=0;const limit=streaming?15805633:51775210
async function rozbalit(url){
 const r=await fetch(url,{credentials:'omit'})
 if(!r.ok)throw Error('Data modelu se nenačetla ('+r.status+'). Obnovte stránku.')
 const count=new TransformStream({transform(chunk,c){
 total+=chunk.length
 meter.textContent=total<limit?'Načítám město · '+Math.round(total/limit*100)+' %':'Rozbaluji podklady…'
 c.enqueue(chunk)
 }})
 return new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
meter.textContent='Načítám model města…'
const [city,data,fernBuffer,bankaBuffer]=await Promise.all([streaming?erinStream(rozbalit('data/stream/base.bin?v=a1d61665a37f23')):rozbalit('data/model.bin?v=153575e5054271'),rozbalit('data/mesta.bin?v=80cc6379088eb4'),rozbalit('data/kapradi.bin?v=57e18f3e2068a6'),rozbalit('data/banka.bin?v=64136a67b25e74')])
$('wait').querySelector('span').textContent='Připravuji ulice a stíny…'
const D=JSON.parse(new TextDecoder().decode(data))
const scale=1.6, W=(x,z,h)=>V((x-600)*scale,h,(z-400)*scale)
const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false})
const gl=renderer.getContext(),infoGL=gl.getExtension('WEBGL_debug_renderer_info')
const gpu=infoGL?gl.getParameter(infoGL.UNMASKED_RENDERER_WEBGL):''
const slow=/swiftshader|llvmpipe|basic render/i.test(gpu),lite=innerWidth<700||slow||/Intel/i.test(gpu),high=new URLSearchParams(location.search).has('hq')
renderer.outputEncoding=sRGBEncoding;renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite?1.15:1.75))
renderer.setSize(innerWidth,innerHeight,false)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
const town=new Scene(),cam=new PerspectiveCamera(50,innerWidth/innerHeight,.4,14200)
const control=new OrbitControls(cam,canvas);control.maxPolarAngle=Math.PI*.49995;control.minDistance=2;control.maxDistance=6200;control.enableDamping=false;control.screenSpacePanning=false;control.zoomSpeed=1.1;control.panSpeed=.99
town.background=new Color(0xc9e4e6);town.fog=new FogExp2(0xd5e3de,.00041)
const sun=new DirectionalLight(0xffe7c7,1.04),ambi=new HemisphereLight(0xd8eaff,0xf5c7a6,.564)
town.add(sun,sun.target,ambi);sun.castShadow=true;sun.shadow.mapSize.setScalar((lite&&!high)?2048:4096);sun.shadow.bias=-.00015;sun.shadow.normalBias=.115;sun.shadow.radius=1.8
let evening=false,clock={value:0},dark={value:0},sunAxis=V(-.88,.59,-.079).normalize(),shadowPos=V(0,-100,0),disabled=false
const rainValue={value:0},glowNight={value:0},packedNight={value:0},nightTime={value:0}
const sky=new Mesh(new SphereGeometry(10300,48,28),new ShaderMaterial({side:BackSide,depthWrite:false,uniforms:{rain:rainValue,afterDusk:glowNight,packNight:packedNight,timeOfSky:nightTime,dir:{value:sunAxis},mood:dark},vertexShader:`
varying vec3 world;
void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 world;uniform vec3 dir;uniform float mood,afterDusk,packNight,timeOfSky,rain;
float hsh(vec2 p){p=fract(p*vec2(.1031,.11369)); p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float nv(vec2 p){vec2 b=floor(p),t=fract(p);t=t*t*(3.-2.*t);return mix(mix(hsh(b),hsh(b+vec2(1,0)),t.x),mix(hsh(b+vec2(0,1)),hsh(b+1.),t.x),t.y);}
void main(){
vec3 d=normalize(world);float a=clamp(d.y,0.,1.);float l=max(dot(d,dir),0.);
vec3 c=mix(mix(vec3(.71,.84,.83),vec3(.107,.416,.72),pow(a,.52)),mix(vec3(1.,.51,.245),vec3(.092,.13,.32),pow(a,.58)),mood);
vec2 p=d.xz/(max(a,.025)+.022)*2.1;
float cloud=smoothstep(.57,.82,.59*nv(p)+.23*nv(2.85*p)+.14*nv(6.*p)+.04*nv(13.*p))*smoothstep(.02,.24,a);
c=mix(mix(vec3(.668,.769,.731),vec3(.817,.46,.295),mood),c,smoothstep(.03,.25,a));
 c=mix(c,mix(vec3(1.,.992,.949),vec3(1.,.66,.47),mood),.68*cloud);
c+=vec3(1.,.75,.41)*(.10*pow(l,6.)+.33*pow(l,40.)+2.*pow(l,950.)+1.6*smoothstep(.99965,.99987,l));
if(afterDusk>.5){
   vec3 zen=vec3(.003,.009,.031), deep=vec3(.021,.055,.121), shore=vec3(.055,.105,.169);
   float starHaze=nv(d.xz*4.8+.6*d.y)+.41*nv(d.xz*8.4);
   vec2 drift=p*.77+vec2(timeOfSky*.003,0.);
   float shroud=smoothstep(.29,.83,.49*nv(drift)+.28*nv(2.94*drift)+.16*nv(5.96*drift)+.07*nv(14.55*drift));
   c=mix(mix(shore,deep,smoothstep(.01,.24,a)),zen,smoothstep(.08,.99,a));
   c+=vec3(.039,.011,.003)*exp(-a*9.)*(.44+starHaze);
   c+=vec3(.082,.116,.176)*pow(l,13.);
   c=mix(c,c*.38+vec3(.021,.024,.034)*(1.-a)+vec3(.018,.021,.034)*pow(l,6.),shroud*.83*smoothstep(.003,.084,a));
   vec2 st=vec2(atan(d.x,d.z),asin(a))*130.;
   vec2 stid=floor(st);float rnd=hsh(stid);
   vec2 delta=fract(st)-vec2(.21+.58*hsh(stid+1.6),.21+.58*hsh(stid+7.7));
   float sparkle=exp(-dot(delta,delta)*67.)*smoothstep(.963,1.,rnd)*smoothstep(.065,.31,a);
   c+=vec3(.68,.81,1.)*sparkle*(1.-shroud)*(.59+.14*sin(timeOfSky*1.6+rnd*710.));
   c*=.93+.073*starHaze;
   if(rain>.5)c=mix(vec3(.067,.105,.145),vec3(.016,.029,.056),smoothstep(.0,.32,a))*(1.12-.56*shroud);
   if(packNight>.5)c=sqrt(c);
 }
gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`}))
sky.frustumCulled=false;sky.renderOrder=-2;town.add(sky)
const targetR=new WebGLRenderTarget(high?1536:lite?768:1024,high?956:lite?468:640,{minFilter:LinearFilter,magFilter:LinearFilter})
const reflectCam=cam.clone(),refMat=new Matrix4()
const ripple=new ShaderMaterial({side:DoubleSide,uniforms:{kOn:{value:0},rain:rainValue,afterDusk:glowNight,packNight:packedNight,uvMat:{value:refMat},sunPosition:{value:sunAxis},rt:{value:targetR.texture},t:clock,mood:dark,farFog:{value:town.fog.color.clone()},mist:{value:.00046}},vertexShader:`
varying vec4 vuv;varying vec3 wp;uniform mat4 uvMat;
void main(){wp=position;vuv=uvMat*vec4(position,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,fragmentShader:`
uniform float kOn;uniform sampler2D rt;uniform float t,mood,mist,afterDusk,packNight,rain;
 float ns(vec2 uv);
 float dropRipple(vec2 point,float off){
  vec2 g=floor(point);
  float seed=ns(g+off),k=fract(t*(1.12+seed*.89)+seed*9.618);
  vec2 local=fract(point)-.33-vec2(seed,ns(g*1.7))*.34;
  float dd=length(local)*(1.+.118*ns(point*9.1))-k*.33;
  return (1.-smoothstep(.0,.059,abs(dd)))*(1.-k)*step(.26,seed);
 }uniform vec3 sunPosition,farFog; varying vec4 vuv;varying vec3 wp;
float ns(vec2 uv){vec2 p=fract(uv*vec2(123.4,345.65));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float no(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ns(b),ns(b+vec2(1,0)),f.x),mix(ns(b+vec2(0,1)),ns(b+1.),f.x),f.y);}
void main(){
if(kOn>1.5&&kOn<2.5&&wp.x>456.48&&wp.x<495.03){float u=wp.x-474.;float w=5.28-.076*abs(u)-.087*max(abs(u)-10.,0.)-.182*max(u-16.,0.);if(abs(wp.z+33.)<w)discard;} if(kOn>.5&&kOn<1.5&&abs(wp.x-405.)<12.97&&abs(wp.z+175.)<3.31-.092*max(0.,abs(wp.x-405.)-7.))discard; if(kOn>2.5){vec2 del=wp.xz-vec2(801.103592,99.181465);float u=dot(del,vec2(.189640831,.98185353));float v=dot(del,vec2(-.98185353,.189640831));u-=clamp(u-14.,0.,20.);if(abs(u)<45.51&&abs(v)<12.19-.046*max(0.,abs(u)-14.)-.245*max(0.,abs(u)-34.)-.22*max(0.,u-39.))discard;} if(cameraPosition.y<-.01&&cameraPosition.z< -410.&&cameraPosition.z> -548.&&cameraPosition.x> -600.&&cameraPosition.x< -250.){
   float q=sin(wp.x*2.+t*.73+sin(wp.z*1.64))*.6+sin(wp.z*2.9-t)*.4;
   gl_FragColor=vec4(mix(vec3(.23,.72,.74),vec3(.73,.97,.94),.41+q*.4)*(1.-afterDusk*.76),1.);return;
 }
 vec3 v=normalize(cameraPosition-wp);float dist=distance(cameraPosition,wp);
vec2 p=wp.xz*vec2(.24,.53);
float a=no(p+vec2(t*.3,t*.24))-.5,b=no(2.82*p.yx+vec2(-.49*t,t*.21))-.5;
float w=sin(.44*wp.z+a*2.7+t*.74)+sin(.78*wp.x+b*2.35-t*.66);
float m=no(p*.14-.08*t);
vec2 uv=vuv.xy/vuv.w*.5+.5+vec2(b*.011+w*.0014,a*.028+w*.004);
vec3 r=texture2D(rt,clamp(uv,.002,.998)).rgb;
vec3 normal=normalize(vec3(a*.19+b*.16+.04*w,1.,b*.24+.05*w));
float f=pow(1.-clamp(dot(v,normal),.0,1.),3.);
float s=max(dot(reflect(-sunPosition,normal),v),0.);
vec3 base=mix(vec3(.026,.245,.262),vec3(.092,.539,.48),m*.76+.18*a+.095*b);
base=mix(base,vec3(.06,.172,.21),.55*mood);
vec3 c=mix(base,r,clamp(.24+f*.79-.1*v.y,.08,.91));
c+=vec3(1.,.78,.44)*(pow(s,84.)*.52+pow(s,420.)*2.32);
c+=vec3(.72,.94,.87)*.18*smoothstep(.58,.8,a+.52*b)*max(0.,1.-dist*.00075);
if(afterDusk>.5){
   vec2 fcrest=wp.xz*vec2(1.37,3.98);
   float tiny=no(fcrest+vec2(b-t*.57,t*.81))-.5;
   float small=no(fcrest.yx*2.68+vec2(t*.67,-t*.96))-.5;
   float rings=0.;
   if(rain>.5&&dist<31.)rings=(dropRipple(wp.xz*1.64,.06)+dropRipple(wp.xz*2.39+vec2(.4,.1),1.69))*(1.-smoothstep(6.,31.,dist));
   float churn=.39*rings+(tiny+.7*small)*(.26+.74*(1.-smoothstep(4.,72.,dist)));
   normal=normalize(normal+vec3(churn*.13,0.,(.42*tiny+small)*.127));
   s=max(dot(reflect(-sunPosition,normal),v),0.);
   uv+=vec2(.007*churn,.031*churn);
   r=texture2D(rt,clamp(uv,.002,.998)).rgb;
   // Odrazy podél vln se protáhnou ve směru pohledu a rozpadnou na záblesky.
   r*=r;
   vec2 uv2=vuv.xy/vuv.w*.5+.5+vec2(b*.0035+w*.0009,a*.019+w*.003+.021*churn);
   vec3 a0=texture2D(rt,clamp(uv2,.002,.998)).rgb;
   vec3 a1=texture2D(rt,clamp(uv2+vec2(.0009*w,b*.053),.002,.998)).rgb;
   vec3 a2=texture2D(rt,clamp(uv2+vec2(.0013*a,a*.112),.002,.998)).rgb;
   vec3 shine=.44*r+.38*a0*a0+.18*a1*a1;
   float fleck=smoothstep(-.2,.36,.78*b+.23*w+.55*a);
   shine+=max(a2*a2-.085,vec3(0.))*fleck*.55;
   c=mix(vec3(.002,.013,.024)*(.76+.41*m),shine,clamp(.19+f*.79-.12*v.y,.08,.91));
   c+=vec3(.027,.059,.074)*pow(s,121.)+vec3(.142,.217,.28)*pow(s,447.);
   c+=vec3(.019,.028,.041)*rings;
   c+=vec3(.008,.025,.024)*fleck*smoothstep(.43,.62,a+.25*b);
 }
 c=mix(c,farFog,1.-exp(-dist*dist*mist*mist));
 if(packNight>.5)c=sqrt(max(c,vec3(0.)));
gl_FragColor=vec4(c,1.);
#include <encodings_fragment>
}`})
const hull=V(0,1,0),batches=[],queue=[],geometryCache=new Map(),templates=new Map()
let water=null
const surface=new MeshPhongMaterial({side:DoubleSide,shininess:27,specular:0x57524b})
surface.shadowSide=DoubleSide
surface.onBeforeCompile=shader=>{
 shader.uniforms.lightDir={value:sunAxis}
 shader.uniforms.twilight=dark;shader.uniforms.rain=rainValue
 shader.uniforms.afterDusk=glowNight;shader.uniforms.packNight=packedNight;shader.uniforms.lampTime=nightTime;shader.uniforms.lightGrid={value:glowMap}
 shader.vertexShader='attribute vec4 pane;attribute vec4 quarterSeed;varying vec4 lightBits;varying vec4 roomGlass;attribute vec4 hallSize; varying vec4 roomDims; attribute vec4 pigment; attribute float curved; varying vec4 coat; varying vec3 wp; varying float smoothFlag; varying vec3 lp;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  lightBits=quarterSeed;roomGlass=pane;roomDims=hallSize;coat=pigment;smoothFlag=curved;lp=position;
  if(quarterSeed.w>=8.){
    float phase=(quarterSeed.w-8.)*.049087385,typ=quarterSeed.z;
    float leg=sign(position.x),step=cos(phase)*leg,skirt=mod(typ,2.);
    float down=1.-smoothstep(.0,.91,position.y);
    float arm=smoothstep(.15,.239,abs(position.x))*smoothstep(.767,.87,position.y)*(1.-smoothstep(.906,1.435,position.y));
    if(position.y<.81&&abs(position.x)<.21&&skirt<.5){
     transformed.z+=(step*.306+leg*(.095+.072*cos(typ)))*down;
     transformed.y+=max(0.,sin(phase)*leg)*.104*down;
    }else if(position.y<.77&&skirt>.5){
     transformed.z+=.072*step*down;transformed.y+=.028*down*max(.0,sin(phase)*leg);
    }
    transformed.z-=arm*(.148*step-.103*leg);
    transformed.x+=.018*sin(phase)*smoothstep(.356,1.38,position.y);
  }
  vec4 ps=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   ps=instanceMatrix*ps;
  #endif
  wp=(modelMatrix*ps).xyz;
  #include <project_vertex>`)
 shader.fragmentShader=`
 varying vec4 roomDims; varying vec4 coat;varying vec3 wp;varying float smoothFlag;varying vec3 lp;
 uniform vec3 lightDir;uniform float twilight,afterDusk,lampTime,packNight,rain;
 varying vec4 lightBits;varying vec4 roomGlass;uniform sampler2D lightGrid;
 vec3 envDark(vec3 r){return mix(vec3(.003,.007,.013),vec3(.038,.088,.137),smoothstep(.01,.53,r.y));}
 vec3 tintOf(float col){
    if(col<.5)return vec3(1.,.452,.129);
    if(col<1.5)return vec3(.111,.856,1.);
    if(col<2.5)return vec3(1.,.124,.049);
    if(col<3.5)return vec3(1.,.62,.204);
    if(col<4.5)return vec3(.94,1.,1.);
    return vec3(1.,.564,.142);
 }
 float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float grain(vec2 p){vec2 b=floor(p),t=fract(p);t=t*t*(3.-2.*t);return mix(mix(rnd(b),rnd(b+vec2(1.,0.)),t.x),mix(rnd(b+vec2(0.,1.)),rnd(b+vec2(1.)),t.x),t.y);}
 float stoneScale(vec2 p,float width,float fade){
   p.x+=.5*mod(floor(p.y),2.);vec2 d=abs(fract(p)-.5);
   float seam=smoothstep(.5-width,.501,max(d.x,d.y));
   return (.94+.086*rnd(floor(p)))*(1.-.366*seam*fade);
 }
 `+shader.fragmentShader
 .replace('#include <color_fragment>',`
  float k=floor(coat.a*255.+.5);
  vec3 alb=pow(max(coat.rgb,vec3(.001)),vec3(2.2));
  vec3 facing=normalize(cross(dFdx(wp),dFdy(wp)));
  vec3 aw=abs(facing);
  vec2 tex0=aw.y>max(aw.x,aw.z)?wp.xz:aw.x>aw.z?wp.zy:wp.xy;
  vec2 q=tex0+vec2(.01,-.317);
  float aa=1.-smoothstep(.056,.673,length(fwidth(q)));
  float nz=grain(.82*q)*.51+grain(3.21*q)*.304+grain(14.61*q)*.186;
  float fine=mix(.5,grain(68.51*q),1.-smoothstep(.008,.04,length(fwidth(q))))*.067;
  float hOcc=.79+.18*smoothstep(3.1,5.55,wp.y);
  float grainy=.85+.198*nz+fine;
  float spec=.019;
  if (k==1.||k==2.||k==10.) {
    vec2 l=wp.xz+wp.y*vec2(.624,.371);
    float v=.019+.87*grain(l*.473+vec2(.9*nz,-.51*nz))+.111*grain(l*4.8);
    float vein=1.-smoothstep(.0,.026,abs(v-.539));
    if(k==2.){alb+=vec3(.019,.024,.027)*vein*aa+.009*nz;spec=.52;}
    else{alb*=1.-aa*(.095*vein+.076*nz);spec=.064;}
    if(k==10.)alb*=stoneScale(wp.xz/vec2(1.76,1.323),.014,aa);
    hOcc=.901+.069*smoothstep(.05,1.3,wp.y);
  } else if(k==3.){spec=1.72;grainy=.76+.372*nz;}
  else if(k==4.){vec2 tile=lp.xz*vec2(3.26,2.31);grainy*=.942+aa*(.072*sin(6.283*tile.x)+.05*cos(6.283*tile.y));}
  else if(k==5.){grainy*=.755+.389*grain(q*vec2(13.9,1.97));}
  else if(k==6.){alb*=vec3(1.,1.18,.854);spec=.05;grainy=.8+.42*nz;}
  else if(k==7.){spec=1.4;alb=mix(vec3(.073,.409,.433),vec3(.581,.872,.91),.54*nz+.342*coat.r);}
  else if(k==15.){
    float chipped=grain(q*4.4+nz*2.7)*.4+grain(q*15.3)*.17+.43*nz;
    float stain=.7+.32*smoothstep(.35,.642,wp.y*.29+.437*nz);
    grainy*=stain*(.66+.612*chipped);
    alb=mix(alb,vec3(.118,.067,.039),min(.65,.341*(1.-smoothstep(.321,.447,chipped))*aa));
  } else if(k==16.){
    float gravel=grain(wp.xz*17.41+nz*.35);
    float dust=grain(wp.xz*.19);
    grainy*=.48+.38*nz+.42*dust+aa*(.28*gravel+.109*grain(q*31.7));
    alb*=vec3(1.,.945,.862)*(1.-.265*aa*smoothstep(.708,.87,gravel));
  } else if(k==8.||k==11.||k==13.){
    vec2 dim=k==11.?vec2(1.15,.77):k==13.?vec2(.8,.377):vec2(.506,.351);
    if(k!=13.||aw.y<.72)grainy*=stoneScale(q/dim,k==11.?.022:.043,aa);
    if(k==8.||k==11.)grainy*=.86+.233*grain(q*6.53);
  } else if(k==9.||k==14.){
    float g=.28*grain(q*.019)+.29*grain(q*.154)+.24*grain(q*.73)+.19*grain(q*2.7);
    vec2 blades=wp.xz*mat2(.81,.539,-.531,.812);
    float tufts=.421*grain(blades*vec2(23.41,36.16))+.579*grain(blades*vec2(7.23,11.76));
    float tips=1.-smoothstep(.027,.109,length(fwidth(blades)));
    grainy*=(.446+.867*g)*mix(1.,.51+tufts,tips);
    alb=mix(alb,vec3(.195,.143,.055),.34*smoothstep(.41,.72,g));
    alb*=mix(vec3(1.),vec3(.83,.927,.767)+tufts*vec3(.317,.138,.268),tips);
  } else if(k==12.){spec=.661;}
  else if(k==19.||k==20.){
   vec2 st=aw.y>.76?lp.xz:(abs(dFdx(lp.x))+abs(dFdy(lp.x))>abs(dFdx(lp.z))+abs(dFdy(lp.z)))?lp.xy:lp.zy;
   vec2 tile=st*vec2(1.26,1.81);tile.x+=.5*mod(floor(tile.y),2.);
   vec2 uv=abs(fract(tile)-.5);
   float valley=1.-smoothstep(.021,.055,abs(uv.x-uv.y));
   float rim=smoothstep(.43,.5,max(uv.x,uv.y));
   float relief=smoothstep(.405,.486,uv.x+uv.y);
   if(k==19.){alb*=1.+aa*(.28*(uv.y-uv.x)*2.-.295*rim);alb=mix(alb,vec3(.82,.71,.52),(rim*.65+valley*.43)*aa*.69);}
   else{alb=mix(alb,vec3(.83,.73,.542),(.64*rim+.77*valley+.184*relief)*aa*.72);spec=.113;}
  }else {grainy*=.902+.131*nz;}
  diffuseColor.rgb=alb*grainy*hOcc;`)
 .replace('#include <specularmap_fragment>','float specularStrength=spec;')
 .replace('#include <normal_fragment_begin>',`
  #include <normal_fragment_begin>
  if(smoothFlag<.5)normal=normalize(mat3(viewMatrix)*facing);
  if(dot(normal,vViewPosition)<0.)normal=-normal;
 `)
 .replace('#include <opaque_fragment>',`
  #include <opaque_fragment>`)
 .replace('#include <output_fragment>',`
  vec3 N=normalize(inverseTransformDirection(normal,viewMatrix));vec3 E=normalize(cameraPosition-wp);
  float fr=pow(1.-clamp(dot(E,N),0.,1.),4.);
  vec3 refl=reflect(-E,N);float skyPart=smoothstep(-.13,.37,refl.y);
  if(k==3.||k==2.||k==12.||k==7.){
   vec3 env=mix(vec3(.164,.133,.079),vec3(.48,.691,.93),skyPart);
   env=mix(env,vec3(.99,.664,.451),twilight*.4);
   env+=vec3(1.,.823,.396)*pow(max(0.,dot(refl,lightDir)),13.);
   if(afterDusk>.5)env=vec3(.003,.006,.014)+vec3(.034,.081,.144)*skyPart+vec3(.22,.255,.331)*pow(max(.0,dot(refl,lightDir)),11.);
   if(k==3.)outgoingLight=outgoingLight*(.619+.38*skyPart)+env*alb*(.52+fr);
   if(k==2.)outgoingLight+=env*(.038+.199*fr);
   if(k==12.)outgoingLight+=env*(.069+.118*fr);
   if(k==7.)outgoingLight=mix(outgoingLight,env,.11+.642*fr);
  }
  bool oldCity=lightBits.x<.5;
  if(afterDusk<.5){
  if(length(wp.xz-vec2(491.2,264.))<18.&&wp.y<0.)outgoingLight+=alb*vec3(.69,.43,.251);
  // Oprýskané zdivo kaple má vysoké úzké otvory překryté prkny.
  vec2 aisle=vec2(wp.x+439.27,wp.z+246.253);
  if(abs(aisle.x)<6.13&&abs(aisle.y)<3.171&&wp.y<11.27&&k!=17.&&k!=21.){
    float band0=fract(aisle.x*.44+wp.y*.216+aisle.y*.107);
    float ray=1.-smoothstep(.0,.064,abs(.5-band0));
    float pool0=exp(-length(aisle-vec2(4.899,0.))*.83)*.51;
    float entry0=exp(-length((aisle+vec2(6.11,0.))*vec2(.55,.74)));
    outgoingLight*=vec3(.39,.455,.493)+vec3(.411,.414,.362)*entry0;
    outgoingLight+=alb*(vec3(.31,.213,.102)*pool0+vec3(.191,.168,.104)*ray*max(.0,.56-abs(aisle.x)*.084));
  }
  float lit=oldCity&&rnd(floor(wp.xz*.19))<.88?.065:1.;
  // Viditelné protější průčelí. U vzdálených domů nahradíme samostatné okenice
   // kresbou v metrické síti stěn, aby v denním světle nezůstaly holé štíty.
   if(lightBits.w>2.5&&lightBits.w<3.5&&abs(N.y)<.13&&k!=4.){
    bool gable=abs(lp.z)>5.92;
    float pitch=lightBits.x==3.?3.04:oldCity?3.35:lightBits.x==2.?3.68:3.21;
    float x0=gable?lp.x/3.01:lp.z/2.709+.5;
    float y0=lp.y<3.86?.27*(lp.y-1.83):(lp.y-5.935)/pitch;
    vec2 hPos=vec2(x0,y0);
    vec2 rel=fract(hPos+.5)-.5,edge=abs(rel);
    float cover=1.-smoothstep(.067,.42,length(fwidth(hPos)));
    float frame=1.-smoothstep(.209,.249,max(edge.x,edge.y*.64));
    float inner=1.-smoothstep(.151,.181,max(edge.x,edge.y*.623));
    float shade=rnd(floor(hPos+.5)+vec2(lightBits.y,13.7));
    float bars=1.-.52*max(1.-smoothstep(.004,.028,edge.x),1.-smoothstep(.004,.017,abs(edge.y-.084)));
    vec3 paneTint=vec3(.039,.079,.114)*(.71+.49*shade)*(.79+.49*rel.y)*bars;
    float proj=1.-smoothstep(.022,.056,abs(rel.y+.301));
    outgoingLight=mix(outgoingLight,outgoingLight*.353+vec3(.082,.055,.036),frame*cover);
    outgoingLight=mix(outgoingLight,paneTint,inner*cover);
    outgoingLight+=vec3(.116,.091,.058)*cover*proj*(1.-smoothstep(.182,.247,edge.x));
    float band=1.-smoothstep(.012,.036,abs(rel.y+.448));
    outgoingLight*=1.-cover*.161*band;
   }
   if(k==21.)outgoingLight+=vec3(3.9,3.98,4.);
  if(k==17.)outgoingLight+=vec3(1.44,.681,.18);
  // Reflected skylight falls off under the arcades. Soft contact shading at the
  // wall bases and window reveals, using local dimensions in metres.
  if(roomDims.x>0. && lp.y<roomDims.z && k!=17. && k!=18.){
    float wing=roomDims.x-abs(lp.x), back=roomDims.y+lp.z, front=roomDims.y-lp.z;
    if(min(min(front,back),wing)>0.){
      float porch=roomDims.w;
      float z=front-porch;
      float door=1.-smoothstep(1.7,3.8,abs(lp.x));
      float skydome=1.-smoothstep(.2,porch+2.6,front);
      float sideLight=1.-smoothstep(0.,9.2,wing);
      float entrance=door*(1.-smoothstep(0.,12.,z));
      float nearWall=min(wing,min(back,abs(z)+door*2.7));
      float bounce=.645+.31*skydome+.119*sideLight+.211*entrance;
      float contact=1.-.29*(1.-smoothstep(.18,1.58,nearWall))*(1.-smoothstep(.1,2.7,lp.y));
      outgoingLight*=mix(vec3(1.),vec3(1.,.959,.924)*bounce*contact,smoothstep(.15,1.15,front));
      if(porch>3.){
        float pitch=(roomDims.y*2.-5.)/floor((roomDims.y*2.-5.)/4.22+.5);
        float win=abs(mod(back-2.5+.21*wing,pitch)-pitch*.5);
        float w=1.-smoothstep(.41,1.33,win);
        float lum=w*(.28+.58*smoothstep(1.5,4.,wing))*(1.-smoothstep(3.,9.,wing));
        float spill=lum*(1.-smoothstep(1.9,5.,lp.y))*smoothstep(.35,2.26,z);
        outgoingLight+=alb*vec3(1.,.827,.59)*(spill*.497*(1.-twilight)+.081*entrance);
      }
    }
  }

  if(k==18.) outgoingLight+=alb*vec3(.77,.588,.33)*(1.08+twilight);
  if(k==12. && twilight>.01)outgoingLight+=vec3(.98,.404,.071)*twilight*lit*(.25+.84*rnd(floor(wp.xz*.381)+floor(wp.y*.28)));
  if(wp.x> -606. && wp.x< -251. && wp.z< -416. && wp.z> -551. && wp.y<-.04){
   float ph=.74*lampTime;
   float net=pow(1.-abs(sin(wp.x*1.72+sin(2.06*wp.z+ph)+ph)+.23*sin(5.5*wp.x+wp.z-ph))*.795,7.);
   outgoingLight=outgoingLight*vec3(.58,.93,1.02)+alb*vec3(.39,.73,.77)*(.51+.70*net)+vec3(.018,.083,.086)*(.49+nz);
  }
  if(wp.y<-.4&&length(wp.xz-vec2(-617.6,-515.2))<35.)outgoingLight+=vec3(.046,.43,.45)*(.23+.56*nz)+alb*.32;
  if(k==17.)outgoingLight+=vec3(3.9,1.44,.35)*twilight;
  if(k==6.)outgoingLight+=alb*vec3(.45,.326,.124)*max(.0,dot(-E,lightDir));
    }else{
    float district=floor(lightBits.x+.5),born=floor(lightBits.y+.5);
   bool piers=district==3.,street=district==4.;
   float panel=floor(roomGlass.w+.5),num=floor(roomGlass.z+.5);
   float selection=mod(born*47.+num*107.+39.1,251.)/251.;
   float phase=born*.149+num;
   float pulse=1.+.037*sin(lampTime*6.4+phase)*sin(lampTime*2.7+phase*.14)+.023*sin(lampTime*11.3+phase);
   float h=wp.y;
   float chance=oldCity?.083:district==1.?.36:district==2.?.48:piers?.44:street?.61:.144;
   if(panel==18.)chance=oldCity?.22:.68;
   if(h<6.88)chance*=oldCity?.29:piers?.74:1.28;
   // Vzdálené domy bez geometrie oken. Vzor z lokálních rozměrů řadových domů.
   if(lightBits.w>2.5&&lightBits.w<3.5&&abs(N.y)<.13&&k!=4.){
    bool gable=abs(lp.z)>5.92;
    float pitch=piers?3.04:oldCity?3.35:district==2.?3.68:3.21;
    float x0=gable?lp.x/3.01:lp.z/2.709+.5;
    float y0=lp.y<3.86?.27*(lp.y-1.83):(lp.y-5.935)/pitch;
    vec2 win=abs(fract(vec2(x0,y0)+.5)-.5);
    float alpha=1.-smoothstep(.168,.218,max(win.x,win.y*.63));
    float light=step(fract(sin(dot(floor(vec2(x0,y0)+.5)+vec2(born,11.),vec2(71.3,1.7)))*1437.),chance);
    outgoingLight=mix(outgoingLight,vec3(.0019,.004,.008)+light*vec3(.279,.124,.031)*(piers?.63:1.),alpha);
   }
   // Modrý odraz na hladké omítce a studený třpyt za sklem.
   outgoingLight*=mix(.71,1.,smoothstep(3.,16.,h));
   outgoingLight+=vec3(.0019,.0038,.0071)*(.51+.57*nz);
   if(panel==12.||panel==18.){
     vec2 glassUV=roomGlass.xy/255.;
     outgoingLight=mix(outgoingLight*.34,envDark(refl),fr*.49);
     if(selection<chance){
      float frameShade=.24+.76*smoothstep(.0,.28,min(glassUV.x,1.-glassUV.x));
      float torch=.29+.58*exp(-pow(abs(glassUV.y-.39)*2.1,2.))+.16*glassUV.y;
      float shade=.55+.45*smoothstep(.017,.22,glassUV.y);
      float gleam=.42+.58*grain(vec2(glassUV.x*5.,glassUV.y*1.7)+phase);
      float flick=fract(num*.534+born*.087);
      float bright=piers?.52:oldCity?.51:street?1.19:district==2.?1.05:.94;
      // Nepravidelně zatažené okenice a stín nepřímého světla v hloubce pokoje.
      float screen=1.-.44*(1.-smoothstep(.056,.136,abs(glassUV.x-fract(phase*.36))))*
       (1.-smoothstep(.29,.64,glassUV.y)) * step(.54,fract(num*.357));
      bright*=screen;
      if(lightBits.w==2.){
       float bars=(1.-smoothstep(.015,.043,abs(glassUV.x-.5)))+.67*(1.-smoothstep(.015,.04,abs(glassUV.y-.64)));
       bright*=1.-.81*min(1.,bars);
      }
      vec3 tone=piers?vec3(1.,.559,.136):mix(vec3(1.,.248,.047),vec3(1.,.694,.331),flick);
      if(panel==18.)tone=mix(tone,vec3(1.,.394,.071),.55);
      outgoingLight+=tone*(.22+.78*frameShade)*torch*shade*bright*gleam*(.51+flick*.89)*pulse;
     }
   }else if(panel==21.||panel==17.){
    if(lightBits.z<1.6){
     float hue=panel==21.?4.:piers?5.:num;
     outgoingLight=tintOf(hue)*pulse*(piers?1.14:panel==21.?3.7:num>0.?1.67:2.06);
    }else outgoingLight=vec3(.021,.017,.013);
   }
   if(k==3.&&coat.r>.73&&coat.g>.39)outgoingLight+=vec3(.044,.018,.002)*(.51+skyPart);
   // Blízké zdroje, světlo na okenním ostění, odlesk na mokrých kamenech.
   if(h<18.&&h>-.3&&distance(cameraPosition,wp)<149.){
    vec2 grid=floor(wp.xz/3.+vec2(320.,224.));
    vec3 fall=vec3(0.),specularTint=vec3(0.);
    float wet=0.;
    if(N.y>.82&&h>2.9&&h<3.96&&(k==8.||k==10.||k==11.||k==13.||k==1.||k==2.||k==5.)){
      float puddle=grain(wp.xz*.459+nz*.23)*.71+.29*grain(wp.xz*1.7);
      wet=mix(smoothstep(.29,.69,puddle),.58+.6*puddle,rain)*(.197+.803*grain(q*18.))*(k==5.?.38:1.);
      outgoingLight*=1.-.33*wet;
      outgoingLight+=vec3(.031,.063,.12)*fr*wet;
    }
    for(int q0=0;q0<4;q0++){
     float indexLamp=float(q0);
     vec2 uv0=(grid*2.+vec2(mod(indexLamp,2.),floor(indexLamp*.5))+.5)/vec2(1280.,896.);
     vec4 src=texture2D(lightGrid,uv0);
     float watts=fract(src.a);
     if(watts>.005){
       vec3 path=src.xyz-wp;
       float ds=dot(path,path)+.071;
       vec3 L=path*inversesqrt(ds);
       float sunward=max(0.,dot(N,L));
       float cut=1.-smoothstep(.42,1.,ds/(watts>.45?125.:52.));
       float soft=watts*(.68+min(.3,watts))*cut/(2.35+ds);
       float breath=1.+.042*sin(5.2*lampTime+src.x)*sin(2.07*lampTime+src.z);
       vec3 col=tintOf(floor(src.a))*breath;
       fall+=col*soft*(.208+.792*sunward);
       if(wet>.01){
        float proj=dot(refl,L);
        vec2 sdir=normalize(L.xz+vec2(.0001));
        float comp=dot(normalize(refl.xz+vec2(.0001)),sdir);
        float smear=pow(max(0.,comp),53.)*pow(max(0.,proj),4.);
        specularTint+=col*soft*wet*(6.*smear+21.*pow(max(0.,proj),28.));
       }
     }
    }
    float d0=distance(wp,cameraPosition);
    outgoingLight+=(fall*(alb*grainy+.023)*9.4+specularTint)*(1.-smoothstep(12.,17.5,h))*(1.-smoothstep(97.,149.,d0));
   }
   if(h<-.3&&length(wp.xz-vec2(-617.6,-515.2))<35.)outgoingLight+=vec3(.027,.255,.31)*(.19+.49*nz)+alb*.21;
   if(h<0.&&length(wp.xz-vec2(491.2,264.))<18.)outgoingLight+=alb*vec3(.51,.246,.059);
   // Jemný druhotný odraz uvnitř osvětleného pokoje, v uličce za stěnou je tma.
   vec2 room=abs(wp.xz-vec2(491.2,264.));
   if(room.x<13.63&&room.y<7.74&&h>3.1&&h<11.)outgoingLight+=alb*vec3(.134,.114,.091);
   if(lightBits.w==1.||lightBits.w>=8.)outgoingLight*=.95;
   // Mezi vysokými bočními stěnami u Prosperity zbývá jen úzký pruh oblohy.
   float cutAlley=(1.-smoothstep(.95,1.58,abs(wp.x-530.4)))*(1.-smoothstep(5.56,8.35,abs(wp.z-264.)));
   outgoingLight*=1.-.766*cutAlley*(1.-smoothstep(5.,20.,h));
  }
  outgoingLight*=.918+.082*smoothstep(3.2,4.42,wp.y);
  // Odražené světlo laguny dopadá na mramor otevřených arkád.
  if(wp.y>45. && length(wp.xz-vec2(851.2,-107.2))<28. && afterDusk>.5){
   float edge=smoothstep(45.,81.,wp.y);
   float cold=pow(max(0.,dot(N,normalize(vec3(-.72,.57,.45)))),1.6);
   outgoingLight+=alb*vec3(.039,.071,.122)*(.149+1.24*cold+.54*fr)*edge;
  }
  outgoingLight=outgoingLight/(.942+.177*outgoingLight);
  #include <output_fragment>`)
 .replace('#include <fog_fragment>',`#include <fog_fragment>\n if(packNight>.5)gl_FragColor.rgb=sqrt(max(gl_FragColor.rgb,vec3(0.)));`)
}
// Zlaté kapradí: samostatná blízká geometrie jediné parcely na Okrągu.
// Původní síť ostatních domů i vzdálené podoby jsou společné.
// Alternative geometry is local to the parcel. The original instances remain
// available for a live switch, independently of distance and GPU quality.
let detailed=true
try{detailed=localStorage.getItem('erin.shops')!=='simple'}catch{}
const variants=new Map()
const fernMesh=D.geom.length
D.geom.push([0, 738564, 1230940, 1723316, 123094, 166875, [-5.319978218416223, -0.016437255159963072, -7.56703764884568], [11.116886681858194, 13.734437667147267, 13.976933122144585], false])
const block=D.groups.find(g=>g[0]==='Dům 12 • 2')
const shop=block[7].findIndex(e=>Math.abs(e[0]+4.2457)<.001&&Math.abs(e[2]+287.18176)<.001)
if(shop<0)throw Error('Chybí parcela na Okrągu.')
D.groups.push(['Zlaté kapradí',fernMesh,block[2],block[3],125,block[5],block[6],block[7].splice(shop,1)])
const fernGroup=D.groups.at(-1)
const fernBasic=['Původní krám na Okrągu',...block.slice(1,7),fernGroup[7].slice()]
variants.set(fernGroup[7],true)
variants.set(fernBasic[7],false)
D.groups.push(fernBasic)
function geometry(id){
 if(geometryCache.has(id))return geometryCache.get(id)
 const pack=streaming&&id!==fernMesh?city.base:null
 const g=decodeGeometry(id,pack?pack.buffer:id===fernMesh?fernBuffer:city,pack)
 geometryCache.set(id,g);return g
}
function decodeGeometry(id,source,pack){
 const [,,,,,,min,w,wide]=D.geom[id],g=new BufferGeometry()
 const [op,on,oc,oi,n,t]=pack?pack.items[id].map((x,i)=>i<4?x+pack.start:x):D.geom[id]
 let p
 if(wide)p=new Float32Array(source,op,n*3)
 else{
  const v=new Uint16Array(source,op,n*3);p=new Float32Array(n*3)
  for(let i=0;i<3;i++){let b=min[i],a=w[i]/65535;for(let j=i;j<v.length;j+=3)p[j]=v[j]*a+b}
 }
 const norms=new InterleavedBuffer(new Int8Array(source,on,n*4),4)
 g.setAttribute('position',new BufferAttribute(p,3))
 g.setAttribute('normal',new InterleavedBufferAttribute(norms,3,0,true))
 g.setAttribute('curved',new InterleavedBufferAttribute(norms,1,3,true))
 g.setAttribute('pigment',new BufferAttribute(new Uint8Array(source,oc,n*4),4,true))
 const typ=n<65536?Uint16Array:Uint32Array
 g.setIndex(new BufferAttribute(new typ(source,oi,t),1))
 g.boundingBox=new Box3(V(...min),V(...min).add(V(...w)))
 g.boundingSphere=new Sphere(V(min[0]+w[0]*.5,min[1]+w[1]*.5,min[2]+w[2]*.5),Math.hypot(...w)/2)
 return g
}
function refreshDetail(){touch();renderer.shadowMap.needsUpdate=true}
function installDetail(pack){
 const changes=[]
 for(const key of Object.keys(pack.items)){
  const id=Number(key),m=templates.get(id)
  if(!m)continue
  const g=decodeGeometry(id,pack.buffer,pack)
  g.setAttribute('hallSize',m.geometry.getAttribute('hallSize'))
  g.setAttribute('quarterSeed',m.tint)
  glassPieces(g,m.groupName)
  changes.push({id,m,g})
 }
 for(const {id,m,g} of changes){
  const old=m.geometry
  m.geometry=g;geometryCache.set(id,g);old.dispose()
 }
}
const banka=erinBanka(D,geometryCache,town,bankaBuffer,clock,cam,variants)
const market=erinMarket(D,geometry,geometryCache,variants,town,jump)
const added=erinHouses(D,geometryCache,geometry,variants)
const laguna=hulovaLaguna(added,nightTime,glowNight)
D.stops[54][1]='Pod čtvercovou hláskou je zatopené přízemí. Klávesou E se ponoříte k jižní stěně. Poloha věže i hloubka dna jsou přibližné.'
const caps=new Map(),dimensions=new Map()
for(const [name,h,m,l,r1,r2,z,entries] of D.groups){
 const info=null
 for(let q of new Set([h,m,l]))if(q>=0){
  if(info)dimensions.set(q,info)
  caps.set(q,(caps.get(q)||0)+entries.length)
 }
}
function batch(id,cast=true){
 if(id<0)return null
 if(templates.has(id))return templates.get(id)
 const mesh=new InstancedMesh(geometry(id),surface,caps.get(id))
 mesh.streamId=id
 mesh.geometry.setAttribute('hallSize',new InstancedBufferAttribute(new Float32Array(dimensions.get(id)||[0,0,0,0]),4,false,caps.get(id)))
 mesh.instanceMatrix.setUsage(DynamicDrawUsage);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 mesh.castShadow=cast;mesh.receiveShadow=true;mesh.count=0;mesh.visible=false
 town.add(mesh);templates.set(id,mesh);queue.push(mesh);return mesh
}
const motors=[[],[],[]],chains=[],grilles=[]
let objectCount=0
for(const [name,h,m,l,r1,r2,z,entries] of D.groups){
 objectCount+=entries.length
 if(name==='Podklad • Voda'){water=new Mesh(geometry(h),ripple);town.add(water);continue}
 const cast=!/Podklad • (Cesty|Tráva|Pole|Mozaiky|Mramor|Pahorky|Niva|Nábřeží|Zahrady)/.test(name)
 const a=batch(h,cast),b=batch(m,cast),c=batch(l,cast)
 const center=a.geometry.boundingSphere,objs=[]
 for(const [x,y,z0,angle,sx,sy,sz,eraId=0] of entries){
  let mat=new Matrix4().compose(V(x,y,z0),new Quaternion().setFromAxisAngle(hull,angle),V(sx,sy,sz))
  let sphere=center.clone().applyMatrix4(mat)
  const old=x>238&&z0>26&&z0<317
  const p={mat,sphere,eraId,night:old&&(/^Obyvatel/.test(name)&&Math.abs(Math.floor(x*43+z0*247))%13!==0||/^Ulice • lampa/.test(name)&&Math.abs(Math.floor(71*x+z0))%6!==0||/^Zářící znamení/.test(name)),packed:old&&/^Ulice • stan /.test(name)}
  if(p.packed)p.folded=mat.clone().scale(V(1,.21,1))
  p.open=mat;objs.push(p)

 }
 batches.push({a,b,c,objs,detail:variants.get(entries),wind:name.startsWith('Chrám větrů'),blade:name.includes('Stupňovaný pilíř'),pierced:name.includes('Arkády otevřené'),statue:name.includes('Siagilka'),home:/^Dům [0-9][0-9] • 2/.test(name),r1,r2,z,name,main:h===m&&m===l,terrain:!cast||name.startsWith('Podklad • Hradby'),garden:/Dřevina|Oleandr|Pomeranč|Cypřiš|Datlovník|Amfora/.test(name)})
}
const frustum=new Frustum(),pr=new Matrix4()
let performanceMode=high?2:slow||innerWidth<700?0:/NVIDIA|Radeon RX/.test(gpu)?2:1,vis=0
function cull(camera,reflected){
 if(streaming&&!reflected)city.begin()
 frustum.setFromProjectionMatrix(pr.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const near=reflected?.12:[.195,riding?.72:.54,1.31][performanceMode],medium=reflected?.318:[.265,.513,1.18][performanceMode],eye=camera.position
 const vx=eye.x-851.2,vz=eye.z+107.2,dr=Math.hypot(vx,vz)
 const distantWalk=mode==='ambit'||mode==='walk'||mode==='winds'
 const inCourts=!reflected&&(
  (eye.y>8.85&&eye.y<23.2&&Math.abs(eye.x-572.8)<19.366&&Math.abs(eye.z-225.6)<9.3)||
  (eye.y>8.8&&eye.y<21.2&&eye.x> -467.244&&eye.x< -435.314&&eye.z< -253.37&&eye.z> -268.56))
 const compact=performanceMode<2 && distantWalk && !reflected && dr<135
 const inMotion=compact&&(keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')||keys.has('ArrowUp')||keys.has('ArrowDown')||walking||turnX!==0||turnY!==0)
 const within=dr<15.9 && eye.y<77.4 && eye.y>3.24
 const foot=3.24+5.3*Math.floor((eye.y-3.24)/5.3)
 const canHide=!reflected&&eye.y>=4.37&&eye.y<11.4
 if(canHide)silhouette(eye)
 const sh=!reflected&&renderer.shadowMap.needsUpdate,rad0=sun.shadow.camera.right
 for(let b of queue)b.count=0
 vis=0
 for(const s of batches){
  if(s.detail!==undefined&&s.detail!==detailed)continue
  if(s.name.startsWith('DS · ')&&!dsOn)continue
  if(evening ? /^(Den na vodě • |Trh ve dne • )/.test(s.name) : s.name.startsWith('Večer na vodě • '))continue
  let end=s.z
  if(reflected||performanceMode<2){
   const j=reflected?0:performanceMode
   if(/^Za portálem/.test(s.name))end=reflected?14:j?58:33
   else if(/^Obyvatel/.test(s.name))end=reflected?29:j?74:26
   else if(/^Ulice/.test(s.name))end=Math.min(end,reflected?33:j?100:31)
   else if(/^Člun/.test(s.name))end=Math.min(end,reflected?97:j?246:116)
   else if(/^Zářící znamení/.test(s.name))end=reflected?24:j?85:55
  }
  for(const o of s.objs){

   if(evening&&o.night)continue
   if(s.name.startsWith('DS · Hejno')){
    const delta=1.03*Math.sin(clock.value*.69+o.sphere.center.z)-(o.swim||0)
    if(delta){o.mat.elements[12]+=delta;o.sphere.center.x+=delta;o.swim=(o.swim||0)+delta}
   }
   if(o.packed)o.mat=evening?o.folded:o.open
   if(s.name.startsWith('Pohyblivá klec')){
    const delta=pelPohon.dy-(o.posuv||0)
    if(delta){o.mat.elements[13]+=delta;o.sphere.center.y+=delta;o.posuv=pelPohon.dy}
   }
   const sp=o.sphere,dist=Math.max(0,sp.center.distanceTo(eye)-sp.radius*.66)
   if(inCourts&&dist>96&&sp.radius<122)continue
   if(dist>end||!s.terrain&&dist>(reflected?423:[371,813,1810][performanceMode])&&Math.abs(eye.y)<20&&!/chrám|Chrám|Pobřeží|hrad|hradby|radnice|vížka|pevnost/.test(s.name)||reflected&&dist>Math.max(1275,eye.y+1750)&&!s.terrain)continue
   if(reflected&&dist>59&&/Za portálem|Obyvatel|Dřevina|Ulice/.test(s.name))continue
   if(performanceMode===0&&dist>39&&/Za portálem|Obyvatel|Ulice/.test(s.name))continue
   const seen=frustum.intersectsSphere(sp)&&!(canHide&&dist>10.&&hiddenBehind(eye,sp))
   if(!seen&&!(sh&&(performanceMode!==0||dist<44)&&sp.center.distanceTo(shadowPos)<rad0*1.391+sp.radius))continue
   const proxy=reflected||!seen,d=proxy?Math.max(dist,s.r1*1.3):dist
   let limit=s.r1*near,far=s.r2*medium
   if(s.wind && !reflected){
    // Z nadhledu nad parkem musí být vidět i ustoupené ochozy mezi pilíři.
    if(!krak.on&&!distantWalk&&dr<480&&!s.statue){
     if(s.name.includes('Arkády')||s.name.includes('Sloup')||s.blade)far=Math.max(far,465)
     if(s.blade||s.pierced)limit=Math.max(limit,275)
    }
    const x=sp.center.x-851.2,z=sp.center.z+107.2,min=sp.center.y-sp.radius,max=sp.center.y+sp.radius
    if(!sh && !s.blade){
     // Z ochozů není přes kamenné desky vidět do vyšších a nižších pater.
     if(within && Math.hypot(x,z)+sp.radius<20.5 && (min>foot+5.42 || max<foot-.15))continue
     if(eye.y>77.5 && dr<16 && max<77.08 && Math.hypot(x,z)<16.78)continue
     // Vynechat jen části zcela skryté za vnitřním válcem nad čtveřicí vchodů.
     if(dr>13.4 && eye.y>3.1 && eye.y<77.36 && sp.radius<7 && min>9.2 && max<77.3){
      const dx=x-vx,dz=z-vz,t=-(vx*dx+vz*dz)/(dx*dx+dz*dz+.000001)
      if(t>0&&t<1&&eye.y+(min-eye.y)*t>8.66 && Math.hypot(vx+t*dx,vz+t*dz)+t*sp.radius<11.62)continue
     }
    }
    if(compact||krak.on&&dr>110&&performanceMode<2){
     if(s.blade)limit=inMotion?-1:13
     else if(s.statue){limit=30;far=58}
     else if(!s.pierced){limit=Math.min(limit,inMotion?6.6:16);far=Math.min(far,81)}
     else if(inMotion)limit=17
     if(inMotion&&s.blade&&sp.center.distanceTo(eye)>46)far=1
    }
   }
   let mesh=s.main?s.a:(d<limit?s.a:d<far?s.b:s.c)
   if(!mesh)continue
   if(streaming){
    // High templates already have a complete medium model. Their compact
    // high stub exists only for roof intersections and night lights.
    const range=proxy||(/^Za portálem/.test(s.name)&&dist>4)?Infinity:dist
    if(city.request(mesh.streamId,range)&&mesh===s.a&&s.b&&s.a!==s.b)mesh=s.b
   }
   mesh.tint.setXYZW(mesh.count,o.seed[0],o.seed[1],o.seed[2],s.home?(mesh===s.c?3:mesh===s.b?2:0):o.seed[3]);mesh.setMatrixAt(mesh.count++,o.mat);vis++
  }
 }
 if(streaming&&!reflected)city.end(installDetail,refreshDetail)
 for(const m of queue){
  m.visible=m.count>0
  if(m.visible){m.tint.updateRange.count=m.count*4;m.tint.needsUpdate=true;m.instanceMatrix.updateRange.count=m.count*16;m.instanceMatrix.needsUpdate=true}
 }
}

let need=true,reflect=true,lastDay=-1,mode='orbit',index=0,auto=false
let riding=false,lastRef=0
function shadow(){
 const dist=cam.position.distanceTo(control.target)
 let ctr=control.target.clone().lerp(cam.position,.26);ctr.y=0
 if(mode==='walk'||mode==='fly')ctr=cam.position.clone().addScaledVector(cam.getWorldDirection(V(0,0,0)),29)
 ctr.y=0
 const extent=mode==='walk'||riding?74:dist>2090?2200:dist>930?1320:dist>537?670:dist>260?475:dist>85?278:161
 if(ctr.distanceTo(shadowPos)>extent*.28||extent!==sun.shadow.camera.right||lastDay!==period){
  lastDay=period;shadowPos.copy(ctr);sun.target.position.copy(ctr)
  sun.position.copy(ctr).addScaledVector(sunAxis,Math.max(321,extent*1.63))
  Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:3,far:Math.max(662,extent*3.6)})
  sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
  sun.shadow.normalBias=Math.max(.056,extent/3010);sun.shadow.bias=-Math.max(.000076,extent/sun.shadow.mapSize.x*.000135)*(evening?1.35:1)
 }
}
// Depth-based contact shadows in metres. The colour and depth belong to this frame.
const rtMain=new WebGLRenderTarget(1,1,{minFilter:LinearFilter,magFilter:LinearFilter,samples:Math.min(lite&&!high?2:4,renderer.capabilities.maxSamples||0)})
rtMain.depthTexture=new DepthTexture(1,1,UnsignedIntType)
const postCam=new OrthographicCamera(-1,1,1,-1,0,1),postScene=new Scene()
const viewSize=new Vector2(),projScale=new Vector2(),zLimits=new Vector2()
// Zář jen z jasných míst. Čtvrtinové rozlišení, průměr sousedů a dva rozsahy neostrosti.
const bloomRT=new WebGLRenderTarget(1,1,{minFilter:LinearMipmapLinearFilter,magFilter:LinearFilter,generateMipmaps:true,depthBuffer:false})
bloomRT.texture.generateMipmaps=true
let gentle=true
const bloomScene=new Scene()
const glowShader=new ShaderMaterial({
 uniforms:{src:{value:rtMain.texture},size:{value:viewSize}},depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D src;uniform vec2 size;
 void main(){
  vec3 c=vec3(0.);
  for(int j=0;j<4;j++)for(int i=0;i<4;i++){
   vec2 off=(vec2(float(i),float(j))-1.5)/size;
   vec3 s=texture2D(src,v+off).rgb;s*=s;
   float hot=max(max(s.r,s.g),s.b);
   c+=s*smoothstep(.115,.64,hot);
  }
  gl_FragColor=vec4(sqrt(c/16.),1.);
 }`})
bloomScene.add(new Mesh(new PlaneGeometry(2,2),glowShader))
const grade=new ShaderMaterial({depthWrite:false,depthTest:false,
 uniforms:{afterDusk:glowNight,diffuseGlow:{value:bloomRT.texture},gentle:{value:1},colorImage:{value:rtMain.texture},zbuffer:{value:rtMain.depthTexture},size:{value:viewSize},zlim:{value:zLimits},scaleP:{value:projScale}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D colorImage;uniform sampler2D zbuffer;uniform sampler2D diffuseGlow;uniform float afterDusk,gentle;
 uniform vec2 size,zlim,scaleP;varying vec2 v;
 vec3 halation(float r,float lod){
  vec2 s=vec2(1./size.x,1./size.y)*r;
  vec3 g=texture2D(diffuseGlow,v,lod).rgb*.25;
  g+=.1875*texture2D(diffuseGlow,v+s,lod).rgb;
  g+=.1875*texture2D(diffuseGlow,v-s,lod).rgb;
  g+=.1875*texture2D(diffuseGlow,v+vec2(s.x,-s.y),lod).rgb;
  g+=.1875*texture2D(diffuseGlow,v+vec2(-s.x,s.y),lod).rgb;
  return g*g;
 }
 vec3 coord3(vec2 u){
  float z=texture2D(zbuffer,u).x;
  float dz=zlim.x/(1.-z*(1.-zlim.x/zlim.y));
  return vec3((u*2.-1.)*scaleP*dz,-dz);
 }
 void main(){
  vec3 c=texture2D(colorImage,v).rgb;
  if(afterDusk>.5)c*=c;
  vec3 p=coord3(v);vec3 nn=normalize(cross(dFdx(p),dFdy(p)));
  if(p.z> -166.&&dot(nn,nn)>.92){
   float ds=-p.z;
   float range=clamp(.65+.024*ds,.75,3.8);
   float reach=clamp(range*size.y/(-2.*p.z*scaleP.y),2.,67.);
   float sg=fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))*.773;
   vec2 step0=vec2(cos(sg),sin(sg));float occ=0.;
   for(int j=0;j<13;j++){
    step0=mat2(-.73737,.67549,-.67549,-.73737)*step0;
    float t=(float(j)+.8)/13.;
    vec2 dif=floor(step0*(1.17+reach*t*t)+.5)/size;
    vec3 dp=coord3(v+dif)-p;
    float dd=length(dp)+.0001;
    float hemi=max(0.,dot(dp,nn)/dd-.089-.0025/dd);
    occ+=hemi*(1.-smoothstep(.1*range,range,dd));
   }
   c*=1.-min(.59,occ*.174)*(1.-smoothstep(108.,215.,ds));
  }
  vec2 r=v-.5;
  c*=1.02-.20*dot(r,r);
  c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.035);
  if(gentle>.5&&afterDusk>.5){
   vec3 g=halation(2.4,.74)*.345+halation(7.,2.08)*.589+halation(18.,3.36)*.865;
   c+=g;
   float luminance=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(luminance),c,.957);
   c=1.074*c/(1.+.158*c);
   c*=vec3(1.,.992,1.)*(1.-.117*dot(r,r));
  }
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <encodings_fragment>
  if(gentle>.5&&afterDusk>.5)gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.0042;
 }`})
postScene.add(new Mesh(new PlaneGeometry(2,2),grade))
let frameStats=[0,0,0],postEnabled=performanceMode>0&&renderer.capabilities.isWebGL2
function display(cabin){
 const hasAO=postEnabled&&cam.position.y<470
 if(hasAO){
  renderer.getDrawingBufferSize(viewSize)
  if(rtMain.width!==viewSize.x||rtMain.height!==viewSize.y)rtMain.setSize(viewSize.x,viewSize.y)
  projScale.set(1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5]);zLimits.set(cam.near,cam.far)
  renderer.setRenderTarget(rtMain)
 }
 packedNight.value=night&&hasAO?1:0
 if(night&&!hasAO)town.fog.color.convertLinearToSRGB()
 renderer.render(cabin||(mode==='laguna'?laguna.scene():town),cam)
 frameStats=[renderer.info.render.triangles,renderer.info.render.calls,renderer.info.render.frame]
 if(hasAO){
  grade.uniforms.gentle.value=gentle?1:0
  if(gentle&&night){
   const w=Math.ceil(viewSize.x/4),h=Math.ceil(viewSize.y/4)
   if(bloomRT.width!==w||bloomRT.height!==h)bloomRT.setSize(w,h)
   renderer.setRenderTarget(bloomRT);renderer.render(bloomScene,postCam)
  }
  renderer.setRenderTarget(null);renderer.render(postScene,postCam)
 }
}

const lastPos=V(0,0,0),lastAxis=V(0,0,0);let lastMood=null;
function draw(){
 ripple.uniforms.kOn.value=krak.on?krak.selected+1:0
 if(belowDeck()){need=false;return}
 cam.far=14200

 market.update(cam.position,detailed,dsOn,evening,mode)
 banka.update(dsOn&&detailed)
 updateAction()
 nightTime.value=slowMotion?0:clock.value
 sway(nightTime.value);walkers(nightTime.value);littleLights(nightTime.value)
 const view=cam.getWorldDirection(V(0,0,0)),height=cam.position.y
 cam.fov=krak.on?krak.fov:inspected?inspected.fov:mode==='laguna'?66:mode==='walk'?61:riding?60:50;cam.near=krak.on?.043:height>750?4:height>110?1.4:height>26?.36:.105;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 town.fog.density=night?(rainy?.0039:.00174)/(1.+Math.max(0,height-42)/188):(evening?.00054:.000455)*Math.max(.297,1-height/2480)
 if(dsOn&&height<-.01&&dsIn(cam.position.x,cam.position.z))town.fog.density=mode==='apart'?.042:.052
 ripple.uniforms.mist.value=town.fog.density
 ripple.uniforms.farFog.value.copy(town.fog.color)
 shadow()
 packedNight.value=night?1:0
 if(reflect&&water&&height>=0&&!(mode==='walk' && Math.hypot(cam.position.x-851.2,cam.position.z+107.2)<32)&&mode!=='cellar'&&mode!=='lower'&&(!lastRef||lastRef<0||performance.now()-lastRef>(performanceMode===0?680:mode==='walk'?250:krak.on?160:52)||cam.position.distanceTo(lastPos)>(performanceMode===0?12:6)||lastAxis.dot(view)<(performanceMode===0?.954:.985)||lastMood!==period)){
  lastAxis.copy(view);lastPos.copy(cam.position);lastMood=period;lastRef=performance.now()
  const pt=cam.position.clone().addScaledVector(view,110)
  reflectCam.position.copy(cam.position);reflectCam.position.y=-cam.position.y;pt.y=-pt.y
  reflectCam.aspect=cam.aspect;reflectCam.near=cam.near;reflectCam.fov=cam.fov;reflectCam.updateProjectionMatrix()
  reflectCam.lookAt(pt);reflectCam.updateMatrixWorld()
  refMat.multiplyMatrices(reflectCam.projectionMatrix,reflectCam.matrixWorldInverse)
  water.visible=false;rainCurtain.visible=false;sky.position.copy(reflectCam.position);cull(reflectCam,true)
  const shad=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(targetR);renderer.render(town,reflectCam);renderer.setRenderTarget(null)
  renderer.shadowMap.needsUpdate=shad;water.visible=true;reflect=false
 }
 weather();sky.position.copy(cam.position);cull(cam,false);display();need=false
}

// Podklady se vytvářejí přímo z modelu. Okno má jedno rozhodnutí pro celou tabulku
// skla, nezávislé na kameře. Ulice se osvětluje podle poloh hořících oken a lamp.

let period=2,night=true
const slowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
const sources={windows:[0,0,0,0,0,0],active:[0,0,0,0,0,0],lamps:0,signs:0,peopleDay:0,peopleNight:0,lights:0}
const inside=(x,y,p)=>{
 let hit=false
 for(let j=0,k=p.length-1;j<p.length;k=j++){
  const [a,b]=p[j],[u,v]=p[k]
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)hit=!hit
 }
 return hit
}
const footprint=D.isles.map(([n,d,p,voids])=>{
 const xx=p.map(q=>q[0]),yy=p.map(q=>q[1])
 return {d,n,p,voids,l:Math.min(...xx),r:Math.max(...xx),b:Math.min(...yy),t:Math.max(...yy)}
})
function inArc(x,z){
 for(const path of D.seaArc)for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dy=v-b
  const k=Math.max(0,Math.min(1,((x-a)*dx-(z+b)*dy)/(dx*dx+dy*dy)))
  if((x-a-k*dx)**2+(z+b+k*dy)**2<18*18)return true
 }
 return false
}
function quarter(x,z){
 const y=-z
 if(z>328&&x<477&&x>-554)return 3
 for(const f of footprint)if(x>=f.l&&x<=f.r&&y<=f.t&&y>=f.b&&inside(x,y,f.p)&&!f.voids.some(h=>inside(x,y,h))){
  if(f.d===1&&inArc(x,z))return 4
  if(f.n==='Ogród'&&x<84)return 5
  return f.d
 }
 return inArc(x,z)?4:1
}
// Hodnoty 0 Staré, 1 Ostrovní, 2 Nové, 3 plošiny, 4 Mořský oblouk, 5 západ Ogródu.
const nxLight=640,nzLight=448,cellLight=3,rankLight=4
let priorities=new Float32Array(nxLight*nzLight*rankLight)
const lightTexels=new Float32Array(priorities.length*4)
const glowMap=new DataTexture(lightTexels,nxLight*2,nzLight*2,RGBAFormat,FloatType)
glowMap.minFilter=glowMap.magFilter=NearestFilter;glowMap.generateMipmaps=false
// Nejprve spočítat osvětlení roku 848. Ze severní čtvrti se ukládají jen změněné buňky.
const oldDots=[],northDots=[],northPools=[],lightSlots=new Set(),oldLight=[],northLight=[]
let fromNorth=false,addingNorth=false
function pool(x,y,z,color,watts){
 if(fromNorth){northPools.push([x,y,z,color,watts]);return}
 if(y>11.8||y<0)return
 sources.lights++
 const cx=x/cellLight+nxLight/2-.5,cz=z/cellLight+nzLight/2-.5,r=watts>.45?5:3
 for(let j=Math.max(0,Math.ceil(cz-r));j<=Math.min(nzLight-1,cz+r);j++)
 for(let i=Math.max(0,Math.ceil(cx-r));i<=Math.min(nxLight-1,cx+r);i++){
  const ds=((i-cx)**2+(j-cz)**2)*9
  if(ds>r*r*9)continue
  const w=watts/(2+ds+(y-4.1)**2)
  const base=(j*nxLight+i)*rankLight
  let k=base
  for(let a=1;a<rankLight;a++)if(priorities[base+a]<priorities[k])k=base+a
  if(w<=priorities[k])continue
  priorities[k]=w
  const m=4*(i*2+(k%2)+(j*2+Math.floor((k-base)/2))*nxLight*2)
  if(addingNorth&&!lightSlots.has(m)){
   lightSlots.add(m);oldLight.push(lightTexels[m],lightTexels[m+1],lightTexels[m+2],lightTexels[m+3])
  }
  lightTexels[m]=x;lightTexels[m+1]=y;lightTexels[m+2]=z;lightTexels[m+3]=color+watts
 }
}
function glassPieces(geo,group){
 const p=geo.attributes.position,c=geo.attributes.pigment,idx=geo.index.array,colors=c.array
 const ids=new Map(),parts=[],adj=new Map()
 const tag=i=>colors[i*4+3]
 for(let i=0;i<c.count;i++){
  const k=tag(i)
  if(k===12&&colors[i*4+1]<61||k===18||k===17||k===21)adj.set(i,i)
 }
 if(!adj.size){
  geo.setAttribute('pane',new InstancedBufferAttribute(new Float32Array([0,0,0,0]),4,false,200000));return parts
 }
 function root(a){while(adj.get(a)!==a)a=adj.get(a);return a}
 for(let i=0;i<idx.length;i+=3){
  const u=idx[i]
  if(!adj.has(u))continue
  for(let j=i+1;j<=i+2;j++)if(tag(u)===tag(idx[j])&&adj.has(idx[j]))adj.set(root(idx[j]),root(u))
 }
 for(const i of adj.keys()){
  const a=root(i)
  if(!ids.has(a))ids.set(a,[])
  ids.get(a).push(i)
 }
 const pane=new Uint8Array(c.count*4)
 for(const ar of ids.values()){
  let x=1e7,y=1e7,z=1e7,X=-1e7,Y=-1e7,Z=-1e7
  for(let i of ar){
   x=Math.min(x,p.getX(i));X=Math.max(X,p.getX(i))
   y=Math.min(y,p.getY(i));Y=Math.max(Y,p.getY(i))
   z=Math.min(z,p.getZ(i));Z=Math.max(Z,p.getZ(i))
  }
  const k=tag(ar[0]),a=(X+x)*.5,b=(Y+y)*.5,h=(Z+z)*.5
  let seed=(Math.round(a*.78)*43+Math.round(b*.409)*17+Math.round(h*.78)*59+100400)%251
  if(k===17&&group.startsWith('Zářící'))seed=[1,2,3][+group.slice(-1)]
  else if(k===17)seed=0
  for(const i of ar){
   pane[4*i]=Math.round(255*(X-x>Z-z?(p.getX(i)-x)/(X-x||1):(p.getZ(i)-z)/(Z-z||1)))
   pane[4*i+1]=Math.round(255*(p.getY(i)-y)/(Y-y||1))
   pane[4*i+2]=seed;pane[4*i+3]=k
  }
  if(k!==18||Y-y>.62)parts.push([a,b,h,k,seed])
 }
 geo.setAttribute('pane',new BufferAttribute(pane,4,false))
 return parts
}
const lampAnchors=[],boatMotions=[],kiosk=[],dots=[],torchColor=[],lanterns=[]
function dotLight(x,y,z,c,strength){
 const ids=fromNorth?northDots:oldDots
 ids.push(dots.length/3)
 dots.push(x,y,z)
 const hue=[[1,.44,.112],[.12,.744,1],[1,.116,.048],[1,.61,.173],[1,1,.98],[1,.51,.099]][c]
 torchColor.push(...hue.map(q=>q*strength),strength)
}
function floatLamp(x,y,z,ob,watt,c=0){
  lanterns.push([x,y,z,ob,c])
  dotLight(x,y,z,c,.7)
  pool(x,y,z,c,watt)
}
for(const s of batches){
 fromNorth=s.name.startsWith('DS · ')
 let lamps=[]
 for(const m of new Set([s.a,s.b,s.c])){
  if(!m||m.geometry.getAttribute('pane'))continue
  m.groupName=s.name
  const bits=glassPieces(m.geometry,s.name);if(m===s.a)lamps=bits
  m.tint=new InstancedBufferAttribute(new Uint8Array(m.instanceMatrix.count*4),4,false)
  m.tint.setUsage(DynamicDrawUsage);m.geometry.setAttribute('quarterSeed',m.tint)
 }
 const lantern=s.name.startsWith('Ulice • lampa'),actor=/^Obyvatel/.test(s.name)
 const sign=s.name.startsWith('Zářící'),boat=/^(Člun |Obchodní loď |Den na vodě • |Večer na vodě • )/.test(s.name)
 for(const ob of s.objs){
  const matrix=ob.open.elements,x=matrix[12],y=matrix[13],z=matrix[14]
  const u=quarter(x,z),old=u===0
  const seed=Math.abs(Math.floor(x*137.1+z*13.9))%251
  ob.seed=[u,seed,sign?1:0,actor?1:0]
  ob.night=old&&(actor&&y>2&&seed%13!==0||sign||s.name.startsWith('Ulice • znak'))
  if(actor&&y>2&&u===3&&seed%4!==0)ob.night=true
  if(actor){sources.peopleDay++;if(!ob.night)sources.peopleNight++}
  ob.out=lantern&&old&&seed%7!==0
  if(lantern&&ob.out)ob.seed[2]=2
  ob.packed=old&&s.name.startsWith('Ulice • stan ')
  if(ob.packed&&!ob.folded)ob.folded=ob.open.clone().scale(V(1,.21,1))
  if(boat||actor&&y<1.6){
    ob.floating=ob.open.clone()
    // Dlouhá vlna se přenese na trup i na převozníka v jeho blízkosti.
    ob.wave=x*.043+z*.037;ob.swell=boat&&s.name.startsWith('Obchodní')?.037:.067
    boatMotions.push(ob)
  }
  if(ob.night||ob.out)continue
  if(sign)sources.signs++
  if(boat&&s.name.startsWith('Člun')){
    const market=s.name.startsWith('Člun 1.')||x>-739&&x<-638&&z>-8&&z<126
    if(market?(s.name.startsWith('Člun 1.')||seed%5!==0):seed%4===0||Math.abs(x+13.31)<.12&&Math.abs(z-296.82)<.15){
     const type=+s.name.slice(5,6),axis=type===1?1.72:2.81
     floatLamp(x+axis*matrix[0],type===1?1.348:type===0?1.35:1.75,z+axis*matrix[2],ob,market?.304:.219,market&&seed%9===1?1:market&&seed%8===1?2:0)
    }
  }
  if(s.name.startsWith('Ulice • stan ')&&!old)kiosk.push([x,y,z,seed])
  let posted=false
  for(const [a,b,c,k,part] of lamps){
   const X=x+matrix[0]*a+matrix[8]*c,Y=y+matrix[5]*b,Z=z+matrix[2]*a+matrix[10]*c
   if(k===17&&s.name==='Zlaté kapradí')continue // jedna záře na lucernu, ne na každou plošku skla
   if(k===17||k===21){
    if(sign&&posted)continue
    posted=true
    const hue=k===21?4:sign?part:0
    const watt=u===3?.24:k===21?.45:sign?.53:lantern?.85:.34
    if(lantern)sources.lamps++
    pool(X,Y,Z,hue,watt)
    if(Y<16)lampAnchors.push([X,Y,Z,hue,watt])
    dotLight(X,Y,Z,hue,.95)
    continue
   }
   const chance=((seed*47+part*107+39)%251)/251
   let threshold=[.083,.36,.48,.44,.61,.144][u]
   if(k===18)threshold=old?.22:.68
   if(Y<6.88)threshold*=old?.29:u===3?.74:1.28
   sources.windows[u]++
   if(chance>=threshold)continue
   sources.active[u]++
   dotLight(X,Y,Z,u===3?5:0,(u===3?.24:old?.21:.44)*(.71+.29*(part%7)/6))
   if(Y<10.5)pool(X,Y,Z,u===3?5:0,(u===3?.095:.21)*(Y>7?.47:1))
  }
 }
}
fromNorth=false
// Teplý odraz na prkenné podlaze a na omítce za dvojicí luceren.
for(const [x,z,w] of [[-1.04,3.98,.27],[2.42,1.9,.21],[-5.029,-1.34,.16],[-5.029,1.34,.16]]){
 const c=Math.cos(.3157273464),s=Math.sin(.3157273464)
 pool(-4.2457+c*x+s*z,5.67,-287.18176-s*x+c*z,0,w)
}
for(const [x,y,z,seed] of kiosk){
 if(z>328||seed%5===0)continue
 floatLamp(x,y+1.93,z,null,.255,seed%6===4?1:0)
}
addingNorth=true
const beforeNorth=sources.lights
for(const p of northPools)pool(...p)
const afterNorth=sources.lights
northPools.length=0;addingNorth=false
for(const m of lightSlots)northLight.push(lightTexels[m],lightTexels[m+1],lightTexels[m+2],lightTexels[m+3])
priorities=null
glowMap.needsUpdate=true
function sway(t){
 if(slowMotion)return
 for(const o of boatMotions){
  const a=o.wave,b=t*1.22+a
  o.floating.elements[13]=o.open.elements[13]+o.swell*(Math.sin(b)+.26*Math.sin(1.47*b+.1*a))
  o.mat=o.floating
 }
}

// Odhad viditelnosti z chodníku přes pevné objemy neprůchozích řadových domů.
// Do profilu vstupuje jen válec vepsaný do domu. Věž zůstane za okapem vidět.
const columns=[]
for(const s of batches)if(/^Dům [0-9][0-9] • 2/.test(s.name)){
 const h=D.geom[+D.groups.find(a=>a[0]===s.name)[1]][7][1]
 for(const o of s.objs){
  const m=o.open.elements,r=Math.min(5*Math.hypot(m[0],m[2]),6*Math.hypot(m[8],m[10]))-.1
  if(r>1)columns.push([m[12],m[14],r,m[13]+Math.max(3.1,h-6.1)*m[5]])
 }
}
const numDirs=1024,perRad=numDirs/(Math.PI*2),screenD=new Float32Array(numDirs),screenH=new Float32Array(numDirs)
function silhouette(eye){
 screenD.fill(2e5);screenH.fill(0)
 for(const [x,z,r,h] of columns){
  const a=x-eye.x,b=z-eye.z,d2=a*a+b*b
  if(d2>14400||d2<(r+.15)*(r+.15)||h<eye.y+.15)continue
  const d=Math.sqrt(d2),theta=Math.atan2(a,b)*perRad+numDirs,span=perRad*Math.asin(r/d)-.79
  const ratio=(h-eye.y)/d
  for(let i=Math.ceil(theta-span);i<theta+span;i++){
   const k=i&(numDirs-1)
   if(d<screenD[k]){screenD[k]=d;screenH[k]=ratio}
  }
 }
}
function hiddenBehind(eye,sp){
 const a=sp.center.x-eye.x,b=sp.center.z-eye.z,r=sp.radius,d=Math.sqrt(a*a+b*b)
 if(d<r+8||r>125||sp.center.y<-r)return false
 const theta=perRad*Math.atan2(a,b)+numDirs,span=perRad*Math.asin(r/d)+.6
 const depth=d-r-.35,ratio=(sp.center.y+r-eye.y+.35)/depth
 for(let i=Math.floor(theta-span);i<=theta+span;i++){
  const k=i&(numDirs-1)
  if(screenD[k]>depth||screenH[k]<ratio)return false
 }
 return true
}
// Světla jsou připojena k polohám konkrétních oken. Vzdálená zástavba má jen siluety.
const sparks=new BufferGeometry()
sparks.setAttribute('position',new Float32BufferAttribute(dots,3))
sparks.setAttribute('tint',new Float32BufferAttribute(torchColor,4))
sparks.setIndex(oldDots.concat(northDots))
const oldCount=oldDots.length,fullCount=oldCount+northDots.length
oldDots.length=northDots.length=dots.length=torchColor.length=0
function lightsByEra(on){
 const data=on?northLight:oldLight
 let j=0
 for(const m of lightSlots){
  lightTexels[m]=data[j++];lightTexels[m+1]=data[j++];lightTexels[m+2]=data[j++];lightTexels[m+3]=data[j++]
 }
 glowMap.needsUpdate=true
 sources.lights=on?afterNorth:beforeNorth
 sources.visiblePoints=on?fullCount:oldCount
 sparks.setDrawRange(0,sources.visiblePoints)
}
const distantLights=new Points(sparks,new ShaderMaterial({transparent:true,blending:AdditiveBlending,depthWrite:false,
 uniforms:{nearGlow:{value:95},farGlow:{value:480},packNight:packedNight},
 vertexShader:`attribute vec4 tint;varying vec4 col;uniform float nearGlow,farGlow;
 void main(){
  vec3 p=position-cameraPosition;float d=length(p);
  float visible=smoothstep(nearGlow*.62,nearGlow,d)*(1.-smoothstep(.42*farGlow,farGlow,d));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position-.49*p/d,1.);
  gl_PointSize=clamp(470./d+1.,1.62,3.54);
  col=vec4(tint.rgb,visible*.51);
  if(visible<.006)gl_Position=vec4(3.,3.,3.,1.);
 }`,
 fragmentShader:`varying vec4 col;uniform float packNight;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;float f=1.-smoothstep(.05,1.,dot(p,p));
  gl_FragColor=vec4(sqrt(col.rgb),f*col.a);
 }`}))
distantLights.frustumCulled=false;distantLights.renderOrder=3;town.add(distantLights)
// Drobné olejové lucerny trhovců. Při plavbě se zdvihají spolu s lodním trupem.
const candles=new Group(),amberBody=new CylinderGeometry(.112,.127,.281,8),hood=new CylinderGeometry(.05,.155,.14,8)
const candleMetal=new MeshLambertMaterial({color:0x492609})
const nightGlass=new ShaderMaterial({uniforms:{packNight:packedNight,t:nightTime},
 vertexShader:`varying vec3 tint;varying vec3 uvw; void main(){
  vec4 w=instanceMatrix*vec4(position,1.);uvw=vec3(position.y,w.x,w.z);tint=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*w;
 }`,fragmentShader:`varying vec3 tint;varying vec3 uvw;uniform float packNight,t;
 void main(){vec3 c=tint*(1.3-abs(uvw.x)*3.2)*(.99+.07*sin(8.7*t+uvw.y)*cos(3.*t+uvw.z));
 gl_FragColor=vec4(packNight>.5?sqrt(c):c,1.);
 #include <encodings_fragment>
 }`})
const lanternParts=[new InstancedMesh(amberBody,nightGlass,lanterns.length),
 new InstancedMesh(hood,candleMetal,lanterns.length),new InstancedMesh(new CylinderGeometry(.125,.098,.067,8),candleMetal,lanterns.length),
 new InstancedMesh(new CylinderGeometry(.021,.027,1.01,6),candleMetal,lanterns.length)]
// Z velké výšky nemusí být v první noční scéně žádná lucerna nablízku.
// Barvy musí být k dispozici už při kompilaci materiálu skla.
lanternParts[0].instanceColor=new InstancedBufferAttribute(new Float32Array(lanterns.length*3),3).setUsage(DynamicDrawUsage)
const matLamp=new Matrix4()
for(const m of lanternParts){candles.add(m);m.frustumCulled=false;m.instanceMatrix.setUsage(DynamicDrawUsage)}
town.add(candles)
function littleLights(t){
 candles.visible=distantLights.visible=night
 if(!night)return
 const altitude=cam.position.y
 distantLights.material.uniforms.nearGlow.value=[127,194,305][performanceMode]
 distantLights.material.uniforms.farGlow.value=Math.min(5200,486+Math.max(0,altitude-45)*2.65)
 let count=0
 for(const [x,y,z,ob,c] of lanterns){
  if((x-cam.position.x)**2+(z-cam.position.z)**2>42000||altitude>200)continue
  const h=y+(ob?ob.mat.elements[13]-ob.open.elements[13]:0)
  const rgb=[[1,.479,.106],[.149,.912,1],[1,.153,.042]][c]
  lanternParts[0].setColorAt(count,new Color(...rgb))
  const levels=[h,h+.207,h-.18,ob?h-.663:h+.61]
  for(let j=0;j<4;j++)lanternParts[j].setMatrixAt(count,matLamp.makeTranslation(x,levels[j],z))
  count++
 }
 candles.visible=count>0
 for(const m of lanternParts){m.count=count;m.instanceMatrix.needsUpdate=true}
 if(lanternParts[0].instanceColor)lanternParts[0].instanceColor.needsUpdate=true
}

let route=null,walking=false,elapsed=0,trailFrozen=false,along=0
for(const [n,ids,length] of D.routes){
 const option=document.createElement('option');option.value=$('route').options.length;option.textContent=n+' · '+Math.round(length)+' m';$('route').appendChild(option)
}
function endTour(){
 if(!route&&$('trip').hidden)return
 walking=false;route=null;$('trip').hidden=true;$('trails').classList.remove('on');$('drive').textContent='Vyjít';$('progress').style.width='0';base();inset()
}
function routePanel(){
 if(route?.[4])endTour()
 if(!$('trip').hidden){endTour();return}
 $('trip').hidden=false;$('trails').classList.add('on');$('hint').hidden=true;base();inset()
}
function sampleTrail(rt,s){
 const pts=rt[3]
 let len=0
 for(let j=1;j<pts.length;j++){
  const [x,y]=pts[j-1],[u,v]=pts[j],h=Math.hypot(u-x,v-y)
  if(s<=len+h){const r=Math.max(0,(s-len)/h);return [x+r*(u-x),-y-r*(v-y)]}
  len+=h
 }
 return [pts.at(-1)[0],-pts.at(-1)[1]]
}
const passage=D.ferry
function ferry(){
 if(route?.[4]){pauseTour();return}
 const south=cam.position.z>396&&mode!=='orbit'
 const pts=south?[...passage].reverse():passage
 const ids=south?[99,98]:[98,99]
 const length=pts.slice(1).reduce((s,[x,y],j)=>s+Math.hypot(x-pts[j][0],y-pts[j][1]),0)
 place(ids[0]-1);activate('boat')
 route=['Přívoz přes jižní kanál',ids,length,pts,true];along=0;elapsed=0
 const [x,z]=sampleTrail(route,0),[u,v]=sampleTrail(route,5)
 cam.position.set(x,1.48,z);yaw=Math.atan2(x-u,z-v);tilt=.095;look()
 name(stops[ids[0]-1][0]+' → '+stops[ids[1]-1][0],'Mezerník nebo L zastaví převoz. Shift zrychlí jízdu. Vlastní pohyb převezme řízení.','Přívoz · '+Math.round(length)+' m')
 walking=true
}
function pauseTour(){
 if(!route)return
 walking=!walking;$('drive').textContent=walking?'Zastavit':'Pokračovat'
}
function drive(){
 if(!route){
  const which=+$('route').value,rt=D.routes[which]
  place(rt[1][0]-1);routePanel()
  route=rt;along=0;elapsed=0;trailFrozen=false
  name(rt[0],rt[1].map(i=>stops[i-1][0]).join('   ›   '),'Pěší trasa · '+Math.round(rt[2])+' m')
  tilt=.046;const [x,z]=sampleTrail(rt,4);yaw=Math.atan2(cam.position.x-x,cam.position.z-z);look()
 }
 pauseTour()
}
function takeStep(dt){
 if(!route||!walking)return
 if(turnX||turnY||['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown'].some(a=>keys.has(a))){endTour();describe();return}
 const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?route[4]?14:9.8:route[4]?4.67:night?1.69:2.33
 along+=speed*dt;elapsed+=dt
 const [x,z]=sampleTrail(route,along),[u,v]=sampleTrail(route,along+Math.min(5,speed*1.35))
 if(!valid(x,z,route[4]?'boat':'walk')){pauseTour();toast('Průchod se zúžil. Pokračujte ručně.');return}
 if(!drag&&!document.pointerLockElement){
  const a=Math.atan2(x-u,z-v)-yaw
  yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*4.85);look()
 }
 cam.position.set(x,(route[4]?1.48:highEye('walk',z,x))+.013*Math.sin(10.47*elapsed),z)
 $('progress').style.width=(100*along/route[2])+'%';touch()
 if(along>=route[2]-.06){
  const n=route[1].at(-1);place(n-1);toast('Cíl trasy · '+stops[n-1][0])
 }
}
function checkTrails(){
 return D.routes.map(rt=>{let count=0,bad=0;for(let s=0;s<rt[2];s+=.071){count++;if(!valid(...sampleTrail(rt,s),'walk'))bad++}return [rt[0],count,bad]})
}
$('route').onchange=()=>{endTour();routePanel()}
$('trails').onclick=routePanel;$('drive').onclick=drive;$('end').onclick=()=>{endTour();describe()}
// Několik původních modelů racků. Let v širokých kruzích nad kotvišti.
const gulls=[],wingMaterial=new MeshLambertMaterial({color:0xe9e5d7,side:DoubleSide})
function wing(side){
 const geometry=new BufferGeometry(),v=[0,0,-.18,.43,.13,-.084,.46,.115,.14,0,-.014,.1,.79,.011,.28]
 for(let j=0;j<v.length;j+=3)v[j]*=side
 geometry.setAttribute('position',new Float32BufferAttribute(v,3));geometry.setIndex([0,1,2,0,2,3,1,4,2]);geometry.computeVertexNormals()
 return new Mesh(geometry,wingMaterial)
}
for(const [x,z] of [[852,428],[831,282],[179,447],[622,596],[210,88]]){
 for(let j=0;j<7;j++){
  const q=new Group(),a=wing(1),b=wing(-1)
  q.add(a,b);town.add(q);gulls.push([q,a,b,W(x,z,0),j])
 }
}
function wind(t){
 for(const [q,a,b,p,j] of gulls){
  const ang=.128*t+j*4.18,l=29+7*j
  q.position.set(p.x+l*Math.cos(ang),17+3.46*j+2.32*Math.sin(ang*3.1),p.z+l*Math.sin(ang))
  q.visible=!night&&q.position.distanceTo(cam.position)<370
  if(!q.visible)continue
  q.rotation.y=Math.PI-ang;q.rotation.z=-.194
  a.rotation.z=.38*Math.cos(8*t+j)*Math.max(0,Math.sin(.825*t+j));b.rotation.z=-a.rotation.z
 }
}


// Drobný déšť ve světlech. Každá kapka má výšku ve světě, hloubku a společný vítr.
// Déšť je nabízená nálada, nikoli zpráva o počasí v konkrétní den roku 848.
let rainy=false
function underCover(x,z){
 if(shopAt()?.t>.21)return true
 if(['laguna','lower','cellar','attic','study','top','council'].includes(mode))return true
 if(mode==='boat')return D.bridges.some(([a,b,w,h,r])=>inBox(x,z,a,b,w,h,r))
 if(Math.abs(x-491.2)<13.7&&Math.abs(z-264)<7.8&&mode!=='roofs')return true
 if(Math.abs(x-651.2)<15.8&&Math.abs(z-174.4)<11.4)return true
 if(cam.position.y<20&&D.S.some(([,a,b,w,h,r])=>inBox(x,z,a,b,w-.5,h-.5,r)))return true
 return false
}
function inBox(x,z,a,b,w,h,r){
 const dx=x-a,dz=z+b
 if(Math.abs(dx)+Math.abs(dz)>w+h)return false
 return Math.abs(Math.cos(r)*dx-Math.sin(r)*dz)<w*.5&&Math.abs(Math.sin(r)*dx+Math.cos(r)*dz)<h*.5
}
function drizzle(force){
 rainy=typeof force==='boolean'?force:!rainy
 if(rainy&&!night)mood(2)
 rainValue.value=rainy?1:0
 $('rain').setAttribute('aria-pressed',String(rainy));$('rain').classList.toggle('on',rainy)
 $('rain').innerHTML=(rainy?'Déšť ✓':'Déšť')+' <kbd>C</kbd>'
 jump()
}
const falling=new BufferGeometry(),dropSeeds=[]
for(let j=0;j<3100;j++){
 const x=Math.random(),y=Math.random(),z=Math.random()
 dropSeeds.push(x,y,z,0,x,y,z,1)
}
falling.setAttribute('drop',new Float32BufferAttribute(dropSeeds,4))
falling.setAttribute('position',new Float32BufferAttribute(new Float32Array(dropSeeds.length/4*3),3))
const rainCurtain=new LineSegments(falling,new ShaderMaterial({depthWrite:false,transparent:true,blending:AdditiveBlending,uniforms:{t:nightTime,packNight:packedNight},
 vertexShader:`attribute vec4 drop;varying float strength;uniform float t;
 void main(){
  vec3 size=vec3(22.,10.,22.);
  vec3 p=drop.xyz*size+vec3(.69,-8.7-drop.x*3.,.47)*t;
  p=mod(p-cameraPosition,size)-.5*size;
  p+=vec3(.005,-.089,.004)*drop.w*(.68+drop.y);
  strength=(.013+.033*drop.z)*(1.-smoothstep(6.,11.,length(p)))*smoothstep(.72,2.,length(p))*(.62+.38*drop.w);
  if(p.y+cameraPosition.y<.03)strength=0.;
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
 }`,
 fragmentShader:`varying float strength;void main(){gl_FragColor=vec4(.62,.86,1.,strength);}`}))
rainCurtain.frustumCulled=false;rainCurtain.renderOrder=5;town.add(rainCurtain)
function weather(){
 rainCurtain.visible=rainy&&!slowMotion&&cam.position.y<107&&!underCover(cam.position.x,cam.position.z)
 rainCurtain.geometry.setDrawRange(0,[2860,4700,6200][performanceMode])
}

// Krátké pěší úseky po skutečné navigační masce. Na konci se člověk zastaví a otočí.
const passers=[]
function prepareWalkers(){
 if(slowMotion)return
 const test=(x,z)=>valid(x,z,'walk')&&valid(x-.25,z,'walk')&&valid(x+.25,z,'walk')&&valid(x,z-.25,'walk')&&valid(x,z+.25,'walk')
 for(const s of batches){
  if(!s.name.startsWith('Obyvatel'))continue
  const type=+s.name.slice(-2)
  for(const ob of s.objs){
   const [u,seed]=ob.seed
   if(ob.night||u===0||u===3||seed%(u===4?3:6)!==0)continue
   const m=ob.open.elements,x=m[12],z=m[14],y=m[13]
   if(y<3.19||y>3.32||!test(x,z))continue
   let dx=0,dz=0,l=5
   for(let j=0;j<12;j++){
    const ang=j*Math.PI/6+seed*.018
    const a=Math.sin(ang),b=Math.cos(ang)
    let r=0
    while(r<14+seed%9&&test(x+a*r,z+b*r))r+=.19
    if(r-.47>l){l=r-.47;dx=a;dz=b}
   }
   if(l<6)continue
   const m0=ob.open.clone(),scale=new Vector3()
   m0.decompose(new Vector3(),new Quaternion(),scale)
   ob.mat=m0
   passers.push({o:ob,x,z,y,dx,dz,l,a:Math.atan2(dx,dz),v:1.04+seed%17*.017,t:seed*.783,scale,type})
  }
 }
 sources.pesi=passers.length
}
const posWalker=new Vector3(),dirWalker=new Quaternion()
function walkers(now){
 if(!passers.length)return
 for(const {o,x,z,y,dx,dz,l,a,v,t,scale,type} of passers){
  const half=l/v+1.79,local=(now+t)%(2*half),back=local>=half,f=local%half
  const dist=Math.min(l,f*v),d=back?l-dist:dist
  const turn=Math.min(1,Math.max(0,(f-l/v-.43)*1.12))
  const angle=a+Math.PI*((back?1:0)+turn*turn*(3-2*turn))
  const walking=(dist<l-.04)
  o.sphere.center.x=x+dx*d;o.sphere.center.z=z+dz*d
  if(o.sphere.center.distanceToSquared(cam.position)>14400)continue
  const step=Math.PI*dist/.683
  const lean=walking?.019*(1-Math.cos(2*step)):0
  posWalker.set(x+dx*d,y+lean,z+dz*d)
  o.mat.compose(posWalker,dirWalker.setFromAxisAngle(hull,angle),scale)
  // 128 vzorků fáze kroku, oděv i číslo postavy jsou vlastnosti instance.
  o.seed[3]=walking?8+Math.floor((step/(2*Math.PI)%1)*128):1
  o.seed[2]=type
 }
}

// Všechny vrstvy se počítají místně. Bez vzorků z cizích nahrávek.
// Samostatné časy obálek brání tomu, aby šum tržiště umlkl uprostřed kroku.
let score=null,soundOn=false
function prepareSound(){
 const ac=new window.AudioContext(),output=ac.createGain(),guard=ac.createDynamicsCompressor()
 const master=ac.createGain(),ear=ac.createAnalyser()
 ear.fftSize=2048
 output.connect(guard);guard.threshold.value=-16;guard.ratio.value=5;guard.attack.value=.007;guard.release.value=.24
 guard.connect(master);master.gain.value=0;master.connect(ear);ear.connect(ac.destination)
 const echo=ac.createConvolver(),tail=ac.createGain()
 tail.gain.value=.18;echo.connect(tail);tail.connect(output)
 const impulse=ac.createBuffer(2,Math.floor(ac.sampleRate*1.6),ac.sampleRate)
 for(let channel=0;channel<2;channel++){
  const a=impulse.getChannelData(channel)
  let low=0
  for(let i=0;i<a.length;i++){
   low=.48*low+.52*(Math.random()*2-1)
   if(i>ac.sampleRate*.027)a[i]=low*Math.exp(-6.3*i/a.length)
  }
 }
 echo.buffer=impulse
 const noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),n=noise.getChannelData(0)
 for(let j=0;j<n.length;j++)n[j]=Math.random()*2-1
 const filter=(type,hz,q=.64)=>{
  const b=ac.createBiquadFilter();b.type=type;b.frequency.value=hz;b.Q.value=q;return b
 }
 function bus(pan=0){
  const level=ac.createGain(),panner=ac.createStereoPanner()
  level.gain.value=0;panner.pan.value=pan;level.connect(panner);panner.connect(output);panner.connect(echo)
  return [level,panner]
 }
 const breeze=bus(-.21),shore=bus(.12),crowd=bus(-.3),rainfall=bus(.1)
 function floor(b,f,hz,vol,speed=1,q=.65){
  const layer=ac.createBufferSource(),g=ac.createGain(),cut=filter('highpass',f)
  layer.buffer=noise;layer.loop=true;layer.playbackRate.value=speed;g.gain.value=vol
  layer.connect(cut);cut.connect(filter('lowpass',hz,q)).connect(g);g.connect(b[0]);layer.start(0,Math.random()*2)
 }
 floor(breeze,83,390,.54,1.08);floor(breeze,190,1260,.094,.92)
 floor(shore,315,1730,.15,.86);floor(shore,687,4100,.051,.77)
 floor(crowd,173,424,.252,.78,.86);floor(crowd,290,917,.132,.61);floor(crowd,780,2100,.027,.85)
 floor(rainfall,110,530,.41,.83);floor(rainfall,530,4100,.128,.81);floor(rainfall,2500,7900,.046,.64)
 const rnd=(a,b)=>a+(b-a)*Math.random()
 function hit(f,hz,q,t,len,ampl,pan,atk=.006){
  if(ampl<.00015)return
  const loop=ac.createBufferSource(),amp=ac.createGain(),band=filter('bandpass',f,q),lr=ac.createStereoPanner()
  loop.buffer=noise;lr.pan.value=pan
  band.frequency.setValueAtTime(f,t);band.frequency.exponentialRampToValueAtTime(hz,t+len)
  loop.connect(band);band.connect(amp);amp.connect(lr);lr.connect(output);lr.connect(echo)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(ampl,t+atk);amp.gain.exponentialRampToValueAtTime(.00001,t+len)
  loop.start(t,Math.random());loop.stop(t+len+.01)
 }
 function note(b,hz,t,len,amp,pan,to=hz,attack=.005){
  const wave=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner()
  p.pan.value=pan;wave.type='sine';wave.frequency.setValueAtTime(hz,t);wave.frequency.exponentialRampToValueAtTime(to,t+len)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+len)
  wave.connect(g);g.connect(p);p.connect(b);if(b===output)p.connect(echo)
  wave.start(t);wave.stop(t+len+.03)
 }
 const steps=[0,7,10,14,15,12,7,3,5,12,7,10,5,3,2,-5]
 let drumAt=0,bar=0,larkAt=0,workAt=0,last=0,stride=0,leg=0,waterAt=0,storyAt=0,chimeAt=0,stringsAt=0,creakAt=0,wetAt=0,motif=0
 const prev=V(0,0,0)
 let env={}
 function field(){
  if(!soundOn)return
  const t=ac.currentTime,pt=cam.position,x=pt.x,z=pt.z
  const ds=prev.distanceTo(pt);prev.copy(pt)
  const day=period===0
  if(ds<2.1&&!modal()&&['walk','study','top','ambit','winds','council','roofs','attic','cellar','caj','stran','rod1','rod2','sil1','sil2','sil3','sil4','predsin'].includes(mode))stride+=ds
  if(t-last<.068)return
  last=t
  const close=(a,b,r)=>{const d=Math.hypot(x-a,z-b)/r;return Math.max(0,1-d*d)**2}
  const area=quarter(x,z),platform=area===3,old=area===0
  const market=close(-682,68,116),hall=close(-766.4,70.4,31),bells=close(851,-108,113)
  const insideRoom=shopAt()?.t>.21||['cellar','lower','attic','study','top','council','caj'].includes(mode)||(skUv(x,z)&&pt.y<12.5&&!(mode==='stran'&&z>484.4))||D.S.some(([,a,b,w,h,r])=>{
   const dx=x-a,dz=z+b
   return pt.y<20&&Math.abs(Math.cos(r)*dx-Math.sin(r)*dz)<w*.5-.38&&Math.abs(Math.sin(r)*dx+Math.cos(r)*dz)<h*.5-.8
  })
  let canal=(mode==='boat'||mode==='lower'||mode==='laguna')?1:0,pan=0
  if(!canal)for(let radius of [5,13,22])for(let i=0;i<10;i++){
    const a=i*.628319,dx=Math.sin(a),dz=Math.cos(a)
    if(valid(x+dx*radius,z+dz*radius,'boat')){
     const gain=1-radius/29
     if(gain>canal){canal=gain;pan=(Math.cos(yaw)*dx-Math.sin(yaw)*dz)*.65}
    }
  }
  const altitude=1/(1+Math.max(0,pt.y-7)*.036)
  const ext=(insideRoom?.17:1)*altitude
  const boat=mode==='boat'
  const alley=close(530,264,11)
  const alive=(old&&!day?.017:platform?.08:area===4?1:area===2?.62:area===5?.11:.32)
  const party=Math.max(close(651,174,16),close(-451.2,-254.4,22)),tavern=Math.max(close(45,235,27),close(-384,256,31),close(-254,-74,26),close(-27,474,33))
  const voices=Math.max(market,alive,party*.77,tavern*.835,hall*(day?1.32:.11))*(insideRoom&&!party&&!tavern?(hall>.1?(day?.92:.16):.175):1)*altitude*(rainy?.67:1)*(1-bells)
  const surf=canal*(insideRoom?.15:1)*altitude
  const wind=(insideRoom?.16:1)*(.87+.22*Math.sin(t*.723)+.085*Math.sin(.28*t))*(.8+Math.min(.84,pt.y*.014))*(1-.64*alley)
  const set=(p,x,lag=.52)=>p.setTargetAtTime(x,t,lag)
  set(shore[0].gain,(.174+.072*Math.sin(t*2.7))*surf);set(shore[1].pan,pan)
  set(breeze[0].gain,.127*wind);set(crowd[0].gain,(.327+.064*Math.sin(.69*t)+.06*Math.sin(1.64*t))*voices)
  set(crowd[1].pan,.21*Math.cos(.51*t));set(rainfall[0].gain,rainy?.299*(insideRoom?.18:1):0)
  env={ctvrt:area,voda:surf,trh:market,ulice:voices,zvony:bells,uvnitr:insideRoom,kroky:leg}
  if(modal()||document.hidden)return
  // Klidné šumění lesa bez městských prodavačů. Dvory se ozývají přes den.
  const grove=Math.max(close(849,-176,105),close(846,-57,91),close(896,-166,62))*(1-Math.min(1,Math.max(0,(pt.y-9)/15)))
  const orchard=platform&&!insideRoom&&pt.y<9&&mode==='walk'?1:0
  const foliage=Math.max(grove,orchard*.69)
  if(t>larkAt&&foliage>.04&&!insideRoom&&!night&&!rainy){
   const pa=rnd(-.9,.9),f=rnd(1690,2580),v=foliage*rnd(.008,.015)*(day?1:.53)
   const melody=[[1,1.3,1.24,.96],[.72,1.12,.99],[1,.68,.86,.96,.72]][Math.floor(rnd(0,3))]
   for(let j=0;j<melody.length;j++){
    const pitch=f*melody[j],t0=t+j*.136+rnd(0,.026)
    note(output,pitch,t0,.104,v,pa,pitch*(j%2?1.18:.82),.019)
    note(output,pitch*1.98,t0,.072,v*.104,pa,pitch*1.74,.017)
   }
   larkAt=t+rnd(2.49,8.48)
  }
  if(t>workAt&&day&&orchard&&!rainy){
   const pa=rnd(-.8,.8),g=rnd(.3,.56),c=584*rnd(.91,1.18)
   for(let i=0;i<3;i++){
    const t0=t+i*.45+rnd(0,.021)
    hit(2580,440,2.4,t0,.11,.14*g,pa,.001)
    note(output,c*1.328,t0,.19,.016*g,pa,c*1.316)
    note(output,c*3.13,t0,.265,.01*g,pa)
    note(output,c*.279,t0,.149,.046*g,pa,c*.238)
   }
   workAt=t+rnd(4,10)
  }
  env.park=grove;env.dvory=orchard
  if(stride>.816){
   stride%=.816;leg++
   const side=leg%2?.13:-.13,wood=platform||mode==='attic',amp=rnd(.271,.367)
   hit(wood?319:548,123,1.3,t,.159,amp*(1-foliage*.52),side)
   if(foliage>.06)hit(1240,670,.61,t+.046,.196,amp*foliage*.39,side)
   hit(wood?1200:2454,791,1.06,t+.029,.13,amp*.31,side)
   hit(2440,1440,.51,t+.092,.16,amp*.096,side)
   note(output,wood?156:109,t,.12,.037,side,82)
   if(alley>.15)hit(1770,752,1.7,t+.107,.213,.072,-side)
  }
  if(t>waterAt&&surf>.06){
   waterAt=t+rnd(.29,1.07);const p=boat?rnd(-.79,.79):pan+rnd(-.19,.19)
   hit(rnd(282,613),936,1.1,t,.834,surf*rnd(.088,.171),p,.103)
   hit(2200,640,1.3,t+.117,.46,surf*.046,p,.043)
   for(let j=0;j<11;j++){
    const f=rnd(344,1210),u=t+rnd(.03,.46)
    note(output,f,u,rnd(.033,.073),surf*rnd(.011,.026),p,f*rnd(1.07,1.49),.002)
   }
  }
  if(t>creakAt&&surf>.4){
   creakAt=t+rnd(3.1,7.1);const p=rnd(-.6,.6)
   hit(616,229,4.2,t,.42,.167*surf,p);note(output,163,t,.28,.036*surf,p,107)
   hit(233,94,1.3,t+.22,.15,.164*surf,p)
  }
  if(rainy&&!insideRoom&&t>wetAt){
   wetAt=t+rnd(.036,.103)
   for(let j=0;j<3;j++)hit(rnd(1550,4900),rnd(860,1700),1.89,t+.035*j,.062,rnd(.011,.063),rnd(-.85,.85),.002)
  }
  if(t>storyAt&&voices>.13){
   storyAt=t+rnd(.127,.414)
   const f=rnd(128,244),p=rnd(-.73,.73),u=Math.floor(rnd(2,6))
   for(let j=0;j<u;j++){
    const f0=f*rnd(.89,1.19),at=t+j*.136,d=rnd(.12,.32)
    for(let i=1;i<6;i++)note(crowd[0],f0*i,at,d,.025/Math.sqrt(i),p,f0*rnd(.915,1.092)*i,.057)
    hit(rnd(580,1430),611,.76,at,d,.052*voices,p,.031)
   }
  }
  if(t>chimeAt&&bells>.04){
   const f=[587.33,739.99,880,1108.73,1174.66,1479.98][Math.floor(Math.random()*6)],p=rnd(-.7,.7)
   chimeAt=t+rnd(.235,1.43)
   for(const [ratio,amp,d] of [[1,.051,5.9],[1.003,.026,3.42],[2.728,.011,1.86],[4.12,.007,.617]])note(output,f*ratio,t,d,amp*Math.sqrt(bells),p)
   if(Math.random()<.38)note(output,f*1.5,t+.134,3.1,.027*Math.sqrt(bells),-p)
   hit(3860,1760,1.46,t,.061,.042*bells,p,.001)
  }
  const fair=market*(day?.083:1.04)*(rainy?.52:1)
  const music=Math.max(party,fair,tavern*.7,area===4?.49:0)*altitude
  env.hala=hall;env.slavnost=fair
  if(!day&&t>drumAt&&fair>.28){
   const b=bar++%12,mid=[0,5,7,10].includes(b)
   drumAt=t+.193+(b===11?.386:0)
   if(b===11&&Math.random()<.54)drumAt+=.386*3
   const p=Math.sin(yaw-.68)*.53,base=mid?192:276
   note(output,base,t,mid?.323:.158,.071*fair,p,mid?89:161)
   hit(mid?230:447,mid?133:347,1.27,t,.17,.126*fair,p,.003)
   if(!mid)hit(5070,2223,.49,t+.013,.105,.068*fair,-p,.003)
  }
  if(t>stringsAt&&music>.14){
   const i=(motif++)%steps.length,hz=146.832*Math.pow(2,steps[i]/12),p=-.4+.23*Math.cos(.5*t)
   stringsAt=t+([3,5,7,14,15].includes(i)?.772:.386)+(i===15?rnd(2,6):0)
   // Dvojice mírně rozladěných strun, tišší vyšší harmonické zanikají dříve.
   for(let k=1;k<=6;k++){
    const amp=music*.099*Math.abs(Math.sin(k*.906))/(k**1.32)
    note(output,hz*k,t,3.04/(k**.43),amp,p,hz*k*.996,.006)
    if(k<=3)note(output,hz*k*1.004,t+.009,2.37/(k**.37),amp*.46,p+.12,hz*k*1.001,.009)
   }
   if(i%4===0){
    const base=146.83*[1,.75,.66667,.75][Math.floor(i/4)]
    note(output,base,t,3.04,music*.051,.26)
    note(output,base*1.5,t+.063,2.2,music*.017,.12)
   }
   hit(1460,611,.69,t,.061,.031*music,p,.002)
  }
 }
 function level(){
  master.gain.cancelScheduledValues(ac.currentTime)
  master.gain.setTargetAtTime(soundOn&&!document.hidden?Number($('volume').value)*.012*(modal()?.32:1):0,ac.currentTime,.11)
 }
 const wave0=new Float32Array(ear.fftSize)
 function stats(){
  ear.getFloatTimeDomainData(wave0)
  return {...env,rms:Math.sqrt(wave0.reduce((a,b)=>a+b*b,0)/wave0.length),ctx:ac.state,on:soundOn}
 }
 function klep(n){
  if(!soundOn)return
  const t=ac.currentTime
  hit(960,238,2.4,t,.158,.22,.11,.004)
  note(output,174,t,.223,.083,-.115,103)
  note(output,751,t,.392,.021,.037,613)
  if(n===5){
   for(let j=0;j<20;j++){
    const u=t+.203+.306*j,str=.026+.031*Math.sin(Math.PI*(j+.5)/20)
    hit(380+j*3,312,.84,u,.226,2*str,(j%2?.1:-.09),.017)
    note(output,89+9*Math.cos(j*.88),u,.272,str,.12,114,.018)
    if(j%3===2)note(output,514,u,.263,str*.283,-.072,336,.013)
   }
   hit(407,214,1.08,t+6.424,.352,.183,.062)
  }
 }

 return {field,level,stats,ac,klep}
}
async function toggleSound(){
 try{
  if(!score)score=prepareSound()
  soundOn=!soundOn
  if(soundOn)await score.ac.resume()
  score.level()
  $('sound').setAttribute('aria-pressed',String(soundOn))
  $('sound').classList.toggle('on',soundOn)
  $('mix').textContent=soundOn?'Vypnout zvuk':'Zapnout zvuk'
  $('sound').innerHTML=(soundOn?'Zvuk ✓':'Zvuk')+' <kbd>Z</kbd>'
  if(!soundOn)setTimeout(()=>{if(!soundOn)score.ac.suspend()},720)
  toast(soundOn?'Zvuk zapnutý · hlasitost upravíte v Ovládání':'Zvuk vypnutý',2200)
 }catch(e){soundOn=false;toast('Zvuk se nepodařilo spustit. '+e.message)}
}
$('volume').oninput=()=>{score?.level();$('loud').textContent=$('volume').value+' %'}
document.addEventListener('visibilitychange',()=>score?.level())
for(const dlg of [$('map'),$('guide')])dlg.addEventListener('close',()=>score?.level())

// Plynulá chůze po schodech na mole a oběma rameny schodiště Skleněné stráně.
const skHost=(x,z)=>[x+28.15,481.2-z]
const skUv=(x,z)=>x>-39.89&&x<-16.42&&z>471.54&&z<493.31
const skSchod=(u,v)=>u>-10.55&&u< -7.887&&v> -8.61&&v<6.902
function skVyska(u,v){
 return 2.92*(clamp((v+6.8)/5.1,0,1)+clamp((v+.2)/5.1,0,1))
}
function walkEye(x,z,m='walk'){
 if(Math.abs(x+28.15)<1.19&&z>492.38&&z<500.1)return eye-2.36*clamp((z-492.38)/4.06,0,1)
 if(x<-106.89&&x>-115.1&&z>441.21&&z<445.36)return eye-2.30+2.30*clamp((x+110.798)/3.892,0,1)
 if(skUv(x,z)){
  const [u,v]=skHost(x,z)
  if(skSchod(u,v))return eye+skVyska(u,v)+.095
  if(m==='caj')return eye+2.99
  if(m==='stran')return eye+5.916
 }
 return eye
}
const skPatra=['walk','caj','stran']
function skValid(x,z,m){
 const [u,v]=skHost(x,z),a=Math.abs(u),b=Math.abs(v)
 const inside=(X,Y,w,d)=>Math.abs(u-X)<w/2&&Math.abs(v-Y)<d/2
 const o=(y,w=.51)=>Math.abs(v-y)<w
 if(skSchod(u,v))return true
 if(m==='walk'&&a<1.188)return true
 if(m==='walk'&&b>=9.627)return null
 if(m==='walk'&&(b>=8.79||a>=10.918))return false
 if(u< -7.17){
  if(v< -8.6||v>6.901||u< -10.53)return false
  return m==='walk'?o(-7.651):m==='caj'?o(-.95):o(5.86,.573)
 }
 if(m==='walk'){
  if(u> -1.984)return u< -1.12&&o(4.767,.576)
  if(Math.abs(v-3.011)<.389&&Math.abs(u+4.49)>.564)return false
  if(v>3.105)return !(v>7.72&&u< -4.6)
  if(inside(-2.39,-2.14,1.48,7.96))return false
  for(const yy of [.97,-2.075,-5.173])if(inside(-5.824,yy,2.382,2.331))return false
  return true
 }
 if(m==='caj'){
  if(b>8.683||u>10.743)return false
  for(const X of [-4.47,.15,4.77])for(const Y of [-5.64,-1.23,3.546])if(inside(X,Y,2.796,2.86))return false
  return !inside(9.01,.336,2.832,12.76)
 }
 if(m==='stran'){
  if(v>8.691||u>10.712)return false
  if(v< -3.526){
   if(u<3.03||u>10.298||v< -11.232)return false
   for(const X of [4.735,8.666])for(const Y of [-5.597,-9.41])if(inside(X,Y,2.728,2.667))return false
   return true
  }
  if(v< -2.849)return Math.abs(u-6.697)<.728
  if(v>1.246&&u>8.6)return false
  for(const X of [-4.1,.1,4.29])for(const Y of [-.797,3.266])if(inside(X,Y,2.716,2.625))return false
  return true
 }
 return false
}
function skPohyb(p){
 if(!skPatra.includes(mode))return
 if(skUv(p.x,p.z)){
  const [u,v]=skHost(p.x,p.z)
  if(skSchod(u,v)){
   const a=v< -2.431?'walk':v<1.71?'caj':'stran'
   if(a!==mode){
    mode=a
    const potom=mode==='walk'?'Přízemí · hospoda':mode==='caj'?'První patro · čajovna':'Druhé patro · restaurace a terasa'
    name('Skleněná stráň',potom,'Dragova plošina')
    toast(potom,2100)
   }
  }
 }
 p.y=walkEye(p.x,p.z,mode)
}



// Dvě dlouhá mramorová ramena podél západního boku paláce.
const rodPatra=['walk','rod1','rod2']
const rodXY=(x,z)=>[x+451.2,-z-254.4]
function rodUv(x,z){
 const [u,v]=rodXY(x,z)
 return u>=-17.02&&u<=18.671&&v>=-14.739&&v<=15.34
}
function rodSchod(u,v){
 if(u>-12.725||u< -16.077||v< -1.43||v>14.12)return null
 const t=clamp((v-.472)/11.916,0,1)
 if(v>12.66)return 1
 return u< -14.53?t:2-t
}
function rodValid(x,z,m){
 const [u,v]=rodXY(x,z),a=Math.abs(u),base=m==='walk',lvl=rodPatra.indexOf(m)
 const bl=(X,Y,w,d)=>Math.abs(u-X)<w/2&&Math.abs(v-Y)<d/2
 if(!base&&(v< -1.419||v>14.0||u< -16.069||u>16.01))return false
 if(v< -2.556){
  if(v< -12.77&&a>1.615)return false
  if(v< -10.783&&a>1.594&&a<2.433)return false
  if(a<1.6)return true
  if(u< -5.002)return false
  if(a>2.669&&a<3.916&&(Math.abs(v+10.193)<.547||Math.abs(v+3.681)<.625))return false
  if(u>5.122){
   // Osa kaple od dvora k dřevěnému oltáři a bočnímu vstupu.
   const c=-8.147-v,d=u-11.93
   if(c< -4.18)return false
   if(d< -5.729)return Math.abs(c)<.713
   if(d< -4.085&&Math.abs(c)>.548)return false
   if(c>2.748){
    if(c>4.702)return false
    if(c<3.984)return Math.abs(d-4.097)<.536
    return d>2.529&&d<5.641
   }
   if(c< -2.771||d>5.616)return false
   if(d>4.093&&Math.abs(c)<2.614)return false
   if(Math.hypot(d-3.574,c)<.891)return false
  }
  return true
 }
 if(v< -1.414)return base&&a<1.311
 if(u< -12.015){
  const door=Math.abs(v-(lvl===1?13.39:-.523))<.561
  if(u>=-12.781)return door
  if(u< -16.052||v>14.05||v< -1.386)return false
  if(lvl===1&&v>12.82)return true
  if(lvl===0&&v<.051)return true
  if(lvl===2&&v<.036)return true
  if(Math.abs(u+14.516)<.428)return false
  if(u< -14.516)return lvl===0||(lvl===1&&v>=5.417)
  return lvl===2||(lvl===1&&v>=5.417)
 }
 if(u>16.011||v>14.091)return false
 if(!base&&a<7.926)return false
 if(a>6.795&&a<8.231)for(let i=-2;i<=2;i++)if(Math.abs(v-(6.43+4.01*i))<.728)return false
 if(bl(0,-.887,4.282,2.494)&&a>1.309)return false
 if(base&&a<7.159&&v>10.909)return false
 if(base)for(const [X,Y]of [[-9.51,5.184],[10.146,8.084],[10.833,7.281],[5.807,9.413],[-5.177,9.645]])if(Math.hypot(u-X,v-Y)<.524)return false
 if(u>9.937){
  for(let i=0;i<5;i++){
   const Y=-1.582+4.01*i
   if(Math.abs(v-Y)<(u<11.148?.995:.475))return false
  }
  if(u>11.721&&u<15.44&&v> -1.28)for(let i=0;i<4;i++)if(bl(13.612,.424+i*4.01,2.208,1.81))return false
 }
 return true
}
function rodEye(x,z,m){
 const [u,v]=rodXY(x,z),r=rodSchod(u,v),j=rodPatra.indexOf(m)
 if(r!==null&&!(v<.056&&j!==1))return eye+.072+6.14*r
 return eye+(v< -2.516?.04:.082)+j*6.14
}
function rodMove(p){
 const [u,v]=rodXY(p.x,p.z)
 const r=rodSchod(u,v)
 if(r!==null&&v>=.1){
  const a=rodPatra[Math.round(r)]
  if(a&&a!==mode){
   mode=a
   const label=['Přízemí · aula','První galerie','Horní galerie'][rodPatra.indexOf(mode)]
   name('Butrymský palác',label,'Butrymský ostrov')
   toast(label,1600)
  }
 }
 p.y=rodEye(p.x,p.z,mode)
}



// Palác Sileziů. Podesty v lichých podlažích jsou na severu, v sudých na jihu.
const silPatra=['walk','sil1','sil2','sil3','sil4']
const silXY=(x,z)=>[x-572.8,225.6-z]
function silUv(x,z){
 const [u,v]=silXY(x,z)
 return Math.abs(u)<=20.42&&Math.abs(v)<=13.46
}
function silClimb(u,v,l){
 const t=clamp((v+4.092)/8.184,0,1)
 if(u>=-15.195||Math.abs(v)>4.125)return l
 return u< -17.01?(l<2?0:2)+t:(l<3?2:4)-t
}
function silValid(x,z,m){
 const [u,v]=silXY(x,z),a=Math.abs(u),b=Math.abs(v),l=silPatra.indexOf(m)
 const sl=(l%2?5.653:-5.653)
 if(l===0&&v< -8.004)return a<1.393
 if(u< -14.049){
  if(u< -18.85||b>6.818)return false
  if(u>=-15.413)return Math.abs(v-sl)<.709
  if(b>4.403)return (v>0)===(l%2===1)
  if(Math.abs(u+17.008)<.428)return false
  if(u< -17.01)return l!==4&&((l%2===1&&v>-.88)||(l%2===0&&v<.88))
  return l!==0&&((l%2===1&&v>-.88)||(l%2===0&&v<.88))
 }
 if(a>14.064||b>8.029)return false
 if(l>0&&a<12.432&&b<6.45)return false
 if(Math.abs(a-12)<.66&&Math.abs(v-3*Math.round(v/3))<.66&&b<6.671)return false
 if(Math.abs(b-6)<.66&&a<12.661&&Math.abs((u+12)-24/7*Math.round((u+12)*7/24))<.686)return false
 if(!l){
  if(Math.hypot(a-10.16,b-4.46)<1.056)return false
  if(Math.abs(a-8.97)<2.133&&b>7.523)return false
  if(Math.hypot(u+8.054,v-6.383)<.491||Math.hypot(u-13.28,v-1.441)<.47)return false
 }
 return true
}
function silEye(x,z,m){
 const [u,v]=silXY(x,z),l=silPatra.indexOf(m)
 return eye+(v< -10?.0:.077)+4.18*silClimb(u,v,l)
}
function silMove(p){
 const [u,v]=silXY(p.x,p.z)
 const m=silPatra[Math.round(silClimb(u,v,silPatra.indexOf(mode)))]
 if(m!==mode){
  mode=m
  const n=silPatra.indexOf(m),label=n?n+'. patro · ochoz':'Přízemí · dvůr'
  name('Palác Sileziů',label,'Staré město')
  toast(label,1600)
 }
 p.y=silEye(p.x,p.z,mode)
}


// Jižní nábřeží, Pelíšek a obousměrná zdviž s pěti údery klepadlem.
const pelPatra=['walk','predsin']
const pelX=(x,z)=>[x+384,256-z]
const pelUv=(x,z)=>Math.abs(x+384)<11.88&&z>245.38&&z<266.92
const pelPristan=(x,z)=>Math.abs(x+384)<2.518&&z>314.57&&z<321.83
const pelLidi=[[-2.379,4.217],[-1.619,4.845],[-2.377,5.614],[1.693,6.967],[.884,7.144],[1.516,7.818],[2.026,.573],[2.751,1.067],[-4.647,5.086],[-4.007,5.84],[4.183,-3.828],[4.994,-4.276],[-3.448,-7.311],[3.719,4.735],[2.537,4.791],[-9.33,.977],[-9.014,2.524],[1.534,-8.836]]
const pelPohon={n:0,t:0,run:false,dy:0,exit:0,yaw:0,turn:0,tilt:0,ukaz:false}
function pelValid(x,z,m){
 const [u,v]=pelX(x,z),a=Math.abs(u),nahore=m==='predsin'
 if(pelPristan(x,z))return m==='walk'&&a<1.726&&v> -65.084
 if(v>3.492&&u>7.23){
  if(v<4.786)return Math.abs(u-9.005)<.543
  return Math.abs(u-9.005)<.699&&v<6.581
 }
 if(nahore){
  if(u>10.232||u<2.58||v< -4.034||v>3.731)return false
  if(u>6.643){
   if(u<7.639)return Math.abs(v+.87)<.544
   if(Math.hypot(u-10.117,v-2.758)<1.02)return false
   return true
  }
  if(Math.abs(u-4.383)<1.208&&Math.abs(v-1.621)<2.28)return false
  return !(u>4.869&&Math.abs(Math.abs(v+.856)-.954)<.437)
 }
 if(v< -9.34)return a<1.644
 if(v>8.612||a>10.269)return false
 if(v<.398&&a<2.961)return a<1.691&&Math.hypot(u-1.534,v+8.836)>.519
 if(a>6.746){
  if(a<8.883)return Math.abs(v-2.239)<.518
  if(v<.371||v>3.539)return false
 }
 if(v< -7.919&&a>1.6)return false
 for(let j=0;j<4;j++){
  const dx=Math.abs(a-4.552),dy=v+5.562-j*4.26
  if(Math.hypot(dx,dy)<1.044||Math.hypot(dx-1.071,dy)<.743)return false
 }
 for(let j=0;j<6;j++)if(Math.hypot(a-6.621,v-1.124-(j-2.5)*3.14)<.709)return false
 if(pelLidi.some(([xx,yy])=>Math.hypot(u-xx,v-yy)<.475))return false
 return true
}
function pelEye(x,z,m){
 const [u,v]=pelX(x,z)
 if(m==='predsin')return eye+17.88+(v>4.22?.106:.152)
 if(pelPristan(x,z))return eye+.038-2.276*clamp((z-315.109)/3.836,0,1)
 if(Math.abs(u)<2.756&&v<-.132)return eye+.089+3.84*clamp((v+7.82)/7.679,0,1)
 return eye+3.84+(v>4.116&&u>7.24?.106:.124)
}
function pelKlec(){
 const [x,y]=pelX(cam.position.x,cam.position.z)
 return pelPatra.includes(mode)&&Math.abs(x-9.005)<.766&&y>4.668&&y<6.637
}
function pelNapis(uv){
 let p=pelPohon
 if(uv){
  $('enter').innerHTML='Klepadlo '+p.n+'/5 <kbd>E</kbd>'
  if(!p.ukaz)toast('Udeř pětkrát klepadlem · E',3800)
 }else if(p.ukaz){
  $('enter').innerHTML=mode==='lower'?'Na břeh <kbd>E</kbd>':'Pod hladinu <kbd>E</kbd>'
  p.n=0
 }
 p.ukaz=uv
}
function pelSet(m){
 const p=pelPohon
 p.run=false;p.n=0;p.t=0;p.exit=0;p.dy=m==='predsin'?14.04:0
 pelNapis(false)
}
function pelZvon(){
 const p=pelPohon
 if(p.run)return true
 if(!pelKlec())return false
 p.n++
 if(soundOn)score?.klep(p.n)
 pelNapis(true)
 if(p.n<5){toast('Zlatý žralok · '+p.n+' / 5',1500);return true}
 p.run=true;p.t=0;p.exit=mode==='predsin'?0:14.04
 p.yaw=yaw;p.tilt=tilt;p.turn=Math.atan2(Math.sin(Math.PI-yaw),Math.cos(Math.PI-yaw))
 p.x=cam.position.x;p.z=cam.position.z
 reset();$('enter').textContent=p.exit?'Stoupáme':'Klesáme'
 toast(p.exit?'Vzhůru do předpokoje':'Dolů do salonku',2100)
 return true
}
function pelTick(dt){
 const p=pelPohon
 if(!p.run){
  const uv=pelKlec()
  if(p.ukaz!==uv)pelNapis(uv)
  return false
 }
 p.t+=dt
 const s=clamp((p.t-.13)/6.36,0,1),v=s*s*(3-2*s)
 const r=clamp((s-.59)/.408,0,1),q=r*r*(3-2*r)
 p.dy=14.04*(p.exit?v:1-v)
 const k=clamp(s*6,0,1)
 cam.position.set(p.x+(-374.995-p.x)*k,eye+3.946+p.dy+.012*Math.sin(54*s)*Math.sin(Math.PI*s),p.z+(250.246-p.z)*k)
 yaw=p.yaw+p.turn*q;tilt=p.tilt*(1-q)
 look();touch()
 if(s>=1){
  mode=p.exit?'predsin':'walk';p.run=false;p.n=0
  pelNapis(true);jump()
  name('Pelíšek',p.exit?'Předpokoj s tapisériemi. Za prahem se podívej doleva.':'Od zdviže přes salonek zpátky do sálu.','Jižní nábřeží')
  toast(p.exit?'Předpokoj · Gor se zlatým mečem':'Malý salonek',2300)
 }
 return true
}


// Odkaz pro autory je uložen pouze za znakem #. Hodnoty z odkazu ověřujeme před vstupem.
const shareBase='https://richtrad.github.io/asterion-erin-3d/prochazka.html'
const shareModes=['walk','boat','fly','orbit','lookout','study','top','attic','roofs','winds','council','ambit','lower','caj','stran','rod1','rod2','sil1','sil2','sil3','sil4','predsin','hlubina','apart','bd1','bd2','bd3','bd4','bd5','laguna']
function addressHere(){
 if(preview>=0)return shareBase+'#lod'+(preview+1)
 if(mode==='chodba')return shareBase+'#pirko'
 if(mode==='cellar')return shareBase+'#m87'
 const n=shareModes.indexOf(mode)
 if(n===-1)return shareBase+stopHash(index)
 const p=cam.position.toArray(),q=control.target
 const orient=mode==='orbit'?[q.x,q.y,q.z]:[yaw,tilt,ambit]
 return shareBase+(dsOn?'#p2_':'#p1_')+[n,period,Number(rainy),...p,...orient].map((e,i)=>Number(e.toFixed(i>=6?5:3))).join('_')
}
function restoreHere(hash){
 if(!/^#p1_(?:-?\d{1,8}(?:\.\d{1,6})?_){8}-?\d{1,8}(?:\.\d{1,6})?$/.test(hash))return false
 const [n,time,r,x,y,z,a,b,c]=hash.slice(4).split('_').map(Number),m=shareModes[n]
 if(!m||![0,1,2].includes(time)||![0,1].includes(r)||Math.abs(x)>10000||Math.abs(z)>10000||Math.abs(y)>8000)return false
 if(m==='orbit'){
  if(Math.abs(a)>6000||Math.abs(b)>6000||Math.abs(c)>6000||dist(x-a,y-b,z-c)<.1)return false
 }else{
  if(!valid(x,z,m)||Math.abs(b)>1.59||Math.abs(a)>40000)return false
  if(m==='ambit'&&(!Number.isInteger(c)||c<1||c>13))return false
  if(m==='fly'&&(y<.32||y>3302))return false
 }
 activate(m);mood(time)
 if(Boolean(r)!==rainy)$('rain').click()
 cam.position.set(x,y,z)
 if(m==='orbit'){
  control.maxPolarAngle=Math.PI*.98
  control.target.set(a,b,c);control.update()
 }else{
  if(m==='ambit')ambit=c
  if(m!=='fly')cam.position.y=m==='ambit'?eye+c*5.3+.04:highEye(m,z,x)
  yaw=a;tilt=b;look()
 }
 const q=stops.reduce((l,t,i)=>{const d=dist(x-t[2],z+t[3],Math.min(50,Math.abs(y-highEye(levelMode(t[8]),-t[3],t[2]))));return d<l.d?{d,i}:l},{d:Infinity,i:0})
 index=q.i
 const t=stops[index]
 name(t[0],q.d<3?t[1]:'Přibližně '+Math.round(q.d)+' metrů k zastavení. M otevře plán města.','Sdílený pohled · '+D.districts[t[7]])
 jump()
 return true
}
async function shareHere(){
 const url=addressHere()
 try{
  await navigator.clipboard.writeText(url)
  toast(mode==='cellar'?'Ve schránce je odkaz před palác bez prozrazení děje.':'Odkaz na tento pohled je ve schránce.',3500)
 }catch(e){
  if(document.pointerLockElement)document.exitPointerLock()
  prompt('Zkopíruj odkaz na pohled v Erinu',url)
 }
}
$('copyHere').onclick=shareHere


// Dvojí svět · roky 862–868. Všechny souřadnice v metrech od jižního mostu.
// Nová zastávka má vlastní adresu. Čísla starších odkazů na Dvojí svět zůstávají platná.
const fernStop=['Zlaté kapradí · Okrąg','Vůně vanilky se táhne až na most. Kolem pultu projdete zprava. Ostrov známe z Krvavého přílivu, přesné místo je náš návrh.',-10.55984,273.17902,-4.78851,283.69065,5.87,1,0]
const stopHash=i=>D.stops[i]===fernStop?'#kapradi':added.hashes[added.stops.indexOf(D.stops[i])]||'#m'+(i+1)
const DS=D.ds,dsN=D.stops.length,dsV=D.views.length,dsR=D.routes.length
D.stops.push(...added.stops,fernStop)
let dsOn=false
const dsIn=(x,z)=>x>-604&&x< -255&&z< -402&&z> -548
function dBox(x,y,r,eps=0){
 const u=x-r[0],v=y-r[1],t=r[4]||0,c=Math.cos(t),s=Math.sin(t)
 return Math.abs(c*u+s*v)<r[2]/2+eps&&Math.abs(c*v-s*u)<r[3]/2+eps
}
function dStair(u,v){return u>=9.55&&u<=11.33&&v>=59.35&&v<80.33}
function inShop(x,z){
 return detailed&&Math.abs(z+485.95)<=.50&&x>=-447.03&&x<=-443.99
}
function dFloor(x,z,m){
 if(m==='walk'&&detailed&&market.height(x,z,dsOn)!=null)return market.height(x,z,dsOn)
 if(m==='walk'&&inShop(x,z))return 3.96
 const u=x+468,v=-z-414
 if(m==='apart')return -4.774+1.733
 if(m==='hlubina')return -9.62+1.68+.639*(1-clamp((v+5)/27,0,1))
 if(dStair(u,v))return 1.68-9.62+11.9*clamp((v-59.45)/20.91,0,1)
 for(const r of DS.mola){
  if(r[5]===r[6]||!dBox(u,v,r,.12))continue
  const p=((u-r[0])*Math.cos(r[4])+(v-r[1])*Math.sin(r[4]))/r[2]+.5
  return 1.68+r[5]+clamp(p,0,1)*(r[6]-r[5])
 }
 return DS.podlahy.some(r=>dBox(u,v,r,.01))?3.96:eye
}
function dPass(x,z,m){
 const u=x+468,v=-z-414
 if(m==='apart')return Math.abs(u-14.51)<6.57&&Math.abs(v-90.88)<4.98&&!(Math.abs(u-14.51)>2.94&&Math.abs(v-90.88)>1.85&&Math.abs(v-90.88)<4.05)
 if(m==='hlubina'){
  if(u< -24||u>36||v<30||v>101||DS.bary.some(r=>dBox(u,v,r,.08)))return false
  if(v>60&&v<62.86&&Math.abs(u-10.44)<1.86)return false
  for(const [a,b,w,h,t]of DS.domy){
   if(Math.abs(u-a)+Math.abs(v-b)>w+h)continue
   const c=Math.cos(t),s=Math.sin(t),a0=Math.abs((u-a)*c+(v-b)*s),b0=Math.abs((u-a)*s-(v-b)*c)
   if(Math.abs(a0-(w/2-.31))<.827&&Math.abs(b0-(h/2-.31))<.827)return false
  }
  return true
 }
 if(m==='walk'){
  if(inShop(x,z))return true
  if(detailed&&x> -447.03&&x< -442.6&&Math.abs(z+485.95)<2.13)return false
  if(dStair(u,v))return true
  if(DS.podlahy.some(r=>dBox(u,v,r,-.315)))return !DS.prekazky.some(r=>dBox(u,v,r))
 }
 if(m==='boat'){
  if(DS.domy.some(r=>dBox(u,v,r,1.58))||DS.vlno.some(r=>dBox(u,v,r,1.65))||DS.mola.some(r=>dBox(u,v,r,1.42))||dBox(u,v,[10.44,74,3.8,14],1))return false
 }
 return null
}
function dStep(p){
 const u=p.x+468,v=-p.z-414
 if(mode==='walk'&&dStair(u,v)&&v<59.63) {mode='hlubina';p.z=-473.21;toast('Podvodní trh · E se vrátíte ke schodům.');jump()}
 else if(mode==='hlubina'&&v>59.47&&v<60.14&&Math.abs(u-10.44)<.91){
  mode='walk';p.z=-473.72;toast('Po schodech zpět na Severní ulici.');jump()
 }
 p.y=dFloor(p.x,p.z,mode)
}
function dsInn(x,z){
 const u=x+468,v=-z-414
 return (v>=84.33&&v<=101.95&&u>=3.51&&u<=24.8)||(u>=12.76&&u<=16.93&&v>81.24&&v<=84.33)
}
function dsDoor(){
 if(!dsOn)return false
 if(mode==='apart'){place(152);return true}
 if(mode==='hlubina'){place(154);return true}
 if(mode==='orbit'&&orbitId>=dsV){place(155);return true}
 if(!dsIn(cam.position.x,cam.position.z)||mode==='orbit'||cam.position.x< -573)return false
 if(dsInn(cam.position.x,cam.position.z))place(156)
 else place(155)
 return true
}
function dsMap(c){
 if(!dsOn)return
 for(const [x,y,w,d,a] of DS.vlno)rect0(c,x-468,y+414,w,d,a,'#9b9281')
 for(const [x,y,w,d,a,s]of DS.domy)rect0(c,x-468,y+414,w-.58,d-.58,a,s&&s!==6&&s!==7?'#d28245':'#95b8a4')
 for(const [x,y,w,d,a]of DS.mola)rect0(c,x-468,y+414,w,d,a,'#ffe0a2')
 c.save();c.fillStyle='#ffdc95';c.font='bold 22px Georgia';c.fillText('DVOJÍ SVĚT  ·  868',445,76);c.restore()
}
function dsUI(){
 lightsByEra(dsOn)
 for(const id of ['dsBtn','dsMapBtn']){
  $(id).setAttribute('aria-pressed',String(dsOn))
  $(id).title=(dsOn?'Vypnout':'Zapnout')+' severní čtvrť podle Krvavého přílivu'
 }
 $('dsMapBtn').textContent=dsOn?'✓ Dvojí svět · 868':'Přidat Dvojí svět'
 $('dsBadge').textContent=dsOn?'✓':'＋'
 $('dsYear').textContent=dsOn?'848 + sever 868':'848 k. l.'
 $('dsGo').hidden=!dsOn
 document.title=dsOn?'Erin 848 | Dvojí svět 868':'Erin na ostrovech | 848 k. l.'
}
function dsSet(on,travel=false){
 if(on===dsOn)return
 navCancel();navReturn=null;$('orbit').title='Nadhled · V'
 endTour()
 // Při změně období zůstává krámek na konci seznamu, aby trasy používaly původní čísla.
 const atShop=D.stops[index]===fernStop
 const extraIndex=added.stops.indexOf(D.stops[index]);D.stops.splice(-added.stops.length-1)
 dsOn=on
 if(on){
  D.stops.push(...DS.body);D.views.push(...DS.views);D.routes.push(...DS.trasy)
  for(const [n,ids,length]of DS.trasy)$('route').add(new Option(n+' · '+Math.round(length)+' m',$('route').options.length))
 }else{
  D.stops.length=dsN;D.views.length=dsV;D.routes.length=dsR
  while($('route').length>dsR)$('route').remove(dsR)
  if($('route').selectedIndex<0)$('route').selectedIndex=0
 }
 D.stops.push(...added.stops,fernStop)
 if(atShop)index=D.stops.length-1
 else if(extraIndex>=0)index=D.stops.length-1-added.stops.length+extraIndex
 const x=cam.position.x,z=cam.position.z
 dsUI();base();jump();atlas.refresh()
 if(travel){
  if(on){
   const f=mode==='orbit'?control.target:cam.position
   if(mode==='orbit'&&orbitId===-1&&Math.hypot(f.x+456,f.z+479)<=249){orbitId=dsV;name('Dvojí svět','Tlačítko K molům vás přenese na most. X vrátí pohled před výstavbu.','Severní laguna · 868 k. l.')}
   else if(mode==='boat'&&!valid(x,z,'boat'))place(dsN)
   else if(Math.hypot(f.x+456,f.z+479)>249||mode==='lower'||mode==='cellar'||mode==='ambit')bird(dsV)
   else if(mode==='walk'&&dsIn(x,z))cam.position.y=highEye('walk',z,x)
   toast('Dvojí svět · podoba severu kolem roku 868. K molům vás přenese tlačítko u názvu čtvrti.',6500)
  }else{
   if(mode==='hlubina'||mode==='apart'||mode==='walk'&&!valid(x,z,'walk')){relocate(-468,-407,'walk');describe()}
   else if(mode==='orbit'&&orbitId>=dsV){
    if(cam.position.y<18){cam.position.set(-536,135,-338);control.target.set(-465,0,-470);control.update()}
    orbitId=-1;name('Severní laguna','X přidá pozdější mola a domy na mořském dně.','Erin · 848 k. l.')
   }else if(index>=dsN||dsIn(x,z)){if(mode==='walk')cam.position.y=highEye('walk',z,x);describe()}
   if(index>=dsN&&!atShop&&extraIndex<0)index=0
   toast('Erin · konec roku 848. Severní laguna je opět volná.')
  }
  try{history.replaceState(null,'','#'+addressHere().split('#')[1])}catch(e){}
 }
 if($('map').open){$('search').value=on?'Dvojí svět':'';choices();paintMap()}
 inset()
}
$('dsBtn').onclick=$('dsMapBtn').onclick=()=>dsSet(!dsOn,true)
$('dsGo').onclick=()=>{place(dsN);toast('Rovně přes most a doleva k paláci. V nabídce T jsou tři trasy Dvojím světem.',5300)}
dsUI()


// Nadhled. Zkoušíme až vykreslené instance ve skutečné úrovni detailu.
// Ohraničení celé dávky se při přesunu mění, proto se testuje každá koule zvlášť.
const navRay=new Raycaster(),navBall=new Sphere(),navProxy=new Mesh(undefined,surface)
const navMark=$('cil'),navNote=$('cilInfo')
let navDown=null,navDelay=0,navLast=null,navReturn=null,navBlockUntil=0
function navSurface(cx,cy){
 const b=canvas.getBoundingClientRect()
 const u=2*(cx-b.left)/b.width-1,v=1-2*(cy-b.top)/b.height
 if(Math.abs(u)>1||Math.abs(v)>1)return null
 cam.updateMatrixWorld()
 navRay.setFromCamera({x:u,y:v},cam)
 navRay.near=cam.near;navRay.far=cam.far
 const hits=[]
 let best=null
 function check(m,sea=false){
  hits.length=0
  m.raycast(navRay,hits)
  for(const a of hits)if(a.distance<navRay.far){
   best={p:a.point,sea,mesh:m.geometry}
   navRay.far=a.distance
  }
 }
 if(water?.visible)check(water,true)
 for(const m of queue){
  if(!m.visible||!m.count)continue
  navProxy.geometry=m.geometry
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,navProxy.matrixWorld)
   navBall.copy(m.geometry.boundingSphere).applyMatrix4(navProxy.matrixWorld)
   if(!navRay.ray.intersectsSphere(navBall)||
      navBall.center.distanceTo(cam.position)-navBall.radius>navRay.far)continue
   check(navProxy)
  }
 }
 return best
}
// Souřadnice návštěvníka musí obstát i po zaokrouhlení ve sdíleném odkazu.
// Včetně rezervy u zábradlí, podél průčelí a na úzkých lávkách.
function navSpot(x,z,m,max){
 const eps=m==='walk'?.21:.35
 function free(u,v){
  u=Math.round(u*1000)/1000;v=Math.round(v*1000)/1000
  if(!valid(u,v,m)||!valid(u+eps,v,m)||!valid(u-eps,v,m)||!valid(u,v+eps,m)||!valid(u,v-eps,m))return null
  const y=highEye(m,v,u)
  if(m==='walk'&&y<1.6)return null
  return {x:u,y,z:v,m}
 }
 let q=free(x,z)
 if(q)return q
 for(let r=.36;r<=max;r+=(r<3?.36:r<9?.52:.77)){
  const n=Math.min(96,Math.ceil(13+9*r))
  for(let i=0;i<n;i++){
   const a=(i*.61803398875+r*.179)*Math.PI*2
   q=free(x+r*Math.sin(a),z+r*Math.cos(a))
   if(q)return q
  }
 }
 return null
}
function navPick(cx,cy){
 const h=navSurface(cx,cy)
 if(!h)return null
 const {x,y,z}=h.p
 if(x<D.left-1||x>D.left+D.W/D.R+1||z< -D.top-1||z>D.T/D.R-D.top+1)return null
 let q=null
 if(cam.position.y<0&&y<0){
  if(dsOn&&dsIn(x,z))q=navSpot(x,z,'hlubina',4)
  else q=navSpot(x,z,'lower',3)
 }else if(h.sea){
  q=navSpot(x,z,'boat',3)||navSpot(x,z,'walk',5)
 }else{
  q=navSpot(x,z,'walk',2.1)
  if(!q&&valid(x,z,'boat')&&y<9)q=navSpot(x,z,'boat',2.5)
  if(!q)q=navSpot(x,z,'walk',32)||navSpot(x,z,'boat',6)
 }
 if(!q)return null
 const near=stops.reduce((a,t,i)=>{
  const d=dist(q.x-t[2],q.z+t[3])+(levelMode(t[8])===q.m?0:18)
  return d<a.d?{i,d}:a
 },{i:0,d:Infinity})
 const s=stops[near.i]
 q.index=near.i
 q.label=near.d<55?s[0].replace(' · uvnitř',''):q.m==='boat'?'Zlatá laguna':D.districts[s[7]]
 q.how=q.m==='boat'?'Pramice':q.m==='walk'?'Pěšky':'Pod hladinou'
 return q
}
function navClear(){
 clearTimeout(navDelay);navMark.hidden=true;navLast=null
}
function navCancel(){
 navDown=null;navClear()
}
function navPreview(cx,cy){
 if(mode!=='orbit'||modal()||navDown||document.hidden||document.pointerLockElement||need)return
 const q=navPick(cx,cy)
 navLast={cx,cy,q}
 if(!q)return
 const p=V(q.x,q.y-(q.m==='boat'?1.48:1.68),q.z).project(cam)
 const b=canvas.getBoundingClientRect()
 let x=b.left+(p.x+1)*b.width/2,y=b.top+(1-p.y)*b.height/2
 if(p.z>1||p.z< -1||dist(x-cx,y-cy)>70||x<9||y<9||x>innerWidth-9||y>innerHeight-9){x=cx;y=cy}
 navMark.style.left=x+'px';navMark.style.top=y+'px'
 navMark.classList.toggle('poVode',q.m!=='walk')
 navNote.querySelector('b').textContent=q.how
 navNote.querySelector('span').textContent=q.label
 navMark.hidden=false
 const w=navNote.offsetWidth
 navNote.style.left=clamp(x+15,6,innerWidth-w-7)-x+'px'
 navNote.style.top=y<64?'17px':'-43px'
}
function navFace(q){
 // Zachovat směr pohledu. U stěny vybrat první volný výhled vlevo či vpravo.
 const dir=cam.getWorldDirection(V(0,0,0))
 const a=Math.atan2(-dir.x,-dir.z)
 for(const n of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
  const t=a+Math.PI*n/6
  if([.38,.8,1.3,1.85].every(d=>valid(q.x-d*Math.sin(t),q.z-d*Math.cos(t),q.m)))return t
 }
 return a
}
function navLand(q){
 if(!q){toast('Tady se nedá vystoupit ani plout. Vyberte místo blíž městu.',3000);return}
 const from={id:orbitId,position:cam.position.clone(),target:control.target.clone(),max:control.maxPolarAngle,on:dsOn,
  title:$('title').textContent,label:$('label').textContent,info:meta.textContent}
 const angle=navFace(q)
 activate(q.m);index=q.index
 cam.position.set(q.x,q.y,q.z);remember=cam.position.clone()
 yaw=angle;tilt=.025;look();inset()
 const s=stops[index],d=Math.round(dist(q.x-s[2],q.z+s[3]))
 name(q.label,'K zastávce '+s[0]+' je to '+d+' m. Klávesou V se vrátíte do nadhledu.',q.how+' · '+D.districts[s[7]])
 navReturn=from
 $('orbit').title='Zpět do stejného nadhledu · V'
 toast(q.how+' · V zpět do stejného nadhledu',3350)
 try{history.replaceState(null,'','#'+addressHere().split('#')[1])}catch(e){}
}
function navBack(){
 const b=navReturn
 if(!b||b.on!==dsOn)return false
 activate('orbit');orbitId=b.id
 control.maxPolarAngle=b.max
 cam.position.copy(b.position);control.target.copy(b.target);control.update()
 name(b.title,b.info,b.label);inset()
 try{history.replaceState(null,'','#'+addressHere().split('#')[1])}catch(e){}
 return true
}
function navState(m){
 navCancel();navReturn=null
 canvas.classList.toggle('nadhled',m==='orbit')
 $('orbit').title=m==='orbit'?'Další pohled · V':'Nadhled · V'
}
function navEvents(){
 canvas.addEventListener('pointerdown',e=>{
  if(mode!=='orbit')return
  const prev=navLast;navCancel()
  if(!e.isPrimary||e.button!==0||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||modal())return
  navDown={id:e.pointerId,x:e.clientX,y:e.clientY,limit:e.pointerType==='touch'?10:5,prev}
 })
 canvas.addEventListener('pointermove',e=>{
  if(mode!=='orbit')return
  navClear()
  if(navDown){
   if(navDown.id!==e.pointerId||dist(e.clientX-navDown.x,e.clientY-navDown.y)>navDown.limit)navDown=null
   return
  }
  if(e.buttons||e.pointerType==='touch'||!e.isPrimary||modal())return
  const x=e.clientX,y=e.clientY
  navDelay=setTimeout(()=>navPreview(x,y),100)
 })
 // Po uvolnění kurzoru v OrbitControls, včetně tažení přes okraj plátna.
 window.addEventListener('pointerup',e=>{
  const d=navDown;navDown=null
  if(!d||e.pointerId!==d.id||mode!=='orbit'||modal()||e.button!==0||
   e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||
   dist(e.clientX-d.x,e.clientY-d.y)>d.limit)return
  const x=e.clientX,y=e.clientY
  navBlockUntil=performance.now()+700
  const use=d.prev&&x===d.prev.cx&&y===d.prev.cy&&!need
  if(need){cam.updateMatrixWorld();cull(cam,false)}
  const q=use?d.prev.q:navPick(x,y)
  navClear();navLand(q)
 })
 canvas.addEventListener('pointerleave',navClear)
 for(const ev of ['pointercancel','lostpointercapture','wheel'])canvas.addEventListener(ev,navCancel)
 for(const ev of ['blur','resize','keydown'])window.addEventListener(ev,navCancel)
 control.addEventListener('change',navClear)
}


// Názvy se promítají ze stejných souřadnic jako město. Kreslí se jen při pohybu kamery nebo změně rozhraní.
const atlas=(()=>{
 const layer=$('namesMap'),group=$('nameGroup'),main=$('nameMain'),more=$('nameOpts'),panel=$('namePanel')
 const opts={area:$('nameAreas'),isle:$('nameIsles'),site:$('nameSites')}
 const key='erin.nazvy.1',all=Object.values(opts)
 let shown=true,dirty=true,frameId=0
 try{
  const v=localStorage.getItem(key)
  if(/^[01]{4}$/.test(v)&&v.slice(1).includes('1')){
   shown=v[0]==='1'
   all.forEach((box,i)=>box.checked=v[i+1]==='1')
  }
 }catch{}
 let remembered=all.map(box=>box.checked)
 if(!shown)for(const box of all)box.checked=false
 const points=[["site","Zlaté kapradí",-4.25,287.18,18,6,0],["area","Staré město",546,-118,19,10,0],["area","Ostrovní město",-211,245,19,10,0],["area","Nové město",-225,-225,19,10,0],["area","Moymyrovo město",-118,-461,19,10,0],["area","Dvojí svět",-449,469,19,10,1],["isle","Polnoc",-573.75,372.42,14,9,0],["isle","Murawa",-621.91,243.74,14,4,0],["isle","Statek",-721.24,133.4,14,6,0],["isle","Kawalek",-797.35,-13.19,14,8,0],["isle","Wyspa",-753.69,-227.36,14,6,0],["isle","Poldr Mjelisna",-613.97,138.01,5,9,0],["isle","Maluch",-566.46,73.03,14,4,0],["isle","Butrymský ostrov",-459.0,200.0,14,9,0],["isle","Sagovec",-304.0,275.0,14,8,0],["isle","Akademický ostrov",-129.17,211.86,14,6,0],["isle","Okrąg",-25.16,356.12,14,8,0],["isle","Univerzitní ostrov",154.0,456.0,14,8,0],["isle","Stocznja",343.0,335.0,14,9,0],["isle","Leb",-470.09,39.73,14,6,0],["isle","Czerep",-350.79,50.42,14,4,0],["isle","Otoczak",-164.41,55.46,14,4,0],["isle","Namulisko",-13.97,144.63,14,6,0],["isle","Ogród",99.0,101.0,14,9,0],["isle","Adamonův ostrov",171.13,-83.46,14,6,0],["isle","Klusek",-388.41,-83.65,14,8,0],["isle","Petreni",-273.69,-127.5,14,4,0],["isle","Gorazdův ostrov",-122.03,-101.5,14,6,0],["isle","Větrný ostrov",845.0,53.0,14,9,0],["isle","Jeřábova plošina",-472.24,-371.51,14,4,0],["isle","Plošina Země šelem",-322.23,-373.07,14,6,0],["isle","Lidjina plošina",-229.16,-367.26,14,8,0],["isle","Henrykova plošina",-43.79,-370.52,14,4,0],["isle","Lutowčina plošina",55.41,-380.67,14,4,0],["isle","Ognikova plošina",156.6,-405.56,14,4,0],["isle","Truskawčina plošina",-352.38,-484.39,14,6,0],["isle","Žurawčina plošina",-163.39,-457.49,14,4,0],["isle","Dragova plošina",-42.0,-482.0,14,9,0],["isle","Wjazova plošina",52.14,-457.59,14,4,0],["isle","Kašina plošina",35.19,-529.31,14,4,0],["isle","Skrytkova plošina",186.23,-507.63,14,4,0],["isle","Hulova plošina",297.69,-519.49,14,4,0],["isle","Dunrilin ostrov",120.0,-277.0,13,9,0],["site","Chrám Dvou světů",-617.6,515.2,30.68,9,0],["site","Borovecko-Butrymský palác",-465.6,390.4,21.13,6,0],["site","Butrymský palác",-451.2,254.4,18,9,0],["site","Tržnice Stakjanů",-766.4,-70.4,18,8,0],["site","Palác Stankiewiczů",-571.2,-25.6,21.97,6,0],["site","Palác Siczinských",-590.4,-310.4,21.55,6,0],["site","Chrám Mořské pěny",-305.6,88.0,38.11,6,0],["site","U krále Caorlada",-254.4,73.6,17.11,6,0],["site","Palác Petreni",-240.0,-76.8,20.92,6,0],["site","Gorazdova šermířská škola",-134.4,-99.2,13.94,8,0],["site","Námořní univerzita",140.8,388.8,49.42,9,0],["site","Palác Stakjanů",169.6,-81.6,22.6,6,0],["site","Žraločí vížka",396.8,68.8,49.75,8,0],["site","Joštova pevnost",563.2,147.2,43.04,10,0],["site","Siaronův chrám",851.2,107.2,92,10,0],["site","Gilda Kalista",496.0,-158.4,22.18,6,0],["site","Stará radnice",409.6,-240.0,51.12,9,0],["site","Palác Sileziů",572.8,-225.6,18,8,0],["site","Nová radnice",7.43,-194,66,10,0],["site","Chrám Mirtal",-124.8,-236.8,60.62,8,0],["site","Pelíšek",-384.0,-256.0,25.02,8,0],["site","Gilda Země šelem",-313.6,-377.6,20.71,6,0],["site","Palác Vodnianských",350.4,-401.6,24.07,9,0],["site","Chrám Bílého delfína",619.2,22.4,39.58,8,0],["site","Dům kněžky Zagraxis",656.0,17.6,17.25,4,0],["site","Obchodní akademie",-161.6,200.0,49.42,6,0],["site","Sklárna Butrymů",-462.4,196.8,24.44,4,0],["site","Loděnice na Stocznji",444.8,435.2,8.24,8,0],["site","Štočkovy sušené planice",-70.4,-228.8,12.54,4,0],["site","Rybí krev",44.8,-222.4,16.69,4,0],["site","Dunrilin chrám",-323.2,-240.0,38.11,4,0],["site","Tkalcovna Siczinských",-62.4,72.0,24.44,4,0],["site","Papírna Krakoreckých",-297.6,246.4,24.44,4,0],["site","Stolárna Sileziů",57.12,54.4,24.44,8,0],["site","Nízké sklady Stocznje",264.0,227.2,18.27,4,0],["site","Sklady Zálivu vrby",272.0,-60.8,17.85,4,0],["site","Hulova věž",313.6,-580.8,8.2,6,0],["site","Rybí brána",265.6,-166.4,25,7,0],["site","Palác Prosperity",491.2,-264,19,7,0],["site","Bukvasův palác",651.2,-174.4,22,5,0],["site","Špitál na Lebu",-480,46.4,20,6,0],["site","Butrymský pivovar",-350.4,51.2,31,7,0],["site","Pekařství U Bočka",-332.8,88,15,4,0],["site","Stakjanská porcelánka",-144,-70.4,26,6,0],["site","Hospa",-78.4,-416,13,6,0],["site","Skleněná stráň",-28.15,-481.2,12,9,0],["site","Větrný mlýn",-347.2,-486.4,29,8,0],["site","Strážnice numonů",-480.72,429.77,10,6,1],["site","U Mořského válečníka",-439.76,446.1,10,6,1],["site","Prasklá baňka",-439.76,485.95,9,5,1],["site","Krev moře",-332.64,481.18,12,6,1],["site","Palác Dieryů",-467.79,458,13,9,1],["site","U Děravé plachty",-453.49,504.88,12,8,1],["site","Sarapisova katedrála",-380,470.84,21.5,10,1]].map(([kind,text,x,north,h,rank,ds])=>{
  const tag=document.createElement('span')
  tag.className='placeName '+kind;tag.textContent=text;tag.hidden=true
  layer.append(tag)
  return {kind,tag,at:V(x,h,-north),rank,ds,w:0,h:0}
 })
 const obstacles=[...document.querySelectorAll('header > *,#place,#compass,.bar > *,#trip,#hint,#namePanel')]
 function positionMenu(){
  if(panel.hidden)return
  const p=group.getBoundingClientRect(),bar=group.closest('.bar').getBoundingClientRect()
  panel.style.left=Math.max(5,Math.min(innerWidth-panel.offsetWidth-6,(p.left+p.right-panel.offsetWidth)/2))+'px'
  panel.style.bottom=(innerHeight-bar.top+9)+'px'
  panel.style.maxHeight=Math.max(78,bar.top-18)+'px'
 }
 function refresh(){
  if(frameId||group.hidden)return
  frameId=requestAnimationFrame(paint)
 }
 function menu(open){
  panel.hidden=!open;more.setAttribute('aria-expanded',String(open))
  if(open)positionMenu()
  refresh()
 }
 function sync(save=true){
  main.setAttribute('aria-pressed',String(shown))
  main.title=(shown?'Skrýt':'Zobrazit')+' názvy · Shift + N'
  layer.hidden=!shown||group.hidden
  if(shown)remembered=all.map(el=>el.checked)
  if(save)try{localStorage.setItem(key,String(Number(shown))+remembered.map(Number).join(''))}catch{}
  refresh()
 }
 function toggle(){
  if(mode!=='orbit')return
  shown=!shown;all.forEach((box,i)=>box.checked=shown&&remembered[i]);menu(false);sync()
 }
 function state(m){
  group.hidden=m!=='orbit';menu(false);sync(false)
 }
 main.onclick=toggle
 more.onclick=e=>{menu(panel.hidden);if(!panel.hidden&&e.detail===0)all[0].focus({preventScroll:true})}
 for(const box of all)box.onchange=()=>{
  shown=all.some(el=>el.checked)
  if(!shown)remembered=all.map(()=>true)
  sync()
 }
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!group.contains(e.target)&&!panel.contains(e.target))menu(false)
 },true)
 document.addEventListener('focusin',e=>{
  if(!panel.hidden&&!group.contains(e.target)&&!panel.contains(e.target))menu(false)
 })
 window.addEventListener('keydown',e=>{
  if(panel.hidden)return
  if(e.code==='KeyN'&&e.shiftKey&&panel.contains(e.target)){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){toggle();main.focus({preventScroll:true})}
   return
  }
  if(e.code==='Escape'){e.preventDefault();menu(false);more.focus({preventScroll:true})}
  else if(e.code==='Space'&&panel.contains(e.target))e.stopImmediatePropagation()
 },true)
 function measure(){
  layer.style.visibility='hidden'
  for(const a of points)a.tag.hidden=false
  for(const a of points){
   const b=a.tag.getBoundingClientRect();a.w=Math.ceil(b.width);a.h=Math.ceil(b.height)
  }
  layer.style.visibility=''
  dirty=false
 }
 function paint(){
  frameId=0
  if(!shown||group.hidden||mode!=='orbit'||document.body.classList.contains('clean'))return
  if(dirty)measure()
  const b=canvas.getBoundingClientRect(),w=b.width,h=b.height
  const busy=[]
  for(const el of obstacles){
   const r=el.getBoundingClientRect()
   if(r.width&&r.height)busy.push([r.left-7,r.top-7,r.right+7,r.bottom+7])
  }
  cam.updateMatrixWorld()
  const eye=cam.position,focal=h*cam.projectionMatrix.elements[5]/2,range=eye.distanceTo(control.target)
  const scale=Math.min(1,range/1560)
  const alone=all.filter(el=>el.checked).length===1
  const list=[],next=new Set(),tiny=w<620
  for(const a of points){
   const {at,kind,ds,rank}=a
   if((ds&&!dsOn)||!opts[kind].checked)continue
   const d=eye.distanceTo(at)
   if(eye.y<0||d>Math.max(72,eye.y*5.2+40)||d<2)continue
   const p=at.clone().project(cam)
   if(p.z< -1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1)continue
   const x=b.left+(1+p.x)*w/2,y=b.top+(1-p.y)*h/2
   const density=focal/d*(alone?1.65:1)
   const site=kind==='site',area=kind==='area'
   const min=rank===10?.15:rank===9?.36:rank===8?.61:rank===7?.83:rank===6?1.02:rank===5?1.28:1.55
   if(!area&&density<min)continue
   const focus=Math.hypot(p.x,p.y)
   const score=(area?14:rank+(site?0:.45))-(1-scale)*focus*2.9-(1-scale)*Math.min(3,d/Math.max(30,range))
   list.push({a,x,y,site,area,score})
  }
  list.sort((a,b)=>b.score-a.score)
  const limit=Math.max(7,Math.min(40,Math.floor(w*h/(tiny?28500:43000))))
  for(const {a,x,y,site,area} of list){
   if(next.size>=limit)break
   // Popis rozlehlé čtvrti se může mírně posunout od okraje displeje. Značky budov zůstávají na střechách.
   let u=Math.round(x-a.w/2),v=Math.round(y-(site?a.h+14:a.h/2))
   if(area){
    const fix=Math.max(7,Math.min(w-7-a.w,u))
    if(Math.abs(fix-u)<a.w*.32)u=fix
   }
   const right=u+a.w,bot=v+a.h+(site?17:0)
   if(u<5||v<6||right>w-5||bot>h-6)continue
   const mx=area?10:6,my=area?6:4
   const free=dy=>!busy.some(([l,t,r,b])=>l<right+mx&&r>u-mx&&t<bot+my+dy&&b>v-my+dy)
   const shift=free(0)?0:area&&v>45&&free(-34)?-34:area&&bot<h-43&&free(34)?34:null
   if(shift===null)continue
   v+=shift
   busy.push([u-mx,v-my,right+mx,bot+my+shift])
   next.add(a)
   const transform='translate3d('+u+'px,'+v+'px,0)'
   if(a.tag.style.transform!==transform)a.tag.style.transform=transform
  }
  for(const a of points){
   const hide=!next.has(a)
   if(a.tag.hidden!==hide)a.tag.hidden=hide
  }
 }
 control.addEventListener('change',refresh)
 const resized=()=>{dirty=true;positionMenu();refresh()}
 window.addEventListener('resize',resized)
 document.fonts?.ready.then(resized)
 if(typeof ResizeObserver==='function'){
  const sizes=new ResizeObserver(()=>refresh())
  for(const el of obstacles)sizes.observe(el)
 }
 return {state,refresh,menu,toggle}
})()


const stops=D.stops, views=D.views,keys=new Set(),modes=['walk','boat','fly','orbit']
const bits=name=>{const s=atob(D[name]);D[name]=null;return Uint8Array.from(s,c=>c.charCodeAt(0))}
const land=bits('pesky'),sea=bits('lod'),eye=D.H+1.68
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=Math.hypot
function levelMode(j){return ({'-1':'lower','-2':'lookout','-3':'study','-4':'top','-5':'attic','-6':'winds','-7':'roofs','-8':'council','-9':'caj','-10':'stran','-11':'rod1','-12':'rod2','-13':'sil1','-14':'sil2','-15':'sil3','-16':'sil4','-17':'predsin','-18':'hlubina','-19':'apart','-20':'fly','-21':'laguna',2:'boat'})[j]||'walk'}
function highEye(m,z,x=cam.position.x){
 if(detailed&&m==='walk'){const h=market.height(x,z,dsOn);if(h!=null)return h}
 if(m==='laguna')return laguna.eye(x,z)
 const altitude=added.eye(m);if(altitude!=null)return altitude
 if(dsOn&&dsIn(x,z)&&['walk','hlubina','apart'].includes(m))return dFloor(x,z,m)
 if(pelPatra.includes(m)&&(pelUv(x,z)||pelPristan(x,z)))return pelEye(x,z,m)
 if(silPatra.includes(m)&&silUv(x,z))return silEye(x,z,m)
 if(rodPatra.includes(m)&&rodUv(x,z))return rodEye(x,z,m)
 if(skPatra.includes(m))return walkEye(x,z,m)
 if(m==='lower')return -8.02
 if(m==='boat')return 1.48
 if(m==='roofs')return eye+18.12+1.982*(1-Math.abs(264-z)/8.043)
 return eye+({lookout:48.06,study:3.86,top:7.66,attic:11.46,winds:74.24,council:25.17,cellar:-7.5}[m]||0)
}
function levelValid(x,z,m){
 const X=x-491.2,Y=264-z,a=Math.abs(X),b=Math.abs(Y)
 switch(m){
 case 'lookout': return x>6.18&&x<9.21&&z>194.23&&z<195.63&&dist(x-7.427,z-193.994)>.73
 case 'winds':return dist(x-851.2,z+107.2)<15.97 && dist(x-859,z+107.2)>2.59
 case 'ambit':return dist(x-851.2,z+107.2)<15.17&&dist(x-851.2,z+107.2)>13.34
 case 'council':return dist(x-9.44,z-186.88)<5.47&&dist(x-9.44,z-186.88)>1.15&&z>186.46
 case 'roofs':return X>=30.14&&X<=37.92&&Y>-7.99&&Y<-.49
 case 'attic':return a<9.92&&b<3.19
 case 'study':case 'top':
  if(a>13.22||b>7.24||X>7.06&&Y>1.31&&X<12.5)return false
  if(b>1.19&&b<2.04&&Math.min(Math.abs(a-3.6),Math.abs(a-10.4))>.56)return false
  if(b>=1.55&&b<3.49&&Math.min(Math.abs(X-4.573),Math.abs(X+2.627),Math.abs(X+9.427),Math.abs(X-11.373))<.32)return false
  if(b>1.45&&Math.min(a,Math.abs(a-7))<.41&&Math.abs(b-4.76)>.55)return false
  if(m==='top')return !(Y>1.56&&X<-11.1||Y<-5.19&&Math.abs(a-3.54)<2.13)
  return !(X<-.34&&X>-6.7&&(Y>6.65||Y>4.44&&Y<6.37&&Math.abs(X+3.6)<1.9||Math.abs(Y-4.72)<.81&&Math.abs(Math.abs(X+3.6)-2.24)<.71)||Y>4.27&&Math.abs(X-3.43)<1.63||Y>5.74&&Math.abs(X-3.43)<2.69)
 case 'cellar':return (a<1.04&&Y>-11&&Y<-4||a<12.25&&b<5.24)&&dist(X,Y-3.59)>1.64
 }
 return false
}
function palace(){
 if(mode==='study')place(91)
 else if(mode==='top')place(92)
 else if(mode==='attic')place(86)
 else place(89)
}
function secret(){
 if(mode==='cellar'){place(86);return}
 if(dist(cam.position.x-491.2,cam.position.z-264)>34){place(86);toast('K u Prosperity otevře volitelný dějový vstup.');return}
 if(!confirm('Sestup do sklepa prozradí část děje Vločky v plamenech. Pokračovat?'))return
 activate('cellar');cam.position.set(491.2,highEye('cellar'),273.68);yaw=0;tilt=.098;look()
 name('Pod palácem','K vás vyvede před palác. Jde o rekonstrukci před požárem bez pevné datace.','Dějová vrstva · Vločka v plamenech')
}
let ambit=0
function shrine(x,z){
 const a=x-851.2,b=z+107.2,r=Math.hypot(a,b),t=Math.atan2(b,a),pi=Math.PI
 const frac=(v,n)=>Math.abs(v-Math.round(v/n)*n)
 const wedge=frac(t-pi/8,pi/4)
 if(r>15.12&&r*Math.cos(wedge)<25.31&&r*Math.sin(wedge)<2.78)return false
 if(r>15.91&&r<17.58&&r*Math.sin(frac(t-pi/24,pi/12))<.702)return false
 if(r>11.53&&r<13.18&&Math.min(Math.abs(a),Math.abs(b))>.842)return false
 if(r>10.15&&r<11.38&&wedge<.223)return false
 if(Math.hypot(a-7.8,b)<2.55)return false
 if(Math.hypot(r*Math.cos(wedge)-9.18,r*Math.sin(wedge))<1.014)return false
 return true
}
function floorOfWind(j){
 j=clamp(j,0,14)
 if(j===0){place(32);return}
 if(j===14){place(110);return}
 const p=cam.position
 let a=mode==='ambit'?Math.atan2(p.z+107.2,p.x-851.2):Math.PI/2
 ambit=j;activate('ambit')
 p.set(851.2+14.36*Math.cos(a),eye+5.3*j+.04,-107.2+14.36*Math.sin(a))
 yaw=-a;tilt=.063;look()
 name('Siaron • '+(j+1)+'. podlaží','Page Up a Page Down volí ochoz. O přejde do horní lodi.','Větrný ostrov · '+(5.3*j).toFixed(1).replace('.',',')+' m nad dlažbou')
 try{history.replaceState(null,'','#o'+(j+1))}catch(e){}
}
// Lokální souřadnice krámu v metrech. Levý bok má truhlíky nad chodníkem.
function fernWalk(x,z){
 const dx=x+4.2457,dz=z+287.18176
 if(Math.abs(dx)>10||Math.abs(dz)>10)return
 const c=Math.cos(.3157273464),s=Math.sin(.3157273464)
 const u=c*dx-s*dz,v=-s*dx-c*dz
 if(v>5.49||v< -6.85||u< -5.26||u>4.77)return
 if(v>=-5.5){
  if(u< -3.48||u>3.37||v>3.59)return false
  if(v< -4.58)return u>1.82&&u<3.03||u<.55&&u> -2.02
  if(v< -3.88&&((u>.55&&u<1.82)||u< -2.02||u>3.03))return false
  if(v< -.23&&v> -3.91)return u>1.68&&u<3.03
  return true
 }
 if(v> -6.6&&((u>1.82&&u<3.03)||(u> -2.02&&u<.55)))return true
 if(v> -6.82&&((u> -4.52&&u< -2.07)||(u>3.11&&u<4.64)))return false
 if(v> -5.8&&u>.61&&u<1.78)return false
}
function valid(x,z,m=mode){
 if(m==='boat'&&fleetReady&&fleetBlocks(x,z))return false
 if(m==='laguna')return laguna.valid(x,z)
 if(detailed&&m==='boat'&&market.blocksBoat(x,z))return false
 if(detailed&&m==='walk'){const ok=market.walk(x,z,dsOn);if(ok!=null)return ok}
 const pass=added.valid(x,z,m);if(pass!=null)return pass
 if(detailed&&m==='walk'){const ok=fernWalk(x,z);if(ok!==undefined)return ok}
 if(dsOn&&dsIn(x,z)){const ok=dPass(x,z,m);if(ok!=null)return ok}
 if(m==='apart'||m==='hlubina')return false
 if(pelPatra.includes(m)&&(pelUv(x,z)||pelPristan(x,z)))return pelValid(x,z,m)
 if(silPatra.includes(m)&&silUv(x,z))return silValid(x,z,m)
 if(rodPatra.includes(m)&&rodUv(x,z))return rodValid(x,z,m)
 if(skPatra.includes(m)&&skUv(x,z)){const sv=skValid(x,z,m);if(sv!==null)return sv}
 if(m==='walk'&&Math.hypot(x-851.2,z+107.2)<25.83)return shrine(x,z)
 if(!['walk','lower','boat','fly'].includes(m))return levelValid(x,z,m)
 if(m==='lower')return dist(x+617.6,z+515.2)<7.87&&dist(x+617.6,z+517.8)>2.58
 if(m==='fly')return Math.abs(x)<3350&&Math.abs(z)<3300
 const i=Math.round((x-D.left)*D.R),j=Math.round((z+D.top)*D.R)
 if(i<0||j<0||i>=D.W||j>=D.T)return false
 const t=j*D.W+i
 return !!((m==='boat'?sea:land)[t>>3]&(1<<(t&7)))
}
function point(x,z,m,limit=260){
 if(valid(x,z,m))return [x,z]
 for(let r=.36;r<limit;r+=.4)for(let k=0;k<69;k++){
  const a=k*2.399963,xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r
  if(valid(xx,zz,m)&&valid(xx+.23,zz,m)&&valid(xx-.23,zz,m))return [xx,zz]
 }
}
let orbitId=-1,tilt=0,yaw=0,frame=0,last=0,toastUntil=8500,drag=null,thumb=null,turnX=0,turnY=0,moved=0,lastDraw=0,lastMap=0,marks=[],selected=0,remember=null
const toast=(s,t=3900)=>{$('hint').textContent=s;$('hint').hidden=false;toastUntil=performance.now()+t}
function touch(){reflect=true;need=true}
function jump(){touch();renderer.shadowMap.needsUpdate=true;shadowPos.y=-500;moved=0}
function reset(){keys.clear();thumb=drag=null;turnX=turnY=0}
function look(){cam.rotation.set(tilt,yaw,0,'YXZ');touch()}
function name(n,txt,g){$('title').textContent=n;meta.textContent=txt;$('label').textContent=g}
function activate(m){
 portReset()
 navState(m);atlas.state(m)
 pelSet(m)
 endTour()
 reset();mode=m;control.enabled=m==='orbit';riding=m==='boat';$('hint').hidden=true
 for(const a of modes)$(a).classList.toggle('on',a===m)
 $('enter').innerHTML=m==='lower'?'Na břeh <kbd>E</kbd>':'Pod hladinu <kbd>E</kbd>'
 $('cross').hidden=m==='orbit';if(control.enabled&&document.pointerLockElement)document.exitPointerLock()
 delete $('enter').dataset.dsv
 if(water)water.visible=m!=='laguna'&&m!=='chodba'&&m!=='lower'&&m!=='cellar'
 jump()
}
function place(i,hash=true){
 if(!dsOn&&i>dsN&&i<dsN+DS.body.length&&!added.stops.includes(D.stops[i])&&D.stops[i]!==fernStop)dsSet(true)
 index=(i+stops.length)%stops.length
 const [title,desc,x,y,X,Y,z,ds,j]=stops[index],m=levelMode(j)
 activate(m);cam.position.set(x,highEye(m,-y,x),-y)
 yaw=Math.atan2(x-X,Y-y);tilt=clamp(Math.atan2(z-cam.position.y,dist(Y-y,X-x)),-.62,.65);look()
 name(title,desc,D.districts[ds]+' · '+(index+1)+' / '+stops.length)
 remember=cam.position.clone()
 if(hash)try{history.replaceState(null,'',stopHash(index))}catch(e){}
}
function relocate(x,z,m){
 if(m==='walk'&&mode==='lower'){place(18);return}
 const q=point(clamp(x,-907,910),clamp(z,-568,605),m,640)
 if(!q){
  const s=stops.map((s,i)=>[i,levelMode(s[8]),dist(s[2]-x,-s[3]-z)]).filter(s=>s[1]===m).sort((a,b)=>a[2]-b[2])[0]
  place(s[0]);return
 }
 activate(m);cam.position.set(q[0],m==='walk'?highEye(m,q[1],q[0]):1.48,q[1]);tilt=0;look()
 remember=cam.position.clone()
 describe()
}
function describe(){
 const [s,d]=stops.reduce((a,t)=>{const l=dist(cam.position.x-t[2],cam.position.z+t[3]);return l<a[1]?[t,l]:a},[null,1e9])
 name(s[0].replace(' · uvnitř',''),Math.round(d)+' m k zastávce · M otevře plán města',mode==='boat'?'Plavba po laguně':mode==='fly'?'Volný let':'V okolí · '+D.districts[s[7]])
}
function bird(i=0){
 if(!dsOn&&i>=dsV&&i<dsV+DS.views.length)dsSet(true)
 orbitId=((i%views.length)+views.length)%views.length
 const [title,A,B]=views[orbitId]
 activate('orbit');control.maxPolarAngle=(orbitId>=54||orbitId===46)?Math.PI*.98:Math.PI*.49995;control.target.copy(W(...B));cam.position.copy(W(...A))
 control.update();name(title,orbitId>=54&&orbitId<62?'Klikněte na místo v parku. O otevře horní loď, Page Up a Page Down volí ochoz.':'Kliknutím se přenesete na ulici nebo do pramice. Tažením otáčíte, kolečkem přibližujete.','Pohled '+(orbitId+1)+' / '+views.length)
 try{history.replaceState(null,'','#v'+(orbitId+1))}catch(e){}
}
function switchTo(m){
 if(m==='orbit'){if(!navBack())bird(mode==='orbit'?orbitId+1:0);return}
 let p=cam.position.clone()
 if(mode==='orbit'){p=control.target.clone();cam.rotation.reorder('YXZ');tilt=0;yaw=cam.rotation.y}
 if(mode==='fly'&&p.y>60){const dir=cam.getWorldDirection(V(0,0,0));if(dir.y<-.12)p.addScaledVector(dir,Math.min(3000,-p.y/dir.y))}
 if(m==='fly'){
  if(mode==='orbit'){tilt=clamp(cam.rotation.x,-1.34,.81)}
  activate('fly');cam.position.y=Math.max(2,cam.position.y);look();describe();toast('Mezerník stoupá · Ctrl klesá · Shift zrychluje');return
 }
 relocate(p.x,p.z,m)
}
function entrance(){
 if(shopAction()){visitShop();return}
 if(banka.near(cam.position,mode,dsOn&&detailed)){banka.open(show);return}
 if(mode==='laguna'){place(54);return}
 if(laguna.near(cam.position.x,cam.position.z,mode)){place(stops.indexOf(laguna.start));return}
 const a=added.action(cam.position.x,cam.position.z,mode)
 if(a){
  const [,m,x,z,dir,title,detail]=a
  if(!m){toast('Dojděte k jednomu z žebříků a stiskněte E.');return}
  activate(m);cam.position.set(x,highEye(m,z,x),z);yaw=dir;tilt=-.07;look()
  name(title,detail,'Erinská třída');toast(detail,2600);return
 }
 if(dsDoor())return;if(pelZvon())return;place(mode==='lower'?18:10)}
function advance(dt){
 if(krak.on){krak.tick(dt);return}
 if(inspected&&(turnX||turnY||['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown'].some(k=>keys.has(k))))clearWare(true)
 if(pelTick(dt))return
 if(walking){takeStep(dt);return}
 let u=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-turnY
 let v=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+turnX
 let h=(keys.has('Space')?1:0)-(keys.has('ControlLeft')||keys.has('ControlRight')?1:0)
 if(mode==='orbit'||(!u&&!v&&!h))return
 const boost=keys.has('ShiftLeft')||keys.has('ShiftRight'),fly=mode==='fly',speed=(fly?(boost?142:26):riding?(boost?13:4.7):boost?7.4:night?1.6:2.08)*dt/Math.max(1,dist(u,v))
 let x=(v*Math.cos(yaw)-u*Math.sin(yaw))*speed,z=(-v*Math.sin(yaw)-u*Math.cos(yaw))*speed,p=cam.position
 if(fly)p.y=clamp(p.y+speed*(h+u*Math.sin(tilt)),.34,3300)
 const n=Math.max(1,Math.ceil(dist(x,z)/.124));x/=n;z/=n
 for(let j=0;j<n;j++){
  if(detailed&&mode==='walk')market.approach(p,x,z,dsOn)
  if(valid(p.x+x,p.z)){p.x+=x;moved+=Math.abs(x)}
  if(valid(p.x,p.z+z)){p.z+=z;moved+=Math.abs(z)}
 }
 if(mode==='laguna')p.y=laguna.eye(p.x,p.z)
 if(mode==='roofs')p.y=highEye('roofs',p.z)
 const heightHere=detailed&&mode==='walk'?market.height(p.x,p.z,dsOn):null
 if(stairTilt!==null){
  if(heightHere==null||Math.abs(tilt-stairTilt)>.001||Math.abs(yaw-market.rooms[1].a+Math.PI/2)>.35)stairTilt=null
  else{
   tilt=stairTilt=.34*clamp((6.59-heightHere)/1.1,0,1);look()
   if(tilt===0)stairTilt=null
  }
 }
 if(heightHere!=null)p.y=heightHere
 else if(dsOn&&dsIn(p.x,p.z)&&['walk','hlubina','apart'].includes(mode))dStep(p)
 else if(pelPatra.includes(mode)&&(pelUv(p.x,p.z)||pelPristan(p.x,p.z)))p.y=pelEye(p.x,p.z,mode)
 else if(silPatra.includes(mode)&&silUv(p.x,p.z))silMove(p)
 else if(rodPatra.includes(mode)&&rodUv(p.x,p.z))rodMove(p)
 else skPohyb(p)
 if(moved>24&&modes.includes(mode)){moved=16;describe()}
 touch()
}
function mood(target){
 period=Number.isInteger(target)?target:(period+1)%3
 evening=period!==0;night=period===2
 if(!night&&rainy)drizzle(false)
 dark.value=evening?.945:0;glowNight.value=night?1:0
 $('nightBtn').innerHTML=['Den','Soumrak','Noc'][period]+' <kbd>N</kbd>'
 $('nightBtn').title='Přepnout na '+['soumrak','noc','den'][period]
 sun.color.setHex(evening?0xff9358:0xffe7c7);sun.intensity=evening?.46:1.16;ambi.intensity=evening?.315:.66
 ambi.color.setHex(evening?0x9ab3e4:0xd8eaff);ambi.groundColor.setHex(evening?0xb48683:0xf5c7a6)
 sunAxis.set(-.86,evening?.172:.71,-.31).normalize()
 if(night){
  sun.color.setRGB(.47,.69,1.);sun.intensity=.096
  ambi.color.setRGB(.37,.578,.943);ambi.groundColor.setRGB(.217,.261,.42);ambi.intensity=.112
  sunAxis.set(-.83,.63,-.44).normalize()
 }
 updateAction();jump()
}
function quality(t=(performanceMode+1)%3){
 performanceMode=t;postEnabled=!!(t&&renderer.capabilities.isWebGL2)
 $('hq').textContent=['Úsporná','Vyvážená','Jemná'][t]
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,[.75,1,1.57][t]))
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 sun.shadow.mapSize.setScalar([1024,2048,4096][t]);fit();jump()
}
function fit(){renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();touch()}
const flaskStop=DS.body.find(s=>s[0]==='Prasklá baňka')
const shops=[fernStop,flaskStop,DS.body.find(s=>s[0]==='U Mořského válečníka'),D.stops.find(s=>s[0]==='Hospa na pilotech')]
shops[2][6]=3.96
let mooring,inspected=null,cardRoom=null,stairTilt=null
const [, ,arms,inn]=shops
function shopAt(){
 if(!detailed||mode!=='walk')return null
 const {x,z}=cam.position,r=market.at(x,z,dsOn)
 if(!r)return null
 const [u,t]=r.local(x,z)
 if(r.k&&(t< -11.48||t>6.5||Math.abs(u)>3.55))return null
 if(!r.k&&(t< -4.25||t>6.32||Math.abs(u)>3.29))return null
 return {r,u,t}
}
function dock(){
 const r=market.rooms[1]
 mooring={pos:cam.position.clone(),yaw,tilt}
 activate('walk')
 cam.position.copy(r.world(0,-10.54,1.68-4.08))
 yaw=r.a-Math.PI/2;tilt=stairTilt=.34;look()
 remember=cam.position.clone()
 name(inn[0],'Vyjděte po schodech a projděte dveřmi. Na konci mola můžete znovu nastoupit.',D.districts[inn[7]])
}
function board(){
 if(!mooring||!valid(mooring.pos.x,mooring.pos.z,'boat')){place(stops.indexOf(inn));return}
 activate('boat');cam.position.copy(mooring.pos);yaw=mooring.yaw;tilt=mooring.tilt;look()
 remember=cam.position.clone();mooring=null
 name(inn[0],inn[1],D.districts[inn[7]])
}
function inspectWare(a,i){
 const [title,price,desc]=market.goods[a.r.k][2][i]
 const [point,size]=market.target(a.r,i)
 const delta=point.sub(cam.position)
 const previous=inspected?.previous||[yaw,tilt]
 yaw=Math.atan2(-delta.x,-delta.z)
 tilt=Math.atan2(delta.y,Math.hypot(delta.x,delta.z))
 const fov=clamp(360/Math.PI*Math.atan(.76*Math.max(size.y,size.x/cam.aspect)/delta.length()),29,76)
 inspected={i,fov,previous,r:a.r,pos:cam.position.clone(),yaw,tilt}
 $('wareName').textContent=title+' · '+price+' stř.'
 $('wareDesc').textContent='„'+desc+'“'
 $('ware').hidden=false
 look()
}
function clearWare(restore=false){
 if(restore&&inspected){[yaw,tilt]=inspected.previous;look()}
 inspected=null;$('ware').hidden=true
}
function shopAction(){
 const a=shopAt()
 if(inspected&&(!a||a.r!==inspected.r||cam.position.distanceTo(inspected.pos)>.06||
    Math.abs(yaw-inspected.yaw)+Math.abs(tilt-inspected.tilt)>.055))clearWare()
 if(!detailed)return ''
 if(mode==='boat'&&closeShop()===3)return 'Přistát'
 if(!a)return ''
 if(a.r.k&&a.t< -9.19)return 'Do pramice'
 if(a.t>1.3&&a.r.ready)return inspected?'Další zboží':'Prohlédnout'
 return a.r.k&&a.t< -2.4?'Ke schodům':'Ke dveřím'
}
function visitShop(){
 const a=shopAt()
 if(!a){dock();return}
 if(a.r.k&&a.t< -9.19){board();return}
 if(a.t>1.3&&a.r.ready){inspectWare(a,inspected?(inspected.i+1)%3:0);return}
 // Turn the player towards the door without moving or switching scenes.
 const d=a.r.world(0,a.t<0?.21:-1).sub(cam.position)
 yaw=Math.atan2(-d.x,-d.z);tilt=a.t< -2.46&&a.r.k?.32:0;look()
}
let downWare
canvas.addEventListener('pointerdown',e=>{downWare={x:e.clientX,y:e.clientY}})
canvas.addEventListener('click',e=>{
 const a=shopAt()
 if(!a||!a.r.ready||a.t<.62||modal()||!downWare||Math.hypot(e.clientX-downWare.x,e.clientY-downWare.y)>6)return
 const b=canvas.getBoundingClientRect(),locked=document.pointerLockElement===canvas
 const i=market.pick(a.r,cam,locked?0:2*(e.clientX-b.left)/b.width-1,locked?0:1-2*(e.clientY-b.top)/b.height)
 if(i>=0)inspectWare(a,i)
 else if(inspected){clearWare(true);touch()}
})
$('wareClose').onclick=()=>{clearWare(true);touch()}
$('shopVisit').onclick=entrance

const shopText=shops.map(s=>s[1])
const fullText=shopText.slice()
fullText[2]='Projděte z mola pod kotvou přímo k pultu. Klepněte na zboží nebo stiskněte E.'
fullText[3]='Přistaňte u mola, vyjděte po schodech a vejděte do krčmy. Přesná poloha je odhad.'
const shopButtons=[$('shopsPref'),$('shopsHere')]
function closeShop(){
 const p=cam.position
 if(mode==='boat'&&Math.hypot(p.x+78.4,p.z-416)<32)return 3
 if(mode!=='walk')return -1
 if(shopAt()?.r.k===1)return 3
 if(Math.hypot(p.x+4.25,p.z+287.18)<18)return 0
 if(dsOn&&Math.hypot(p.x+446,p.z+485.95)<8)return 1
 if(dsOn&&Math.hypot(p.x+446,p.z+446.1)<8)return 2
 return -1
}
function shopPref(on){
 const prev=shopAt()
 detailed=on
 try{localStorage.setItem('erin.shops',on?'detail':'simple')}catch{}
 for(const btn of shopButtons)btn.setAttribute('aria-checked',String(on))
 const i=closeShop()
 for(const [j,s] of shops.entries()){
  s[1]=on?fullText[j]:['Bylinářství na ostrově Okrąg. Přesná poloha je odhad.','Na tmavém štítu vyniká prasklé sklo.'][j]||shopText[j]
  if($('title').textContent===s[0])meta.textContent=s[1]
 }
 // Reposition only when the new wall, counter or pier obstructs this spot.
 if(!on&&prev?.r.k===1)board()
 else if(!on&&prev&&prev.t> -1.92)place(stops.indexOf(arms))
 else if(i>=0&&(!valid(cam.position.x,cam.position.z,mode)||
   (!on&&((i===1&&cam.position.x> -447.03)||(i===0&&fernWalk(cam.position.x,cam.position.z)===true)))))place(stops.indexOf(shops[i]))
 updateAction();jump()
}
for(const btn of shopButtons)btn.onclick=()=>shopPref(!detailed)
function updateAction(){
 const shopId=closeShop()
 if($('shopMode').hidden!==(shopId<0))$('shopMode').hidden=shopId<0
 const act=shopAction(),visit=act==='Přistát'||act==='Do pramice'||act==='Prohlédnout'||act==='Další zboží'
 if($('shopVisit').hidden===visit)$('shopVisit').hidden=!visit
 if(visit&&$('shopVisit').textContent!==act)$('shopVisit').textContent=act
 const a=shopAt(),inside=a&&a.t>.18?a.r:null
 if(inside!==cardRoom){
  if(inside)name(shops[inside.k+2][0],'Klepněte na zboží u pultu nebo použijte E.','Kupecká cesta · Interiér')
  else if(cardRoom&&a)name(shops[a.r.k+2][0],a.r.k?'Po schodech se vrátíte k pramici.':arms[1],D.districts[shops[a.r.k+2][7]])
  $('place').classList.toggle('shopInside',!!inside)
  cardRoom=inside
 }
 if(a&&!a.r.ready&&(a.r.loading||a.r.failed))meta.textContent=a.r.failed?'Místnost se nepodařilo načíst. Zkusíme to znovu.':'Připravuji místnost…'
 else if(meta.textContent.startsWith('Připravuji místnost')||meta.textContent.startsWith('Místnost se nepodařilo'))meta.textContent=inside?'Klepněte na zboží u pultu nebo použijte E.':a?shops[a.r.k+2][1]:stops[index]?.[1]||''
 const px=cam.position.x,pz=cam.position.z,under=dsOn&&dsIn(px,pz)&&cam.position.y<-.01
 const prompt=act?[act]:banka.near(cam.position,mode,dsOn&&detailed)?['Lektvary']:mode==='laguna'?['Do člunu']:laguna.near(px,pz,mode)?['Ke dnu']:added.action(px,pz,mode)
 if(prompt){
  const a=prompt[0]
  if($('enter').dataset.dsv!==a){$('enter').dataset.dsv=a;$('enter').innerHTML=a+' <kbd>E</kbd>'}
 }else if(dsOn&&dsIn(px,pz)&&mode!=='orbit'&&px> -573){
  let a=mode==='hlubina'?'Ke schodům':mode==='apart'?'Do taverny':dsInn(px,pz)?'Podvodní pokoj':'Pod hladinu'
  if($('enter').dataset.dsv!==a){$('enter').dataset.dsv=a;$('enter').innerHTML=a+' <kbd>E</kbd>'}
 }else if($('enter').dataset.dsv){delete $('enter').dataset.dsv;if(mode!=='lower')$('enter').innerHTML='Pod hladinu <kbd>E</kbd>'}
 if(under)town.fog.color.setHex(night?0x0b384d:0x237277)
 else if(mode==='lower'){town.fog.color.setHex(0x578984)}else if(night)town.fog.color.setRGB(.052,.098,.159);else town.fog.color.setHex(evening?0xb38a79:0xd5e3de)}
const map0=document.createElement('canvas'),mw=1960,mh=1300
map0.width=mw;map0.height=mh
const mapX=x=>980+x,mapY=y=>640-y
function polygon(c,ps,fill,stroke,width=1,open=false){
 c.beginPath();for(const [x,y] of ps)c.lineTo(mapX(x),mapY(y));if(!open)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function rect0(c,x,y,w,h,r,color){
 c.save();c.translate(mapX(x),mapY(y));c.rotate(-r);c.fillStyle=color;c.fillRect(-w/2,-h/2,w,h);c.restore()
}
function base(){
 const c=map0.getContext('2d');c.fillStyle='#153e4c';c.fillRect(0,0,mw,mh)
 for(let i=0;i<20;i++){c.fillStyle='#c1ffe111';c.fillRect(i*100-20,0,1,mh);c.fillRect(0,i*100-60,mw,1)}
 for(const [n,d,ps,holes] of D.isles){
  polygon(c,ps,['#e2af7a','#cbc69f','#ead6a4','#bb9373'][d],'#f4e3b2',1.7)
  for(const h of holes)polygon(c,h,'#153e4c')
 }
 for(const q of D.polder_edges)polygon(c,q,'#ae9068','#735242')
 for(const [x,y,w,d] of [[491.2,-264,28,16],[651.2,-174.4,32,23],[-347.2,-486.4,10.6,9.3],[-27.2,-473.6,19,15]])rect0(c,x,y,w,d,0,'#a13e26')
 for(const [t,w]of[[-20,12],[18,8],[26,8],[34,8],[44.5,9],[54,10]])rect0(c,491.2+t,-264,w,16,0,'#764c39')
 polygon(c,D.ferry,null,'#3fe8ee',3.3,true)
 for(const [x,y,w,d,a] of D.rows)rect0(c,x,y,w,d,a,'#69533e77')
 for(const [x,y,w,d,a] of [...D.piers,...D.bridges])rect0(c,x,y,w,d,a,'#deb575')
 for(const [x,y,w,d,a] of D.walls)rect0(c,x,y,w,4,a,'#864e38')
 for(const [n,x,y,w,d,a] of D.S){if(n.includes('Siaron'))dot(c,mapX(x),mapY(y),17,'#a13e26','#705032',1);else rect0(c,x,y,w,d,a,'#a13e26')}
 dsMap(c)
 for(const a of D.seaArc){polygon(c,a,null,'#9b6828',7,true);polygon(c,a,null,'#ffc549',3.3,true)}
 if(!$('trip').hidden){const r=D.routes[+$('route').value][3];polygon(c,r,null,'#053636',10,true);polygon(c,r,null,'#38f0bc',6,true)}
 c.fillStyle='#faeacd';c.font='30px Georgia';c.letterSpacing='4px'
 for(const [t,x,y] of [['OSTROVNÍ MĚSTO',129,107],['STARÉ MĚSTO',1454,1064],['NOVÉ MĚSTO',51,1067],['MOYMYROVO MĚSTO',618,1264]])c.fillText(t,x,y)
 c.letterSpacing='0px';c.font='25px Georgia';c.fillText('100 m',110,1203);c.fillRect(99,1218,100,4)
 c.fillText('S',1833,116);c.beginPath();c.moveTo(1840,136);c.lineTo(1826,198);c.lineTo(1840,186);c.lineTo(1854,198);c.fill()
}
function dot(c,x,y,r,fill,line,w){
 c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill();if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
}
function cursor(c,x,y,d){
 const v=cam.getWorldDirection(V(0,0,0));c.save();c.translate(x,y);c.rotate(Math.atan2(v.x,-v.z))
 c.beginPath();c.moveTo(0,-d);c.lineTo(d*.64,d*.75);c.lineTo(0,d*.39);c.lineTo(-d*.64,d*.75);c.closePath();c.fillStyle='#fb5539';c.fill();c.strokeStyle='#fff9dc';c.lineWidth=3.6;c.stroke();c.restore()
}
function inset(){
 const c=$('compass').getContext('2d'),p=cam.position
 const k=mode==='orbit'?.155:mode==='fly'?.45:1.69
 c.fillStyle='#163a45';c.fillRect(0,0,330,330)
 c.drawImage(map0,165-(980+(mode==='orbit'?control.target.x:p.x))*k,165-(640+(mode==='orbit'?control.target.z:p.z))*k,mw*k,mh*k)
 cursor(c,165,165,31);dot(c,165,23,20,'#0d2429')
 c.fillStyle='#fff2ca';c.font='bold 22px Segoe UI';c.textAlign='center';c.fillText('S',165,31)
}
function paintMap(){
 const c=$('chart').getContext('2d');c.drawImage(map0,0,0)
 marks=[]
 for(let i=0;i<stops.length;i++){
  const [n,d,X,Y,xx,yy,z,t,k]=stops[i]
  let x=mapX(X),y=mapY(Y)
  if(stops[i]===fernStop){dot(c,x,y,10,'#11645c','#ffc956',3);marks.push([i,x,y]);continue}
  if(i>=dsN){dot(c,x,y,5.8,'#085d67','#fff2c9',1.45);marks.push([i,x,y]);continue}
  if(i>=18+D.S.length||i===10)continue
  {dot(c,x,y,i<18?16:11,k===2?'#218aab':i<18?'#a7432d':'#103944','#fff1bb',2.4)
   if(i<18){c.textAlign='center';c.font='bold 20px Segoe UI';c.fillStyle='#fff4c9';c.fillText(i+1,x,y+7)}}
  marks.push([i,x,y])
 }
 const pos=mode==='orbit'?control.target:cam.position;cursor(c,mapX(pos.x),mapY(-pos.z),25);
}
function deaccent(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function choices(){
 const q=deaccent($('search').value);$('list').replaceChildren()
 stops.forEach(([n,d,x,y,u,v,z,g,k],i)=>{
  if(!deaccent(n+' '+D.districts[g]+' '+(i+1)).includes(q))return
  const b=document.createElement('button');b.innerHTML='<small>'+(k===2?'člun':k===-1?'sál':D.districts[g].split(' ')[0])+'</small>'+(i+1)+' · '+n
  b.title=d;b.dataset.id=i;b.onclick=()=>{$('map').close();place(i)}
  if(i===index)b.className='on';$('list').appendChild(b)
 })
}
function show(dialog){
 atlas.menu(false)
 reset();if(document.pointerLockElement)document.exitPointerLock()
 if(dialog.open){dialog.close();return}
 if(dialog===$('map')){$('search').value='';choices();paintMap()}
 else $('stat').textContent=gpu+' · '+frameStats[0].toLocaleString('cs')+' trojúhelníků · '+frameStats[1]+' volání'
 dialog.showModal();score?.level()
}
function chartPoint(e){
 const b=$('chart').getBoundingClientRect(),s=Math.min(b.width/mw,b.height/mh)
 const x=(e.clientX-b.left-(b.width-s*mw)/2)/s,y=(e.clientY-b.top-(b.height-s*mh)/2)/s
 return [x,y]
}
function nearestMark(x,y){return marks.filter(([i,a,b])=>dist(x-a,y-b)<22).sort((a,b)=>dist(x-a[1],y-a[2])-dist(x-b[1],y-b[2]))[0]}
$('chart').onclick=e=>{
 const [x,y]=chartPoint(e),hit=nearestMark(x,y)
 if(x<0||y<0||x>mw||y>mh)return
 $('map').close()
 if(hit){place(hit[0]);return}
 const a=x-980,b=y-640
 yaw=0;relocate(a,b,valid(a,b,'boat')&&!valid(a,b,'walk')?'boat':'walk')
}
$('chart').onmousemove=e=>{const hit=nearestMark(...chartPoint(e));$('chart').title=hit?stops[hit[0]][0]:'Přenést na místo'}
$('search').oninput=choices
$('search').onkeydown=e=>{if(e.key==='Enter')$('list').firstElementChild?.click()}
function next(d){mode==='orbit'?bird((orbitId+d+views.length)%views.length):place((index+d+stops.length)%stops.length)}
const vignettes=[
 ['Za světly krámků','Mořský oblouk','Pěšky','Nad hlavou se kroutí barevné trubice. Ze stínu stánků se ozývají struny.',7],
 ['Hudba na vodě','Vodní trh','Z člunu','Mezi vesly a koši se pohupují lucerny. Z člunů je slyšet hudba.',4],
 ['Pod dvojicí oblouků','Radniční kanál','Z člunu','Za přídí káně se otevře výhled na šestibokou věž a zlatou báň.',8],
 ['Tudy šla Danuta','Staré město','Pěší trasa · 95 m','Minete kašnu, palác a tři domy. Ve zkratce mezi mokrými zdmi uslyšíte vlastní kroky.',96],
 ['Za poslední lampou','Jižní nábřeží','Převoz','Převozník zamíří mezi plošiny. Na druhém břehu už smějí hořet jen svíčky a olej.',98],
 ['Zvony ve větru','Větrný ostrov','Pěší trasa · 67 m','Z parku ke sloupům Siaronova chrámu. Z otevřených ochozů se nese cinkání kovu.',10]
]
function eveningStop(j){
 if(j<0||j>=vignettes.length)return
 $('dusk').close()
 if(!night)mood(2)
 if(j===3||j===5){
  if(route||!$('trip').hidden)endTour()
  $('route').value=j===3?'12':'4';drive()
 }else{
  place(vignettes[j][4]-1)
  if(j===4)ferry()
 }
 try{history.replaceState(null,'','#s'+(j+1))}catch(e){}
}
for(const [i,[what,where,method,why]] of vignettes.entries()){
 const b=document.createElement('button')
 b.innerHTML='<small>0'+(i+1)+' · '+method+'</small><b>'+where+'</b><span>'+why+'</span>'
 b.onclick=()=>eveningStop(i);b.title=what;$('stories').append(b)
}
$('dusk').addEventListener('close',()=>score?.level())
function moments(){atlas.menu(false);reset();if(document.pointerLockElement)document.exitPointerLock();$('dusk').showModal();score?.level()}
const actions={nightTrips:moments,duskClose:()=>$('dusk').close(),rain:drizzle,sound:toggleSound,mix:toggleSound,mapBtn:()=>show($('map')),compass:()=>show($('map')),nightBtn:mood,hq:()=>quality(),prev:()=>next(-1),next:()=>next(1),enter:entrance,hide:()=>{document.body.classList.toggle('clean');atlas.menu(false);atlas.refresh()},help:()=>show($('guide')),close:()=>$('guide').close(),back:()=>$('map').close()}
for(const m of modes)actions[m]=()=>switchTo(m)
for(const [id,f] of Object.entries(actions))$(id).onclick=f
const shortcuts={KeyI:'nightTrips',KeyC:'rain',KeyM:'mapBtn',KeyN:'nightBtn',KeyB:'boat',KeyP:'walk',KeyV:'orbit',KeyH:'hide',KeyE:'enter',KeyF:'fly',KeyQ:'hq',Slash:'help',F1:'help',ArrowLeft:'prev',ArrowRight:'next'}
const modal=()=>banka.dialog.open||$('guide').open||$('map').open||$('dusk').open
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.target.tagName==='INPUT'||e.target===portMenu||krak.on)return
 if(banka.dialog.open)return
 if(inspected&&e.code==='Escape'){clearWare(true);touch();return}
 if(modal()){if(e.code==='KeyI'&&$('dusk').open)$('dusk').close();if(e.code==='KeyM'&&$('map').open)$('map').close();return}
 if(e.ctrlKey&&!['KeyW','KeyS','KeyA','KeyD','ControlLeft','ControlRight'].includes(e.code))return
 if(!e.repeat&&(e.key?.toLowerCase()==='z'||e.code==='KeyZ')){toggleSound();return}
 if(!e.repeat&&e.code==='KeyG'){
  if(!night||!postEnabled||cam.position.y>=470){toast('Jemnou záři lze měnit v noci pod 470 m při vyvážené nebo jemné kvalitě.');return}
  gentle=!gentle;touch();toast(gentle?'Jemná záře a barevná úprava':'Bez záře a barevné úpravy');return
 }
 if(!e.repeat&&e.code==='KeyO'){floorOfWind(mode==='winds'?0:14);return}
 if(e.code==='PageUp'||e.code==='PageDown'){
  e.preventDefault();if(!e.repeat)floorOfWind((mode==='ambit'?ambit:mode==='winds'?14:0)+(e.code==='PageUp'?1:-1));return
 }
 if(e.code==='KeyN'&&e.shiftKey&&mode==='orbit'){e.preventDefault();if(!e.repeat)atlas.toggle();return}
 if(!e.repeat&&e.code==='KeyX'){dsSet(!dsOn,true);return}
 if(!e.repeat&&e.code==='KeyR'){shareHere();return}
 if(!e.repeat&&e.code==='KeyJ'){place(mode==='lookout'?36:80);return}
 if(!e.repeat&&e.code==='KeyU'){palace();return}
 if(!e.repeat&&e.code==='KeyK'){secret();return}
 if(!e.repeat&&e.code==='KeyL'){ferry();return}
 if(e.code==='KeyT'){e.preventDefault();if(!e.repeat)routePanel();return}
 if(route&&e.code==='Space'){e.preventDefault();if(!e.repeat)pauseTour();return}
 if(route&&/^(Key[WASD]|ArrowUp|ArrowDown)/.test(e.code)){endTour();describe()}
 const a=shortcuts[e.code]
 if(a){e.preventDefault();if(!e.repeat)actions[a]();return}
 if(e.code==='KeyR'){place(index);return}
 if(/^(Key[WASD]|ArrowUp|ArrowDown|Shift|Space|Control)/.test(e.code)){e.preventDefault();keys.add(e.code);$('hint').hidden=true}
})
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',reset);addEventListener('resize',fit)
control.addEventListener('change',touch)
canvas.ondblclick=()=>{if(mode!=='orbit'&&performance.now()>navBlockUntil&&canvas.requestPointerLock)canvas.requestPointerLock()?.catch(()=>{})}
canvas.addEventListener('pointerdown',e=>{
 if(mode==='orbit')return
 canvas.setPointerCapture(e.pointerId)
 const d={x:e.clientX,y:e.clientY,id:e.pointerId}
 if(e.pointerType==='touch'&&d.x<innerWidth*.45)thumb=d
 else drag=d
})
function rotateLook(dx,dy){yaw-=dx*.0035;tilt=clamp(tilt-dy*.0034,-1.51,1.51);look()}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)rotateLook(e.movementX,e.movementY)})
canvas.addEventListener('pointermove',e=>{
 if(mode==='orbit'||document.pointerLockElement)return
 if(thumb?.id===e.pointerId){turnX=clamp((e.clientX-thumb.x)/55,-1,1);turnY=clamp((e.clientY-thumb.y)/55,-1,1)}
 if(drag?.id===e.pointerId){rotateLook(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}
})
function done(e){if(thumb?.id===e.pointerId){thumb=null;turnX=turnY=0}if(drag?.id===e.pointerId)drag=null}
canvas.addEventListener('pointerup',done);canvas.addEventListener('pointercancel',done);canvas.addEventListener('lostpointercapture',done)
function render(now){
 sampleGpu(now)
 requestAnimationFrame(render)
 const dt=Math.min(.16,(now-last)/1000);last=now
 if(modal()||document.hidden)return
 if(now>toastUntil)$('hint').hidden=true
 advance(dt)
 if(soundOn)score.field()
 if(need||now-lastDraw>(banka.near(cam.position,mode,dsOn&&detailed)?(slow?2100:40):slow?2100:rainy?35:riding?64:night?88:138)){
  clock.value=now/1000;wind(clock.value);draw();lastDraw=now;frame++
  if(now-lastMap>72){inset();lastMap=now}
 }
}
// Geometrii vytváří samostatné vlákno. Během načítání lze dál chodit po městě.
let krak={on:false},fleetReady=false,preview=-1,boarding=false,requestId=0
let belowDeck=()=>false,sampleGpu=()=>{},fleetLoad
const portMenu=$('flotila')
function portReset(){
 if(boarding||krak.on)return
 requestId++;preview=-1;if(fleetReady)$('board').hidden=true;portMenu.value=''
}
function startFleet(){
 if(fleetLoad)return fleetLoad
 fleetLoad=new Promise((resolve,reject)=>{
  const task=new Worker('js/dzunky-model.js?v=85bc8935db8d80')
  const result=[]
  const cancel=err=>{task.terminate();reject(err)}
  task.onerror=e=>cancel(new Error(e.message||'Sestavení lodí selhalo'))
  task.onmessageerror=()=>cancel(new Error('Data lodí nelze načíst'))
  task.onmessage=({data})=>{
   result[data.id]=data
   if(result.filter(Boolean).length===3){task.terminate();resolve(result)}
  }
  task.postMessage(erinShips.map(([,length,width])=>[length,width]))
 }).then(data=>{
  const fleet=installErinShips(data,{cam,canvas,town,gpu,display,getStats:()=>frameStats,valid,
   enter:()=>{
    boarding=true
    try{activate('fly');reset();if(document.pointerLockElement)document.exitPointerLock()}
    finally{boarding=false}
   },
   exit:portView,refresh:touch})
  krak=fleet.krak;belowDeck=fleet.belowDeck;sampleGpu=fleet.sampleGpu
  fleetReady=true;window.krak=krak;window.shipModels=fleet.ships;window.sarindarView=portView
  jump()
 }).catch(err=>{fleetLoad=null;console.error(err);throw err})
 return fleetLoad
}
function portView(i,room=null){
 if(krak.on)krak.leave(false)
 if(i===-1){bird(0);return}
 if(!Number.isInteger(i)||!erinShips[i])return
 if(!fleetReady){
  const token=++requestId
  toast('Připravuji sarindarské džunky…',15000)
  startFleet().then(()=>{if(token===requestId)portView(i,room)}).catch(()=>{
   if(token===requestId){portMenu.value='';toast('Lodě se nepodařilo načíst. Zkuste to znovu.',6000)}
  })
  return
 }
 const [t,l,b,x,z,r,[u,v,w],h,txt]=erinShips[i]
 if(inspected)clearWare(true)
 activate('orbit');orbitId=-1;control.maxPolarAngle=Math.PI*.49995
 control.target.set(i===2?803:x,h,i===2?109:z);cam.position.set(x+u,v,z+w)
 if(cam.aspect<1.38)cam.position.sub(control.target).multiplyScalar(1.38/cam.aspect).add(control.target)
 control.update();jump();name(t,txt,'Sarindarské džunky · '+l+' × '+b+' m')
 preview=i;portMenu.value='';krak.choose(i)
 const requested=Number.isInteger(room)&&krak.rooms[room]
 try{history.replaceState(null,'','#lod'+(i+1)+(requested?'-'+room:''))}catch(e){}
 if(requested)krak.go(room)
}
portMenu.onchange=()=>{
 const val=portMenu.value;portMenu.value='';portMenu.blur()
 if(val!=='')portView(Number(val))
}
function followShip(){
 const m=/^#lod([123])(?:-(\d{1,2}))?$/.exec(location.hash)
 if(!m)return false
 if(!fleetReady)place(0,false)
 portView(+m[1]-1,m[2]===undefined?null:+m[2])
 return true
}

function fleetBlocks(x,z){return erinShips.some(([,l,b,u,w,r])=>{
 const a=Math.abs((x-u)*Math.cos(r)-(z-w)*Math.sin(r)-(l===120?10:0)),c=Math.abs((x-u)*Math.sin(r)+(z-w)*Math.cos(r))
 return a<l/2+1&&c<b/2+1
})}

function portPosition(){
 const bottom=Math.ceil(document.querySelector('header').getBoundingClientRect().bottom)+8
 document.documentElement.style.setProperty('--port-top',bottom+'px')
}
new ResizeObserver(portPosition).observe(document.querySelector('header'))
portPosition()

function byHash(){
 if(followShip())return
 if(krak.on)krak.leave(false)
 portReset()

 if(location.hash==='#lektvary'){if(!detailed)shopPref(true);dsSet(true);place(stops.findIndex(s=>s[0]==='Prasklá baňka'),false);requestAnimationFrame(()=>banka.open(show));return}
 if(/^#dvojisvet[nd]?$/.test(location.hash)){dsSet(true);if(location.hash.endsWith('n'))mood(2);if(location.hash.endsWith('d'))mood(1);bird(dsV);return}
 if(/^#p[12]_/.test(location.hash)){
  dsSet(location.hash.startsWith('#p2_'))
  if(!restoreHere(location.hash.replace('#p2_','#p1_'))){place(0);toast('Pohled je mimo přístupné místo. Začínáme na Přístavním trhu.')}
  return
 }
 if(!location.hash){place(0);return}
 if(/n$/.test(location.hash))mood(2)
 if(/d$/.test(location.hash))mood(1)
 const tier=/^#o(\d+)/.exec(location.hash);if(tier){floorOfWind(+tier[1]-1);return}
 const st=/^#s([1-6])$/.exec(location.hash);if(st){eveningStop(+st[1]-1);return}
 const a=/^#([mv])(\d+)/.exec(location.hash)
 const extra=added.hashes.indexOf(location.hash.replace(/[nd]$/,''))
 if(extra>=0){place(stops.indexOf(added.stops[extra]),false);return}
 if(/^#kapradi[nd]?$/.test(location.hash)){place(stops.length-1,false);return}
 if(a&&a[1]==='v')bird(+a[2]-1)
 else if(a){const n=+a[2];if(!dsOn&&n>dsN&&n<=dsN+DS.body.length)dsSet(true);place(n-1,false)}
 else place(6,false)
}
banka.pick(canvas,()=>!modal()&&banka.near(cam.position,mode,dsOn&&detailed),show)
navEvents();prepareWalkers();base();quality(performanceMode);mood(0);shopPref(detailed);byHash();draw();inset();$('wait').hidden=true
if(!/^#lod[123]/.test(location.hash))toast(mode==='orbit'?'Kliknutím vyberte místo · tažením otočte pohled':dsOn?'Dvojí svět · X porovnáte s rokem 848 · K molům zahájí procházku':'WASD chůze · M plán · N čas · X Dvojí svět · Z zvuk',6500)
addEventListener('hashchange',byHash)
if(!fleetLoad){
 const prepare=()=>startFleet().catch(()=>{})
 if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:3500})
 else setTimeout(prepare,1400)
}
window.erin={stream:()=>streaming?city.stats():null,roofCount:added.roofCount,ds:()=>dsOn,addressHere,place,bird,valid,advance,quality,stops,mode:()=>mode,view:()=>[...cam.position.toArray(),yaw,tilt,index,mode,performanceMode],stats:()=>[...frameStats,frame,gpu],draw:()=>{jump();draw()},test:()=>stops.map(s=>valid(s[2],-s[3],levelMode(s[8])))}
Object.assign(window.erin,{sound:()=>score?.stats(),nightState:()=>[period,gentle,postEnabled,sources,rainy,lanterns.length],mood,checkTrails,trail:()=>[route?.[0],along,walking],point,relocate})
requestAnimationFrame(render)
})().catch(err=>{document.querySelector('#wait span').textContent='Načtení se nezdařilo. '+err.message;console.error(err)})

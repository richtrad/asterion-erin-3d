'use strict'
importScripts('three.js?v=ad182106a7bede')
function makeKraken({P,C,cube,rod,q,tri}){
 const levels=[-2.7,.2,3.1,6],masts=[-17.19,-10.17,-.45,9.315,17.145],sides=[-1,1]
 const blocks=levels.map(()=>[]),lights=[],log={},spans=[],doors=[],hatches=[]
 const pine=0xc4824c, ash=0xe0aa67, oak=0x875032, wood=0x995435, walnut=0x5d3225,beam=0x4b2a25,tar=0x251a20, gold=0xeda847,bronze=0xad672b,brass=0xffce70,rope=0xd6ac6a,
 iron=0x394251,steel=0x83a6ae, bone=0xffe6ae,red=0xb33326, plum=0x7d2229,blue=0x1e5460,teal=0x28867e,green=0x477040,clay=0xc55432,lit=0xfff29b,glow=0x67ffcc
 const fabrics=[blue,plum,teal,0xaf593a,0x405171,0x73764b], books=[red,blue,green,plum,0xb4703c,0x406474]
 let seed=1271,level=0,Y=levels[0],ox=0,oz=0,ax=1,az=0
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choose=a=>a[Math.floor(rnd()*a.length)]
 function mark(n){spans.push([P.length/3,n])}
 function count(n){log[n]=(log[n]||0)+1}
 function floor(i){level=i;Y=levels[i]}
 function orient(x,z,d,fn){
  const save=[ox,oz,ax,az],a=xyz([x,0,z]);ox=a[0];oz=a[2]
  const u=[1,0,-1,0][d],v=[0,1,0,-1][d];ax=save[2]*u-save[3]*v;az=save[3]*u+save[2]*v
  fn();[ox,oz,ax,az]=save
 }
 function xyz([x,y,z]){return [ox+ax*x-az*z,y+Y,oz+ax*z+az*x]}
 function box(x,y,z,l,h,w,c){
  if(l<=0||h<=0||w<=0)return
  cube(...xyz([x,y,z]),ax?l:w,h,ax?w:l,c)
 }
 function block(x,z,l,w){
  const [u,,v]=xyz([x,0,z]);blocks[level].push([u,v,(ax?l:w)/2,(ax?w:l)/2])
 }
 function line(a,b,r,c,n=5){rod(xyz(a),xyz(b),r,c,n)}
 function face(a,b,c,d,h){q(xyz(a),xyz(b),xyz(c),xyz(d),h)}
 function cap(x,y,z,r,c,n=10){
  const at=i=>xyz([x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)])
  for(let i=0;i<n;i++)tri(xyz([x,y,z]),at(i),at(i+1),c)
 }
 function round(x,y,z,r,h,c,n=10){line([x,y,z],[x,y+h,z],r,c,n);cap(x,y+h,z,r,c,n)}
 function arc(x,y,z,r,t,c,n=14,vertical=false){
  const p=i=>[x+Math.cos(i*2*Math.PI/n)*r,y+(vertical?Math.sin(i*2*Math.PI/n)*r:0),z+(vertical?0:Math.sin(i*2*Math.PI/n)*r)]
  for(let i=0;i<n;i++)line(p(i),p(i+1),t,c,4)
 }
 function lathe(x,y,z,p,n=10){
  const a=(i,j)=>[x+p[j][1]*Math.cos(i*2*Math.PI/n),y+p[j][0],z+p[j][1]*Math.sin(i*2*Math.PI/n)]
  for(let j=1;j<p.length;j++)for(let i=0;i<n;i++)face(a(i,j-1),a(i+1,j-1),a(i+1,j),a(i,j),p[j][2])
  cap(x,y+p.at(-1)[0],z,p.at(-1)[1],p.at(-1)[2],n)
 }
 function lamp(x,y,z,hang=true){
  count('lucerny')
  if(hang)line([x,y+.22,z],[x,2.77,z],.017,iron,4)
  lathe(x,y,z,[[-.235,.066],[-.17,.155,bronze],[.137,.155,lit],[.216,.056,bronze],[.246,.056,gold]],8)
  for(const s of sides)for(const t of sides)box(x+.108*s,y,z+.108*t,.019,.36,.019,walnut)
  for(const h of [-.16,.135])round(x,y+h,z,.169,.022,gold,8)
  lights.push(xyz([x,y,z]))
 }
 function crate(x,z,l=.88,y=0,h=l*.93,w=l){
  count('bedny');block(x,z,l,w)
  box(x,y+h/2,z,l,h,w,choose([wood,pine,oak]))
  for(const s of sides){
   for(const t of sides){
    box(x+s*(l/2-.044),y+h/2,z+t*w/2,.083,h,.064,walnut)
    box(x,y+h/2+s*(h/2-.04),z+t*w/2,l,.085,.064,walnut)
    box(x+t*l/2,y+h/2+s*(h/2-.04),z,.055,.085,w,walnut)
   }
   line([x-l*.45,y+.066,z+s*(w/2+.033)],[x+l*.45,y+h-.066,z+s*(w/2+.033)],.054,ash,4)
   box(x+s*l*.34,y+h+.013,z,.068,.04,w,walnut)
  }
 }
 function chest(x,z,l=1.05,w=.61){
  count('truhly');block(x,z,l,w)
  box(x,.268,z,l,.48,w,wood);box(x,.531,z,l+.032,.076,w+.04,pine)
  for(const s of sides){
   box(x+s*l*.34,.57,z,.065,.023,w+.04,iron)
   for(const t of sides)box(x+s*l*.34,.295,z+t*(w*.5+.013),.065,.53,.031,iron)
   box(x,.468,z+s*(w/2+.031),.103,.14,.025,gold)
  }
 }
 function barrel(x,z,y=0,r=.38){
  count('sudy');block(x,z,r*1.95,r*1.95)
  lathe(x,y,z,[[0,r*.81],[r*.4,r*.95,oak],[r*1.2,r,pine],[r*2,r*.95,wood],[r*2.4,r*.81,pine]],12)
  for(let d of [.24,.76,1.56,2.1])round(x,y+r*d,z,r*(d<.4||d>2?.939:1.021),r*.142,iron,12)
  cap(x,y+r*2.402,z,r*.7,ash,12)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;line([x+Math.cos(a)*r*.987,y+.76*r,z+Math.sin(a)*r*.987],[x+Math.cos(a)*r*.987,y+1.6*r,z+Math.sin(a)*r*.987],.012,walnut,3)}
 }
 function jar(x,y,z,c=green,s=1){
  count('lahve a flakony')
  lathe(x,y,z,[[0,.079*s],[.19*s,.083*s,c],[.245*s,.035*s,c],[.307*s,.032*s,c],[.331*s,.042*s,gold],[.352*s,.026*s,pine]],7)
  round(x,y+.07*s,z,.091*s,.07*s,bone,7)
 }
 function bowl(x,y,z,r=.136){lathe(x,y,z,[[0,r*.54],[r*.55,r,choose([teal,clay,bone])],[r*.59,r,gold],[r*.56,r*.85,0x6d3823]],9)}
 function mug(x,y,z){round(x,y,z,.075,.148,clay,8);cap(x,y+.15,z,.064,walnut,8);arc(x+.079,y+.075,z,.047,.012,bronze,7,true)}
 function cards(x,y,z){
  count('karty')
  for(let i=0;i<5;i++){
   let a=x+i*.097-.18,b=z+.07*Math.sin(i*4)
   box(a,y+.005,b,.075,.01,.117,bone);box(a,y+.012,b,.032,.006,.034,i%2?red:iron)
  }
  for(let i=0;i<7;i++)round(x-.2+rnd()*.4,y+.002,z+.158+rnd()*.067,.024,.016,gold,7)
 }
 function chart(x,y,z){
  box(x,y+.003,z,.86,.009,.52,bone)
  for(let s of sides)line([x+s*.43,y+.033,z-.26],[x+s*.43,y+.033,z+.26],.038,ash,7)
  for(let i=0;i<16;i++)box(x+(i-7.5)*.043,y+.009,z+.12*Math.sin(i*.65),.038,.006,.03+rnd()*.07,teal)
  arc(x+.195,y+.017,z-.135,.063,.008,red,9)
  round(x-.28,y+.01,z+.15,.069,.032,gold,12);cap(x-.28,y+.043,z+.15,.055,blue)
 }
 function table(x,z,l,w,h=.79){
  count('stoly');block(x,z,l,w)
  for(let i=-1;i<=1;i++)box(x,h-.055,z+w*i/3,l,.11,w/3-.009,i?pine:ash)
  for(const s of sides)for(const t of sides)box(x+s*(l/2-.105),(h-.068)/2,z+t*(w/2-.1),.115,h-.068,.115,walnut)
  box(x,.245,z,l-.12,.096,.09,oak)
 }
 function chair(x,z,d=0){
  count('židle')
  orient(x,z,d,()=>{
   block(0,0,.49,.5);box(0,.448,0,.52,.09,.49,pine)
   for(let s of sides)for(let t of sides)box(.2*s,t<0?.515:.219,.2*t,.065,t<0?1.03:.44,.065,oak)
   for(let h of [.72,.93])box(0,h,-.2,.46,.135,.064,wood)
   box(0,.51,0,.455,.072,.428,red)
  })
 }
 function bed(x,z,c,guest=false){
  const w=guest?1.48:.93
  block(x,z,2.06,w);box(x,.29,z,2.06,.36,w,oak);box(x,.496,z,1.98,.134,w-.04,bone)
  box(x+.275,.59,z,1.45,.09,w+.012,c);box(x-.68,.598,z,.406,.132,w*.73,0xffedcd)
  for(let s of sides){
   box(x+.68+s*.048,.639,z,.027,.014,w,gold)
   for(let t of sides){box(x+s,.417,z+t*w*.48,.105,.836,.105,walnut);round(x+s,.835,z+t*w*.48,.075,.076,gold,6)}
  }
  box(x-1,.64,z,.093,.52,w,wood);count('postele')
 }
 function wardrobe(x,z,d=0){
  orient(x,z,d,()=>{
   count('skříně');block(0,0,1.25,.56)
   box(0,1.03,0,1.25,2.04,.56,walnut)
   for(let s of sides){
    box(.302*s,1.01,.285,.571,1.87,.05,wood)
    for(let h of [.55,1.45])box(.302*s,h,.32,.44,.77,.024,oak)
    box(.069*s,1,.366,.057,.12,.06,gold)
    for(let h of [.24,1.71])box(.51*s,h,.34,.145,.05,.04,bronze)
   }
   box(0,2.04,0,1.35,.122,.65,pine)
  })
 }
 function shelf(x,z,d=0,type=0){
  orient(x,z,d,()=>{
   block(0,0,1.52,.38);box(0,1,-.158,1.52,2,.07,walnut)
   for(let s of sides)box(.722*s,1,0,.085,2,.4,oak)
   for(let i=0;i<5;i++){
    let h=.148+i*.44;box(0,h-.039,0,1.45,.073,.408,pine)
    if(i===4)break
    if(type)for(let j=-3;j<=3;j++)jar(j*.195,h,.05,choose(books),.56+rnd()*.47)
    else for(let j=-5;j<=5;j++){
     let t=.22+rnd()*.16,u=j*.117;box(u,h+t/2,.029,.109,t,.253,choose(books));box(u,h+t*.7,.16,.09,.017,.02,gold);count('knihy')
    }
   }
  })
 }
 function rug(x,z,l,w,c){
  box(x,.013,z,l,.018,w,c)
  for(let s of sides)for(let f of [.06,.126]){
   box(x+s*(l/2-f),.023,z,.03,.008,w-.1,gold)
   box(x,.023,z+s*(w/2-f),l-.1,.008,.03,ash)
  }
  for(let j=-2;j<=2;j++)for(let s of sides)for(let t of sides)line([x+j*l*.16,.028,z+s*.147],[x+j*l*.16+t*.127,.028,z],.016,ash,4)
 }

 // Dvacet popsaných míst na čtyřech úrovních
 const lines=[[-22.5,3.8],[-18.5,4.59],[-14,5.25],[-10,5.68],[-6,5.89],[-2.5,6],[1.6,6],[5.5,5.86],[9.3,5.51],[13.2,4.94],[17,4.21],[20,3.09],[22.5,1.9]]
 function half(x){for(let i=1;i<lines.length;i++){let [a,b]=lines[i-1],[u,v]=lines[i];if(x<=u)return b+(x-a)*(v-b)/(u-a)}return 1.9}
 const ranges=[[-15.1,19],[-18.1,21.5],[-22.5,22.5],[-18.45,-2.5]]
 const edge=(x,i)=>half(x)*[.751,.924,1,.922][i]
 const holes=[
  [1,-13.1,-.12,1,1.04,'Kajuta loďmistra'],[1,-8.92,0,1.36,1.3,'Zadní náklad'],[1,-5.22,0,1.35,1.3,'Náklad'],[1,-1.62,0,1.13,1.28,'Přední náklad'],[1,3.93,0,1.14,1.25,'Sprchy a zbrojmistr'],[1,7.2,0,1.13,1.22,'Zvířena'],[1,11,0,1.16,1.23,'Proviant'],
  [2,-4.18,-4.18,1.79,1.09,'Důstojnický sál'],[2,12.41,0,2.1,1.18,'Jídelna']]
 const frames=[[-4.8,-13.9,16.9,.45],[-2.7,-15.1,19,.751],[.2,-18.1,21.5,.924],[3.1,-22.5,22.5,1]]
 mark('Obšívka a kormidla')
 for(let f=0;f<3;f++){
  const pt=(t,u,s)=>{
   const [y,a,b,r]=frames[f].map((v,j)=>v+(frames[f+1][j]-v)*t)
   const x=a+u*(b-a)
   return [x,y,half(x)*r*s]
  }
  for(let n=0;n<11;n++){
   const a=n/11,b=(n+1)/11
   for(let s of sides){
    for(let i=0;i<32;i++){
     const l=i/32,r=(i+1)/32
     q(pt(a,l,s),pt(a,r,s),pt(b,r,s),pt(b,l,s),f===2&&n>=7?[plum,red,plum,gold][n-7]:choose([oak,walnut,wood]))
     rod(pt(b,l,s),pt(b,r,s),.017,beam,3)
    }
    const u=s<0?0:1;q(pt(a,u,-1),pt(a,u,1),pt(b,u,1),pt(b,u,-1),oak)
   }
  }
  for(let j=1;j<22;j++)for(let s of sides)rod(pt(0,j/22,s),pt(1,j/22,s),.129,beam,5)
 }
 cube(1.5,-4.8,0,30.8,.15,4.6,tar)
 for(let s of [-1,0,1]){
  cube(-18.45,-2.7,s*1.65,1.7,3.9,.19,oak)
  rod([-18.62,1.15,s*1.65],[-17.85,-4.78,s*1.65],.185,tar)
 }
 function hatch(i,x,z,l,w,label){
  const y=levels[i]
  for(let s of sides){
   cube(x+s*l/2,y+.045,z,.106,.12,w+.159,bronze)
   cube(x,y+.045,z+s*w/2,l,.12,.108,bronze)
   cube(x-l/2+.116,y-1.42,z+s*.404,.077,2.99,.076,oak)
  }
  for(let j=1;j<=10;j++)cube(x-l/2+.115,y-j*.268,z,.09,.07,.87,pine)
  if(i===1){
   for(let s of sides)cube(x,y+.01,z+s*w*.32,l-.12,.063,w*.28,wood)
   for(let a=-2;a<=2;a++)cube(x+a*l/6,y+.008,z,.035,.068,w-.09,iron)
  }
  hatches.push({i,x,z,l,w,label})
 }
 for(let i=0;i<=3;i++){
  floor(i);mark(['Nákladní podlaha','Spodní podlaha','Hlavní podlaha','Horní podlaha'][i])
  const [a,b]=ranges[i],pieces=lines.map(r=>r[0]).filter(x=>x>a&&x<b)
  const cuts=[a,b,...pieces,...holes.filter(h=>h[0]===i).flatMap(([,x,z,l])=>[x-l/2,x+l/2])].sort((a,b)=>a-b)
  for(let j=1;j<cuts.length;j++){
   const x=cuts[j-1],u=cuts[j],A=edge(x,i),B=edge(u,i)
   const hole=holes.find(([k,m,z,l])=>i===k&&Math.abs((x+u)/2-m)<l/2)
   let bands=hole?[[-9,hole[2]-hole[4]/2],[hole[2]+hole[4]/2,9]]:[[-9,9]]
   for(const [lo,hi] of bands){
    const zz=(v,t)=>Math.min(t,Math.max(-t,v))
    for(let m=-21;m<21;m++){
     let z=Math.max(lo,m*.3),w=Math.min(hi,(m+1)*.3)
     if(w<=z||z>=Math.max(A,B)||w<=-Math.max(A,B))continue
     const F=[x,0,zz(z,A)],G=[x,0,zz(w,A)],H=[u,0,zz(w,B)],I=[u,0,zz(z,B)]
     face(F,G,H,I,choose([0xae7044,0xba7944,0xc18950,0xb27849,0xa2663e]))
     if(z>-Math.min(A,B))line(F,I,.008,walnut,3)
    }
    face([x,-.114,zz(lo,A)],[x,-.114,zz(hi,A)],[u,-.114,zz(hi,B)],[u,-.114,zz(lo,B)],oak)
   }
  }
  for(let x=a+.7;x<b-.3;x+=1.88){
   if(!holes.some(([ii,m,z,l])=>i===ii&&Math.abs(x-m)<l/2+.1))box(x,-.171,0,.179,.235,edge(x,i)*2-.17,beam)
  }
  for(let h of holes)if(h[0]===i)hatch(...h)
  for(let x of masts)if(x>a&&x<b){
   round(x,0,0,.244,.24,walnut)
   round(x,.205,0,.255,.057,bronze)
   if(i<2||i===2&&x< -2.5)round(x,.2,0,.185,2.71,wood)
   block(x,0,.44,.44)
  }
 }
 // Přepážky, rámy a světlíky
 function wall(x,z,l,d,port=0){
  orient(x,z,d,()=>{
   for(let s of sides){
    let w=(l-port)*.5
    block(s*(port+w)*.5,0,w,.114)
    for(let j=0;j<12;j++)box(s*(port+w)*.5,.114+j*.23,0,w,.231,.11,j%3?oak:0x794329)
    for(let h of [.12,1.04,2.58])box(s*(port+w)*.5,h,0,w,.106,.157,h===1.04?pine:beam)
    for(let u of [l*.5,port/2])box(s*u,1.369,0,.124,2.738,.19,walnut)
    if(port)box(s*port/2,1.104,0,.076,2.2,.212,bronze)
   }
   if(port){box(0,2.443,0,port,.636,.146,beam);box(0,2.116,0,port+.28,.068,.207,ash)}
  })
 }
 function windowAt(x,z,d){
  orient(x,z,d,()=>{
   box(0,1.55,0,1.34,.885,.11,beam)
   box(0,1.55,.069,1.18,.717,.038,0xaee2d6)
   for(let u=-2;u<=2;u++)box(u*.203,1.55,.098,.035,.763,.035,oak)
   for(let u of [-1,1])box(0,1.55+u*.129,.098,1.22,.035,.035,oak)
   box(0,1.1,.07,1.46,.096,.32,pine)
  })
 }
 function rail(x1,z1,x2,z2){
  const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/1.44)
  for(let j=0;j<=n;j++){
   const x=x1+(x2-x1)*j/n,z=z1+(z2-z1)*j/n
   box(x,.49,z,.102,.98,.102,walnut);round(x,.96,z,.073,.085,gold,6)
  }
  for(const [h,r,c] of [[.13,.124,plum],[.42,.056,wood],[.86,.078,oak],[.928,.026,gold]])line([x1,h,z1],[x2,h,z2],r,c,5)
 }
 floor(2);mark('Kajuty a důstojnická chodba')
 for(const s of sides){
  for(const x of [-18.45,-14,-10,-6,-2.5]){
   const w=edge(x,3)
   wall(x,s*(w+1.01)/2,w-1.01,1,s<0&&x===-10?1.06:0)
  }
  for(const [a,b] of [[-18.45,-14],[-14,-10],[-10,-6],[-6,-2.5]]){
   const x=(a+b)/2
   wall(x,s*1.01,b-a,0,1.19)
   for(let i=0;i<13;i++){
    let h=i*.218
    face([a,h,s*edge(a,3)],[b,h,s*edge(b,3)],[b,h+.24,s*edge(b,3)],[a,h+.24,s*edge(a,3)],i%2?plum:0x933829)
   }
   for(let j=0;j<=6;j++){
    let u=a+(b-a)*j/6
    box(u,1.4,s*edge(u,3),.083,2.86,.097,walnut)
   }
   for(let h of [.09,.91,2.16,2.72])line([a,h,s*edge(a,3)],[b,h,s*edge(b,3)],.055,gold)
   windowAt(x,s*(edge(x,3)-.14),s===1?2:0);windowAt(x,s*(edge(x,3)+.14),s===1?0:2)
   lamp(x,2.19,s*2.85)
  }
 }
 for(const x of [-18.45,-2.5])wall(x,0,2.02,1,1.26)
 for(let x of [-15.5,-8,-3.3])lamp(x,2.32,0)
 rug(-10.52,0,15.46,1.49,plum)
 function arms(x,z,d){
  orient(x,z,d,()=>{
   count('stojany zbraní');block(0,0,1.61,.3)
   for(let k of [-1,1])box(.79*k,1,0,.12,2,.19,walnut)
   for(let h of [.16,1.22])box(0,h,0,1.6,.12,.14,pine)
   for(let j=-3;j<=3;j++){
    let u=j*.195;box(u,1.05,.116,.048,1.86,.047,wood)
    box(u,1.77,.122,.091,.47,.066,steel);box(u,1.49,.12,.16,.047,.09,bronze)
   }
  })
 }
 bed(-16.43,-3.09,blue,true);table(-17.85,-1.87,.76,1.04);mug(-17.9,.79,-1.89);chair(-17.08,-1.88,1);rug(-15.53,-1.8,1.6,1.19,red)
 bed(-12.2,-3.64,red,true);wardrobe(-13.54,-2.08,3);chest(-11.11,-1.55)
 rug(-12,-2.26,2,1.32,blue)
 shelf(-9.57,-3.72,3);shelf(-6.43,-3.7,1);table(-8,-3.49,1.97,.965);chart(-8,.79,-3.5);chair(-8,-2.56,2);jar(-8.76,.79,-3.61);mug(-7.35,.79,-3.34)
 arms(-5.65,-2.48,3);arms(-2.87,-2.37,1);chest(-4.83,-1.48)
 bed(-16.76,3.15,teal);chest(-15.02,2.75);wardrobe(-17.99,2.03,3)
 bed(-12.17,3.86,plum);wardrobe(-13.55,2.3,3);chest(-11.29,1.5)
 wardrobe(-9.52,2.98,3);wardrobe(-6.44,2.98,1);chest(-8,4.38)
 bed(-4.36,4.51,bone);shelf(-5.62,2.33,3,1);table(-3.13,2.22,.81,1.47);for(let i=0;i<6;i++)jar(-3.32+.34*(i%2),.79,1.75+Math.floor(i/2)*.35,choose(books),.86)
 bowl(-3.18,.79,2.8)
 // Štěrbina za lůžkem je zakrytá, otevře se akcí průchodu
 box(-3.06,.08,4.74,.673,.118,.89,wood);box(-3.06,.145,4.74,.12,.023,.18,bronze)
 for(let s of sides){chair(-20.2,s*1.93,s>0?2:0);rail(-22.45,s*3.79,-18.46,s*4.59)}
 rail(-22.45,-3.79,-22.45,3.79)
 for(let s of [-1,0,1])line([-21.2,1.31,0],[-21.2+.49*Math.cos(s*2.1),0,.49*Math.sin(s*2.1)],.057,wood)
 line([-21.95,1.61,0],[-20.74,1.22,0],.088,bronze,10);line([-21.98,1.61,0],[-21.61,1.49,0],.127,gold,10)
 block(-21.18,0,.61,.71)

 floor(1);mark('Důstojnický sál')
 wall(-2.51,0,11.02,1);wall(9.315,0,10.25,1,1.66)
 for(let x of [-16,-12,-8,-4])lamp(x,2.24,0)
 for(let z of [-1.4,1.4])windowAt(-17.88,z,3)
 for(let x of [-13,-11.41,-9.82,-8.23])shelf(x,4.35,2)
 shelf(-3.01,2.9,1);shelf(-3.01,-2.61,1)
 function feast(x,z,l){
  table(x,z,l,1.14)
  for(const s of sides)for(let i=0;i<Math.floor(l/.84);i++){
   const a=x-l/2+.49+i*.862
   chair(a,z+s*.977,s===1?2:0);bowl(a,.79,z+s*.34);mug(a+.19,.79,z+s*.27)
  }
  for(let i=0;i<l-1;i+=1.17){jar(x-l/2+.55+i,.79,z,choose(books));bowl(x-l/2+.92+i,.79,z,.178)}
 }
 feast(-11.15,-2.82,5.63);table(-6.48,2.84,3.54,1.08);chart(-6.83,.79,2.83);chair(-6.66,1.95);jar(-5.3,.79,2.55);lamp(-6.03,1.032,2.93,false);rug(-6.26,2.87,4.4,2.72,blue)
 for(let x of [-12.72,-9.96,-6.47])lamp(x,2.16,-2.78)
 barrel(-16.12,2.7);barrel(-15.27,2.83);chest(-15.85,-2.4)
 mark('Ubikace posádky')
 function hammock(x,z,d,idx){
  orient(x,z,d,()=>{
   block(0,0,2.133,.664)
   for(let s of sides)box(s*1.065,1.355,0,.069,2.71,.075,walnut)
   for(let m=0;m<2;m++){
    const c=choose([0xd1bb87,0xb49769,0xb6734a,0xe2c089,0x538988,0x68828c]),h=m*1.01+.44
    function sag(i,j){
     const u=i/5,w=.365*(1-.82*u**6)
     return [u,h+.389*u*u+.135*j*j*(1-u*u),j*w]
    }
    for(let i=-5;i<5;i++){
     for(let j=-2;j<2;j++)face(sag(i,j/2),sag(i+1,j/2),sag(i+1,(j+1)/2),sag(i,(j+1)/2),c)
     for(let s of sides)line(sag(i,s),sag(i+1,s),.015,rope,3)
    }
    for(let s of sides)line(sag(5*s,0),[s*1.063,h+.58,0],.025,ash,4)
    line([-.52,h+.157,-.222],[-.52,h+.157,.222],.098,choose(fabrics),7)
    count('závěsná lůžka')
   }
  })
 }
 for(let s of sides){
  for(let j=0;j<10;j++){
   let x=-1.82+j*1.12
   hammock(x,s*3.897,1,j)
   chest(x,s*2.39,.915,.56)
   if(j%3===0)cards(x,.585,s*2.39)
   if(j%3===1){mug(x,.585,s*2.39);bowl(x+.242,.585,s*2.37)}
   if(j%3===2)jar(x,.585,s*2.38,green)
  }
  for(let j=0;j<5;j++)hammock(-1.24+j*2.153,s*1.078,0,j)
  for(let u of [-1.38,1.2,3.91,6.51,8.52])lamp(u,2.194,s*1.89)
  for(let j=0;j<66;j++){
   let x=-2.3+j*.17,t=a=>[a,2.38+.192*Math.cos((a+2.3)*2.34),1.53*s]
   line(t(x),t(x+.17),.019,rope,3)
   const [u,h,v]=t(x)
   for(let k of [-1,1])face([u,h,v],[u+.034*k,h-.068,v+.078*k],[u+.129*k,h-.115,v+.089*k],[u+.078*k,h-.021,v+.024*k],j%4===0?glow:choose([green,teal,0x9ca44e]))
   if(j%4===0)round(u,h-.127,v,.037,.089,glow,6)
  }
 }
 mark('Jídelna a kuchyně')
 for(let s of sides){
  for(let x of [10.26,12.12,13.97]){
   table(x,s*2.55,.755,2.4)
   for(let r of sides)table(x+.623*r,s*2.55,.291,2.25,.464)
   for(let k=-1;k<=1;k++){bowl(x,.79,s*2.55+k*.664);mug(x+.175,.79,s*2.55+k*.664+.19)}
  }
  lamp(12,2.14,s*2.66);shelf(16.49,s*2.05,1,1)
 }
 box(15.91,.488,0,.937,.976,1.322,iron);block(15.91,0,.94,1.33)
 box(15.43,.44,0,.023,.34,.683,lit);for(let z of [-.24,0,.24])box(15.41,.44,z,.052,.382,.036,tar)
 round(15.91,.978,0,.37,.325,iron);arc(15.91,1.31,0,.36,.038,bronze);cap(15.91,1.315,0,.329,0xba6620)
 round(16.18,1.28,.413,.136,1.49,tar);lamp(14.46,2.16,0)
 wall(17.16,0,7.56,1,1.24);lamp(18,2,0)
 for(let s of sides)for(let x of [18.1,19.1,20.1]){box(x,.32,s*1.578,.96,.634,.734,pine);round(x,.64,s*1.578,.225,.019,tar);block(x,s*1.578,.96,.74)}
 floor(0);mark('Kajuta loďmistra a náklad')
 for(let x of [-12,-8,-4,1.45,5.46,9.3])wall(x,0,2*edge(x,0)-.03,1)
 bed(-13.61,1.79,blue);bed(-13.61,-1.79,plum);lamp(-13.77,2.18,0);chest(-14.35,0)
 for(let a of [-10,-6,-1.25]){
  for(let s of sides)for(let k=-1;k<=1;k++){
   let x=a+k*1.02,z=s*2.639
   if((k===0&&s===1)||a===-6&&k<0){barrel(x,z);barrel(x,z-s*.8);continue}
   crate(x,z,.94);if(k!==0)crate(x,z,.829,.887)
   if(k===1)crate(x,z-s*1.116,.924)
  }
  lamp(a,2.08,.56)
 }
 mark('Sprchy a kajuta zbrojmistra')
 wall(3.43,1.18,3.996,0,1.127)
 bed(3.41,3.49,teal);arms(1.81,2.289,3);lamp(3.49,2.18,2.34)
 for(let x of [2.26,3.5,4.69]){
  line([x,.07,-3.39],[x,2.26,-3.39],.035,bronze)
  line([x,2.26,-3.39],[x,2.26,-2.669],.039,bronze)
  round(x,2.14,-2.665,.133,.125,bronze)
  for(let j=-3;j<=3;j++)box(x,.072,-2.66+j*.143,1.064,.117,.11,ash)
  box(x-.565,.94,-2.622,.05,1.865,1.526,teal);block(x-.565,-2.622,.05,1.526)
 }
 lamp(2.84,2.21,-.91)
 mark('Zvěřinec a proviant')
 function goat(x,z,d,c){
  orient(x,z,d,()=>{
   count('kozy');block(0,0,1.02,.459)
   box(0,.543,0,.849,.398,.322,c)
   for(let s of sides)for(let t of sides){
    line([s*.299,.469,t*.113],[s*.337,.069,t*.142],.052,c)
    box(s*.337,.069,t*.142,.106,.114,.103,tar)
   }
   line([.296,.579,0],[.44,.89,0],.135,c,7)
   box(.5,.902,0,.334,.222,.242,c);box(.658,.861,0,.107,.099,.156,walnut)
   for(let t of sides){
    box(.535,.936,.124*t,.045,.054,.03,tar)
    line([.381,1,.065*t],[.296,1.206,.124*t],.039,ash)
    line([.296,1.206,.124*t],[.206,1.217,.156*t],.023,bone)
    line([.44,.91,.08*t],[.362,.866,.24*t],.052,c)
   }
   line([-.398,.637,0],[-.52,.804,0],.044,c)
  })
 }
 for(let s of sides){
  for(let x of [6.36,8.12])goat(x,s*2.65,s>0?3:1,x<7?bone:ash)
  for(let h of [.31,.65,.95])box(7.375,h,s*1.71,3.8,.089,.092,oak)
  for(let x of [5.82,6.92,8,9.1])box(x,.536,s*1.71,.099,1.07,.116,wood)
  block(7.375,s*1.71,3.83,.1)
  for(let i=0;i<12;i++){
   let x=5.91+i*.272;box(x,.1,s*(2.68+rnd()*.49),.246,.16,.99,choose([ash,rope,pine]))
  }
  for(let x of [10.12,11.15,12.18,13.21,14.24]){
   barrel(x,s*2.54);barrel(x,s*1.68);if(x<13)barrel(x,s*2.08,.92)
  }
  shelf(15.37,s*1.68,1,1)
 }
 lamp(7.39,2.08,0);lamp(12.37,2.15,0);crate(16.71,0);crate(17.73,0)

 function ballista(x,z,s,heavy=false){
  count(heavy?'palintonomy':'balisty')
  orient(x,z,s>0?1:3,()=>{
   block(0,0,.81,.82);round(0,0,0,.377,.221,walnut);round(0,.222,0,.135,.53,iron)
   box(0,.786,0,1.52,.153,.245,oak);box(.028,.878,0,1.439,.049,.043,steel)
   for(let j of sides){
    box(.32,.844,j*.151,.212,.412,.153,bronze)
    line([.324,.901,j*.139],[-.045,.95,j*.733],.056,heavy?iron:ash)
    line([-.045,.95,j*.733],[-.51,.91,0],.017,rope)
    line([.173,.69,0],[-.205,.228,j*.242],.047,wood)
   }
   if(heavy)box(-.599,.82,0,.256,.324,.419,iron)
  })
 }
 floor(2);mark('Hlavní paluba a nákladní jeřáby')
 for(const s of sides){
  for(let i=5;i<lines.length-1;i++)rail(lines[i][0],s*lines[i][1],lines[i+1][0],s*lines[i+1][1])
  for(let x of [1.71,4.1,7.44,10.59,13.2,15.92,18.13])ballista(x,s*(half(x)-.85),s)
  box(-.42,.022,s*6.549,2.025,.244,1.182,oak)
  for(let j=0;j<10;j++)box(-2.482+j*.23,.145+j*.29,s*4.344,.238,.29,.947,pine)
  block(-1.436,s*4.344,2.31,.951)
  round(-.36,0,s*2.88,.153,4.42,wood);block(-.36,s*2.88,.33,.31)
  line([-.36,3.8,2.78*s],[-.36,5.1,s*7.135],.117,oak)
  line([-.36,2.9,2.88*s],[-.36,4.81,s*6.2],.092,pine)
  line([-.36,5.12,s*7.135],[-.42,8,0],.039,rope)
  line([-.36,5.12,s*7.135],[-.36,1.53,s*7.135],.035,rope)
  arc(-.36,1.4,s*7.135,.121,.037,iron,10,true)
  for(let x of [2.26,7.08]){box(x,1.46,s*2.45,.17,2.92,.17,walnut);block(x,s*2.45,.18,.18)}
  for(let x of [3.18,4.19,5.21,6.21])crate(x,s*1.714,.89)
  for(let x of [4.1,5.09])crate(x,s*1.714,.756,.835)
  barrel(8.11,s*2.271)
  for(let i=0;i<8;i++){
   let t=i/8,u=(i+1)/8
   const pt=(a,x)=>[x,3.519-.512*a+.11*Math.sin(6.28*a),a*2.711*s]
   face(pt(t,1.988),pt(u,1.988),pt(u,7.37),pt(t,7.37),i%2?plum:red)
   line(pt(t,1.988),pt(u,1.988),.044,gold)
  }
  for(let j=0;j<4;j++)arc(14.98,.039+j*.064,s*1.94,.403-j*.055,.034,rope,14)
 }
 rail(22.5,-1.89,22.5,1.89)
 floor(3);mark('Velitelská paluba')
 for(let s of sides){
  for(let j=1;j<5;j++)rail(lines[j][0],s*edge(lines[j][0],3),lines[j+1][0],s*edge(lines[j+1][0],3))
  for(let x of [-16.41,-13.21,-10.51,-7.664,-4.53])ballista(x,(edge(x,3)-.919)*s,s,x> -12)
  // Oba uložené čluny
  for(let t of sides){
   const boat=(i,v)=>[-5.734+i*.48,.18+v*.54+.184*(i/5)**4,1.094*s+t*(.56+.25*v)*(1-.946*(i/5)**2)]
   for(let i=-5;i<5;i++){
    face(boat(i,0),boat(i+1,0),boat(i+1,1),boat(i,1),i%2?oak:wood)
    line(boat(i,1),boat(i+1,1),.061,ash)
    if(i%2===0)box(-5.734+i*.48,.589,1.094*s,.22,.102,1.29*(1-(i/5)**2),pine)
   }
  }
  block(-5.734,1.094*s,4.49,1.491)
 }
 rail(-18.45,-4.23,-18.45,4.23);rail(-2.5,-5.51,-2.5,5.51)
 box(-15.51,.556,0,.31,1.117,.278,walnut)
 arc(-15.51,1.24,0,.565,.061,oak,20,true);arc(-15.51,1.24,0,.46,.026,gold,20,true)
 for(let i=0;i<8;i++)line([-15.51,1.24,0],[-15.51+.693*Math.cos(i*.785398),1.24+.693*Math.sin(i*.785398),0],.037,wood)
 block(-15.51,0,1.33,.36)
 // Stupně, úvazy, žebříky a lana
 for(let x of [-17.19,-10.17,-.45,9.315,17.145]){
  const y=x<-2.5?6:3.1,h=x<-2.5?5.8:4
  for(let j=0;j<7;j++)rod([x,y+.19+j*.073,0],[x,y+.25+j*.073,0],.204,rope,10)
  for(let s of sides){
   let F=(a,t)=>[x+t*(1-a*.79),y+h*a,s*(half(x)-.2)*(1-a*.94)]
   for(let t of [-.61,.61])rod(F(0,t),F(1,t),.024,cordColor(),4)
   for(let i=1;i<16;i++)rod(F(i/16,-.61),F(i/16,.61),.021,rope,4)
  }
 }
 function cordColor(){return 0x493128}
  // Drobné osobní vybavení. Obrázky se skládají z barevných dřevěných intarzií.
 function seascape(x,z,d){
  orient(x,z,d,()=>{
   count('obrazy')
   box(0,1.66,0,1.263,.911,.073,walnut)
   box(0,1.66,.044,1.189,.837,.027,gold)
   box(0,1.66,.067,1.114,.765,.029,0x356572)
   box(0,1.464,.093,1.106,.36,.021,0x144050)
   for(let j=0;j<15;j++){
    const u=(j-7)*.022,t=Math.sqrt(.163**2-u*u)
    box(u+.31,1.827,.096,.023,2*t,.021,0xfbb859)
   }
   for(let i=0;i<16;i++)box(.79*rnd()-.412,1.33+rnd()*.228,.11,.08+rnd()*.168,.013,.008,choose([0x4c8792,teal,0xb49656]))
   for(let i=0;i<3;i++){
    let u=-.329+.169*i;box(u,1.728,.11,.014,.421,.024,oak)
    for(let n=0;n<6;n++)box(u+.008*n,1.66+.043*n,.133,.143-.011*n,.038,.023,i===1?red:ash)
   }
   for(let j=0;j<4;j++)box(-.142,1.59-.023*j,.133,.64-j*.056,.026,.023,0x56222a)
  })
 }
 function herbs(x,z,h){
  count('svazky bylin')
  line([x,2.696,z],[x,h,z],.011,rope,3)
  for(let j=0;j<10;j++){
   let t=j*2.4,r=.09+rnd()*.16,b=h-.23-rnd()*.28
   const u=x+Math.sin(t)*r,v=z+Math.cos(t)*r
   line([x,h,z],[u,b,v],.009,green,3)
   for(let k of [-1,1])face([u,b,v],[u+k*.042,b+.08,v-.039],[x,h-.107,z],[u-k*.024,b+.127,v+.053],choose([green,0x899045,0x659667]))
   if(j%2===0)round(u,b,v,.028,.083,choose([0xdd8655,0xffcb53,0xb98abd]),5)
  }
  round(x,h-.087,z,.047,.052,rope,6)
 }
 function writing(x,y,z){
  box(x,y+.017,z,.273,.024,.211,blue)
  box(x,y+.038,z,.255,.027,.207,bone)
  for(let i=-3;i<=3;i++)box(x,y+.053,z+i*.021,.157+.034*rnd(),.004,.006,oak)
  round(x+.246,y,z,.054,.083,iron,8)
  line([x+.243,y+.051,z],[x+.358,y+.348,z],.01,walnut)
  face([x+.28,y+.16,z],[x+.278,y+.278,z],[x+.406,y+.404,z],[x+.367,y+.268,z],bone)
 }
 floor(2);mark('Předměty důstojníků')
 seascape(-14.154,-2.61,1);seascape(-13.85,3.54,3);seascape(-10.164,-2.105,1)
 herbs(-5.189,3.42,2.07);herbs(-4.65,3.52,2.21);herbs(-3.31,3.74,2.29)
 writing(-8.27,.79,-3.15);writing(-17.88,.79,-2.18)
 // Cestovní lékařská brašna, ruličky obvazů a mosazný hmoždíř
 chest(-5.39,3.57,.79,.539)
 for(let j=0;j<3;j++)round(-5.62+j*.19,.573,3.57,.083,.167,bone,8)
 line([-3.18,.825,2.77],[-3.036,1.035,2.855],.028,brass)
 floor(1);mark('Osobní věci posádky')
 seascape(-2.688,1.167,1);seascape(-2.68,-1.167,1);seascape(-2.347,1.839,3);seascape(-2.347,-1.839,3)
 for(let x of [-.47,2.09,4.563,7.19])for(let s of sides)herbs(x,2.186*s,2.47)
 for(let x of [14.68,15.25,15.87])herbs(x,-1.28,2.21)
 writing(-5.91,.79,2.664)
 for(let s of sides){
  for(let j of [1,4,7]){
   const u=-1.82+j*1.12,v=2.39*s
   line([u-.357,.596,v-.091],[u-.293,.596,v+.129],.016,steel,4)
   round(u-.213,.587,v-.09,.038,.068,ash,6)
  }
 }
 floor(0);mark('Zásoby')
 for(let z of [-1,1])for(let x of [11,12.16,13.21,14.24]){
  for(let j=-1;j<=1;j++)jar(x+.18*j,1.834,z*2.08,choose([green,teal,plum]),.83)
 }

 function can(i,x,z){
  const r=.173
  if(x<ranges[i][0]+.29||x>ranges[i][1]-.29||Math.abs(z)>edge(x,i)-.322)return false
  if(i===2&&x>=-18.45&&x<=-2.5&&Math.abs(z)>edge(x,3)-.21)return false
  return !blocks[i].some(([u,v,w,h])=>Math.abs(u-x)<w+r&&Math.abs(v-z)<h+r)
 }
 floor(0)
 orient(4.898,2.295,1,()=>bed(0,0,plum))
 mark('Oplachtění')
 return {can,blocks,levels,edge,log,lights,spans,hatches}
}

function makeVessel(big,{P,C,cube,rod,q,tri}){
 const levels=big?[-5.65,-2.75,.15,3.05,5.95,8.85,11.75,8.85]:[-1.9,1,3.9],sides=[-1,1]
 const masts=big?[-29,0,25.1,50.7].flatMap(a=>[-1,0,1].map(b=>[a+6*b,8.4*b])):[-.382,-.226,-.01,.207,.381].map(a=>[30*a,0])
 const blocks=levels.map(()=>[]),lights=[],log={},spans=[],doors=[],hatches=[]
 const pine=0xc4824c, ash=0xe0aa67, oak=0x875032, wood=0x995435, walnut=0x5d3225,beam=0x4b2a25,tar=0x251a20, gold=0xeda847,bronze=0xad672b,brass=0xffce70,rope=0xd6ac6a,
 iron=0x394251,steel=0x83a6ae, bone=0xffe6ae,red=0xb33326, plum=0x7d2229,blue=0x1e5460,teal=0x28867e,green=0x477040,clay=0xc55432,lit=0xfff29b,glow=0x67ffcc
 const fabrics=[blue,plum,teal,0xaf593a,0x405171,0x73764b], books=[red,blue,green,plum,0xb4703c,0x406474]
 let seed=1271,level=0,Y=levels[0],ox=0,oz=0,ax=1,az=0
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choose=a=>a[Math.floor(rnd()*a.length)]
 function mark(n){spans.push([P.length/3,n])}
 function count(n){log[n]=(log[n]||0)+1}
 function floor(i){level=i;Y=levels[i]}
 function orient(x,z,d,fn){
  const save=[ox,oz,ax,az],a=xyz([x,0,z]);ox=a[0];oz=a[2]
  const u=[1,0,-1,0][d],v=[0,1,0,-1][d];ax=save[2]*u-save[3]*v;az=save[3]*u+save[2]*v
  fn();[ox,oz,ax,az]=save
 }
 function xyz([x,y,z]){return [ox+ax*x-az*z,y+Y,oz+ax*z+az*x]}
 function box(x,y,z,l,h,w,c){
  if(l<=0||h<=0||w<=0)return
  cube(...xyz([x,y,z]),ax?l:w,h,ax?w:l,c)
 }
 function block(x,z,l,w){
  const [u,,v]=xyz([x,0,z]);blocks[level].push([u,v,(ax?l:w)/2,(ax?w:l)/2])
 }
 function line(a,b,r,c,n=5){rod(xyz(a),xyz(b),r,c,n)}
 function face(a,b,c,d,h){q(xyz(a),xyz(b),xyz(c),xyz(d),h)}
 function cap(x,y,z,r,c,n=10){
  const at=i=>xyz([x+r*Math.cos(i*2*Math.PI/n),y,z+r*Math.sin(i*2*Math.PI/n)])
  for(let i=0;i<n;i++)tri(xyz([x,y,z]),at(i),at(i+1),c)
 }
 function round(x,y,z,r,h,c,n=10){line([x,y,z],[x,y+h,z],r,c,n);cap(x,y+h,z,r,c,n)}
 function arc(x,y,z,r,t,c,n=14,vertical=false){
  const p=i=>[x+Math.cos(i*2*Math.PI/n)*r,y+(vertical?Math.sin(i*2*Math.PI/n)*r:0),z+(vertical?0:Math.sin(i*2*Math.PI/n)*r)]
  for(let i=0;i<n;i++)line(p(i),p(i+1),t,c,4)
 }
 function lathe(x,y,z,p,n=10){
  const a=(i,j)=>[x+p[j][1]*Math.cos(i*2*Math.PI/n),y+p[j][0],z+p[j][1]*Math.sin(i*2*Math.PI/n)]
  for(let j=1;j<p.length;j++)for(let i=0;i<n;i++)face(a(i,j-1),a(i+1,j-1),a(i+1,j),a(i,j),p[j][2])
  cap(x,y+p.at(-1)[0],z,p.at(-1)[1],p.at(-1)[2],n)
 }
 function lamp(x,y,z,hang=true){
  count('lucerny')
  if(hang)line([x,y+.22,z],[x,2.77,z],.017,iron,4)
  lathe(x,y,z,[[-.235,.066],[-.17,.155,bronze],[.137,.155,lit],[.216,.056,bronze],[.246,.056,gold]],8)
  for(const s of sides)for(const t of sides)box(x+.108*s,y,z+.108*t,.019,.36,.019,walnut)
  for(const h of [-.16,.135])round(x,y+h,z,.169,.022,gold,8)
  lights.push(xyz([x,y,z]))
 }
 function crate(x,z,l=.88,y=0,h=l*.93,w=l){
  count('bedny');block(x,z,l,w)
  box(x,y+h/2,z,l,h,w,choose([wood,pine,oak]))
  for(const s of sides){
   for(const t of sides){
    box(x+s*(l/2-.044),y+h/2,z+t*w/2,.083,h,.064,walnut)
    box(x,y+h/2+s*(h/2-.04),z+t*w/2,l,.085,.064,walnut)
    box(x+t*l/2,y+h/2+s*(h/2-.04),z,.055,.085,w,walnut)
   }
   line([x-l*.45,y+.066,z+s*(w/2+.033)],[x+l*.45,y+h-.066,z+s*(w/2+.033)],.054,ash,4)
   box(x+s*l*.34,y+h+.013,z,.068,.04,w,walnut)
  }
 }
 function chest(x,z,l=1.05,w=.61){
  count('truhly');block(x,z,l,w)
  box(x,.268,z,l,.48,w,wood);box(x,.531,z,l+.032,.076,w+.04,pine)
  for(const s of sides){
   box(x+s*l*.34,.57,z,.065,.023,w+.04,iron)
   for(const t of sides)box(x+s*l*.34,.295,z+t*(w*.5+.013),.065,.53,.031,iron)
   box(x,.468,z+s*(w/2+.031),.103,.14,.025,gold)
  }
 }
 function barrel(x,z,y=0,r=.38){
  count('sudy');block(x,z,r*1.95,r*1.95)
  lathe(x,y,z,[[0,r*.81],[r*.4,r*.95,oak],[r*1.2,r,pine],[r*2,r*.95,wood],[r*2.4,r*.81,pine]],12)
  for(let d of [.24,.76,1.56,2.1])round(x,y+r*d,z,r*(d<.4||d>2?.939:1.021),r*.142,iron,12)
  cap(x,y+r*2.402,z,r*.7,ash,12)
  for(let i=0;i<8;i++){const a=i*Math.PI/4;line([x+Math.cos(a)*r*.987,y+.76*r,z+Math.sin(a)*r*.987],[x+Math.cos(a)*r*.987,y+1.6*r,z+Math.sin(a)*r*.987],.012,walnut,3)}
 }
 function jar(x,y,z,c=green,s=1){
  count('lahve a flakony')
  lathe(x,y,z,[[0,.079*s],[.19*s,.083*s,c],[.245*s,.035*s,c],[.307*s,.032*s,c],[.331*s,.042*s,gold],[.352*s,.026*s,pine]],7)
  round(x,y+.07*s,z,.091*s,.07*s,bone,7)
 }
 function bowl(x,y,z,r=.136){lathe(x,y,z,[[0,r*.54],[r*.55,r,choose([teal,clay,bone])],[r*.59,r,gold],[r*.56,r*.85,0x6d3823]],9)}
 function mug(x,y,z){round(x,y,z,.075,.148,clay,8);cap(x,y+.15,z,.064,walnut,8);arc(x+.079,y+.075,z,.047,.012,bronze,7,true)}
 function cards(x,y,z){
  count('karty')
  for(let i=0;i<5;i++){
   let a=x+i*.097-.18,b=z+.07*Math.sin(i*4)
   box(a,y+.005,b,.075,.01,.117,bone);box(a,y+.012,b,.032,.006,.034,i%2?red:iron)
  }
  for(let i=0;i<7;i++)round(x-.2+rnd()*.4,y+.002,z+.158+rnd()*.067,.024,.016,gold,7)
 }
 function chart(x,y,z){
  box(x,y+.003,z,.86,.009,.52,bone)
  for(let s of sides)line([x+s*.43,y+.033,z-.26],[x+s*.43,y+.033,z+.26],.038,ash,7)
  for(let i=0;i<16;i++)box(x+(i-7.5)*.043,y+.009,z+.12*Math.sin(i*.65),.038,.006,.03+rnd()*.07,teal)
  arc(x+.195,y+.017,z-.135,.063,.008,red,9)
  round(x-.28,y+.01,z+.15,.069,.032,gold,12);cap(x-.28,y+.043,z+.15,.055,blue)
 }
 function table(x,z,l,w,h=.79){
  count('stoly');block(x,z,l,w)
  for(let i=-1;i<=1;i++)box(x,h-.055,z+w*i/3,l,.11,w/3-.009,i?pine:ash)
  for(const s of sides)for(const t of sides)box(x+s*(l/2-.105),(h-.068)/2,z+t*(w/2-.1),.115,h-.068,.115,walnut)
  box(x,.245,z,l-.12,.096,.09,oak)
 }
 function chair(x,z,d=0){
  count('židle')
  orient(x,z,d,()=>{
   block(0,0,.49,.5);box(0,.448,0,.52,.09,.49,pine)
   for(let s of sides)for(let t of sides)box(.2*s,t<0?.515:.219,.2*t,.065,t<0?1.03:.44,.065,oak)
   for(let h of [.72,.93])box(0,h,-.2,.46,.135,.064,wood)
   box(0,.51,0,.455,.072,.428,red)
  })
 }
 function bed(x,z,c,guest=false){
  const w=guest?1.48:.93
  block(x,z,2.06,w);box(x,.29,z,2.06,.36,w,oak);box(x,.496,z,1.98,.134,w-.04,bone)
  box(x+.275,.59,z,1.45,.09,w+.012,c);box(x-.68,.598,z,.406,.132,w*.73,0xffedcd)
  for(let s of sides){
   box(x+.68+s*.048,.639,z,.027,.014,w,gold)
   for(let t of sides){box(x+s,.417,z+t*w*.48,.105,.836,.105,walnut);round(x+s,.835,z+t*w*.48,.075,.076,gold,6)}
  }
  box(x-1,.64,z,.093,.52,w,wood);count('postele')
 }
 function wardrobe(x,z,d=0){
  orient(x,z,d,()=>{
   count('skříně');block(0,0,1.25,.56)
   box(0,1.03,0,1.25,2.04,.56,walnut)
   for(let s of sides){
    box(.302*s,1.01,.285,.571,1.87,.05,wood)
    for(let h of [.55,1.45])box(.302*s,h,.32,.44,.77,.024,oak)
    box(.069*s,1,.366,.057,.12,.06,gold)
    for(let h of [.24,1.71])box(.51*s,h,.34,.145,.05,.04,bronze)
   }
   box(0,2.04,0,1.35,.122,.65,pine)
  })
 }
 function shelf(x,z,d=0,type=0){
  orient(x,z,d,()=>{
   block(0,0,1.52,.38);box(0,1,-.158,1.52,2,.07,walnut)
   for(let s of sides)box(.722*s,1,0,.085,2,.4,oak)
   for(let i=0;i<5;i++){
    let h=.148+i*.44;box(0,h-.039,0,1.45,.073,.408,pine)
    if(i===4)break
    if(type)for(let j=-3;j<=3;j++)jar(j*.195,h,.05,choose(books),.56+rnd()*.47)
    else for(let j=-5;j<=5;j++){
     let t=.22+rnd()*.16,u=j*.117;box(u,h+t/2,.029,.109,t,.253,choose(books));box(u,h+t*.7,.16,.09,.017,.02,gold);count('knihy')
    }
   }
  })
 }
 function rug(x,z,l,w,c){
  box(x,.013,z,l,.018,w,c)
  for(let s of sides)for(let f of [.06,.126]){
   box(x+s*(l/2-f),.023,z,.03,.008,w-.1,gold)
   box(x,.023,z+s*(w/2-f),l-.1,.008,.03,ash)
  }
  for(let j=-2;j<=2;j++)for(let s of sides)for(let t of sides)line([x+j*l*.16,.028,z+s*.147],[x+j*l*.16+t*.127,.028,z],.016,ash,4)
 }

 function wall(x,z,l,d,port=0){
  orient(x,z,d,()=>{
   for(let s of sides){
    let w=(l-port)*.5
    block(s*(port+w)*.5,0,w,.114)
    for(let j=0;j<12;j++)box(s*(port+w)*.5,.114+j*.23,0,w,.231,.11,j%3?oak:0x794329)
    for(let h of [.12,1.04,2.58])box(s*(port+w)*.5,h,0,w,.106,.157,h===1.04?pine:beam)
    for(let u of [l*.5,port/2])box(s*u,1.369,0,.124,2.738,.19,walnut)
    if(port)box(s*port/2,1.104,0,.076,2.2,.212,bronze)
   }
   if(port){box(0,2.443,0,port,.636,.146,beam);box(0,2.116,0,port+.28,.068,.207,ash)}
  })
 }
 function rail(x1,z1,x2,z2){
  const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/1.44)
  for(let j=0;j<=n;j++){
   const x=x1+(x2-x1)*j/n,z=z1+(z2-z1)*j/n
   box(x,.49,z,.102,.98,.102,walnut);round(x,.96,z,.073,.085,gold,6)
  }
  for(const [h,r,c] of [[.13,.124,plum],[.42,.056,wood],[.86,.078,oak],[.928,.026,gold]])line([x1,h,z1],[x2,h,z2],r,c,5)
 }
 function arms(x,z,d){
  orient(x,z,d,()=>{
   count('stojany zbraní');block(0,0,1.61,.3)
   for(let k of [-1,1])box(.79*k,1,0,.12,2,.19,walnut)
   for(let h of [.16,1.22])box(0,h,0,1.6,.12,.14,pine)
   for(let j=-3;j<=3;j++){
    let u=j*.195;box(u,1.05,.116,.048,1.86,.047,wood)
    box(u,1.77,.122,.091,.47,.066,steel);box(u,1.49,.12,.16,.047,.09,bronze)
   }
  })
 }
 function feast(x,z,l){
  table(x,z,l,1.14)
  for(const s of sides)for(let i=0;i<Math.floor(l/.84);i++){
   const a=x-l/2+.49+i*.862
   chair(a,z+s*.977,s===1?2:0);bowl(a,.79,z+s*.34);mug(a+.19,.79,z+s*.27)
  }
  for(let i=0;i<l-1;i+=1.17){jar(x-l/2+.55+i,.79,z,choose(books));bowl(x-l/2+.92+i,.79,z,.178)}
 }
 function hammock(x,z,d,idx){
  orient(x,z,d,()=>{
   block(0,0,2.133,.664)
   for(let s of sides)box(s*1.065,1.355,0,.069,2.71,.075,walnut)
   for(let m=0;m<2;m++){
    const c=choose([0xd1bb87,0xb49769,0xb6734a,0xe2c089,0x538988,0x68828c]),h=m*1.01+.44
    function sag(i,j){
     const u=i/5,w=.365*(1-.82*u**6)
     return [u,h+.389*u*u+.135*j*j*(1-u*u),j*w]
    }
    for(let i=-5;i<5;i++){
     for(let j=-2;j<2;j++)face(sag(i,j/2),sag(i+1,j/2),sag(i+1,(j+1)/2),sag(i,(j+1)/2),c)
     for(let s of sides)line(sag(i,s),sag(i+1,s),.015,rope,3)
    }
    for(let s of sides)line(sag(5*s,0),[s*1.063,h+.58,0],.025,ash,4)
    line([-.52,h+.157,-.222],[-.52,h+.157,.222],.098,choose(fabrics),7)
    count('závěsná lůžka')
   }
  })
 }
 function ballista(x,z,s,heavy=false){
  count(heavy?'palintonomy':'balisty')
  orient(x,z,s>0?1:3,()=>{
   block(0,0,.81,.82);round(0,0,0,.377,.221,walnut);round(0,.222,0,.135,.53,iron)
   box(0,.786,0,1.52,.153,.245,oak);box(.028,.878,0,1.439,.049,.043,steel)
   for(let j of sides){
    box(.32,.844,j*.151,.212,.412,.153,bronze)
    line([.324,.901,j*.139],[-.045,.95,j*.733],.056,heavy?iron:ash)
    line([-.045,.95,j*.733],[-.51,.91,0],.017,rope)
    line([.173,.69,0],[-.205,.228,j*.242],.047,wood)
   }
   if(heavy)box(-.599,.82,0,.256,.324,.419,iron)
  })
 }
 function seascape(x,z,d){
  orient(x,z,d,()=>{
   count('obrazy')
   box(0,1.66,0,1.263,.911,.073,walnut)
   box(0,1.66,.044,1.189,.837,.027,gold)
   box(0,1.66,.067,1.114,.765,.029,0x356572)
   box(0,1.464,.093,1.106,.36,.021,0x144050)
   for(let j=0;j<15;j++){
    const u=(j-7)*.022,t=Math.sqrt(.163**2-u*u)
    box(u+.31,1.827,.096,.023,2*t,.021,0xfbb859)
   }
   for(let i=0;i<16;i++)box(.79*rnd()-.412,1.33+rnd()*.228,.11,.08+rnd()*.168,.013,.008,choose([0x4c8792,teal,0xb49656]))
   for(let i=0;i<3;i++){
    let u=-.329+.169*i;box(u,1.728,.11,.014,.421,.024,oak)
    for(let n=0;n<6;n++)box(u+.008*n,1.66+.043*n,.133,.143-.011*n,.038,.023,i===1?red:ash)
   }
   for(let j=0;j<4;j++)box(-.142,1.59-.023*j,.133,.64-j*.056,.026,.023,0x56222a)
  })
 }
 function herbs(x,z,h){
  count('svazky bylin')
  line([x,2.696,z],[x,h,z],.011,rope,3)
  for(let j=0;j<10;j++){
   let t=j*2.4,r=.09+rnd()*.16,b=h-.23-rnd()*.28
   const u=x+Math.sin(t)*r,v=z+Math.cos(t)*r
   line([x,h,z],[u,b,v],.009,green,3)
   for(let k of [-1,1])face([u,b,v],[u+k*.042,b+.08,v-.039],[x,h-.107,z],[u-k*.024,b+.127,v+.053],choose([green,0x899045,0x659667]))
   if(j%2===0)round(u,b,v,.028,.083,choose([0xdd8655,0xffcb53,0xb98abd]),5)
  }
  round(x,h-.087,z,.047,.052,rope,6)
 }
 function writing(x,y,z){
  box(x,y+.017,z,.273,.024,.211,blue)
  box(x,y+.038,z,.255,.027,.207,bone)
  for(let i=-3;i<=3;i++)box(x,y+.053,z+i*.021,.157+.034*rnd(),.004,.006,oak)
  round(x+.246,y,z,.054,.083,iron,8)
  line([x+.243,y+.051,z],[x+.358,y+.348,z],.01,walnut)
  face([x+.28,y+.16,z],[x+.278,y+.278,z],[x+.406,y+.404,z],[x+.367,y+.268,z],bone)
 }
 // Tvar boků v metrech. Rozměry jsou zvolená interpretace.
 const U=big?4:2,top=levels[U],length=big?120:30,half=big?50:15
 const profiles=big?[[-50,7.4],[-44,11.3],[-34,13],[-24,13.8],[-14,14],[14,14],[24,13.7],[34,13.7],[44,13.7],[54,12.6],[64,9.3],[70,3.8]]:[[-15,2.4],[-12,3.28],[-8,3.8],[-3,4],[4,4],[9,3.77],[12,3.13],[15,.95]]
 const ranges=big?[[-44,64],[-45,65],[-46.5,66.5],[-48,68],[-50,70],[-44,-32],[-43,-34],[55,63]]:[[-12.6,12.6],[-13.65,13.65],[-15,15]]
 const ratios=big?[.715,.827,.91,.972,1,1]:[.748,.914,1]
 const walls=big?[-34,-24,-14,-4,5,14,24,34,44,54]:[-4,4]
 const borders=[-44,...walls,64]
 const names=big?['Dierové','Hostinec','Lázně','Sklady','Tržnice','Vojáci','Posádka','Proviant','Lektvary','Kuřárny','Náklad']:['Záď','Střed','Příď']
 const rooms=[],areas=[],openings=[],ships=big?'Líbezný zpěv mořské panny':'Krátký fuchan'
 const decks=big?['Podpalubí','Dolní paluba','Sály','Galerie','Hlavní paluba','Záď · salon Dierů','Záď · velitelská terasa','Příď · hláska']:['Podpalubí','Obytná paluba','Hlavní paluba']
 function edge(x,i){
  if(i>4)return [7,5.6,5.4][i-5]
  for(let n=1;n<profiles.length;n++){
   const [a,u]=profiles[n-1],[b,v]=profiles[n]
   if(x<=b+.001)return ratios[i]*(u+(v-u)*(x-a)/(b-a))
  }
  return .8
 }
 function knots(j){let [a,b]=ranges[j];return [a,...profiles.map(r=>r[0]).filter(m=>m>a&&m<b),b]}
 function index(x){const t=walls.findIndex(v=>x<v);return t===-1?walls.length:t}
 function door(i,x,z,label,w=1.38,d=1.26){
  hatches.push({i,to:i===7?4:i-1,x,z,l:w,w:d,label});openings.push([i,x-w/2,x+w/2,z-d/2,z+d/2])
 }
 let catalog={}
 const band=big?['Palác Dierů','Taverna a herna','Lázně','Karavanní zboží','Krytý bazar','Stráž','Námořníci','Jídlo a pití','Lektvary a lihoviny','Kuřárny a zámořský obchod','Loděnice']:names
 for(let b=0;b<names.length;b++)for(let j=U;j>=1;j--){
  let x=big?(borders[b]+borders[b+1])/2+2.56:(b-1)*8+.87
  door(j,x,(j%2?-1:1)*(big?1.88:1.04),j===U?band[b]+' · dolů':decks[j-1])
 }
 if(big){
  door(5,-37.4,-2.14,'Na promenádu')
  door(6,-36.28,3.54,'Do salonu')
  door(7,58,-2.64,'Na promenádu')
  openings.push([3,-3.39,1.19,-6.61,6.61])
 }
 function point(title,j,x,z,u=1,v=.15){rooms.push([title,j,x,z,u,v])}
 point(big?'Promenáda nad tržištěm':'Nástup u nákladu',U,big?10.7:11.63,big?3.13:.77,-1,-.16)
 mark('Obšívka')
 const keel=big?-7.5:-2.5
 for(let j=0;j<=U;j++){
  const [a,b]=ranges[j], [c,d]=j?ranges[j-1]:[a+1,b-1]
  function pp(t,u,s){
   const x=(a+(b-a)*u)*t+(c+(d-c)*u)*(1-t)
   const z1=edge(a+(b-a)*u,j),z0=j?edge(c+(d-c)*u,j-1):z1*.55
   return [x,levels[j]*t+(1-t)*(j?levels[j-1]:keel),s*(z0+(z1-z0)*t)]
  }
  const N=big?58:21
  for(let k=0;k<10;k++){
   let f=k/10,t=(k+1)/10
   const c=j===U?[walnut,oak,gold,blue,teal,blue,blue,gold,walnut,red][k]:[walnut,oak,wood,oak,walnut,wood,oak,wood,walnut,wood][k]
   for(let s of sides){
    for(let i=0;i<N;i++){
     let u=i/N,v=(i+1)/N
     q(pp(f,u,s),pp(f,v,s),pp(t,v,s),pp(t,u,s),c)
     if(k%2===0)rod(pp(t,u,s),pp(t,v,s),.026,beam,3)
    }
    const u=s<0?0:1;q(pp(f,u,1),pp(f,u,-1),pp(t,u,-1),pp(t,u,1),c)
   }
  }
  for(let s of sides)for(let k=1;k<N;k++)rod(pp(0,k/N,s),pp(1,k/N,s),.106,beam,4)
  if(j===0)for(let k=0;k<N;k++)q(pp(0,k/N,1),pp(0,k/N,-1),pp(0,(k+1)/N,-1),pp(0,(k+1)/N,1),tar)
 }
 for(let z of (big?[-3,0,3]:[-1,0,1])){
  cube(-half*.952,-.25,z,big?3.55:1.57,-keel*1.35,.27,oak)
  rod([-half*.96,keel*.83,z],[-half*.945,top+.35,z],.24,walnut)
 }
 function slab(j){
  floor(j);mark(decks[j]);const [a,b]=ranges[j],cuts=openings.filter(r=>r[0]===j)
  const list=[...new Set([...knots(j),...cuts.flatMap(r=>r.slice(1,3))])].sort((a,b)=>a-b)
  let gross=0
  for(let n=1;n<list.length;n++){
   const u=list[n-1],v=list[n],A=edge(u,j),B=edge(v,j)
   gross+=(A+B)*(v-u)
   let bands=[[-20,20]]
   for(const [,x1,x2,z1,z2] of cuts)if(u>=x1&&v<=x2)bands=bands.flatMap(([l,r])=>z2<=l||z1>=r?[[l,r]]:[[l,z1],[z2,r]])
   const cl=(p,h)=>Math.max(-h,Math.min(h,p))
   for(let [l,r] of bands){
    for(let m=-40;m<40;m++){
     let t=Math.max(l,m*.365),w=Math.min(r,(m+1)*.365)
     if(t>=w||t>=Math.max(A,B)||w<=-Math.max(A,B))continue
     face([u,0,cl(t,A)],[u,0,cl(w,A)],[v,0,cl(w,B)],[v,0,cl(t,B)],choose([pine,0xbd804d,0xcd9258,0xb67c48]))
     if(Math.abs(t)<Math.min(A,B))line([u,0,t],[v,0,t],.01,walnut,3)
    }
    face([u,-.118,cl(l,A)],[v,-.118,cl(l,B)],[v,-.118,cl(r,B)],[u,-.118,cl(r,A)],oak)
   }
  }
  const voids=cuts.reduce((p,[,a,b,c,d])=>p+(b-a)*(d-c),0)
  areas.push({name:decks[j],gross,voids,net:gross-voids})
  for(let x=a+1;x<b-.3;x+=2.1)if(!cuts.some(r=>r[1]-.12<x&&r[2]+.12>x))box(x,-.162,0,.17,.22,2*edge(x,j)-.16,walnut)
  for(const h of hatches.filter(h=>h.i===j)){
   const {x,z,l,w}=h
   for(let s of sides){
    box(x+l*s/2,.055,z,.1,.132,w+.14,bronze);box(x,.055,z+s*w/2,l,.132,.093,gold)
    box(x-l/2+.11,-1.43,z+s*.433,.084,2.97,.086,walnut)
   }
   for(let k=0;k<10;k++)box(x-l/2+.111,-.19-.27*k,z,.085,.081,.896,ash)
   for(let k=-2;k<=2;k++)box(x+k*l/6,.035,z,.048,.045,w-.05,iron)
  }
  if(j<U)for(let x of walls)wall(x,0,2*edge(x,j+1),1)
  if(j>=U){
   let path=knots(j)
   for(let s of sides){
    for(let m=1;m<path.length;m++)rail(path[m-1],s*edge(path[m-1],j),path[m],s*edge(path[m],j))
    const x=s>0?b:a;rail(x,-edge(x,j),x,edge(x,j))
   }
  }
  for(let [x,z] of masts)if(x>a&&x<b&&Math.abs(z)<edge(x,j)){
   block(x,z,.49,.49);round(x,0,z,.274,.32,walnut);round(x,.31,z,.29,.097,gold)
   if(j<U)round(x,.32,z,.197,2.57,oak)
  }
 }
 for(let i=0;i<levels.length;i++)slab(i)
 function shade(x,z,l,w,h,c,ornate=false){
  for(let s of sides)for(let t of sides){
   const px=x+s*(l/2-.2),pz=z+t*(w/2-.2)
   box(px,h/2,pz,.165,h,.165,plum);block(px,pz,.165,.165)
   for(let v of [.23,h-.39])box(px,v,pz,.249,.12,.249,gold)
  }
  for(let s of sides)for(let k=-5;k<5;k++){
   const e=(a,t)=>[x+a*(l+.8)/10,h+.89*(1-t)**2+.185*t**4+(ornate?.469:.137)*(a/5)**6,z+s*t*(w/2+.32)]
   for(let t=0;t<4;t++)face(e(k,t/4),e(k+1,t/4),e(k+1,(t+1)/4),e(k,(t+1)/4),ornate||k%2?c:bone)
   line(e(k,1),e(k+1,1),.072,gold)
  }
  line([x-l/2-.49,h+.876,z],[x+l/2+.49,h+.876,z],.08,bronze)
 }
 function pillar(x,z){
  block(x,z,.324,.324);round(x,0,z,.175,2.81,plum,8)
  for(let y of [.05,.264,2.408,2.521])round(x,y,z,.232,.08,y===.05?walnut:gold,8)
  for(let s of sides)line([x,2.11,z],[x,2.704,z+s*.84],.079,oak)
 }
 function stand(x,z,c,kind,awning=true){
  count('stánky')
  table(x,z,2.98,1.023,.88)
  if(awning)shade(x,z,3.48,1.79,1.969,c)
  else{
   for(let s of sides)box(x+1.47*s,1.19,z,.095,2.39,.093,walnut)
   for(let i=0;i<8;i++)box(x+(i-3.5)*.406,2.289,z,.408,.1,1.46,i%2?c:bone)
  }
  for(let j=-2;j<=2;j++){
   let u=x+j*.52
   if(kind===0)for(let n=-1;n<=1;n++)jar(u+.137*n,.884,z+Math.sin(j)*.19,choose(books),1.15)
   if(kind===1){bowl(u,.892,z,.235);for(let n=0;n<5;n++)round(u+.112*Math.sin(n*1.256),1.02,z+.112*Math.cos(n*1.256),.077,.084,[red,green,gold,clay,teal][j+2],6)}
   if(kind===2)for(let k=0;k<3;k++)box(u,.925+.091*k,z,.438,.087,.686,choose(fabrics))
   if(kind===3){round(u,.88,z,.166,.27,clay);round(u,1.148,z,.184,.073,gold);round(u,1.226,z,.085,.116,bronze)}
  }
 }
 function cacheRoom(x,z){
  for(let a of [-1,0,1]){crate(x+a*1.24,z,1.088);if(a!==1)crate(x+a*1.24,z,.88,1.012)}
  for(let k of [-1,0,1])barrel(x+1.03*k,z+1.24,.0,.441)
 }
 function berth(x,z,d){
  hammock(x,z,d,0)
  for(let s of sides)if(d===0)chest(x+s*.531,z+.752,.933,.494)
 }

 if(big){
 // Dvě dodatečné sekce zálivové varianty. Kolem žebříků zůstává volný pás.
 const grape=0x663052,lapis=0x283c62,ice=0x64eee0
 const wares=[
  ['Sklady dovozců','Káva a tabák','Prodejna lihovin','Krámek s lektvary'],
  ['Trezor gildy','Obchod zámořským zbožím','Opiové doupě','Hašišové doupě']
 ]
 const goods=[
  ['Balíky kožešin · žoky koření · plátno · bedny s porcelánem','Pražená káva · tabák · raísa · vodní dýmky','Mořský vlk · Mučanské víno · Qinakotský likér · rum · medovina','Soví oči · Kharovy kapky · protijedy · sušené byliny'],
  ['Obchodní knihy · celní pečeti · úschova zásilek','Arrvey · Oblé hory · Ohnivé pobřeží · Trpaslíkův hvozd','Opium · Snonoš · Měsíční prach · soukromé kóje','Densarský hašiš · čaj · vodní dýmky']
 ]
 function flask(x,y,z,c,t){
  count('baňky')
  let r=.103+t*.017
  lathe(x,y,z,[[0,r*.66],[.075,r,c],[.166,r*.98,c],[.23+t*.018,.047,c],[.324,.036,blue],[.354,.055,brass],[.388,.032,oak]],9)
  arc(x,y+.086,z,r+.002,.008,brass,10)
  line([x-r*.6,y+.083,z+r*.82],[x-r*.44,y+.177,z+r*.84],.011,bone,4)
 }
 function curtain(x,z,w,c){
  box(x,2.52,z,w+.14,.077,.077,gold)
  for(let k=0;k<12;k++){
   let f=(n,y)=>[x+w*(n/12-.5),y,z+(n%2?.055:-.055)]
   let h=.22+.025*(k%2)
   face(f(k,2.5),f(k+1,2.5),f(k+1,h),f(k,h),c)
   line(f(k,h+.08),f(k+1,h+.08),.016,brass,4)
   line(f(k,2.24),f(k+1,2.24),.029,gold,4)
  }
  block(x,z,w,.135)
 }
 function pipe(x,y,z,c){
  count('vodní dýmky')
  lathe(x,y,z,[[0,.14],[.05,.15,brass],[.18,.18,c],[.31,.064,c],[.37,.074,gold],[.42,.09,bronze],[.72,.026,brass],[.78,.154,gold],[.82,.149,walnut],[.85,.069,iron],[.93,.085,clay]],12)
  for(let k=0;k<3;k++)round(x,y+.466+.068*k,z,.074,.03,gold)
  let p=r=>[x+.6*r,y+.408+.28*Math.sin(r*Math.PI*2.08)-.295*r,z+.28*Math.sin(r*5)]
  for(let k=0;k<18;k++)line(p(k/18),p((k+1)/18),.022,plum)
  line(p(1),[x+.74,y+.13,z-.21],.032,brass)
 }
 function lounge(x,j){
  const c=j===3?teal:grape,trim=j===3?lapis:plum
  for(const s of sides)orient(x,s*6.79,s>0?0:2,()=>{
   rug(0,0,6.45,5.51,c)
   for(let a of sides){
    const u=a*2.17
    curtain(u,2.46,3.06,trim)
    for(let b of sides){
     let z=b*1.35
     round(a*3.47,0,z,.075,2.73,walnut)
     round(a*3.47,1.81,z,.136,.096,brass)
    }
    block(a*3.47,0,.18,2.95)
    for(let k=0;k<5;k++){
     let at=(n,z)=>[u+(n-2.5)*.57,2.48-.24*Math.sin(n*Math.PI/5),z]
     face(at(k,-1.62),at(k+1,-1.62),at(k+1,2.37),at(k,2.37),k%2?c:trim)
     line(at(k,-1.62),at(k+1,-1.62),.031,gold)
     line(at(k,-1.62),[u+(k-2.5)*.57,2.04-.18*Math.sin(k*Math.PI/5),-1.62],.017,brass)
    }
    box(a*2.67,.17,.22,1.14,.33,3.46,walnut)
    block(a*2.67,.22,1.16,3.48)
    box(a*2.67,.381,.22,1.19,.166,3.51,c)
    box(a*2.67,.487,.65,1.21,.058,1.58,trim)
    for(let v of [-.04,1.28])box(a*2.67,.522,v,1.22,.024,.052,gold)
    line([a*2.67-.46,.61,1.7],[a*2.67+.46,.61,1.7],.19,bone,10)
    for(let k of [-1,0,1])box(a*3.08,.614,.25+.75*k,.257,.34,.63,k?red:ash)
    count('lehátka')
    let b=a*1.38
    table(b,.25,.91,1.61,.456)
    if(j===3)orient(b,.52,a>0?2:0,()=>pipe(0,.456,0,ice))
    else{
     bowl(b,.456,.34,.167)
     line([b-.21,.499,-.37],[b+.25,.5,-.05],.031,walnut,8)
     round(b+.21,.5,-.08,.066,.094,bronze)
     jar(b,.456,.846,plum,.74)
    }
    lamp(b,1.61,1.52,false);line([b,1.84,1.52],[b,2.34,1.52],.016,gold)
   }
   table(0,2.163,1.124,.71,.64);mug(.28,.64,2);jar(-.27,.64,2.13,teal,1.4)
   if(j===2)for(let k of [-1,1])curtain(k*2.66,-1.63,1.63,grape)
  })
 }
 function shop(x,j){
  const pot=j===3
  for(let s of sides)orient(x,6.89*s,s>0?0:2,()=>{
   const base=pot?teal:plum
   rug(0,-2.61,4.81,1.55,base)
   for(let a of sides){
    pillar(2.64*a,-.9);line([2.64*a,2.32,-.9],[2.64*a,2.32,2.81],.066,gold)
    if(pot)for(let k of [-1,0,1])herbs(a*2.54,.87+k*.75,2.39)
    else{barrel(a*2.84,.64,0,.48);barrel(a*2.84,1.81,0,.417)}
   }
   for(let k=-2;k<=2;k++){
    let u=k*1.015
    box(u,1.214,2.79,1.012,2.422,.08,walnut)
    for(let a of sides)box(u+.479*a,1.22,2.544,.047,2.39,.45,oak)
    for(let t=0;t<4;t++){
     let y=.46+t*.502
     box(u,y-.04,2.54,1,.08,.42,pine)
     for(let q=-1;q<=1;q++){
      let color=choose(pot?[glow,ice,0xec63b2,0xa287ef,gold,0x459def]:[green,0x652535,0xbd5417,0x324535,bronze])
      if(pot)flask(u+.29*q,y,2.49,color,(k+t+2)%3)
      else jar(u+.28*q,y,2.48,color,.94+rnd()*.39)
     }
    }
    box(u,2.31,2.52,.98,.15,.45,base);box(u,2.398,2.52,1.03,.043,.48,brass)
   }
   table(0,-.89,4.85,.902,.98)
   box(0,.493,-1.33,4.74,.83,.078,base)
   for(let k=-4;k<=4;k++)box(.516*k,.51,-1.38,.043,.83,.036,gold)
   for(let h of [.11,.872])box(0,h,-1.39,4.76,.057,.044,brass)
   writing(-.212,.98,-.88)
   for(let k of [-1,1]){
    let u=k*1.44
    if(pot){
     round(u,.98,-.862,.395,.116,bronze)
     flask(u,1.098,-.86,glow,2);flask(u-.27,1.098,-.83,0xff75bc,0)
     herbs(u,1.79,2.38)
    }else{
     jar(u,.98,-.83,green,1.47);mug(u+.36,.98,-.87);bowl(u-.36,.98,-.79)
    }
    lamp(u,2.032,-.88)
   }
   if(!pot){for(let k of [-1,0,1]){round(k*1.1,0,-2.1,.078,.56,bronze);round(k*1.1,.56,-2.1,.249,.098,plum);block(k*1.1,-2.1,.48,.48)}}
  })
 }


 function imports(x,n,j){
  for(let s of sides)orient(x,s*(j?6.24:5.29),s>0?0:2,()=>{
   if(!j){
    for(let a of sides){
     if(n===8){
      for(let k=-1;k<=1;k++){crate(2.42*a,k*1.14);if(k!==0)crate(2.42*a,k*1.14,.73,.827)}
      for(let k=0;k<4;k++)line([a*1.12,.184+k*.309,-1.23],[a*1.12,.184+k*.309,1.34],.172,[red,teal,plum,bone][k],8)
      block(a*1.12,0,.41,2.77)
     }else{
      for(let k of [-1,0,1])chest(a*2.39,k*1.16,1.58,.81)
      shelf(a*.85,1.51,2);lamp(a*1.73,1.86,-1)
     }
    }
    if(n===9){table(0,-.326,1.74,.94);writing(-.441,.79,-.445);round(.39,.79,-.455,.132,.065,brass)}
    return
   }
   const c=n===9?plum:teal
   rug(0,-1.99,4.81,1.142,c)
   table(0,-.36,5.64,1.066,.825)
   for(let a of sides){
    for(let b of [-1,1]){box(a*2.741,1.232,b*.485-.36,.109,2.459,.105,walnut);block(a*2.741,b*.485-.36,.13,.13)}
    chest(2.68*a,1.64)
    lamp(a*2,1.95,-.63)
   }
   for(let k=-3;k<=3;k++){
    box(k*.803,2.386,-.32,.81,.132,1.48,k%2?c:bone)
    box(k*.803,2.246,-1.06,.81,.219,.054,k%2?c:bone)
   }
   for(let k=-2;k<=2;k++){
    let u=k*1.047
    if(n===8){
     if(k===-2){pipe(-2.31,.825,-.35,teal);continue}
     bowl(u,.825,-.42,.321)
     for(let q=0;q<32;q++){
      let a=q*2.4,r=.235*Math.sqrt(q/32)
      box(u+Math.cos(a)*r,1.031-r*.31,-.42+Math.sin(a)*r,.068,.071,.061,choose(k===-1?[walnut,beam]:k===0?[clay,red]:[green,oak]))
     }
     herbs(u,1.82,2.32)
    }else if(s<0){
     if(k%2===0)lathe(u,.825,-.37,[[0,.131],[.19,.224,bone],[.22,.217,blue],[.4,.109,bone],[.444,.152,gold]],12)
     else for(let h of [0,.064,.128])bowl(u,.825+h,-.46,.25)
    }else{
     for(let h=0;h<4;h++)box(u,.9+h*.138,-.371,.836,.125,.591,choose([plum,grape,teal,blue]))
     box(u,1.381,-.37,.069,.018,.595,gold)
    }
   }
   for(let k of [-1,0,1]){
    if(n===8)barrel(k*1.15,2.09,0,.461)
    else{crate(k*1.16,2.1,1);crate(k*1.16,2.1,.785,.93)}
   }
  })
 }
 // Sortiment a závěsné vývěsní štíty v prostoru za žebříky.
 function trimShop(x,n,j){
  for(const s of sides)orient(x,s*6.5,s>0?0:2,()=>{
   const base=n===8?(j===3?teal:plum):(j===3?lapis:grape)
   if(j===0)return
   if(n===9&&j>1){
    for(let a of sides){
     const u=a*2.17
     for(let k=0;k<8;k++){
      let m=u+(k-3.5)*.331
      face([m-.157,2.38,-1.384],[m+.157,2.38,-1.384],[m+.074,2.192,-1.384],[m-.074,2.192,-1.384],k%2?gold:base)
      line([m,2.19,-1.384],[m,2.08,-1.384],.018,gold,4)
     }
     round(a*3.732,0,-1.926,.26,.098,bronze)
     round(a*3.732,.098,-1.926,.083,.491,gold)
     bowl(a*3.732,.599,-1.926,.26)
     round(a*3.732,.746,-1.926,.186,.018,lit,8);block(a*3.732,-1.926,.52,.52)
     if(j===2){
      line([a*1.04,.024,-2.14],[a*1.04,.024,-2.89],.027,brass)
      for(let k=-2;k<=2;k++)box(a*1.04+.055*k,.055,-2.52,.019,.04,.57,walnut)
     }
    }
   }else{
    for(let a of sides){
     const u=a*3.94
     if(n===8&&j===3){
      table(u,-1.052,1.05,2.26,.782)
      for(let k=0;k<3;k++){
       herbs(u,k*.659-1.6,2.257)
       bowl(u,.782,k*.679-1.72,.229)
       for(let r=0;r<5;r++)round(u+.091*Math.sin(1.256*r),.91,k*.679-1.72+.1*Math.cos(1.256*r),.045,.055,[green,clay,0xc598ff][k])
      }
     }else if(n===8&&j===2){
      for(let b of [-1,0,1])barrel(u,-.28+b*1.092,0,.471)
     }else if(n===9){
      // stojan se svícemi, perlami a sklem
      table(u,-.44,1.14,2.63,.756)
      for(let k=-1;k<=1;k++){
       let v=k*.77-.44
       if(a>0){
        for(let q=-1;q<=1;q++){
         let h=.24+.138*rnd();round(u+.209*q,.756,v,.081,h,bone)
         round(u+.209*q,.756+h,v,.017,.041,tar)
        }
       }else{
        box(u,.8,v,.761,.092,.68,plum)
        for(let q=0;q<15;q++)round(u+.27*Math.sin(q*.417),.86,v+.23*Math.cos(q*.417),.042,.057,q%5?bone:gold,6)
       }
      }
     }else{
      for(let k=-1;k<=1;k++)crate(u,-.55+k*1.21,.942)
     }
    }
   }
   if(n===8&&j===2){
    // nad výčepem jsou ve dvou řadách zavěšené číše
    for(let u of [-.54,.54]){
     line([u,2.137,-1.19],[u,2.137,-.43],.04,oak)
     line([u,2.137,-.75],[u,2.71,-.75],.018,bronze)
     for(let k=0;k<4;k++){
      const v=-1.108+k*.19
      round(u,2.078,v,.063,.029,gold)
      round(u,1.99,v,.015,.089,brass)
      lathe(u,1.874,v,[[0,.079],[.092,.064,teal],[.13,.027,gold]],8)
     }
    }
   }
   if(n===9&&j===1){
    for(let k=-3;k<=3;k++){
     const u=.74*k
     box(u,1.49,2.784,.698,1.982,.046,k%2?teal:plum)
     for(let h of [.581,.72,2.297])box(u,h,2.747,.69,.031,.042,brass)
     for(let a of sides)for(let b of sides)line([u+a*.24,1.4,2.742],[u,1.4+b*.38,2.742],.024,bone)
    }
   }
  })
 }


 function arcade(x,n){
  for(let s of sides){
   const z=s*6.23,c=n===8?teal:grape
   shade(x,z,5.48,3.54,2.79,c,true)
   rug(x,z,4.48,2.97,c)
   for(let a of sides){
    lamp(x+a*2.13,1.916,z-s*1.43)
    if(n===9){table(x+1.42*a,z,1.13,.91,.56);pipe(x+1.42*a-.32,.56,z,blue)}
    else{barrel(x+1.94*a,z,0,.438);jar(x+1.94*a,1.052,z,green,1.8)}
   }
   if(n===9)curtain(x,z+s*1.41,4.84,grape)
   else {table(x,z,2.343,.756);for(let k=-3;k<=3;k++)flask(x+k*.31,.79,z,k%2?ice:gold,2)}
  }
 }


  const functions=[
   ['Rodová pokladnice','Archiv plaveb','Přijímací síň','Apartmá vyslanců'],
   ['Vinný sklep','Kuchyně hostince','Taverna pod plachtami','Herna a kostky'],
   ['Voda a kotle','Šatna a masáže','Safírové lázně','Salón a čajovna'],
   ['Sklad koření','Karavanní bedny','Sklad látek','Celnice'],
   ['Sklad bazaru','Dílny řemeslníků','Tržiště pod galerií','Ochoz nad tržištěm'],
   ['Zbrojnice','Kasárna','Strážní sál','Důstojnické pokoje'],
   ['Lodní dílna','Závěsná lůžka','Společná jídelna','Lodní lazaret'],
   ['Zásobárna pití','Sýpky','Lodní kuchyně','Pekárna a výdej'],
   ...wares,
   ['Náklad u kýlu','Rezervní plachty','Sklad lan','Překladiště']]
  for(let a=0;a<2;a++)wares[a].forEach((w,k)=>catalog[w]=goods[a][k])
  floor(U);mark('Přístavní promenáda')
  for(let n=0;n<11;n++){
   const x=(borders[n]+borders[n+1])/2
   for(let s of sides){
    if(n===0||n>=8)continue
    const z=s*(n===10?6.08:7.85)
    if([1,2,4,7].includes(n)){
     shade(x,z,6.91,4.59,3.01,n===4?plum:blue,true)
     stand(x,z,choose(fabrics),n%4,false)
     lamp(x,2.38,z+1.201*s,false)
    }else if(n===5||n===6){
     ballista(x+1.9,z+s*2.35,s,true);ballista(x-1.9,z+s*2.35,s,true)
     for(let j=0;j<4;j++)arc(x,.042+j*.068,z,.631-j*.074,.04,rope)
    }else {cacheRoom(x,z);round(x-2.85,0,z,.132,4.12,wood);line([x-2.85,4,z],[x-2.85,4.8,z+s*4.8],.127,bronze);line([x-2.85,4.8,z+s*4.8],[x-2.85,.88,z+s*4.8],.025,rope)}
   }
   if(n===8||n===9)arcade(x,n)
   for(let s of sides){
    const t=x+2.56+s*.926
    box(t,1.076,2.64,.129,2.15,.122,plum);block(t,2.64,.132,.122)
    lamp(t,1.585,2.439,false)
   }
   box(x+2.56,2.147,2.64,2.39,.191,.228,gold)
   for(let k=0;k<=n;k++)box(x+2.56+(k-n*.5)*.177,2.151,2.512,.062,.141,.04,tar)
  }
  for(let s of sides){
   for(let k=0;k<6;k++){let x=-42.51+k*1.566;pillar(x,5.51*s)}
   for(let k=0;k<3;k++)chair(-40.61+k*1.67,s*3.46,s>0?2:0)
  }
  table(-40,0,3.48,1.462);chart(-40,.79,0);lamp(-39.09,1.05,0,false)
  // Na přídi zůstala po sejmutém stroji bronzová točna.
  mark('Příď · krakorce a výztuhy')
  for(let s of sides){
   for(let x of [55.55,59.16,62.57]){
    pillar(x,4.76*s)
    line([x,1.32,4.76*s],[x+(x<59?1.27:-1.27),2.72,4.76*s],.10,walnut)
   }
   for(let x of [-43.25,-40,-36.74,-32.72])line([x,1.18,5.51*s],[x,2.77,6.91*s],.135,oak)
   pillar(-32.8,s*5.51);pillar(-43.32,s*5.51)
  }
  function cornice(i){
   floor(i);const [l,r]=ranges[i],z=edge(l,i)
   for(let s of sides){
    for(let [y,h,c] of [[-.25,.29,plum],[-.387,.052,gold],[-.1,.048,brass]]){
     box((l+r)/2,y,z*s,r-l+.18,h,.19,c)
     box(s>0?r:l,y,0,.19,h,z*2,c)
    }
    for(let x=l+.4;x<r;x+=.74)box(x,-.25,(z+.098)*s,.085,.134,.023,gold)
   }
  }
  floor(5);mark('Pavilon rodu Dierů');cornice(5)
  for(let s of sides){
   for(let x of [-42.62,-40.58,-38.53,-36.48,-34.42]){
    pillar(x,5.09*s)
    box(x,2.71,5.09*s,.48,.16,.48,blue)
    if(x<-35){
     box(x+1.02,2.48,5.09*s,2.04,.18,.19,plum)
     for(let k=1;k<=8;k++)line([x+.226*k,2.4,s*5.09],[x+.226*k,2.22+.15*Math.sin(k*2),s*5.09],.023,brass)
    }
   }
   for(let x of [-42.62,-34.42])pillar(x,s*2.83)
  }
  rug(-40.28,0,4.07,7.85,red);table(-40.09,-.46,2.1,1.18);chart(-40.1,.79,-.56)
  chair(-40.26,-1.62);chair(-40.26,.69,2)
  for(let s of sides){jar(-40.87,.79,s*.33-.56,teal);lamp(-40.73,2.33,3.61*s);wardrobe(-42.39,s*2.85,3)}
  point('Mapový salon Dierů',5,-35.15,-3,-1,.49)
  floor(6);mark('Velitelská terasa · dvojitá střecha');cornice(6)
  shade(-38.5,0,8.52,10.43,3.28,blue,true)
  shade(-38.5,0,5.934,6.43,4.26,plum,true)
  rug(-39.31,0,4.9,5.62,blue)
  for(let s of sides){
   lamp(-41.12,2.1,4.19*s,false);chest(-40.55,s*3.79,1.5,.62)
   box(-40.53,2.76,s*4.22,3.39,.084,.085,gold)
   line([-41.12,2.13,4.19*s],[-41.12,3.5,4.19*s],.021,iron)
   for(let j=0;j<4;j++)line([-42.51,3.22,s*(1.9+j*.46)],[-42.51,2.39,s*(1.9+j*.46)],.048,gold)
  }
  round(-39.76,0,0,.26,.81,walnut);round(-39.76,.81,0,.61,.09,brass)
  round(-39.76,.9,0,.52,.025,blue);block(-39.76,0,1.12,1.12)
  for(let j=0;j<16;j++){
   let c=Math.cos(j*Math.PI/8),s=Math.sin(j*Math.PI/8)
   line([-39.76+.47*c,.93,.47*s],[-39.76+(j%4?.37:.08)*c,.93,(j%4?.37:.08)*s],.014,j?bone:red)
  }
  floor(7);mark('Hláska · bývalá balista a dalekohled');cornice(7)
  const pivot=59.69
  round(pivot,.006,0,1.82,.044,walnut,32)
  for(let r of [1.71,1.34,.42])arc(pivot,.059,0,r,.032,bronze,36)
  for(let j=0;j<16;j++)round(pivot+1.54*Math.cos(j*.392699),.051,1.54*Math.sin(j*.392699),.049,.04,brass,6)
  for(let j=0;j<3;j++){
   const x=pivot+.68*Math.cos(j*2.0944),z=.68*Math.sin(j*2.0944)
   line([x,.07,z],[pivot,1.38,0],.065,oak)
   round(x,.05,z,.093,.092,brass)
  }
  block(pivot,0,1.21,1.19);round(pivot,1.31,0,.116,.19,gold)
  for(let [a,b,r,c] of [[-.78,-.44,.073,iron],[-.44,.1,.11,brass],[.1,.68,.139,walnut],[.68,.78,.16,gold],[.78,.79,.146,teal],[-.8,-.726,.082,bronze]]){
   line([pivot+a,1.56+a*.115,0],[pivot+b,1.56+b*.115,0],r,c,16)
  }
  for(let s of sides){
   let z=s*4.46
   box(59,.45,z,3.12,.13,.52,oak);block(59,z,3.12,.53)
   for(let x of [57.8,60.2])box(x,.2,z,.2,.4,.42,walnut)
   round(62.59,0,z,.068,1.42,plum);lamp(62.59,1.58,z,false);block(62.59,z,.22,.22)
  }
  round(55.56,.02,4.88,.079,4.4,walnut);block(55.56,4.88,.2,.2)
  for(let j=0;j<9;j++){
   const v=(n,t)=>[55.56-n*.23,4.3-t*(1-n/11)-n*.03,4.88+.17*Math.sin(n*1.1)]
   face(v(j,0),v(j+1,0),v(j+1,1),v(j,1),j===2?gold:plum)
  }
  mark('Tržiště · zábradlí atria')


  // Mezipalubní atrium. Přepážky zůstávají uzavřené po celé výšce.
  floor(3);block(-1.1,0,4.73,13.43)
  rail(1.19,-6.61,1.19,6.61);rail(-3.39,-6.61,-3.39,6.61)
  for(const s of sides)rail(-3.39,s*6.61,1.19,s*6.61)
  for(let n=0;n<11;n++)for(let j=0;j<4;j++){
   floor(j)
   const a=borders[n],b=borders[n+1],x=(a+b)/2,title=functions[n][j],span=edge(x,j),Z=Math.min(span-1.85,8.65)
   const salon=n===4&&j===2
   mark((n+1)+' · '+title)
   const here=(n===8||n===9)?[x-.31,.51,.04,1]:(j===3&&n===4)?[2.72,-4.41,-.98,1.26]:salon?[.12,-6.17,-.16,1]:[x+1.211,-.64,-.267,-1]
   point(title,j,...here)
   for(let s of sides){
    if(!salon&&!(j===3&&n===4)){
     pillar(x-2.91,s*3.31);pillar(x+2.976,s*3.31)
    }
    lamp(x+1.38,2.26,s*3.01)
    lamp(x-.224,2.12,s*Z)
    if(j>0&&n!==0)seascape(a+.155,s*(Z-.77),3)
   }
   lamp(x+1.42,2.16,0)
   if(n===8||n===9){
    if(j===0||j===1)imports(x,n,j)
    else if(n===8)shop(x,j)
    else lounge(x,j)
    trimShop(x,n,j)
   }else if(salon){
    for(let s of sides){
     for(let k=0;k<5;k++)orient(s<0?-2.726:3.568,-8.51+k*4.249,s<0?3:1,()=>stand(0,0,[teal,plum,blue,green,clay][k],(k+(s>0?1:0))%4))
     for(let t of sides)for(let k=-1;k<=1;k++){
      const u=t<0?-3.18:1.04
      round(u,0,k*5.868,.161,5.696,plum,8);block(u,k*5.868,.366,.366)
      for(let f of [.246,2.54,2.69,5.33])round(u,f,k*5.868,.208,.122,gold,8)
     }
    }
    for(let j=-2;j<=2;j++){
     let z=j*2.62;line([-3.31,4.45,z],[1.16,4.45,z],.021,rope)
     for(let k=0;k<7;k++){
      let u=-3.05+k*.611,h=4.451
      face([u,h,z],[u+.55,h,z],[u+.36,h-.6,z],[u+.171,h-.6,z],choose([teal,gold,red,blue]))
     }
     line([-1.116,5.64,z],[-1.116,3.81,z],.022,bronze);lamp(-1.116,3.6,z,false)
    }
    rug(-.546,0,2.32,14.4,plum)
   }else if(n===4&&j===3){
    for(let s of sides){stand(-.232,s*9.39,blue,s>0?0:1,false);chest(2.566,s*8.15)}
   }else if(n===2&&j===2){
    for(let s of sides){
     let z=s*5.787
     block(x,z,5.018,5.393);box(x,.244,z,5.07,.473,5.372,teal)
     for(let d of sides){
      box(x+d*2.54,.456,z,.313,.418,5.692,bone);box(x,.456,z+2.683*d,5.076,.418,.325,bone)
      box(x+d*2.54,.656,z,.33,.041,5.692,gold);box(x,.656,z+2.683*d,5.076,.041,.33,gold)
      for(let r of sides){round(x+d*2.541,.653,z+r*2.658,.185,.337,bronze);lamp(x+d*2.541,1.211,z+r*2.658,false)}
     }
     for(let i=0;i<18;i++)box(x+Math.sin(i*42)*1.679,.488,z+2.216*Math.cos(i*77),.26+rnd()*.808,.014,.028,0x68dcd6)
     for(let t of [-1,0,1])herbs(x+t*1.386,s*3.025,2.31)
     table(x,z+s*3.57,3.597,.515,.54)
    }
   }else if(n===6&&j===1||n===5&&j===1){
    for(let s of sides){
     for(let k=-1;k<=1;k++)for(let r=0;r<4;r++)berth(x+k*2.453,s*(3.816+r*1.548),0)
     herbs(x,s*2.511,2.22)
    }
   }else if((n===1&&j===2)||(n===6&&j===2)||(n===2&&j===3)){
    for(let s of sides){
     feast(x,s*4.486,4.85)
     shelf(x-3.69,5.4*s,3,1)
     stand(x,Z*s,j===3?teal:red,j===3?0:1,false)
     herbs(x+.645,s*5.56,2.32)
    }
   }else if(n===1&&j===3){
    for(let s of sides)for(let k of [-1,1]){
     let u=x+k*1.941,z=s*5.31
     rug(u,z,3.11,3.616,plum);table(u,z,2.01,1.183);box(u,.807,z,1.87,.052,1.073,teal)
     cards(u,.843,z);mug(u+.766,.836,z);jar(u-.7,.836,z,green)
     chair(u,z-.989);chair(u,z+.989,2)
    }
   }else if((n===0&&j===3)||(n===5&&j===3)||(n===6&&j===3)||(n===2&&j===1)){
    for(let s of sides){
     for(let k of [-1,1]){bed(x+1.81*k,s*4.09,n===6?bone:choose(fabrics),n===0);chest(x+1.82*k,s*2.785,.92)}
     if(n===6||n===2){shelf(x-2.39,s*6.76,s>0?2:0,1);herbs(x,s*5.73,2.21);table(x+1,s*6.644,2.146,.85);bowl(x+1,.79,s*6.644)}
     else{wardrobe(x-1.776,s*6.26,s>0?2:0);rug(x,4.81*s,1.21,3.099,teal)}
    }
   }else if((n===0&&j>0)||(n===3&&j===3)||(n===5&&j===2)){
    for(let s of sides){
     rug(x,s*4.39,4.55,3.62,j%2?blue:red);table(x,s*4.61,3.14,1.352);chart(x,.79,s*4.61)
     writing(x+.91,.79,s*4.61);chair(x,s*3.47,s<0?2:0)
     for(let k of [-1,0,1])shelf(x+k*1.696,s*6.619,s>0?2:0)
    }
   }else if((n===7&&j>=2)||(n===1&&j===1)){
    for(let s of sides){
     table(x,s*4.37,4.558,1.258)
     for(let k=-3;k<=3;k++){bowl(x+k*.589,.79,4.41*s);jar(x+k*.588,.79,s*4.102,choose(books),.842)}
     box(x,.62,s*7.327,2.46,1.229,1.66,iron);block(x,s*7.327,2.462,1.66)
     box(x,.53,s*6.48,1.331,.482,.065,lit)
     for(let k of [-1,1])round(x+k*.581,1.23,s*7.28,.455,.456,bronze)
     herbs(x+1.56,s*4.71,2.251)
    }
   }else if(n===5&&j===0||n===6&&j===0||n===4&&j===1){
    for(let s of sides){
     for(let k=-1;k<=1;k++)arms(x+k*1.839,s*5.97,s>0?2:0)
     table(x,4.043*s,3.451,1.031);chest(x+2.737,s*4.484)
     for(let k=-2;k<=2;k++){box(x+.57*k,.83,s*4.18,.071,.068,.62,steel);box(x+.57*k,.871,s*4.331,.256,.078,.05,bronze)}
    }
   }else if((n===1&&j===0)||(n===2&&j===0)||(n===7&&j===0)){
    for(let s of sides){
     for(let k=-2;k<=2;k++)for(let r of [0,1])barrel(x+k*1.075,s*(4.15+1.16*r),0,.511)
     if(n!==2)shelf(x,s*6.782,s>0?2:0,1)
     else{round(x,.02,s*7.611,1.12,1.716,bronze);block(x,s*7.611,2.24,2.24)}
    }
   }else{
    for(let s of sides){
     cacheRoom(x,s*4.75)
     if(n===0)for(let k of [-1,0,1])chest(x+k*1.573,s*2.68)
     else if(n===3&&j===2||n===10&&j===1)stand(x,s*7.72,teal,2,false)
     else if(n===10&&j===2)for(let k=0;k<6;k++)arc(x,.07+k*.122,s*7.626,1.076,.065,rope)
     else for(let k of [-1,1])crate(x+k*1.31,s*(Z+.12),.956)
    }
   }
  }
  point('Velitelská terasa',6,-41.97,-2.28,1,.62)
  point('Hláska s dalekohledem',7,56.16,1.17,1,-.28)
 }else{
  floor(2);mark('Náklad a kormidlo')
  shade(-10.68,0,5.054,4.796,2.495,teal,true)
  for(let s of sides){
   for(let j=-2;j<=2;j++)crate(j*1.338,s*2.639,1.027)
   for(let j of [-1,1])crate(j*1.34,s*2.639,.89,.958)
   barrel(6.26,2.388*s);arc(9.95,.069,s*2.067,.469,.056,rope)
   lamp(-8.539,2,1.951*s,false)
  }
  round(-11.953,0,0,.131,1.116,wood);block(-11.953,0,.4,.4)
  arc(-11.953,1.19,0,.486,.056,walnut,14,true)
  for(let k=0;k<8;k++)line([-11.953,1.19,0],[-11.953+.573*Math.sin(.7854*k),1.19+.573*Math.cos(.7854*k),0],.028,brass)
  for(let j=0;j<2;j++){
   floor(j)
   for(let x of [-10.91,-6.22,-1.84,2.46,5.59,10.333])lamp(x,2.21,0)
  }
  floor(1);mark('Kajuta a posádka')
  point('Kajuta kormidelníka',1,-5.27,-.093,-1,-.28)
  bed(-10.23,-1.97,teal);table(-9.98,1.897,2.291,1.07);chart(-10.21,.79,1.788);chair(-9.75,.891,2)
  shelf(-5.663,2.757,2);wardrobe(-5.57,-2.729);rug(-7.281,.343,3.675,1.178,plum)
  point('Dvanáct lůžek',1,-3.41,.481,1,.083)
  for(let s of sides){
   for(let k=-1;k<=1;k++){hammock(k*2.371,s*2.498,0,k);chest(k*2.216,s*1.658,.961,.527)}
   herbs(-1.55,1.913*s,2.277)
  }
  point('Kuchyňka',1,5.229,-.55,1,.48)
  table(7.84,2.19,3.55,.88);jar(8,.79,2.12);mug(7.42,.79,2.047);bowl(7.11,.79,2.127)
  shelf(6.11,-2.901,0,1);barrel(10.49,-1.886);chest(11.522,1.682)
  floor(0);mark('Tři oddělené sklady')
  for(let k=-1;k<=1;k++){
   let x=k*8
   point(['Soudky na zádi','Nákladní komora','Spíž na přídi'][k+1],0,x-2.879,.46,1,-.216)
   for(let s of sides)for(let j=-2;j<=2;j++){
    if(k===-1)barrel(x+j*1.085,s*1.84)
    else crate(x+j*1.01,s*1.917,.855)
   }
   if(k===1)shelf(x+3.427,0,1,1)
  }
 }
 function can(i,x,z){
  const [a,b]=ranges[i]
  return x>a+.36&&x<b-.36&&Math.abs(z)<edge(x,i)-.43&&!blocks[i].some(([u,v,w,h])=>Math.abs(u-x)<w+.188&&Math.abs(v-z)<h+.188)
 }
 mark('Plachty, výztuhy a praporce')
 return {catalog,masts,can,blocks,levels,edge,log,lights,spans,hatches,areas,rooms,ships,decks,ranges,top,U,walls,index,band}
}

function sarindar(id,L,B) {
 const P=[],C=[], cache=new Map(),big=id===2,kr=id===1
 const tar=0x30202a,oak=0x783c28,wood=0xb56737,plank=0xd49a5d,gold=0xffbd54,cream=0xffe6ad,cord=0x422934
 const paint=[0x147477,0x972d25,0x13485c][id],tile=[0x174849,0x38304a,0x147277][id]
 const free=[3.9,2.7,5.95][id], draft=[2.5,4.8,7.5][id],k=[.8,1,1.4][id]
 function tri(a,b,c,h){
  if(!cache.has(h))cache.set(h,new Color(h).convertSRGBToLinear().toArray())
  const col=cache.get(h); P.push(...a,...b,...c);C.push(...col,...col,...col)
 }
 function q(a,b,c,d,h){tri(a,b,c,h);tri(c,d,a,h)}
 function cube(x,y,z,l,h,w,c){
  const u=[x-l/2,y-h/2,z-w/2],v=[x+l/2,y+h/2,z+w/2]
  const p=Array.from({length:8},(_,i)=>u.map((e,j)=>i&(1<<j)?v[j]:e))
  for(const [a,b,d,e] of [[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2]])q(p[a],p[b],p[d],p[e],c)
 }
 function rod(a,b,r,h,n=5){
  const t=new Vector3(...b).sub(new Vector3(...a)).normalize()
  const u=t.clone().cross(Math.abs(t.y)>.9?new Vector3(1,0,0):new Vector3(0,1,0)).normalize().multiplyScalar(r)
  const v=t.clone().cross(u)
  function p(o,j){let d=2*Math.PI*j/n;return o.map((x,i)=>x+Math.cos(d)*u.getComponent(i)+Math.sin(d)*v.getComponent(i))}
  for(let j=0;j<n;j++)q(p(a,j),p(a,j+1),p(b,j+1),p(b,j),h)
 }
 const details=kr?makeKraken({P,C,cube,rod,q,tri}):makeVessel(big,{P,C,cube,rod,q,tri})
 // Bambusové výztuhy sledují vypouklou plochu plachty
 function sail(x,y,z,w,h,top,fold){
  const n=fold?3:8
  function at(i,j){
   const t=j/n,u=i/6,span=w*(1-.18*t)
   return [x+span*(u-.34),y+h*(t+(.07+.14*t)*(u-.34)+.045*(u-.4)**2),z+span*(.32*(u-.34)+.16*Math.sin(u*Math.PI))+.09*w*Math.sin(t*Math.PI)]
  }
  for(let j=0;j<=n;j++)for(let i=0;i<6;i++){
   const a=at(i,j),b=at(i+1,j)
   rod(a,b,(j===0||j===n?.065:.034)*k,j===0||j===n?gold:cord,4)
   if(j===n)continue
   const c=at(i+1,j+1),d=at(i,j+1)
   q(a,b,c,d,(j===0&&!fold)?paint:top?0xffdda0:id===0?0xffc674:kr?(j%2?0xb52e21:0xca4125):j%2?0xe58432:0xf39841)
   if(!i)rod(a,d,.048*k,oak,4)
   if(i===5)rod(b,c,.048*k,wood,4)
  }
  const clew=[x+.39*w,y-1.6,z+.21*w]
  for(let j=0;j<=n;j+=2)rod(at(6,j),clew,.016*k,cord,3)
  rod(clew,[x,free+.05,z],.021*k,cord,3)
  // Vlastní motiv hlavní plachty. Souřadnice kopírují trojúhelníky látky.
  if(Math.abs(x)<1&&z===0&&!top&&id){
   function silk(u,v,side){
    const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
    const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),D=at(i,j+1)
    return A.map((e,d)=>e+(a>b?a*(B[d]-e)+b*(C[d]-B[d]):b*(D[d]-e)+a*(C[d]-D[d]))+(d===2?.028*side*k:0))
   }
   for(let side of [-1,1]){
    function mark(u,v,r,t,h=cream){
     for(let i=0;i<32;i++){
      const point=(m)=>silk(u+r*Math.sin(m*Math.PI/16),v+t*Math.cos(m*Math.PI/16),side)
      tri(silk(u,v,side),point(i),point(i+1),h)
     }
    }
    function stroke(fn,t,col){
     const dot=(i,s)=>{
      let [a,b]=fn(i/28),[ax,ay]=fn(i/28-.001),[bx,by]=fn(i/28+.001)
      const dx=bx-ax,dy=by-ay,m=Math.hypot(dx,dy)
      return silk(a+s*t*dy/m,b-s*t*dx/m,side)
     }
     for(let i=0;i<28;i++)q(dot(i,-1),dot(i,1),dot(i+1,1),dot(i+1,-1),col)
    }
    if(kr){
     mark(3,4.92,.76,.77)
     for(let sign of [-1,1]){
      for(let j=0;j<3;j++)stroke(t=>[3+sign*(.13+j*.245+t*(.18+j*.59)+.14*Math.sin(6*t)),4.53-(1.46-j*.36)*t+.26*Math.sin(t*7+j*.55)],.098,cream)
     }
     mark(2.71,4.77,.14,.12,paint);mark(3.29,4.77,.14,.12,paint)
    }else{
     mark(3,5.08,.82,.8,cream)
     for(let j=0;j<3;j++)stroke(t=>[1+t*4,4.24-j*.37+.14*Math.sin(t*11+j*.55)],.087,cream)
    }
   }
  }
 }
 function mast(x,z,H,w,bottom,second,fold){
  rod([x,kr?3.1:free,z],[x,H,z],k*.174,oak,8)
  const top=H-1.9*k
  const gap=top-bottom
  sail(x,bottom,z,w,fold?1.12*k:gap*(second?.63:.9),false,fold)
  if(second)sail(x,bottom+gap*.71,z,w*.72,gap*.237,true,false)
  for(let s of [-1,1]){
   const p=[x,H-1.2*k,z],b=[x-s*.045*L,kr&&x< -2.5?6.86:free+1.11*k,s*B*(kr&&x< -13?.316:.41)]
   rod(p,b,.025*k,cord,3)
   rod(p,[x+s*.085*L,kr&&x< -2.5?6.35:free+1.05*k,big&&x>50&&z===0&&s>0?6.58:z],.023*k,cord,3)
  }
  for(let j=0;j<3;j++)cube(x,H-k*(.1+j*.35),z,.42*k,.13*k,.42*k,gold)
  const flag=(t,b)=>[x-3.5*k*t,H-k*(.3+t*.34+b*(1-t*.85)),z+.37*k*Math.sin(7*t)]
  for(let i=0;i<8;i++)q(flag(i/8,0),flag((i+1)/8,0),flag((i+1)/8,1),flag(i/8,1),i<2?gold:paint)
 }
 if(big)details.masts.forEach(([x,z],i)=>{
  const row=Math.floor(i/3),side=z!==0
  mast(x,z,[46,55,53,43][row]-(side?12:0),side?16:22,row===0?18:13,!side,false)
 })
 else for(let j=0;j<5;j++)mast(([-.382,-.226,-.01,.207,.381][j])*L,0,
  (kr?[21,24,28,21,15]:[12.4,15,17,13,9.4])[j],L*[.144,.181,.204,.174,.132][j],
  (kr?[11.5,10,8.35,7.4,6.1]:[8.3,6.9,6.32,6.1,5.72])[j],false,!kr&&(j===0||j===3||j===4))
 const g=new BufferGeometry()
 g.setAttribute('position',new BufferAttribute(new Float32Array(P),3))
 g.setAttribute('color',new BufferAttribute(new Float32Array(C),3))
 g.computeVertexNormals();g.computeBoundingBox()

 const {can,edge,index,...K}=details
 const {position,normal,color}=g.attributes
 const vertices=[position.array,normal.array,color.array]
 postMessage({id,K,vertices},vertices.map(a=>a.buffer))
}
self.onmessage=({data})=>data.forEach(([l,b],id)=>sarindar(id,l,b))

'use strict'
// x、z 是车站总图上的基准位置。海岛的活跃度只影响各自的纵深。
const lands=[
 {id:'novel',name:'小说岛',x:-86,z:-159,heat:.33,accent:'#f39770',words:'钟楼的影子慢慢扫过屋顶。临海那扇窗后，又有人写下了一页。'},
 {id:'book',name:'书籍岛',x:-17,z:-231,heat:.61,accent:'#cfdb72',words:'廊下摊开的书吸饱了潮气。拾级而上，能看见另一片海。'},
 {id:'film',name:'电影岛',x:79,z:-204,heat:.87,accent:'#ffbd58',words:'海风拂过座椅，露天影院正放映一场没有结尾的日落。'},
 {id:'code',name:'爱乐之城',x:175,z:-244,heat:.47,accent:'#ef9bad',words:'雨在方砖上敲着拍子。有人收起伞，牵起舞伴的手。'},
 {id:'model',name:'建模岛',x:251,z:-159,heat:.18,accent:'#c8c6ff',words:'光从清水混凝土的缝隙穿过，剩下空间的形状。'}
].map((d,i)=>({...d,r:21,index:i}))
const homeLand={id:'home',name:'归墟之岸',r:23.8,heat:1,origin:[0,0,0],turn:0},all=[homeLand,...lands]
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,sqrt,pow,exp,min,max,hypot,floor}=Math
const sat=x=>min(1,max(0,x)),lerp=(a,b,u)=>a+(b-a)*u,smooth=(a,b,x)=>{let k=sat((x-a)/(b-a));return k*k*(3-2*k)}
let seed=39271
const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),sym=()=>rand()*2-1
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d],norm=a=>{let m=hypot(...a)||1;return a.map(x=>x/m)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const rgb=h=>typeof h==='number'?[h>>16&255,h>>8&255,h&255].map(x=>x/255):h
const tone=(h,k)=>rgb(h).map(x=>x*k)
const wick=[101.15,15.35,3.2],stone=0x647884,basalt=0x354452,brass=0xd89745,black=0x27353e,wood=0x945739
function geometry(create){
 const b=[]
 function tri(a,c,e,h,m=0){
  let n=norm(cross(sub(c,a),sub(e,a))),v=rgb(h)
  if(!n[0]&&!n[1]&&!n[2])return
  for(let p of [a,c,e])b.push(...p,...n,...v,m)
 }
 function q(a,b,c,d,h,m){tri(a,b,c,h,m);tri(c,d,a,h,m)}
 function box(x,y,z,w,h,l,col,m=0){
  let p=i=>[x+(i&1?w:-w)*.5,y+(i&2?h:-h)*.5,z+(i&4?l:-l)*.5]
  for(let [a,b,c,e] of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[2,3,7,6],[0,4,5,1]])q(p(a),p(b),p(c),p(e),col,m)
 }
 function rod(a,b,r,h,m=0,R=r,n=7){
  let v=norm(sub(b,a)),side=norm(cross(v,abs(v[1])>.95?[1,0,0]:[0,1,0])),u=cross(v,side)
  const p=(o,t,w)=>o.map((x,j)=>x+(side[j]*cos(t)+u[j]*sin(t))*w)
  for(let i=0;i<n;i++){
   let k=i*TAU/n,j=k+TAU/n
   q(p(a,k,r),p(a,j,r),p(b,j,R),p(b,k,R),h,m)
   tri(b,p(b,k,R),p(b,j,R),h,m)
  }
 }
 function lump(x,y,z,w,h,l,col,m=0,n=8,rough=.21){
  let pts=[],phi=rand()*4
  for(let j=0;j<=4;j++){
   let a=(j/4-.5)*PI
   for(let i=0;i<n;i++){
    let t=i*TAU/n+phi+sym()*.14,sz=(1+sym()*rough)*cos(a)
    pts.push([x+w*sz*cos(t),y+h*(sin(a)+sym()*rough*cos(a)),z+l*sz*sin(t)])
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    let k=j*n+i,v=j*n+(i+1)%n
    q(pts[k],pts[v],pts[v+n],pts[k+n],tone(col,1+sym()*.085),m)
  }
 }
 create({tri,q,box,rod,lump})
 return new Float32Array(b)
}
function build(d){
 return geometry(kit=>{
 const {tri,q,box,rod,lump}=kit
 const root=d===homeLand,R=d.r

 const rx=root?24:R,rz=root?21:R*.935,phase=1.472*(d.index||0)+.214
 const rim=a=>1+.075*sin(3*a+phase)+.046*cos(a*5+phase)+.035*sin(9*a+phase)+.019*sin(17*a)
 function ground(x,z){
  const t=hypot(x/rx,z/rz),a=Math.atan2(z,x),r=t/(1+(rim(a)-1)*smooth(.63,.93,t))
  const slope=root?(1.9*sin(x*.14+z*.33)*.49+1.19)*smooth(3,10,z):0
  return (root?1:1.22)+.016*sin(1.4*x+z)+.016*cos(z*2.1)+slope-(root?1.73+slope:1.97)*smooth(.614,1.036,r)
 }
 const vertex=(i,j)=>{
   const a=i*TAU/92, r=[0,.21,.45,.586,.645,.702,.751,.786,.815,.85,.9,.947,1.02,1.165][j]
   const m=r*(1+(rim(a)-1)*smooth(.62,.93,r))
   const x=m*rx*cos(a),z=m*rz*sin(a)
   return [x,ground(x,z),z]
 }
 for(let j=0;j<13;j++)for(let i=0;i<92;i++){
  const c=j<8?0x84974e:j<9?0xb5ae78:0xd9c698
  q(vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1),c,1)
 }
 function grass(x,z,h,n,c=0x86994a){
  for(let i=0;i<n;i++){
   const X=x+sym()*.37,Z=z+sym()*.37,Y=ground(X,Z)-.011,H=h*(.42+.66*rand()),w=.007+.009*rand()
   const leaf=[X+sym()*.083+.17*H,Y+H,Z+sym()*.061]
   tri([X-w,Y,Z],[X+w,Y,Z+.018],leaf,tone(c,.68+rand()*.59),3)
   if(i%9===0)tri(leaf,[leaf[0]-.01,Y+H*.91,leaf[2]],[leaf[0]+.036,Y+H*1.34,leaf[2]-.02],0xd6c589,3)
  }
 }
 function tuft(x,y,z,w,c,n){
  lump(x,y,z,w*.83,w*.681,w*.784,tone(c,.81),7,6,.36)
  for(let j=0;j<n;j++){
   const a=rand()*TAU,v=sym(),r=sqrt(1-v*v)
   const X=x+w*r*cos(a),Y=y+w*.777*v,Z=z+w*r*sin(a),s=w*(.127+.293*rand())
   const color=tone(c,.89+v*.27+rand()*.26)
   tri([X-s,Y,Z],[X+s,Y+.053,Z+.05],[X,Y+s*1.52,Z-.17*s],color,17)
   tri([X,Y,Z-s],[X-.043,Y+s*.92,Z+s],[X+s,Y+s,Z],color,17)
  }
 }
 function shrub(x,y,z,w,c){tuft(x,y,z,w,c,36)}
 function tree(x,z,h,c=0x416745){
  const base=ground(x,z)-.096
  rod([x,base,z],[x+.047,base+h*.733,z],h*.035,0x52473a,11,h*.017,7)
  for(let i=0;i<7;i++){
   const a=i*2.391, r=i===6?0:h*(.141+.116*rand()),X=x+r*cos(a),Z=z+r*sin(a),Y=base+h*(.57+i*.063+sym()*.046)
   rod([x,base+h*.331,z],[X,Y,Z],h*.018,wood,11,h*.008,4)
   tuft(X,Y,Z,h*(.174+.086*rand()),tone(c,.806+.305*rand()),23)
  }
 }
 function blooms(x,y,z,w){
  for(let i=0;i<18;i++){
   const a=i*2.39,r=rand()*w,X=x+r*cos(a),Z=z+r*sin(a),Y=y+.15+rand()*.091,s=.024+rand()*.019
   const c=i%6===0?0xfbbf45:i%7===0?0xc3cbed:0xfffae5
   tri([X,Y-.21,Z],[X+s*.3,Y-.21,Z],[X+.039,Y,Z],0x779040,3)
   tri([X-s,Y,Z],[X+s,Y,Z-.016],[X,Y+.022,Z+s],c,3)
   tri([X+s,Y,Z],[X-s,Y,Z],[X,Y-.025,Z-s],c,3)
  }
 }
 for(let i=0;i<114;i++){
  let a=i*2.4,r=.82+.21*rand(),x=rx*r*cos(a),z=rz*r*sin(a)
  if(root?abs(z)<1.4:(x>9.63&&z>-1))continue
  const w=.174+1.53*rand()**3
  if(cos(a*4+phase)>.16)lump(x,max(-.25,ground(x,z))-.18,z,w,w*(.41+.52*rand()),w*.871,tone(0x6b736c,.63+.62*rand()),16,6,.36)
 }
 for(let j=0;j<130;j++){
  const a=j*2.399+phase,r=.65+.135*rand(),x=rx*r*cos(a),z=rz*r*sin(a),y=ground(x,z)
  if(y<.45||(root?abs(z)<1.8:(x>9.35&&z>-.1)))continue
  if((z<-5.15||x<-13.31)&&j%4===0)tree(x,z,2.38+rand()*3.68,tone(0x406a43,.82+rand()*.33))
  else if(sin(a*4+phase)>.16&&j%2)shrub(x,y,z,.37+.73*rand(),0x5a7641)
  grass(x,z,.276,18)
  if(j%6===0)blooms(x,y,z,.47)
 }
 Object.assign(kit,{grass,ground,tree,shrub,blooms})
 if(root){
  homeStation(kit)
  // 近景白雏菊的花瓣和花蕊分别朝向光源，花梗与花头共同摇摆。
  function daisy(x,z){
   const y=ground(x,z),h=.32+rand()*.29,w=.038+rand()*.03
   const p=[x+.072,y+h,z],a=rand()*TAU
   tri([x-.006,y-.18,z],[x+.006,y-.18,z],p,0x607432,3)
   const pt=(t,r,dy)=>[p[0]+cos(t)*r,p[1]+dy-sin(t)*r*.55,p[2]+sin(t)*r]
   for(let j=0;j<8;j++){
    let t=j*PI/4+a
    tri(p,pt(t-.285,w,.012),pt(t+.285,w,.011),0xfff9e5,18)
   }
   tri(pt(a,w*.35,.009),pt(a+2.09,w*.35,.009),pt(a+4.18,w*.35,.009),0xf4b62f,18)
  }
  for(let j=0;j<2000;j++){
   const x=sym()*16.42,z=1.38+rand()*11.6
   if(ground(x,z)>.53&&sin(x*.7+z)+cos(z*2.51)>.01)daisy(x,z)
  }
  for(let j=0;j<1660;j++){
   const x=sym()*17.16,z=1.38+rand()*11.6,y=ground(x,z)
   if(y<.49)continue
   grass(x,z,.23+.28*rand(),14)
   if(x>3&&x<14&&z>4.9)grass(x,z,.55,36)
  }
  for(let j=0;j<19;j++){
   let x=-14+rand()*27,z=-10.22-rand()*3.24
   if(abs(x+3.6)>2.6)tree(x,z,3.1+rand()*3.68)
  }
 }else{
  if(d.id==='book'||d.id==='novel')westIsland(d,kit)
  else if(d.id==='film')cinemaIsland(d,kit)
  else if(d.id==='code'){musicCity(kit);cityPerformers(kit)}
  else eastIsland(d,kit)
  // 前滩的草坡沿独立岛岸生长，中心留出步行空间。
  for(let j=0;j<510;j++){
   const x=sym()*14.3,z=10.53+rand()*5.4,y=ground(x,z)
   if(x>9.68||y<.49)continue
   grass(x,z,.21+rand()*.16,13,0x8fa253)
   if(j%8===0)blooms(x,y+.128,z,.493)
  }
  islandStation(kit,d)
 }
 })
}

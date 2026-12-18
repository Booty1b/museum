'use strict'
// u 沿站台，v 从轨道侧的缘石指向站房，h 从站台面起算。一单位为两米。
// 主岛沿 x 轴布站，各岛沿 z 轴布站；站棚、钟表和家具按同一套构造展开。
function stationKit(kit,d){
 const home=!d,id=d?.id||'home',Y=1.455
 const length=home?27:17,depth=home?4.67:2.465,first=home?-15:3,last=first+length
 const steel=0x315853,iron=0x34494a,zinc=0x708485,jade=0x51786e
 const wood=0x956445,timber=0x655142,ochre=0xb88b5c
 const ivory=0xe4e5db,putty=0xbab9ac,sky=0x698da1,pine=0x2f5945
 const palette={
  home:[0x245f59,0x406e69,0x729fd0,0xb3bce5],
  book:[0x365b48,0x536f5a,0xeee6c9,0xadbed0],
  film:[0x436063,0x415d69,0xb2707c,0xf4c7bd],
  novel:[0x445f57,0x58716d,0xc88b99,0xeee6ce],
  model:[0x426767,0x527879,0xa8b5d7,0xe6eded],
  code:[0x48293e,0x284550,0xe9b566,0xf3e1c7]
 }
 const [paint,tile,petal,bud]=palette[id]||palette.home
 const p=(u,h,v)=>home?[u,Y+h,-.83-v]:[13.285-v,Y+h,u]
 const b=(u,h,v,w,H,l,c,m=0)=>kit.box(...p(u,h,v),home?w:l,H,home?l:w,c,m)
 const pipe=(a,z,r,c,m=14,R=r,n=6)=>kit.rod(p(...a),p(...z),r,c,m,R,n)
 const {q,tri}=kit
 const rect=(u,h,v,w,H,c,m=0)=>q(p(u-w/2,h-H/2,v),p(u+w/2,h-H/2,v),p(u+w/2,h+H/2,v),p(u-w/2,h+H/2,v),c,m)
 const flat=(u,h,v,w,l,c,m=0)=>q(p(u-w/2,h,v-l/2),p(u+w/2,h,v-l/2),p(u+w/2,h,v+l/2),p(u-w/2,h,v+l/2),c,m)
 // 站台横断面中的斜撑、椽条和锚固件。
 function strut(u,h,v,H,V,w,r,c,m=14){
  const a=Math.atan2(V-v,H-h),dh=-sin(a)*r/2,dv=cos(a)*r/2
  const corner=i=>p(u+(i&1?w:-w)*.5,(i&2?H:h)+(i&4?dh:-dh),(i&2?V:v)+(i&4?dv:-dv))
  for(let [i,j,k,l] of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[2,3,7,6],[0,4,5,1]])
   q(corner(i),corner(j),corner(k),corner(l),c,m)
 }
 function railing(a,z,v){
  const n=Math.ceil((z-a)/1.21)
  for(let i=0;i<=n;i++)b(lerp(a,z,i/n),.283,v,.038,.566,.054,ivory,14)
  for(let j=0;j<3;j++)b((a+z)*.5,.114+j*.225,v,z-a+.047,j===2?.052:.037,.045,ivory,14)
 }
 function stairs(u,v,w,n,height){
  const delta=height/n
  for(let j=0;j<n;j++){
   const h=-height+(n-j-1)*delta/2
   b(u,h-.023,v+.163*(j+.5),w,(n-j-1)*delta+.046,.166,0x96988e,12)
   b(u,-delta*(j+1)-.009,v+.163*(j+.5),w+.005,.021,.182,putty,12)
  }
  for(let s of [-1,1]){
   let U=u+s*(w/2-.057)
   for(let t of [0,n])pipe([U,-delta*t-.04,v+t*.163],[U,.463-delta*t,v+t*.163],.014,zinc)
   pipe([U,.466,v],[U,.466-height,v+n*.163],.019,steel)
  }
 }
 function deck(){
  const x=first+length/2
  b(x,-.151,depth*.5,length,.281,depth,0x98988f,12)
  b(x,-.234,.013,length,.052,.039,0x5e6362,12)
  if(!home){
   for(let v of [.274,depth-.274])b(x,-.339,v,length,.251,.203,0x888984,12)
   for(let i=0;i<=7;i++){
    let u=3.386+i*2.316
    b(u,-.392,depth/2,.251,.269,depth-.061,0x858680,12)
    for(let v of [.298,depth-.298]){
     pipe([u,-1.837,v],[u,-.413,v],.153,0x797f7c,12,.145,10)
     pipe([u,-.681,v],[u,-.489,v],.174,0x626963,14,.174,10)
    }
   }
  }else b(x,-.412,depth/2,length-.123,.374,depth-.137,0x787b75,12)
  // 磨石板及沿线的黄橙色导盲砖。暗缝略低于主面。
  flat(x,-.006,depth/2,length,depth,0x777b78,12)
  const n=Math.ceil(length/.838),m=home?7:4
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const w=length/n,l=(depth-.389)/m
   flat(first+w*(i+.5),0,.389+l*(j+.5),w-.007,l-.006,tone(0xbdbcb1,.966+.066*rand()),12)
  }
  flat(x,0,.091,length,.182,0xd6d3c6,12)
  flat(x,.001,.037,length,.049,ivory)
  flat(x,.0008,.282,length,.2,0xb27229)
  const blocks=Math.round(length/.23)
  for(let i=0;i<blocks;i++){
   const w=length/blocks,u=first+(i+.5)*w
   flat(u,.002,.282,w-.008,.191,i%5===1?0xdaa93d:0xe1a83c)
   for(let k=0;k<4;k++){
    let v=.216+k*.044
    flat(u,.004,v,w-.033,.022,0xefbc5d)
    flat(u,.003,v+.014,w-.033,.007,0xc18934)
   }
  }
  b(x,-.018,.036,length,.031,.075,ivory,12)
  if(home){
   for(let [a,z] of [[first+.052,-12.661],[-10.862,-8.644],[1.577,7.406],[9.318,last-.052]])railing(a,z,depth-.077)
   for(let u of [-11.771,8.359])stairs(u,depth,1.73,5,.455)
  }else{
   railing(3.066,6.993,depth-.063)
   railing(9.009,19.923,depth-.063)
   stairs(8,depth,1.874,3,.235)
   for(let u of [3.05,19.95]){
    for(let v of [.492,1.495,2.403])b(u,.279,v,.051,.566,.051,ivory,14)
    for(let h of [.107,.331,.559])b(u,h,1.456,.055,.041,1.955,ivory,14)
   }
  }
 }
 function lamp(u,v){
  pipe([u,0,v],[u,2.206,v],.036,zinc,14,.024,8)
  pipe([u,0,v],[u,.236,v],.051,paint)
  pipe([u,2.026,v],[u,2.247,v-.227],.027,steel)
  b(u,2.251,v-.356,.134,.058,.464,steel,14)
  b(u,2.21,v-.367,.116,.029,.393,ivory,4)
 }
 function bench(u,v,w=1.516){
  // 铸钢椅脚、四块坐板和向后斜靠的旧木椅背。
  for(let s of [-1,1]){
   const U=u+s*.348*w
   b(U,.021,v,.091,.04,.298,iron,14)
   b(U,.124,v,.049,.196,.081,iron,14)
   b(U,.189,v,.062,.044,.313,steel,14)
   strut(U,.168,v+.12,.481,v+.202,.047,.034,steel)
  }
  for(let j=0;j<4;j++)b(u,.226,v+(j-1.5)*.079,w,.037,.07,tone(wood,.902+.151*rand()),11)
  for(let j=0;j<3;j++){
   let h=.303+j*.079,V=v+.127+.019*j
   b(u,h,V,w,.068,.033,tone(wood,.958+.11*rand()),11)
   for(let s of [-1,1])rect(u+s*.348*w,h,V-.0178,.013,.013,zinc,14)
  }
 }
 function flowerBed(u,v,w){
  b(u,.102,v,w,.204,.286,timber,11)
  b(u,.21,v,w+.037,.06,.314,wood,11)
  flat(u,.241,v,w-.033,.248,0x483e34)
  for(let j=0;j<floor(w/.139);j++){
   let U=u-w/2+.09+j*.139,V=v+.04*sym(),h=.35+.096*rand()
   for(let k=0;k<7;k++){
    const a=k*2.394,t=.092+.047*rand()
    tri(p(U,.252,V),p(U+sin(a)*t,.312+.107*rand(),V+t*cos(a)),p(U-.049,.306,V+.016),k%2?0x4e8052:0x45694a,7)
   }
   for(let k=0;k<16;k++){
    let a=k*2.399,r=sqrt(k)*.021,x=U+r*cos(a),z=V+r*sin(a),y=h-.676*r
    let c=tone(j%3?petal:bud,.886+.184*rand())
    tri(p(x-.026,y,z),p(x+.031,y+.008,z+.017),p(x+.011,y-.038,z),c,7)
    tri(p(x-.024,y+.011,z+.026),p(x+.016,y+.024,z-.031),p(x+.019,y-.029,z),c,7)
    tri(p(x-.019,y+.017,z-.022),p(x+.014,y+.029,z),p(x+.027,y-.009,z-.026),c,7)
   }
  }
 }
 function ivy(u,v,side){
  // 藤从檐角穿过三角支撑，自然垂向立柱。
  for(let k=0;k<3;k++){
   const L=.447+.857*rand()
   let last=p(u,1.925,v)
   for(let i=0;i<17;i++){
    let t=i/16,h=1.942-L*t,U=u+.059*sin(t*9+k*3)+side*(.087*k+.118*(1-t)),V=v+.064*cos(t*10+k)
    let s=(i%2?-1:1)*(.037+.051*rand())*(1-.36*t)
    const own=p(U,h,V),tip=p(U+s,h-.116,V+.017)
    tri(last,p(U-.012,h,V),p(U+.011,h-.017,V),0x416347,7)
    tri(own,p(U-.026,h-.064,V-.042),tip,i%3?0x628746:0x7e994d,7)
    tri(own,p(U+s,h-.044,V+.047),tip,i%2?0x4a6939:0x6c8641,7)
    last=own
   }
  }
 }
 function bell(u,v,k){
  pipe([u,1.883,v],[u,1.722,v],.0037,timber,14,.0037,4)
  pipe([u,1.664,v],[u,1.728,v],.047,sky,8,.018,10)
  pipe([u,1.65,v],[u,1.665,v],.044,ivory,14,.048,10)
  pipe([u,1.658,v],[u,1.526,v],.003,wood,11,.003,4)
  const color=[ivory,petal,bud][k%3]
  q(p(u-.017,1.533,v),p(u+.017,1.533,v+.009),p(u+.04,1.386,v-.026),p(u+.002,1.371,v-.034),color,7)
 }
 function sign(u,v){
  // 正反搪瓷面的可印刷范围 2.12 × 0.67，面到中心 0.04。
  for(let s of [-1,1]){
   b(u+s*1.096,.719,v,.058,1.437,.063,paint,14)
   b(u+s*1.096,.106,v,.09,.213,.089,iron,14)
  }
  b(u,.93,v,2.211,.752,.062,iron,14)
  b(u,.93,v,2.127,.676,.08,ivory,12)
  b(u,1.318,v,2.274,.031,.112,paint,14)
  flowerBed(u,v-.137,1.972)
 }
 function clock(u,v){
  // 沿月台两个方向均能读到钟面。长短刻度分印，秒针为朱色。
  const y=1.412
  b(u,1.733,v,.047,.213,.064,steel,14)
  b(u,y,v,.123,.432,.435,iron,14)
  for(let s of [-1,1]){
   pipe([u+.061*s,y,v],[u+.071*s,y,v],.195,ivory,12,.195,36)
   const mark=(a,r,w)=>p(u+.073*s,y+r*cos(a)-w*sin(a),v+s*(r*sin(a)+w*cos(a)))
   for(let i=0;i<60;i++){
    let a=i*TAU/60,r=i%5?.173:.144,w=i%5?.002:.006
    q(mark(a,r,-w),mark(a,.183,-w),mark(a,.183,w),mark(a,r,w),iron)
   }
   // 用窄条沿钟面排出四个方向的阿拉伯数字。
   const digits=[[-.012,.119,'0110000'],[.012,.119,'1101101'],[.12,0,'1111001'],[0,-.12,'1011111'],[-.12,0,'1111011']]
   for(let [l,h,mask] of digits){
    const lines=[[0,1,1,.22],[.51,.5,.22,1],[.51,-.5,.22,1],[0,-1,1,.22],[-.51,-.5,.22,1],[-.51,.5,.22,1],[0,0,1,.22]]
    for(let i=0;i<lines.length;i++)if(mask[i]==='1'){
     let [x,b,w,H]=lines[i]
     const P=(a,k)=>p(u+.074*s,y+h+.015*(b+k*H),v+s*(l+.015*(x+a*w)))
     q(P(-.5,-.5),P(.5,-.5),P(.5,.5),P(-.5,.5),iron)
    }
   }
   for(let [a,r,R,z,w,col] of [[1.116,-.024,.106,.076,.007,iron],[4.213,-.022,.154,.078,.005,iron],[2.412,-.047,.166,.081,.002,0xcb533e]]){
    const T=(t,l)=>p(u+z*s,y+t*cos(a)-l*sin(a),v+s*(t*sin(a)+l*cos(a)))
    q(T(r,-w),T(R,-w),T(R,w),T(r,w),col)
   }
  }
 }
 function canopy(stops,clockAt){
  const a=stops[0]-.341,z=stops[stops.length-1]+.341,w=z-a,u=(a+z)/2
  const v=home?1.594:1.246,half=home?1.514:1.169,post=half-.481
  const eave=1.921,rise=half*.261,peak=eave+rise
  for(let s of [-1,1]){
   const edge=v+half*s,t=v+post*s
   // 木质内檐和折边立缝金属屋顶。
   for(let [delta,col,m] of [[0,tile,14],[-.053,0x6e745f,11]])
    q(p(a,eave+delta,edge),p(z,eave+delta,edge),p(z,peak+delta,v),p(a,peak+delta,v),col,m)
   b(u,eave-.049,edge,w+.083,.112,.067,paint,14)
   b(u,eave-.082,t,w,.108,.092,paint,14)
   b(u,eave+rise*.468-.079,v+s*half*.53,w,.079,.075,wood,11)
   for(let x of [a,z])strut(x,eave-.029,edge,peak-.025,v,.065,.088,paint)
   const n=Math.ceil(w/.278)
   for(let i=0;i<=n;i++){
    let x=a+w*i/n
    q(p(x-.009,eave,edge),p(x+.003,eave+.022,edge),p(x+.003,peak+.022,v),p(x-.009,peak,v),steel,14)
    q(p(x+.003,eave+.022,edge),p(x+.013,eave,edge),p(x+.013,peak,v),p(x+.003,peak+.022,v),jade,14)
    if(!(i%2))strut(x,eave-.084,edge,peak-.079,v,.039,.061,wood,11)
   }
   for(let [i,x] of stops.entries()){
    b(x,.915,t,.077,1.829,.085,paint,14)
    b(x,.169,t,.115,.334,.125,iron,14)
    b(x,.039,t,.16,.078,.17,steel,14)
    b(x,.357,t,.098,.054,.1,ivory,14)
    b(x,1.687,t,.117,.196,.108,steel,14)
    strut(x,1.452,t,1.809,t-s*.391,.071,.065,paint)
    strut(x,1.835,t,peak-.073,v,.078,.091,paint)
    if(i>0)pipe([x,1.473,t],[x-.379,1.827,t],.027,paint,14,.027,4)
    if(i+1<stops.length)pipe([x,1.473,t],[x+.379,1.827,t],.027,paint,14,.027,4)
   }
  }
  b(u,peak+.021,v,w+.112,.074,.123,paint,14)
  for(const [i,x] of stops.entries()){
   b(x,1.818,v,.08,.083,2*post+.109,paint,14)
   b(x,(1.822+peak)*.5,v,.066,peak-1.823,.065,paint,14)
   if(i>0){
    let U=(x+stops[i-1])*.5
    for(let t of [-1,1])b(U+t*.292,1.977,v,.012,.218,.012,iron,14)
    b(U,1.875,v,.816,.062,.134,iron,14)
    b(U,1.832,v,.759,.032,.102,ivory,4)
   }
  }
  const front=v-half,rear=v+half
  if(clockAt!==null)clock(clockAt,v)
  ivy(stops[0],front+.468,1)
  ivy(stops[stops.length-1],rear-.469,-1)
  ivy(stops[1],rear-.443,1)
  ivy(stops[stops.length-2],front+.465,-1)
  for(let i=0;i<3;i++)bell(a+1.012+2.17*i,front,i)
  pipe([a+.287,.038,rear-.237],[a+.287,1.609,rear-.237],.029,steel)
  pipe([a+.287,1.609,rear-.237],[a+.287,1.906,rear],.029,steel)
 }
 // 各站留给旅人的设施不同。柜体厚度、搁板间距与站内长椅按同一比例。
 function cabinet(u,v,type){
  const machine=type==='drinks',books=type==='library'
  const frame=machine?0xe5e1d3:books?timber:paint
  const d=machine?.432:.263,V=v-d/2
  b(u,.047,v,.597,.094,d-.022,iron,14)
  b(u,.53,v,.663,.928,d,frame,machine?14:11)
  b(u,1.004,v,.695,.03,d+.028,frame,14)
  if(machine){
   rect(u,.701,V-.002,.575,.496,0x455869,8)
   for(let j=0;j<3;j++){
    let h=.478+j*.161
    b(u,h,V-.013,.578,.027,.03,ivory,14)
    for(let i=-4;i<=4;i++){
     let x=u+i*.062
     const c=[0x3d6479,0xc2c0a4,0xa84e42,0x537358,0x759aae][(j*6+i+4)%5]
     rect(x,h+.079,V-.01,.046,.109,c)
     rect(x,h+.079,V-.013,.045,.029,ivory)
     rect(x,h+.138,V-.008,.026,.012,steel,14)
     rect(x,h,V-.032,.033,.015,iron,14)
    }
   }
   rect(u+.153,.361,V-.012,.172,.111,iron,14)
   rect(u+.194,.385,V-.014,.059,.033,0xbecdd9,8)
   rect(u+.131,.397,V-.015,.012,.063,zinc,14)
   b(u,.193,V-.012,.391,.124,.027,iron,14)
   b(u,.227,V-.043,.412,.062,.052,steel,14)
  }else if(books){
   for(let i=0;i<4;i++){
    let h=.136+i*.209
    b(u,h,V-.042,.638,.026,.119,wood,11)
    for(let j=0;j<17;j++){
     let H=.114+rand()*.057,U=u+(j-8)*.032
     const c=[0x465e5c,0xa49882,0xa25d47,0xd4b58e,0x657485][floor(rand()*5)]
     b(U,h+.014+H/2,V-.028,.029,H,.111,c,11)
     rect(U,h+.087,V-.086,.021,.007,putty)
    }
   }
   for(let s of [-1,1])b(u+s*.316,.53,V-.064,.03,.931,.151,wood,11)
   b(u,1.024,V,.708,.041,.534,paint,14)
  }else{
   rect(u,.622,V-.002,.548,.603,0xe7e3d4,12)
   for(let j=0;j<17;j++){
    rect(u,.866-j*.029,V-.004,.466,.009,j%4?zinc:iron,14)
   }
   rect(u,.204,V-.004,.292,.052,iron,14)
   b(u,.243,V-.028,.323,.018,.062,steel,14)
   b(u,.332,V-.073,.631,.034,.146,wood,11)
  }
 }
 function provisions(){
  if(home){
   cabinet(1.931,4.224,'drinks')
   cabinet(2.643,4.224,'drinks')
   cabinet(-9.124,4.204,'timetable')
   // 窗下长凳与站房背面的小花圃。
   for(let x of [-6.736,-.452]){
    b(x,-.112,8.081,1.812,.224,.412,0x85877f,12)
    b(x,-.311,8.081,1.725,.253,.339,0x89887e,12)
    flowerBed(x,8.087,1.704)
   }
  }else{
   const kinds={book:'library',film:'drinks',code:'drinks',novel:'timetable',model:'timetable'}
   cabinet(16.127,2.026,kinds[id]||'timetable')
  }
 }
 function ticketHall(){
  // 主站房的雨切、木推窗及出挑的入口山墙。前后各有一排采光窗。
  const x=-3.6,V=5.947,W=4.96,L=1.984,H=1.969,T=2.848
  b(x,-.231,V,W*2+.267,.462,L*2+.347,0x898b81,12)
  b(x,H/2,V,W*2,H,L*2,0xe3dbc7,12)
  for(let s of [-1,1]){
   const v=V+s*L,edge=V+2.218*s
   const roof=(X,t,k)=>p(X,T-(T-H)*t+k,V+2.218*s*t)
   const l=x-W-.299,r=x+W+.299
   for(let [k,col,m] of [[0,0x405661,14],[-.081,timber,11]])
    q(roof(l,0,k),roof(l,1,k),roof(r,1,k),roof(r,0,k),col,m)
   for(let i=0;i<66;i++){
    let X=l+(r-l)*i/65
    q(roof(X,0,0),roof(X+.012,0,.031),roof(X+.012,1,.031),roof(X,1,0),zinc,14)
    q(roof(X+.012,0,.031),roof(X+.023,0,0),roof(X+.023,1,0),roof(X+.012,1,.031),iron,14)
    if(i%2===0)strut(X,H-.093,edge,H+.103,edge-.45*s,.042,.058,wood,11)
   }
   b(x,H-.048,edge,2*W+.718,.142,.071,steel,14)
   b(x,H-.143,v,2*W+.063,.11,.151,paint,11)
   for(let X of [l,r])strut(X,H-.036,edge,T-.026,V,.114,.151,paint)
   let X=x+s*W
   tri(p(X,H,V-L),p(X,H,V+L),p(X,T-.059,V),0xd5cdb7,12)
   for(let j=0;j<10;j++){
    b(x,.034+j*.056,v,2*W,.052,.061,tone(0x71594a,.93+.116*rand()),11)
    b(X,.034+j*.056,V,.061,.052,L*2,timber,11)
   }
   for(let j=-4;j<=4;j++){
    let u=x+j*1.081
    b(u-.527,.938,v,.066,1.873,.093,paint,11)
    if(abs(j)<=1)continue
    b(u,1.008,v,.996,.953,.146,timber,11)
    b(u,1.007,v+.036*s,.894,.819,.099,sky,8)
    b(u,1.007,v+.101*s,.035,.846,.032,paint,11)
    for(let y of [.884,1.219])b(u,y,v+.094*s,.909,.026,.031,paint,11)
    b(u,.536,v+.089*s,1.039,.061,.139,ivory,11)
    b(u,1.548,v+.125*s,1.069,.058,.272,paint,14)
   }
   for(let j=-1;j<=1;j++){
    b(X,1.061,V+j*1.072,.104,.976,.922,paint,11)
    b(X+.046*s,1.064,V+j*1.072,.024,.869,.779,sky,8)
    b(X+.063*s,1.064,V+j*1.072,.023,.894,.024,paint,11)
    b(X+.064*s,1.202,V+j*1.072,.022,.023,.792,paint,11)
    b(X+.064*s,.542,V+j*1.072,.136,.058,.967,ivory,11)
   }
   for(let j=-3;j<=3;j++)b(X+.022*s,2.221,V+j*.084,.052,.296,.051,paint,11)
   // 双扇玻璃推拉门，门框留出深色凹口。
   b(x,.734,v,2.657,1.468,.144,0x223639,12)
   for(let k of [-1,1]){
    let u=x+k*.496
    b(u,.677,v+s*.096,.963,1.354,.103,paint,11)
    b(u,.823,v+s*.151,.856,.931,.029,sky,8)
    b(u,.823,v+s*.174,.033,.954,.023,timber,11)
    b(u,.913,v+s*.173,.866,.033,.024,timber,11)
    b(x+k*.104,.598,v+s*.207,.019,.251,.024,putty,14)
    b(x+k*1.455,.948,v+s*.186,.119,1.895,.135,paint,11)
    b(x+k*1.455,.12,v+s*.186,.154,.24,.166,iron,14)
   }
   const g=v+s*.396
   tri(p(x-1.744,1.862,g),p(x+1.744,1.862,g),p(x,2.635,g),ivory,12)
   for(let k of [-1,1]){
    const X=x+k*1.81
    q(p(X,1.829,g+s*.094),p(x,2.698,g+s*.094),p(x,2.698,v-s*1.822),p(X,1.829,v-s*1.822),0x39535a,14)
    pipe([X,1.828,g+s*.097],[x,2.689,g+s*.097],.055,paint,14,.053,5)
    for(let j=1;j<7;j++)b(x+.163*k*j,2.119,g+s*.024,.054,.375-j*.04,.042,paint,11)
   }
   b(x,1.892,g,3.629,.117,.104,paint,11)
  }
  b(x,T+.016,V,2*W+.794,.118,.163,iron,14)
  // 主站房额匾，贴图中心 (−3.6,3.025,−4.66)。
  b(x,1.57,3.904,1.976,.496,.091,paint,14)
  b(x,1.57,3.856,1.865,.412,.042,ivory,12)
  b(x,-.21,8.184,3.328,.418,.421,putty,12)
  stairs(x,8.337,2.642,5,.455)
  // 窗口前的搁板、列车时刻表和墙上检修箱。
  b(x-2.166,.549,3.741,1.192,.054,.349,wood,11)
  b(x-2.166,1.292,3.847,.467,.115,.039,paint,14)
  b(x+2.211,.883,3.786,1.012,.713,.069,steel,14)
  rect(x+2.211,.883,3.749,.932,.621,0xe1e2d6)
  for(let j=0;j<12;j++){
   let y=1.146-j*.046
   rect(x+2.211,y,3.746,.914,.023,j%4===0?0x6a8791:0xb6b9b5)
   for(let i=0;i<6;i++)rect(x+1.826+i*.151,y,3.743,.071,.008,iron)
  }
  for(let u of [x-4.746,x+4.746]){
   pipe([u,.036,3.741],[u,1.933,3.741],.032,zinc)
   b(u,.493,3.833,.251,.426,.171,0x798a8b,14)
  }
 }
 return {deck,bench,flowerBed,sign,canopy,lamp,ticketHall,provisions}
}

function islandStation(kit,d){
 const {deck,canopy,sign,bench,lamp,flowerBed,provisions}=stationKit(kit,d)
 deck()
 canopy([4.47,6.95,10.4,12.9,15.38],10.4)
 sign(11.65,2.085)
 bench(5.714,1.934)
 bench(14.15,1.934)
 lamp(18.784,2.094)
 flowerBed(17.267,2.161,1.287)
 provisions()
}

function homeStation(kit){
 const {deck,canopy,sign,bench,lamp,flowerBed,ticketHall,provisions}=stationKit(kit)
 deck()
 ticketHall()
 // 长椅上留一盏提灯与信笺，旁边是旧皮箱。局部单位为两米。
 const {box,rod,tri}=kit
 const leather=0x724533,strap=0x432e26,bronze=0xc09353
 const x=7.79,z=-3.186
 box(x,1.629,z,.516,.345,.213,leather,11)
 for(let s of [-1,1]){
  box(x+s*.162,1.629,z,.037,.355,.224,strap)
  box(x+s*.162,1.647,z+.115,.043,.056,.012,bronze,14)
  rod([x+s*.061,1.791,z],[x+s*.061,1.843,z],.009,bronze)
 }
 rod([x-.062,1.843,z],[x+.062,1.843,z],.012,strap)
 box(6.866,1.705,-3.189,.162,.005,.099,0xe7dfc9)
 tri([6.785,1.708,-3.238],[6.947,1.708,-3.238],[6.866,1.708,-3.166],0xbda889)
 const disk=(a,b,r,R,c,m=14)=>rod([6.261,a,-3.212],[6.261,b,-3.212],r,c,m,R,18)
 disk(1.7,1.743,.078,.057,strap)
 disk(1.743,1.881,.051,.047,0xffb660,4)
 disk(1.881,1.934,.081,.03,bronze)
 for(let s of [-1,1])rod([6.261+s*.063,1.731,-3.212],[6.261+s*.063,1.894,-3.212],.005,strap)
 for(let i=0;i<12;i++){
  const f=j=>[6.261+.084*cos(j*PI/12),1.899+.129*sin(j*PI/12),-3.212]
  rod(f(i),f(i+1),.004,bronze,14,.004,4)
 }
 // 发车信号机
 box(14.5,1.966,-1.246,.079,1.96,.079,0x566064,14)
 box(14.5,2.954,-1.246,.154,.463,.21,0x253238,14)
 for(let j=0;j<2;j++)rod([14.42,3.062-.197*j,-1.246],[14.393,3.062-.197*j,-1.246],.062,j?0x273832:0xed3923,j?0:25,.061,12)
 canopy([-13.689,-11.233,-8.744,-6.324],-8.744)
 canopy([-.724,1.146,2.947,5.453,8.034,10.624],2.947)
 sign(1.92,1.93)
 for(let u of [-12.431,-9.987,6.669,9.331])bench(u,2.408,1.736)
 for(let u of [-13.857,-8.762,2.343,10.754])flowerBed(u,3.372,1.386)
 for(let u of [-14.574,11.559])lamp(u,2.563)
 provisions()
}

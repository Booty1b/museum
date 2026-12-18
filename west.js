'use strict'

// 两处岸线用同一建筑模数。局部坐标以立面为基准，u 沿墙，v 向上，t 向室外。
// 长度单位为两米。廊下家具、书架、门窗和台阶按此比例独立建模。
function westIsland(d,kit){
 if(d.id!=='book' && d.id!=='novel')return
 const {tri,q,box,rod,tree,shrub,ground,grass}=kit
 const iron=0x3b4748,steel=0x7c8a89,cedar=0x956c4f,teak=0xac8863,walnut=0x644f3e
 const porcelain=0xeeeade,plaster=0xd9d2bd,clay=0xa65e47,sill=0xc4bca7,paver=0xb9b4a7
 const reed=0x5a744e,leaves=0x42604b,waterGlass=0x658393,shade=0x233436
 const pick=a=>a[floor(rand()*a.length)]
 // 立面、带厚度的构件、钢管和板条。重复的细杆省去不可见的端盖。
 function frame(x,y,z,a=0){
  const c=cos(a),s=sin(a)
  const p=(u,v,t=0)=>[x+u*c+t*s,y+v,z-u*s+t*c]
  function face(u,v,t,w,h,col,m=0){
   q(p(u-w/2,v-h/2,t),p(u+w/2,v-h/2,t),p(u+w/2,v+h/2,t),p(u-w/2,v+h/2,t),col,m)
  }
  function solid(u,v,t,w,h,l,col,m=0){
   if(!a)return box(x+u,y+v,z+t,w,h,l,col,m)
   let pt=i=>p(u+(i&1?w:-w)/2,v+(i&2?h:-h)/2,t+(i&4?l:-l)/2)
   let vtx=Array.from({length:8},(_,i)=>pt(i))
   for(let [i,j,k,b] of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[2,3,7,6],[0,4,5,1]])
    q(vtx[i],vtx[j],vtx[k],vtx[b],col,m)
  }
  function batten(u,v,t,w,h,l,col,m=11){
   const r=u+w/2,b=u-w/2,y=v+h/2,Y=v-h/2,z=t+l/2,Z=t-l/2
   face(u,v,z,w,h,col,m)
   for(let i of [b,r])q(p(i,y,z),p(i,y,Z),p(i,Y,Z),p(i,Y,z),tone(col,.84),m)
  }
  const pipe=(u,v,r,col=iron,m=14,n=6)=>rod(p(...u),p(...v),r,col,m,r,n)
  const move=(u,v,t,angle=0)=>frame(...p(u,v,t),a+angle)
  return {p,face,solid,pipe,move,batten}
 }
 function railing(f,w,h=.54,spacing=.87){
  const n=Math.ceil(w/spacing)
  const {p,solid}=f
  solid(0,h,0,w+.035,.032,.044,iron,14)
  for(let i=0;i<=n;i++)solid(w*(i/n-.5),h/2,0,.022,h,.026,iron,14)
  for(let j=1;j<4;j++){
   let v=h*j/4
   q(p(-w/2,v,0),p(w/2,v,0),p(w/2,v+.008,0),p(-w/2,v+.008,0),steel,14)
  }
 }
 function steps(f,w,n,rise=.083,tread=.166,rails=true){
  const {solid,pipe}=f
  for(let i=0;i<n;i++){
   const h=(i+.5)*rise,l=(i+.5)*tread
   solid(0,-h,l,w,rise,tread*1.025,0xacaa9e,12)
   solid(0,-h+rise/2-.011,l+.008,w+.008,.022,tread+.016,sill,12)
  }
  for(let s of [-1,1])if(rails){
   const u=s*(w/2-.105)
   let count=Math.ceil(n/6)
   for(let i=0;i<=count;i++){
    let k=(n-1)*i/count
    pipe([u,-(k+1)*rise,(k+.5)*tread],[u,.463-k*rise,(k+.5)*tread],.012)
   }
   pipe([u,.463,.5*tread],[u,.463-rise*(n-1),tread*(n-.5)],.018,steel)
  }
 }
 function streetlight(x,y,z,h=1.71){
  const {solid,pipe}=frame(x,y,z)
  pipe([0,-.071,0],[0,h,0],.024,iron,14,8)
  solid(0,h,.11,.12,.055,.374,iron,14)
  solid(0,h-.038,.19,.092,.019,.181,0xf3e7cd,4)
  solid(0,.066,0,.096,.154,.096,steel,14)
 }
 function bench(f,w=1.27){
  for(let s of [-1,1]){
   f.solid(w*.352*s,.102,0,.082,.211,.247,iron,14)
   f.solid(w*.352*s,.29,-.14,.029,.28,.039,iron,14)
  }
  for(let j=0;j<4;j++)f.solid(0,.214,(j-1.5)*.071,w,.044,.061,teak,11)
  for(let j=0;j<2;j++)f.solid(0,.33+j*.078,-.116,w,.061,.039,teak,11)
 }
 function table(f){
  const {solid}=f
  solid(0,.356,0,.683,.031,.424,teak,11)
  for(let s of [-1,1]){
   solid(.294*s,.172,0,.037,.331,.333,iron,14)
   solid(.519*s,.226,0,.217,.028,.222,cedar,11)
   solid(.626*s,.347,0,.028,.225,.221,walnut,11)
   for(let i of [-1,1])solid(.519*s,.11,i*.091,.192,.221,.023,iron,14)
  }
  const book=f.move(-.126,.38,.039,rand()*.396)
  book.solid(0,0,0,.147,.016,.101,pick([0xe4d9c6,0x986f50,0x4e605e]),11)
  book.solid(0,.009,-.003,.132,.008,.095,porcelain)
 }
 function blossoms(x,y,z,r,n,colors){
  for(let i=0;i<n;i++){
   const a=TAU*rand(),w=r*sqrt(rand()),X=x+w*cos(a),Z=z+w*sin(a),Y=y+.06+rand()*.181
   const col=pick(colors),sz=.021+.031*rand()
   tri([X-.018,y-.08,Z],[X+.012,y-.08,Z+.021],[X,Y,Z],reed,3)
   tri([X-sz,Y+sz,Z],[X+sz,Y+.025,Z+.017],[X,Y-.034,Z],col,7)
   tri([X+.012,Y+sz,Z+sz],[X,Y+.021,Z-sz],[X,Y-.036,Z],col,7)
  }
 }
 const border=(x,y,z,r,c)=>shrub(x,y+.11,z,r,c)
 const blue=[0xb5c1cd,0xc3cee1,0x848fb0,0xe6dfd0]
 // 沿道路中线放样。石板沿半角相接，转角不形成缝隙。
 function lane(nodes,w,col=paver){
  const edges=nodes.map(([x,y,z],i)=>{
   const a=nodes[max(0,i-1)],b=nodes[min(i+1,nodes.length-1)]
   let dx=b[0]-a[0],dz=b[2]-a[2],r=hypot(dx,dz)
   return s=>[x+dz*w*s/r,y,z-dx*w*s/r]
  })
  const offset=([x,y,z],v)=>[x,y+v,z]
  for(let i=1;i<edges.length;i++){
   const A=edges[i-1],B=edges[i]
   q(A(-.5),A(.5),B(.5),B(-.5),col,12)
   for(let s of [-1,1]){
    let a=A(s*.5),b=B(s*.5)
    q(a,b,offset(b,-.29),offset(a,-.29),0x938c81,12)
    q(offset(a,.013),offset(b,.013),offset(B(.442*s),.013),offset(A(.442*s),.013),0xd0cab7,12)
   }
  }
 }
 if(d.id==='book'){
  // 两条等高弧线之间是开架阅览室。外缘挑出约两米，内院朝向背海的树荫。
  const x0=-2,z0=-6.29
  const arc=(a,y,r)=>[x0+r*sin(a),y,z0+r*cos(a)]
  const radial=(a,y,r)=>frame(...arc(a,y,r),a)
  // 带上下表面及节段接缝的弧形板。
  function ribbon(a,b,R,r,y,h,col,m,n=48){
   const P=(i,r,v)=>arc(lerp(a,b,i/n),v,r)
   for(let i=0;i<n;i++){
    for(let v of [y,y+h])q(P(i,r,v),P(i,R,v),P(i+1,R,v),P(i+1,r,v),col,m)
    for(let l of [R,r])q(P(i,l,y),P(i+1,l,y),P(i+1,l,y+h),P(i,l,y+h),col,m)
   }
   for(let i of [0,n])q(P(i,r,y),P(i,R,y),P(i,R,y+h),P(i,r,y+h),col,m)
  }
  const spines=[0x466372,0xac9273,0xbda88a,0xc5c0aa,0x7b4e40,0xe2daca,0x526a66,0x90745e,0x423e38]
  function shelves(f,w,rows=6){
   const H=rows*.183
   f.solid(0,H/2,-.047,w,H,.143,walnut,11)
   for(let i=0;i<rows;i++){
    let v=.183*i
    f.solid(0,v+.011,.055,w+.02,.022,.127,teak,11)
    let u=-w/2+.015
    while(u<w/2-.041){
     const t=.021+rand()*.035,r=.095+rand()*.054
     f.face(u+t/2,v+r/2+.022,.109+.005*rand(),t*.921,r,pick(spines))
     u+=t
    }
   }
   f.solid(0,H,.014,w+.018,.033,.197,teak,11)
  }
  const lo=-1.219,hi=1.179,N=24,step=(hi-lo)/N
  // 阶梯地基、悬挑屋檐、排水泛边与天窗。
  ribbon(lo,hi,11.49,5.49,.669,1.006,0x9c9a8f,12)
  ribbon(lo-.01,hi+.01,11.71,5.27,1.651,.131,sill,12)
  ribbon(lo,hi,11.33,5.654,3.456,.155,plaster,12)
  ribbon(lo,hi,11.359,5.636,3.612,.029,0x666762,14)
  ribbon(lo-.023,hi+.023,11.735,5.316,5.416,.171,porcelain,12)
  ribbon(lo-.024,hi+.024,11.75,5.3,5.592,.039,steel,14)
  ribbon(lo,hi,11.66,5.4,5.343,.069,teak,11)
  ribbon(-.204,1.03,10.37,6.057,7.221,.161,plaster,12,28)
  ribbon(-.204,1.03,10.391,6.049,7.383,.043,iron,14,28)
  for(let floor=0;floor<3;floor++){
   const base=[1.784,3.641,5.633][floor],h=[1.673,1.702,1.586][floor]
   const A=floor===2?-.155:lo,B=floor===2?.993:hi,n=floor===2?12:N
   const da=(B-A)/n,r=[10.178,10.447,9.394][floor]
   for(let j=0;j<n;j++){
    const a=A+(j+.5)*da,w=2*r*sin(da/2),f=radial(a,base,r*cos(da/2))
    const side=radial(a,base,6.11*cos(da/2)),width=12.22*sin(da/2)
    const open=floor===0&&abs(a)<.205||floor===1&&(a<-.602&&a>-1.096||a>.155&&a<.468)
    // 透空处可以直接看到书架、书桌与天花板下的线灯。
    if(!open)f.face(0,h/2,0,w+.004,h,tone(waterGlass,.86+rand()*.21),8)
    else{
     f.face(0,h-.154,0,w,.305,0x6e8189,8)
     f.face(0,.029,0,w,.058,steel,14)
     f.face(0,h/2,-1.762,w+.035,h,shade,11)
     if(!floor&&(j===11||j===12)){
      f.face(0,.649,-.519,w,1.281,waterGlass,8)
      f.solid(0,1.293,-.514,w,.048,.083,iron,14)
      f.solid(-w/2,.647,-.512,.045,1.294,.081,iron,14)
      f.solid(j===11?.361:-.361,.529,-.465,.023,.47,.027,sill,14)
     }else{
      shelves(f.move(0,.052,-1.271),w*.824)
      if(j%2===0)table(f.move(.029,0,-.493,.35))
     }
     f.solid(0,h-.071,-.57,.661,.019,.033,0xe6d3b6,4)
    }
    f.batten(-w/2,h/2,.025,.047,h,.073,iron,14)
    f.batten(0,h/2,.015,.019,h,.037,steel,14)
    f.solid(0,h-.314,.024,w,.033,.047,iron,14)
    if(j%3===0)f.solid(-w/2,h/2,.359,.104,h,.147,0xaca99e,12)
    side.face(0,h/2,0,width+.009,h,j%5===0?sill:0x4d6c79,j%5===0?12:8)
    side.solid(width/2,h/2,0,.05,h,.106,walnut,11)
    // 百叶随弧面方向改变深度，阅览位处让出整扇窗。
    const screened=!open&&(floor===2&&j%6<4||floor===0&&j>14&&j<21||floor===1&&j>7&&j<12||j<2)
    if(screened)for(let l=0;l<7;l++){
     const g=f.move(w*((l+.5)/7-.5),.014,.193,.38+.14*sin(a))
     g.solid(0,h*.484,0,.035,h*.975,.176,tone(cedar,.958+.14*rand()),11)
    }
    if(floor===1||floor===2){
     const radius=floor===1?11.262:11.567
     railing(radial(a,base,radius*cos(da/2)),2*radius*sin(da/2),.539,1.26)
    }
    if(floor===0){
     const g=radial(a,base,11.206)
     if(j%2===0)g.solid(-w*.49,h*.5,0,.081,h,.103,iron,14)
     if(j===2||j===21)bench(g.move(.2,0,-.28),1.38)
    }
   }
   // 端面内凹的木墙、窄窗和侧向金属压条。
   for(let sign of [-1,1]){
    const C=sign<0?A:B,w=r-6.11
    const f=radial(C,base,6.11+w/2).move(0,0,0,sign*PI/2)
    f.solid(0,h/2,-.064,w,h,.125,0xb3a697,12)
    for(let k=0;k<24;k++){
     const u=w*((k+.5)/24-.5)
     if(k<7)f.batten(u,h/2,.016,w/24-.014,h,.044,cedar)
     else if(k<14)f.face(u,h*.518,.011,w/24-.014,h*.837,waterGlass,8)
     else f.batten(u,h/2,.031,.038,h,.138,teak)
    }
   }
  }
  // 朝海的露台花槽与可移动的阅览桌。
  ribbon(-1.18,-.277,11.526,11.183,5.635,.292,plaster,12,20)
  for(let i=0;i<18;i++){
   const a=-1.162+.05*i
   let [x,y,z]=arc(a,5.926,11.367)
   border(x,y,z,.177+rand()*.047,leaves)
   blossoms(x,y+.117,z,.163,13,blue)
  }
  for(let i=0;i<4;i++)table(radial(-1.033+.177*i,5.636,10.057))
  for(let i=0;i<3;i++)bench(radial(-.807+.231*i,5.636,9.019),1.61)
  for(let i=0;i<11;i++){
   const a=-1.175+i*.096
   railing(radial(a,5.637,11.626),1.129,.543,1.2)
  }
  // 北侧交通核、天井与连通院落的有盖回廊。
  box(-.56,3.888,-5.592,3.836,5.47,2.241,plaster,12)
  box(-.56,6.662,-5.591,4.144,.094,2.5,iron,14)
  for(let y of [1.627,3.453,5.417]){
   box(-.56,y,-2.479,2.391,.14,4.966,sill,12)
   if(y>5)continue
   for(let s of [-1,1]){
    const f=frame(-.56+s*.959,y+.04,-2.342,PI/2*s)
    f.solid(0,.904,0,4.541,1.799,.045,waterGlass,8)
    for(let i=0;i<21;i++)f.solid(-2.154+i*.211,.917,.049,.036,1.821,.127,cedar,11)
   }
  }
  const rear=frame(-.56,1.323,-6.716,PI)
  rear.solid(0,-.071,.896,6.093,.16,1.807,paver,12)
  rear.solid(0,1.633,.617,4.183,.097,1.361,iron,14)
  rear.solid(0,.637,.011,1.632,1.243,.024,waterGlass,8)
  for(let i of [-1,0,1])rear.solid(i*.817,.64,.039,.032,1.238,.041,iron,14)
  for(let i of [-1,1]){
   bench(rear.move(i*1.996,.013,.56))
   streetlight(-.56+i*3.093,1.22,-8.257)
   const g=rear.move(i*1.493,.012,.131)
   for(let j=0;j<7;j++)g.solid((j-3)*.113,2.59,0,.041,5.167,.131,teak,11)
   for(let k=0;k<5;k++)border(-.56+i*(3.386+.175*k),1.22,-8.123+k*.491,.346,leaves)
  }
  for(let s of [-1,1]){
   const f=frame(-.56,0,-5.591+s*1.128,s<0?PI:0)
   for(let i=0;i<3;i++)f.face(.27,2.298+i*1.619,.019,2.932,.361,waterGlass,8)
  }
  for(let i=0;i<8;i++){
   const a=-1.14+i*.117,g=radial(a,5.634,7.922)
   g.solid(0,.079,0,.773,.146,1.313,iron,14)
   g.solid(0,.153,0,.702,.037,1.239,0x7e9baa,8)
   g.solid(0,.18,0,.021,.024,1.302,steel,14)
  }
  for(let a of [-1.137,1.108]){
   const g=radial(a,1.781,8.599).move(0,0,0,a<0?PI/2:-PI/2)
   steps(g,2.144,6,.088,.193)
  }
  steps(frame(-2,1.782,5.39),4.458,6,.084,.213)
  // 低台地与水院。溢水槽嵌在石材收边里。
  box(-.529,1.219,7.733,15.727,.161,2.176,paver,12)
  for(let i=0;i<23;i++)box(-8.116+i*.689,1.302,7.734,.015,.004,2.17,0x858682)
  lane([[7.181,1.296,7.74],[8.537,1.294,7.755],[10.828,1.247,8.014]],1.745)
  const pool=frame(3.946,1.29,5.307)
  for(let i=0;i<42;i++){
   let x=(i-20.5)*.148
   let d=min(3.36,1.459+.475*(x+3.026))
   pool.solid(x,-.051,1.291-d/2,.15,.232,d,0x788d87,12)
   pool.solid(x,.061,1.291-d/2,.148,.021,d,0x63939b,8)
   pool.solid(x,.08,1.291-d,.152,.086,.138,sill,12)
  }
  pool.solid(0,.081,1.268,6.281,.085,.134,sill,12)
  pool.solid(-3.066,.08,.553,.113,.086,1.574,sill,12)
  pool.solid(3.066,.08,-.391,.113,.086,3.501,sill,12)
  for(let i=0;i<8;i++)pool.solid(1.735-.158*sin(i*.99),.121,-1.893+i*.425,.598,.076,.379,paver,12)
  // 入口西侧的小型阅读平台。遮阳棚和座椅沿同一根木梁布置。
  const terrace=frame(-7.064,1.391,5.526,-.312)
  terrace.solid(0,-.103,0,4.288,.193,2.816,walnut,11)
  for(let i=0;i<27;i++)terrace.solid(0,.012,(i-13)*.104,4.289,.035,.099,tone(teak,.93+.125*rand()),11)
  for(let s of [-1,1]){
   for(let b of [-1,1])terrace.solid(b*1.923,.802,s*1.125,.069,1.613,.085,iron,14)
   terrace.solid(0,1.613,s*1.125,4.342,.127,.089,walnut,11)
   table(terrace.move(s*1.013,.032,.135,-.016))
  }
  for(let i=0;i<25;i++)terrace.solid((i-12)*.181,1.71,0,.065,.096,2.699,teak,11)
  steps(terrace.move(0,.031,1.403),2.642,2,.065,.16,false)
  // 海侧步道与庭院的小树群。
  for(let [x,z,sz] of [[-11.32,2.138,4.288],[-10.034,5.081,2.819],[8.012,3.16,3.898],[8.723,-2.962,3.811],[-4.569,-5.492,4.397]]){
   tree(x,z,sz,leaves)
   border(x-.48,ground(x,z),z+.813,.47,reed)
  }
  for(let [x,z] of [[-9.44,7.108],[-8.871,7.713],[.521,5.391],[.979,4.273],[6.287,2.754],[7.729,5.617],[1.21,9.434],[-4.981,9.303]]){
   border(x,ground(x,z),z,.381,leaves)
   blossoms(x+.19,ground(x,z)+.164,z+.213,.493,38,blue)
  }
  for(let [x,z] of [[-8.123,8.931],[-4.622,6.751],[.469,6.827],[7.386,6.749]])streetlight(x,1.286,z,1.583)
  for(let X of [2.555,5.487])bench(frame(X,1.304,8.428,PI),1.783)
  return
 }
 // 小说岛。沿海步道向山脊的钟楼爬升，三层标高分别为 1.31、1.83、2.66。
 const limestone=0xb6aa94,darkStone=0x877f74,blueWood=0x435a61,olive=0x63705d
 function masonry(f,w,h){
  // 挡墙由深浅不一的大小石块错缝砌筑。墙头另铺整石压顶。
  f.solid(0,-h/2,0,w,h,.19,darkStone,12)
  let n=Math.ceil(h/.184)
  for(let j=0;j<n;j++){
   let u=-w*.5
   while(u<w*.5-.012){
    let d=min(.287+rand()*.413,w*.5-u)
    f.face(u+d/2,-h*(j+.5)/n,.098,d-.012,h/n-.011,tone(limestone,.83+.232*rand()),12)
    u+=d
   }
  }
  f.solid(0,.009,0,w+.038,.076,.253,sill,12)
 }
 function level(x,y,z,w,l){
  box(x,(y+.72)/2,z,w,y-.72,l,0xb5a993,12)
  box(x,y-.039,z,w+.013,.077,l+.007,0xbfb9ab,12)
  for(let s of [-1,1])masonry(frame(x,y,z+s*l/2,s<0?PI:0),w,y-.793)
 }
 function arch(f,w,h,rise,trim,depth,col){
  const p=(i,r,t)=>f.p(cos(PI*i/18)*r,h-rise+sin(PI*i/18)*r,t)
  for(let i=0;i<18;i++){
   let r=w/2,R=r+trim
   q(p(i,r,0),p(i+1,r,0),p(i+1,R,0),p(i,R,0),tone(col,.958+rand()*.098),12)
   q(p(i,r,0),p(i+1,r,0),p(i+1,r,-depth),p(i,r,-depth),darkStone,12)
   q(p(i,R,0),p(i+1,R,0),f.p(cos(PI*(i+1)/18)*R,h+trim+.031,0),f.p(cos(PI*i/18)*R,h+trim+.031,0),col,12)
  }
  for(let s of [-1,1]){
   let u=s*(w+trim)/2
   f.solid(u,(h-rise)/2,-depth/2,trim,h-rise,depth,col,12)
   f.solid(u,h-rise-.036,-depth/2,trim+.044,.071,depth+.052,sill,12)
   f.solid(u,.083,-depth/2,trim+.055,.166,depth+.065,sill,12)
  }
 }
 function shutter(f,w,h,col,details){
  const {face,solid}=f
  solid(0,0,.022,w+.074,h+.064,.063,0x524a43,11)
  face(0,0,.057,w,h,tone(0x516c75,.72+.34*rand()),8)
  face(0,0,.067,.024,h,sill)
  for(let j of [-1,1])face(0,h*.167*j,.065,w,.023,plaster)
  solid(0,-h/2-.041,.041,w+.139,.061,.129,sill,12)
  face(0,h/2+.062,.016,w+.112,.067,limestone,12)
  if(!details)return
  for(let s of [-1,1]){
   const x=s*(w*.75+.057)
   solid(x,0,.052,w*.482,h+.045,.042,col,11)
   for(let j=0;j<9;j++)face(x,h*(.41-j*.099),.077,w*.382,h*.064,tone(col,j===4?1.23:.72),11)
   for(let b of [-1,1])face(x,b*.3*h,.08,w*.473,.025,iron,14)
  }
 }
 function awning(f,w,col){
  const {p}=f
  for(let s of [-1,1]){
   f.pipe([.464*w*s,-.318,.861],[.464*w*s,-.561,0],.014)
   f.pipe([.464*w*s,-.318,.861],[.464*w*s,0,0],.015)
  }
  const n=Math.ceil(w/.139)
  for(let i=0;i<n;i++){
   const a=w*(i/n-.5),b=a+w/n,k=tone(col,i%2?.927:1)
   q(p(a,-.034),p(b,-.034),p(b,-.296,.851),p(a,-.296,.851),k)
   q(p(a,-.296,.851),p(b,-.296,.851),p(b,-.388,.851),p(a,-.388,.851),k)
  }
 }
 function cottage(x,z,base,a,w,l,count,color,roof,trim,type){
  const {p,move,solid}=frame(x,base,z,a)
  const H=1.634*count+.137,L=l/2+.21,W=w/2+.203
  const rise=min(1.625,l*.255),ridge=H+rise
  const arc=type==='hall',front=type==='inn'||type==='cafe'
  solid(0,-.571,0,w+.062,1.142,l+.069,darkStone,12)
  if(arc){
   solid(0,.799,-.618,w,1.599,l-1.236,color,12)
   solid(0,(H+1.581)/2,0,w,H-1.581,l,color,12)
   solid(0,.012,L-.825,w,.072,1.312,paver,12)
  }else solid(0,H/2,0,w,H,l,color,12)
  for(let s of [-1,1]){
   // 西班牙筒瓦，顺坡布置瓦垄，瓦脊端部有深色阴影缝。
   const tile=(u,v,k=0)=>p(u,ridge-(rise+.076)*v+k,s*L*v)
   q(tile(-W,0),tile(W,0),tile(W,1),tile(-W,1),roof,13)
   q(tile(-W,0,-.093),tile(W,0,-.093),tile(W,1,-.093),tile(-W,1,-.093),walnut,11)
   q(tile(-W,1),tile(W,1),tile(W,1,-.095),tile(-W,1,-.095),tone(roof,.73),13)
   const n=Math.ceil(2*W/.119)
   for(let i=0;i<n;i++){
    const u=W*(2*i/n-1)
    q(tile(u,0),tile(u+.032,0,.024),tile(u+.032,1,.024),tile(u,1),tone(roof,.989+rand()*.19),13)
    q(tile(u+.032,0,.024),tile(u+.067,0),tile(u+.067,1),tile(u+.032,1,.024),tone(roof,.829+rand()*.07),13)
   }
   for(let i of [-1,1])q(tile(i*W,0),tile(i*W,1),tile(i*W,1,-.097),tile(i*W,0,-.097),roof,13)
   tri(p(s*w/2,H,-l/2),p(s*w/2,H,l/2),p(s*w/2,ridge-.072,0),color,12)
   const facade=move(0,0,s*l/2,s<0?PI:0),side=move(s*w/2,0,0,s*PI/2)
   facade.solid(0,H-.176,.038,w+.144,.086,.137,sill,12)
   facade.solid(0,H-.122,.187,w+.395,.061,.084,iron,14)
   facade.pipe([w*.478,.052,.092],[w*.478,H-.117,.092],.026,steel)
   facade.pipe([w*.478,H-.118,.092],[w*.478,H-.117,.182],.026,steel)
   side.solid(0,H-.169,.026,l+.122,.08,.132,sill,12)
   side.face(0,H+rise*.366,.009,.342,.189,shade)
   for(let j=0;j<4;j++)side.face(0,H+rise*.366+j*.045-.061,.012,.348,.012,walnut,11)
   for(let k=0;k<count;k++){
    const n=Math.max(2,Math.round(w/1.543)),y=1.634*k
    const door=s===1&&k===0,entry=door&&arc
    if(k>0)facade.solid(0,y+.037,.027,w+.052,.055,.084,tone(color,.931),12)
    for(let i=0;i<n;i++){
     let u=w*((i+.5)/n-.5),F=facade.move(u,y,0)
     if(entry){
      let width=w/n-.158
      arch(F.move(0,0,.022),width,1.478,width/2,.086,.197,color)
      shutter(F.move(0,.768,-1.232),.727,.975,trim,false)
     }else if(door&&i===Math.floor((n-1)/2)){
      F.solid(0,.576,.034,.743,1.139,.088,walnut,11)
      F.face(0,.58,.082,.619,1.086,trim,11)
      F.face(0,.795,.089,.489,.459,waterGlass,8)
      F.face(0,.795,.092,.034,.464,sill)
      F.solid(.225,.54,.11,.016,.184,.027,steel,14)
      F.solid(0,.025,.119,.901,.063,.241,sill,12)
     }else if(door&&front){
      shutter(F.move(0,.725,0),.911,.984,trim,false)
     }else{
      shutter(F.move(0,.812,0),.473,.798,trim,s===1||i===1)
     }
    }
    if(s===1&&k===1&&front){
     facade.solid(0,y+.089,.264,w*.843,.078,.547,sill,12)
     railing(facade.move(0,y+.13,.521),w*.829,.494)
     for(let i of [-1,1])railing(facade.move(w*.412*i,y+.127,.269,PI/2),.511,.49)
     for(let i=0;i<4;i++)facade.pipe([w*(i-1.5)*.226,y+.026,.429],[w*(i-1.5)*.226,y-.285,0],.019)
    }
    if(door&&front)awning(facade.move(0,1.562,.083),w*.845,type==='cafe'?0xb3aa94:0x46636a)
    for(let j of [-1,1])shutter(side.move(l*.216*j,y+.814,0),.366,.711,trim,false)
   }
  }
  solid(0,ridge+.014,0,w+.529,.104,.121,tone(roof,.902),13)
  let X=w*.266
  solid(X,ridge-.077,-.422,.243,1.175,.282,color,12)
  solid(X,ridge+.5,-.422,.329,.061,.359,sill,12)
  for(let j of [-1,1])solid(X+.086*j,ridge+.597,-.422,.103,.181,.134,clay,13)
  return frame(x,base,z,a)
 }
 // 从码头到旧广场的街巷。外街沿海，内街从两排屋顶之间穿过。
 level(-2.27,1.317,4.998,17.183,3.819)
 level(-6.56,1.827,.649,9.38,5.479)
 level(4.623,1.823,.57,6.343,4.928)
 level(-1.121,2.661,-5.628,19.734,7.277)
 lane([[10.841,1.242,8.029],[8.564,1.304,7.55],[6.197,1.315,6.35],[4.849,1.332,5.834]],1.577)
 lane([[-10.419,1.329,5.464],[-5.638,1.329,5.583],[.17,1.335,5.694],[5.713,1.332,5.884]],1.372)
 box(-.184,1.322,.739,3.152,.995,5.544,limestone,12)
 steps(frame(-.184,1.832,3.494),3.17,6,.082,.182)
 steps(frame(-.184,2.708,-1.85),3.035,10,.086,.176)
 steps(frame(-5.426,1.865,3.514),1.917,6,.086,.169,false)
 steps(frame(4.266,1.865,3.191),2.084,6,.088,.183,false)
 for(let s of [-1,1])masonry(frame(-.184+1.583*s,2.656,-.934,s*PI/2),1.917,.856)
 // 延续到街角的灰泥墙、拱廊和沿海咖啡馆。
 cottage(-8.616,.528,1.878,.043,4.759,3.646,2,0xe0d6c3,0x965944,blueWood,'hall')
 cottage(-4.283,.017,1.897,-.044,3.683,3.041,2,0xc9b39a,0x884d3c,olive,'cafe')
 cottage(4.527,-.186,1.879,-.112,4.787,3.174,2,0xe6dfcc,clay,blueWood,'inn')
 cottage(-8.279,-5.039,2.711,-2.954,4.301,3.857,2,0xddd3bf,0x815341,olive,'house')
 cottage(-3.828,-4.436,2.711,-.078,3.719,3.619,3,0xc6b8a3,0x955c46,blueWood,'house')
 cottage(6.319,-5.163,2.707,.185,3.886,4.051,2,0xc4ae91,0x815542,olive,'house')
 // 山脊的方形石钟楼。四面钟盘、通透的半圆拱钟室和深色锌板攒尖顶。
 const tx=1.576,tz=-4.777
 box(tx,5.168,tz,2.343,5.135,2.337,0xd1c5ad,12)
 for(let [y,h,w] of [[2.773,.265,2.531],[4.873,.119,2.432],[6.004,.106,2.481],[7.621,.182,2.523],[7.755,.083,2.66],[9.583,.126,2.551],[9.708,.147,2.707]]){
  box(tx,y,tz,w,h,w,sill,12)
  box(tx,y-h*.5-.026,tz,w-.042,.044,w-.042,0x89867c,12)
 }
 for(let j=0;j<4;j++){
  let a=j*PI/2
  const f=frame(tx,6.793,tz,a).move(0,0,1.174)
  let {p,solid,face,pipe}=f
  rod(p(0,0,0),p(0,0,.057),.666,limestone,12,.666,48)
  rod(p(0,0,.058),p(0,0,.086),.559,iron,14,.559,48)
  rod(p(0,0,.087),p(0,0,.099),.511,0xe7dfcc,12,.511,48)
  for(let i=0;i<60;i++){
   const a=i*TAU/60,r=i%5===0?.376:.451
   const P=(t,w)=>p(sin(a)*t+w*cos(a),cos(a)*t-w*sin(a),.102)
   let w=i%5===0?.017:.005
   q(P(r,-w),P(r,w),P(.467,w),P(.467,-w),iron,14)
  }
  pipe([0,0,.116],[.314,.194,.116],.014)
  pipe([0,0,.119],[-.189,.176,.119],.021)
  face(0,-1.337,.007,.258,.697,shade)
  if(j===0||j===2){
   const gate=f.move(0,-4.106,.079)
   arch(gate,1.043,1.887,.5215,.131,.12,limestone)
   gate.face(0,.667,-.045,1.043,1.338,walnut,11)
   for(let k=0;k<20;k++){
    let a=k*PI/20,b=(k+1)*PI/20
    let P=t=>gate.p(.525*cos(t),1.359+.525*sin(t),-.041)
    tri(P(a),P(b),gate.p(0,1.316,-.041),walnut,11)
   }
   for(let k=0;k<16;k++)gate.face((k-7.5)*.064,.671,-.027,.057,1.328,tone(cedar,.688+.233*rand()),11)
   for(let s of [-1,1]){
    gate.solid(s*.061,.614,.002,.031,.096,.049,iron,14)
    gate.solid(0,.712+s*.621,-.006,1.043,.063,.015,walnut,11)
   }
  }else{
   for(let s of [-1,1])shutter(f.move(s*.427,-3.077,.044),.309,.796,blueWood,false)
  }
  for(let i=0;i<8;i++)face(0,-1.62+i*.082,.013,.257,.022,steel,14)
  for(let s of [-1,1]){
   for(let k=0;k<16;k++)solid(s*1.051,-3.912+.308*k,.013,k%2?.277:.196,.289,.052,limestone,12)
   solid(.89*s,1.857,-.241,.573,1.746,.546,0xd4cbb8,12)
  }
  arch(f.move(0,.996,.009),1.133,1.594,.5665,.197,.41,0xd7cdb7)
  railing(f.move(0,1.037,-.026),1.46,.452)
  const A=(u,v,t)=>p(u,v,t-1.174)
  q(A(-1.463,2.991,1.463),A(1.463,2.991,1.463),A(.778,3.552,.778),A(-.778,3.552,.778),0x536268,14)
  tri(A(-.808,3.526,.808),A(.808,3.526,.808),[tx,11.913,tz],0x41535a,14)
  for(let i=-5;i<=5;i++){
   let u=i*.263
   rod(A(u,2.991,1.463),A(u*.531,3.552,.778),.011,steel,14,.011,4)
   rod(A(u*.553,3.526,.809),[tx,11.913,tz],.011,steel,14,.009,4)
  }
 }
 rod([tx,8.396,tz],[tx,8.913,tz],.461,0x735c3c,14,.249,16)
 rod([tx,8.897,tz],[tx,9.62,tz],.068,iron,14,.067,8)
 rod([tx,11.791,tz],[tx,12.456,tz],.035,iron,14,.012,8)
 // 后街的石砌长廊、临海扶栏和花阶。
 const promenade=frame(-1.121,2.721,-9.255,PI)
 railing(promenade,19.645,.499)
 for(let i=0;i<14;i++){
  const x=-10.123+i*1.394
  if(abs(x+.22)<1.125)continue
  if(i%4===0)bench(frame(x,2.674,-8.809,PI),1.131)
  if(i%3===0)streetlight(x,2.663,-8.247,1.675)
  border(x,1.216,-9.717,.466,leaves)
  blossoms(x,1.434,-9.828,.391,22,blue)
 }
 for(let i=0;i<21;i++){
  const x=-10.361+.919*i
  if(i%4===0)continue
  const r=.271+rand()*.226
  border(x,2.677,-7.748,r,reed)
  for(let j=0;j<6;j++){
   const z=-9.387,u=x+sym()*.32,v=2.668-rand()*.46
   for(let k=0;k<5;k++){
    let X=u+.022*sym(),Y=v-.064*k
    tri([X-.075,Y,z],[X+.034,Y+.033,z-.08],[X-.016,Y-.132,z-.06],pick([leaves,reed]),7)
   }
  }
 }
 // 石板巷拐角的花箱、阳伞和野蔷薇。
 for(let k=0;k<13;k++){
  const count=5+(k%2),w=3.021/count
  for(let j=0;j<count;j++)box(-.184+w*(j+.5-count/2),1.821,.042+.253*k,w-.008,.011,.246,tone(paver,.89+rand()*.122),12)
 }
 for(let x of [-1.347,.978]){
  box(x,1.984,1.869,.476,.32,1.713,sill,12)
  for(let j=0;j<4;j++){
   let z=1.269+j*.371
   border(x,2.103,z,.19,reed)
   blossoms(x,2.251,z,.158,19,[0xe8c7be,0xb47c72,0xe5e5d8])
  }
 }
 for(let x of [-8.989,-7.281,3.449]){
  const f=frame(x,1.869,x<0?2.918:2.596)
  f.pipe([0,.024,0],[0,1.534,0],.019,walnut,11)
  const edge=(i,h)=>f.p(.767*cos(i*PI/6),h,.767*sin(i*PI/6))
  for(let i=0;i<12;i++){
   let c=i%2?0xc2bdae:0xdcd5bf
   tri(edge(i,1.189),edge(i+1,1.189),f.p(0,1.485,0),c)
   q(edge(i,1.189),edge(i+1,1.189),edge(i+1,1.117),edge(i,1.117),tone(c,.903))
  }
 }
 for(let [x,y,z] of [[-4.229,3.713,2.098],[4.841,3.673,1.993]]){
  const f=frame(x,y,z,x>0?-.112:-.044)
  for(let s of [-1,1]){
   f.solid(s*1.208,.259,.11,.732,.15,.179,clay,13)
   blossoms(...f.p(s*1.208,.328,.121),.209,41,[0xcb6e66,0xb4848e,0x994e55])
   for(let i=0;i<11;i++){
    const u=s*1.208+sym()*.328,h=.069+.398*rand()
    for(let j=0;j<7;j++){
     const v=.356-h*j/7,t=.208+sym()*.024
     tri(f.p(u-.043,v,t),f.p(u+.038,v+.029,t),f.p(u-.016,v-.09,t+.021),pick([reed,leaves]),7)
    }
   }
  }
 }
 // 海边咖啡座与相邻的石阶花园。
 for(let i of [-1,1]){
  table(frame(-4.171+i*.763,1.868,2.659,-.071))
  table(frame(4.544+i*.973,1.871,2.294,.14))
  table(frame(-8.444+i*.829,1.875,2.894,.046))
 }
 for(let x of [-8.53,-4.614,3.22])bench(frame(x,1.318,6.468,0),1.523)
 for(let [x,z,y] of [[-7.42,4.351,1.317],[-2.53,4.288,1.317],[1.877,4.307,1.317],[6.567,6.787,1.227],[-1.499,1.448,1.819]]){
  streetlight(x,y,z)
 }
 // 旧镇院墙外的香草与海风里略向东倾斜的树冠。
 for(let [x,z,h] of [[-11.617,2.43,4.599],[-9.676,5.788,3.35],[-2.815,6.252,2.881],[7.337,2.911,3.638],[8.439,1.47,4.451],[-.217,-7.814,4.269],[-11.547,-5.744,5.148],[8.983,-5.104,3.92]]){
  tree(x,z,h,leaves)
 }
 for(let [x,y,z] of [[-10.289,1.316,4.53],[-9.339,1.32,4.19],[-7.281,1.318,4.115],[-3.25,1.322,4.36],
   [-2.456,1.32,4.788],[2.296,1.317,3.99],[2.768,1.318,4.019],[5.562,1.322,4.27],[6.037,1.322,4.89],
   [-7.791,1.197,7.427],[-6.49,1.23,7.737],[-5.912,1.231,7.26],[1.987,1.216,7.679],[3.969,1.227,7.411]]){
  border(x,y,z,.376,pick([reed,leaves,0x627852]))
  blossoms(x+.207,y+.138,z+.209,.455,41,z>5?blue:[0xf4e6d4,0xd19d9d,0xc47888])
 }
}

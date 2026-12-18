'use strict'
// 滨海电影节。局部坐标以两米为单位，银幕朝向 +Z。
function cinemaIsland(d,kit){
 const {tri,q,box,rod,ground,grass,shrub,tree}=kit
 const char=0x222a2c,zinc=0x4a585e,steel=0x354445,slate=0x3d4c52,
       ink=0x273e46,glass=0x426064,birch=0xbfa686,cedar=0x885e43,oak=0x704d38,
       smoke=0x493b31,stone=0xa29b8c,chalk=0xdbd2bf,ivory=0xe2ddcc,brass=0x987d53,
       linen=0xc5beaa,sand=0xd8c4a0,light=0xffd9a5
 const sides=[-1,1]
 const tube=(a,b,r=.019,col=steel,m=14,n=5)=>rod(a,b,r,col,m,r,r<.017?3:n)
 const post=(x,z,b,t,r=.03,c=steel,m=14,n=6)=>tube([x,b,z],[x,t,z],r,c,m,n)
 const face=(x,y,z,w,h,c,m=0)=>q([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,m)
 function plank(x,z,y,w,l,n,c=cedar){
  box(x,y-.097,z,w,.162,l,smoke,11)
  for(let i=0;i<n;i++){
   const a=x-w*.5+i*w/n,b=a+w/n-.009
   q([a,y,z-l/2],[b,y,z-l/2],[b,y,z+l/2],[a,y,z+l/2],tone(c,.904+.183*rand()),11)
  }
 }
 function steps(x,w,z,y,t,n,c=stone){
  for(let i=0;i<n;i++){
   const top=y-t*i/n,depth=.184
   box(x,(top+y-t-.16)*.5,z+(i+.5)*depth,w,top-y+t+.16,depth,c,12)
   box(x,top-.019,z+(i+.5)*depth+.008,w+.019,.038,depth+.017,tone(c,1.104),12)
   if(i%3===0)for(const s of sides)face(x+s*(w*.5-.116),top-.062,z+(i+1)*depth+.011,.107,.018,light,4)
  }
 }
 function rail(x,z,X,Z,y,h=.524){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.854)
  for(let i=0;i<=n;i++){
   const a=i/n
   post(lerp(x,X,a),lerp(z,Z,a),y,y+h,.015,steel)
  }
  for(let v of [.185,.408,.625,.832,1]){
   tube([x,y+v*h,z],[X,y+v*h,Z],v===1?.023:.005,v===1?oak:zinc,v===1?11:14)
  }
 }
 // 薄檐四坡屋面，窄立缝金属板和檐下椽条。
 function hip(x,y,z,w,l,h,c=slate){
  const ridge=w*.5-l*.337,edge=w*.5,depth=l*.5
  const apex=s=>[x+ridge*s,y+h,z],corner=(s,t)=>[x+edge*s,y,z+depth*t]
  box(x,y-.082,z,w,.139,l,smoke,11)
  box(x,y-.021,z,w+.041,.076,l+.039,zinc,14)
  box(x,y-.198,z,w-1,.193,l-.95,oak,11)
  for(const s of sides){
   q(corner(-1,s),apex(-1),apex(1),corner(1,s),c,13)
   tri(corner(s,1),apex(s),corner(s,-1),tone(c,.933),13)
   for(let i=0;i<Math.ceil(w/.292);i++){
    const a=(i+.5)/Math.ceil(w/.292)*w-edge
    const v=sat((abs(a)-ridge)/(edge-ridge))
    tube([x+a,y+.012,z+s*depth],[x+a,y+h*(1-v)+.012,z+s*v*depth],.009,zinc,14,4)
    box(x+a,y-.171,z+s*(depth-.34),.034,.084,.581,oak,11)
   }
   for(const t of sides)tube(corner(s,t),apex(s),.041,zinc,14,7)
   for(let i=-6;i<=6;i++){
    const a=i/7
    tube([x+s*edge,y+.012,z+depth*a],[x+s*(ridge+abs(a)*(edge-ridge)),y+h*(1-abs(a))+.012,z+depth*a],.01,zinc,14,4)
   }
  }
  tube(apex(-1),apex(1),.059,zinc,14,7)
 }
 function glazed(x,y,z,w,h,l,bays,sideBays){
  box(x,y+h/2,z,w,h,l,glass,8)
  for(const s of sides){
   const X=x+s*w*.5,Z=z+s*l*.5
   for(let j=0;j<=bays;j++){
    const u=x-w*.5+j*w/bays
    box(u,y+h*.5,Z,.053,h,.07,char,14)
    if(j%3===0)box(u,y+h*.5,Z+s*.077,.105,h,.162,oak,11)
   }
   for(let j=0;j<=sideBays;j++)box(X,y+h*.5,z-l*.5+j*l/sideBays,.078,h,.046,char,14)
   for(const a of [.021,.772,.979]){
    box(x,y+h*a,Z,w+.088,.055,.113,char,14)
    box(X,y+h*a,z,.092,.055,l,char,14)
   }
  }
 }
 function louver(x,z,b,h,w,n){
  for(let j=0;j<n;j++)box(x-w*.5+(j+.5)*w/n,b+h*.5,z,w*.408/n,h,.139,tone(oak,.88+.2*rand()),11)
 }
 function lamp(x,z,y,r=.048){
  post(x,z,y,y+.183,.019,char,14,5)
  rod([x,y-.071,z],[x,y-.023,z],r*.72,light,4,r,6)
  rod([x,y-.022,z],[x,y,z],r,light,4,r*.31,6)
 }
 function chain(a,b,dip,n){
  const p=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-dip*4*t*(1-t),lerp(a[2],b[2],t)]
  for(let j=0;j<n;j++){
   const start=p(j/n),end=p((j+1)/n)
   tube(start,end,.007,char,14,3)
   if(j){
    tube(start,[start[0],start[1]-.116,start[2]],.009,char,14,3)
    lamp(start[0],start[2],start[1]-.247,.041)
   }
  }
 }
 // 西侧影厅坐落在略抬高的台地上。深出檐遮住二层木格栅和外廊。
 box(-8.11,1.182,-4.597,7.124,1.625,7.792,stone,12)
 box(-8.11,1.999,-4.611,7.224,.116,7.89,chalk,12)
 glazed(-8.14,2.054,-4.967,5.933,1.821,5.881,12,11)
 box(-8.14,3.899,-4.956,6.334,.147,6.207,smoke,11)
 box(-8.14,4.032,-4.956,7.36,.184,7.178,stone,12)
 box(-8.14,4.103,-4.956,7.445,.067,7.267,chalk,12)
 box(-8.312,5.029,-5.131,5.257,1.824,5.277,0xc4bca7,12)
 glazed(-8.102,4.132,-3.235,5.956,1.685,1.787,11,4)
 hip(-8.014,5.932,-4.927,7.913,7.061,1.644)
 for(let j=0;j<6;j++){
  const x=-11.221+j*1.249
  box(x,3.912,-1.588,.119,3.706,.157,smoke,11)
  box(x,2.148,-1.588,.179,.195,.212,stone,12)
  if(j!==5)lamp(x+.626,-1.832,3.592,.064)
 }
 for(const s of sides){
  const x=-8.14+s*3.158
  for(let j=0;j<5;j++){
   box(x,2.946,-2.556-j*1.208,.116,1.806,.113,smoke,11)
   box(x,4.943,-2.556-j*1.208,.106,1.65,.13,smoke,11)
  }
  louver(-8.14+s*2.266,-2.257,4.126,1.617,1.362,12)
  louver(-8.14+s*2.327,-1.858,2.061,1.697,1.139,10)
 }
 rail(-11.595,-1.612,-4.819,-1.612,4.12)
 rail(-11.598,-1.635,-11.598,-8.12,4.12)
 rail(-11.539,-.803,-9.663,-.803,2.056)
 rail(-6.487,-.803,-4.667,-.803,2.056)
 rail(-11.572,-.803,-11.572,-8.445,2.056)
 steps(-8.115,3.131,-.666,2.053,.772,9)
 for(let j=0;j<3;j++){
  const x=-9.35+1.23*j
  face(x,2.848,-1.98,1.078,1.426,ink,8)
  box(x-.493,2.76,-1.922,.025,.487,.048,brass,14)
 }
 // 背海一面是连续的长窗、通风百叶、室外楼梯和片库。
 box(-8.31,5.003,-7.79,4.683,.598,.094,glass,8)
 louver(-8.31,-7.865,4.696,.618,4.68,38)
 for(let k=0;k<23;k++){
  const v=2.145+k*.09
  box(-10.764+k*.185,v,-8.91,.192,.072,.892,stone,12)
  if(k%3===0)post(-10.764+k*.185,-9.291,v,v+.528,.015)
 }
 tube([-10.83,2.65,-9.291],[-6.54,4.749,-9.291],.027,oak,11)
 for(const s of sides)tube([-10.83,2,-8.91+s*.312],[-6.54,4.096,-8.91+s*.312],.069,steel)
 box(-11.213,1.45,-8.914,1.063,1.254,1.019,stone,12)
 for(let i=0;i<10;i++){
  const y=2.052-.089*i
  box(-11.791-.16*i,(y+.228)*.5,-8.906,.168,y-.228,.914,stone,12)
 }
 box(-5.669,4.087,-8.866,1.873,.163,1.073,stone,12)
 box(-5.72,4.854,-7.759,1.041,1.489,.128,smoke,11)
 for(const x of [-6.37,-5.104])box(x,2.477,-9.249,.15,3.135,.15,stone,12)
 rail(-6.48,-9.34,-4.787,-9.34,4.145)
 rail(-4.787,-9.34,-4.787,-8.104,4.145)
 box(.142,1.057,-5.758,9.87,1.178,5.631,stone,12)
 glazed(.124,1.628,-5.689,9.26,1.734,5.189,19,9)
 hip(.124,3.552,-5.689,10.033,5.949,.797,0x536063)
 for(let j=0;j<4;j++)louver(-3.813+j*2.534,-8.375,1.645,1.652,.917,9)
 for(let i=0;i<5;i++)box(.118,1.362-.04*i,-8.67-.185*i,3.116,.546-.08*i,.188,stone,12)

 // 张拉银幕固定在轻钢桁架上，拉索和音箱落在木台两侧。
 box(0,1.362,-1.917,9.325,.618,2.114,ink,12)
 plank(0,-1.913,1.716,9.443,2.26,76,oak)
 box(0,4.8,-2.263,8.24,4.744,.07,char)
 face(0,4.8,-2.2,8,4.5,ivory,5)
 for(const s of sides){
  const x=4.242*s
  for(const dx of [-.105,.105]){
   for(const z of [-2.478,-2.142])post(x+dx,z,1.689,7.416,.028,zinc,14,5)
   for(let j=0;j<16;j++){
    const a=j%2===1
    tube([x+dx,1.714+j*.355,a?-2.142:-2.478],[x+dx,2.069+j*.355,a?-2.478:-2.142],.014,zinc,14,4)
   }
  }
  for(let j=0;j<17;j++)tube([x-.111,1.714+j*.355,-2.142],[x+.111,1.714+j*.355,-2.142],.017,zinc,14,4)
  for(const z of [-2.463,-2.143])tube([-4.378,4.8+s*2.467,z],[4.378,4.8+s*2.467,z],.031,zinc)
  box(x,1.83,-2.27,.494,.236,.591,zinc,14)
  tube([x,6.934,-2.274],[s*4.585,1.738,-1.027],.011,zinc,14)
  tube([x,1.849,-1.89],[x,3.16,-1.89],.034,char)
  box(x,2,-1.847,.451,.581,.489,char)
  for(let j=0;j<3;j++){
   box(x,3.122+j*.256,-1.889,.364,.248,.345,char)
   face(x,3.122+j*.256,-1.701,.329,.211,steel,14)
  }
 }
 // 观影席。一张帆布吊在两桩斜撑之间，边缘包缝，两人位共用小几。
 function chair(x,y,z,angle,color){
  const dx=cos(angle),dz=sin(angle)
  const pt=(a,b,c)=>[x+a*dx-c*dz,y+b,z+a*dz+c*dx]
  for(const s of sides){
   const k=s*.177
   tube(pt(k,.012,-.289),pt(k,.626,.269),.014,oak,11,4)
   tube(pt(k,.012,.297),pt(k,.269,-.142),.016,cedar,11,4)
   tube(pt(k,.33,-.17),pt(k,.33,.079),.015,birch,11,4)
   tube(pt(k,.243,-.122),pt(k,.328,-.136),.01,zinc,14,4)
  }
  for(const [h,v] of [[.603,.244],[.241,-.143]])tube(pt(-.185,h,v),pt(.185,h,v),.014,oak,11,4)
  const profile=[[.238,-.153],[.186,-.046],[.185,.022],[.231,.093],[.608,.248]]
  for(let i=0;i<4;i++){
   const A=profile[i],B=profile[i+1]
   q(pt(-.162,...A),pt(.162,...A),pt(.162,...B),pt(-.162,...B),color)
   for(const s of sides)q(pt(s*.143,A[0]+.006,A[1]-.004),pt(s*.158,A[0]+.006,A[1]-.004),pt(s*.158,B[0]+.006,B[1]-.004),pt(s*.143,B[0]+.006,B[1]-.004),tone(color,.68))
  }
  // 地面下压一层阴色，避免座椅悬浮。
  q(pt(-.184,.004,-.279),pt(.188,.004,-.279),pt(.188,.004,.287),pt(-.184,.004,.287),0x98856b)
 }
 function lowTable(x,y,z,r){
  post(x,z,y,y+.208,.024,oak,11)
  post(x,z,y+.207,y+.239,r,cedar,11,10)
  post(x,z,y+.238,y+.338,.029,ivory,0)
 }
 for(let i=0;i<5;i++){
  const y=1.33+i*.123,z=.382+i*1.241
  box(0,(1.147+y)/2,z,8.835,y-1.147,1.239,stone,12)
  box(0,y-.012,z,8.815,.031,1.216,tone(sand,1-.015*(i%2)),12)
  plank(0,z,y+.02,.971,1.241,8,birch)
  box(0,y+.03,z+.563,.842,.011,.028,smoke,11)
  for(const s of sides){
   plank(s*4.146,z,y+.026,.489,1.242,4,cedar)
   box(s*4.112,y+.033,z+.552,.277,.012,.046,light,4)
   box(s*4.398,y+.081,z,.087,.156,1.241,stone,12)
   for(let j=0;j<6;j++){
    const X=s*(.802+j*.494+floor(j/2)*.143),a=-X*.046+sym()*.049
    const fabric=[ivory,0xc3c3a9,linen,0x77817a,0xa7ac9c][floor(rand()*5)]
    chair(X,y+.007,z+.081-.024*X*X+sym()*.035,a,fabric)
    if(j%2===0)lowTable(X+s*.251,y+.007,z-.337-.024*X*X,.115)
   }
  }
 }
 // 随台阶降回海岸步道，入口不挡放映视线。
 steps(0,1.122,5.967,1.831,.544,6)
 for(const s of sides){
  rail(s*4.421,3.156,s*4.421,5.922,1.728,.405)
  box(s*2.447,1.823,5.942,3.733,.126,.127,smoke,11)
  rail(s*.645,5.941,s*4.424,5.941,1.832,.364)
  for(let j=0;j<2;j++){
   const x=s*4.594,z=1.886+j*4.024,y=4.259-j*.618
   post(x,z,1.112,y+.064,.032,steel)
   chain([x,j?4.259:4.917,j?1.886:-1.995],[x,y,z],.426,9)
  }
  tube([s*4.242,4.977,-2.142],[s*4.594,4.917,-1.995],.031)
 }
 // 末排外侧固定放映机，轴线略向上仰。
 for(const s of sides)for(const t of sides){
  post(1.259+s*.212,6.185+t*.19,1.191,2.847,.025,steel)
 }
 box(1.259,1.948,6.185,.482,.049,.43,steel,14)
 box(1.259,2.039,6.185,.358,.139,.326,char,14)
 for(const s of sides)tube([1.259+s*.212,1.354,6.369],[1.259-s*.212,1.949,6.369],.012,zinc)
 box(1.259,2.847,6.144,.597,.049,.611,char,14)
 box(1.259,3.002,6.102,.499,.266,.467,slate,14)
 tube([1.259,3.009,5.894],[1.259,3.054,5.697],.087,char,14,10)
 tube([1.259,3.054,5.704],[1.259,3.059,5.687],.071,ivory,4,10)
 for(let j=0;j<8;j++)face(1.138+j*.033,3.006,6.344,.014,.136,char)
 face(1.444,3.003,6.346,.014,.016,light,4)
 for(const s of sides){
  for(let j=0;j<7;j++){
   const x=s*(.871+j*.531)
   face(x,1.509,5.976,.019,.46,tone(stone,.703),12)
   if(j%3===0)face(x+.078*s,1.548,5.984,.108,.031,light,4)
  }
 }
 // 东侧咖啡吧，倚窗的长柜与瓶架伸到檐下。
 box(7.296,1.211,1.667,4.878,.388,8.937,stone,12)
 plank(7.296,1.667,1.442,4.907,8.993,43,0x96765c)
 box(7.264,2.298,-2.061,3.794,1.718,.827,smoke,11)
 hip(7.254,3.257,-1.264,4.754,3.386,.661,0x384744)
 for(const x of [5.28,7.262,9.234]){
  for(const z of [-2.416,.054])box(x,2.276,z,.106,1.703,.104,smoke,11)
 }
 for(let j=0;j<3;j++){
  const b=2.074+j*.297
  box(7.264,b,-1.56,3.434,.048,.256,cedar,11)
  face(7.264,b-.027,-1.428,3.315,.017,light,4)
  for(let k=0;k<16;k++){
   const x=5.823+k*.192+sym()*.037,r=.032+.017*rand(),h=.099+rand()*.076
   const c=[0x3b5142,0x7e5030,0x384753,0x5f6956][k%4]
   post(x,-1.546,b+.021,b+h,r,c,8,4)
   rod([x,b+h,-1.546],[x,b+h+.071,-1.546],r,c,8,.012,4)
  }
 }
 box(7.263,1.689,.064,3.878,.469,.481,smoke,11)
 box(7.263,1.946,.054,4.031,.069,.671,stone,12)
 louver(7.263,.327,1.473,.436,3.833,42)
 tube([5.471,1.603,.444],[9.056,1.603,.444],.017,brass)
 for(let j=0;j<7;j++){
  const x=5.734+j*.503
  post(x,.639,1.442,1.809,.027,zinc)
  post(x,.639,1.442,1.475,.091,zinc)
  post(x,.639,1.799,1.847,.111,cedar,11,10)
  if(j%2===0){
   tube([x,3.128,-.352],[x,2.862,-.352],.011,char)
   rod([x,2.867,-.352],[x,2.709,-.352],.035,brass,14,.137,12)
   post(x,-.352,2.683,2.712,.086,light,4)
  }
 }

 function parasol(x,y,z,r,h,color){
  post(x,z,y,y+h+.063,.023,cedar,11)
  post(x,z,y,y+.047,.151,stone,12,9)
  const p=(i,t,b=0)=>{
   const a=i*TAU/10
   return [x+cos(a)*r*t,y+h-r*(.357*t+.084*sin(t*PI))-b,z+sin(a)*r*t]
  }
  for(let j=0;j<10;j++){
   const c=tone(color,j%2?.946:1)
   for(let k=0;k<3;k++)q(p(j,k/3),p(j+1,k/3),p(j+1,(k+1)/3),p(j,(k+1)/3),c)
   q(p(j,1),p(j+1,1),p(j+1,1,.059),p(j,1,.059),tone(c,.894))
   tube(p(j,1),p(j,0),.008,birch,11,3)
   tube(p(j,.596,.071),p(j,0,.559),.009,oak,11,3)
  }
  post(x,z,y+h-.006,y+h+.054,.057,brass)
 }
 function cafeSeat(x,z,y,a){
  const pt=(u,v,w)=>[x+u*cos(a)-w*sin(a),y+v,z+w*cos(a)+u*sin(a)]
  for(const s of sides){
   for(const t of sides)tube(pt(s*.103,0,t*.106),pt(s*.08,.238,t*.071),.011,oak,11,4)
   tube(pt(s*.102,.221,.052),pt(s*.102,.448,.104),.011,oak,11,4)
  }
  post(x,z,y+.21,y+.241,.111,birch,11,9)
  for(let i=0;i<6;i++){
   const f=(k,v)=>pt(-.118*cos(k*PI/6),v,.052+.067*sin(k*PI/6))
   q(f(i,.344),f(i,.442),f(i+1,.442),f(i+1,.344),0xaa8765,11)
   tube(f(i,.445),f(i+1,.445),.014,oak,11,4)
  }
 }
 for(let i=0;i<4;i++){
  const x=i%2?8.462:6.104,z=2.337+floor(i/2)*2.277+.132*sym()
  parasol(x,1.442,z,.972,1.705,i===2?0x758884:ivory)
  post(x,z,1.807,1.849,.306,cedar,11,14)
  for(let j=0;j<3;j++){
   const a=j*TAU/3+sym()*.174
   cafeSeat(x-.501*sin(a),z+.501*cos(a),1.444,a)
   post(x-.205*sin(a),z+.205*cos(a),1.844,1.927,.027,ivory)
  }
 }
 rail(9.636,-2.78,9.636,6.049,1.441)
 steps(7.211,4.527,6.166,1.435,.162,2)
 // 西南沙座。木格架的阴影落在深色藤椅和白色躺椅上。
 box(-8.175,1.066,4.051,5.575,.521,5.361,sand,12)
 for(let j=0;j<3;j++){
  for(const s of sides){
   const x=-8.173+2.34*s,z=1.678+2.358*j
   box(x,2.239,z,.079,1.946,.095,oak,11)
   box(x,3.167,z,.133,.127,.149,oak,11)
  }
  box(-8.17,3.177,1.687+2.355*j,5.087,.083,.109,oak,11)
 }
 for(let k=0;k<21;k++)box(-10.611+k*.244,3.238,4.04,.047,.081,5.034,cedar,11)
 for(let j=0;j<2;j++)for(let k=0;k<4;k++){
  const corner=(a,b)=>[-10.505+2.342*j+2.342*a,3.274-.118*sin(a*PI),1.714+.487*k+.473*b]
  for(let u=0;u<8;u++)q(corner(u/8,0),corner(u/8,1),corner((u+1)/8,1),corner((u+1)/8,0),ivory)
 }
 chain([-10.515,3.202,6.421],[-5.825,3.202,6.421],.364,10)
 function sunbed(x,z,phi){
  const p=(a,b,c)=>[x+a*cos(phi)-c*sin(phi),1.334+b,z+a*sin(phi)+c*cos(phi)]
  const profile=[[-.529,.125],[.099,.139],[.48,.392]]
  for(const s of sides){
   for(const t of sides)tube(p(s*.196,.001,t*.372),p(s*.196,.142,t*.372),.019,smoke,11,4)
   tube(p(s*.196,.136,-.536),p(s*.196,.136,.463),.025,cedar,11,4)
   tube(p(s*.196,.129,.075),p(s*.196,.405,.484),.023,oak,11,4)
   tube(p(s*.196,.132,.442),p(s*.196,.353,.369),.013,zinc,14,4)
  }
  for(let j=0;j<2;j++){
   const [z0,y0]=profile[j],[z1,y1]=profile[j+1]
   for(const s of sides){
    const a=.184*s
    q(p(a,y0,z0),p(a,y1,z1),p(a,y1+.067,z1),p(a,y0+.067,z0),linen)
    q(p(a,y1,z1),p(-a,y1,z1),p(-a,y1+.065,z1),p(a,y1+.065,z1),linen)
   }
   q(p(-.18,y0+.066,z0),p(.18,y0+.066,z0),p(.18,y1+.066,z1),p(-.18,y1+.066,z1),ivory)
  }
  for(let j=0;j<2;j++){
   const u=-.363+j*.036
   q(p(-.187,.198,u),p(.187,.198,u),p(.187,.199,u+.021),p(-.187,.199,u+.021),ink)
  }
 }
 for(let i=0;i<2;i++){
  for(let j=0;j<3;j++){
   const x=-9.622+j*1.437,z=2.421+i*2.188
   for(const s of sides)sunbed(x+s*.298,z,-.244+sym()*.078)
   if(j<2)lowTable(x+.74,1.33,z,.163)
  }
 }
 // 岸边相连的碎石步道和低灯。
 box(2.496,1.161,7.902,16.424,.223,1.162,stone,12)
 for(let j=0;j<27;j++){
  const x=-5.396+.603*j
  box(x,1.273,7.902,.586,.036,1.143,tone(0xc2b8a2,.951+rand()*.119),12)
 }
 for(const [x,z,w,l] of [[7.256,6.95,1.68,.952],[0,7.232,1.126,.493],[-5.085,4.34,.761,6.485]]){
  box(x,1.218,z,w,.149,l,0xb7ad98,12)
 }
 for(const x of [-5.47,-2.511,2.451,5.594,8.629]){
  post(x,8.573,1.132,1.586,.041,char)
  post(x,8.573,1.586,1.641,.041,light,4)
  post(x,8.573,1.642,1.667,.046,char)
 }
 // 防风林、绣球和逆光的芒草，留出正对银幕的视线。
 for(const [x,z,h,c] of [[-12.316,-4.314,5.93,0x3d5740],[-11.666,.619,5.222,0x48643f],[-11.528,5.928,3.84,0x516846],[5.699,-5.128,5.929,0x425a43],[8.197,-6.031,4.716,0x587146],[3.655,-9.75,4.186,0x3e5e48]]){
  tree(x,z,h,c)
 }
 for(const [x,z,w] of [[-12.053,2.444,.866],[-6.144,.271,.595],[-10.917,6.998,.589],[-6.303,6.967,.517],[6.47,-4.492,.945],[9.147,-3.549,.676],[5.765,6.883,.504],[-3.775,8.773,.316]]){
  shrub(x,ground(x,z)+.104,z,w,0x57734f)
 }
 function tuft(x,z,h,n){
  const y=ground(x,z)
  for(let j=0;j<n;j++){
   const a=rand()*TAU,X=x+.287*rand()*cos(a),Z=z+.273*rand()*sin(a),Y=y-.045
   const v=(.597+rand()*.67)*h,lean=.092*v
   const p=[X,Y,Z],k=[X+.064*cos(a)+lean,Y+v*.63,Z+.061*sin(a)],tip=[X+.147*cos(a)+lean*2,Y+v,Z+.173*sin(a)]
   const c=tone(j%3?0x958954:0x677346,.799+.297*rand())
   const off=q=>[q[0]+.012,q[1],q[2]+.011]
   q(p,off(p),off(k),k,c,3)
   tri(k,off(k),tip,c,3)
   if(j%4===0){
    const end=[tip[0]+.048,tip[1]+.216*v,tip[2]+.036]
    tri([tip[0]-.019,tip[1],tip[2]],off(tip),end,0xd0b981,3)
   }
  }
 }
 for(let j=0;j<18;j++){
  const x=(j%2?1:-1)*(.891+floor(j/2)*.433)
  if(x>.89&&x<1.55)continue
  tuft(x,6.51+sym()*.147,.306+.144*rand(),13)
  grass(x,6.843,.267,11,0x77834f)
 }
 for(let j=0;j<29;j++){
  const x=-10.819+j*.698,z=9.125+.247*sym(),h=abs(x)<2?.219:.293+.212*rand()
  tuft(x,z,h,17)
  grass(x+.287,z+.257,.255,14,0x7d824d)
 }
}


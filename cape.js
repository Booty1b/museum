'use strict'
// 靠岸的一面朝 +Z。灯室中心为 [1.15, 15.35, -.8]。
function capeModel(kit){
 const {tri,q,box,rod,lump}=kit
 const white=0xf3f1e6,wall=0xe3e3d9,sill=0xc9cfc9,mint=0x3e6661,green=0x23484a,
    iron=0x273c40,brass=0xb4905a,slate=0x435964,glass=0x467281,oak=0x96775b,wood=0x644f3e
 // 岩层采用独立的随机序列，轮廓不随其他海岛的生成顺序改变。
 let seed=78419
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const jitter=()=>random()*2-1
 function post(x,z,b,t,r,c,m=14,R=r,n=6){
  rod([x,b,z],[x,t,z],r,c,m,R,n)
 }
 const slope=(x,z)=>hypot(x/1.069,z+.251)
 const axis=z=>1.15+.976*smooth(1.99,7.08,z)
 function altitude(x,z){
  const r=slope(x,z),a=Math.atan2(z+.251,x)
  const edge=.561*sin(3*a+.73)+.345*sin(6*a+1.249)+.263*cos(9*a)+.194*sin(13*a+2.18)
  const ledge=5.13-.599*smooth(.124,3.415,-x)+.092*sin(.997*x+.839*z)+.046*cos(2.413*z)
  const rough=.215*sin(1.854*x+.77*z)+.126*cos(3.417*z-x)+.119*sin(4.553*x-3.8*z)
  const natural=ledge-(ledge+.635)*smooth(3.182+edge,9.248+edge,r)+rough*smooth(3,6,r)
  const stair=5.069-(z-1.267)*.631
  return lerp(natural,min(natural,stair),smooth(1.122,.478,abs(x-axis(z)))*smooth(1,2,z))
 }
 // 土层和岩盘共用一张连续的地形，褶皱通过不同方向的沉积纹表现。
 const slices=64,rings=16
 const point=(i,j)=>{
  const a=i*TAU/slices+.039*sin(j*1.53+i*TAU/slices*11),r=j*.633+.17*sin(a*21+j)*smooth(0,3,j)
  const x=r*1.069*cos(a),z=r*sin(a)-.251
  return [x,altitude(x,z),z]
 }
 for(let i=0;i<slices;i++)for(let j=0;j<rings;j++){
  const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
  const grade=abs(d[1]-a[1])+abs(b[1]-c[1]),h=(a[1]+c[1])*.5
  const vine=.46*sin(i*.769)+.34*cos(j*.682+i*.376)+.27*sin(i*2.47+.85*j)
  const turf=grade<.76||vine>.213
  const col=h<.319?0x474f54:h<1.08?0x666b69:turf?(h>3.967?0x889e52:0x54743f):0x73786e
  q(a,b,c,d,tone(col,.916+.143*random()),h<1?1:16)
 }
 // 带破口的倾斜石板。相邻的岩块沿同一坡向叠置，近水处露出深色潮线。
 function ledge(x,y,z,w,h,l,a){
  const tilt=jitter()*.32,c=cos(a),s=sin(a),n=6
  const col=tone([0x737979,0x656b6b,0x838174,0x777973,0x535e62][floor(5*random())],.826+.26*random())
  const low=[],high=[],rim=[]
  for(let k=0;k<n;k++){
   let t=TAU*k/n+jitter()*.127,u=w*cos(t)*(.866+.258*random()),v=l*sin(t)*(.873+.191*random())
   const p=(f,r,b)=>[x+c*u*r-s*v*r+f*c,y+h*b+tilt*u,z+s*u*r+c*v*r+f*s]
   low.push(p(-.128*w,1,-1.478))
   rim.push(p(0,1,.381+jitter()*.279))
   high.push(p(.053*w,.71+.16*jitter(),.784+jitter()*.116))
  }
  for(let i=0;i<n;i++){
   const k=(i+1)%n
   q(low[i],low[k],rim[k],rim[i],tone(col,.786+.156*random()),16)
   q(rim[i],rim[k],high[k],high[i],col,16)
   tri(high[i],high[k],[x,y+h*.806,z],tone(col,1.014+.093*random()),16)
  }
 }
 for(let j=0;j<156;j++){
  let a=j*2.39996,r=5.19+4.43*random(),x=r*cos(a)*1.069,z=r*sin(a)-.251
  if(z>0&&abs(x-axis(z))<1.641||z>6.78&&x>1.25&&x<5.66)continue
  let y=altitude(x,z),u=.43+1.04*random()**1.19
  ledge(x,max(-.294,y)-u*.13,z,u,u*(.59+.68*random()),u*(.483+.328*random()),a+1.048+.281*jitter())
 }
 // 铺开的海桐和贴崖的藤蔓。叶色在海雾、松荫及阳坡之间渐变。
 function leaves(x,y,z,r,c,n){
  for(let i=0;i<n;i++){
   const a=i*2.39853,R=r*sqrt(random()),X=x+R*sin(a),Z=z+R*cos(a)
   const Y=y+.436*sqrt(max(0,r*r-R*R))+r*.258*jitter(),w=r*(.089+.204*random())
   const v=[X+w*cos(a),Y+w*.693,Z+w*sin(a)]
   const u=[X-w*cos(a),Y-w*.554,Z-w*sin(a)]
   const col=tone(c,.787+random()*.553)
   tri(u,v,[X-w*sin(a),Y+.109*w,Z+w*cos(a)],col,17)
   tri(u,v,[X+w*sin(a),Y+.528*w,Z-w*cos(a)],tone(col,.887),17)
  }
 }
 for(let i=0;i<37;i++){
  let a=i*2.39996,r=3.234+random()*1.993
  for(let j=0;j<7;j++){
   let u=a+.042*sin(i*2.773+j*.91),t=r+j*.375,x=cos(u)*t*1.069,z=sin(u)*t-.251,y=altitude(x,z)
   if(y<.525||z>0&&abs(x-axis(z))<.991||x<-.67&&z>-.4&&z<2.737&&x>-5.32)continue
   let s=.628-j*.048
   leaves(x,y+.059,z,s,j%3?0x51753e:0x7e9545,10)
  }
 }
 for(let k=0;k<132;k++){
  const a=k*2.39996,r=3.22+random()*2.386
  let x=r*cos(a),z=r*sin(a)-.26
  if(z>0&&abs(x-axis(z))<.929||z>-.42&&z<2.929&&x<-.25&&x>-5.112)continue
  for(let i=0;i<14;i++){
   let X=x+.314*jitter(),Z=z+.314*jitter(),y=altitude(X,Z)-.113,h=.191+.382*random()
   tri([X-.027,y,Z],[X+.029,y+.033,Z+.017],[X+h*.326,y+h,Z+.102*jitter()],tone(i%5?0x94a44e:0xd6ba7b,.79+.398*random()),3)
  }
 }
 // 被海风压低的松树。
 function pine(x,z,h){
  let y=altitude(x,z)-.178
  const foot=[x,y,z],elbow=[x+.114*h,y+.474*h,z-.128*h],top=[x+.042*h,y+.927*h,z]
  rod(foot,elbow,.078*h,wood,11,.043*h,6)
  rod(elbow,top,.046*h,wood,11,.017*h,5)
  for(let k=0;k<6;k++){
   const a=k*2.397,r=h*(.339-.044*k)
   const X=x+h*.115+r*cos(a),Z=z+r*sin(a),Y=y+h*(.578+.077*k)
   rod(elbow,[X,Y,Z],.026*h,wood,11,.008*h,5)
   lump(X,Y,Z,h*.246,h*.122,h*.225,0x365c40,7,6,.24)
   leaves(X,Y+.074*h,Z,h*.279,0x48734b,24)
  }
 }
 pine(-5.488,-1.776,2.296)
 pine(4.268,-2.128,2.493)
 pine(5.336,.291,1.628)
 // 白色塔体和逐层收分的石制线脚。
 const X=1.15,Z=-.8
 const course=(a,b,r,R,c,m=12,n=40)=>post(X,Z,a,b,r,c,m,R,n)
 for(const args of [
  [4.504,5.276,2.083,2.083,0xcac9bb],[5.275,5.425,1.942,1.942,sill],
  [5.424,5.669,1.734,1.734,wall],[5.668,5.791,1.774,1.67,white],
  [5.789,12.687,1.603,1.016,white],[12.68,12.789,1.049,1.087,sill],
  [12.788,12.854,1.11,1.11,white],[12.853,13.265,1.106,1.551,wall],
  [13.264,13.389,1.587,1.59,sill],[13.387,13.461,1.663,1.663,white],
  [13.459,13.535,1.661,1.646,iron,14],[13.532,14.556,.968,.934,green,14],
  [14.543,14.658,1.062,1.062,mint,14],[14.656,14.797,1.045,1.029,iron,14],
  [14.795,15.924,.621,.621,0xffdda0,4,28],[15.923,16.016,1.037,1.037,iron,14],
  [16.014,16.089,1.159,1.159,green,14],[16.086,16.159,1.19,1.172,mint,14],
  [16.157,16.266,1.163,.953,green,14],[16.263,16.538,.958,.719,green,14],
  [16.535,16.701,.721,.374,mint,14],[16.699,16.767,.38,.166,mint,14],
  [16.76,16.828,.192,.191,iron,14,18],[16.825,17.011,.132,.071,brass,14,16],
  [17.004,17.673,.028,.008,iron,14,6]
 ])course(...args)
 // 灯室的菲涅耳透镜、玻璃窗框、铆接铜皮和检修栏。
 const polar=(a,y,r)=>[X+r*cos(a),y,Z+r*sin(a)]
 for(let i=0;i<16;i++){
  const a=TAU*i/16,b=TAU*(i+1)/16
  rod(polar(a,14.766,.965),polar(a,15.958,.965),.036,iron,14,.036,5)
  if(i%4!==3){
   for(let [low,high] of [[14.765,14.959],[15.751,15.924]])
    q(polar(a,low,.946),polar(b,low,.946),polar(b,high,.946),polar(a,high,.946),glass,8)
  }
  for(let y of [14.947,15.749])rod(polar(a,y,.958),polar(b,y,.958),.019,mint,14,.019,4)
  const seam=[[16.143,1.173],[16.269,.962],[16.543,.725],[16.712,.377],[16.781,.161]]
  for(let j=1;j<seam.length;j++)rod(polar(a,...seam[j-1]),polar(a,...seam[j]),.015,mint,14,.014,4)
  rod(polar(a,13.498,1.546),polar(a,14.189,1.546),.026,iron,14,.023,5)
  for(let y of [13.719,13.951,14.185])rod(polar(a,y,1.546),polar(b,y,1.546),.021,iron,14,.021,5)
 }
 for(let i=0;i<6;i++)course(14.976+i*.147,14.988+i*.147,.627,.627,brass,14,20)
 for(let k=0;k<4;k++){
  const a=k*PI/2
  for(let y of [8.431,10.96]){
   const r=1.603-.0851*(y-5.789)
   const block=(u,v,h,w,l,c,m=12,height=.891)=>{
    const x=X+(r+v)*cos(a)-u*sin(a),z=Z+(r+v)*sin(a)+u*cos(a)
    box(x,y+h,z,k%2?w:l,height,k%2?l:w,c,m)
   }
   block(0,0,0,.437,.136,sill)
   block(0,.077,0,.322,.038,iron,14)
   block(0,.101,-.476,.547,.179,white,12,.093)
   block(0,.076,.484,.476,.131,white,12,.058)
   for(let j of [-1,1]){
    const p=polar(a,y+.204*j,r+.107)
    box(...p,k%2?.255:.023,.329,k%2?.023:.255,glass,8)
   }
  }
 }
 box(X,6.459,.771,1.141,1.776,.322,wall,12)
 box(X,6.411,.949,.772,1.542,.083,green,14)
 box(X,6.779,1.001,.539,.407,.029,glass,8)
 box(X,7.353,.872,1.259,.131,.555,white,12)
 box(X+.28,6.237,1.013,.041,.157,.069,brass,14)
 box(X,5.459,1.453,1.449,.409,.907,sill,12)
 // 值班室。深色金属双坡屋面，檐沟沿山墙折下。
 const hx=-2.964,hz=.157
 box(hx,4.302,hz,3.589,1.111,2.828,0xb6b3a4,12)
 box(hx,5.621,hz,3.332,1.558,2.591,white,12)
 for(let s of [-1,1]){
  const x=hx+s*1.668
  tri([x,6.388,hz-1.296],[x,6.388,hz+1.296],[x,7.342,hz],white,12)
  const p=(u,t,h=0)=>[hx+u,7.408-1.161*t+h,hz+s*t*1.603]
  q(p(-1.921,0),p(1.921,0),p(1.921,1),p(-1.921,1),slate,13)
  for(let j=0;j<17;j++){
   let u=(j-8)*.238
   rod(p(u,0,.018),p(u,1,.018),.017,0x556971,14,.017,4)
  }
  box(hx,6.233,hz+s*1.603,3.894,.078,.073,iron,14)
  for(let t of [-1,1])rod(p(t*1.922,0),p(t*1.922,1),.046,wall,12,.046,5)
  box(x,5.634,hz,.071,.8,1.192,mint,14)
  for(let j of [-1,1])box(x+s*.044,5.644,hz+j*.266,.031,.691,.488,glass,8)
  box(x,5.201,hz,.214,.086,1.371,sill,12)
  const wx=hx+s*1.056
  box(wx,5.684,1.476,.832,.874,.103,green,14)
  for(let k of [-1,1])for(let l of [-1,1])box(wx+k*.191,5.684+l*.202,1.539,.346,.354,.032,glass,8)
  box(wx,5.213,1.513,.984,.078,.22,wall,12)
  post(hx+s*1.578,1.584,4.337,6.218,.043,0x788a89,14)
 }
 box(hx,5.51,1.502,.736,1.346,.127,mint,11)
 box(hx,5.829,1.573,.534,.425,.024,glass,8)
 box(hx,7.417,hz,3.937,.119,.127,iron,14)
 box(hx-1.121,7.039,hz-.493,.342,1.498,.389,white,12)
 box(hx-1.121,7.833,hz-.493,.418,.116,.443,slate,14)
 box(hx,4.592,1.921,1.334,.532,.742,sill,12)
 for(let i=0;i<13;i++){
  let x=hx+i*.283
  box(x,4.759+.038*i,2.674,.294,.209,.844,tone(sill,.884+.132*random()),12)
 }
 // 台阶从灯塔基座下行到栈桥。支撑墩与栏杆共用同一条路径。
 const step=i=>{
  const z=1.989+i*.135
  return [axis(z),5.573-.089*i,z]
 }
 for(let i=0;i<56;i++){
  let [x,y,z]=step(i)
  box(x,y-.268,z,1.041,.536,.141,tone(0xb5b3a4,.913+.13*random()),12)
  box(x,y-.027,z+.067,1.073,.053,.041,sill,12)
  if(i%5===0)for(let s of [-1,1]){
   const top=j=>{let [x,y,z]=step(j);return [x+s*.496,y+.481,z]}
   post(x+s*.496,z,y-.083,y+.482,.027,slate,14)
   if(i>0)rod(top(i-5),top(i),.026,slate,14,.026,5)
  }
 }
 for(let i of [23,34,43,51]){
  const [x,y,z]=step(i)
  for(let s of [-1,1])post(x+s*.368,z,-.414,y-.265,.127,0x858782,12,.113,7)
  box(x,y-.477,z,.994,.181,.291,0x97988d,12)
 }
 for(let z of [9.329,10.334])box(3.089,.427,z,6.082,.134,.126,wood,11)
 for(let j=0;j<36;j++)box(.18+j*.167,.537,9.83,.162,.129,1.316,tone(oak,.859+.208*random()),11)
 for(let i=0;i<6;i++)for(let z of [9.284,10.385]){
  const x=.161+i*1.167
  post(x,z,-.519,.812,.099,wood,11,.092,8)
  post(x,z,.744,.779,.097,iron,14,.097,8)
 }
 for(let x of [.261,5.512])box(x,.693,9.831,.096,.138,.273,iron,14)
}

// 单桅近海帆船，船首朝 +X。外板按水线纵剖放样，帆面迎风鼓起。
function yachtModel(kit,variant=0){
 const {q,tri,rod,box}=kit
 const navy=[0x223d57,0x2a4a48,0x91503a][variant%3]||0x223d57
 const cloth=[0xfffcf0,0xeee7d4,0xffe6c4][variant%3]||0xfffcf0
 const white=0xf7f5e9,wood=0xa78565,rail=0xbfc9c8,wire=0x45505a
 const section=t=>{
  let beam=.74*(1-.943*t**2.92)*(.765+.273*sin(3.413*t))
  const rise=.311+.144*t*t+.047*cos(6.283*t)
  return [5*t-2.5,beam,rise]
 }
 const hull=(t,s,k)=>{
  const [x,w,y]=section(t)
  const [f,h,a]=[[.034,-.394,.29],[.623,-.137,.173],[.844,.043,.092],[.853,.089,.075],[1,y-.112,.012],[1,y-.052,0],[.993,y,0],[.911,y+.011,0]][k]
  return [x-a*(2*t-1),h,s*w*f]
 }
 for(let i=0;i<20;i++){
  const a=i/20,b=(i+1)/20
  for(let s of [-1,1])for(let j=0;j<7;j++)
   q(hull(a,s,j),hull(b,s,j),hull(b,s,j+1),hull(a,s,j+1),[0x6e312c,navy,navy,white,navy,white,wood][j],14)
  q(hull(a,-1,7),hull(a,1,7),hull(b,1,7),hull(b,-1,7),white,14)
 }
 for(let t of [0,1])for(let j=0;j<7;j++)q(hull(t,1,j),hull(t,-1,j),hull(t,-1,j+1),hull(t,1,j+1),j===4?navy:white,14)
 const line=(a,b,r=.008,c=wire)=>rod(a,b,r,c,14,r,4)
 for(let s of [-1,1]){
  let prev
  for(let j=0;j<=7;j++){
   const p=hull(j/7,s,6),top=[p[0],p[1]+.229,p[2]]
   line(p,top,.011,rail)
   if(prev)line(prev,top,.006,rail)
   prev=top
  }
  box(-.124,.464,s*.392,1.858,.315,.035,white,14)
  for(let i=0;i<4;i++)box(-.807+i*.448,.525,s*.419,.391,.111,.019,navy,8)
  box(-1.821,.441,s*.389,1.055,.126,.217,wood,11)
  line([.096,.343,.687*s],[.24,3.699,.496*s])
  line([.24,3.699,.496*s],[.24,6.081,0])
  line([.45,.336,.668*s],[.24,3.699,.496*s])
  line([-.971,.367,.561*s],[.24,3.699,.496*s])
 }
 box(-.124,.445,0,1.855,.316,.801,white,14)
 box(-.135,.628,0,1.914,.076,.864,white,14)
 box(.305,.684,0,.435,.054,.483,navy,8)
 box(-1.758,.39,0,1.28,.075,.497,wood,11)
 box(-1.065,.496,0,.042,.3,.439,navy,8)
 rod([.24,.566,0],[.24,6.135,0],.043,rail,14,.022,8)
 line([.24,3.699,-.497],[.24,3.699,.497],.017,rail)
 line([.24,6.053,0],[2.479,.502,0])
 line([.24,6.053,0],[-2.453,.417,0])
 line([.24,1.112,0],[-1.99,1.209,.158],.031,rail)
 line([-1.971,1.209,.158],[-1.84,.382,0],.014)
 for(let sail=0;sail<2;sail++){
  const p=(i,j)=>{
   const u=i/8,v=j/12,fullness=sin(PI*u)*sin(PI*(.167+.732*v))
   if(sail)return [lerp(lerp(2.417,-.078,u),.354,v),lerp(.688+.294*u,5.705,v),-(.352*fullness+.184*u)*(1-v)]
   return [lerp(.193,-2.103,u*(1-v)**.838),lerp(1.161+.1*u,5.954,v),(.376*fullness+.152*u)*(1-v)]
  }
  for(let i=0;i<8;i++)for(let j=0;j<12;j++)q(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tone(cloth,.984+.016*cos(3.717*j)))
  for(let j of [0,3,6,9])for(let i=0;i<8;i++)line(p(i,j),p(i+1,j),j?.006:.011,j?0xc2c1af:navy)
  for(let j=0;j<12;j++)line(p(8,j),p(8,j+1),.009,sail?0xd8ceba:navy)
 }
 tri([.236,6.123,0],[.236,5.976,0],[-.238,6.047,.108],0xb24d37)
}


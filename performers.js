'use strict'
// 单位为两米。舞者共享舞伴中心、步相和场地方向，身高与服饰各自独立。
// x、z、身高、朝向、乐手/舞者类别、入拍偏移、舞伴侧、衣色、肤色、发型。
const cityCast=[
 [ .04,-2.937,.861,.06,0,0,0,0x9d2838,1,2],
 [-2.087,-3.73,.943,-.28,1,.39,0,0x283744,2,1],
 [ 1.057,-3.544,.892,.28,2,.12,0,0xe6d5ae,3,0],
 [ .194,-4.851,.917,.032,3,0,0,0x455966,1,1],
 [ 2.225,-3.982,.884,.449,4,.76,0,0x28343b,0,0],
 [-1.073,-4.589,.871,-.3,5,.34,0,0x825441,3,1],
 // 四组双人舞。舞者同进同退，独转时自然松手。
 [-1.455,3.738,.856,-.47,6,.12,1,0xe97653,1,3],
 [-1.455,3.738,.918,-.47,6,.12,-1,0x304c4c,2,0],
 [1.927,2.736,.879,1.027,6,4.22,1,0x347e83,2,2],
 [1.927,2.736,.912,1.027,6,4.22,-1,0xcfb68b,0,1],
 [-3.21,.748,.842,.406,6,7.21,1,0x486594,0,4],
 [-3.21,.748,.883,.406,6,7.21,-1,0x693940,3,0],
 [3.802,.147,.841,-1.207,6,2.93,1,0xcc5142,3,3],
 [3.802,.147,.936,-1.207,6,2.93,-1,0xefe4ce,1,1],
 // 独舞、随拍鼓掌和围观的人。
 [-.948,.072,.856,2.23,7,5.74,1,0x7f4157,2,4],
 [1.205,-.473,.922,3.93,7,1.23,-1,0x45625c,0,0],
 [-3.045,4.918,.896,-2.71,8,.36,0,0xbfa580,1,1],
 [-3.392,4.536,.826,-2.54,9,.07,0,0xae6861,0,2],
 [2.731,5.238,.848,2.556,8,.24,0,0x467096,3,4],
 [3.121,5.001,.906,2.77,9,.58,0,0x57483f,1,0],
 [-4.33,-.827,.905,-2.24,9,.79,0,0x305859,2,0],
 [4.387,2.571,.849,2.185,8,.59,0,0xe3cda1,1,3]
]
const performerGLSL=(()=>{
 const table=fn=>cityCast.map(a=>'vec4('+fn(a).map(x=>Number(x).toFixed(5)).join(',')+')').join(',\n')
 // 为脚底着地位置重采样相同轨迹。支撑期内落点、脚尖方向都保持不变。
 const samplePath=(b,prefix)=>`
  float ${prefix}Cycle=mod(${b},12.);
  float ${prefix}Turn=smoothstep(3.,7.,${prefix}Cycle);
  float ${prefix}Orbit=stCue.x+.196*${b}+.143*sin(${b}*1.570796);
  float ${prefix}Yaw=stCue.x;
  vec2 ${prefix}Path=vec2(0.);
  if(stRole==6){
   ${prefix}Yaw=${prefix}Orbit+stCue.w*1.570796+max(0.,stCue.w)*6.283185*${prefix}Turn;
   ${prefix}Path=rot(${prefix}Orbit)*vec2(stCue.w*(.212+.027*cos(1.570796*${b})),.053*sin(.785398*${b}));
  }else if(stRole==7){
   ${prefix}Yaw+=.61*sin(.785398*${b})+stCue.w*6.283185*${prefix}Turn;
   ${prefix}Path=rot(stCue.x)*vec2(.128*sin(.785398*${b}),.046*cos(1.570796*${b}));
  }`
 return `
 if(m>=40 && m<${40+32*cityCast.length}){
  const vec4 stRoot[${cityCast.length}]=vec4[${cityCast.length}](${table(([x,z,h,a,r])=>[x,r<6?1.7:1.265,z,h])});
  const vec4 stPose[${cityCast.length}]=vec4[${cityCast.length}](${table(d=>d.slice(3,7))});
  int stId=(m-40)/32,stPart=(m-40)%32;
  vec4 stAnchor=stRoot[stId],stCue=stPose[stId];
  int stRole=int(stCue.y);
  float stScale=stAnchor.w;
  float stBeat=performanceTime*(112./60.)+stCue.z;
  float stT=stBeat*3.14159265;
  bool stDance=stRole==6||stRole==7;
  bool stSeat=stRole==3||stRole==5;
  P=(P-stAnchor.xyz)/stScale;
  ${samplePath('stBeat','stBody')}
  float stRaise=smoothstep(2.,3.,stBodyCycle)*(1.-smoothstep(7.,8.,stBodyCycle));
  float stFloat=sin(stT)*.5+.5;
  float stWeight=sin(stT-.39);
  vec3 stPelvis=vec3((stDance?.036:stRole>=8?.019:.009)*stWeight,
   stSeat?.316:stDance?.522-.009*pow(abs(sin(stT+.194)),2.):.522-.002*sin(2.*stT),0.);
  float stRoll=(stDance?.106:stRole==0?.041:.026)*sin(stT-.917);
  float stTwist=(stDance?.238:.057)*sin(stT*.5+.31);
  mat2 stR=rot(stRoll),stY=rot(stTwist);
  mat3 stSpine=mat3(stY[0].x,0.,stY[0].y,0.,1.,0.,stY[1].x,0.,stY[1].y)
               *mat3(stR[0],0.,stR[1],0.,0.,0.,1.);
  if(stPart<4){
   P.y-=.515;
   if(stPart==1||stPart==3){
    if(stPart==3)P.y-=.007*(.5+.5*sin(stT*2.+.57))*(1.-smoothstep(.368,.375,P.y));
    vec3 pivot=vec3(0.,.34,0.);
    P-=pivot;
    mat2 glance=rot((stDance?.29:stRole>=8?.169:.073)*sin(stT*.42+stCue.z));
    mat2 nod=rot((stRole==3?.11:.054)*sin(stT*2.-.49));
    P.xz=glance*P.xz;N.xz=glance*N.xz;
    P.yz=nod*P.yz;N.yz=nod*N.yz;
    P+=pivot;
   }
   if(stPart==2){
    float hang=smoothstep(.053,.401,-P.y);
    float lift=hang*(stDance?.117+.292*stRaise:.03);
    float flutter=sin(5.*atan(P.x,P.z)+stT);
    P.xz*=1.+lift*(.79+flutter*.15);
    P.y+=lift*(.159+.083*flutter);
    mat2 trail=rot(-lift*1.31+.058*stWeight);
    P.xz=trail*P.xz;N.xz=trail*N.xz;
    P.x-=hang*.016*stWeight;
   }
   P=stPelvis+stSpine*P;
   N=stSpine*N;
  }else{
   bool legs=stPart<10;
   float side=legs?(stPart<7?-1.:1.):((stPart>=10&&stPart<13)||stPart==16?-1.:1.);
   int section=legs?(stPart-4)%3:(stPart-10)%3;
   vec3 root,goal,pole;
   float footYaw=0.,toe=0.;
   float upperLen=legs?.244:.186,lowerLen=legs?.24:.158;
   if(legs){
    root=stPelvis+vec3(side*.055,0.,0.);
    goal=vec3(side*(stRole==0?.067:.093),.044,side*.021+(stSeat?.226:0.));
    pole=vec3(side*.102,0.,1.);
    if(stDance){
     float startB=2.*floor((stBeat+.5*side)/2.)-.5*side;
     float swing=smoothstep(1.,2.,stBeat-startB);
     float lift=sin(swing*3.14159265);
     float stepB=startB+2.*swing;
     ${samplePath('stepB','stFoot')}
     footYaw=stFootYaw-stBodyYaw-.129*side;
     goal.xz=rot(-stBodyYaw)*(stFootPath-stBodyPath)/stScale+
        rot(footYaw)*vec2(.079*side,.042*sin(stepB*1.570796));
     goal.y+=lift*(.059+.035*stRaise);
     toe=.364*lift;
    }else footYaw=-.196*side;
   }else{
    root=stPelvis+stSpine*vec3(.103*side,.29,0.);
    pole=vec3(.61*side,-.81,-.48);
    goal=vec3(.169*side,.551,.142);
    if(stRole==0){
     goal=side>0.?vec3(.081,.807,.134):vec3(-.229-.06*stFloat,.692+.114*sin(stT*.44),.159);
    }else if(stRole==1){
     goal=side>0.?vec3(.254,.785+.03*sin(stT*.41),.156):vec3(.124,.492+.015*sin(2.*stT),.216);
    }else if(stRole==2){
     goal=side>0.?vec3(.067,.593,.172):vec3(.008,.709,.154);
    }else if(stRole==3){
     float rhythm=.5+.5*sin(stT*2.+side*1.71);
     goal=vec3(.164*side,.536+.078*rhythm,.208+.056*rhythm);
    }else if(stRole==4){
     if(side<0.)pole=vec3(-.92,-.251,.813);
     goal=side>0.?vec3(.343+.028*sin(stT*.68),.725,.137):vec3(-.106,.621+.035*sin(stT*2.),.178);
    }else if(stRole==5){
     goal=vec3(side*.123+.047*sin(stT*.67+side),.526+.012*sin(4.*stT+side),.247);
    }else if(stDance){
     vec3 freeHand=vec3(side*(.293+.07*stFloat),.736+.151*sin(stT*.557+side),.092+.067*cos(stT*.56));
     vec3 highHand=vec3(side*(.154+.061*sin(stT*.52)),1.107-.033*stFloat,.039+.057*cos(stT*.71));
     if(stRole==6&&side==stCue.w){
      vec2 meet=rot(stBodyOrbit)*vec2(0.,.186+.053*sin(.785398*stBeat));
      vec2 rel=rot(-stBodyYaw)*(meet-stBodyPath)/stScale;
      vec3 link=vec3(rel.x,.601/stScale+.045*sin(stT),rel.y);
      link-=normalize(link-root)*.034;
      goal=mix(link,side>0.?highHand:freeHand,stRaise);
     }else if(stRole==6)goal=mix(freeHand,highHand,stRaise*(stCue.w>0.?.86:.36));
     else goal=mix(freeHand,highHand,.5+.49*sin(.479*stT+side));
    }else if(stRole==8){
     float clap=pow(.5+.5*cos(stT*2.),2.);
     goal=vec3(side*(.039+.119*clap),.786+.059*sin(.7*stT),.238-.017*clap);
    }else goal=vec3(side*.153,.504+.019*stFloat,.054+.034*sin(stT+side));
   }
   // 两段式解析逆运动学。各段共用同一个肘或膝，肘杆与膝杆指定弯曲面。
   vec3 dir=normalize(goal-root);
   float len=clamp(length(goal-root),.067,upperLen+lowerLen-.0001);
   vec3 bend=normalize(pole-dir*dot(dir,pole));
   float reach=(upperLen*upperLen-lowerLen*lowerLen+len*len)/(2.*len);
   vec3 mid=root+dir*reach+bend*sqrt(max(0.,upperLen*upperLen-reach*reach));
   if(!legs)goal=root+dir*len;
   if(legs&&section==2){
    P.yz=rot(toe)*P.yz;N.yz=rot(toe)*N.yz;
    P.xz=rot(footYaw)*P.xz;N.xz=rot(footYaw)*N.xz;
    P+=goal;
   }else{
    vec3 tip=section==0?root:mid;
    vec3 end=section==0?mid:goal;
    if(stPart==16||stPart==17){
     tip=goal;
     end=goal+vec3(.021*side,-.168+.191*(.5+.5*sin(stT*2.+side*1.71)),.225);
     pole=vec3(1.,0.,0.);
    }
    vec3 y=normalize(tip-end),x=normalize(cross(y,pole)),z=cross(x,y);
    mat3 bone=mat3(x,y,z);
    P.y*=length(end-tip)/(stPart>=16?.281:section==0?upperLen:lowerLen);
    P=tip+bone*P;N=bone*N;
   }
   // 裙衬内收纳被遮住的大腿，膝下沿真实脚踝轨迹伸出。
   if(legs && section!=2 && (stId==0 || stId==17 || stId==18 || stId==21 || stCue.w>0.)){
    vec3 cloth=transpose(stSpine)*(P-stPelvis);
    float h=-cloth.y;
    float limit=stId==0?.408:stId==17?.208:.282;
    float radius=.077+clamp(h,0.,.29)*(stDance?.343:.161);
    float inside=1.-smoothstep(limit-.058,limit+.025,h);
    cloth.xz*=mix(1.,min(1.,radius/max(.001,length(cloth.xz))),inside);
    P=stPelvis+stSpine*cloth;
   }
  }
  P.xz=rot(stBodyYaw)*P.xz;
  N.xz=rot(stBodyYaw)*N.xz;
  P=P*stScale+stAnchor.xyz;
  P.xz+=stBodyPath;
  L=P;
  m=28;
 }`
})()

function cityPerformers(kit){
 const lit=0xf4e7cf,ink=0x1e2129,midnight=0x222c35,silver=0xb5b8aa,gold=0xe4ac50,
  brass=0xb2813b,mahogany=0x743421,tobacco=0xa2502a,sole=0x201c1b
 const skinPalette=[0xe3ac86,0xc98b68,0x9e6246,0x694032]
 const hairPalette=[0x362420,0x1e1a1b,0x593129,0x382525,0x664331]
 // 主体在局部标准身高下造型，顶点保存站位。只有骨骼编号交给着色器解释。
 function frame(i,part){
  const [cx,cz,h,angle,role]=cityCast[i]
  const m=part<0?0:40+i*32+part
  const y=role<6?1.7:1.265
  const c=part<0?cos(angle):1,s=part<0?sin(angle):0
  const point=([x,v,z])=>[cx+h*(x*c-z*s),y+v*h,cz+h*(x*s+z*c)]
  const tri=(a,b,d,col,mat=m)=>kit.tri(point(a),point(b),point(d),col,mat)
  const q=(a,b,d,e,col,mat=m)=>kit.q(point(a),point(b),point(d),point(e),col,mat)
  function tube(a,b,r,col,R=r,n=6,mat=m){kit.rod(point(a),point(b),r*h,col,mat,R*h,n)}
  function slab(x,y,z,w,H,d,col,mat=m){
   const p=i=>[x+w*(i&1?.5:-.5),y+H*(i&2?.5:-.5),z+d*(i&4?.5:-.5)]
   for(let [a,b,c,e] of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[2,3,7,6],[0,4,5,1]])q(p(a),p(b),p(c),p(e),col,mat)
  }
  // 各层为 [高，半宽，半深，前移，侧移]。相邻层共享边界，保留收腰及面部轮廓。
  function rings(rows,col,n=9,shape=null){
   let last
   for(let j=0;j<rows.length;j++){
    const [Y,X,Z,z=0,x=0]=rows[j],now=[]
    for(let k=0;k<n;k++){
     const a=TAU*k/n
     const p=[x+sin(a)*X,Y,z+cos(a)*Z]
     now.push(shape?shape(p,j,k,a):p)
    }
    if(last)for(let k=0;k<n;k++){
     const l=(k+1)%n
     q(last[k],last[l],now[l],now[k],typeof col==='function'?col(j,k):col)
    }
    last=now
   }
  }
  function oval(x,y,z,w,H,d,col,n=7){
   rings([[-1,0],[-.514,.83],[.336,.919],[1,0]].map(([v,r])=>[y+v*H,w*r,d*r,z,x]),col,n)
  }
  return {q,tri,tube,slab,rings,oval,point}
 }
 function actor(i,cast){
  const [, , , ,role,,,color,skinIndex,hair]=cast
  const woman=hair>=2,skin=skinPalette[skinIndex],tresses=hairPalette[hair],dance=role===6||role===7
  const hat=[1,4,9,15,16].includes(i),vest=[1,5,9,15,16].includes(i)
  const lightShirt=vest||[4,6,8,10,12].includes(i)
  const shirt=woman?color:lightShirt?0xe7dcc6:color,pants=woman?skin:role===2||vest?midnight:tone(color,.703)
  const body=frame(i,0),head=frame(i,1)
  const {rings,q,tri}=body
  const w=woman?.087:.099
  rings([[.46,w,.052,-.014],[.528,w,.062,-.011],[.595,woman?.063:.082,.051,-.004],[.66,w*.848,.062],
   [.738,w*1.034,.08,.008],[.793,w*1.094,.061,.005],[.823,w*.83,.049],[.842,.027,.029]],
   j=>j===1&&!woman?pants:color,12)
  rings([[.815,.032,.03],[.858,.025,.027],[.889,.027,.026]],skin,8)
  if(woman){
   const sash=i===6||i===0?0xe4bd72:tone(color,.546)
   // 扇形摆片在裙腰下逐渐放量；里层深色缝边和外层滚条随转身翻动。
   const skirt=frame(i,2),hem=role===0?.076:role===9?.284:.198+.026*sin(i*5)
   const flared=dance?.239:role===0?.191:.161
   skirt.rings([[hem+.027,flared*.79],[hem,flared],[hem+.012,flared*.982],[hem+.031,flared*.93],
    [.393,lerp(.114,flared,.448)],[.497,.112],[.566,.087],[.599,.073]].map(([Y,r])=>[Y,r,r*.913,-.005]),
    (j,k)=>j===1?tone(color,.45):j===2?sash:tone(color,.93+.072*cos(k*3)),24,
    ([x,y,z],j,k,a)=>{
     const f=(7-j)/7,e=1+.083*f*cos(a*12)
     return [x*e,y+.014*f*(sin(3*a+i)+.26*cos(a*12)),z*e]
    })
   rings([[.579,.085,.079,-.003],[.602,.078,.071,-.003]],sash,16)
   rings([[.824,.065,.049,.003],[.843,.031,.033,.002]],skin,10)
   for(let s of [-1,1]){
    tri([s*.055,.818,.036],[0,.802,.064],[0,.821,.051],skin)
    tri([s*.055,.818,.039],[0,.801,.066],[s*.051,.806,.044],sash)
   }
   body.oval(0,.804,.062,.01,.013,.008,gold,5)
   if(role===0||i===10){
    for(let s of [-1,1])body.tri([s*.017,.58,-.058],[s*.053,.584,-.061],[s*.11,.349,-.143],sash)
   }
  }else{
   if(vest){
    rings([[.518,.104,.069,-.011],[.539,.102,.069,-.011]],0x3f3027,10)
    body.slab(0,.53,.057,.034,.017,.005,brass)
   }
   const suit=tone(color,.769)
   // 领片、翻领和窄领带。
   for(let s of [-1,1]){
    tri([s*.051,.832,.043],[0,.828,.058],[0,.674,.09],lit)
    q([s*.034,.835,.041],[s*.07,.801,.057],[s*.046,.763,.083],[0,.674,.092],suit)
    tri([s*.046,.798,.064],[s*.078,.769,.07],[0,.666,.092],tone(suit,1.147))
    tri([s*.036,.84,.044],[s*.025,.796,.078],[0,.823,.065],lit)
    if(!vest)q([s*.093,.585,.035],[s*.099,.481,.042],[s*.016,.473,.063],[0,.594,.061],color)
   }
   if(role===2||role===3||i===7){
    for(let s of [-1,1])tri([0,.816,.079],[s*.034,.831,.066],[s*.032,.806,.081],0x692f31)
   }else q([0,.819,.068],[.011,.795,.082],[0,.704,.094],[-.011,.795,.082],0x623634)
   for(let j=0;j<3;j++)body.slab(.009,.575+j*.039,.064+.006*j,.008,.008,.007,brass)
   tri([.047,.741,.084],[.075,.738,.069],[.064,.752,.078],lit)
  }
  // 眉弓、颧骨、下颌和发际线各成一圈。
  head.rings([[.86,.008,.017,.016],[.872,.028,.034,.013],[.896,.04,.044,.006],[.918,.046,.05,.003],
   [.947,.046,.049],[.971,.042,.042,-.004],[.991,.021,.023,-.006],[.997,0,0]],skin,12)
  for(let s of [-1,1]){
   const X=s*.019
   head.tri([X-s*.011,.923,.052],[X+s*.011,.923,.044],[X,.918,.05],tone(tresses,.721))
   if(i%4!==0){
    head.tri([X-s*.009,.922,.052],[X+s*.009,.923,.045],[X,.918,.051],0x917760)
    head.tri([X-.003,.923,.051],[X+.003,.923,.051],[X,.917,.051],0x2e2321)
   }
   head.tri([X-s*.012,.932,.052],[X+s*.013,.932,.042],[X,.936,.05],tresses)
   head.oval(s*.044,.909,.001,.007,.012,.008,skin,5)
   if(woman)head.oval(s*.046,.897,.007,.0043,.008,.005,gold,5)
   head.tri([s*.008,.902,.049],[0,.927,.053],[0,.903,.061],tone(skin,s<0?.849:1.046))
   head.tri([0,.884,.053],[s*.012,.888,.046],[0,.89,.053],woman?0x9d4342:tone(skin,.641),role===0?43:40+i*32+1)
  }
  head.rings([[.922,.046,.054,-.004],[.961,.052,.057,-.004],[.988,.041,.046,-.006],[1.004,.018,.026,-.012],[1.01,0,0,-.011]],
    tresses,12,([x,y,z],j,k,a)=>[x,y+(j===0?.031*cos(a)-.011*sin(2*a):0),z+(j===0&&cos(a)<0?.014:0)])
  if(hair===2||hair===3){
   head.oval(.012,.947,-.052,.045,.044,.046,tresses,9)
   head.oval(.006,.904,-.057,.043,.04,.047,tresses,8)
   if(hair===3)head.rings([[.911,.033,.03,-.057],[.85,.037,.04,-.065],[.79,.03,.029,-.088],[.751,.01,.012,-.095]],tresses,8)
   else head.oval(-.038,.927,-.036,.01,.013,.015,gold,6)
  }else if(hair===4){
   head.rings([[.957,.052,.053,-.007],[.893,.061,.056,-.016],[.851,.058,.048,-.024],[.842,.036,.028,-.021]],tresses,12,
    (p,j,k,a)=>[p[0],p[1]+.12*max(0,cos(a))*(j/3),p[2]])
  }
  if(hat){
   const felt=i%3?0xbdac86:0x383a3b
   head.rings([[.956,0,0],[.96,.083,.087],[.965,.082,.088],[.968,.05,.059],[.984,.05,.058],
     [1.016,.045,.052],[1.019,.028,.037],[1.014,0,0]],j=>j===4?ink:felt,12)
  }
  for(let s of [-1,1]){
   const leg=s<0?4:7,arm=s<0?10:13
   const shoe=woman?tone(color,.517):sole
   frame(i,leg).rings([[.019,.024,.031],[.004,.047,.056],[-.091,.045,.051],[-.195,.034,.042],[-.249,.032,.035],[-.266,.018,.019]],pants,8)
   frame(i,leg+1).rings([[.008,.033,.036],[-.052,.035,.037],[-.122,.031,.034],
    [-.228,woman?.017:.026,woman?.02:.029],[-.251,.017,.018]],pants,8)
   const foot=frame(i,leg+2)
   foot.rings([[-.043,.026,.074,.038],[-.037,.029,.078,.038],[-.02,.029,.076,.034],[-.004,.024,.047,.007],[.012,.017,.026],[.012,0,0]],
      j=>j===1?sole:i===7&&j===3?lit:shoe,8)
   const sleeve=woman&&i!==17?skin:shirt
   frame(i,arm).rings([[.034,0,0],[.025,.023,.024],[.001,.035,.036],[-.061,.031,.033],[-.139,.024,.027],[-.189,.023,.024],[-.204,.009,.01]],sleeve,8)
   const fore=frame(i,arm+1)
   fore.rings([[.009,.023,.024],[-.046,.024,.025],[-.128,.016,.018],[-.148,.018,.02],[-.168,.014,.014]],
      j=>j===4?skin:woman||vest?skin:j===3?lit:shirt,7)
   fore.rings([[-.15,.013,.013],[-.176,.018,.011],[-.197,.016,.011,.003],[-.202,.012,.008,.003]],skin,6)
   for(let k=0;k<4;k++){
    let x=(k-1.5)*.007
    fore.tube([x,-.194,.004],[x,-.226+.004*abs(k-1),.01],.0042,skin,.0035,4)
   }
   fore.tube([-.01*s,-.17,0],[-.022*s,-.201,.013],.006,skin,.004,5)
   if(i===0||woman&&s===1)fore.rings([[-.145,.018,.018],[-.151,.018,.018]],gold,8)
  }
 }
 for(let i=0;i<cityCast.length;i++)actor(i,cityCast[i])
 // 乐器也按身高归一化。指板、琴键与鼓面的位置同时是手部动画的参照。
 function microphone(i,x,z,h){
  const {tube,rings}=frame(i,-1)
  tube([x,.015,z],[x,h,z],.006,silver,.005,7,14)
  tube([x,.027,z],[x,.415,z],.009,ink,.009,7,14)
  tube([x,.4,z],[x,.437,z],.013,ink,.013,7)
  for(let k=0;k<3;k++){
   const a=k*TAU/3
   tube([x,.048,z],[x+.112*cos(a),.005,z+.112*sin(a)],.006,ink,.004,6)
  }
  tube([x,h-.012,z],[x,h+.021,z-.048],.013,ironTone,.017,8,14)
  rings([[h-.008,.013,.015,z-.046,x],[h+.008,.028,.022,z-.046,x],[h+.067,.029,.023,z-.046,x],
   [h+.081,.018,.017,z-.046,x],[h+.083,0,0,z-.046,x]],silver,10)
  for(let j=0;j<5;j++)tube([x-.022,h+.012+j*.011,z-.026],[x+.022,h+.012+j*.011,z-.026],.0019,ink,.0019,4)
 }
 const ironTone=0x4c5556
 microphone(0,.059,.168,.815)
 microphone(2,-.186,.476,.51)
 microphone(4,-.312,.351,.674)
 // 原木低音提琴。琴颈略向后倾，指板、弦枕和四根弦随颈向上延伸。
 {
  const {tube,rings,oval}=frame(1,-1)
  const X=t=>.148+.291*(t-.42),Z=t=>.196-.145*(t-.42)
  const rows=[[.052,.006],[.068,.078],[.091,.129],[.131,.163],[.206,.168],
   [.249,.154],[.269,.126],[.286,.104],[.328,.102],[.356,.111],[.372,.143],[.421,.147],
   [.469,.131],[.505,.098],[.53,.053],[.544,.016]]
  rings(rows.map(([y,r])=>[y,r,.063+r*.071,Z(y),X(y)]),j=>tone(tobacco,.923+.098*sin(j)),20)
  for(let s of [-1,1]){
   let old
   for(let [y,r] of rows){
    let p=[X(y)+s*r*.985,y,Z(y)+.013]
    if(old)tube(old,p,.0037,mahogany,.0037,4,11)
    old=p
   }
   old=null
   for(let [t,l] of [[.216,.063],[.218,.081],[.232,.075],[.25,.06],[.292,.054],[.313,.041],[.327,.035],[.325,.052]]){
    let p=[X(t)+l*s,t,Z(t)+.067]
    if(old)tube(old,p,.005,0x37201b,.006,5)
    old=p
   }
   oval(old[0],old[1],old[2],.008,.008,.008,ink,5)
  }
  tube([X(.511),.5,Z(.511)],[X(.909),.909,Z(.909)],.024,mahogany,.013,9,11)
  tube([X(.321),.321,Z(.321)+.081],[X(.897),.897,Z(.897)+.013],.028,ink,.016,8)
  tube([X(.055),.071,Z(.055)+.038],[X(.18),.18,Z(.18)+.078],.012,ink,.032,8)
  tube([X(.24)-.035,.24,Z(.24)+.086],[X(.24)+.035,.24,Z(.24)+.086],.009,lit,.009,6)
  tube([X(.062),0,Z(.062)],[X(.062),.073,Z(.062)],.005,ironTone,.007,7,14)
  for(let j=0;j<4;j++){
   let k=j-1.5,h=.907+j*.014
   tube([X(.18)+.009*k,.18,Z(.18)+.095],[X(.892)+.006*k,.892,Z(.892)+.039],.00116,silver,.001,4,14)
   tube([X(h),h,Z(h)],[X(h)+.041*(j%2?-1:1),h,Z(h)],.005,gold,.009,6,14)
  }
  tube([X(.894),.894,Z(.894)],[X(.968),.968,Z(.968)],.018,tobacco,.02,8,11)
  oval(X(.968),.968,Z(.968),.023,.025,.031,tobacco)
 }
 // 萨克斯的弯颈、回弯、钟口和两排键帽。
 {
  const {tube,oval}=frame(2,-1)
  const bends=[[0,.89,.064,.006],[.007,.889,.091,.008],[.015,.911,.119,.009],
   [.027,.908,.144,.01],[.031,.884,.159,.011],[.028,.84,.172,.011],
   [.004,.73,.184,.016],[.065,.605,.211,.021],[.115,.473,.224,.026],
   [.129,.439,.241,.027],[.132,.425,.266,.029],[.13,.436,.298,.033],
   [.117,.466,.314,.036],[.094,.516,.329,.044],[.067,.567,.371,.074]]
  for(let j=1;j<bends.length;j++){
   let a=bends[j-1],b=bends[j]
   tube(a,b,a[3],j===1?ink:j%3===1?brass:gold,b[3],12,14)
  }
  tube([.071,.561,.367],[.066,.57,.373],.074,0xf2cf7c,.082,22,14)
  tube([.066,.57,.373],[.065,.571,.375],.073,0x553725,.071,22)
  for(let j=0;j<12;j++){
   const x=.001+j*.009,h=.748-j*.018,v=.196+.004*j
   tube([x,h,v],[x,h,v+.021],.005,brass,.006,5,14)
   oval(x,h,v+.026,.009,.009,.006,j%3?gold:lit,5)
  }
  for(let s of [-1,1])tube([s*.031,.832,.038],[.033,.642,.183],.003,ink,.003,4)
 }
 // 爵士鼓和镲片。
 {
  const {slab,tube}=frame(3,-1)
  tube([0,.211,.417],[0,.211,.668],.204,0x664033,.204,32,11)
  tube([0,.211,.669],[0,.211,.674],.198,ironTone,.201,30,14)
  tube([0,.211,.675],[0,.211,.678],.186,0xddd3be,.186,30)
  tube([.101,.139,.676],[.101,.139,.682],.033,ink,.033,16)
  for(let j=0;j<10;j++){
   let a=j*TAU/10,x=.207*cos(a),y=.211+.207*sin(a)
   tube([x,y,.418],[x,y,.677],.004,silver,.004,4,14)
  }
  for(const [x,y,z,r] of [[-.197,.39,.386,.115],[.233,.377,.329,.142],[.043,.493,.473,.1]]){
   tube([x,0,z],[x,y,z],.008,silver,.007,5,14)
   tube([x,y-.124,z],[x,y,z],r,mahogany,r,16,11)
   for(let h of [y-.127,y-.013])tube([x,h,z],[x,h+.014,z],r+.006,silver,r+.006,16,14)
   tube([x,y,z],[x,y+.002,z],r-.003,lit,r-.004,16)
   for(let i=0;i<6;i++)tube([x+r*cos(i*PI/3),y-.117,z+r*sin(i*PI/3)],[x+r*cos(i*PI/3),y,z+r*sin(i*PI/3)],.004,silver,.004,4,14)
  }
  for(let [x,z,r,y] of [[-.367,.479,.149,.723],[.441,.343,.143,.648],[-.378,.147,.107,.538]]){
   tube([x,.011,z],[x,y+.065,z],.006,silver,.004,6,14)
   tube([x,y,z],[x,y+.017,z],r,brass,.043,24,14)
   tube([x,y+.017,z],[x,y+.035,z],.046,gold,.018,15,14)
   for(let j=0;j<3;j++)tube([x,.1,z],[x+.11*sin(j*TAU/3),.005,z+.11*cos(j*TAU/3)],.006,ironTone,.005,4,14)
  }
  for(let s of [-1,1]){
   const stick=frame(3,s===-1?16:17)
   stick.tube([0,.07,0],[0,-.28,0],.006,0xd6ba88,.004,6)
   stick.oval(0,-.281,0,.005,.008,.005,lit,5)
   slab(.146*s,.011,.263,.056,.019,.153,ironTone,14)
  }
 }
 // 半空心电吉他，铆钉护板与逐级收窄的品丝。
 {
  const {q,tube,oval,tri}=frame(4,-1)
  const p=(x,y,z)=>[-.087+x*.961-y*.276,.588+y*.961+x*.276,z+.111]
  let rim=[]
  for(let j=0;j<40;j++){
   const a=j*TAU/40,shape=.132-.061*exp(-pow((cos(a)-.16)*4,2))-.014*cos(a)
   rim.push([.159*cos(a),shape*sin(a)])
  }
  for(let i=0;i<40;i++){
   let a=rim[i],b=rim[(i+1)%40]
   q(p(...a,0),p(...b,0),p(...b,.037),p(...a,.037),mahogany,11)
   tri(p(0,0,.037),p(...a,.037),p(...b,.037),tobacco,11)
   tri(p(0,0,0),p(...a,0),p(...b,0),mahogany,11)
   tube(p(...a,.038),p(...b,.038),.0025,gold,.002,4,14)
  }
  tube(p(.117,0,.02),p(.591,0,.02),.022,mahogany,.014,7,11)
  q(p(.038,-.026,.039),p(.529,-.018,.039),p(.529,.018,.039),p(.038,.026,.039),ink)
  for(let j=0;j<18;j++){
   let t=.527-.709*(1-pow(.945,j))
   tube(p(t,-.021,.041),p(t,.021,.041),.0013,silver,.0013,4,14)
  }
  for(let j=-2;j<=2;j++)tube(p(-.086,j*.007,.049),p(.527,j*.006,.045),.0009,silver,.0009,4,14)
  for(let i of [-1,1]){
   tube(p(-.049+.064*i,.051,.042),p(-.049+.064*i,-.051,.042),.009,ironTone,.009,6,14)
   for(let j=0;j<3;j++)tube(p(.547+j*.018,0,.021),p(.547+j*.018,.029*i,.021),.004,silver,.006,5,14)
  }
  tube([-.111,.823,.007],p(-.119,.025,-.013),.011,tobacco,.011,5)
  oval(-.167,.562,.162,.013,.013,.009,gold,6)
 }
 // 电钢琴、琴架和两把琴凳。
 {
  const {slab,tube}=frame(5,-1)
  slab(0,.431,.389,.708,.061,.196,ink)
  slab(0,.482,.432,.712,.064,.092,0x79362d)
  for(let i=-17;i<=17;i++){
   slab(i*.0187,.472,.331,.0177,.023,.105,lit)
   if(![2,6].includes((i+21)%7))slab(i*.0187+.009,.489,.348,.011,.016,.067,ink)
  }
  for(let s of [-1,1]){
   slab(.346*s,.465,.388,.028,.125,.194,mahogany,11)
   tube([s*.265,.014,.359],[-s*.266,.406,.372],.013,ironTone,.013,6,14)
   slab(s*.265,.014,.355,.026,.025,.249,ink)
  }
  slab(-.082,.521,.479,.382,.017,.058,ironTone)
  slab(-.082,.572,.471,.334,.097,.008,lit)
  for(let s of [-1,1])for(let i=0;i<10;i++)slab(-.082+s*.083,.537+i*.008,.466,.129,.0019,.002,ink)
 }
 for(let id of [3,5]){
  const {tube}=frame(id,-1)
  tube([0,0,-.039],[0,.243,-.039],.016,silver,.014,8,14)
  tube([0,.225,-.039],[0,.261,-.039],.126,ink,.126,12)
  for(let j=0;j<3;j++)tube([0,.113,-.039],[.145*sin(j*TAU/3),.006,-.039+.145*cos(j*TAU/3)],.008,ironTone,.008,5,14)
 }
 // 台口返送音箱、后场功放与压在台面上的音频线。
 for(let s of [-1,1]){
  const x=s*2.896
  kit.box(x,1.939,-4.259,.486,.472,.317,ink)
  kit.box(x,1.939,-4.091,.432,.408,.031,ironTone,14)
  for(let k=-8;k<=8;k++)kit.box(x+k*.023,1.939,-4.071,.004,.381,.012,midnight)
  for(let j=0;j<5;j++)kit.box(x-.119+j*.052,2.121,-4.054,.02,.016,.024,silver,14)
  const g=(a,b,c)=>[s*(1.801+a),1.703+b,-2.647+c]
  const left=-.248,right=.248
  kit.q(g(left,.178,.129),g(right,.178,.129),g(right,.057,-.139),g(left,.057,-.139),ironTone,14)
  kit.box(s*1.801,1.722,-2.647,.496,.044,.266,ink)
  kit.box(s*1.801,1.796,-2.515,.497,.177,.019,ink)
  for(let k of [left,right]){
   kit.q(g(k,0,-.139),g(k,.057,-.139),g(k,.178,.129),g(k,0,.129),ink)
  }
  const cable=t=>[s*(.006+t*2.907),1.707,-2.798-1.355*t-.199*sin(t*TAU*2)]
  for(let k=0;k<27;k++)kit.rod(cable(k/27),cable((k+1)/27),.0045,ink,0,.0045,4)
 }
}

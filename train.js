'use strict'
// 海岸线电车。X 轴沿钢轨，Y=0 为踏面，end 为司机室所在端。
function expressCar(end){
 return geometry(({tri,q,rod,box})=>{
  const sides=[-1,1]
  const paint=0xf3ead3,teal=0x176573,belly=0x174b55,foil=0xc59b5d,
        white=0xe4dfcf,rubber=0x182329,shadow=0x121b21,metal=0x48545a,
        zinc=0x748188,alum=0xabb6b5,silver=0xd0d2ca,roof=0x798586,
        pane=0x173c54,warm=0xffe7b4
  const serial=end<0?'2601':end>0?'2602':'2650'
  const tube=(a,b,r,c=metal,n=5,m=14)=>rod(a,b,r,c,m,r,n)
  // 每段环带共用一组角度。圆角由低位裙边延续到弧面车顶。
  function outline(hx,hz,r,n=5){
   const a=[]
   for(let i=0;i<4;i++){
    const x=(i===0||i===3?1:-1)*(hx-r),z=(i<2?1:-1)*(hz-r)
    for(let k=0;k<=n;k++){
     const t=PI*.5*(i+k/n)
     a.push([x+cos(t)*r,z+sin(t)*r])
    }
   }
   return a
  }
  let prev
  function band(y,x,z,r,c,m=0){
   const ring=outline(x,z,r).map(([X,Z])=>[X,y,Z])
   for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length
    if(prev)q(prev[i],prev[j],ring[j],ring[i],c,m)
    else tri([0,y,0],ring[i],ring[j],shadow)
   }
   prev=ring
  }
  band(.413,4.216,.654,.112,shadow)
  band(.447,4.258,.685,.14,metal,14)
  band(.486,4.278,.698,.15,belly)
  band(.519,4.283,.706,.159,teal)
  band(.535,4.292,.709,.164,belly)
  band(.553,4.293,.708,.164,zinc,14)
  band(.572,4.305,.705,.17,teal)
  band(.896,4.305,.705,.17,teal)
  band(.909,4.305,.705,.17,foil,14)
  band(.948,4.305,.705,.17,teal)
  band(1.657,4.305,.705,.17,paint)
  band(1.681,4.313,.713,.174,rubber)
  band(1.701,4.315,.714,.176,zinc,14)
  band(1.714,4.309,.701,.165,metal,14)
  band(1.761,4.302,.686,.158,roof,14)
  band(1.808,4.298,.647,.146,roof,14)
  band(1.851,4.29,.577,.124,roof,14)
  band(1.886,4.28,.477,.104,roof,14)
  band(1.915,4.269,.326,.083,roof,14)
  band(1.933,4.255,.132,.047,roof,14)
  for(let i=0;i<prev.length;i++)tri(prev[i],prev[(i+1)%prev.length],[0,1.933,0],roof,14)

  // 局部立面。圆角胶条、铝压条与玻璃共享同一剖面，避免重叠贴面。
  function elevation(point){
   function rect(x,y,z,w,h,c,m=0){
    q(point(x-w/2,y-h/2,z),point(x+w/2,y-h/2,z),point(x+w/2,y+h/2,z),point(x-w/2,y+h/2,z),c,m)
   }
   function rounded(x,y,z,w,h,r,c,m=0){
    const p=outline(w*.5,h*.5,r,3).map(([a,b])=>point(x+a,y+b,z))
    for(let i=1;i<p.length-1;i++)tri(p[0],p[i],p[i+1],c,m)
   }
   function windowPane(x,y,w,h,z,front=false){
    const r=Math.min(.041,w*.12)
    let last
    function lip(offset,depth,c,m=14){
     const p=outline(w*.5-offset,h*.5-offset,r-offset*.68,2).map(([a,b])=>point(x+a,y+b,z+depth))
     if(last)for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length
      q(last[i],last[j],p[j],p[i],c,m)
     }
     last=p
    }
    lip(0,0,rubber)
    lip(.009,.008,front?zinc:metal)
    lip(.019,.01,front?rubber:silver)
    lip(.032,.005,rubber,0)
    for(let i=1;i<last.length-1;i++)tri(last[0],last[i],last[i+1],pane,8)
   }
   // 车号和终点牌使用真正的单线刻字，观看方向以立面法线为准。
   function stroke(x0,y0,x1,y1,z,t,c,m=14){
    const d=hypot(x1-x0,y1-y0)||1,u=(y1-y0)*t*.5/d,v=(x0-x1)*t*.5/d
    q(point(x0+u,y0+v,z),point(x1+u,y1+v,z),point(x1-u,y1-v,z),point(x0-u,y0-v,z),c,m)
   }
   function letters(text,x,y,z,h,c,m=14){
    const glyph={
     '0':['106071776818070110'],
     '1':['123038','1868'],
     '2':['0210607173640878'],
     '5':['70000414647577681807'],
     '6':['7010010718687775641405'],
     '海':['0011','0314','0816','4023','3171','33636758','332777','2575','4354','4657'],
     '岸':['01027271','4042','73131508','3474','2676','5458']
    }
    // 数字坐标是从左上角开始的 7 × 8 方格。
    const width=h*.738,advance=h*1.055
    for(let j=0;j<text.length;j++){
     const left=x+(j-(text.length-1)/2)*advance-width*.5
     for(const part of glyph[text[j]]||[]){
      for(let k=2;k<part.length;k+=2){
       const p=i=>[left+Number(part[i])*width/7,y+h*(.5-Number(part[i+1])/8)]
       stroke(...p(k-2),...p(k),z,h*.088,c,m)
      }
     }
    }
   }
   return {rect,rounded,windowPane,letters}
  }
  for(const s of sides){
   const point=(x,y,z)=>[s*x,y,s*(.705+z)]
   const {rect,rounded,windowPane,letters}=elevation(point)
   // 客室双层推窗、不锈钢窗台和雨槽。
   for(let j=0;j<8;j++){
    const x=(j-3.5)*.685
    windowPane(x,1.286,.633,.581,.002)
    rect(x,1.452,.014,.583,.014,zinc,14)
    rect(x,1.447,.016,.579,.006,silver,14)
    rect(x,1.006,.014,.602,.012,alum,14)
    rect(x+.221,1.449,.017,.054,.024,metal,14)
    rect(x+.221,1.45,.021,.028,.012,alum,14)
   }
   tube(point(-4.087,1.626,.009),point(4.087,1.626,.009),.008,alum,5)
   for(const t of sides){
    const x=t*3.154
    // 一对塞拉门，门板的腰线与车身连续。
    rounded(x,1.073,.004,.704,1.096,.024,rubber)
    for(const u of sides){
     const X=x+u*.169
     rect(X,.7475,.007,.329,.401,teal)
     rect(X,1.278,.007,.329,.661,white)
     rect(X,.902,.011,.327,.013,foil,14)
     windowPane(X,1.291,.254,.478,.012)
     rect(X,.598,.011,.288,.016,belly)
     rect(X+u*.129,.757,.013,.01,.237,belly)
     rect(X-u*.131,.986,.013,.029,.018,zinc,14)
    }
    rect(x,.547,.015,.681,.024,alum,14)
    rect(x,1.623,.012,.742,.016,metal,14)
    rect(x,1.644,.017,.143,.028,metal,14)
    rect(x,1.644,.021,.094,.017,0xa5542a)
    box(x*s,.502,s*.705,.722,.047,.068,metal,14)
    rect(x,.513,.038,.664,.012,silver,14)
    if(t*s===end){
     // 独立的乘务门及双扶手。
     const a=t*3.833
     rounded(a,1.078,.004,.472,1.071,.022,metal,14)
     rect(a,.754,.008,.449,.39,teal)
     rect(a,1.275,.008,.449,.652,paint)
     rect(a,.902,.011,.448,.014,foil,14)
     windowPane(a,1.303,.36,.506,.012,true)
     rect(a-t*.173,.996,.019,.057,.025,zinc,14)
     for(const k of sides){
      const b=a+k*.251
      tube(point(b,.671,.016),point(b,.961,.016),.009,silver)
      for(const y of [.671,.961])tube(point(b,y,.002),point(b,y,.023),.01,zinc)
     }
     box(s*a,.484,s*.691,.393,.032,.105,zinc,14)
    }else{
     windowPane(t*3.824,1.287,.511,.576,.002)
     rect(t*3.824,1.451,.014,.457,.016,zinc,14)
    }
    rect(x-t*.414,1.211,.007,.059,.114,metal,14)
    rect(x-t*.414,1.23,.012,.038,.038,foil,14)
   }
   rounded(0,.702,.004,.391,.113,.014,belly)
   letters(serial,0,.704,.011,.069,0xe3cc98)
   for(const t of sides)rect(t*.177,.701,.009,.009,.009,foil,14)
   for(const u of sides)rect(u*.406,.707,.008,.346,.006,foil,14)
   for(const j of [-1.733,1.733]){
    rect(j,.712,.004,.236,.094,belly)
    for(let k=0;k<4;k++)rect(j,.677+.022*k,.008,.204,.009,metal,14)
   }
  }

  // 司机室正面收窄，中间是贯通门。前灯、刮水器和挂钩分层安装。
  for(const s of sides){
   const p=(x,y,z)=>[s*(4.305+z),y,-s*x]
   const {rect,rounded,windowPane,letters}=elevation(p)
   if(s===end){
    rounded(0,1.093,.004,.387,1.115,.017,metal,14)
    rect(0,.749,.008,.359,.398,teal)
    rect(0,1.293,.008,.359,.688,paint)
    rect(0,.902,.012,.36,.013,foil,14)
    windowPane(0,1.274,.31,.567,.013,true)
    rounded(0,1.631,.018,.479,.146,.016,metal,14)
    rect(0,1.631,.025,.455,.129,shadow)
    letters('海岸',.054,1.631,.03,.092,warm,4)
    letters('01',-.149,1.63,.03,.059,silver)
    rect(-.069,1.631,.03,.005,.097,zinc)
    rect(.137,.883,.015,.042,.028,metal,14)
    tube(p(.112,.782,.026),p(.112,.961,.026),.008,silver,6)
    for(const k of sides){
     windowPane(.386*k,1.28,.345,.589,.004,true)
     const x=k*.412
     tube(p(x-.078,.986,.016),p(x+.003,1.242,.026),.007,rubber,4)
     tube(p(x-.031,1.141,.024),p(x+.043,1.461,.026),.01,rubber,4)
     tube(p(x-.078,.98,.012),p(x-.078,.98,.032),.017,metal,7)
     // 嵌入式双圆灯。车灯最前端与车钩均不超过 4.35。
     tube(p(x,.758,0),p(x,.758,.021),.088,rubber,16)
     tube(p(x,.758,.021),p(x,.758,.036),.074,silver,16)
     tube(p(x,.758,.036),p(x,.758,.043),.058,warm,16,4)
     tube(p(x,.616,.005),p(x,.616,.017),.037,metal,10)
     tube(p(x,.616,.017),p(x,.616,.026),.027,0x902f21,10,0)
     const a=.27*k
     tube(p(a,.58,.019),p(a,.873,.019),.008,alum)
     for(const v of [.58,.873])tube(p(a,v,.003),p(a,v,.026),.011,zinc)
     for(let i=0;i<3;i++)rect(k*.346,.487+i*.019,.028,.232,.01,metal,14)
    }
    box(s*4.244,.417,0,.177,.127,1.257,metal,14)
    rect(0,.437,.032,1.25,.044,rubber)
    for(const k of sides){
     const r=k*.397
     const shield=offset=>[p(.194*k,.372,-.056-offset),p(.628*k,.374,-.056-offset),
         p(.581*k,.163,-.107-offset),p(.217*k,.147,-.107-offset)]
     const front=shield(0),back=shield(.127)
     q(...front,metal,14)
     q(...back,rubber)
     for(let i=0;i<4;i++)q(front[i],back[i],back[(i+1)%4],front[(i+1)%4],rubber,14)
     q(front[3],front[2],p(.566*k,.129,-.119),p(.221*k,.118,-.119),rubber,14)
     for(const a of [.247,.554])tube(p(k*a,.317,-.052),p(k*a,.317,-.033),.011,zinc,6)
     tube(p(r,.237,-.086),p(r,.312,-.044),.019,zinc)
     tube(p(k*.168,.34,-.069),p(k*.157,.173,.001),.019,rubber)
     tube(p(k*.157,.173,.001),p(k*.119,.138,.012),.019,metal)
    }
    box(s*4.224,.287,0,.25,.115,.15,shadow)
    box(s*4.292,.3,0,.112,.104,.187,metal,14)
    rect(0,.297,.045,.082,.049,shadow)
    // 前窗顶的通风器。
    for(const t of sides){
     rect(.372*t,1.618,.006,.189,.052,metal,14)
     for(let i=0;i<3;i++)rect(.372*t,1.602+.016*i,.009,.17,.007,alum,14)
    }
   }else{
    // 两节之间的橡胶风挡与过渡踏板。
    box(s*4.352,1.054,0,.17,1.085,.621,rubber)
    box(s*4.35,.363,0,.178,.084,.201,metal,14)
    box(s*4.35,.493,0,.179,.045,.906,metal,14)
    for(let k=0;k<4;k++){
     const x=4.322+.031*k
     for(const t of sides)box(s*x,1.064,t*.33,.015,1.133,.057,metal,14)
     box(s*x,1.616,0,.015,.044,.695,metal,14)
    }
    for(const k of sides){
     for(let i=0;i<6;i++){
      const y=.727+i*.152
      tube(p(.429*k,y,0),p(.529*k,y,0),.009,zinc,4)
     }
    }
   }
  }
  // 两台双轴转向架。钢轮踏面中心与轨距相同，制动缸、轴箱和支承簧沿侧面可见。
  box(0,.406,0,8.383,.082,1.19,rubber)
  for(const s of sides){
   const x=2.924*s
   box(x,.333,0,1.495,.116,.912,shadow)
   for(const j of sides){
    const u=x+j*.504
    tube([u,.206,-.461],[u,.206,.461],.059,metal,7)
    for(const k of sides){
     const w=(z,r,d,c,n=12)=>tube([u,.206,z*k],[u,.206,(z+d)*k],r,c,n)
     w(.307,.206,.084,metal,16)
     w(.298,.206,.013,shadow,16)
     w(.388,.169,.019,rubber)
     w(.405,.112,.027,metal,10)
     w(.428,.067,.071,shadow,8)
     box(u,.205,.516*k,.193,.141,.103,metal,14)
     w(.566,.057,.019,zinc,8)
     w(.585,.03,.007,rubber,7)
    }
   }
   for(const k of sides){
    const z=.512*k
    box(x,.311,z,1.39,.104,.117,metal,14)
    box(x,.307,z+.065*k,1.296,.041,.019,rubber)
    box(x,.198,z,.593,.126,.109,rubber)
    for(let j of sides){
     const u=x+j*.26
     box(u,.221,z,.128,.203,.154,metal)
     for(let i=0;i<4;i++)box(u,.142+i*.041,z,.16,.019,.184,zinc,14)
     tube([x+j*.113,.182,z+.076*k],[x+j*.438,.295,z+.076*k],.023,metal,5)
    }
    tube([x,.257,k*.551],[x,.257,k*.608],.094,metal,9)
    tube([x,.257,k*.609],[x,.257,k*.616],.058,zinc,9)
   }
  }
  for(const s of sides){
   for(let j=0;j<4;j++){
    const x=(j-1.5)*.973
    box(x,.281,s*.341,.869,.246,.421,j%2?metal:rubber,14)
    box(x,.289,s*.558,.78,.188,.029,metal,14)
    if(j%2===0)for(let k=0;k<5;k++)box(x,.206+k*.039,s*.579,.68,.017,.019,rubber)
    else for(const k of sides)box(x+k*.29,.293,s*.58,.029,.072,.022,zinc,14)
   }
   tube([-1.997,.156,s*.43],[1.997,.156,s*.43],.017,rubber,5)
   tube([-1.555,.194,s*.1],[1.555,.194,s*.1],.091,metal,8)
  }
  // 顺着弧面安排检修盖、格栅和冷凝风机。
  for(const s of sides){
   const x=s*1.781
   box(x,1.938,0,1.87,.072,.824,metal,14)
   box(x,1.998,0,1.796,.089,.748,alum,14)
   for(let k of sides){
    box(x,1.995,.376*k,1.661,.06,.014,zinc,14)
    for(let j=0;j<16;j++)box(x+(j-7.5)*.102,1.996,.385*k,.066,.038,.009,metal,14)
    const u=x+k*.489
    tube([u,2.039,0],[u,2.051,0],.274,zinc,16)
    tube([u,2.048,0],[u,2.056,0],.242,rubber,16)
    for(let i=-4;i<=4;i++){
     const a=i*.051,b=sqrt(.24*.24-a*a)
     tube([u+a,2.06,-b],[u+a,2.06,b],.007,zinc,3)
    }
    tube([u,2.059,-.245],[u,2.059,.245],.012,metal,4)
    tube([u-.246,2.059,0],[u+.246,2.059,0],.012,metal,4)
   }
   box(x,2.051,0,.324,.022,.667,roof,14)
   if(s===1)for(const k of sides){
    const z=.533*k
    tube([-3.724,1.877,z],[3.724,1.877,z],.012,metal,5)
    for(let j=0;j<9;j++){
     const t=(j-4)*.903
     box(t,1.881,z,.04,.034,.071,zinc,14)
    }
   }
  }
  for(const x of [-3.417,0,3.417]){
   box(x,1.963,0,.524,.065,.472,zinc,14)
   for(let i=-3;i<=3;i++)box(x+i*.067,2.004,0,.039,.028,.434,alum,14)
  }
  if(end){
   // 乘务无线电天线和瓷绝缘座。
   const x=end*3.945
   tube([x,1.928,0],[x,1.974,0],.061,metal,9)
   tube([x,1.973,0],[x,2.016,0],.034,silver,9)
   tube([x,2.015,0],[x,2.102,0],.009,metal,5)
  }
 })
}


'use strict'
// 三首海岸小品。所有音符、和声和鼓谱在本地生成，时长包含自然收尾。
const cityTracks=[
 {title:'落日抵达以前',artist:'归墟三重奏',style:'暮色爵士',duration:148,bpm:76,meter:4},
 {title:'窗沿留着雨声',artist:'归墟三重奏',style:'雨夜钢琴',duration:150,bpm:64,meter:3},
 {title:'转角小酒馆',artist:'归墟三重奏',style:'轻摇摆',duration:146,bpm:114,meter:4}
]
function playCityTrack(context,output,index,offsetSeconds=0){
 return cityPerformance(context,output,index,offsetSeconds)
}
const cityPerformance=(()=>{
 const {min,max,floor,round,sin,cos,PI,exp,sqrt}=Math
 const Tau=PI*2
 function random(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 }
 function midi(name){
  return 12*(1+Number(name.at(-1)))+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[name[0]]+(name[1]==='#'?1:name[1]==='b'?-1:0)
 }
 // 低音根音与右手开放排列。每次调性转换同时移调所有声部。
 const shapes={
  D9:'D2 F#3 A3 C#4 E4',Bm:'B1 F#3 A3 C#4 D4',Em:'E2 G3 B3 D4 F#4',
  A13:'A1 G3 B3 C#4 F#4',G9:'G1 F#3 A3 B3 D4',Fsm:'F#1 E3 A3 C#4 E4',
  Gm:'G1 F3 A3 Bb3 D4',B7:'B1 F#3 A3 C4 D#4',E9:'E2 G#3 B3 D4 F#4',
  A7:'A1 G3 Bb3 C#4 E4',Asus:'A1 G3 B3 D4 E4',D6:'D2 F#3 A3 B3 E4',
  F9:'F2 E3 G3 A3 C4',C13:'C2 E3 A3 Bb3 D4',Bb9:'Bb1 F3 A3 C4 D4',
  Eb9:'Eb2 G3 Bb3 D4 F4',Am:'A1 G3 B3 C4 E4',Dm:'D2 F3 A3 C4 E4',
  D7:'D2 F#3 A3 C4 Eb4',Cm:'C2 G3 Bb3 D4 Eb4',F13:'F2 G3 A3 D4 Eb4',
  Adim:'A1 G3 C4 Eb4 G4',G13:'G1 F3 A3 B3 E4',Bbm:'Bb1 F3 Ab3 C4 Db4',
  C9:'C2 E3 G3 B3 D4',Ab9:'Ab1 G3 Bb3 C4 Eb4',Db9:'Db2 F3 Ab3 C4 Eb4',
  Eb13:'Eb2 G3 Bb3 C4 Db4',Fm:'F2 Eb3 Ab3 C4 G4',Ddim:'D2 F3 Ab3 B3 D4',
  G7:'G1 F3 Ab3 B3 D4',F6:'F2 F3 A3 C4 D4',E7:'E2 G#3 B3 D4 F4',
  C7:'C2 E3 G3 Bb3 Db4',Am7:'A1 G3 A3 C4 E4',Dsus:'D2 G3 A3 C4 E4'
 }
 for(const key in shapes)shapes[key]=shapes[key].split(' ').map(midi)
 // 冒号后是八分音符数。短句留下的空白是呼吸和伴奏的空间。
 function score(index){
  const track=cityTracks[index],rand=random(3917+index*161),events=[]
  const beat=60/track.bpm,L=track.meter,isRain=index===1,isSwing=index===2
  const swing=isSwing ? .61 : isRain ? .5 : .546
  function seconds(b){
   const n=floor(b),v=b-n
   return (n+(v<.5?v*2*swing:swing+(v-.5)*2*(1-swing)))*beat
  }
  function play(kind,pitch,at,length,level,pan=0){
   const t=max(0,seconds(at)+(rand()-.5)*.017)
   const hold=max(.05,seconds(at+length)-seconds(at))
   events.push({kind,pitch,t,hold,level:level*(.934+.124*rand()),pan:pan+.034*(rand()-.5)})
  }
  const bars=[]
  function phrase(harmony,lines,dynamic=1,shift=0,voice='piano',feel='full'){
   const changes=harmony.split(' '),melody=lines.split('|')
   if(changes.length!==melody.length)throw Error('乐句长度不一致')
   changes.forEach((key,j)=>{
    const i=bars.length,notes=shapes[key].map(n=>n+shift)
    const level=dynamic*(.969+.062*sin(j*PI/3.5))
    bars.push({notes,level,feel,key})
    let tick=0
    for(const item of melody[j].trim().split(/\s+/)){
     const [name,size]=item.split(':'),len=size?Number(size):1
     if(name!=='.'){
      const pitch=midi(name)+shift
      const legato=isSwing?.84:isRain?1.08:.967
      const tone=level*(tick%2?.91:1)*(len>2?1.047:.97)
      const time=i*L+tick*.5
      play(voice,pitch,time+.023,len*.5*legato,tone,.085)
      if(feel==='lift'&&len>=2)play('piano',pitch-12,time+.04,len*.42,tone*.326,-.09)
     }
     tick+=len
    }
    if(tick>L*2)throw Error('超出小节长度 '+i)
   })
  }
  if(index===0){
   // 引子、主题、变奏、降 B 调桥段、转入 E 大调后的再现。
   const A='D9 Bm Em A13 Fsm B7 Em A13'
   const hook='. A4 C#5 D5 F#5:3 E5|D5:3 B4 A4:2 F#4:2|G4:2 B4 D5 F#5:2 E5:2|C#5:4 . A4 B4 C#5|E5:3 C#5 A4:2 G#4 A4|B4:2 D#5:2 C5:2 A4:2|G4:3 B4 D5:2 B4 A4|F#4:2 E4:2 C#4:2 . E4'
   phrase('D9 G9 Em Asus','F#4:4 . A4 C#5:2|B4:3 A4 F#4:3 .|. G4 B4 D5 E5:3 D5|B4:3 A4 E4:2',.78,0,'keys','intro')
   phrase(A,hook,.95)
   phrase('D9 Bm G9 A13 Fsm B7 Em A7',
    '. F#4 A4 C#5 E5:2 D5 E5|F#5:4 D5:2 C#5 B4|A4:2 B4 D5 F#5:3 D5|E5:3 C#5 B4:2 . A4|C#5:2 E5:2 C#5:2 A4:2|. F#4 B4 C5 D#5:3 B4|B4:2 G4 F#4 E4:3 G4|Bb4:3 A4 G4:2 E4:2',.964,0,'keys')
   phrase('Bb9 Gm Cm F13 Bb9 Eb9 Adim D7',
    'D5:3 C5 Bb4:2 A4:2|G4:2 D4 F4 A4:2 Bb4:2|. G4 Bb4 D5 Eb5:2 D5 C5|A4:4 . G4 A4 C5|F5:3 D5 C5:2 A4 Bb4|G4:3 F4 Eb4:2 G4:2|. C5 Eb5:2 G5:2 Eb5:2|F#5:3 Eb5 D5:2 A4:2',1.02,0,'piano','lift')
   phrase('Gm C13 Fsm B7','Bb4:3 A4 G4:2 D4:2|E4:4 . G4 Bb4 C5|C#5:2 E5:2 C#5 A4 G#4 A4|B4:3 A4 F#4:3 .',.76,0,'keys','bridge')
   phrase(A,hook,1,2,'piano','lift')
   phrase('G9 Fsm Em A13 D9 D6','D5:2 A4 B4 D5:2 E5:2|C#5:4 . F#4 A4 C#5|B4:3 G4 E4:2 B4:2|A4:2 C#5 E5 F#5:3 E5|D5:5 A4 B4 C#5|D5:7',.82,2,'piano','out')
  }else if(isRain){
   const A='Gm Eb9 Bb9 F13 Cm Gm Adim D7'
   const tune='. D4 G4:2 A4 Bb4|D5:3 Bb4 A4 G4|F4:2 D4:2 F4 G4|A4:3 G4 F4:2|Eb4:2 G4 C5 D5:2|Bb4:4 A4 G4|G4:2 Eb4:2 C4:2|D4:5'
   phrase('Gm Eb9 Cm D7','D4:3 . F4 G4|Bb4:3 G4 F4:2|. Eb4 D4 C4 G4:2|F#4:3 A4 D4:2',.68,0,'piano','intro')
   phrase(A,tune,.864)
   phrase('Gm Eb9 Bb9 F13 Cm Gm Adim D7',
    'D4 G4 A4 Bb4 D5:2|F5:3 D5 Bb4 G4|A4:2 F4 Bb4 C5:2|Eb5:2 D5:2 C5:2|Bb4:3 G4 Eb4 D4|. Bb3 D4 G4 Bb4:2|C5:2 Eb5:2 G5:2|F#5:2 Eb5 D5 A4:2',.943)
   phrase('Eb9 F13 Dm Gm Cm F13 Bb9 Bb9',
    'G4:2 Bb4 D5 F5:2|Eb5:3 D5 C5 A4|F4:2 A4:2 C5 D5|D5:3 A4 Bb4:2|G4:3 Eb4 G4 Bb4|A4 C5 Eb5:2 D5 C5|D5:4 C5 Bb4|F4:5',.887,0,'piano','lift')
   phrase('C9 Am Em Dsus G9 Em Am D7',
    'E4:2 G4 B4 C5:2|E5:3 C5 B4 A4|G4:2 E4:2 G4 A4|B4:3 A4 G4:2|B4:2 D5:2 F#5:2|E5:3 B4 G4:2|A4:2 E4 C4 B3:2|D4:5',.765,0,'keys','bridge')
   phrase(A,tune,.969,0,'piano','lift')
   phrase('Eb9 Bb9 Cm D7 Gm Eb9 D7 Gm','G4:3 F4 G4 Bb4|A4:4 F4:2|. G4 Eb4 D4 C4:2|D4:2 F#4 A4 D5:2|Bb4:3 A4 G4:2|G4:3 D4 F4:2|F#4:3 Eb4 D4:2|G4:5',.727,0,'piano','out')
  }else{
   const A='F9 D7 Gm C13 Am D7 Gm C13'
   const tune='. C5 A4 F4 G4:2 A4 C5|Eb5:2 D5:2 . A4 F#4 D4|. Bb3 D4 F4 A4:2 G4:2|. G4 E4 G4 Bb4 D5 C5:2|E5:2 . C5 B4 A4 G4 E4|F#4:2 A4 C5 Eb5:2 D5:2|. Bb4 G4 A4 Bb4:2 D5 F5|E5:3 C5 G4:2 . E4'
   const B='Bb9 Bbm Am D7 Gm G13 C13 C7'
   const answer='. D5 F5 A5 G5:2 F5:2|Db5:3 C5 Bb4 F4 Ab4:2|. E4 G4 A4 B4:2 C5 E5|F#5:2 Eb5 D5 A4:2 . D5|D5:2 Bb4:2 G4 Bb4 D5 F5|E5:2 D5 B4 A4:2 G4:2|E4 G4 Bb4 D5 C5:2 G4 E4|Db5:2 C5:2 Bb4:3 .'
   phrase('F9 Dm Gm C13','F4:2 . A4 C5 A4 G4 F4|E4:2 A3 D4 F4:2 A4 C5|D5:2 Bb4:2 G4:3 D4|E4 G4 A4 Bb4 C5:3 .',.828,0,'piano','intro')
   phrase(A,tune,.94,0,'mallet')
   phrase('F9 Dm Gm C13 Am D7 Gm F6',
    '. A4 C5 D5 E5:2 C5 A4|F4 A4 C5:2 A4 D4 F4:2|. G4 A4 Bb4 D5:2 G5:2|E5:2 . D5 C5 G4 E4:2|A4:3 C5 E5:2 G5 E5|F#5:2 A4 F#4 A4:2 D5 C5|Bb4:2 A4 G4 F4 D4 Bb3:2|C4 F4 G4 A4 F4:3 .',.92)
   phrase(B,answer,.94,0,'keys','lift')
   phrase(A,tune,.91)
   phrase('Ab9 Fm Bbm Eb13 Ab9 Fm Bbm Eb13',
    'C5:3 Eb5 G5:2 F5 Eb5|C5:2 Ab4:2 . C5 Eb5 C5|Db5:2 C5 Bb4 F4:2 Ab4 Bb4|G4:2 . Bb4 Db5 F5 Eb5:2|Eb5:3 C5 Ab4:2 G4 Ab4|C5:2 Ab4 F4 Eb4:3 .|F4 Ab4 Bb4 C5 Db5:2 F5:2|G5:2 F5:2 Eb5 Bb4 G4:2',.892,0,'mallet','bridge')
   phrase(B,answer,.939)
   phrase(A,tune,.94,0,'mallet','lift')
   phrase('F9 D7 Gm C13 Am D7 Gm F6',
    'A4:3 C5 D5:2 A4 G4|F#4:2 D4 F#4 A4:3 C5|Bb4:2 G4 Bb4 D5:2 F5:2|E5:3 D5 C5:2 G4 E4|. C5 E5 C5 A4:2 G4 A4|F#4:2 A4 C5 Eb5:2 D5:2|Bb4:2 G4 F4 D4 G4 Bb4 D5|F5:5 . F4:2',.871,0,'piano','out')
  }

  for(let i=0;i<bars.length;i++){
   const {notes,feel,level}=bars[i]
   const [root,...voicing]=notes,at=i*L,tail=bars.length-i
   const intro=feel==='intro',end=tail<=2,bridge=feel==='bridge'
   const dynamic=level*(tail<4?.86:1)
   function low(note,b,len,accent){
    const n=note<28?note+12:note>48?note-12:note
    play('bass',n,at+b,len,dynamic*accent,-.043)
   }
   function chord(b,len,vol,kind='keys',high=false){
    voicing.forEach((n,k)=>{
     const lift=high&&k===0?12:0
     play(kind,n+lift,at+b+k*(isRain?.036:.019),len,dynamic*vol*(k===voicing.length-1?.91:1),-.276+.112*k)
    })
   }
   function drum(type,b,gain,pan=0){
    play(type,0,at+b,type==='sweep'?.84:.35,dynamic*gain,pan)
   }
   if(tail===1){
    low(root,0,L*.946,.9)
    chord(0,L,.386,isRain?'piano':'keys')
    play('piano',root+12,at,.93*L,.574,-.28)
    if(!isRain)drum('sweep',0,.539,-.25)
    continue
   }
   if(isRain){
    // 三拍的左手不是机械的华尔兹。分解和弦随呼吸挪动重音。
    const base=root<31?root+12:root
    play('piano',base,at,2.89,dynamic*.684,-.31)
    const a=i%4
    const motion=[
     [0,1,3,2,1],[1,2,3,1,-1],[0,2,1,3,2],[1,0,2,-1,1]
    ][a]
    motion.forEach((k,j)=>{
     if(k<0||intro&&j===4||end&&j>=2)return
     play('piano',voicing[k],at+.488*(j+1),1.35-.088*j,dynamic*(j%2?.26:.324),-.235+.047*k)
    })
    if(feel==='lift'||bridge){
     low(root,.035,2.63,.391)
     if(i%2===0)play('bow',voicing[1],at,2.887,dynamic*.437,.342)
    }
    if(i%4===2&&!intro)play('keys',voicing[3]+12,at+2.072,.85,dynamic*.203,.267)
   }else if(isSwing){
    // 四拍行进低音，第四拍以半音靠拢下一和弦的根。
    const next=bars[i+1].notes[0]
    const third=root+((voicing[0]-root+12)%12===3||bars[i].key.endsWith('m')?3:4)
    low(root,0,.875,1)
    if(!intro&&!end)low(i%3?third:root+7,1,.781,.715)
    low(root+(i%3?7:5),2,.868,.813)
    if(!end)low(next+(i%2?-1:1),3,.805,.69)
    const patterns=[
     [[.5,.445,.32],[2,.66,.354],[3.5,.327,.24]],
     [[0,.87,.335],[1.5,.59,.313],[3,.415,.298]],
     [[.5,.644,.336],[2.5,.65,.328]],
     [[0,1.33,.324],[2.5,.366,.314],[3.5,.402,.197]]
    ]
    const kind=(i>=4&&i<12||bridge||feel==='lift')?'piano':'keys'
    for(const [b,h,v] of patterns[i%4])chord(b,h,v,kind,i%2===1)
    if(!intro||i>=2){
     drum('kick',0,.6)
     drum('kick',2,.374)
     for(let j=0;j<4;j++){
      drum('hat',j,j%2?.417:.319,.34)
      if(j%2&&!end)drum('hat',j+.5,.245,.341)
      if(j%2)drum('snare',j,.53,-.23)
     }
     drum('sweep',.067,.607,-.359)
     drum('sweep',2.051,.546,-.234)
     if(i%8===3&&!end){drum('snare',2.5,.361,-.189);drum('snare',3.5,.321,-.169)}
    }
   }else{
    low(root,0,1.823,.841)
    if(!end)low(root+7,2.014,1.133,.588)
    if(i%2&&!end)low(bars[i+1].notes[0]-1,3.5,.4,.453)
    const type=(i>=12&&i<20||bridge)?'piano':'keys'
    chord(0,1.662,.329,type)
    if(!end)chord(i%2?2.5:2.037,i%2?.759:1.344,.244,type,i%3===1)
    if(i%2===0)play('bow',voicing[2],at+.065,3.568,dynamic*(feel==='lift'?.603:.375),.38)
    if(!intro&&!end){
     drum('kick',0,.467)
     if(!bridge)drum('kick',2.5,.296)
     drum('sweep',.183,.532,-.38)
     drum('sweep',2.096,.525,.235)
     for(const j of [1,3])drum('snare',j,.421,-.236)
     for(let j=0;j<8;j++)if(!bridge||j%2===0)drum('hat',j*.5,j%2?.167:.26,.4)
    }
   }
  }
  return events.sort((a,b)=>a.t-b.t)
 }

 // 一套小型多重采样音源。琴弦用随频率衰减的分音合成，铜管音条有
 // 较短的敲击泛音。每六个半音使用一组样本，音量包络在演奏时单独控制。
 const rate=24000,cache=new Map(),arrangements=[]
 function sample(kind,root){
  const id=kind+root
  if(cache.has(id))return cache.get(id)
  const rand=random(712391+root*47553+kind.length*327)
  const pitched=root>0
  const duration=pitched?(kind==='bass'?2.92:kind==='bow'?5.9:5.38):kind==='sweep'?.67:.466
  const data=new Float32Array(floor(rate*duration))
  const f=440*2**((root-69)/12)
  function partial(ratio,amp,decay,initial=0){
   const freq=f*ratio
   if(freq>8700)return
   const step=Tau*freq/rate,r=exp(-1/(rate*decay))
   let c=cos(step)*r,s=sin(step)*r,x=cos(initial)*amp,y=sin(initial)*amp
   for(let i=0,n=min(data.length,floor(rate*decay*7.65));i<n;i++){
    data[i]+=y
    const next=x*c-y*s
    y=y*c+x*s;x=next
   }
  }
  if(kind==='piano'){
   const stretch=.00013+.000006*(root-52)
   const rich=[.72,.409,.184,.128,.139,.078,.023,.045,.038,.023,.018,.011,.003,.007,.008,.009]
   const sustain=1.347*2**((59-root)/25)
   for(let k=1;k<=rich.length;k++){
    const pitch=k*sqrt(1+k*k*stretch),a=rich[k-1],t=sustain/(1+(k-1)*.541)
    const phase=rand()*Tau
    partial(pitch*.9985,.428*a,t,phase)
    partial(pitch*1.00118,.32*a,t*.942,phase+.257)
    partial(pitch,.248*a,t*.779,phase-.246)
    if(k<10)partial(pitch, .647*a,.119/(1+.195*k),phase-.135)
   }
   partial(1.002,.043,2.97,.114)
   partial(118/f,.066,.029,.346)
   partial(177/f,.046,.022,1.97)
   partial(498/f,.021,.019,.267)
  }else if(kind==='keys'){
   partial(1,.886,1.789)
   partial(1.0022,.159,1.293,.93)
   partial(2,.209,.688,.435)
   partial(3.011,.126,.385,.86)
   partial(4.961,.097,.183,1.78)
   partial(7.12,.064,.054,.39)
   partial(1.992,.137,.092,1.3)
  }else if(kind==='mallet'){
   partial(1,.84,.814)
   partial(1.0017,.145,1.667,.183)
   partial(4.013,.218,.229,.427)
   partial(9.72,.048,.037,.756)
   partial(2.945,.093,.073,1.772)
  }else if(kind==='bass'){
   partial(1,.99,.698)
   partial(2.002,.538,.443,.523)
   partial(3.007,.256,.305,1.06)
   partial(4.016,.108,.297,.546)
   partial(5.025,.082,.208,.873)
   partial(1.014,.338,.109,.451)
   partial(117/f,.083,.116,.757)
   partial(189/f,.078,.083,2.79)
  }else if(kind==='bow'){
   for(let j=0;j<3;j++)for(let h=1;h<10;h++){
    partial(h*(.994+.00597*j),.22/h**1.22,7.3,rand()*Tau)
   }
  }
  let lp=0,slow=0,phase=0
  for(let i=0;i<data.length;i++){
   const u=i/rate,r=rand()*2-1
   lp+=(r-lp)*.386;slow+=(lp-slow)*.086
   if(pitched){
    const key=kind==='keys',bow=kind==='bow',mallet=kind==='mallet'
    const start=bow?.423:mallet?.0025:key?.007:kind==='bass'?.0039:.0028
    data[i]*=min(1,u/start)*(bow?.91+.09*sin(27*u):key?.939+.061*sin(24.58*u):mallet?.912+.088*sin(31*u):1)
    if(i<3750&&!bow){
     const a=kind==='piano'?.341:kind==='bass'?.389:mallet?.266:.115
     data[i]+=a*(lp-slow)*min(1,u*.8e3)*exp(-u*.98/.016)
    }
   }else if(kind==='kick'){
    phase+=Tau*(54+81*exp(-u*42))/rate
    data[i]=.796*min(1,u*553)*sin(phase)*exp(-u*14.1)
   }else if(kind==='sweep'){
    const v=sin(PI*u/duration)
    data[i]=(.112*(lp-slow)+.028*(r-lp))*v*v*(.87+.13*sin(57*u))
   }else if(kind==='snare'){
    const a=min(1,u*371)
    data[i]=a*(.394*(lp-slow)*exp(-u*16)+.214*sin(Tau*179*u)*exp(-u*26)+.128*(r-lp)*exp(-u*21))
   }else{
    const noise=.162*(r-lp)+.083*(lp-slow)
    data[i]=noise*exp(-u*19)*min(1,u*383)
   }
   if(data.length-i<720)data[i]*=(data.length-i)/720
  }
  cache.set(id,data)
  return data
 }
 // 以短立体声块渲染。跳转重建当时仍在延音的琴弦，不需要保留整首 PCM。
 function renderer(index,sr){
  const track=cityTracks[index]
  const events=arrangements[index]??=score(index)
  const rand=random(86113+index)
  const delays=[.0431,.0513,.0617,.0719].map(t=>new Float32Array(round(t*sr)))
  const early=new Float32Array(round(.02468*sr))
  let pos=0,e=0,d0=0,d1=0,d2=0,d3=0,water=0,wind=0,drip=0,wet=0,dcL=0,dcR=0
  const release={piano:.377,bass:.123,keys:.309,mallet:.318,bow:.856,sweep:.578,snare:.217,hat:.109,kick:.219}
  function render(left,right,start){
   const through=start+left.length/sr
   for(const note of events){
    if(note.t>=through)break
    const {t,hold,kind,pitch,level,pan}=note
    const tail=release[kind]
    if(t+hold+tail<start)continue
    const root=6*round(pitch/6),pcm=sample(kind,root)
    const speed=rate/sr*2**((pitch-root)/12)
    const begin=(t-start)*sr,i0=max(0,Math.ceil(begin)),letGo=begin+hold*sr
    const last=min(left.length,Math.ceil(letGo+tail*sr),Math.ceil(begin+(pcm.length-2)/speed))
    const stereo=pan+(pitch ? .087*(pitch-58)/17 : 0)
    const L=level*sqrt(1-stereo),R=level*sqrt(1+stereo)
    for(let i=i0,j=(i0-begin)*speed;i<last;i++,j+=speed){
     const n=floor(j)
     let s=pcm[n]+(pcm[n+1]-pcm[n])*(j-n)
     if(i>letGo){
      const v=1-(i-letGo)/(tail*sr)
      s*=v*v
     }
     left[i]+=s*L;right[i]+=s*R
    }
   }
   // 四条不同长度的暗色混响回路及一次早期反射，回路的正交混合保证能量衰减。
   const [a,b,c,d]=delays
   const gain=[.242,.277,.196][index],room=index===1?.224:.174
   const smooth=1-exp(-Tau*3510/sr)
   for(let i=0;i<left.length;i++,pos++){
    let L=left[i],R=right[i]
    if(index===1){
     const n=rand()*2-1
     water+=.247*(n-water)
     wind+=.038*(water-wind)
     drip=.9983*drip+(rand()<13/sr?.082:0)
     wet+=.005*(drip-wet)
     const rain=(water-wind)*(.067+wet)
     L+=rain;R+=rain*.646+(rand()-.5)*.039
    }
    const k0=pos%a.length,k1=pos%b.length,k2=pos%c.length,k3=pos%d.length
    d0+=(a[k0]-d0)*smooth;d1+=(b[k1]-d1)*smooth
    d2+=(c[k2]-d2)*smooth;d3+=(d[k3]-d3)*smooth
    const echo=early[e]
    early[e]=(L+R)*.5;e=(e+1)%early.length
    const mid=.433*(L+R),feedback=.369
    a[k0]=mid+feedback*(d0+d1+d2+d3)
    b[k1]=.77*L+feedback*(d0-d1+d2-d3)
    c[k2]=-.74*R+feedback*(d0+d1-d2-d3)
    d[k3]=-.68*echo+feedback*(d0-d1-d2+d3)
    L+=room*(d0-d2+.65*d3)+.114*echo
    R+=room*(d1-d3-.63*d2)+.079*echo
    dcL+=.00174*(L-dcL);dcR+=.00174*(R-dcR)
    const t=start+i/sr,out=max(0,min(1,(track.duration-t)/2.56)),a0=gain*out*out*(3-2*out)
    const vl=(L-dcL)*a0,vr=(R-dcR)*a0
    left[i]=vl/sqrt(1+vl*vl)
    right[i]=vr/sqrt(1+vr*vr)
   }
  }
  return render
 }

 return function playCityTrack(context,output,index,offsetSeconds=0){
  const track=cityTracks[index],noop=()=>{}
  if(!track||!Number.isFinite(offsetSeconds)||offsetSeconds>=track.duration||context.state==='closed')return noop
  const offset=max(0,offsetSeconds),sr=context.sampleRate
  const render=renderer(index,sr),outputBus=context.createGain()
  outputBus.gain.value=0;outputBus.connect(output)
  const live=new Set()
  let stopped=false,timer,frame=0,origin
  const end=round((track.duration-offset)*sr)
  if(offset>.02){
   const n=round(min(.28,offset)*sr)
   render(new Float32Array(n),new Float32Array(n),offset-n/sr)
  }
  function append(count){
   const n=min(end-frame,count)
   if(n<=0)return
   const buffer=context.createBuffer(2,n,sr)
   render(buffer.getChannelData(0),buffer.getChannelData(1),offset+frame/sr)
   if(origin===undefined){
    origin=context.currentTime+.012
    outputBus.gain.setValueAtTime(0,origin)
    outputBus.gain.linearRampToValueAtTime(1,origin+.025)
   }
   const source=context.createBufferSource()
   source.buffer=buffer;source.connect(outputBus)
   live.add(source)
   source.onended=()=>{source.disconnect();live.delete(source)}
   source.start(origin+frame/sr)
   frame+=n
  }
  function refill(){
   if(stopped||context.state==='closed'||frame>=end)return
   const now=context.currentTime-origin
   if(frame/sr<now)frame=round((now+.024)*sr)
   if(frame/sr-now<5.8)append(round(1.5*sr))
   if(frame<end)timer=setTimeout(refill,frame/sr-now<5.8?32:288)
  }
  append(round(.68*sr))
  timer=setTimeout(refill,0)
  return function stop(){
   if(stopped)return
   stopped=true;clearTimeout(timer)
   const g=outputBus.gain,now=context.currentTime
   if(context.state==='running'){
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now)
    else{const v=g.value;g.cancelScheduledValues(now);g.setValueAtTime(v,now)}
    g.linearRampToValueAtTime(0,now+.024)
   }
   for(const source of live)source.stop(now+.03)
   setTimeout(()=>{for(const source of live)source.disconnect();live.clear();outputBus.disconnect()},64)
  }
 }
})()


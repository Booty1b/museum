'use strict'
// 爱乐之城。音乐厅朝 +Z，舞台高 1.70，广场高 1.265。
// 本地的灯火、窗帘、棕榈树使用独立的随机序列，其他岛屿的变化不会让街景重排。
function musicCity(kit){
 const {tri,q,rod,box}=kit
 let seed=73417
 const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const choice=rows=>rows[Math.floor(rng()*rows.length)]
 const ivory=0xefdcc1,pearl=0xffeacc,sand=0xcaa47f,brick=0xbb745c,rose=0xda9a7d,
       teal=0x365e61,jade=0x527d76,mint=0x8cac9c,ink=0x1f2733,night=0x272036,
       iron=0x363842,glass=0x364657,brass=0xc38d4d,gilt=0xe5b76f,oak=0x905639,
       shade=0x624343,champagne=0xffdb97,amber=0xffac5d,pink=0xff718f,aqua=0x68e3db,
       lilac=0xc59bff,street=0x52555b
 const ground=1.265
 function post(x,z,a,b,r,c,R=r,n=8,m=14){rod([x,a,z],[x,b,z],r,c,m,R,n)}
 function line(a,b,r,c=iron,m=14,sides=4){rod(a,b,r,c,m,r,sides)}
 // 以 (x,z) 为立面中心，u 沿立面向右，v 沿法向朝外。
 function facade(x,z,angle=0){
  const s=sin(angle),c=cos(angle)
  const p=(u,y,v=0)=>[x+c*u+s*v,y,z-s*u+c*v]
  function rect(u,y,v,w,h,color,m=0){
   const a=u-w/2,b=u+w/2,d=y-h/2,e=y+h/2
   q(p(a,d,v),p(b,d,v),p(b,e,v),p(a,e,v),color,m)
  }
  function block(u,y,v,w,h,l,color,m=0){
   const center=p(u,y,v)
   box(...center,abs(c)*w+abs(s)*l,h,abs(c)*l+abs(s)*w,color,m)
  }
  // 平面霓虹管沿中线加宽，在折点略作搭接。
  function stripe(a,b,v,w,col,m=26){
   const dx=b[0]-a[0],dy=b[1]-a[1],f=.5*w/hypot(dx,dy),u=-dy*f,h=dx*f
   const pt=(r,o,t)=>p(r[0]+u*o+dx*f*t,r[1]+h*o+dy*f*t,v)
   q(pt(a,-1,-.39),pt(b,-1,.39),pt(b,1,.39),pt(a,1,-.39),col,m)
  }
  function arc(u,y,v,r,a,b,w,hue,m=26,n=24){
   const k=t=>[u+r*cos(t),y+r*sin(t)]
   for(let j=0;j<n;j++)stripe(k(lerp(a,b,j/n)),k(lerp(a,b,(j+1)/n)),v,w,hue,m)
  }
  // 招牌的单线字模，尺寸统一，以便不同的立面分别排字。
  function sign(word,u,y,v,h,hue,vertical=false,spacing=1){
   for(let i=0;i<word.length;i++){
    const delta=(i-(word.length-1)*.5)*h*spacing
    const ox=u+(vertical?0:delta),oy=y-(vertical?delta*1.406:0)
    for(let stroke of letters[word[i]].split('/')){
     let prev
     for(let j=0;j<stroke.length;j+=2){
      const now=[ox+(Number(stroke[j])-3)*h/9,oy+(4.5-Number(stroke[j+1]))*h/9]
      if(prev)stripe(prev,now,v,h*.073,hue)
      prev=now
     }
    }
   }
  }
  return {p,rect,block,stripe,arc,sign}
 }
 const letters={
  A:'0905306569/0565',B:'09005061635404/5465685909',C:'6150100108195968',
  D:'09004061685909',E:'60000969/0444',F:'600009/0444',
  H:'0009/6069/0464',I:'0060/3039/0969',J:'606859190807/2060',
  L:'000969',M:'0900356069',N:'09006960',O:'011050616859190801',
  P:'09005061635404',R:'09005061635404/3469',S:'615010010314546668591908',
  T:'0060/3039',U:'000819596860',V:'003960',Y:'003560/3539',Z:'00600969'
 }
 // 采用连续石基支撑延伸至斜坡的街廓。不同材质都以广场完成面为标高。
 function slab(x1,z1,x2,z2,y,c,depth=.26,m=12){
  box((x1+x2)/2,y-depth/2,(z1+z2)/2,x2-x1,depth,z2-z1,c,m)
 }
 function paving(x1,z1,x2,z2,y,c,m=12){
  q([x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2],c,m)
 }
 slab(-11.945,-10.18,10.46,9.743,1.261,0x89817a,1.53)
 slab(-8.84,-13.853,9.685,-9.99,1.245,0x817a75,1.421)
 // 舞池由大块浅灰石铺成，细黄铜镶边围绕中央的放射状水磨石。
 const stone=[0xb7aaa0,0xafa399,0xb7ada3,0xbbafa1,0xb5a99c]
 for(let i=0;i<18;i++)for(let j=0;j<19;j++){
  const x=-6+i*2/3,z=-2.82+j*.66
  paving(x,z,x+.661,z+.654,ground,choice(stone))
 }
 function inlay(x,z,y,inner,outer,a,b,color,m=14,n=72){
  const p=(r,i)=>[x+r*cos(lerp(a,b,i/n)),y,z+r*sin(lerp(a,b,i/n))]
  for(let i=0;i<n;i++)q(p(inner,i),p(inner,i+1),p(outer,i+1),p(outer,i),color,m)
 }
 for(let [r,w,c] of [[3.106,.216,0x706868],[3.017,.04,brass],[3.326,.046,gilt],[2.789,.019,brass],[.487,.07,brass],[.388,.064,0x706564]]){
  inlay(0,3.581,1.269,r,r+w,0,TAU,c)
 }
 for(let i=0;i<32;i++){
  const a=i*TAU/32,p=(k,r)=>[r*cos(k),1.268,3.581+r*sin(k)]
  const tip=p(a,i%4===0?2.751:i%2===0?1.758:.949)
  tri(p(a-.083,.548),p(a,.548),tip,0x9d8974,14)
  tri(p(a+.083,.548),p(a,.548),tip,0xd0b68c,14)
  inlay(0,3.581,1.271,3.129,3.303,a-.013,a+.013,gilt,14,1)
 }
 for(let s of [-1,1]){
  for(let x of [5.459,5.579,5.66])paving(s*x,-2.73,s*x+.031,9.435,1.27,x===5.579?brass:shade,14)
  for(let x of [4.782,5.266]){
   for(let j=0;j<23;j++){
    let z=-1.903+j*.486,u=x*s
    q([u-.032,1.268,z],[u,1.268,z+.081],[u+.032,1.268,z],[u,1.268,z-.081],0x735952,14)
   }
  }
 }
 for(let z of [9.186,9.29])paving(-5.658,z,5.683,z+.035,1.27,shade,14)
 // 车站一侧留出横向步行街，通向门厅的两条巷道从两边绕行。
 slab(5.996,5.915,10.746,9.694,ground,0xb4a598,.862)
 slab(-9.52,-1.235,-5.997,9.66,ground,0xb7a396,.724)
 for(let i=0;i<7;i++)paving(6.397+i*.668,5.957,6.408+i*.668,9.662,1.269,0x938478)
 for(let s of [-1,1]){
  paving(s*4.953,-11.207,s*6.668,-2.823,ground,street)
  for(let i=0;i<6;i++)paving(s*5.08,-2.927-i*.205,s*6.388,-2.833-i*.205,1.271,ivory)
  paving(s*5.046,-10.753,s*5.084,-4.186,1.272,0xd9bd80)
  paving(s*6.493,-10.753,s*6.528,-4.186,1.272,0xd9bd80)
 }
 // 音乐厅先搭出台基、胡桃木台板和局部铜条，演员可以使用完整台面。
 slab(-3.4,-5.606,3.4,-2.25,1.682,0x472e33,.574,11)
 for(let i=0;i<25;i++){
  const z=-5.6+i*.134
  slab(-3.4,z,3.4,z+.133,1.7,tone(0x9b6749,.909+.162*rng()),.023,11)
 }
 for(let i=0;i<34;i++)box(-3.3+i*.2,1.456,-2.243,.175,.316,.027,0x654337,11)
 for(let y of [1.323,1.604])box(0,y,-2.227,6.829,.034,.038,brass,14)
 for(let i=0;i<18;i++)box(-3.212+i*.378,1.608,-2.201,.067,.029,.021,champagne,26)
 for(let s of [-1,1])for(let i=0;i<5;i++){
  const y=1.618-.086*i
  box(s*(3.486+i*.173),y-.209,-3.45,.175,.418,1.413,sand,12)
  box(s*(3.552+i*.173),y-.019,-3.45,.043,.036,1.425,brass,14)
 }
 // 舞台后侧为石灰石剧院、孔雀绿拱顶和带折边的深紫红帷幕。
 box(0,4.123,-8.268,9.794,7.19,4.998,0xd2aa83,12)
 box(0,2.987,-5.844,6.649,2.851,.04,night,11)
 const stage=facade(0,-5.584)
 for(let i=0;i<94;i++){
  const curtain=k=>{
   let x=-3.331+k*.07087,s=sin(k*PI*.513)
   return [x,-5.704+.052*s]
  }
  const [x,a]=curtain(i),[u,b]=curtain(i+1)
  q([x,1.692,a],[x,4.299,a],[u,4.299,b],[u,1.692,b],tone(0x8b2546,.913+.234*sin(i*.931)),0)
 }
 for(let s of [-1,1]){
  for(let i=0;i<9;i++){
   const p=(j,y)=>[s*(3.292-.0511*j-.54*((y-2.4)/1.97)**2),y,-5.631+.023*cos(j*2.55)]
   for(let k=0;k<10;k++){
    const y=1.7+k*.248
    q(p(i,y),p(i+1,y),p(i+1,y+.248),p(i,y+.248),i%2?0x92394c:0x771e38)
   }
  }
  for(let j=0;j<4;j++){
   box(s*(3.486+j*.139),3.012,-5.617,.112,3.613,.421,j%2?brass:teal,14)
   box(s*(3.486+j*.139),3.215,-5.403,.021,2.794,.02,champagne,26)
  }
  box(s*4.469,4.687,-5.552,.82,6.916,.493,ivory,12)
  for(let j of [-1,0,1]){
   const x=s*4.472+j*.213
   stage.rect(x,5.165,.291,.163,4.825,teal,14)
   stage.rect(x,5.165,.297,.022,4.543,amber,26)
  }
  box(s*4.47,8.182,-5.54,.949,.097,.656,gilt,14)
  box(s*4.469,8.309,-5.54,.589,.166,.421,sand,12)
  const left=facade(s*4.912,-8.23,s*PI/2)
  for(let i=-2;i<=2;i++){
   left.rect(i*.948,4.88,0,.643,3.92,teal)
   left.rect(i*.948,4.674,.03,.338,3.11,brass,27)
   left.block(i*.948+.4,4.004,.056,.132,6.052,.083,ivory,12)
  }
 }
 // 深檐下方为嵌灯矩阵，正面独立手绘字标与水平金属线脚。
 box(0,4.618,-4.181,8.161,.718,3.512,teal,14)
 box(0,4.237,-4.171,8.458,.096,3.543,brass,14)
 box(0,4.989,-4.169,8.491,.093,3.601,ivory,12)
 box(0,4.187,-4.186,7.98,.025,3.277,0x724f38,11)
 for(let i=0;i<37;i++)for(let k=0;k<5;k++){
  const x=(i-18)*.21,z=-2.713-.661*k
  paving(x-.027,z-.027,x+.027,z+.027,4.171,champagne,26)
 }
 const sign=facade(0,-2.411)
 sign.rect(0,4.606,0,8.247,.661,0x192a35)
 sign.sign('AURORA',0,4.598,.039,.455,champagne,false,1.496)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   sign.rect(s*(2.85+i*.09),4.474+i*.125,.037,1.184+i*.189,.034,i===1?amber:gilt,26)
   sign.stripe([s*2.13,4.52],[s*2.241,4.689],.037,.018,champagne)
  }
  for(let y of [4.316,4.914]){
   const f=facade(4.097*s,-4.131,s*PI/2)
   f.rect(0,y,.011,3.423,.027,pink,26)
  }
 }
 for(let y of [4.304,4.914])sign.rect(0,y,.03,8.293,.024,amber,26)
 for(let i=0;i<63;i++){
  sign.rect(-4.103+i*.1324,4.223,.051,.039,.044,champagne,26)
  sign.rect(-4.103+i*.1324,4.996,.051,.036,.044,champagne,26)
 }
 // 退台冠饰由折线束和同心扇面组成，剪影从街口也能辨认。
 box(0,6.573,-5.621,7.899,3.15,.318,teal,12)
 for(let i=0;i<4;i++){
  box(0,7.957+i*.486,-7.336,7.948-i*1.826,.73,3.927,ivory,12)
  box(0,8.281+i*.49,-7.336,8.067-i*1.826,.091,4.029,gilt,14)
  box(0,8.298+i*.49,-5.31,8.039-i*1.826,.027,.021,champagne,26)
 }
 const fan=facade(0,-5.242)
 for(let j=-4;j<=4;j++){
  let x=j*.259,h=9.947-abs(j)*.29
  fan.block(x,(h+7.06)*.5,.01,.213,h-7.06,.459,teal,14)
  fan.rect(x,(h+7.21)*.5,.25,.045,h-7.517,champagne,26)
 }
 for(let j=0;j<4;j++)fan.arc(0,5.203,.258,2.074+j*.119,0,PI,.043,j%2?gilt:amber,j%2?14:26,42)
 for(let j=1;j<20;j++){
  const a=j*PI/20
  fan.stripe([.649*cos(a),5.203+.649*sin(a)],[1.982*cos(a),5.203+1.982*sin(a)],.274,.037,j%2?brass:champagne,j%2?14:26)
 }
 for(let j=0;j<4;j++)fan.arc(0,5.203,.285,.326+j*.071,0,PI,.041,amber,26,18)
 for(let s of [-1,1])for(let j=0;j<4;j++){
  const x=s*(2.716+j*.307),h=7.925-.3*j
  fan.block(x,(h+5.03)/2,-.113,.211,h-5.03,.322,brass,14)
  fan.rect(x,(h+5.2)/2,.059,.036,h-5.33,aqua,26)
 }
 // 天际线。以西部街区的步距为模数，塔楼、旅馆和街角公寓使用同一套窗墙构件。
 function roof(x,z,y,w,l,col){
  box(x,y-.043,z,w+.203,.131,l+.203,col,12)
  box(x,y+.041,z,w+.096,.058,l+.096,sand,12)
  box(x,y+.087,z,w-.156,.05,l-.156,0x696773,14)
  for(let s of [-1,1]){
   box(x+s*(w-.091)*.5,y+.142,z,.089,.214,l-.053,col,12)
   box(x,y+.142,z+s*(l-.091)*.5,w-.051,.214,.09,col,12)
  }
 }
 function tower(x,z,w,l,floors,col,details={}){
  const {base=1.242,h=1.484,front=0,step=false,style=0}=details
  const height=h*floors,y=base+height
  box(x,(base+y)*.5,z,w,height,l,col,12)
  if(base<1.49)box(x,.54,z,w+.076,1.455,l+.076,0x8e7e76,12)
  roof(x,z,y,w,l,style===2?mint:ivory)
  const surfaces=[facade(x,z+l/2),facade(x+w/2,z,PI/2),facade(x,z-l/2,PI),facade(x-w/2,z,-PI/2)]
  for(let side=0;side<4;side++){
   const f=surfaces[side],width=side%2?l:w
   const columns=Math.max(2,Math.floor((width-.301)/(style===1?.845:1.111)))
   const pitch=(width-.322)/columns
   const first=base<1.51&&front?1:0
   if(style===1||style===3)for(let i=0;i<=columns;i++){
    const u=(i-columns*.5)*pitch
    f.block(u,base+height*.5,.024,i===0||i===columns?.158:.092,height-.177,.116,style===3?ivory:tone(col,1.084),12)
   }
   for(let j=first;j<floors;j++){
    const v=base+(j+.53)*h,wh=h*(style===2?.438:style===1?.609:.515)
    if(style===2||style===0){
     const c=style===2?teal:tone(col,.76)
     f.rect(0,v,.008,width-.372,wh+.085,c,12)
     f.block(0,v-wh*.5-.106,.048,width+.049,.087,.138,style===2?ivory:tone(col,1.122),12)
    }
    for(let i=0;i<columns;i++){
     const u=(i+.5-columns*.5)*pitch,ww=pitch*(style===1?.612:style===2?.868:.657)
     const light=rng(),lit=light<.439
     f.rect(u,v,.023,ww+.071,wh+.057,style===3?shade:ink)
     f.rect(u,v,.037,ww,wh,lit?choice([0xfad49c,0xe9afa1,0xffd8a1,0xbcb0a2,0xeca779]):choice([glass,0x283447,0x435564]),lit?27:14)
     f.rect(u,v+.19*wh,.049,ww,.027,iron,14)
     if(style!==1)f.rect(u,v,.049,.024,wh,iron,14)
     if(light<.209)f.rect(u,v+.342*wh,.054,ww,.32*wh,shade,11)
     if(style===3)f.block(u,v-wh*.5-.062,.077,ww+.163,.074,.202,pearl,12)
    }
   }
   if(style===1&&base<2){
    for(let s of [-1,1])f.rect(s*(width*.5-.159),y-height*.42,.096,.023,height*.821,amber,26)
   }
  }
  if(step){
   const w2=w*.693,l2=l*.732
   tower(x,z,w2,l2,step,col,{base:y+.101,h:h*.964,style:1})
   const top=y+.104+h*.964*step
   box(x,top+.416,z,w2*.727,.87,l2*.657,style===2?teal:ivory,12)
   box(x,top+.919,z,w2*.769,.156,l2*.701,gilt,14)
   box(x,top+1.067,z,w2*.637,.116,l2*.616,champagne,26)
   post(x,z,top+.945,top+2.601,.061,steel,.024)
   post(x,z,top+2.559,top+2.66,.047,pink,.042,6,26)
  }else{
   const cx=x+w*.128,cz=z-.116*l
   box(cx,y+.343,cz,w*.346,.53,l*.27,tone(col,.942),12)
   box(cx,y+.628,cz,w*.372,.058,l*.292,iron,14)
   for(let j=0;j<4;j++)box(cx,y+.187+j*.104,cz+l*.137,w*.224,.034,.044,slate,14)
   for(let j=0;j<2;j++){
    let X=x-w*.302+j*.334
    post(X,z+l*.227,y+.1,y+.808-j*.292,.069,steel)
    post(X,z+l*.227,y+.778-j*.292,y+.87-j*.292,.12,iron)
   }
  }
  return {y,surfaces}
 }
 const steel=0x899099,slate=0x485566
 // 后街建筑错开进深，沿岸保留眺望海面的间隙。
 tower(-6.515,-11.655,4.74,4.539,8,0xa36c61,{style:1,step:2,h:1.384})
 tower(-2.682,-12.689,2.643,3.027,5,0xd8b78c,{style:0})
 tower(1.147,-13.58,3.82,4.235,6,0x8d7774,{style:2,h:1.4})
 tower(5.619,-12.777,4.315,4.326,7,0xc89577,{style:3,h:1.403})
 tower(9.775,-10.299,3.59,4.668,6,0x778886,{style:2,step:2,h:1.448})
 tower(-11.068,-7.117,4.054,4.996,4,0xcb876e,{style:2})
 tower(-8.509,-5.527,3.655,6.625,5,rose,{front:1,style:3,h:1.528})
 tower(8.818,-4.605,4.379,6.658,4,0x7d9996,{front:1,style:2,h:1.602})
 tower(12.079,-3.458,2.033,4.291,3,0xb88c75,{style:1})
 tower(-12.107,-1.113,3.208,5.231,4,0x7a9891,{style:3})
 tower(-11.264,4.602,4.295,5.85,3,0xcf8a71,{front:1,style:2,h:1.579})
 tower(-11.512,8.348,3.603,1.585,2,0xd0ac87,{style:3})
 tower(8.603,1.067,3.834,4.021,3,0xd09c83,{front:1,style:3,h:1.547})
 tower(8.699,4.53,3.722,2.745,2,0xe3bf99,{front:1,style:0,h:1.558})
 // 水塔和外露消防梯，立面退入店招后面。
 const tankX=5.842,tankZ=-12.689
 for(let s of [-1,1])for(let t of [-1,1]){
  const x=tankX+.484*s,z=tankZ+.468*t
  post(x,z,11.111,12.345,.044,iron)
  line([x,11.349,z],[tankX-.484*s,12.308,z],.025)
 }
 post(tankX,tankZ,12.313,13.693,.797,oak,.797,20,11)
 for(let h of [12.317,12.598,13.154,13.589])post(tankX,tankZ,h,h+.036,.822,iron,.822,20)
 post(tankX,tankZ,13.688,14.105,.92,teal,.075,20)
 function fireEscape(x,z,levels){
  for(let j=0;j<levels;j++){
   const y=2.803+j*1.54
   box(x,y,z,2.009,.048,.555,iron,14)
   for(let i=0;i<13;i++)box(x-.951+.159*i,y+.271,z+.258,.022,.52,.021,iron,14)
   box(x,y+.529,z+.259,2.012,.035,.044,iron,14)
   if(j<levels-1){
    const s=j%2?1:-1
    for(let k=0;k<11;k++)box(x+s*(.811-.149*k),y+.139*k,z+.231,.152,.043,.426,iron,14)
    for(let t of [-.018,.48]){
     line([x+.901*s,y,z+t],[x-.801*s,y+1.534,z+t],.034)
     line([x+.901*s,y+.537,z+t],[x-.801*s,y+2.062,z+t],.022)
    }
   }
  }
 }
 fireEscape(-11.611,1.765,3)
 fireEscape(9.763,-.99,3)
 // 面街的舞厅与唱片铺。每间店由镶边落地窗、包木门、半透百叶与折篷组成。
 function storefront(f,width,hue,awning,canopy=true){
  const {rect,block,p}=f
  rect(0,2.061,.014,width,1.609,hue,12)
  const pane=(width-.516)/4
  for(let i=0;i<4;i++){
   const x=(i-1.5)*pane
   rect(x,2.022,.04,pane-.018,1.329,ink)
   rect(x,2.078,.055,pane-.089,1.12,0xdba278,27)
   for(let j=0;j<3;j++)rect(x,2.413+.072*j,.073,pane-.089,.021,cedar,11)
   rect(x,2.329,.084,pane,.034,brass,14)
   if(i===2){
    rect(x,1.956,.092,pane-.017,1.287,hue,11)
    rect(x,2.071,.099,pane-.114,.883,0xb48869,27)
    block(x-pane*.319,1.882,.131,.032,.179,.049,brass,14)
   }else{
    for(let k=0;k<4;k++)rect(x-pane*.29+.119*k,1.682,.077,.058,.122+.172*rng(),choice([bronze,teal,shade]),0)
    rect(x,1.609,.092,pane,.074,wood,11)
    rect(x,2.046,.103,.023,1.093,iron,14)
   }
  }
  block(0,1.367,.097,width+.053,.164,.202,ivory,12)
  block(0,2.737,.113,width+.062,.097,.226,gilt,14)
  if(canopy){
   const n=Math.ceil(width/.192)
   for(let j=0;j<n;j++){
    const u=width*(j/n-.5),v=u+width/n,col=j%2?awning:pearl
    q(p(u,2.762,.117),p(v,2.762,.117),p(v,2.591,.722),p(u,2.591,.722),col,0)
    q(p(u,2.591,.722),p(v,2.591,.722),p(v,2.49,.716),p(u,2.49,.716),col,0)
   }
  }
  for(let i of [-1,1])block(i*(width*.5-.061),2.051,.074,.131,1.576,.146,ivory,12)
 }
 const bronze=0x693934,wood=0x714937,cedar=0x8c6243
 storefront(facade(-8.516,-2.19),3.558,teal,rose,false)
 storefront(facade(8.836,-1.253),4.27,night,mint)
 storefront(facade(-11.328,7.55),4.047,teal,teal)
 storefront(facade(-9.095,4.515,PI/2),5.538,teal,teal)
 storefront(facade(6.678,1.088,-PI/2),3.898,0x614253,brick)
 storefront(facade(6.815,4.522,-PI/2),2.636,night,teal,false)
 storefront(facade(8.685,5.927),3.622,0x5f3a41,brick,false)
 for(let s of [-1,1]){
  const x=s===1?6.589:-6.655
  storefront(facade(x,-4.323,-s*PI/2),3.534,s===1?teal:shade,brick,false)
  storefront(facade(x,-7.088,-s*PI/2),1.897,ink,mint,false)
 }
 // 廊檐外的立式吊牌。字框两面均可阅读。
 function blade(x,z,h,word,color,fill,height=.527){
  const w=height*1.424,l=height*(word.length*1.412+.517)
  box(x,h,z,w,l,.173,fill,14)
  for(let s of [-1,1]){
   const f=facade(x,z+s*.097,s>0?0:PI)
   for(let t of [-1,1]){
    f.rect(t*(w/2-.044),h,.01,.019,l-.114,color,26)
    f.rect(0,h+t*(l/2-.057),.01,w-.069,.021,color,26)
   }
   f.sign(word,0,h,.017,height,color,true)
  }
 }
 blade(-6.327,-1.728,5.815,'JAZZ',pink,0x401f32,.643)
 blade(5.816,-.806,5.819,'HOTEL',champagne,teal,.515)
 blade(-8.559,5.691,4.401,'CAFE',aqua,teal,.376)
 blade(6.441,4.756,3.423,'BAR',pink,0x452c48,.314)
 const title=(f,y,w,name,c,h)=>{
  f.block(0,y,.126,w,h+.285,.218,ink,14)
  f.rect(0,y+h*.5+.089,.249,w-.09,.019,c,26)
  f.rect(0,y-h*.5-.089,.249,w-.09,.021,c,26)
  f.sign(name,0,y,.259,h,c,false,1.332)
 }
 title(facade(-8.538,-2.129),3.211,3.481,'BLUE',aqua,.401)
 title(facade(8.768,5.987),2.928,3.549,'VINYL',lilac,.335)
 title(facade(-9.052,4.03,PI/2),3.083,3.327,'CAFE',champagne,.363)
 title(facade(6.593,.988,-PI/2),3.071,3.231,'CLUB',pink,.371)
 title(facade(-11.389,7.573),3.073,3.503,'ROSE',amber,.407)
 // 装饰艺术风格的有弧度转角阳台，黄铜横杆沿轮廓弯折。
 function terrace(x,z,y,w,r,color,lights){
  const at=(a,v,h)=>[x+w*.5*(a<=PI/2?1:-1)+v*cos(a),y+h,z+v*sin(a)]
  const loop=[]
  for(let j=0;j<=18;j++)loop.push(at(PI*j/18,r,0))
  loop.splice(10,0,[x-w/2,y,z+r])
  for(let i=1;i<loop.length;i++){
   const a=loop[i-1],b=loop[i],up=(v,h)=>[v[0],v[1]+h,v[2]]
   q(a,b,up(b,-.17),up(a,-.17),color,12)
   tri(a,b,[x,y,z],ivory,12)
   tri(up(a,-.17),up(b,-.17),[x,y-.17,z],shade)
   line(up(a,-.108),up(b,-.108),.015,lights,26)
   line(up(a,.452),up(b,.452),.019,brass)
   line(up(a,.199),up(b,.199),.014,iron)
   line(a,up(a,.452),.017,iron)
  }
 }
 for(let j=0;j<3;j++)terrace(-8.685,-2.124,4.328+1.528*j,1.506,.815,ivory,amber)
 for(let j=0;j<2;j++)terrace(8.674,5.959,3.467+1.288*j,1.841,.582,mint,lilac)
 // 礼堂内部的酒红色褶幕以金色细星收口。演奏区的灯具全部在台面以外。
 for(let i=0;i<51;i++){
  const x=(rng()-.5)*5.162,y=1.931+.539*rng()+1.586*abs(x)/2.581
  const h=.009+.022*rng()**2
  stage.rect(x,y,.014,h,h,champagne,26)
  if(i%5===0){
   stage.rect(x,y,.015,.008,h*3.4,gilt,26)
   stage.rect(x,y,.015,h*2.34,.008,gilt,26)
  }
 }
 for(let i=0;i<4;i++){
  const z=-2.941,x=(i-1.5)*1.737
  rod([x,4.19,z],[x*.963,4.002,z-.129],.085,iron,14,.121,10)
  rod([x*.963,4.003,z-.128],[x*.958,3.984,z-.15],.091,i%2?champagne:0xffbf9e,26,.098,10)
 }
 // 街角灯柱，用铸铁、黄铜和乳白玻璃组合。
 function lantern(x,z,h=2.407){
  const y=ground
  post(x,z,y-.054,y+.117,.11,iron,.114,10)
  post(x,z,y+.115,y+.431,.085,iron,.063)
  post(x,z,y+.413,y+.49,.069,brass,.052)
  post(x,z,y+.489,y+h,.044,iron,.029)
  post(x,z,y+h-.054,y+h+.032,.065,brass,.109)
  post(x,z,y+h+.021,y+h+.137,.094,iron,.157,10)
  post(x,z,y+h+.138,y+h+.456,.131,0xffdb9d,.153,10,26)
  for(let j=0;j<5;j++){
   const a=j*TAU/5
   line([x+.136*cos(a),y+h+.102,z+.136*sin(a)],[x+.151*cos(a),y+h+.456,z+.151*sin(a)],.009,iron)
  }
  post(x,z,y+h+.453,y+h+.516,.176,iron,.187,10)
  post(x,z,y+h+.51,y+h+.633,.214,teal,.029,10)
  post(x,z,y+h+.627,y+h+.705,.034,gilt,.008)
 }
 for(let [x,z] of [[-6.111,-.279],[-6.366,7.49],[6.204,-.201],[6.299,6.148],[-10.894,9.353],[9.922,9.309],[-4.779,-4.816],[4.779,-4.816]])lantern(x,z,x>4.5&&x<5||x< -4.5&&x> -5?1.914:2.396)
 // 每支叶柄带两列分开的羽片，弯曲的主干在阳光里留下浅色叶痕。
 function palm(x,z,h,lean,depth,r){
  const y=ground-.124,angle=Math.atan2(depth,lean)
  const point=u=>[x+lean*u*u-.124*cos(angle)*sin(PI*u),y+h*u,z+depth*u*u-.124*sin(angle)*sin(PI*u)]
  for(let j=0;j<9;j++){
   const a=point(j/9),b=point((j+1)/9)
   rod(a,b,r*(1.234-.035*j),tone(0x795b44,.853+.297*rng()),11,r*(1.199-.035*j),7)
   rod(point((j+.92)/9),b,r*(1.311-.035*j),0x9d8061,11,r*(1.217-.035*j),7)
  }
  const [X,Y,Z]=point(1)
  for(let j=0;j<16;j++){
   const a=j*2.399+.311*rng(),b=(j+.171*rng())/16,dist=(.251+h*.188)*(1.21-.46*b+.21*rng())
   const ca=cos(a),sa=sin(a),lift=.306+.921*b,bend=1.055-.309*b
   const frond=(u,t,v)=>{
    const span=dist*.226*t*sin(PI*.931*u)**.716
    const reach=dist*(u+v)+.286*abs(span)
    return [X+reach*ca-span*sa,Y+dist*(lift*u-bend*u*u)-.536*abs(span),Z+reach*sa+span*ca]
   }
   const base=choice([0x34654d,0x487145,0x456753,0x536c44,0x325a44])
   for(let k=0;k<10;k++){
    const u=k/10,v=(k+1)/10
    for(let s of [-1,1]){
     q(frond(u,0,0),frond(v,0,0),frond(v,s,.051),frond(u+.012,s,.066),tone(base,(.821+.172*rng())*(s>0?1.278:1)),7)
    }
   }
  }
  post(X,Z,Y-.196,Y+.146,r*1.704,0x725036,r*1.082,8,11)
 }
 for(let [x,z,h,a,b,r] of [
  [-7.025,1.413,6.874,-.417,-.063,.097],[-6.647,8.832,5.163,-.921,-.196,.099],
  [6.306,2.261,6.796,.447,-.182,.09],[9.531,8.964,5.037,.488,-.477,.101],
  [-11.52,9.38,5.662,.298,-.313,.105],[11.731,-.531,5.412,.494,.191,.102],
  [-12.891,-3.188,5.113,.307,.44,.106],[6.263,-8.877,5.704,.149,.386,.084]
 ]){
  post(x,z,ground-.839,ground+.058,.47,0x8a7972,.454,14,12)
  post(x,z,ground+.052,ground+.081,.39,shade,.378,14,11)
  palm(x,z,h,a,b,r)
 }
 // 咖啡座。桌面及杯盘都是实际几何，坐下后的视线从两张桌子之间掠过。
 function bistro(x,z,angle,focus=false){
  const y=ground
  post(x,z,y,y+.036,.188,iron,.182,9)
  post(x,z,y+.035,y+.312,.032,iron,.032)
  post(x,z,y+.311,y+.344,.076,brass,.105,10)
  post(x,z,y+.343,y+.373,.314,wood,.314,20,11)
  post(x,z,y+.372,y+.39,.315,ivory,.312,20,12)
  for(let i=0;i<2;i++){
   const a=angle+i*PI,X=x+.532*cos(a),Z=z+.532*sin(a)
   const p=(u,v,w)=>[X+cos(a)*v-sin(a)*u,y+w,Z+sin(a)*v+cos(a)*u]
   if(!focus||i===0){
    post(X,Z,y+.208,y+.237,.146,oak,.146,12,11)
    for(let s of [-1,1]){
     for(let t of [-1,1])line(p(s*.127,t*.121,0),p(s*.089,t*.085,.218),.011,iron)
     line(p(s*.104,.088,.218),p(s*.119,.164,.433),.012,oak,11)
    }
    for(let h of [.324,.429])line(p(-.129,.166,h),p(.129,.166,h),.022,oak,11,6)
   }
   const U=x+.196*cos(a),V=z+.196*sin(a)
   post(U,V,y+.39,y+.399,.071,pearl,.067,10,12)
   post(U,V,y+.397,y+.452,.038,ivory,.049,10,12)
   post(U,V,y+.451,y+.454,.039,0x3d2927,.039,9,0)
   line([U+.044,y+.413,V],[U+.066,y+.434,V],.009,ivory)
  }
  post(x,z,y+.392,y+.399,.049,brass)
  post(x,z,y+.398,y+.477,.025,amber,.029,7,26)
  post(x,z,y+.476,y+.489,.045,brass)
 }
 bistro(-7.508,6.045,2.233,true)
 bistro(-7.579,4.327,1.246)
 bistro(-7.274,2.559,2.397)
 bistro(-7.786,.357,1.864)
 bistro(-9.216,8.547,1.186)
 bistro(-10.469,8.498,1.268)
 // 折叠阳伞，聚集在西侧街角，舞池正面保持通透。
 function parasol(x,z,r,col){
  post(x,z,ground-.021,2.906,.026,brass)
  for(let i=0;i<12;i++){
   const a=i*PI/6,b=(i+1)*PI/6
   const p=(a,t,h)=>[x+r*t*cos(a),2.914-.34*t+h,z+r*t*sin(a)]
   const c=i%3?col:pearl
   tri(p(a,0,0),p(a,.598,-.051),p(b,.598,-.051),c)
   q(p(a,.598,-.051),p(b,.598,-.051),p(b,1,0),p(a,1,0),c)
   q(p(a,1,0),p(b,1,0),p(b,1,-.079),p(a,1,-.079),c)
   line(p(a,0,-.067),p(a,1,-.061),.009,oak,11)
  }
  post(x,z,2.909,3.006,.044,brass,.028)
 }
 parasol(-7.863,3.406,.834,0x974752)
 parasol(-7.871,-.531,.871,teal)
 parasol(-9.879,8.531,1.079,0xa1514b)
 // 花钵、剑麻和几簇迎海的鹤望兰。
 function planter(x,z,r){
  post(x,z,ground-.171,ground+.356,r*.71,0x945d49,r,10,12)
  post(x,z,ground+.326,ground+.392,r*1.038,0xd3946b,r*1.038,10,12)
  post(x,z,ground+.391,ground+.398,r*.897,shade,r*.886,10,11)
  for(let i=0;i<19;i++){
   const a=i*2.399,u=i/19,h=r*(.837+1.584*u),ca=cos(a),sa=sin(a)
   const p=(v,w,y)=>[x+r*(v*ca-w*sa),ground+.398+h*y,z+r*(v*sa+w*ca)]
   const c=choice([0x2d6553,0x597348,0x5a8552,0x3d614c])
   for(let s of [-1,1]){
    const tip=p(1.626-u,.121,.712+.278*u)
    q(p(.118,0,0),p(.837,.21*s,.664),p(.919,.154*s,.804),p(.924,0,.921),c,7)
    tri(p(.924,0,.921),p(.919,.154*s,.804),tip,tone(c,1.1),7)
   }
   if(i%5===0)tri(p(.548,.16,.613),p(.529,-.204,.684),p(.743,0,1.299),0xe88f42,3)
  }
 }
 for(let [x,z] of [[-6.302,6.517],[-6.433,2.011],[-8.134,7.293],[-8.359,1.63],[6.312,.037],[6.482,5.285],[7.264,6.286],[9.909,6.31],[3.754,-4.867],[-3.754,-4.867],[-11.671,8.133],[6.647,9.274],[-9.128,-1.506]])planter(x,z,.238)
 // 由街角支杆吊起的两排串灯，弧垂按各段实际跨度计算。
 function garland(a,b,drop){
  const n=Math.ceil(hypot(...sub(a,b))/.448)
  const point=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-4*drop*t*(1-t),lerp(a[2],b[2],t)]
  for(let j=1;j<=n;j++){
   const p=point(j/n),[x,y,z]=p
   line(point((j-1)/n),p,.009,iron)
   if(j===n)continue
   post(x,z,y-.065,y,.014,iron)
   post(x,z,y-.114,y-.063,.029,champagne,.038,6,26)
   post(x,z,y-.135,y-.113,.015,champagne,.03,6,26)
  }
 }
 for(let s of [-1,1]){
  const a=[s*6.155,4.779,-1.417],b=[s*6.196,4.316,8.582]
  for(let v of [a,b]){
   post(v[0],v[2],ground-.039,v[1]+.051,.028,iron,.021)
   post(v[0],v[2],v[1],v[1]+.086,.036,brass,.021)
  }
  garland(a,b,.836)
  garland([s*4.719,5.719,-5.368],a,.468)
 }
 // 海侧低挡墙、踢脚灯及城市通往沙岸的小台阶。
 for(let s of [-1,1]){
  const x=s*4.155
  box(x,1.178,9.731,4.54,.223,.152,sand,12)
  for(let i=-2;i<=2;i++)box(x+i*.897,1.219,9.811,.221,.028,.026,amber,26)
 }
 for(let i=0;i<4;i++)box(0,1.179-i*.016,9.779+i*.186,3.739,.153,.19,ivory,12)
 // 立式招牌接墙的挑臂、边灯和屋顶压边，街道两边分别偏蓝绿和橙红。
 for(let [x,z,y,w,h,color,X,Z] of [
   [-6.327,-1.728,5.815,.643,4,pink,-7.046,-2.31],
   [5.816,-.806,5.819,.515,5,champagne,6.89,-1.42],
   [-8.559,5.691,4.401,.376,4,aqua,-9.244,5.691],
   [6.441,4.756,3.423,.314,3,pink,6.944,4.756]
 ]){
  const a=w*(h*1.412+.517)
  for(let s of [-1,1]){
   const v=y+s*(a*.5-.211)
   line([x,v,z-.076],[X,v,Z],.047,iron)
   line([x,v,z-.076],[X,v-.182,Z],.032,brass)
   box(x+s*w*.719,y,z,.018,a-.162,.027,color,26)
  }
 }
 for(let [x,z,w,l,y,hue] of [
   [-6.515,-11.655,4.74,4.539,12.314,amber],
   [9.775,-10.299,3.59,4.668,9.93,aqua],
   [-8.509,-5.527,3.655,6.625,8.882,amber],
   [8.818,-4.605,4.379,6.658,7.65,aqua],
   [-11.264,4.602,4.295,5.85,5.979,pink],
   [8.603,1.067,3.834,4.021,5.883,amber]
 ]){
  for(let s of [-1,1]){
   box(x,y-.223,z+s*(l/2+.068),w+.196,.076,.14,gilt,14)
   box(x,y-.23,z+s*(l/2+.152),w+.215,.032,.021,hue,26)
   box(x+s*(w/2+.067),y-.223,z,.144,.079,l+.193,brass,14)
   box(x+s*(w/2+.142),y-.23,z,.02,.032,l+.216,hue,26)
  }
 }
 // 西侧的爵士乐俱乐部有带玻璃格的双开门。唱片铺橱窗陈列三张黑胶。
 function record(f,x,y,v,r,label){
  const at=(a,w)=>f.p(x+w*cos(a),y+w*sin(a),v)
  for(let j=0;j<24;j++){
   const a=j*PI/12,b=(j+1)*PI/12
   q(at(a,r),at(b,r),at(b,r*.316),at(a,r*.316),j%12===2?0x4b4c5c:0x1c1e29,14)
   tri(at(a,r*.316),at(b,r*.316),at(0,0),label)
  }
  f.arc(x,y,v+.004,r*.884,.382,1.298,.007,gilt,14,8)
  f.arc(x,y,v+.004,r*.821,3.332,4.509,.007,slate,14,8)
  f.rect(x,y,v+.003,.018,.018,ivory,12)
 }
 const recordShop=facade(8.685,5.927)
 for(let j of [0,1,3]){
  const x=(j-1.5)*.7765
  recordShop.rect(x,2.025,.126,.52,.521,choice([mint,brick,ivory]))
  record(recordShop,x,2.032,.132,.226,[amber,lilac,aqua,pink][j])
 }
 for(let [x,z,col] of [[-7.46,-2.072,night],[8.13,-1.102,teal]]){
  const f=facade(x,z)
  f.block(0,2.01,.022,.953,1.515,.077,col,11)
  for(let s of [-1,1]){
   f.rect(.215*s,2.03,.066,.389,1.322,brass,14)
   f.rect(.216*s,2.008,.07,.352,1.255,shade,11)
   f.rect(.214*s,2.142,.079,.314,.794,0xcc9979,27)
   for(let j of [-1,1])f.rect(.216*s,2.123+j*.138,.086,.344,.021,brass,14)
   f.block(s*.06,1.911,.102,.022,.242,.042,gilt,14)
  }
 }
 // 咖啡桌旁的户外点单板与袖珍花箱。
 function sandwich(x,z,angle){
  const f=facade(x,z,angle)
  for(let s of [-1,1]){
   line(f.p(.238*s,1.269,.196),f.p(.238*s,2.011,-.008),.019,oak,11)
   line(f.p(.238*s,1.269,-.181),f.p(.238*s,2.011,.018),.019,oak,11)
  }
  f.block(0,1.677,0,.442,.605,.053,teal,11)
  for(let s of [-1,1])f.rect(0,1.672+s*.266,.036,.377,.012,brass,14)
  f.rect(0,1.882,.042,.189,.034,ivory)
  for(let j=0;j<6;j++){
   let h=1.793-j*.058
   f.rect(-.063,h,.04,.096+.097*rng(),.009,ivory)
   f.rect(.127,h,.04,.06,.009,ivory)
  }
 }
 sandwich(-8.432,6.926,PI*.5)
 sandwich(7.66,6.393,0)
 // 景观阳台和西立面的叶槽，越过栏杆保留海景。
 for(let [x,z,y,w] of [[-8.493,-1.596,4.363,1.528],[8.596,6.373,4.773,1.606],[-11.126,7.73,4.496,2.611]]){
  box(x,y,z,w,.176,.267,shade,11)
  box(x,y+.096,z,w+.044,.047,.286,brass,14)
  for(let j=0;j<55;j++){
   const X=x+(rng()-.5)*w,h=.117+rng()*.252,a=rng()*TAU,r=.118+.108*rng()
   const base=[X,y+.084,z+.03],ext=[X+r*cos(a),y+h,z+r*sin(a)]
   q(base,[X-.047,y+h*.749,z+.052],ext,[X+.052,y+h*.791,z+.093],choice([0x547341,0x537d61,0x376954]),7)
   if(j%4===0)tri(ext,[ext[0]+.048,ext[1]+.034,ext[2]],[ext[0]-.038,ext[1]+.046,ext[2]+.017],j%3?0xdc624b:0xf3b598,7)
  }
 }
 // 屋顶设备层。百叶、暖通风管与消防楼梯为高位视线保留尺度参照。
 for(let [x,z,y] of [[-1.755,-8.979,7.716],[1.602,-8.831,7.716],[-11.279,4.064,6.077],[8.227,-4.021,7.766],[-8.407,-6.974,8.992],[8.674,4.529,4.473]]){
  box(x,y+.131,z,1.294,.241,.721,steel,14)
  box(x,y+.259,z,1.159,.035,.574,slate,14)
  for(let i=0;i<9;i++)box(x-.514+i*.129,y+.282,z,.039,.02,.563,steel,14)
  line([x-.563,y+.153,z],[x-1.083,y+.153,z],.086,slate)
  post(x-1.075,z,y-.061,y+.151,.086,slate)
 }
 // 高处的阶梯顶饰，窗间墙以竖向凹槽收束。
 for(let [x,z,w,l,top,c] of [[-6.515,-11.655,3.286,3.322,15.084,amber],[9.775,-10.299,2.483,3.42,12.831,aqua]]){
  for(let j=-2;j<=2;j++){
   const k=.831-.143*abs(j),dx=x+j*.269
   box(dx,top+.737,z,.199,k*1.774,l*.734,teal,14)
   box(dx,top+.878,z+l*.369,.052,k*1.371,.024,c,26)
  }
  for(let s of [-1,1])for(let t of [-1,1]){
   const X=x+s*(w*.5-.097),Z=z+t*(l*.5-.077)
   box(X,top-1.001,Z,.184,3.071,.259,sand,12)
   box(X,top-1.008,Z+t*.14,.026,2.841,.027,c,26)
  }
 }
}


'use strict'
;(()=>{
const $=s=>document.getElementById(s),canvas=$('ocean'),layer=$('salt'),ctx=layer.getContext('2d')
const key='guixu.shores.v1'
let journal={}
try{journal=JSON.parse(localStorage.getItem(key))||{}}catch{}
function get(d){return journal[d.id]||{notes:[],archived:false}}
function activity(d){
 const v=get(d),now=Date.now()
 if(v.archived)return .018
 const weight=v.notes.reduce((n,j)=>n+exp(-max(0,now-j.t)/(18*86400000)),0)
 return v.notes.length?.095+.905*(1-exp(-weight*1.28)):d.heat
}
function persist(d,next){
 try{
  const clone=JSON.parse(localStorage.getItem(key)||'{}')
  clone[d.id]=next;localStorage.setItem(key,JSON.stringify(clone));journal=clone
  return true
 }catch{$('status').textContent='这次未能保存，请检查浏览器本地存储权限或剩余空间。';return false}
}
let W,H,aspect,ratio,quality=1,shot=0,mode=0,free=null,photo=false
const held=new Set()
function resize(){
 W=innerWidth;H=innerHeight;aspect=W/H
 ratio=quality===2?min(max(1.5,devicePixelRatio),3840/W,2160/H):quality===1?min(devicePixelRatio,2560/W,1600/H):min(1,1280/W,800/H)
 canvas.width=layer.width=max(2,floor(W*ratio));canvas.height=layer.height=max(2,floor(H*ratio))
 ctx.setTransform(ratio,0,0,ratio,0,0)
}
resize();addEventListener('resize',resize)

let time=0,epoch=.83,cycleShift=0,old=0
let yaw=0,look=0,pitch=0,tilt=0,zoom=1,targetZoom=1,view,drag=null,mouse=null
let current=null,trip=null,thread=null,quiet=false,sound=false,activeAudio,volume,low,selection=null
const wrap=r=>Math.atan2(sin(r),cos(r))
const preface=$('preface')
function readShore(){
 if(trip||preface.open||panel.open||!lobby.hidden)return
 drag=mouse=null
 preface.showModal()
}
$('emblem').onclick=$('guide').onclick=readShore
$('fold').onclick=()=>preface.close()
preface.addEventListener('click',e=>{
 const rect=preface.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)preface.close()
})
preface.addEventListener('close',()=>canvas.focus())
const rose=$('rose'),panel=$('journal'),lobby=$('lobby')

for(const [i,d] of lands.entries()){
 placeIsland(d,activity(d))
 const b=document.createElement('button')
 b.innerHTML='<b>0'+(i+1)+'</b>'+d.name;b.setAttribute('aria-label',d.name)
 b.onclick=()=>enter(d)
 rose.append(b);d.button=b
}
let draw,track,cars
const player=createListening(()=>{switchView(0);canvas.focus({preventScroll:true})})
const atlas=createAtlas(enter)
let glide=null,previousBeat=null,performanceTime=0,cityTint=0,citySun=.012
function listen(){
 if(current?.id!=='code'||trip||player.open)return
 player.show()
 if(!free&&(shot===0||shot===6)){
  const start=idlePose(current,yaw,pitch,zoom)
  switchView(1)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)glide={start,t:0}
 }
 canvas.focus({preventScroll:true})
}
$('listen').onclick=listen
let rain=0,overcast=0
function board(direct,initial=direct?6:0){
 if(!draw){
  try{({draw,track,cars}=oceanEngine(canvas))}
  catch(error){$('fail').hidden=false;console.error(error);return}
 }
 old=0;$('atlas').inert=false;document.body.dataset.scene='home'
 epoch=.83;cycleShift=0;cityTint=0;selection=null
 rain=Number(initial===5)
 switchView(initial)
 canvas.focus({preventScroll:true})
 if(sound)toggleAudio()
 updateSound()
}
$('atlas').inert=true
const opening=openingSequence(board)
function replay(){
 if(current||trip)return
 mouse=drag=null;held.clear()
 $('atlas').inert=true
 document.body.dataset.scene='opening'
 opening.replay();updateSound()
}
function closest(){
 if(selection)return selection
 return lands.reduce((a,b)=>abs(wrap(a.turn-yaw))<abs(wrap(b.turn-yaw))?a:b)
}
function focus(dir){
 if(current){look+=dir*.49;return}
 const i=lands.indexOf(closest())
 selection=lands[(i+dir+5)%5]
 canvas.focus({preventScroll:true})
}
function enter(d){
 if(current||trip||panel.open||preface.open||!lobby.hidden)return
 startTrip(d,false)
}
function back(){
 if(!current||trip||panel.open||!lobby.hidden)return
 startTrip(current,true)
}
function startTrip(d,returning){
 viewMenu.close();const start=returning?lead:parked()
 trip={d,returning,elapsed:0,len:11.8+d.route.len*.013,pose:free?freePose(0):idlePose(current,yaw,pitch,zoom),start,distance:returning?d.route.len:start}
 glide=null;player.leave()
 free=null;mode=0;$('angle').textContent='跟车 ﹀';$('pause').textContent='暂停';$('speed').textContent='1×';trip.speed=1;trip.paused=false
 trip.lastBeat=0;chime()
 drag=mouse=selection=null
 document.body.classList.add('away');$('desk').inert=true
 document.body.dataset.scene='train';updateSound()
 $('railHUD').hidden=false
 $('depart').textContent=returning?d.name:homeLand.name
 $('arrive').textContent=returning?homeLand.name:d.name
 $('progress').style.width='0'
 canvas.classList.remove('hit')
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)trip.skip=true
 canvas.focus({preventScroll:true})
}
$('skip').onclick=()=>{if(trip)trip.skip=true}
function arrivalUI(){
 shot=0;free=null;syncView()
 $('title').textContent=current?current.name:homeLand.name
 $('sub').textContent=current?'STATION   /   0'+(current.index+1):'GUIXU COAST'
 $('home').hidden=$('local').hidden=!current
 $('emblem').hidden=$('hint').hidden=rose.hidden=!!current
 $('theater').hidden=current?.id!=='film'
 $('listen').hidden=current?.id!=='code'
}
const angle=d=>d?[.286,-.303,.108,0,-.315][d.index]:0
const viewpoints=['海上长桥','临海站台','夏日花坡','灯塔岬','群岛全景','末班车后','末日班车'],localViews=['正面','鸟瞰','庭院','月台']
const cityViews=['海湾全景','星光舞池','台前听歌','街角咖啡','爵士长街','月台','空中俯瞰']
const viewsForIsland=()=>current?.id==='code'?cityViews:localViews
function parked(){return shot===1||shot===2?0:lead}
function syncView(){
 const name=free?'自由':(current?viewsForIsland():viewpoints)[shot]
 $('pointName').textContent=name
 $('point').setAttribute('aria-label','选择观景位置，当前'+name)
 updateSound()
 $('fly').classList.toggle('on',!!free)
 $('flyHelp').hidden=!free
}
function switchView(n){
 if(trip)return
 viewMenu.close()
 glide=null
 const count=current?viewsForIsland().length:viewpoints.length
 shot=(n+count)%count;free=null;zoom=targetZoom=1
 overcast=Number(!current&&shot===6)
 if(overcast)rain=0
 pitch=tilt=0;yaw=look=current&&shot!==3?angle(current):0
 if(!current&&cars)trainPose(cars,lands[2],parked())
 syncView()
}
const viewMenu=createSelector($('point'),$('views'),
 ()=>current?viewsForIsland():[...viewpoints,'重看序章'],()=>free?-1:shot,(i,name)=>{
 if(name==='重看序章'){replay();return}
 switchView(i);canvas.focus({preventScroll:true})
})
$('grade').onclick=()=>{
 quality=(quality+1)%3;$('grade').textContent=['流畅','高清','超清'][quality];resize()
}
function idlePose(d,a,p,z,index=shot){
 const orbit=(center,dist,az,height,ly=.39,lx=.706)=>{
  const v=az+a,h=max(.53,height+p*dist*.76)
  const eye=[center[0]-sin(v)*dist,h,center[2]+cos(v)*dist]
  const lens=max(ly,lx/aspect)/z
  return d?{eye:world(d,...eye),center:world(d,...center),lens}:{eye,center,lens}
 }
 if(!d){
  if(index===1)return orbit([5.48,2.328,-2.53],8.54,PI*.473,2.347,.403,.771)
  if(index===2)return orbit([-.5,2.15,0],15.28,-.887,2.58,.38,.761)
  if(index===3)return orbit([100,6.9,4],31,.966,6.25,.449,.65)
  if(index===5)return orbit([8.39,2.078,-2.396],5.024,1.39,2.24,.426,.773)
  if(index===6)return aspect<1
   ?orbit([40.7,3.78,0],23.7,1.1,5.67,.33,.534)
   :orbit([W<1050?39.1:39.9,3.86,0],26.6,1.046,5.08,.332,.599)
  if(index===4)return orbit([83,1,-103],242,0,139,.465,.824)
  return orbit([44,4.17,0],W<1140?33:30,1.082,6.229,.39,.723)
 }
 if(d.id==='code'){
  const from=(x,y,b,center,ly=.405,lx=.57)=>orbit(center,hypot(x-center[0],b-center[2]),Math.atan2(center[0]-x,b-center[2]),y,ly,lx)
  if(index===1)return from(0,2.30,9,[0,3.18,-4],.425,.508)
  if(index===2)return from(.17,2.367,.75,[.06,2.25,-3.36],.353,.619)
  if(index===3)return from(-7.83,1.919,6.46,[0,2.363,-3.89],.398,.524)
  if(index===4)return from(5.69,2.165,5.67,[0,3.48,-4.185])
  if(index===5)return orbit([12.12,2.22,10.21],8.334,.032,2.31,.444,.787)
  if(index===6)return orbit([0,2,0],38,.49,24,.435,.678)
  return from(1,6.4,26,[0,4.4,0],.415,.673)
 }
 if(index===1)return orbit([0,2,0],38,0,23,.436,.667)
 if(index===2)return orbit([-.66,3.27,-1.2],13.86,0,2.18,.44,.788)
 if(index===3)return orbit([12.12,2.22,10.21],8.334,.032,2.31,.444,.787)
 const dist=[27.24,24.82,23.41,26.36,24.82][d.index]
 return orbit([-.456,d.id==='novel'?4.395:3.46,0],dist,0,[5.28,4.37,5.18,5.6,5.474][d.index],.392,.677)
}
function freePose(dt){
 const speed=dt*(held.has('ShiftLeft')||held.has('ShiftRight')?35:7.6)
 const forward=(held.has('KeyW')-held.has('KeyS'))*speed,side=(held.has('KeyD')-held.has('KeyA'))*speed
 const eye=free.eye,a=free.a,b=free.b
 eye[0]+=sin(a)*forward+cos(a)*side
 eye[2]+=sin(a)*side-cos(a)*forward
 eye[1]=min(235,max(.424,eye[1]+(held.has('KeyE')-held.has('KeyQ'))*speed))
 const dir=[sin(a)*cos(b),sin(b),-cos(a)*cos(b)]
 return {eye:[...eye],center:eye.map((x,i)=>x+dir[i]*17),lens:free.lens}
}
function fly(){
 if(!view||trip)return
 glide=null
 if(free){free=null;syncView();return}
 free={eye:[...view.eye],a:Math.atan2(view.fw[0],-view.fw[2]),b:Math.asin(view.fw[1]),lens:view.lens[1]}
 syncView()
}
$('fly').onclick=fly
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',()=>held.clear())
function finishTrip(){
 const {d,returning}=trip
 current=returning?null:d
 chime()
 yaw=look=angle(current);pitch=tilt=0;zoom=targetZoom=1
 if(returning){
  const record=get(d),last=record.notes[0]
  if(last&&last.t>(record.received||0)){
   thread={start:time,from:d}
   persist(d,{...record,received:last.t})
  }
  // 列车回到主站之后才移动海岛，路基与终点站同步更新。
  for(const k of lands){
   let next=activity(k)
   if(abs(next-k.energy)>.0001){placeIsland(k,next);track(k)}
  }
 }
 railMenu.close();trip=null;document.body.classList.remove('away');$('desk').inert=false
 $('railHUD').hidden=true
 document.body.dataset.scene=current?.id||'home'
 arrivalUI();canvas.focus({preventScroll:true})
}
function blend(a,b,u){
 return {eye:mix3(a.eye,b.eye,u),center:mix3(a.center,b.center,u),lens:lerp(a.lens,b.lens,u)}
}
function pose(dt){
 if(free)return freePose(dt)
 if(!trip){
  const k=1-exp(-dt*(drag?20:6.5))
  yaw=lerp(yaw,look,k);pitch=lerp(pitch,tilt,k);zoom=lerp(zoom,targetZoom,k)
  const target=idlePose(current,yaw,pitch,zoom)
  if(glide){
   glide.t+=dt
   const t=smooth(0,1.72,glide.t),o=blend(glide.start,target,t)
   o.eye[1]+=.58*sin(t*PI)
   if(t===1)glide=null
   return o
  }
  return target
 }
 const {d,returning,start}=trip,{len,sample}=d.route
 if(!trip.paused)trip.elapsed+=dt*trip.speed
 const u=trip.skip?1:sat(trip.elapsed/trip.len)
 const fraction=smooth(.039,.955,u)
 const s=trip.distance=start+(len-start)*(returning?1-fraction:fraction)
 if(!trip.paused&&abs(s-trip.lastBeat)>4.3){trip.lastBeat=s;clatter(sin(u*PI))}
 trainPose(cars,d,s)
 $('progress').style.width=(fraction*100)+'%'
 const target=returning?null:d
 const end=idlePose(target,angle(target),0,1,0)
 if(u>=1){finishTrip();return end}
 const {p,f,side}=sample(s),dir=returning?-1:1
 // 偏离车身的横向距离随车程展开，临近站台时向前望。
 const arc=sin(u*PI)
 const offset=(along,lateral,height)=>[p[0]+f[0]*along+side[0]*lateral,p[1]+height,p[2]+f[2]*along+side[2]*lateral]
 const endZone=smooth(.765,.944,s/len)
 let eye=offset(-24+arc*8,15.2+arc*8,5.11+arc*6.4+endZone*5)
 let center=offset(2,0,1.74)
 if(mode===1){
  eye=offset(-18,13,1.21+endZone*4.9);center=offset(-2,0,1.25)
 }else if(mode===2){
  eye=offset(dir*13.48,0,1.72)
  const point=d.route.point(s+dir*29)
  center=[point[0],point[1]+1.56,point[2]]
 }else if(mode===3){
  eye=offset(18,24,29);center=offset(1,0,1.32)
 }
 const gap=hypot(eye[0]-101,eye[2]-3)
 if(gap<14&&mode!==2)eye[1]=max(eye[1],(1-smooth(3,14,gap))*19+4)
 const close={eye,center,lens:max(.367,.693/aspect)}
 const join=(a,b,t)=>{
  const o=blend(a,b,t)
  o.eye[1]+=sin(PI*t)*max(0,(hypot(...sub(a.eye,b.eye))-17)*.46)
  return o
 }
 const front=join(trip.pose,close,smooth(0,.179,u))
 return join(front,end,smooth(.797,1,u))
}
const railNames=['跟车','临水','前窗','航拍']
function setMode(i){mode=i;railMenu.close();$('angle').textContent=railNames[mode]+' ﹀';canvas.focus({preventScroll:true})}
const railMenu=createSelector($('angle'),$('railViews'),()=>railNames,()=>mode,setMode)
$('pause').onclick=()=>{if(trip){trip.paused=!trip.paused;$('pause').textContent=trip.paused?'继续':'暂停'}}
$('speed').onclick=()=>{if(trip){trip.speed=trip.speed===1?2:trip.speed===2?.5:1;$('speed').textContent=trip.speed+'×'}}
function camera(dt){
 const {eye,center,lens}=pose(dt)
 const fw=norm(sub(center,eye)),rt=norm(cross(fw,[0,1,0])),up=cross(rt,fw)
 const inCity=!trip&&current?.id==='code'
 const wet=inCity?player.weather===2:!trip&&!current&&shot===5
 const nearCity=trip?.d.id==='code'?(trip.returning?1-smooth(0,.26,trip.elapsed/trip.len):smooth(.69,.97,trip.elapsed/trip.len)):Number(inCity)
 cityTint=lerp(cityTint,nearCity,1-exp(-dt*4.1))
 citySun=lerp(citySun,[.86,-.049,-.36,-.71][player.weather],1-exp(-dt*2.84))
 const beat=player.rhythm()
 // 切曲、暂停和拖动进度时保持舞伴的站位连续。
 performanceTime+=beat!=null&&previousBeat!=null&&beat>=previousBeat&&beat-previousBeat<1.1?beat-previousBeat:dt*.82
 previousBeat=beat
 rain=lerp(rain,wet?1:0,1-exp(-dt*3.7))
 if(trip||current)overcast*=exp(-dt*2.45)
 document.body.classList.toggle('raining',rain>.42)
 const sunH=lerp(sin(epoch),citySun,cityTint)
 const dusk=exp(-pow(abs(sunH)/.315,2))
 const day=lerp(lerp(smooth(-.33,.353,sunH),.254,rain),.48,overcast)
 const solar=norm([-.418,.038+.286*abs(sunH),-1])
 const keyLight=norm([-.558+.14*cos(epoch),.556+.644*abs(sunH),.641])
 const lightX=norm(cross([0,1,0],keyLight)),lightY=cross(keyLight,lightX)
 const water=.036+.046*sin(time*.159)+.016*cos(time*.24)
 const glow=1.07+.053*sin(time*5)+(thread?exp(-((time-thread.start-3.07)**2)*7)*1.48:0)
 return {fw,rt,up,eye,lens:[lens*aspect,lens],time,performanceTime,day,dusk:dusk*(1-rain)*(1-overcast),rain,overcast,water,glow,solar,keyLight,lightX,lightY,lantern:world({origin:[100,0,4],turn:1.02},1.15,15.35,-.8),focus:center,res:[canvas.width,canvas.height]}
}
function project(p){
 const delta=sub(p,view.eye),z=dot(delta,view.fw)
 if(z<.01)return null
 return {x:W*(.5+.5*dot(delta,view.rt)/(z*view.lens[0])),y:H*(.5-.5*dot(delta,view.up)/(z*view.lens[1])),scale:H*.5/(z*view.lens[1])}
}
function at(d){return project([d.origin[0],.04,d.origin[2]])}

function hit(x,y){
 if(trip||!view||preface.open||panel.open||!lobby.hidden)return
 if(current){
  if(current.id==='film'||(current.id==='code'&&!player.open)){
   const {fw,rt,up,lens,eye}=view
   const ray=fw.map((v,i)=>v+rt[i]*(2*x/W-1)*lens[0]+up[i]*(1-2*y/H)*lens[1])
   const local=sub(eye,current.origin)
   for(const a of [ray,local]){const [x,,z]=a;a[0]=x*cos(current.turn)+z*sin(current.turn);a[2]=z*cos(current.turn)-x*sin(current.turn)}
   const u=(-2.2-local[2])/ray[2]
   if(current.id==='code'){
    const square=(1.265-local[1])/ray[1]
    if(square>0&&abs(local[0]+square*ray[0])<5.25&&abs(local[2]+square*ray[2]-3.35)<5.4)return current
    if(ray[2]<0&&u>0&&abs(local[0]+u*ray[0])<4.9&&abs(local[1]+u*ray[1]-4.6)<3.45)return current
    return
   }
   if(ray[2]<0&&u>0&&abs(local[0]+u*ray[0])<4&&abs(local[1]+u*ray[1]-4.8)<2.25)return current
  }
  return
 }
 const w=project(view.lantern)
 if(w&&abs(x-w.x)<w.scale*1.39&&abs(y-w.y-w.scale*1.99)<w.scale*3.79)return homeLand
 for(let d of lands){
  const p=at(d);if(!p)continue
  const width=max(23,p.scale*d.r*.95)
  if(((x-p.x)/width)**2+((y-p.y+width*.186)/((shot===4?.67:.435)*width))**2<1)return d
 }
}
function shade(x,y,r,r2,c){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r2)
 let g=ctx.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,c);g.addColorStop(.35,c.slice(0,7)+'25');g.addColorStop(1,c.slice(0,7)+'00')
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function aura(x,y,r,light,power){
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=sat(power)
 shade(x,y,r,r,light+'95');shade(x,y,r*.24,r*.24,light+'db');ctx.restore()
}
function trace(p,q,k){
 let x=lerp(p.x,q.x,k),y=lerp(p.y,q.y,k)-sin(k*PI)*H*.106
 return [x+sin(k*TAU)*H*.024,y+sin(k*TAU*2)*H*.008]
}
function details(){
 // 逆光的海鸟从远处掠过，跨过天际线后自然离开视野
 if(view.day>.19&&rain<.38){
  ctx.save()
  ctx.globalAlpha=sat((view.day-.19)*1.32)*.76
  ctx.strokeStyle='#27363c';ctx.lineCap='round'
  for(let j=0;j<6;j++){
    let a=-.409+time*.024-j*.039,x=93*sin(a),y=11.1+1.28*sin(time*.76+j*1.85)+j*.476,z=-93*cos(a)
    let s=project([x,y,z])
    if(!s||s.x<0||s.x>W)continue
    const w=s.scale*(.61+.19*sin(j)),k=w*(.23+.37*cos(time*3.66+j*13.28))
    ctx.lineWidth=max(.69,.177*w)
    ctx.beginPath();ctx.moveTo(s.x-w,s.y-k);ctx.quadraticCurveTo(s.x-w*.4,s.y-k*.86-1.1,s.x,s.y)
    ctx.quadraticCurveTo(s.x+w*.41,s.y-k-1.7,s.x+w,s.y-k*1.12);ctx.stroke()
  }
  ctx.restore()
 }
 if(current?.id==='code'&&!trip&&!free&&view.day<.82&&shot!==2){
  const lights=[[-6.111,3.96,-.279],[6.204,3.96,-.201],[-6.366,3.96,7.49],[6.299,3.96,6.148],[-4.779,3.49,-4.816],[4.779,3.49,-4.816]]
  for(const pos of lights){
   const p=project(world(current,...pos))
   if(p&&p.scale<H*.31&&p.x>0&&p.x<W&&p.y>0&&p.y<H)aura(p.x,p.y,p.scale*.84,'#ffa13d',(.82-view.day)*.67)
  }
 }
 if(overcast>.01&&!trip&&!current&&!free){
  const {origin:[x,y,z],incline:i}=cars[0]
  const dx=-4.348*cos(i)-.758*sin(i),dy=-4.348*sin(i)+.758*cos(i)
  if(view.eye[0]<x+dx)for(const s of [-1,1]){
   const p=project([x+dx,y+dy,z+s*.412])
   if(p)aura(p.x,p.y,min(61,p.scale*.487),'#ffab49',.81)
  }
 }
 const l=project(view.lantern)
 if(!current&&!trip&&l&&l.scale<H*1.38&&rain<.7){
  aura(l.x,l.y,min(310,l.scale*1.61),'#ff9421',.69*view.glow)
  shade(l.x,l.y,l.scale*.397,l.scale*.37,'#fff8d5ed')
  if(thread){
    let p=at(thread.from)||{x:sin(thread.from.angle)>0?W:0,y:H*.411},k=(time-thread.start)/3.07
    if(p.x<0||p.x>W){p.x=p.x<0?0:W;p.y=H*.42}
    if(p&&k>=0&&k<1.37){
     ctx.save();ctx.globalCompositeOperation='lighter'
     for(let i=1;i<90;i++){
      let t=k-i*.004
      if(t<=0||t>=1)continue
      let [x,y]=trace(p,l,t)
      ctx.globalAlpha=(1-i/90)**2
      ctx.fillStyle='#ffd997';ctx.beginPath();ctx.arc(x,y,1.52-i*.012,0,TAU);ctx.fill()
     }
     if(k<1)aura(...trace(p,l,k),26,'#f6c584',.73)
     ctx.restore()
    }
    if(k>1.38)thread=null
  }
 }

 if(trip)return
 const choice=mouse?hit(...mouse):null
 canvas.classList.toggle('hit',!!choice)
 if(current)return
 const mapped=shot===4&&!free&&aspect>1.14
 rose.classList.toggle("mapped",mapped)
 for(const d of lands){
  const marker=mapped&&at(d)
  if(marker){d.button.style.left=min(W-90,max(90,marker.x))+"px";d.button.style.top=min(H-44,max(78,marker.y-45))+"px"}
  else{d.button.style.left="";d.button.style.top=""}
  d.button.classList.toggle('near',choice===d||selection===d)
  d.button.classList.toggle('stored',!!get(d).archived)
 }
}
function showNotes(){
 if(!current||trip)return
 const v=get(current)
 panel.dataset.island=current.id
 $('heading').textContent=current.name
 $('intro').textContent=current.words
 $('archive').textContent=v.archived?'重新点亮':'暂时封存'
 $('entries').replaceChildren()
 for(const entry of v.notes){
  let row=document.createElement('article'),date=document.createElement('time'),p=document.createElement('p')
  p.textContent=entry.text;date.textContent=new Date(entry.t).toLocaleString('zh-CN',{hour12:false})
  row.append(date,p);$('entries').append(row)
 }
 if(!panel.open){$('status').textContent='';panel.showModal()}
}
$('close').onclick=()=>panel.close()
const drafts={}
panel.addEventListener('close',()=>{drafts[panel.dataset.island]=$('note').value;$('note').value='';canvas.focus()})
panel.addEventListener('click',e=>{if(e.clientX<panel.getBoundingClientRect().left)panel.close()})
$('write').onclick=()=>{$('note').value=drafts[current.id]||'';showNotes()}
$('archive').onclick=()=>{
 const v=get(current)
 if(persist(current,{...v,archived:!v.archived})){
   showNotes();$('status').textContent=v.archived?'岛上的灯重新亮了。':'回到主岛后，这座岛会漂远一些，手记仍会保留。'
 }
}
$('form').onsubmit=e=>{
 e.preventDefault()
 const text=$('note').value.trim()
 if(!text)return
 const entry={text,t:Date.now()}
 if(persist(current,{archived:false,notes:[entry,...get(current).notes]})){
   $('note').value='';showNotes();$('status').textContent='已留在岛上，回程时光会抵达岸边。'
 }
}

let theaterFrame
function cinema(){
 if(current?.id!=='film'||trip||!lobby.hidden)return
 lobby.hidden=false;$('desk').inert=true;canvas.inert=true;$('atlas').inert=true
 theaterFrame=document.createElement('iframe')
 theaterFrame.title='静谧放映室'
 theaterFrame.allow='autoplay *; fullscreen *; picture-in-picture *'
 theaterFrame.onload=()=>theaterFrame?.focus({preventScroll:true})
 attachPage(theaterFrame,'embedded-cinema','cinema-room/index.html')
 lobby.replaceChildren(theaterFrame);held.clear();updateSound()
}
function leaveCinema(){
 if(lobby.hidden)return
 lobby.replaceChildren();theaterFrame=null;lobby.hidden=true
 $('desk').inert=false;canvas.inert=false;$('atlas').inert=false
 canvas.focus({preventScroll:true});old=performance.now();updateSound()
}
window.addEventListener('message',e=>{
 if(theaterFrame&&e.source===theaterFrame.contentWindow&&e.data?.type==='guixu:leave-cinema')leaveCinema()
})
$('theater').onclick=cinema
$('home').onclick=back
function chime(){
 if(!sound||!activeAudio)return
 for(let j of [0,1]){
  const osc=activeAudio.createOscillator(),g=activeAudio.createGain(),t=activeAudio.currentTime+j*.19
  osc.frequency.value=j?784:587.33;osc.connect(g).connect(volume)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+1.01)
  osc.start(t);osc.stop(t+1.1)
 }
}
function clatter(power){
 if(!sound||!activeAudio||power<.16)return
 const t=activeAudio.currentTime
 for(let k of [0,.072]){
  const osc=activeAudio.createOscillator(),g=activeAudio.createGain()
  osc.type='triangle';osc.connect(g).connect(volume)
  osc.frequency.setValueAtTime(142,t+k);osc.frequency.exponentialRampToValueAtTime(53,t+k+.071)
  g.gain.setValueAtTime(.492*power,t+k);g.gain.exponentialRampToValueAtTime(.001,t+k+.082)
  osc.start(t+k);osc.stop(t+k+.1)
 }
}
function updateSound(){
 const audible=!opening.active&&sound&&lobby.hidden&&!document.hidden
 if(!activeAudio)return
 volume.gain.setTargetAtTime(audible ? .103 : 0,activeAudio.currentTime,.28)
}
function toggleAudio(){
 if(!window.AudioContext)return
 if(!activeAudio){
   activeAudio=new AudioContext()
   const ac=activeAudio,s=ac.createBufferSource(),b=ac.createBuffer(2,ac.sampleRate*7,ac.sampleRate)
   for(let c=0;c<2;c++){
    let v=b.getChannelData(c)
    for(let i=0;i<v.length;i++)v[i]=sym()
   }
   s.buffer=b;s.loop=true
   volume=ac.createGain();volume.gain.value=0
   low=ac.createBiquadFilter();low.type='lowpass';low.Q.value=.63
   s.connect(low).connect(volume).connect(ac.destination);s.start()
 }
 activeAudio.resume().catch(()=>{});sound=!sound
 $('mute').style.display=sound?'none':'';$('sound').setAttribute('aria-pressed',String(sound));updateSound()
}
$('sound').onclick=toggleAudio
function changeSun(){
 if(current?.id==='code'&&!trip){player.cycle();return}
 const times=[.94,PI,PI*1.5,TAU-.02]
 let delta=times.map(t=>(t-(epoch+cycleShift)%TAU+TAU)%TAU).filter(u=>u>.14)
 cycleShift+=min(...delta)
}
function full(){
 const action=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()
 action?.catch(()=>{})
}
$('fullscreen').onclick=full
$('cycle').onclick=changeSun
canvas.onpointerdown=e=>{
 if(trip||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,yaw:free?free.a:yaw,pitch:free?free.b:pitch,id:e.pointerId,moved:false}
}
canvas.onpointermove=e=>{
 if(trip)return
 mouse=[e.clientX,e.clientY]
 if(!drag||e.pointerId!==drag.id)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(hypot(dx,dy)>4)drag.moved=true
 if(!drag.moved)return
 mouse=null
 selection=null
 if(free){free.a=drag.yaw-dx/H*1.61;free.b=max(-1.48,min(1.48,drag.pitch+dy/H*1.36));return}
 look=drag.yaw-dx/H*1.81
 tilt=max(current?-.31:-.29,min(.56,drag.pitch+dy/H*.88))
}
canvas.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 const choice=drag.moved?null:hit(e.clientX,e.clientY)
 drag=null
 if(choice===homeLand)readShore();else if(choice){if(current?.id==='code')listen();else if(current)cinema();else enter(choice)}
}
canvas.onpointercancel=()=>drag=null
canvas.onpointerleave=()=>mouse=null
canvas.addEventListener('wheel',e=>{
 if(free){free.lens=max(.16,min(1.22,free.lens*exp(.00084*e.deltaY)));return}
 if(!trip)targetZoom=min(2.15,max(.85,targetZoom*exp(-e.deltaY*.00086)))
},{passive:true})
let hideClock
function revealRestore(){
 if(!quiet)return
 $('restoreUI').classList.add('awake')
 clearTimeout(hideClock)
 hideClock=setTimeout(()=>$('restoreUI').classList.remove('awake'),2100)
}
function toggleInterface(){
 viewMenu.close();railMenu.close()
 quiet=!quiet
 document.body.classList.toggle('quiet',quiet)
 $('restoreUI').hidden=!quiet
 $('railHUD').inert=quiet
 if(quiet)revealRestore()
 canvas.focus({preventScroll:true})
}
$('hideUI').onclick=$('restoreUI').onclick=toggleInterface
window.addEventListener('pointermove',revealRestore,{passive:true})
window.addEventListener('pointerdown',revealRestore,{passive:true})
window.addEventListener('keydown',e=>{
 if(opening.active||!draw||e.ctrlKey||e.altKey||e.metaKey||panel.open||preface.open)return
 if(!lobby.hidden){if(e.key==='Escape')leaveCinema();return}
 if(player.open){
  if(e.key==='Escape'&&!quiet&&player.escape()){e.preventDefault();return}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)player.toggle();return}
  if(e.target.closest('#player')&&['ArrowLeft','ArrowRight','Enter','Home','End'].includes(e.key))return
 }
 if(e.code==='KeyN'&&!e.repeat){atlas.toggle();return}
 if(e.code==='KeyP'){photo=true;return}
 if(e.code==='KeyH'&&!e.repeat){toggleInterface();return}
 if(e.code==='KeyM'&&!e.repeat){toggleAudio();return}
 if(e.code==='KeyT'&&!e.repeat){changeSun();return}
 if(trip){
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)$('pause').click()}
  if(e.code==='KeyV'&&!e.repeat)setMode((mode+1)%4)
  if(['Enter','Escape'].includes(e.code)){e.preventDefault();trip.skip=true}
  return
 }
 held.add(e.code)
 if(e.code==='KeyG'&&!e.repeat)fly()
 if(e.code==='KeyV'&&!e.repeat)switchView(shot+1)
 if(e.key==='Escape'){if(free){fly();return}if(quiet)toggleInterface();else back()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();focus(e.code==='ArrowLeft'?-1:1)}
 if(e.repeat)return
 if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){
  if(current){if(current.id==='film')cinema();else if(current.id==='code')listen();else showNotes()}
  else enter(closest())
 }
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!current){e.preventDefault();readShore()}

 if(e.code==='KeyF')full()
 if(e.code==='Home'){selection=null;switchView(0)}
})

function animate(stamp){
 requestAnimationFrame(animate)
 if(opening.active||!draw||!lobby.hidden||document.hidden||stamp-old<1000/(trip||drag?60:32)-.85)return
 const dt=old?min(.6,(stamp-old)/1000):.033;old=stamp
 time+=dt
 const inc=cycleShift*(1-exp(-dt*1.46))
 cycleShift-=inc;epoch+=dt*TAU/330+inc
 view=camera(dt)
 atlas.update({view,current,trip,free,shot,cars,quiet,selection})
 draw(view,!!trip||!!free||!!drag)
 if(photo){
  photo=false
  canvas.toBlob(blob=>{
   if(!blob)return
   const a=document.createElement('a');a.href=URL.createObjectURL(blob)
   a.download='归墟之岸-'+Date.now()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),12000)
  })
 }
 ctx.clearRect(0,0,W,H)
 details()
 if(rain>.01){
  drawRain(ctx,view,W,H)
  const p=project([6.261,1.818,-3.212]);if(!current&&p&&p.scale<2*H&&!free)aura(p.x,p.y,p.scale*.48,'#ff963b',rain*.448)
 }
 if(activeAudio&&sound){
  const speed=trip&&!trip.paused?sin(PI*sat(trip.elapsed/trip.len)):0
  low.frequency.setTargetAtTime(563+rain*1250+177*sin(time*.698)+68*sin(time*1.72)+speed*(302+187*sin(trip?.distance*5||0)),activeAudio.currentTime,.085)
 }
}
document.addEventListener('visibilitychange',()=>{old=performance.now();updateSound()})
window.addEventListener('storage',e=>{
 if(e.key!==key)return
 try{journal=JSON.parse(e.newValue||'{}')||{}}catch{return}
 if(panel.open)showNotes()
 if(!trip&&!current)for(let d of lands){placeIsland(d,activity(d));if(track)track(d)}
})
document.body.dataset.scene='opening'
requestAnimationFrame(animate)
})()

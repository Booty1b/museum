'use strict'
// 北向上。横轴为世界 X，纵轴为 Z，图中路径和车厢共用 rail.js 的弧长参数。
function createAtlas(onEnter){
 const id='guixu.atlas.hidden',byId=name=>document.getElementById(name)
 const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
 const mapIcon=icon('M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17')
 const expand=icon('M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6')
 const shrink=icon('M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6')
 const button=(cls,title,svg)=>'<button type="button" class="atlas-'+cls+'" title="'+title+'" aria-label="'+title+'">'+svg+'</button>'
 const root=document.createElement('aside')
 root.id='atlas';root.setAttribute('aria-label','群岛海图')
 root.innerHTML=button('open','显示海图 · N',mapIcon)+
 '<section class="atlas-card"><div class="atlas-bar"><span class="atlas-name">'+mapIcon+'群岛海图</span>'+
 button('out','缩小比例',icon('M5 12h14'))+button('in','放大比例',icon('M5 12h14M12 5v14'))+
 button('expand','展开海图',expand)+button('fold','隐藏海图 · N',icon('M5 9l7 7 7-7'))+
 '</div><div class="atlas-plot"><canvas aria-hidden="true"></canvas>'+
 button('reset','恢复全图',icon('M3 12h5m8 0h5M12 3v5m0 8v5M19 12a7 7 0 1 0-14 0 7 7 0 1 0 14 0'))+
 '</div><div class="atlas-readout"><span class="atlas-location"></span><span class="atlas-coord"></span><span class="atlas-bearing"></span><span class="atlas-percent"></span></div>'+
 '<div class="atlas-key"><span class="atlas-view-icon">'+icon('M12 3 4 21l8-5 8 5z')+'视点</span><span class="atlas-train-icon">'+icon('M5 4h14v13H5z M5 12h14M8 17l-3 4m11-4 3 4')+'列车</span><span class="atlas-help"></span></div>'+
 '<div class="atlas-progress"></div></section>'
 const el=name=>root.querySelector('.atlas-'+name),plot=el('plot'),canvas=plot.querySelector('canvas'),ctx=canvas.getContext('2d')
 const card=el('card'),open=el('open'),fold=el('fold'),larger=el('expand'),plus=el('in'),minus=el('out'),reset=el('reset')
 const where=el('location'),bearing=el('bearing'),pct=el('percent'),line=el('progress'),coords=el('coord'),help=el('help')
 let hidden=matchMedia('(max-width:600px),(max-height:485px)').matches
 try{const saved=localStorage.getItem(id);if(saved!==null)hidden=saved==='1'}catch{}
 let state,large=false,level=0,hover=null,dirty=true,layout=true,signature=''
 let width=0,height=0,scale=1,center=[0,0]
 const cape={id:'cape',name:'灯塔岬',origin:[100,0,4],r:11,turn:1.02}
 const places=[homeLand,...lands,cape]
 const ports=lands.map(d=>{
  const b=document.createElement('button')
  b.type='button';b.className='atlas-port';b.title='乘车前往'+d.name;b.setAttribute('aria-label',b.title)
  b.onclick=()=>{
   if(state&&!state.current&&!state.trip&&!state.quiet&&!hidden){
    hover=null
    if(large)setLarge(false)
    onEnter(d)
   }
  }
  b.onpointerenter=b.onfocus=()=>{hover=d;dirty=true}
  b.onpointerleave=b.onblur=()=>{if(hover===d){hover=null;dirty=true}}
  plot.insertBefore(b,reset)
  return b
 })
 const txt=(node,text)=>{if(node.textContent!==text)node.textContent=text}
 function dock(){
  // 以实际占用的矩形避让站点栏、手记或列车控件。
  const base=Math.max(10,innerHeight*.045)
  const box=root.getBoundingClientRect()
  let edge=base
  for(let ctrl of [byId('rose'),byId('local'),byId('player'),byId('railHUD')]){
   if(!ctrl||ctrl.hidden||ctrl.classList.contains('mapped')||getComputedStyle(ctrl).visibility==='hidden')continue
   const r=ctrl.getBoundingClientRect()
   if(r.width&&r.left<box.right+12)edge=Math.max(edge,innerHeight-r.top+12)
  }
  root.style.bottom='max('+edge+'px,env(safe-area-inset-bottom,0px) + 10px)'
  width=canvas.clientWidth;height=canvas.clientHeight
  const ratio=Math.min(3,Math.max(1.5,devicePixelRatio))
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
  if(width&&height)ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
  dirty=true;layout=false
 }
 function refresh(){layout=true;if(state)update(state)}
 function show(){
  card.hidden=hidden;open.hidden=!hidden;hover=null
  if(hidden)dock()
  else refresh()
 }
 function toggle(){
  const focused=root.contains(document.activeElement)
  hidden=!hidden
  try{localStorage.setItem(id,hidden?'1':'0')}catch{}
  show()
  if(focused)(hidden?open:fold).focus({preventScroll:true})
 }
 function setLarge(value){
  large=value;root.classList.toggle('is-large',large)
  larger.innerHTML=large?shrink:expand;larger.title=large?'缩回小图':'展开海图'
  larger.setAttribute('aria-label',larger.title);larger.setAttribute('aria-expanded',String(large))
  refresh()
 }
 function zoom(n){
  level=Math.max(0,Math.min(4,n));plus.disabled=level===4;minus.disabled=reset.hidden=level===0
  hover=null;dirty=true
  if(state)update(state)
 }
 open.onclick=fold.onclick=toggle
 larger.onclick=()=>setLarge(!large)
 plus.onclick=()=>zoom(level+1);minus.onclick=()=>zoom(level-1);reset.onclick=()=>zoom(0)
 plot.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return
  e.preventDefault()
  if(e.deltaY)zoom(level+Math.sign(-e.deltaY))
 },{passive:false})
 root.onkeydown=e=>{
  if(e.key==='Enter'||e.code==='Space')e.stopPropagation()
  if(e.key==='Escape'&&large){e.stopPropagation();setLarge(false)}
 }
 document.body.append(root)
 show();zoom(0)
 addEventListener('resize',refresh)
 const observer=new ResizeObserver(refresh)
 for(let item of [card,byId('rose'),byId('local'),byId('player'),byId('railHUD')])if(item)observer.observe(item)
 // 在静态视角下缓存投影，只在目标、方位、列车或布局发生变化时重绘。
 const cache=new WeakMap()
 function routePoints(route){
  if(!cache.has(route))cache.set(route,Array.from({length:109},(_,i)=>route.point(route.len*i/108)))
  return cache.get(route)
 }
 function map(p){return [width*.5+(p[0]-center[0])*scale,height*.5+(p[2]-center[1])*scale]}
 function stroke(path,color,w=1,fill=''){
  if(fill){ctx.fillStyle=fill;ctx.fill(path)}
  if(color){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke(path)}
 }
 function circle(x,y,r,color,w,fill){
  const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);stroke(p,color,w,fill)
 }
 function label(text,x,y,color,size,align='center'){
  ctx.font=size+'px "Microsoft YaHei",sans-serif'
  ctx.textAlign=align;ctx.textBaseline='middle'
  ctx.lineWidth=2.6;ctx.strokeStyle='#0b3045ce';ctx.strokeText(text,x,y)
  ctx.fillStyle=color;ctx.fillText(text,x,y)
 }
 function chartBase(){
  // 保持网格锚定在世界原点，飞行时可以目测位移。
  const [x,y]=map(homeLand.origin),gap=(scale>1.8?10:scale>.85?25:50)*scale
  let grid=new Path2D()
  for(let i=x%gap;i<width;i+=gap){grid.moveTo(i,0);grid.lineTo(i,height)}
  for(let j=y%gap;j<height;j+=gap){grid.moveTo(0,j);grid.lineTo(width,j)}
  stroke(grid,'#c3eded19',.7)
  for(const d of places){
   const [cx,cy]=map(d.origin),r=d.r*scale*.89
   if(cx< -r*2||cx>width+r*2||cy< -r*2||cy>height+r*2)continue
   const phase=1.472*(d.index||0)+.214
   ctx.save();ctx.translate(cx,cy);ctx.rotate(d.turn||0)
   for(let layer of [2,1,0]){
    const p=new Path2D()
    for(let i=0;i<=64;i++){
     const a=i*Math.PI/32
     const rim=1+.075*Math.sin(3*a+phase)+.046*Math.cos(a*5+phase)+.035*Math.sin(9*a+phase)+.019*Math.sin(17*a)
     const radius=r*(rim+layer*.32)
     p.lineTo(Math.cos(a)*radius,Math.sin(a)*radius*(d===homeLand?.882:.935))
    }
    p.closePath()
    stroke(p,layer?'#86d7cf4b':'#d6ebce',layer?.65:.95,layer?'#53c7c51d':'#709f8d')
   }
   ctx.restore()
  }
  const needle=new Path2D('M12 16 L8 28 L12 25 L16 28Z')
  stroke(needle,'#d5eff0ad',.7,'#d5eff09e')
  label('N',12,9,'#d5eff0',9)
  if(large&&level===0){
   const meters=scale>.7?100:200,len=meters*scale/2
   const bar=new Path2D()
   bar.moveTo(width-14-len,height-10);bar.lineTo(width-10-len,height-7);bar.lineTo(width-14,height-7);bar.lineTo(width-14,height-10)
   stroke(bar,'#dfefefbd',1.2)
   label(meters+' m',width-14-len/2,height-17,'#c5e7e9',10)
  }
 }
 function route(d,start,end,c,w,dashed=false){
  const path=new Path2D(),curve=d.route
  const pts=routePoints(curve)
  path.moveTo(...map(curve.point(start*curve.len)))
  for(let i=Math.floor(start*108)+1;i<end*108;i++)path.lineTo(...map(pts[i]))
  path.lineTo(...map(curve.point(end*curve.len)))
  if(dashed)ctx.setLineDash([3,3])
  stroke(path,c,w);ctx.setLineDash([])
 }
 function drawPlaces(target,canGo){
  const font=large&&width>320?13:11,occupied=[]
  // 逐个放置标签，避免相邻岛名、边框和地标重叠。
  for(let d of places){
   const [x,y]=map(d.origin),lit=d===target
   const b=ports[d.index],r=d.r*scale*.89
   if(b&&!canGo)b.hidden=true
   if(x<0||x>width||y<0||y>height){
    if(b)b.hidden=true
    continue
   }
   if(lit)circle(x,y,Math.max(7,r+3),'#ffda88',1.35,'#f4c67126')
   circle(x,y,d===cape?1.7:2.45,'#0b3246',1,lit||d===cape?'#ffdb96':'#f2fae8')
   const text=d.name,w=text.length*font+6
   const off=Math.max(14,Math.min(r+font*.68,large?40:22))
   const above=[x,y-off],left=[x-off-w/2+3,y],right=[x+off+w/2-3,y],below=[x,y+off]
   const candidates=d===homeLand||d.index===0?[left,above,below,right]:d===cape||d.index===4?[right,above,below,left]:
    d.index===1?[[x-w*.38,y-off],above,left,below]:d.index===3?[[x+w*.32,y-off],above,right,below]:[above,below,left,right]
   let chosen
   for(let [u,v] of candidates){
    u=Math.max(w/2+3,Math.min(width-w/2-3,u));v=Math.max(font*.72,Math.min(height-font*.72,v))
    if(occupied.some(([a,b,s])=>Math.abs(u-a)<(w+s)/2&&Math.abs(v-b)<font+3))continue
    chosen=[u,v,w];break
   }
   if(!chosen){
    if(b)b.hidden=true
    continue
   }
   const [u,v]=chosen
   occupied.push(chosen)
   if(d!==homeLand&&d!==cape){
    const end=u+Math.max(-w*.42,Math.min(w*.42,x-u)),tail=v+Math.max(-5,Math.min(5,y-v))
    const p=new Path2D();p.moveTo(x,y);p.lineTo(end,tail);stroke(p,lit?'#ffdb8b':'#d3ebe784',.7)
   }
   label(text,u,v,lit?'#ffe1a2':d===cape?'#c4dfdf':'#f6f6e6',font)
   if(b&&canGo){
    b.hidden=false;b.style.left=(x+u)/2+'px';b.style.top=(y+v)/2+'px'
    b.style.width=Math.max(w,Math.abs(x-u)+w/2+6)+'px';b.style.height=Math.max(22,Math.abs(y-v)+font+3)+'px'
   }
  }
 }
 function train(car,returning){
  const [x,y]=map(car.origin)
  const [u,v]=map(state.view.eye)
  const close=Math.hypot(u-x,v-y)<9
  if(close)circle(x,y,8.5,'#ffcf76',1.6,'#d89c4640')
  ctx.save();ctx.translate(x,y);ctx.rotate(car.turn+(returning?Math.PI:0))
  const w=Math.max(9,Math.min(28,scale*18))
  const shape=new Path2D()
  shape.moveTo(-w/2,-3.6);shape.lineTo(w/2-1.9,-3.6);shape.lineTo(w/2+1.4,0);shape.lineTo(w/2-1.9,3.6);shape.lineTo(-w/2,3.6);shape.closePath()
  stroke(shape,'#0d2c3d',1.7,'#ffcb67')
  ctx.fillStyle='#755732';ctx.fillRect(w/2-3.6,-1.7,1.25,3.4)
  ctx.restore()
 }
 function cameraMark(view){
  const [x,y]=map(view.eye)
  const angle=Math.atan2(view.fw[0],-view.fw[2]),half=Math.atan(view.lens[0])
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  const reach=large?45:28,g=ctx.createRadialGradient(0,0,0,0,0,reach)
  g.addColorStop(0,'#7bf9ef9e');g.addColorStop(1,'#7bf9ef00')
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,reach,-Math.PI/2-half,-Math.PI/2+half)
  ctx.fillStyle=g;ctx.fill()
  const arrow=new Path2D('M0 -8 L5.1 5 L0 2.4 L-5.1 5 Z')
  stroke(arrow,'#063047',2.1,'#76f6e1');stroke(arrow,'#eeffff',.95)
  ctx.restore()
  const deg=(Math.round(angle*180/Math.PI)+360)%360
  txt(bearing,['北','东北','东','东南','南','西南','西','西北'][Math.round(deg/45)%8]+' '+String(deg).padStart(3,'0')+'°')
 }
 function update(next){
  const {view,current,trip,free,shot,cars,quiet,selection}=next
  const change=!state||!!state.trip!==!!trip||state.current!==current||state.shot!==shot||!!state.free!==!!free||state.quiet!==quiet
  state=next
  if(change){layout=true;hover=null}
  if(quiet||!view)return
  if(layout)dock()
  if(hidden||!width||!height)return
  const car=cars[1],canGo=!trip&&!current,d=trip?.d||current||hover||selection||null
  const target=trip?.returning?homeLand:d||homeLand
  const now=[...view.eye,...view.fw,view.lens[0],...car.origin,trip?.distance,trip?.paused,d?.id,...lands.map(k=>k.origin[2])].join(',')
  if(!dirty&&signature===now)return
  signature=now;dirty=false
  const x=view.eye[0],z=view.eye[2]
  let left=-86,right=251,top=-249,bottom=22
  if(!free){
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z)
  }
  const pad=large&&height>210?34:19
  const zoomFactor=1.65**level
  scale=Math.min((width-52)/(right-left),(height-2*pad)/(bottom-top))*zoomFactor
  const anchor=trip?car.origin:view.eye
  center=level?[anchor[0],anchor[2]]:[(left+right)/2,(top+bottom)/2]
  if(free&&!level){
   // 在群岛边界内保留完整海图。越过边界后相机平滑接管图心。
   const delta=Math.max(Math.abs(x-center[0])*scale/width,Math.abs(z-center[1])*scale/height)
   const t=smooth(.39,.60,delta)
   center=[lerp(center[0],x,t),lerp(center[1],z,t)]
  }
  ctx.clearRect(0,0,width,height);ctx.lineJoin='round';ctx.lineCap='round'
  chartBase()
  for(const k of lands)if(k!==d)route(k,k.index===2?0:k.route.start/k.route.len,1,'#c7e9ebaa',large?1.45:1.07)
  if(d){
   if(trip){
    const ratio=sat(trip.distance/d.route.len),start=trip.start??0
    const fraction=sat((trip.distance-start)/Math.max(1,d.route.len-start))
    const progress=trip.returning?1-fraction:fraction
    route(d,0,1,'#f9df9dc4',1.55,true)
    route(d,trip.returning?ratio:0,trip.returning?1:ratio,'#ffcf77',large?2.65:2.04)
    txt(pct,Math.round(progress*100)+'%');line.style.transform='scaleX('+progress+')'
   }else route(d,0,1,'#ffdb98',large?2.4:1.67)
  }
  drawPlaces(target,canGo)
  if(free||level){
   const [u,v]=map(homeLand.origin)
   if(u<0||u>width||v<0||v>height){
    const dx=u-width/2,dy=v-height/2
    const t=Math.min((width/2-39)/Math.abs(dx),(height/2-14)/Math.abs(dy))
    const X=width/2+t*dx,Y=height/2+t*dy
    ctx.save();ctx.translate(X,Y);ctx.rotate(Math.atan2(dy,dx))
    const arrow=new Path2D('M11 0L2 -4L4 0L2 4Z')
    stroke(arrow,'#102a3c',1.1,'#ffe1a2');ctx.restore()
    label('主站',X-(dx>0?13:-13),Y,'#ffe1a2',10)
   }
  }
  train(car,trip?.returning)
  cameraMark(view)
  let location=current?.name||['海上长桥','临海站台','夏日花坡','灯塔岬','群岛全景','末班车后','末日班车'][shot]||homeLand.name
  if(trip)location=(trip.paused?'暂停 · ':'驶向 ')+target.name
  else if(free){
   const near=places.find(k=>Math.hypot(x-k.origin[0],z-k.origin[2])<k.r+6)
   location=near?near.name+'上空':'自由飞行'
  }else if(canGo&&(hover||selection))location='前往 '+d.name
  txt(where,location);txt(coords,'X '+Math.round(x)+' · Z '+Math.round(z))
  txt(help,trip?(trip.paused?'列车暂停':'沿线行驶'):current?'回主站换乘':'点选岛屿乘车')
  pct.hidden=line.hidden=!trip
 }
 return {update,toggle}
}

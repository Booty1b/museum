'use strict'
// 离线目录按相对路径加载。发布版以同一份子页面的原文建立 srcdoc。
function attachPage(frame,id,url){
 const file=document.getElementById(id)
 if(file)frame.srcdoc=JSON.parse(file.textContent)
 else frame.src=url
}
function createSelector(control,popup,items,selected,choose){
 let choices=[]
 function close(restore=false){
  if(popup.hidden)return
  popup.hidden=true;control.setAttribute('aria-expanded','false')
  if(restore)control.focus({preventScroll:true})
 }
 function position(){
  if(popup.hidden||popup.id==='railViews')return
  const r=control.getBoundingClientRect()
  popup.style.left=Math.max(8,Math.min(innerWidth-popup.offsetWidth-8,r.left))+'px'
  popup.style.top=(r.bottom+9)+'px'
 }
 function open(){
  choices=items().map((label,i)=>{
   const b=document.createElement('button'),icon=document.createElement('b')
   b.type='button';b.tabIndex=-1
   if(label==='重看序章'){
    b.id='replay';b.setAttribute('role','menuitem')
    icon.textContent='↶'
   }else{
    b.setAttribute('role','menuitemradio')
    b.setAttribute('aria-checked',String(i===selected()))
    icon.textContent=String(i+1).padStart(2,'0')
    if(label==='末班车后'){
     b.className='drizzle'
     icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1A3.6 3.6 0 0 1 18 14M8 14l-2 5m7-5-2 6m7-6-2 5"/></svg>'
    }
    if(label==='末日班车'){
     b.className='drizzle'
     icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1A3.6 3.6 0 0 1 18 15H6M4 18h9m-5 3h11"/></svg>'
    }
   }
   b.append(icon,document.createTextNode(label))
   b.onclick=()=>{close();choose(i,label)}
   return b
  })
  popup.replaceChildren(...choices);popup.hidden=false
  control.setAttribute('aria-expanded','true');position()
  ;(choices[selected()]||choices[0]).focus({preventScroll:true})
 }
 control.onclick=()=>popup.hidden?open():close(true)
 control.addEventListener('keydown',e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();e.stopPropagation();open()}
  else if(['Enter',' '].includes(e.key))e.stopPropagation()
 })
 popup.addEventListener('keydown',e=>{
  const i=choices.indexOf(document.activeElement)
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
  if(e.key==='Tab'){close(true);return}
  if(['Home','End','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation()
   const dir=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1
   const next=e.key==='Home'?0:e.key==='End'?choices.length-1:(i+dir+choices.length)%choices.length
   choices[next].focus();return
  }
  if(e.key==='Enter'||e.key===' ')e.stopPropagation()
 })
 document.addEventListener('pointerdown',e=>{
  if(!popup.contains(e.target)&&!control.contains(e.target))close()
 },true)
 document.addEventListener('focusin',e=>{
  if(!popup.contains(e.target)&&!control.contains(e.target))close()
 })
 addEventListener('resize',position)
 return {close}
}
function openingSequence(onBoard){
 const byId=id=>document.getElementById(id)
 const frame=byId('river'),wrap=byId('entrance'),coast=byId('coast')
 let active=true,attached=false,fallback
 function tell(type){frame.contentWindow?.postMessage({type:'guixu:'+type},'*')}
 function start(direct,initial){
  if(!active)return
  clearTimeout(fallback)
  active=false;wrap.inert=true;coast.inert=false
  document.body.classList.remove('opening')
  onBoard(direct,initial)
 }
 addEventListener('message',e=>{
  if(e.source!==frame.contentWindow)return
  if(e.data?.type==='guixu:board')start(!!e.data.direct)
  if(e.data?.type==='guixu:ready'){
   clearTimeout(fallback);byId('emergency').hidden=true
  }
 })
 byId('emergency').onclick=()=>{tell('stop');start(true)}
 frame.addEventListener('load',()=>{if(active)frame.focus({preventScroll:true})})
 function load(){
  attached=true
  attachPage(frame,'embedded-opening','opening.html')
  fallback=setTimeout(()=>{if(active)byId('emergency').hidden=false},9000)
 }
 const shortcut=location.hash
 if(shortcut==='#coast'||shortcut==='#rain')setTimeout(()=>start(false,shortcut==='#rain'?5:0),0)
 else load()
 return {
  get active(){return active},
  replay(){
   active=true;wrap.inert=false;coast.inert=true;document.body.classList.add('opening')
   if(!attached)load()
   else tell('restart')
   frame.focus({preventScroll:true})
  }
 }
}
function drawRain(ctx,view,w,h){
 if(!view.rain)return
 const phase=view.time
 ctx.save()
 ctx.lineCap='round'
 // 站棚投下的干区在视线近处，海一侧的雨丝更密。
 for(let k=0;k<3;k++){
  ctx.lineWidth=.44+k*.35
  ctx.strokeStyle='rgba(191,213,234,'+(.085+.034*k)*view.rain+')'
  ctx.beginPath()
  const count=Math.round(Math.min(1360,w*1.15)/(1+k*.91))
  for(let j=0;j<count;j++){
   const n=j+3421*k,speed=.538+k*.19+(n*.5233%1)*.347
   const y=((n*.618034+phase*speed)%1*1.09-.071)*h
   const x=((n*.41421356+phase*.017+n*.00231%1)%1*1.16-.04)*w-y*.11
   if(x<w*.46&&k>0&&j%5!==0)continue
   const length=h*(.0049+k*.0058)*(.64+n*.7191%1)
   ctx.moveTo(x,y);ctx.lineTo(x-length*.12,y+length)
  }
  ctx.stroke()
 }
 ctx.restore()
}


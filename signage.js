'use strict'

// 六张双面站牌和一块主站额匾共用图集，UV 的原点在画布左上角。
const stationAtlas={
 width:2048,height:1440,
 panel:i=>[12+(i%2)*1024,14+Math.floor(i/2)*344,1000,316],
 lintel:[144,1043,1760,388]
}

function makeSigns(){
 const canvas=document.createElement('canvas')
 canvas.width=stationAtlas.width
 canvas.height=stationAtlas.height
 const c=canvas.getContext('2d',{alpha:false})
 const ink='#15353b',white='#f7f5e9',green='#205656'
 const chinese='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
 const latin='Arial,"Helvetica Neue",sans-serif'
 const english={home:'GUIXU COAST',novel:'NOVEL ISLAND',book:'BOOK ISLAND',
  film:'CINEMA ISLAND',code:'CITY OF MUSIC',model:'MODELING ISLAND'}
 function fill(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(x,y,w,h)
 }
 function disc(x,y,r,color){
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
 }
 function text(str,x,y,px,space,color,font=chinese,weight=700){
  c.font=weight+' '+px+'px '+font
  c.fillStyle=color
  c.textBaseline='middle'
  c.textAlign='center'
  const widths=Array.from(str,k=>c.measureText(k).width)
  let u=x-(widths.reduce((a,b)=>a+b,0)+space*(widths.length-1))/2
  Array.from(str).forEach((k,i)=>{
   c.fillText(k,u+widths[i]/2,y)
   u+=widths[i]+space
  })
 }
 fill(0,0,canvas.width,canvas.height,'#d7dad2')
 for(const [i,d] of [homeLand,...lands].entries()){
  const [x,y,w,h]=stationAtlas.panel(i)
  c.save()
  c.translate(x,y)
  fill(-11,-13,w+22,h+26,white)
  fill(0,0,w,4,green)
  fill(0,223,w,78,green)
  fill(0,304,w,4,green)
  text(d.name,500,91,119,d.name.length>4?15:34,ink)
  text(english[d.id],500,188,36,6,green,latin,600)
  text('海上列车',222,262,39,12,white)
  text(i?'归墟之岸方向':'群岛方向',776,262,39,i?5:12,white)
  disc(500,262,37,white)
  disc(500,262,33,green)
  text(String(i).padStart(2,'0'),500,264,38,1,white,latin)
  for(let u of [17,w-17])for(let v of [20,h-24]){
   disc(u,v,6,'#626e69')
   disc(u-1,v-1,3.9,'#bfc5b8')
  }
  c.restore()
 }
 const [x,y,w,h]=stationAtlas.lintel
 c.save()
 c.translate(x,y)
 fill(-10,-10,w+20,h+18,white)
 for(let inset of [11,24]){
  c.strokeStyle=green
  c.lineWidth=inset===11?8:3
  c.strokeRect(inset,inset,w-2*inset,h-2*inset)
 }
 text(homeLand.name+'站',w/2,h/2,235,61,ink,'"STKaiti","KaiTi","Songti SC",serif')
 c.restore()
 return canvas
}

function stationSigns(d){
 const vertices=[]
 const home=d.id==='home'
 const panel=stationAtlas.panel(home?0:d.index+1)
 function plate(x,y,z,nx,nz,w,h,[left,top,width,height]){
  // 水平向右的单位向量是 (nz,0,-nx)，背面单独铺面，站名不会镜像。
  for(const [s,t] of [[0,1],[1,1],[1,0],[1,0],[0,0],[0,1]]){
   const dx=(s-.5)*w
   vertices.push(x+nz*dx,y+(.5-t)*h,z-nx*dx,nx,0,nz,
    (left+.5+s*(width-1))/stationAtlas.width,(top+.5+t*(height-1))/stationAtlas.height,0,24)
  }
 }
 if(home){
  plate(1.92,2.385,-2.715,0,1,2.12,.67,panel)
  plate(1.92,2.385,-2.805,0,-1,2.12,.67,panel)
  plate(-3.6,3.025,-4.66,0,1,1.86,.41,stationAtlas.lintel)
 }else{
  plate(11.245,2.385,11.65,1,0,2.12,.67,panel)
  plate(11.155,2.385,11.65,-1,0,2.12,.67,panel)
 }
 return new Float32Array(vertices)
}

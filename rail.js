'use strict'
const world=(d,x,y,z)=>[d.origin[0]+x*cos(d.turn)-z*sin(d.turn),d.origin[1]+y,d.origin[2]+x*sin(d.turn)+z*cos(d.turn)]
const mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))

const lead=43
function placeIsland(d,energy){
 d.energy=energy
 d.origin=[d.x,0,d.z+(energy-.5)*14]
 d.turn=Math.atan2(d.x-88,-32-d.origin[2])*.87
 d.fog=(1-energy)**2*.25
}
function lineTo(d){
 const points=[],offsets=[]
 function add(p){
  const prev=points.at(-1)
  offsets.push(prev?offsets.at(-1)+hypot(...sub(p,prev)):0)
  points.push(p)
 }
 for(let x=-28;x<=56;x+=2)add([x,1.05+1.515*smooth(15,56,x),0])
 for(let j=1;j<=64;j++){
  const a=j*PI/128
  add([56+32*sin(a),2.565,-32+32*cos(a)])
 }
 const fork=[-36,-55,-72,-55,-36][d.index]
 const start=[88,2.565,fork],b=[88,2.565,fork-44]
 const end=world(d,14.15,1.05,23),c=world(d,14.15,1.05,75)
 add(start)
 const branch=offsets.at(-1)-28
 for(let j=1;j<=190;j++){
  const t=j/190
  add(start.map((v,i)=>v*(1-t)**3+3*b[i]*(1-t)**2*t+3*c[i]*(1-t)*t*t+end[i]*t**3))
 }
 add(world(d,14.15,1.05,-.26))

 function point(s){
  const distance=s+28
  let lo=0,hi=points.length-1
  while(hi-lo>1){const mid=(lo+hi)>>1;if(offsets[mid]<distance)lo=mid;else hi=mid}
  return mix3(points[lo],points[hi],(distance-offsets[lo])/(offsets[hi]-offsets[lo]))
 }
 function sample(s){
  const p=point(s),f=norm(sub(point(s+.5),point(s-.5)))
  return {p,f,incline:Math.asin(f[1]),side:[-f[2],0,f[0]],turn:Math.atan2(f[2],f[0])}
 }

 return {point,sample,start:branch,len:offsets.at(-1)-28-11.72}
}
function bridges(d){
 const route=d.route
 return geometry(({q,rod,box})=>{
  const steel=0x46535b,cement=0xabb5ac
  function cut(s){
   const {p,side}=route.sample(s)
   return (x,y)=>[p[0]+x*side[0],p[1]+y,p[2]+x*side[2]]
  }
  const from=d.index===2?-24:route.start,to=route.len+11.54
  function segment(a,b,left,right,top,depth,c,m=14){
   q(a(left,top),a(right,top),b(right,top),b(left,top),c,m)
   for(let x of [left,right])q(a(x,top),b(x,top),b(x,top-depth),a(x,top-depth),tone(c,.78),m)
  }
  for(let u=from;u<to;u+=1.45){
    const a=cut(u),b=cut(min(to,u+1.45))
    segment(a,b,-.887,.887,-.164,.245,0x61594e,11)
    q(a(.887,-.409),a(-.887,-.409),b(-.887,-.409),b(.887,-.409),steel,14)
    for(let j=0;j<4;j++)segment(cut(u+.359*j),cut(u+.359*j+.14),-.621,.621,-.084,.082,0x726250,11)
    for(let s of [-1,1]){
     segment(a,b,s*.355-.026,s*.355+.026,0,.089,0x918674)
     segment(a,b,s*.827-.057,s*.827+.057,-.124,.061,0xb4afa5,12)
     if((u>18&&u<route.len-23)&&(d.index===2||u>from+4.5)){
      segment(a,b,s*.822-.014,s*.822+.014,.412,.027,cement)
      segment(a,b,s*.822-.01,s*.822+.01,.179,.018,cement)
      const w=a(.822*s,.418),z=a(.822*s,-.142)
      q(w,[w[0]+.038,w[1],w[2]+.036],[z[0]+.038,z[1],z[2]+.036],z,cement,14)
     }
    }
  }
  for(let u=from+3;u<to;u+=7.33){
   if(u<17)continue
   const p=cut(u)
   rod(p(0,-3.78),p(0,-.524),.532,cement,12,.406,10)
   rod(p(0,-.821),p(0,-.512),.417,cement,12,.617,10)
   segment(cut(u-.427),cut(u+.427),-.934,.934,-.387,.204,0x98a399,12)
   q(p(-.92,-.589),p(.92,-.589),cut(u+.427)(.92,-.589),cut(u+.427)(-.92,-.589),cement,12)
  }
 })
}
function trainPose(cars,d,distance){
 for(let j=-1;j<=1;j++){
  const o=cars[j+1],s=distance+8.88*j
  const a=d.route.point(s-2.935),b=d.route.point(s+2.935),f=norm(sub(b,a))
  o.origin=mix3(a,b,.5);o.turn=Math.atan2(f[2],f[0]);o.incline=Math.asin(f[1])
 }
}


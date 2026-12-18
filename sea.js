'use strict'
function oceanEngine(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!gl){document.querySelector('#fail').hidden=false;throw Error('WebGL 2 required')}
 function program(v,f){
  let p=gl.createProgram()
  for(let [type,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const o=gl.createShader(type)
   gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s)
   gl.compileShader(o)
   if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o))
   gl.attachShader(p,o)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const u={}
  const loc=k=>u[k]??=gl.getUniformLocation(p,k)
  return {use:()=>gl.useProgram(p),set(k,...v){gl['uniform'+v.length+'f'](loc(k),...v)},tex(k,i,t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(loc(k),i)},array(k,v){gl.uniform4fv(loc(k),v)}}
 }
 const grain=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,grain)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,Uint8Array.from({length:512*512*4},()=>rand()*256))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 const panorama=gl.createTexture(),skyImage=new Image()
 gl.bindTexture(gl.TEXTURE_2D,panorama)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([101,176,226,255]))
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 skyImage.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,panorama)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skyImage)
  gl.generateMipmap(gl.TEXTURE_2D)
 }
 skyImage.src=skyURL
 const signAtlas=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,signAtlas)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,makeSigns())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 const common=`
 uniform float time,day,dusk,water,glow,rain,overcast;
 uniform vec3 eye,fw,rt,up,solar,lantern;
 uniform vec2 lens,res;
 uniform sampler2D grain,panorama,signAtlas;
 uniform vec3 focus;
 float sat(float a){return clamp(a,0.,1.);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583715))));}
 float n(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return textureLod(grain,(i+f+.5)/512.,0.).r;
 }
 float fb(vec2 p){
   mat2 a=mat2(1.67,1.19,-1.19,1.67);
   return n(p)*.52+n(a*p)*.267+n(a*a*p)*.139+n(a*a*a*p)*.074;
 }

 vec3 clouds(vec3 r){
  float x=atan(r.x,-r.z)*.318309886+.204+time*.00015;
  float y=max(0.,r.y);
  vec3 dome=textureLod(panorama,vec2(x,1.-1.85*y),0.).rgb;
  dome=mix(dome,vec3(.108,.365,.708),smoothstep(.52,.89,y));
  vec3 c=mix(vec3(.011,.034,.105)+dome*vec3(.091,.119,.16),dome,day);
  vec3 twilight=mix(vec3(.103,.109,.294),vec3(1.,.579,.363),pow(dome.r,1.66));
  c=mix(c,twilight+vec3(.29,.115,.026)*exp(-y*8.),dusk);
  return c;
 }
 vec3 warm(){return mix(mix(vec3(.62,.81,1.),vec3(1.,.953,.82),day),vec3(1.,.621,.332),dusk);}
 vec3 farSky(){return mix(mix(vec3(.113,.21,.348),vec3(.786,.941,.975),day),vec3(1.,.731,.537),dusk);}
 vec3 tintSky(){return mix(mix(vec3(.019,.054,.148),vec3(.079,.579,.871),day),vec3(.395,.329,.542),dusk*.77);}
 `
 const vertex=common+`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 paint;
 layout(location=3) in float type;
 uniform vec3 origin,keyLight,lightX,lightY;
 uniform vec2 spin;
 uniform float flip,incline,performanceTime;
 out vec3 P,N,C,L,shadowPos;
 flat out int m;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  mat2 spinIsland=mat2(spin.x,spin.y,-spin.y,spin.x);
  P=pos;N=normal;C=paint;L=pos;m=int(type);

  ${performerGLSL}
  if(incline!=0.){P.xy=rot(incline)*P.xy;N.xy=rot(incline)*N.xy;}
  P.xz=spinIsland*P.xz;P+=origin;
  N.xz=spinIsland*N.xz;
  if(m==3||m==7||m==17||m==18)P.x+=sin(time*1.4+P.x*2.+P.z)*min(.062,.023*pos.y);
  vec3 offset=P-focus;
  shadowPos=vec3(dot(offset,lightX)/57.,dot(offset,lightY)/49.,-dot(offset,keyLight)/62.);
  if(flip==0.){gl_Position=vec4(shadowPos,1.);return;}
  vec3 q=vec3(P.x,water+(P.y-water)*flip,P.z)-eye;
  float z=dot(q,fw);
  gl_Position=vec4(dot(q,rt)/lens.x,dot(q,up)/lens.y,1.00021*z-.112,z);
 }`
 const depthOnly=program(vertex,`void main(){}`)
 const solid=program(vertex,common+`
 in vec3 P,N,C,L,shadowPos;
 flat in int m;
 uniform vec3 keyLight;
 uniform float fogg,activity,flip,city;
 uniform vec4 castPos[${cityCast.length}];
 uniform vec2 spin;
 uniform highp sampler2DShadow shadeMap;
 out vec4 color;
 float visibility(float light){
  vec3 p=shadowPos*.5+.5;
  if(flip<0.||light<.001||any(greaterThan(abs(shadowPos),vec3(.997))))return 1.;
  p.z-=.00033+.00046*(1.-light);
  vec2 v=vec2(.000293,.000093);
  return .25*(texture(shadeMap,p+vec3(v,0))+texture(shadeMap,p-vec3(v,0))+
              texture(shadeMap,p+vec3(v.y,-v.x,0))+texture(shadeMap,p-vec3(v.y,-v.x,0)));
 }
 // 露天银幕上的动画短片
 vec3 film(vec2 p){
  p=(p-vec2(0.,4.8))/4.5;
  float t=time*.39;
  float y=p.y+.14;
  vec3 col=mix(vec3(1.,.65,.33),vec3(.63,.18,.394),smoothstep(.06,.69,y));
  vec3 cloud=textureLod(panorama,vec2(.44+p.x*.364+t*.002,.931-y*1.12),.1).rgb;
  col+=.319*(cloud.r-.525)*vec3(.74,.84,.95);
  if(length(p-vec2(.29,.098))<.167)col=vec3(1.,.97,.79);
  float far=.16*fb(vec2(5.*p.x+t*.11,12.))+.04;
  if(y<far&&p.x<.13)col=vec3(.584,.316,.47);
  if(y<.21*fb(vec2(5.4*p.x+t*.16,9.))-.023)col=vec3(.166,.248,.429);
  if(y<0.){
   col=mix(vec3(.108,.257,.41),vec3(.844,.475,.39),exp(5.*y));
   if(abs(p.x-.29)<.08+.22*y+.18*n(vec2(p.x*11.,y*115.+time)))col+=vec3(.41,.31,.17);
  }
  if(abs(p.y)>.409)col=vec3(.079,.067,.143);
  if(length(p)<.112)col*=.56;
  if(abs(length(p)-.115)<.006||(p.x>-.035&&abs(p.y)<(.073-p.x)*.61))col=vec3(1.,.988,.89);
  return col;
 }
 void main(){
  if(flip==0.){color=vec4(1.);return;}
  if(P.y<water-.02)discard;
  vec3 v=normalize(vec3(eye.x,water+(eye.y-water)*flip,eye.z)-P);
  vec3 norm=normalize(N);
  if(dot(norm,v)<0.)norm=-norm;
  vec2 xy=L.xz+L.y*vec2(.46,.76);
  float paper=n(xy*34.);
  float light=max(0.,dot(norm,keyLight));
  float shadow=visibility(light);
  float level=smoothstep(water-.005,water+.48,P.y);
  float d=length(P-eye);
  vec3 amb=mix(vec3(.211,.324,.527),vec3(.518,.675,.784),day);
  vec3 base=mix(C,vec3(dot(C,vec3(.25,.6,.15))),.086);
  vec3 hue=base*(amb*(.76+.19*norm.y)+warm()*(light*.623+.102)*(.29+day*.77)*shadow);
  if(m==17){
    float leaves=fb(xy*16.);
    if(leaves<.405)discard;
    hue*=leaves+.62;
  }
  if(m==11){
    vec2 uv=L.xz+L.y*vec2(.19,1.);
    hue*=.764+.328*fb(uv*vec2(3.,85.))+.119*paper;
  }
  if(m==12||m==16){
    hue*=.814+.129*paper+.27*fb(xy*(m==12?9.:1.8));
    hue*=.87+.13*smoothstep(0.,1.82,P.y);
  }
  if(m==13)hue*=.863+.1*paper+.119*smoothstep(.03,.18,fract(L.y*9.3));
  if(m==14){
    hue+=warm()*pow(max(0.,dot(norm,normalize(keyLight+v))),44.)*.196*shadow;
  }
  if(m==15){
   vec3 nrm=normalize(vec3(.031*sin(L.x*28.+time),1.,.058*cos(L.z*12.+time)));
   hue=mix(hue,clouds(reflect(-v,nrm)),.52);
  }
  hue*=.974+paper*.058;
  hue*=.63+.37*level;
  if(m==18)hue=C*(.44+.68*day);
  if(m==3)hue=mix(hue,C*(.41+.59*day),.64);
  if(m==3||m==7||m==17){
   hue+=C*(.133+max(0.,norm.y)*.074)*day;
   hue*=.818+.389*fb(xy*13.4);
  }
  if(m==1){
    float wet=1.-smoothstep(water+.055,water+.29,P.y);
    hue=mix(hue,hue*.71+.115*farSky(),wet);
    hue*=.768+.378*fb(xy*1.3)+.137*paper;
  }
  float rad=length(P-lantern);
  hue+=vec3(1.,.48,.134)*glow/(1.+rad*rad*2.1);
  if(m==4)hue=mix(vec3(1.,.657,.198),vec3(1.08,.954,.607),.54+.3*cos(time*2.2+P.x));
  if(m==5)hue=film(L.xy);
  if(m==6)hue=vec3(.16,.954,1.)*(.83+.17*sin(time*3.+P.y*1.65));
  if(m==8){
   vec3 rr=reflect(-v,norm);
   vec3 env=clouds(normalize(vec3(rr.x,abs(rr.y)*.71+.05,rr.z)));
   env=mix(vec3(.113,.24,.28),env,smoothstep(-.79,.1,rr.y));
   hue=mix(vec3(1.,.694,.368)*(.68+.25*shadow),mix(base*.51,env,.52+.35*pow(1.-abs(dot(norm,v)),2.)),day);
  }
  if(m==24)hue=texture(signAtlas,C.xy).rgb*(.628+.354*day+.119*light);
  if(city>.5){
   float night=1.-day;
   float stage=1.-smoothstep(1.5,4.67,length((L-vec3(0.,1.93,-3.65))*vec3(.84,1.,1.1)));
   float dance=1.-smoothstep(2.2,6.3,length((L-vec3(0.,1.5,3.58))*vec3(1.,1.9,.91)));
   float rim=pow(1.-sat(dot(v,norm)),2.);
   // 暮色中的侧逆光。台面的色温略高于街道，檐下保留深色和暖色的反差。
   if(m==28&&stage>.01){
    float key=sat(dot(norm,normalize(vec3(.47,.76,.64))));
    stage*=.48+.65*key;
    hue+=vec3(.11,.044,.024)*rim;
   }
   vec3 sides=mix(vec3(1.,.468,.19),vec3(.63,.41,.93),smoothstep(-3.,3.,L.x));
   hue+=base*(night+.23*dusk)*vec3(.25,.055,.138);
   hue+=(stage*vec3(.97,.684,.406)+dance*vec3(.62,.361,.231))*(.13+.8*night)*base;
   hue+=sides*(.021+.16*rim)*(stage+dance);
   if(m==26)hue=C*(.99+.35*night)+.065*night;
   if(m==27)hue=mix(hue*.72+C*.147,C*1.115,smoothstep(.13,.83,night));
   // 按相机与湿地的夹角投影檐下灯带。水洼留有风吹过的细小波纹。
   if(norm.y>.87&&L.y>1.19&&L.y<1.31&&abs(L.x)<10.3){
    vec2 viewXZ=mat2(spin.x,-spin.y,spin.y,spin.x)*v.xz;
    float puddle=smoothstep(.23,.77,fb(L.xz*1.41));
    float ripple=n(L.xz*vec2(18.,67.)-time*1.63);
    vec2 q=L.xz-viewXZ*(3.24/max(.01,v.y));
    q+=vec2(.11,.86)*(ripple-.5);
    float front=exp(-abs(q.y+2.04)*.94)*(1.-smoothstep(3.94,4.73,abs(q.x)));
    float shops=exp(-abs(abs(q.x)-6.84)*.83);
    float pools=exp(-.47*abs(L.z+2.3)-.45*abs(L.x));
    vec3 lit=front*vec3(1.,.57,.24)+shops*sides+vec3(.84,.301,.211)*pools;
    hue=mix(hue,hue*.57+vec3(.031,.066,.138),rain*(.63+puddle*.37));
    hue+=lit*(.05+night*.08+rain*(.23+.38*puddle))*(.58+ripple*.55);
   }
   // 地面接触阴影沿各自的舞步移动，湿广场还能看到淡淡的倒影。
   bool stageFloor=abs(L.y-1.7)<.004&&L.z< -2.24&&L.z> -5.64;
   bool squareFloor=abs(L.y-1.267)<.01&&L.z> -1.52&&L.z<6.05;
   if(norm.y>.93&&(stageFloor||squareFloor)&&abs(L.x)<5.1&&d<52.){
    float nearest=18.;
    for(int j=0;j<${cityCast.length};j++){
     vec2 delta=(L.xz-castPos[j].xy)*castPos[j].zw;
     nearest=min(nearest,dot(delta,delta));
    }
    float contact=.42*exp(-nearest*1.5)+.19*exp(-nearest*.38);
    hue*=1.-contact;
   }
  }
  float mist=1.-exp(-max(0.,d-7.)*(.0041+.009*fogg)*mix(1.,.185,smoothstep(55.,131.,eye.y)));
  hue=mix(hue,mix(farSky(),tintSky(),.316),min(.979,mist));
  hue=mix(hue,vec3(.568,.735,.821),.036*day);
  hue+=warm()*.059*activity*pow(1.-clamp(abs(dot(norm,v)),0.,1.),4.);
  // 阴天海雾贴着水面，车厢和灯室的暖光仍穿透雾带。
  if(overcast>.001){
   float lum=dot(hue,vec3(.24,.63,.13));
   vec3 steel=mix(vec3(lum),hue,.56)*vec3(.83,.925,.995);
   vec3 fog=vec3(.621,.683,.71);
   float vapor=1.-exp(-max(0.,d-13.)*(.0058+.009*exp(-max(P.y,0.)*.176)));
   if(m==4)steel=vec3(1.,.832,.541);
   if(m==8)steel=mix(steel,vec3(1.,.69,.316),.59+.29*n(P.xz*1.43));
   if(m==25)steel=vec3(.964,.228,.054);
   hue=mix(hue,mix(steel,fog,vapor),overcast);
  }
  // 雨夜把远景融进海雾，保留站内的两种暖光和潮湿地面上的灯影。
  if(rain>.001&&city>.5){
   float vapor=1.-exp(-max(0.,d-5.)*.013);
   hue=mix(hue,vec3(.224,.285,.343),vapor*rain);
  }else if(rain>.001){
   vec3 fogColor=vec3(.224,.285,.343);
   float lum=dot(hue,vec3(.26,.61,.13));
   vec3 cold=mix(vec3(lum),hue,.42)*vec3(.49,.66,.84);
   float lamp=length(P-vec3(6.261,1.818,-3.212));
   float windowLight=exp(-.63*abs(P.z+4.6)-.106*abs(P.x+2.55));
   vec3 amber=vec3(1.,.525,.199);
   cold+=amber*(.78/(1.+lamp*lamp*8.)+.095*windowLight);
   if(m==4)cold=vec3(1.,.796,.493);
   if(m==8)cold=mix(cold,vec3(.711,.428,.209),.33+.2*n(P.xz*2.));
   if(m==25)cold=vec3(.951,.169,.048);
   if(m==12&&norm.y>.82){
    float wetPatch=smoothstep(.31,.66,fb(P.xz*1.84));
    float wet=.16+wetPatch*.52;
    float ripple=n(P.xz*vec2(18.,51.)-time*2.);
    vec2 delta=P.xz-vec2(6.26,-3.21);
    float shine=exp(-abs(delta.x-.43*delta.y)*5.-length(delta)*.94);
    cold=mix(cold,vec3(.196,.266,.343)*(.85+.21*ripple),wet);
    cold+=vec3(1.,.65,.298)*shine*(.33+.36*ripple);
    cold+=vec3(.99,.67,.39)*pow(max(0.,dot(norm,normalize(v+normalize(vec3(8.1,3.35,-2.05)-P)))),76.)*wet*.81;
   }
   float vapor=1.-exp(-max(0.,d-2.)*(.041+.014*fb(.04*P.xz+time*.033)));
   hue=mix(hue,mix(cold,fogColor,vapor),rain);
  }
  color=vec4(hue,1.);
 }`)
 const fullscreen=`
 out vec2 uv;
 void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
 }`
 const ocean=program(fullscreen,common+`
 in vec2 uv;
 uniform sampler2D mirrorTex;
 uniform vec4 islands[7];

 out vec4 color;
 vec3 sky(vec3 r){
  float y=max(.0,r.y),h=smoothstep(.0,.09,y);
  float l=sat(dot(r,solar));

  vec3 c=clouds(r);
  float disk=1.-smoothstep(.022,.025,length(r-solar));
  c+=warm()*(pow(l,115.)*.087+pow(l,856.)*.22);
  c=mix(c,vec3(1.,.981,.94),disk*(1.-day*.79));
  vec2 stars=r.xz/(y+.17)*94.;
  c+=step(.992,hash(floor(stars)))*(1.-smoothstep(.05,.28,length(fract(stars)-.5)))*h*pow(1.-day,4.)*.89;
  if(y<.103){
   float h1=fb(r.xz*11.12+11.)*.081-.026;
   float h2=fb(r.xz*15.+36.)*.049-.018;
   c=mix(c,mix(farSky(),tintSky(),.32),1.-smoothstep(h1-.001,h1+.001,y));
   c=mix(c,mix(farSky(),tintSky(),.52),1.-smoothstep(h2-.001,h2+.001,y));
   c=mix(mix(farSky(),tintSky(),.22),c,smoothstep(.0,.016,y));
  }
  return c;
 }
 vec3 sea(vec3 r){
  float d=(water-eye.y)/r.y;
  vec2 p=(eye+r*d).xz;
  float nearD=1000.,influence=0.;
  vec2 delta=vec2(0.);
  for(int i=0;i<7;i++){
    vec4 k=islands[i];vec2 dx=p-k.xy;
    
    float dst=length(dx*vec2(1.,1.061))-k.z;
    if(dst<nearD){nearD=dst;delta=dx;influence=k.w;}
  }
  float sand=exp(-max(0.,nearD)*.112);
  vec2 current=delta*influence*exp(-.21*abs(nearD))*.193;
  vec2 q=p+current+vec2(time*.133,time*.071);
  float broad=fb(q*.49);
  vec2 w=q+vec2(broad*.782,broad*.62);
  vec2 f=w*vec2(.93,2.83);
  vec2 a=textureLod(grain,(f+vec2(-time*.38,.29*time))/512.,0.).rg-.5;
  vec2 b=textureLod(grain,(f*3.35-vec2(.37*time,time*.52))/512.,0.).rg-.5;
  vec2 g=textureLod(grain,(f*8.6+time*.67)/512.,0.).rg-.5;
  vec2 slope=(.379*a+.177*b+.06*g)*(1.-smoothstep(23.,108.,d));
  slope+=vec2(.071*sin(q.x*1.71+2.*broad),.154*sin(w.y*2.91+sin(w.x*.97)+time*.52));
  vec3 N=normalize(vec3(slope.x*.26,1.,slope.y*.26));
  vec3 R=reflect(r,N);
  float fres=pow(1.-sat(dot(-r,N)),4.);
  float toward=pow(sat(dot(r.xz,solar.xz)),8.);
  vec3 c=mix(vec3(.006,.066,.122),vec3(.016,.341,.557),day)*(.76+.389*broad);
  vec2 rockUV=p*.22+2.1*slope;
  float bottom=fb(rockUV)+.25*fb(rockUV*7.87)+.14*n(rockUV*67.);
  float reef=smoothstep(.39,.73,bottom)*smoothstep(.31,.73,fb(p*.092+11.))*(1.-.92*smoothstep(63.,164.,d));
  float depth=sat(.29+sand*.78+.58*reef);
  vec3 shallow=mix(vec3(.055,.526,.644),vec3(.438,.881,.802),bottom);
  c=mix(c,shallow*(.61+.63*bottom),depth*day*.91);
  vec3 skyR=clouds(R);
  c=mix(c,skyR,.123+.625*fres+.053*slope.y);
  float lit=dot(normalize(solar-r),N);
  float spec=pow(max(0.,lit),428.);
  c+=warm()*(spec*.79+pow(sat(dot(R,solar)),132.)*.193);
  vec2 ofs=vec2(slope.x*.048,slope.y*.116)*(.67+sat(10./d));
  vec4 refl=textureLod(mirrorTex,clamp(uv+ofs,.001,.999),sat(d*.006));
  c=c*(1.-refl.a*.81)+refl.rgb*.742;
  float caust=fb(q*vec2(5.5,8.))+broad*.58;
  float edge=nearD+(caust-.8)*.713+.203*sin(nearD*3.44+time*1.42);
  float foam=(1.-smoothstep(.01,.33,abs(edge)))*smoothstep(.39,.84,caust);
  foam+=.48*(1.-smoothstep(.0,.119,abs(edge-.72)))*smoothstep(.64,.97,caust);
  c+=foam*mix(vec3(.125,.29,.323),vec3(.64,.704,.664),day);
  c+=vec3(.093,.36,.41)*influence*exp(-3.*abs(edge))*caust;
  c=mix(c,farSky(),smoothstep(88.,373.,d)*.59*(1.-.86*smoothstep(50.,133.,eye.y)));
  return mix(c,farSky(),smoothstep(-.006,.0,r.y));
 }

 void main(){
  vec2 st=uv*2.-1.;
  vec3 ray=normalize(fw+rt*st.x*lens.x+up*st.y*lens.y);
  vec3 c=ray.y>=-.0001?sky(ray):sea(ray);
  if(overcast>.001){
    vec3 haze=vec3(.621,.683,.71),weather;
    if(ray.y>=-.0001){
     float h=max(.0,ray.y);
     vec2 cloud=ray.xz*1.66/(h+.084)+time*vec2(.017,-.024);
     float veil=fb(cloud);
     float roll=fb(cloud*2.14+veil*1.71+time*.023);
     float textureLight=dot(clouds(ray),vec3(.33,.43,.24));
     float pearl=smoothstep(.24,.84,.54*veil+.35*roll+textureLight*.33);
     vec3 deck=mix(vec3(.119,.165,.216),vec3(.651,.693,.713),pearl);
     deck*=1.-.43*smoothstep(.03,.64,h);
     weather=mix(haze,deck,smoothstep(.006,.21,h+.06*(roll-.5)));
    }else{
     vec3 waterGrey=mix(vec3(dot(c,vec3(.24,.66,.1))),c,.32)*vec3(.594,.796,.89);
     weather=mix(waterGrey,haze,exp(ray.y*12.3));
    }
    c=mix(c,weather,overcast);
  }
  if(rain>.001){
    float veil=fb(ray.xz*2.4+vec2(time*.007,0.)+ray.y);
    vec3 grey=vec3(.224,.285,.343);
    vec3 squall=ray.y>0.?grey*(1.-smoothstep(.015,.52,ray.y)*(.83-.71*veil)):
      mix(vec3(.024,.061,.09)+c*.25,grey,exp(ray.y*8.));
    c=mix(c,squall,rain);
  }
  c*=1.-.082*smoothstep(.64,1.61,length(st));
  color=vec4(c+(hash(gl_FragCoord.xy)-.5)*.012,1.);
 }`)

 function upload(d,data){
  const vao=d.vao??=gl.createVertexArray()
  gl.bindVertexArray(vao)
  d.buffer??=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,d.buffer)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);d.count=data.length/10
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i)
   gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)
  }
 }
 const rails=lands.map(()=>({turn:0,origin:[0,0,0]}))
 function track(d){
  d.route=lineTo(d);upload(rails[d.index],bridges(d))
 }
 for(const d of all){
  const a=build(d),b=stationSigns(d)
  const vertices=new Float32Array(a.length+b.length)
  vertices.set(a);vertices.set(b,a.length);upload(d,vertices)
 }
 for(const d of lands)track(d)
 const cars=[{},{},{}]
 for(let i=0;i<3;i++)upload(cars[i],expressCar(i-1))
 const cape={origin:[100,0,4],turn:1.02,r:11}
 upload(cape,geometry(capeModel))
 const boats=[[73,26],[39,-29],[115,-71],[-37,-37],[29,-166],[145,-203],[213,-138],[-108,-140]].map(([x,z],i)=>{
   const o={origin:[x,0,z],turn:i*1.6+.234,r:4}
   upload(o,geometry(kit=>yachtModel(kit,i%3)))
   return o
 })
 const meshes=[...all,...rails,...cars,cape,...boats]
 const castPos=new Float32Array(cityCast.length*4)
 function contacts(t){
  cityCast.forEach(([x,z,h,a,role,cue,side],i)=>{
   const beat=t*112/60+cue
   let dx=0,dz=0
   if(role===6){
    a+=.196*beat+.143*sin(beat*PI*.5)
    dx=side*(.212+.027*cos(beat*PI*.5));dz=.053*sin(beat*PI*.25)
   }else if(role===7){dx=.128*sin(beat*PI*.5);dz=.046*cos(beat*PI*.25)}
   castPos.set([x+dx*cos(a)-dz*sin(a),z+dx*sin(a)+dz*cos(a),role===3?2.4:4.35,role===3?2.6:6.6],4*i)
  })
 }
 function mesh(p,d){
   gl.bindVertexArray(d.vao)
   p.set('incline',d.incline||0);p.set('origin',...d.origin);p.set('spin',cos(d.turn),sin(d.turn))
   if(p===solid){p.set('city',d.id==='code'?1:0);p.set('activity',d.energy??1);p.set('fogg',d.fog||0)}
   gl.drawArrays(gl.TRIANGLES,0,d.count)
 }
 const shadeFB=gl.createFramebuffer(),shade=gl.createTexture(),size=2048
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadeFB)
 gl.bindTexture(gl.TEXTURE_2D,shade)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
 for(let kind of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,kind,gl.LINEAR)
 for(let kind of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,kind,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shade,0)
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 const framebuffer=gl.createFramebuffer(),mirror=gl.createTexture(),depth=gl.createRenderbuffer()
 gl.bindTexture(gl.TEXTURE_2D,mirror)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 for(let x of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,x,gl.CLAMP_TO_EDGE)
 let W,H
 function resize(){
  W=canvas.width;H=canvas.height
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer)
  gl.bindTexture(gl.TEXTURE_2D,mirror)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W>>1,H>>1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror,0)
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W>>1,H>>1)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 const empty=gl.createVertexArray()

 let lastShadow=-1
 function draw(state,moving){
   if(W!==canvas.width||H!==canvas.height)resize()
   const setup=p=>{
    p.use()
    if(p!==depthOnly){p.tex('grain',0,grain);p.tex('panorama',3,panorama);p.tex('signAtlas',4,signAtlas)}
    for(let [k,v] of Object.entries(state))p.set(k,...(typeof v==='number'?[v]:v))
   }
   for(const [i,o] of boats.entries())o.origin[1]=state.water+.055*sin(state.time*1.1+i*7.1)
   gl.clearColor(0,0,0,0)
   gl.enable(gl.DEPTH_TEST)
   if(moving||state.time-lastShadow>.11){
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadeFB);gl.viewport(0,0,size,size)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    setup(depthOnly);depthOnly.set('flip',0)
    for(let d of meshes)if(!d.r||hypot(...sub(d.origin,state.focus))<79+d.r)mesh(depthOnly,d)
    lastShadow=state.time
   }
   // 只剔除整座落在镜头后方或画面两侧的岛，保留所有可见铁道。
   const seen=meshes.filter(d=>{
    if(!d.r)return true
    const v=sub(d.origin,state.eye),z=dot(v,state.fw),radius=d.r+6
    return z>-radius&&abs(dot(v,state.rt))<max(0,z)*state.lens[0]+radius*1.7
   })
   gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.viewport(0,0,W>>1,H>>1)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   setup(solid);solid.tex('shadeMap',2,shade);solid.set('flip',-1)
   if(seen.some(d=>d.id==='code')){contacts(state.performanceTime);solid.array('castPos[0]',castPos)}
   for(let d of seen)mesh(solid,d)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mirror);gl.generateMipmap(gl.TEXTURE_2D)
   gl.bindVertexArray(empty);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST)
   setup(ocean);ocean.tex('mirrorTex',1,mirror)
   const pos=new Float32Array(28)
   ;[...all,cape].forEach((d,i)=>pos.set([d.origin[0],d.origin[2],d.r*.878,d.energy??1],4*i))
   ocean.array('islands[0]',pos)
   gl.drawArrays(gl.TRIANGLES,0,3)
   gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT)
   setup(solid);solid.set('flip',1)
   for(let d of seen)mesh(solid,d)
 }
 return {draw,track,cars}
}

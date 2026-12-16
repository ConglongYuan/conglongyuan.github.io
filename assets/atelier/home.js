'use strict'
const sceneCanvas = document.querySelector('canvas')
const gl=sceneCanvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:"high-performance",preserveDrawingBuffer:false})
const head = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 size;
uniform float field, clockTime, orbit, tilt, zoom;
uniform vec3 dye;
uniform float film;
out vec4 outColor;
#define TAU 6.283185307
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
 h+=dot(h,h.yzx+19.19);
 return fract((h.x+h.y)*h.z);
}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 center(){
 float a=size.x/size.y;
 vec2 middle=vec2(.405*a,.055);
 if(a<=1.)middle=vec2(.055*a,-.218);
 return mix(middle,vec2(0.),film);
}
`
const quad=`#version 300 es
void main(){
 vec2 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(uv*2.-1.,.999,1.);
}`
const background=head+`
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float fog(vec2 p){
 float a=.5, n=0.;
 for(int i=0;i<5;i++){
  n+=a*noise(p);
  p=turn(0.54)*p*2.06+vec2(16.6,5.7);
  a*=.49;
 }
 return n;
}
void main(){
 vec2 q=(2.*gl_FragCoord.xy-size.xy)/size.y-center();
 float t=clockTime;
 vec2 ray=turn(-.90)*q;
 float m=fog(vec2(ray.x*.8-.07*t,ray.y*2.2+.021*t));
 float screen=exp(-.74*sq(ray.y-.07)-.29*sq(ray.x-.34));
 vec2 light=q-vec2(.48,1.68);
 float scatter=exp(-.52*dot(light,light));
 float rays=pow(noise(vec2(16.*atan(light.y,light.x)-.055*t,.1*t))*.8+.2,3.);
 float blue=exp(-.92*dot(q+vec2(.38,.25),q+vec2(.38,.25)));
 vec3 base=vec3(.012,.021,.043);
 base+=vec3(.025,.053,.095)*blue;
 base+=mix(.37*dye,vec3(.14,.29,.39),.49)*screen*(.09+.69*m);
 base+=vec3(.24,.37,.47)*scatter*(.30+.56*m+.26*rays);
 base+=vec3(.68,.29,.10)*.09*exp(-5.*sq(q.x-1.)-3.*sq(q.y+.5));
 outColor=vec4(base,.86);
}`
const vertex=head.replace("out vec4 outColor;","")+`
out vec3 point, normal, tangent;
out vec2 coord;
flat out float band;
uniform int segments;
uniform int divisions;
uniform int kind;
vec3 model(float s,float v,float k) {
 float a=size.x/size.y;
 float t=s*(2.68+field*1.31)+orbit+.17*sin(.43*clockTime)+.94+.16*sin(1.2*s+.21*clockTime);
 float w=.84-.14*field;
 float R=w*(1.+.036*sin(3.*s+.26*clockTime));
 float broad=sin(t);
 float helical=cos(t);
 float rise=.18+.24*field;
 float r=v*R;
 float x=s+rise*r;
 float y=r*helical;
 float z=r*broad;
 float bend=.115*sin(2.4*s+.26*clockTime)+.045*s*s;
 y+=bend;
 z+=.087*cos(1.65*s+.1*clockTime);
 if(kind==1){
  float wisp=hash(vec2(k,10.));
  float shift=(.1+.29*wisp)*sin(s*1.82+23.*wisp+clockTime*.3);
  float off=(.045+wisp*.15);
  y+=-broad*shift+helical*off*sign(v);
  z+=helical*shift+broad*off*sign(v);
  x+=.16*sin(wisp*42.+1.32*s);
 }
 vec2 xz=turn(-.43+tilt)*vec2(x,z);
 vec2 xy=turn((a<=1.?.57:.86)+.035*sin(clockTime*.25)+tilt*.24)*vec2(xz.x,y);
 return vec3(xy,xz.y);
}
void main(){
 int row=gl_VertexID/6;
 int j=gl_VertexID%6;
 float x=float(row%segments)+((j==1||j==2||j==4)?1.:0.);
 float y=float(row/segments)+((j==2||j==4||j==5)?1.:0.);
 float s=(x/float(segments)-.5)*8.;
 float v=(y/float(divisions)-.5)*2.;
 float k=float(gl_InstanceID);
 if(kind==1) {
  v=(mod(k,2.)<1.?1.:-1.)*(.935+.078*hash(vec2(k,9.)))+v*(.0006+.0022*hash(vec2(k,6.)));
 }
 band=k;
 coord=vec2(s,v);
 point=model(s,v,k);
 vec3 ds=model(s+.001,v,k)-point;
 vec3 dv=model(s,v+.001,k)-point;
 tangent=normalize(dv);
 normal=normalize(cross(ds,dv));
 float a=size.x/size.y;
 float scale=a<=1.?(.69*a+.132):1.;
 float d=1.-.182*point.z;
 vec2 xy=point.xy*scale*zoom+center()*d;
 gl_Position=vec4(xy/vec2(a,1.),-point.z*.135,d);
}`
const glass=head+`
in vec3 point,normal,tangent;
in vec2 coord;
flat in float band;
uniform int kind;
float peak(float value,float width) {return exp(-sq(value/width));}
float strip(float x, float w){
 float derivative=fwidth(x);
 return peak(fract(x-.5)-.5,max(derivative*.56,w))*sat(w/max(.001,derivative*.4));
}
vec3 palette(float phase){
 return .5+.5*cos(vec3(phase+0.,phase+4.35,phase+2.4));
}
void main(){
 float s=coord.x, v=coord.y;
 float depth=clamp(.48-point.z*.197,.03,.97);
 vec3 V=normalize(vec3(0,0,5.48)-point);
 vec3 N=normalize(normal);
 if(dot(N,V)<0.)N=-N;
 vec3 T=normalize(tangent);
 vec3 S=normalize(cross(T,N));
 float glint=pow(0.5+0.5*cos(s*2.5+clockTime*.4+band*13.),4.);
 if(kind==1) {
  vec3 c=mix(dye,vec3(.90,.67,.34),step(.7,hash(vec2(band,3.))));
  c=mix(c,vec3(.92,.99,1.),.16+glint*.7);
  outColor=vec4(c*(.065+glint*.48),0.);
  return;
 }
 float freq=37.;
 float slice=s*freq;
 float raw=slice+v*.067;
 float grain=hash(vec2(floor(raw),1.));
 float ridges=sin(raw*TAU);
 float rim=1.-abs(v);
 float q=(1.-smoothstep(.0,.08,rim));
 float lines=strip(38.*v+.16*sin(2.6*s+v*10.),.062);
 float bars=strip(raw,.045);
 float ribs=smoothstep(.0,.24,abs(fract(raw)-.5));
 float relief=.025*sin(v*240.)+.05*sin(v*42.+s*3.);
 N=normalize(N+S*(.071*ridges+.018*(grain-.5))+T*relief);
 vec3 R=reflect(-V,N);
 float grazing=1.-abs(dot(V,N));
 float fres=pow(grazing,2.7);
 float fine=pow(grazing,6.);
 float x=dot(R,normalize(vec3(.35,.84,.38)));
 float key=peak(x-.23,.19);
 float st=peak(x-.52,.026)+.72*peak(x-.58,.018);
 float spec=peak(R.x+.34,.062)*smoothstep(-.5,.5,R.y);
 float soft=peak(R.x-.27,.34)*smoothstep(-.14,.91,R.z);
 float heat=peak(R.z+.27,.26)*smoothstep(.05,1.,R.x);
 float phase=4.31+1.12*R.x+2.13*R.y+1.94*v+.6*sin(s)+.17*clockTime;
 vec3 alt=palette(phase);
 vec3 opal=mix(dye,alt,.15+.27*abs(v));
 vec3 complementary=mix(vec3(.25,.38,1.),vec3(.98,.51,.16),smoothstep(-.8,.85,v));
 vec3 c=vec3(.019,.04,.076)+opal*(.13+.22*key+.34*fres+.15*grain);
 c+=mix(vec3(.45,.72,.87),opal,.42)*(key*.24+spec*.49+soft*.53);
 c+=vec3(.95,.48,.16)*heat*.75;
 c+=mix(opal,vec3(.84,1.,1.),.67)*(.6*st+fine*.64);
 c*=.61+.39*ribs;
 c+=mix(opal,complementary,.28)*(.27+.72*key)*lines*(.55+.45*sin(11.*v+3.*s));
 c+=opal*(bars*.51+.19*ridges);
 float contour=strip(v*10.,.028);
 c+=mix(dye,vec3(.93,.8,.49),.32)*contour*(.22+.42*spec);
 float edge=peak(rim,.011)+.51*peak(rim-.038,.005);
 c+=mix(dye,vec3(.97,.87,.61),.55)*edge*(1.+1.8*key);
 c+=opal*q*.21;
 c+=vec3(.82,.91,1.)*max(0.,.12-abs(v))*.46;
 c*=.51+.54*smoothstep(-1.7,.71,point.z);
 c=mix(c,vec3(.07,.15,.24),.44*smoothstep(.3,2.1,-point.z));
 float hot=peak(rim-.027,.017)*peak(sin(s*4.12+.44*clockTime+2.4*v),.47);
 c+=hot*vec3(1.,.77,.33);
 outColor=vec4(c,depth);
}`
const particles=head.replace("out vec4 outColor;","")+`
out vec3 pigment;
out float reach;
void main(){
 float i=float(gl_VertexID);
 float t=clockTime;
 vec2 seed=vec2(i,.79);
 float d=hash(seed*53.);
 float a=size.x/size.y;
 float x=hash(seed*1.3)*2.-1.;
 float y=hash(seed*.14)*2.-1.;
 float z=hash(seed*9.);
 float b=hash(seed*27.);
 float k=hash(seed*2.17);
 vec2 v=vec2(2.4*x,1.55*y);
 v+=vec2(.065*cos(t*.27+z*130.),.095*sin(t*.37+k*117.));
 v=turn(.03*sin(.115*t))*v;
 float amp=.16+1.12*pow(k,3.);
 float far=pow(d,10.);
 float radius=(.002+.0042*b+.038*far)*size.y*1.16;
 gl_PointSize=max(1.,radius);
 gl_Position=vec4((v+center())/vec2(a,1.),.86-z*1.72,1.);
 pigment=mix(mix(vec3(.34,.62,.97),dye,.58),vec3(.97,.57,.21),step(.65,hash(seed*78.)));
 pigment*=amp*(.65+.56*sq(sin(14.*x+1.8*z+.38*t)))*(1.-.90*far);
 reach=far;
}`
const speck=head+`
in vec3 pigment;
in float reach;
void main(){
 float d=length(gl_PointCoord*2.-1.);
 float q=(1.-smoothstep(.16,1.,d))+reach*pow(max(0.,1.-abs(d-.68)*5.),2.);
 outColor=vec4(1.25*q*pigment,0.);
}`
const grade=head+`
uniform sampler2D frame;
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec2 dp=1./size;
 vec4 mainImage=textureLod(frame,uv,0.);
 float depth=mainImage.a;
 float coc=smoothstep(.052,.44,abs(depth-.435));
 float dof=coc*size.y*.0096;
 vec3 col=mainImage.rgb;
 if(dof>.55){
  float level=max(0.,log2(dof)-.84);
  vec2 dir=vec2(1.,0.);
  vec3 sum=vec3(0.);
  for(int i=0;i<9;i++){
   float r=sqrt((float(i)+.5)/9.);
   sum+=textureLod(frame,uv+dir*dp*dof*r,level).rgb;
   dir=turn(2.4)*dir;
  }
  col=mix(col,sum/9.,min(1.,dof*.57));
 }
 vec3 aura=textureLod(frame,uv,3.).rgb;
 vec3 mist=textureLod(frame,uv,5.).rgb;
 vec3 vapor=textureLod(frame,uv,6.).rgb;
 col+=aura*aura*.31+mist*mist*.30+vapor*.096;
 col=1.055*col-.026;
 col=mix(col,vec3(dot(col,vec3(.23,.66,.11))),-.12);
 float v=1.-.26*dot(uv-.5,uv-.5);
 col*=v;
 float fade=size.x/size.y<=1.?smoothstep(.08,.41,uv.y)*(1.-smoothstep(.59,.94,uv.y)):smoothstep(.145,.55,uv.x);
 col=mix(col*mix(.36,1.,fade),col,film);
 col+=vec3(.004,.008,.019);
 col+=(hash(gl_FragCoord.xy)-.5)*.028;
 outColor=vec4(col,1.);
}`
function shader(type,source){
 const s=gl.createShader(type)
 gl.shaderSource(s,source)
 gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 return s
}
function program(vert,frag){
 const prog=gl.createProgram()
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert))
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag))
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 let loc={}
 for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
  const name=gl.getActiveUniform(prog,i).name
  loc[name]=gl.getUniformLocation(prog,name)
 }
 return {prog,loc}
}
function makeRenderer(){
 const sky=program(quad,background), shape=program(vertex,glass), dust=program(particles,speck), post=program(quad,grade)
 const fbo=gl.createFramebuffer(), texture=gl.createTexture(), depth=gl.createRenderbuffer()
 function resize(w,h){
  sceneCanvas.width=w
  sceneCanvas.height=h
  gl.viewport(0,0,w,h)
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
  gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 function draw(state){
  function bind(program){
   gl.useProgram(program.prog)
   const loc=program.loc
   if(loc.size)gl.uniform2f(loc.size,sceneCanvas.width,sceneCanvas.height)
   for(let key of ['clockTime','field','orbit','tilt','zoom','film'])if(loc[key])gl.uniform1f(loc[key],state[key])
   if(loc.dye)gl.uniform3fv(loc.dye,state.dye)
   return loc
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  bind(sky)
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.enable(gl.DEPTH_TEST)
  const loc=bind(shape)
  const steps=460
  gl.uniform1i(loc.segments,steps)
  gl.uniform1i(loc.kind,0)
  gl.uniform1i(loc.divisions,5)
  gl.drawArrays(gl.TRIANGLES,0,6*steps*5)
  gl.depthMask(false)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE,gl.ONE)
  gl.uniform1i(loc.kind,1)
  gl.uniform1i(loc.divisions,1)
  gl.drawArraysInstanced(gl.TRIANGLES,0,6*steps,18)
  bind(dust)
  gl.drawArrays(gl.POINTS,0,1350)
  gl.depthMask(true)
  gl.disable(gl.BLEND)
  gl.disable(gl.DEPTH_TEST)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.bindTexture(gl.TEXTURE_2D,texture)
  gl.generateMipmap(gl.TEXTURE_2D)
  bind(post)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 return {resize,draw}
}

const colors=[
 [1,.045,.008],[1,.23,.008],[1,.56,.043],[.94,.84,.076],[.38,1,.077],[.03,.90,.41],[.01,.85,.73],[.04,.82,.98],[.022,.53,1],[.087,.33,1],[.18,.19,1]
]
function hue(f){
 const x=Math.min(9.99999,Math.max(0,10*f)), j=Math.floor(x), m=x-j
 return colors[j].map((v,i)=>v*(1-m)+colors[j+1][i]*m)
}

const $=id=>document.getElementById(id)
const stage=$('stage'), range=$('field'), colorText=$('color'), story=$('story')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const poster=$('poster'), menu=$('menu')
const mute=$('sound'),play=$('play'),view=$('view')
const stops=[0,.2,.35,.5,.675,.825,1]
const stills={wide:['/assets/atelier/wide0.webp','/assets/atelier/wide1.webp','/assets/atelier/wide2.webp','/assets/atelier/wide3.webp','/assets/atelier/wide4.webp','/assets/atelier/wide5.webp','/assets/atelier/wide6.webp'],slim:['/assets/atelier/slim0.webp','/assets/atelier/slim1.webp','/assets/atelier/slim2.webp','/assets/atelier/slim3.webp','/assets/atelier/slim4.webp','/assets/atelier/slim5.webp','/assets/atelier/slim6.webp']}
const music=new Audio()
music.loop=true
music.volume=.68
let wantsSound=false
let engine=null,clock=0,phase=Math.acos(.35),isPlaying=false,film=0,full=false
let focusAt=0,startFilm=0,field=.675,extraYaw=0,extraTilt=0,userZoom=1,reset=null
let quality=1790000,score=0,frames=0,waitAtStart=1.8
let last=0,frameId=0,gesture=null,prevSlide=''
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
function setBtn(button,on,name){
 button.setAttribute('aria-pressed',String(on))
 button.setAttribute('aria-label',name)
 button.title=name
}
function setPlay(p){
 isPlaying=p
 setBtn(play,p,p?'Pause animation':'Play animation')
 if(!p){clearTimeout(reset);stage.classList.remove('hide-ui')}
 if(p){last=performance.now();schedule()}
}
function setVolume(){
 setBtn(mute,wantsSound,wantsSound?'Turn sound off':'Turn sound on')
 if(wantsSound&&!document.hidden){
  if(!music.src)music.src='/assets/atelier/score.mp3'
  music.play().catch(()=>{if(!music.paused||document.hidden)return;wantsSound=false;setBtn(mute,false,'Turn sound on')})
 } else music.pause()
}
function init(){
 try{
  if(gl&&!gl.isContextLost())engine=makeRenderer()
 }catch(e){console.warn('Falling back to the illustrated field sequence.',e)}
 document.body.classList.toggle('fallback',!engine)
 poster.hidden=!!engine
 if(!engine){sceneCanvas.tabIndex=-1}else{sceneCanvas.tabIndex=0}
 resizeScene()
}
function resizeScene(){
 if(engine){
  const w=stage.clientWidth||1,h=stage.clientHeight||1
  const ratio=Math.min(devicePixelRatio||1,2.3,Math.sqrt(quality/(w*h)))
  engine.resize(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)))
 }
 schedule()
}
function updateLabel(){
 const t=hue(field)
 const color=['Red','Amber','Gold','Green','Cyan','Azure','Blue'][[.115,.25,.37,.576,.745,.89,1.01].findIndex(n=>field<n)]
 if(colorText.value!==color)colorText.value=color
 const val=Math.round(field*1000)
 if(range.valueAsNumber!==val)range.value=val
 range.setAttribute('aria-valuetext',Math.round(field*100)+' percent, '+color)
 document.documentElement.style.setProperty('--tone','rgb('+t.map(n=>Math.round(104+149*n)).join(',')+')')
 return t
}
function paint(){
 const pigment=updateLabel()
 if(engine){
  const aspect=stage.clientWidth/stage.clientHeight
  const z=aspect<=1?.88:clamp(aspect*.61,.70,.89)
  let s={field,clockTime:clock,orbit:.147*clock+extraYaw,tilt:.083*Math.sin(.20*clock)+extraTilt,film,
   zoom:((z+.043*Math.sin(.28*clock))*(1-film)+film*(.856+.17*Math.sin(.32*clock)))*userZoom,dye:pigment}
  engine.draw(s)
 }else{
  const index=stops.reduce((best,u,i)=>Math.abs(field-u)<Math.abs(field-stops[best])?i:best,0)
  const shape=stage.clientWidth<=stage.clientHeight?'slim':'wide'
  const key=shape+index
  if(prevSlide!==key){
   prevSlide=key
   poster.style.backgroundImage='url("'+stills[shape][index]+'")'
   poster.querySelector('picture').hidden=true
  }
 }
}
function schedule(){
 if(!frameId&&!document.hidden&&!story.open)frameId=requestAnimationFrame(tick)
}
function tick(t){
 frameId=0
 if(story.open||document.hidden)return
 let dt=last?clamp((t-last)/1000,0,.1):0
 last=t
 if(isPlaying&&!gesture){
  clock+=dt
  if(waitAtStart>0)waitAtStart-=dt
  else{
   phase+=dt*.254
   field=.5+.5*Math.cos(phase)
  }
  if(engine&&quality>550000&&dt>0){
   score+=Math.min(.095,dt);frames++
   if(frames>40){
    if(score/frames>.047){quality=Math.max(540000,quality*.66);resizeScene()}
    score=0;frames=0
   }
  }
 }
 if(film!==Number(full)){
  let u=reduce.matches?1:clamp((t-focusAt)/850,0,1)
  film=startFilm+(Number(full)-startFilm)*(u*u*(3-2*u))
  if(u===1)film=Number(full)
 }
 paint()
 if(isPlaying||film!==Number(full))schedule()
}
function selectField(){
 waitAtStart=0
 setPlay(false)
 field=range.valueAsNumber/1000;phase=2*Math.PI-Math.acos(clamp(field*2-1,-1,1))
 schedule()
}
range.addEventListener('input',selectField)
play.onclick=()=>{waitAtStart=0;setPlay(!isPlaying)}
mute.onclick=()=>{wantsSound=!wantsSound;setVolume()}
function awake(){
 clearTimeout(reset);stage.classList.remove('hide-ui')
 if(full&&isPlaying&&!reduce.matches)reset=setTimeout(()=>{if(!gesture&&!stage.querySelector('button:focus-visible'))stage.classList.add('hide-ui')},3000)
}
function focusScene(value){
 full=value;startFilm=film;focusAt=performance.now()
 stage.classList.toggle('focused',full);document.body.classList.toggle('immersed',full)
 if(full)document.querySelector('header').setAttribute('inert','');else document.querySelector('header').removeAttribute('inert')
 setBtn(view,full,full?'Return to homepage':'Enter immersive view')
 menu.setAttribute('aria-expanded','false')
 awake();schedule()
}
view.onclick=()=>focusScene(!full)
for(const name of ['pointermove','pointerdown','keydown','focusin'])document.addEventListener(name,awake,{passive:true})
function adjust(yaw,angle,scale){
 extraYaw+=yaw;extraTilt=clamp(extraTilt+angle,-.53,.56)
 userZoom=clamp(userZoom*scale,.67,1.75);schedule()
}
sceneCanvas.onpointerdown=e=>{
 if(e.button!==0||gesture)return
 gesture={x:e.clientX,y:e.clientY,id:e.pointerId}
 sceneCanvas.setPointerCapture(e.pointerId)
}
sceneCanvas.onpointermove=e=>{
 if(!gesture||e.pointerId!==gesture.id)return
 const d=Math.max(320,Math.min(stage.clientWidth,stage.clientHeight))
 adjust((e.clientX-gesture.x)*5.7/d,(e.clientY-gesture.y)*1.8/d,1)
 gesture.x=e.clientX;gesture.y=e.clientY
}
sceneCanvas.onlostpointercapture=()=>{gesture=null;awake();schedule()}
sceneCanvas.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();adjust(0,0,Math.exp(-.0012*clamp(e.deltaY,-150,150)))}}
function resetView(){extraYaw=0;extraTilt=0;userZoom=1;schedule()}
sceneCanvas.ondblclick=resetView
sceneCanvas.onkeydown=e=>{
 let map={ArrowLeft:[-.12,0,1],ArrowRight:[.12,0,1],ArrowUp:[0,-.05,1],ArrowDown:[0,.05,1],'+':[0,0,1.09],'-':[0,0,.92]}
 if(map[e.key]){e.preventDefault();adjust(...map[e.key])}
 if(e.key==='0')resetView()
}
document.addEventListener('keydown',e=>{
 if(story.open)return
 if(e.key==='Escape'){
  if(menu.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');menu.focus()}
  if(full)focusScene(false)
 }
 if(e.code==='Space'&&![play,mute,view,menu,range].includes(e.target)&&!e.target.closest('a,button')){
  e.preventDefault();play.click()
 }
})
menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.setAttribute('aria-expanded','false')})
document.querySelector('.story').onclick=()=>{story.showModal()}
$('close').onclick=()=>story.close()
story.addEventListener('click',e=>{if(e.target===story){const b=story.getBoundingClientRect();if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)story.close()}})
story.addEventListener('close',()=>{last=0;schedule()})
sceneCanvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();engine=null;poster.hidden=false;prevSlide='';document.body.classList.add('fallback');schedule()
})
sceneCanvas.addEventListener('webglcontextrestored',init)
window.addEventListener('resize',resizeScene)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelAnimationFrame(frameId);frameId=0}else{last=0;schedule()}
 setVolume()
})
reduce.addEventListener('change',()=>{if(reduce.matches)setPlay(false)})
init();setPlay(!reduce.matches&&!!engine)
setBtn(view,false,'Enter immersive view');setVolume()

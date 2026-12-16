// A heliconical director field. The axes of the ellipsoids represent local
// orientation. Spacing, illumination and colour are illustrative.
function initOrderArt(canvas){
  const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const bg=document.createElement('canvas'),b=bg.getContext('2d',{alpha:false,willReadFrequently:true})
  const {sin,cos,PI,abs,pow,min,max,hypot}=Math, tau=2*PI
  const clamp=v=>max(0,min(1,v))
  const mix=(a,b,t)=>a+(b-a)*t
  const add=(a,b,t)=>a.map((v,i)=>v+b[i]*t)
  const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
  const rgb=(v,a=1)=>'rgba('+v.map(x=>Math.round(max(0,min(x,255)))).join(',')+','+a+')'
  const palette=[[255,37,7],[255,111,8],[251,213,40],[30,235,114],[4,216,235],[24,113,253],[59,57,248]]
  const ice=[174,239,255],gold=[255,175,72],white=[249,255,254]
  let field=.64,raf=0,visible=true,dirty=true,alive=true,pointer=null,k=1
  let seed=193
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function aura(c,x,y,r,tint,alpha){
    const fill=c.createRadialGradient(x,y,0,x,y,r)
    for(const [s,a] of [[0,1],[.12,.68],[.42,.23],[.74,.04],[1,0]])fill.addColorStop(s,rgb(tint,alpha*a))
    c.fillStyle=fill;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function background(){
    seed=113
    b.setTransform(k,0,0,k,0,0)
    b.fillStyle='#020813';b.fillRect(0,0,980,700)
    b.globalCompositeOperation='lighter'
    aura(b,565,160,815,[22,82,136],.90)
    aura(b,780,70,560,[37,127,174],.49)
    aura(b,270,540,520,[25,43,95],.8)
    for(let i=0;i<210;i++){
      const x=980*random(),y=700*random()
      aura(b,x,y,30+175*random(),[19,69,98],.055*random())
    }
    for(let i=0;i<100;i++){
      b.save();b.translate(830,-280);b.rotate(.05+random()*.97);b.scale(4+random()*32,750)
      aura(b,0,.5,1,ice,.012*random());b.restore()
    }
    for(let i=0;i<2400;i++){
      const x=980*random(),y=700*random(),frac=random(),color=random()<.75?ice:gold
      const r=.18+pow(frac,12)*1.7
      if(i<60)aura(b,x,y,7+random()*34,color,random()*.18)
      else{
        b.fillStyle=rgb(color,.03+.65*pow(random(),4))
        b.beginPath();b.arc(x,y,r,0,tau);b.fill()
        if(r>1.13)aura(b,x,y,9*r,color,.23*random())
      }
    }
    b.globalCompositeOperation='source-over'
  }
  function rod(a,d,tint,t,alpha,g){
    const x=(a[0]+d[0])/2,y=(a[1]+d[1])/2
    const radius=15.8*mix(a[3],d[3],.5)
    const L=hypot(a[0]-d[0],a[1]-d[1])*.5+radius*.45
    const angle=Math.atan2(d[1]-a[1],d[0]-a[0])
    const hot=pow(.5+.5*cos(t+.68),4)
    const side=sin(angle)>.1?-1:1
    const pale=blend(tint,ice,.52),warm=blend(tint,gold,.16+.56*hot)
    const dark=blend([1,6,18],tint,.08)
    g.save();g.translate(x,y);g.rotate(angle);g.scale(L,radius*side)
    g.globalAlpha=alpha
    const stops=(v,points)=>{for(let [s,c,op] of points)v.addColorStop(s,rgb(c,op));return v}
    const gradient=(p,q,r,s,pts)=>stops(g.createLinearGradient(p,q,r,s),pts)
    g.globalCompositeOperation='lighter'
    g.save();g.scale(1.18,3.7)
    aura(g,0,0,1,tint,.29);g.restore()
    g.globalCompositeOperation='source-over'
    g.beginPath();g.ellipse(0,0,1,1,0,0,tau)
    g.fillStyle=gradient(0,-1,0,1,[
      [0,white],[.04,pale],[.105,tint],[.21,blend(dark,tint,.45)],[.29,dark],
      [.34,blend(tint,white,.47)],[.37,pale],[.415,blend(dark,tint,.38)],
      [.5,blend(dark,tint,.12)],[.68,dark],[.83,blend(dark,tint,.55)],[.955,warm],[1,ice]
    ])
    g.fill();g.clip()
    g.fillStyle=gradient(-1,0,1,0,[[0,pale],[.02,tint,.9],[.13,dark,.42],[.32,dark,.1],[.53,dark,.63],[.80,dark,.16],[.94,tint,.37],[1,white]])
    g.fillRect(-1,-1,2,2)
    const spec=(x,y,w,h,c,s)=>{g.save();g.translate(x,y);g.scale(w,h);aura(g,0,0,1,c,s);g.restore()}
    g.globalCompositeOperation='lighter'
    spec(.73,-.4,.42,.51,pale,.63);spec(-.57,.45,.38,.64,tint,.65)
    spec(-.62,-.74,.23,.16,white,.95);spec(.74,-.62,.21,.108,white,.94)
    spec(-.27,-.27,.56,.082,white,.89);spec(.53,.69,.29,.16,warm,.68)
    spec(.87,.1,.15,.88,warm,.56)
    spec(.96,.0,.044,.5,white,.82)
    spec(-.955,-.05,.052,.42,ice,.75)
    g.globalCompositeOperation='source-over'
    g.fillStyle=gradient(0,-1,0,1,[[.09,dark,.0],[.55,dark,.12],[.69,dark,.15],[.84,dark,.0]])
    g.fillRect(-1,-1,2,2)
    g.restore()
  }
  // Reuse a few paint swatches as the molecules rotate in and out of the light.
  const samples=Array.from({length:7},()=>{
    const a=document.createElement('canvas')
    a.width=512;a.height=128
    return a.getContext('2d',{alpha:true,willReadFrequently:true})
  })
  function draw(){
    const i=min(5,Math.floor(6*field)),tint=blend(palette[i],palette[i+1],field*6-i)
    const pitch=mix(855,509,field),cone=mix(1.43,.965,field)
    const tilt=-.51,rx=cos(tilt),ry=sin(tilt),depth=-.365
    const D=[rx*cos(depth),ry*cos(depth),sin(depth)]
    const X=[-ry,rx,0],Y=[-rx*sin(depth),-ry*sin(depth),cos(depth)]
    const project=([x,y,z])=>{const w=1/(1-z/1820);return [490+x*w,350+y*w,z,w]}
    const angle=s=>s*tau/pitch+.68
    const orbit=(s,r,delta=0)=>project(add(add(D.map(x=>x*(s+delta)),X,r*cos(angle(s))),Y,r*sin(angle(s))))
    g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0)
    g.setTransform(k,0,0,k,0,0)
    g.globalCompositeOperation='lighter'
    aura(g,484,366,598,tint,.125)
    const S=200*sin(cone),H=200*cos(cone)
    const threads=(f,r,s0,s1,c,a,w)=>{
      const p=orbit(s0,r,f);g.beginPath();g.moveTo(p[0],p[1])
      for(let j=s0+3;j<=s1;j+=3){const p=orbit(j,r,f);g.lineTo(p[0],p[1])}
      g.strokeStyle=rgb(c,a);g.lineWidth=w;g.stroke()
    }
    threads(0,0,-1050,1050,ice,.45,1.0)
    threads(0,0,-1050,1050,tint,.11,6)
    const offset=21
    for(const h of [-1,1]){
      const r=h*S+offset
      threads(h*H,r,-950,950,tint,.58,1.4)
      threads(h*H,r,-950,950,ice,.125,5)
      threads(h*H,r*1.035,-950,950,paleTint(),.19,.8)
    }
    function paleTint(){return blend(tint,white,.68)}
    g.globalCompositeOperation='source-over'
    for(let i=0;i<samples.length;i++){
      const t=i*tau/samples.length,c=samples[i]
      c.clearRect(0,0,512,128)
      c.save();c.translate(256,64)
      rod([-201,0,1,1],[201,0,1,1],blend(tint,ice,.02+.18*(1+cos(t-.5))),t,1,c)
      c.restore()
    }
    let rods=[]
    for(let j=-22;j<23;j++){
      const u=j*38, t=angle(u),a=orbit(u,offset-S,-H),d=orbit(u,offset+S,H)
      const p=orbit(u,offset)
      rods.push({a,d,t,depth:p[2],u})
    }
    rods.sort((a,b)=>a.depth-b.depth)
    for(const o of rods){
      const fade=clamp((abs(o.u)-285)/470)
      const alpha=1-.8*fade
      const a=o.a,d=o.d,scale=(a[3]+d[3])*.5
      if(max(a[0],d[0])<-48||min(a[0],d[0])>1028||max(a[1],d[1])<-48||min(a[1],d[1])>748)continue
      const angle=Math.atan2(d[1]-a[1],d[0]-a[0])
      const stretch=(.5*hypot(d[1]-a[1],d[0]-a[0])+7.11*scale)/208.11
      const index=(o.t/tau+10)*samples.length
      const j=Math.round(index)%samples.length
      g.save()
      g.translate((a[0]+d[0])/2,(a[1]+d[1])/2)
      g.rotate(angle);g.scale(stretch,scale*(sin(angle)>.1?-1:1))
      g.globalAlpha=alpha
      g.drawImage(samples[j].canvas,-256,-64)
      g.restore()
    }
    g.globalCompositeOperation='lighter'
    for(const sign of [-1,1]){
      const radius=sign*S+offset
      threads(sign*H,radius,-870,870,tint,.084,9)
      threads(sign*H,radius,-870,870,blend(white,tint,.3),.67,1.06)
    }
    for(const {a,d,t} of rods){
      const p=d[2]>a[2]?d:a
      const col=cos(t)>.86?gold:ice
      const bright=pow(.5+.5*cos(1.54*t+1.3),4)
      aura(g,p[0],p[1],37,col,.44*bright)
    }
    seed=481
    for(let i=0;i<29;i++)aura(g,random()*980,random()*700,10+random()*38,random()<.62?ice:gold,.10*random())
    g.globalCompositeOperation='source-over'
    const vign=g.createRadialGradient(490,346,140,490,346,637)
    vign.addColorStop(0,'#01051000');vign.addColorStop(.52,'#01051029');vign.addColorStop(1,'#010510cc')
    g.fillStyle=vign;g.fillRect(0,0,980,700)
  }
  const schedule=()=>{
    if(!alive||raf||!visible||document.hidden||!dirty)return
    raf=requestAnimationFrame(()=>{
      raf=0
      if(!alive||!visible||document.hidden)return
      dirty=false;draw()
    })
  }
  const set=v=>{field=clamp(Number(v)||0);dirty=true;schedule()}
  function resize(){
    const w=max(280,min(1470,Math.round((canvas.clientWidth||980)*min(window.devicePixelRatio||1,2))))
    if(w!==canvas.width||bg.width!==w||w===300&&bg.height===150){
      k=w/980;bg.width=canvas.width=w;bg.height=canvas.height=Math.round(w/1.4)
      background();dirty=true;schedule()
    }
  }
  const saved=canvas.style.touchAction
  canvas.style.touchAction='pan-y'
  const own=new AbortController(),on=(o,n,f)=>o.addEventListener(n,f,{signal:own.signal})
  on(canvas,'pointerdown',e=>{
    if(e.button!==0||pointer)return
    pointer=[e.clientX,field,e.pointerId]
    canvas.setPointerCapture(e.pointerId)
  })
  on(canvas,'pointermove',e=>{
    if(!pointer||pointer[2]!==e.pointerId)return
    set(pointer[1]+(e.clientX-pointer[0])/(canvas.clientWidth*.7))
    canvas.dispatchEvent(new CustomEvent('changeart',{detail:field}))
  })
  on(canvas,'lostpointercapture',()=>pointer=null)
  on(document,'visibilitychange',schedule)
  const io=new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;schedule()})
  const ro=new ResizeObserver(resize)
  io.observe(canvas);ro.observe(canvas);resize()
  return {set,destroy(){alive=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();own.abort();canvas.style.touchAction=saved}}
}
/* An illustrative pair of half-integer nematic defects. All paths are
   computed in the page, with no images, network requests or dependencies. */
function initDefectArt(canvas) {
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const still=document.createElement('canvas'), bg=still.getContext('2d',{alpha:false,willReadFrequently:true});
  // No autoplay. Motion is limited to direct manipulation.
  let W=840,H=600,k=1,dx=0,dy=0,value=.24,frame=0,live=true,inside=true,dirty=true,active=null;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const previousTouch=canvas.style.touchAction;
  canvas.style.touchAction='pan-y';
  let seed=17,backgroundSeed=null;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function glow(g,x,y,r,rgb,alpha) {
    const p=g.createRadialGradient(x,y,0,x,y,r);
    for(const [at,t] of [[0,1],[.12,.68],[.39,.26],[.72,.056],[1,0]])
      p.addColorStop(at,'rgba('+rgb+','+alpha*t+')');
    g.fillStyle=p;g.fillRect(x-r,y-r,2*r,2*r)
  }
  function point(g,x,y,r,col) {
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function draw() {
    seed=739749;
    dx=W*.324*(1-value);dy=-H*.127*(1-value);
    const strength=clamp((1-value)*16);
    const gold='255,143,45',teal='35,182,211',ivory='255,223,157';
    if(backgroundSeed===null) {
      bg.setTransform(k,0,0,k,0,0);
      bg.globalCompositeOperation='source-over';
      bg.fillStyle='#04070f';bg.fillRect(0,0,W,H);
      bg.globalCompositeOperation='lighter';
      glow(bg,W*.38,H*.59,W*.73,gold,.15);
      glow(bg,W*.73,H*.36,W*.67,teal,.13);
      for(let i=0;i<320;i++) {
        const x=rnd()*W,y=rnd()*H;
        glow(bg,x,y,rnd()**4*148+6,rnd()<.73?gold:teal,.009*rnd());
      }

      backgroundSeed=seed;
    }
    seed=backgroundSeed;
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.drawImage(still,0,0);
    c.setTransform(k,0,0,k,0,0);c.globalCompositeOperation='lighter';
    c.save();c.translate(W*.5,H*.5);
    const shift=-.88, co=Math.cos(shift), si=Math.sin(shift);
    const band=c.createLinearGradient(-W*.44,-H*.15,W*.45,H*.21);
    ['#638990','#f8a359','#fff4cd','#f98b20','#fda43d','#f9bc65','#ffda93','#97d5ed','#3d919f'].forEach((a,i)=>band.addColorStop(i/8,a));
    const core=5.8*strength;
    c.strokeStyle=band;c.lineCap='butt';c.lineJoin='round';
    const sparks=new Path2D();
    for(let i=0;i<1650;i++){
      let sx=(rnd()-.5)*(W+45),sy=(rnd()-.5)*(H+45);
      const level=Math.floor(10*rnd()**3);
      const count=7+Math.floor(50*rnd());
      const path=new Path2D();
      const spark=rnd()<.10;
      for(let sign=-1;sign<=1;sign+=2){
        let x=sx,y=sy,px=sign,py=0;
        path.moveTo(x,y);
        for(let n=0;n<count;n++){
          const a2=(x+dx)*(x+dx)+(y+dy)*(y+dy);
          const b2=(x-dx)*(x-dx)+(y-dy)*(y-dy);
          const dist=Math.sqrt(Math.min(a2,b2));
          if(dist<core||Math.abs(x)>W*.51+10||Math.abs(y)>H*.51+10)break;
          // Half the difference of the two polar angles. This algebraic
          // form follows the unoriented director continuously across its seam.
          const z=2*(dy*x-dx*y),r=x*x+y*y-dx*dx-dy*dy;
          const a=Math.sqrt(a2*b2);
          const t=a?Math.max(-1,Math.min(1,r/a)):1;
          const ct=Math.sqrt(.5+.5*t),st=(z<0?-1:1)*Math.sqrt(.5-.5*t);
          let u=co*ct-si*st,v=si*ct+co*st;
          if(n?px*u+py*v<0:sign<0){u=-u;v=-v}
          px=u;py=v;
          const step=Math.min(8.05,.20*dist+.32);
          if(spark&&n===3)sparks.moveTo(x,y);
          x+=u*step;y+=v*step;
          path.lineTo(x,y);
          if(spark&&n>=3&&n<6)sparks.lineTo(x,y)
        }
      }
      c.lineWidth=level<6?.55:.85;
      c.globalAlpha=.067+.31*(level/9)**1.8;
      c.stroke(path);
      if(level>6){c.lineWidth=4.2;c.globalAlpha=.022;c.stroke(path)}
    }
    c.globalAlpha=.49;c.lineWidth=.70;c.strokeStyle='#ffe3b0';c.stroke(sparks);
    c.globalAlpha=1;
    for(let i=0;i<520;i++) {
      const x=(rnd()-.5)*W,y=(rnd()-.5)*H;
      const b=rnd()**3;
      const rgb=rnd()<.68?ivory:teal;
      point(c,x,y,.25+b*.98,'rgba('+rgb+','+(.15+.61*b)+')');
      if(b>.6)glow(c,x,y,10,rgb,.18)
    }
    for(let s of [-1,1]){
      const x=dx*s,y=dy*s;
      const col=s<0?gold:teal;
      glow(c,x,y,180,col,.34*strength);
      glow(c,x,y,49,col,.75*strength);
      glow(c,x,y,13,ivory,.89*strength);
      point(c,x,y,2.2*strength,'#fffbd7');
    }
    c.restore();
    const fade=c.createRadialGradient(W*.5,H*.5,H*.22,W*.5,H*.5,Math.max(W,H)*.7);
    fade.addColorStop(0,'#02040b00');fade.addColorStop(.54,'#01071236');fade.addColorStop(1,'#01050ce8');
    c.globalCompositeOperation='source-over';c.fillStyle=fade;c.fillRect(0,0,W,H);
  }
  function schedule(){
    if(live&&inside&&!document.hidden&&!frame)frame=requestAnimationFrame(paint)
  }
  function paint(){
    frame=0;
    if(!live||!inside||document.hidden)return;
    if(dirty){draw();dirty=false}
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(1090000/(w*h)));
    if(still.width===Math.round(w*ratio)&&still.height===Math.round(h*ratio)&&backgroundSeed!==null)return;
    backgroundSeed=null;canvas.width=still.width=Math.round(w*ratio);canvas.height=still.height=Math.round(h*ratio);
    W=H*canvas.width/canvas.height;k=canvas.height/H;dirty=true;schedule()
  }
  function set(v){
    if(!Number.isFinite(+v))return;
    if(value===clamp(+v))return;
    value=clamp(+v);dirty=true;schedule();
  }
  function down(e){
    if(e.button!==0||active)return;
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width-.5;
    active={id:e.pointerId,side:x<0?-1:1,x:e.clientX,v:value};
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e){
    if(!active||active.id!==e.pointerId)return;
    set(active.v-active.side*(e.clientX-active.x)/(canvas.getBoundingClientRect().width*.324));
    canvas.dispatchEvent(new CustomEvent('changeart',{detail:value}))
  }
  function up(){active=null}
  const ro=new ResizeObserver(resize);
  const io=new IntersectionObserver(entries=>{inside=entries[0].isIntersecting;if(inside)schedule()});
  ro.observe(canvas);io.observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('lostpointercapture',up);
  resize();
  return {set,destroy(){
    live=false;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();canvas.style.touchAction=previousTouch;
    document.removeEventListener('visibilitychange',schedule);
    canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('lostpointercapture',up);
  }};
}
function initVortexArt(canvas){
  let held=false,value=.24, time=0, frame=0, running=false, painted=false, prev=0, active=-1, sx=0, anchor=0, dead=false
  const rm=matchMedia('(prefers-reduced-motion: reduce)')
  const [touch,cursor]=[canvas.style.touchAction,canvas.style.cursor]
  canvas.style.touchAction='pan-y'
  canvas.style.cursor='ew-resize'
  const canvasGL=document.createElement('canvas')
  const gl=canvasGL.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power',depth:false})
  const ctx=canvas.getContext('2d',{alpha:false})
  const vertex=`#version 300 es
  precision highp float;
  void main(){
   vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   gl_Position=vec4(2.*p-1.,0.,1.);
  }`
  const common=`#version 300 es
  precision highp float;
  uniform vec2 size;
  uniform float v,t;
  float sq(float x){return x*x;}
  float bell(float x,float w){return exp(-sq(x/w));}
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  `
  const nebula=common+`
  out vec4 pixel;
  float n(vec2 p){
    vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
               mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),b.x),b.y);
  }
  float cloud(vec2 p){
    float y=0.,w=.53;
    for(int i=0;i<5;i++){
      y+=w*n(p);
      p=rot(.7)*p*2.31+vec2(2.6,3.4); w*=.47;
    }
    return y;
  }
  float fiber(float u){
    float f=abs(fract(u)-.5);
    float w=.047+fwidth(u)*.44;
    return bell(f,w)*.09/w;
  }
  void main(){
    vec2 p=(2.*gl_FragCoord.xy-size)/size.y;
    vec2 q=rot(-.43)*p;
    q.y*=1.34;
    q/=1.-q.y*.135;
    float r=length(q), a=atan(q.y,q.x);
    float rad=.29+.035*v;
    float X=log(max(r/rad,.04));
    float be=.64+.36*cos(a+.68);
    float l=1.68+4.53*v;
    float spin=t*.143;
    float phi=a+l*X+spin;
    vec2 sc=vec2(cos(phi),sin(phi));
    vec2 u=sc*(3.+.62*X);
    float dry=cloud(u*.76+.22*X+.07*t);
    float grit=cloud(1.3*q+.32*sc-.027*t);
    float caustic=.75+.25*cos(a*3.+.5*X+spin);
    float d=phi+.45*(dry-.5)+.107*sin(5.*phi+X+.10*t)+.1*sin(2.*a+1.8*X);
    float x=sin(d);
    float sector=.57+.43*cos(d);
    float ridge=bell(x,.24);
    float flame=bell(x,.68);
    float arm=bell(x,.065);
    float f1=fiber(d*8.594367+2.2*grit+.49*sin(9.*X));
    float f2=fiber(d*15.278875+3.4*dry+.9*cos(4.*X));
    float f3=fiber(d*3.8197186+.6*sin(2.*X)+1.2*grit);
    float w=bell(X-.36,.99);
    float hoop=bell(X-.12,.105),halo=bell(X-.175,.27);
    float strength=(.36+be)*(.38+.6*dry+.53*grit)*(.56+.44*caustic);
    vec3 lilac=vec3(.41,.143,1.);
    vec3 ice=vec3(.053,.31,1.);
    vec3 rose=vec3(1.,.092,.45);
    vec3 hue=mix(ice,lilac,smoothstep(-.7,.35,sin(a+.86)+.18*sin(4.*phi)));
    hue=mix(hue,rose,.69*bell(cos(a+1.13)-.58,.43)*smoothstep(-.8,1.,cos(phi-.8)));
    vec3 h2=mix(vec3(.26,.56,1.),vec3(.94,.31,1.),sector);
    float Y=X-.04*sin(2.*a+2.*X+spin);
    float ring=bell(Y,.026)+.53*bell(Y-.049,.012);
    float aura=bell(X-.16,.23)*(.44+.56*cos(23.*X-1.2*sin(4.*phi)));
    vec3 base=vec3(.004,.006,.011);
    base+=vec3(.043,.051,.13)*grit*bell(r-.4,1.02);
    vec3 c=hue*(.23+.39*flame+.22*ridge+.14*grit)*w;
    c+=hue*(.46*f1+.22*f2+.28*f3)*(.13+.74*flame+.61*ridge);
    c+=h2*(.26*f1+.057*f2+.28*f3)*ridge;
    c+=hue*(.46*halo+.26*hoop+.21*aura+.53*arm);
    c+=mix(hue,vec3(.85,.84,.99),.43)*ring*.85;
    c+=h2*(.5*arm+.36*hoop)*flame;
    c*=strength*smoothstep(-.25,.02,X)*bell(r-.21,1.13);
    c+=vec3(.98,.88,1.)*(.28*arm+.42*ring)*ridge*strength*bell(X-.27,.58);
    c+=hue*.19*bell(X,.77);
    vec2 g=rot(.43)*vec2(.294,-.023);
    vec2 b=p-g;
    c+=vec3(.51,.27,.83)*(.18*bell(b.y,.008)*bell(b.x,.52)+.4*bell(length(b),.118));
    c+=base;
    c=1.-exp(-1.48*c);
    c+=vec3(.75,.82,1.)*.68*max(0.,dot(c,vec3(.27,.55,.18))-.52);
    c*=1.-.31*smoothstep(.64,1.6,length(p));
    c+=(hash(gl_FragCoord.xy)-.5)*.024;
    pixel=vec4(c,1.);
  }`
  const dust=common+`
  out vec3 dye;
  out float fog;
  void main(){
   vec2 k=vec2(float(gl_VertexID),5.72);
   float seed=hash(k*1.673);
   float r=.274+1.86*hash(k);
   float a=hash(k*3.55)*6.283185-t*(.003+.033*seed)/r;
   vec2 xy=vec2(cos(a),.78*sin(a))*r;
   xy=rot(.43)*xy;
   float z=pow(hash(k*6.21),10.);
   float energy=pow(hash(k*3.11),3.);
   float sparkle=.25+.75*sq(sin(.49*t+21.*seed));
   vec3 hue=mix(vec3(.22,.37,1.),vec3(.91,.61,1.),seed);
   gl_Position=vec4(xy*vec2(size.y/size.x,1.),0.,1.);
   gl_PointSize=max(1.,(.0018+.0054*energy+.043*z)*size.y);
   fog=z;
   dye=hue*(.13+.83*energy)*sparkle*exp(-4.75*z);
  }`
  const speck=common+`
  in vec3 dye;
  in float fog;
  out vec4 pixel;
  void main(){
    float r=length(gl_PointCoord*2.-1.);
    pixel=vec4(dye*(bell(r,.48)+.42*fog*bell(r-.69,.15)),0.);
  }`
  function program(vert,frag){
    const id=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const sh=gl.createShader(type)
      gl.shaderSource(sh,src);gl.compileShader(sh)
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
      gl.attachShader(id,sh);gl.deleteShader(sh)
    }
    gl.linkProgram(id)
    if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id))
    return {id,s:gl.getUniformLocation(id,'size'),v:gl.getUniformLocation(id,'v'),t:gl.getUniformLocation(id,'t')}
  }
  let gas,sparks
  function setup(){
    if(gl)try{gas=program(vertex,nebula);sparks=program(dust,speck)}catch(e){gas=null;console.warn(e)}
  }
  setup()
  function render(){
    const w=canvas.width,h=canvas.height
    if(!gas||gl.isContextLost()){fallback(w,h);return}
    const use=p=>{
      gl.useProgram(p.id)
      gl.uniform2f(p.s,w,h)
      gl.uniform1f(p.t,time)
      gl.uniform1f(p.v,value)
    }
    gl.viewport(0,0,w,h)
    use(gas)
    gl.disable(gl.BLEND)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    use(sparks)
    gl.drawArrays(gl.POINTS,0,1560)
    ctx.drawImage(canvasGL,0,0)
  }
  let paper, budget=850000, lag=0
  function fallback(w,h){
    // A low-resolution light field plus full-resolution caustics, redrawn only on edits.
    if(!paper)paper=document.createElement('canvas')
    const z=Math.min(1,360/w,300/h)
    const W=paper.width=Math.max(1,Math.round(w*z)),H=paper.height=Math.max(1,Math.round(h*z))
    const c=paper.getContext('2d'),image=c.createImageData(W,H),pixels=image.data
    const {cos,sin,exp,log,atan2,sqrt,PI}=Math
    const C=cos(.43),S=sin(.43),rad=.29+.035*value,l=1.68+4.53*value,phase=time*.143
    const bell=x=>exp(-x*x)
    let seed=345659
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    for(let j=0,i=0;j<H;j++)for(let k=0;k<W;k++,i+=4){
      const x=(2*k+1-W)/H,y=(H-2*j-1)/H
      const u=x*C+y*S,b=(y*C-x*S)*1.34
      const r=sqrt(u*u+b*b)/(1-.135*b)
      const a=atan2(b,u),X=log(Math.max(.03,r/rad))
      const d=a+X*l+phase,rr=sin(d+.045*sin(d*5+X))
      const Y=X-.04*sin(2*a+2*X+phase)
      const z=bell(rr*1.65),hot=bell(rr*7)
      const halo=bell((X-.14)*3.8),ring=bell(Y*24),o=.5+.5*sin(a+.86)
      const m=bell((cos(a+1.13)-.58)*2.3)*(.58+.42*cos(d-.8))
      const gain=(.62+.18*cos(a+.68)+.14*random())*bell((r-.33)/1.13)
      const shine=gain*(.17+.48*z+.42*hot+.55*halo+.41*ring)*Math.min(1,Math.max(0,6*X+1))
      const lum=gain*(.35*ring+.4*hot+.13*z)*bell((X-.18)/.73)*Math.min(1,Math.max(0,6*X+1))
      const h=.8*bell((x-.274)*11)*bell((y-.105)*12)
      pixels[i]=3+245*(1-exp(-1.42*(lum+(.08+.38*o+.44*m)*shine+.7*h)))
      pixels[i+1]=3+250*(1-exp(-1.42*(lum+(.34-.2*o-.04*m)*shine+.21*h)))
      pixels[i+2]=9+245*(1-exp(-1.55*(lum+(.96-.21*m)*shine+.56*h)))
      pixels[i+3]=255
    }
    c.putImageData(image,0,0)
    ctx.drawImage(paper,0,0,w,h)
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(h/2,-h/2);ctx.rotate(.43)
    ctx.globalCompositeOperation='lighter'
    function point(a,r){
      const y=sin(a)*r,f=1/(1+.135*y)
      ctx.lineTo(r*cos(a)*f,y/1.34*f)
    }
    for(let i=0;i<135;i++){
      const x0=random()*.72-.04,delta=(random()-.5)*.83
      const arc=random()*1.12+.43,light=.038+random()*.17
      ctx.beginPath()
      for(let k=0;k<=120;k++){
        const X=x0+arc*k/120
        const a=-X*l-phase+PI*(i%2)+delta+.021*sin(9*X+delta*3)
        point(a,rad*exp(X))
      }
      ctx.lineWidth=(1.1+random()*1.3)/h
      ctx.strokeStyle=i%2?'#aac9ff':'#f0baff'
      ctx.globalAlpha=light*bell(delta*4)
      ctx.stroke()
    }
    for(let i=0;i<2;i++){
      ctx.beginPath()
      for(let k=0;k<=220;k++){
        const a=PI*2*k/220
        point(a,rad*(1+.04*sin(2*a+phase)+.039*i))
      }
      ctx.lineWidth=2/h;ctx.globalAlpha=.43-.2*i;ctx.strokeStyle='#ffdbff';ctx.stroke()
    }
    for(let i=0;i<650;i++){
      const d=random(),r=.001+d**5*.007
      ctx.beginPath();ctx.arc((random()-.5)*3.4,(random()-.5)*3.4,r,0,2*PI)
      ctx.globalAlpha=(.06+.52*random())*(1-d**2);ctx.fillStyle=i%2?'#a59fff':'#ebd2ff';ctx.fill()
    }
    ctx.restore()
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(budget/(w*h)))
    const a=Math.round(w*scale),b=Math.round(h*scale)
    if(canvas.width!==a||canvas.height!==b||canvasGL.width!==a||canvasGL.height!==b){
      canvas.width=canvasGL.width=a
      canvas.height=canvasGL.height=b
      painted=false
    }
    schedule()
  }
  function schedule(){
    if(!dead&&!frame&&running&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  function tick(now){
    frame=0
    if(dead||!running||document.hidden||!canvas.clientWidth||!canvas.clientHeight)return
    if(!painted||now-prev>42){
      if(!rm.matches&&prev&&!held){
        const elapsed=now-prev
        time+=Math.min(.1,elapsed/1000)
        lag=elapsed>80&&elapsed<300?lag+1:Math.max(0,lag-1)
        if(lag>=8&&budget>295000){lag=0;budget=Math.max(295000,budget*.63);resize()}
      }
      prev=now
      render();painted=true
    }
    if(!rm.matches&&gas&&!held)schedule()
  }
  function set(v){
    value=Math.min(1,Math.max(0,Number(v)||0));painted=false;schedule()
  }
  const io=new IntersectionObserver(e=>{running=e[e.length-1].isIntersecting;if(running){prev=0;schedule()}})
  const ro=new ResizeObserver(resize)
  const ac=new AbortController()
  const listen=(e,n,f)=>e.addEventListener(n,f,{signal:ac.signal})
  listen(document,'visibilitychange',schedule)
  listen(rm,'change',schedule)
  listen(canvasGL,'webglcontextlost',e=>{e.preventDefault();gas=null;painted=false;schedule()})
  listen(canvasGL,'webglcontextrestored',()=>{setup();painted=false;schedule()})
  listen(canvas,'pointerdown',e=>{
    if(e.button!==0||active!==-1)return
    sx=e.clientX;active=e.pointerId;anchor=value
    canvas.setPointerCapture(active)
  })
  listen(canvas,'pointermove',e=>{
    if(active!==e.pointerId)return
    set(anchor+(e.clientX-sx)/(.67*canvas.clientWidth))
    canvas.dispatchEvent(new CustomEvent('changeart',{detail:value}))
  })
  listen(canvas,'lostpointercapture',e=>{if(e.pointerId===active)active=-1})
  io.observe(canvas);ro.observe(canvas);resize()
  return {set,animated:!!gas,pause(v){held=v;prev=0;schedule()},destroy(){
    dead=true
    cancelAnimationFrame(frame)
    ac.abort();io.disconnect();ro.disconnect()
    if(gl&&!gl.isContextLost()){if(gas)gl.deleteProgram(gas.id);if(sparks)gl.deleteProgram(sparks.id)}
    canvasGL.width=canvasGL.height=1
    if(gl)gl.getExtension('WEBGL_lose_context')?.loseContext()
    canvas.style.touchAction=touch;canvas.style.cursor=cursor
  }}
}
// Keep the same canvas and controls when entering the expanded view.
const theatre=document.querySelector('.theatre')
const screen=theatre.querySelector('.film-body')
const pieces=[...document.querySelectorAll('.piece')]
const controls=new Map()
const initArt={spiral:initOrderArt,defects:initDefectArt,vortex:initVortexArt}
const still=matchMedia('(prefers-reduced-motion:reduce)')
const cue=document.createElement('button')
cue.className='cue'
cue.type='button'
theatre.querySelector('.film-steps span').replaceWith(cue)
let index=-1,anchor=null,loop=0,phase=0,previous=0,opener=null
const cap=n=>Math.max(0,Math.min(1,n))
function stopSweep(){
 cancelAnimationFrame(loop)
 loop=0
 previous=0
 cue.textContent='▷  Play scene'
 cue.setAttribute('aria-pressed','false')
}
stopSweep()
function sweep(time){
 if(!theatre.open||document.hidden||index<0){stopSweep();return}
 const dt=previous?Math.min(80,time-previous):0
 previous=time
 phase+=dt*.00055
 const v=.5-.5*Math.cos(phase)
 const item=controls.get(pieces[index])
 item.update(v,true)
 loop=requestAnimationFrame(sweep)
}
cue.onclick=()=>{
 if(loop)return stopSweep()
 const item=controls.get(pieces[index])
 phase=Math.acos(1-2*item.value())
 cue.textContent='Ⅱ  Pause scene'
 cue.setAttribute('aria-pressed','true')
 loop=requestAnimationFrame(sweep)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSweep()})
still.addEventListener('change',()=>{if(still.matches)stopSweep()})
function returnPiece(){
 if(index<0)return
 const piece=pieces[index]
 anchor.replaceWith(piece)
 anchor=null
 index=-1
}
function showPiece(i){
 stopSweep()
 returnPiece()
 index=(i+pieces.length)%pieces.length
 const piece=pieces[index]
 anchor=document.createElement('div')
 anchor.className='anchor'
 anchor.style.height=piece.offsetHeight+'px'
 piece.replaceWith(anchor)
 screen.append(piece)
 theatre.dataset.effect=piece.dataset.effect
 theatre.querySelector('strong').textContent=piece.dataset.number+'   /   '+piece.dataset.title
 cue.hidden=!controls.has(piece)
 if(!theatre.open){
  opener=piece.querySelector('.expand')
  theatre.showModal()
  theatre.querySelector('.exit').focus({preventScroll:true})
 }
}
theatre.querySelector('.exit').onclick=()=>theatre.close()
theatre.querySelector('.prev').onclick=()=>showPiece(index-1)
theatre.querySelector('.forward').onclick=()=>showPiece(index+1)
theatre.addEventListener('keydown',e=>{
 if(e.target.type==='range')return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  showPiece(index+(e.key==='ArrowRight'?1:-1))
 }
})
theatre.addEventListener('close',()=>{
 stopSweep()
 returnPiece()
 opener?.focus({preventScroll:true})
})
pieces.forEach((pane,i)=>{
 const id=pane.dataset.effect
 const slider=pane.querySelector('input'), out=pane.querySelector('output'), canvas=pane.querySelector('canvas')
 const open=pane.querySelector('.expand')
 if(theatre.showModal){
  open.setAttribute('aria-label','Expand '+pane.dataset.title)
  open.hidden=false
  open.onclick=()=>showPiece(i)
 }
 try{
  const art=initArt[id](canvas)
  function update(v,redraw){
   v=cap(v)
   const state=id==='spiral'?['Red','Amber','Gold','Green','Cyan','Azure','Blue'][[.10,.25,.39,.58,.75,.90,1.01].findIndex(x=>v<x)]
    :id==='defects'?(v<.45?'Apart':v<.95?'Closer':v<.995?'Touching':'Merged'):(v<.34?'Loose':v<.70?'Curved':'Tight')
   const position=String(Math.round(v*100))
   if(slider.value!==position)slider.value=position
   if(out.value!==state)out.value=state
   slider.setAttribute('aria-valuetext',position+'%, '+state)
   if(redraw)art.set(v)
  }
  controls.set(pane,{update,value:()=>slider.valueAsNumber/100})
  canvas.addEventListener('changeart',e=>{stopSweep();update(e.detail,false)})
  canvas.addEventListener('pointerdown',stopSweep)
  slider.addEventListener('pointerdown',stopSweep)
  slider.oninput=()=>{stopSweep();update(slider.valueAsNumber/100,true)}
  slider.oninput()
  if(art.pause&&art.animated&&!still.matches){
    const button=document.createElement('button')
    button.type='button'
    button.className='freeze'
    let held=false
    function label(){button.textContent=held?'Play':'Pause';button.setAttribute('aria-label',button.textContent+' vortex motion')}
    button.onclick=()=>{held=!held;art.pause(held);label()}
    label();pane.querySelector('.tune').append(button)
  }
 }catch(e){
  canvas.hidden=true
  pane.querySelector('.tune').hidden=true
  console.warn('Using the still illustration.',e)
 }
})

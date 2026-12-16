'use strict'

// Only discrete, published frames. Coordinates are in the full source figures.
;(()=>{
 const lab=document.querySelector('#experiments')
 const get=id=>lab.querySelector('#'+id)
 const slider=get('state')
 const samples=get('samples')
 const enlarged=get('enlarged')
 const switches=lab.querySelectorAll('[data-exp]')
 const patterns=lab.querySelectorAll('[data-i]')
 const strength={
  unit:'V/μm', values:['1.17','1.45','1.88'],
  width:1500,height:1789,frameWidth:309,frameHeight:231,
  // Yuan et al., Science Advances (2019), Fig. 4B. Rows i, ii and iii.
  position:(i,row)=>[[56,408,760][i],[864,1149,1434][row]],
  title:get('question').innerHTML,copy:get('labcopy').textContent,
  label:'Electric field',hint:get('stateHint').textContent,
  caption:'C.-L. Yuan et al. · Science Advances (2019) · Fig. 4 · CC BY-NC 4.0',
  alt:'Light-written rings, a Fresnel lens and a grating, with field-dependent colors and diffraction patterns.'
 }
 const frequency={
  unit:'kHz', values:['1.0','11.5','19.5','32.0','44.0','60.0','73.5','99.0','116.0'],
  width:1484,height:1806,frameWidth:247,frameHeight:182,
  // Liu et al., Nature Communications (2022), Fig. 2a. The second row reads right to left.
  position:i=>[[340,4],[641,4],[940,4],[1233,4],[1233,405],[941,411],[641,410],[340,411],[45,411]][i],
  title:'What if only the <em>frequency changes?</em>',
  copy:'In a separate experiment, we kept the field strength at 0.52 V/μm. Changing the frequency alone moved the reflection band across the visible spectrum.',
  label:'Frequency',hint:'Nine recorded frequencies. Each step selects a measured frame.',
  caption:'B. Liu, C.-L. Yuan, H.-L. Hu et al. · Nature Communications (2022) · Fig. 2 · CC BY 4.0',
  alt:'Polarized microscope images, spectra and temperature measurements as the driving frequency changes.'
 }
 const experiments={sa:strength,nc:frequency}
 const selected={sa:1,nc:3}
 let mode='sa',pattern=0
 function press(button,active){button.setAttribute('aria-pressed',String(active))}
 function label(i){const exp=experiments[mode];return exp.values[i]+' '+exp.unit}
 function select(i){
  selected[mode]=i
  slider.value=i
  get('value').value=label(i)
  slider.setAttribute('aria-valuetext',label(i))
  const sample=samples.children[i]
  enlarged.replaceChildren(sample.firstElementChild.cloneNode(true))
  enlarged.setAttribute('aria-label',sample.getAttribute('aria-label')+' · open full figure')
  Array.from(samples.children).forEach((b,n)=>press(b,n===i))
 }
 function render(){
  const exp=experiments[mode]
  const field=exp===strength
  const url=lab.querySelector('[data-exp="'+mode+'"]').dataset.image
  lab.style.setProperty('--frame','url("'+url+'")')
  lab.classList.toggle('freq',!field)
  lab.querySelectorAll('[id^="source-"]').forEach(s=>s.hidden=s.id!=='source-'+mode)
  get('fixed').hidden=field
  get('patterns').hidden=!field
  get('question').innerHTML=exp.title
  get('labcopy').textContent=exp.copy
  get('setting').textContent=exp.label
  get('stateHint').textContent=exp.hint
  slider.max=exp.values.length-1
  switches.forEach(b=>press(b,b.dataset.exp===mode))
  patterns.forEach((b,n)=>press(b,n===pattern))
  samples.replaceChildren()
  const {width,height,frameWidth:w,frameHeight:h}=exp
  exp.values.forEach((value,i)=>{
   const [x,y]=exp.position(i,pattern)
   const b=document.createElement('button')
   b.type='button'
   b.className='sample'
   b.setAttribute('aria-label',(field?patterns[pattern].textContent:'Microscope image')+' · '+label(i))
   const photo=document.createElement('span')
   photo.style.aspectRatio=w+'/'+h
   photo.style.backgroundSize=(width/w*100)+'% auto'
   photo.style.backgroundPosition=(x*100/(width-w))+'% '+(y*100/(height-h))+'%'
   b.appendChild(photo)
   if(field)b.append(document.createTextNode(label(i)))
   b.onclick=()=>select(i)
   samples.appendChild(b)
  })
  select(selected[mode])
  enlarged.onclick=get('showfigure').onclick=()=>showFullImage(url,exp.alt,exp.caption)
 }
 switches.forEach(b=>b.onclick=()=>{mode=b.dataset.exp;render()})
 patterns.forEach(b=>b.onclick=()=>{pattern=Number(b.dataset.i);render()})
 slider.oninput=()=>select(slider.valueAsNumber)
 render()
 lab.hidden=false
 document.getElementById('lab-link').hidden=false
})()

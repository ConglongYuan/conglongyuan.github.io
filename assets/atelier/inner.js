'use strict'
const menu=document.querySelector('#menu')
const closeNav=()=>menu.setAttribute('aria-expanded','false')
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true')))
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeNav()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeNav();menu.focus()}})
const portrait=document.querySelector('.portrait')
const portraitView=document.querySelector('#portrait-view')
if(portrait && portraitView?.showModal){
 portrait.setAttribute('aria-haspopup','dialog')
 portrait.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  portraitView.showModal()
 })
 portraitView.addEventListener('click',e=>{if(e.target===portraitView)portraitView.close()})
}
const fullImage=document.getElementById('fullpic')
function showFullImage(url,description,caption){
 if(!fullImage?.showModal){location.href=url;return}
 const photo=fullImage.querySelector('img')
 photo.alt=description
 photo.src=url
 fullImage.querySelector('p').textContent=caption
 fullImage.showModal()
}
if(fullImage){
 fullImage.addEventListener('click',e=>{if(e.target===fullImage)fullImage.close()})
 const art=document.querySelector('.spread .zoom')
 if(art&&fullImage.showModal){
  art.setAttribute('aria-haspopup','dialog')
  art.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   const caption=art.nextElementSibling
   showFullImage(art.href,art.querySelector('img').alt,caption.querySelector('i').textContent+' · '+caption.querySelector('small').textContent)
  })
 }
}
const gallery=document.querySelector('.gallery')
if(gallery){
 const light=document.querySelector('#lightbox'),img=light.querySelector('img')
 const year=document.querySelector('#year'),query=document.querySelector('#query'),result=document.querySelector('#result')
 const prev=light.querySelector('.prior'),next=light.querySelector('.later')
 const figuresOnly=document.getElementById('figures-only')
 figuresOnly.hidden=false
 let items=[],position=0
 function show(i){
  position=(i+items.length)%items.length
  const a=items[position]
  img.hidden=false
  img.alt=a.querySelector('img').alt
  img.src=a.href
  light.querySelector('p').textContent=a.dataset.label
  light.querySelector('small').textContent=(position+1)+' / '+items.length
  prev.disabled=next.disabled=items.length===1
 }
 for(const a of document.querySelectorAll('.artlink')){
  a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||typeof light.showModal!=='function')return
   e.preventDefault()
   items=[...document.querySelectorAll(a.closest('.shelf')?'.shelf a':'.pub:not([hidden]) .toc')]
   show(items.indexOf(a))
   light.showModal()
  })
 }
 prev.onclick=()=>show(position-1)
 next.onclick=()=>show(position+1)
 light.querySelector('.close-image').onclick=()=>light.close()
 light.addEventListener('click',e=>{if(e.target===light)light.close()})
 light.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(position+(e.key==='ArrowRight'?1:-1))}
 })
 let start=null
 img.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 img.addEventListener('touchmove',e=>{if(e.touches.length!==1)start=null},{passive:true})
 img.addEventListener('touchend',e=>{
   if(!start||e.touches.length)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)show(position+(dx<0?1:-1))
   start=null
 },{passive:true})
 const normal=t=>t.normalize('NFKC').toLowerCase().replace(/[‐‑–—−-]/g,' ').replace(/\s+/g,' ').trim()
 const rows=[...document.querySelectorAll('.pub')].map(el=>({el,terms:normal(el.textContent+' '+el.dataset.doi+' '+el.closest('.annual').dataset.year)}))
 function filter(){
  let count=0
  const onlyFigures=figuresOnly.getAttribute('aria-pressed')==='true'
  const search=normal(query.value)
  const keys=search.split(' ')
  for(const x of rows){
   const ok=(!onlyFigures||x.el.querySelector('.paper-figure'))&&(!year.value||x.el.closest('.annual').dataset.year===year.value)&&keys.every(k=>x.terms.includes(k))
   x.el.hidden=!ok
   if(ok)count++
  }
  for(const annual of document.querySelectorAll('.annual'))annual.hidden=!annual.querySelector('.pub:not([hidden])')
  result.parentElement.hidden=!search&&!year.value&&!onlyFigures
  result.textContent=count===0?'No matching papers.':count+(count===1?' paper':' papers')
 }
 figuresOnly.addEventListener('click',()=>{
  figuresOnly.setAttribute('aria-pressed',String(figuresOnly.getAttribute('aria-pressed')!=='true'))
  filter()
 })
 query.addEventListener('input',filter)
 year.addEventListener('change',filter)
 document.querySelector('.clear').onclick=()=>{figuresOnly.setAttribute('aria-pressed','false');query.value='';year.value='';filter();query.focus()}
 window.addEventListener('pageshow',filter)
 filter()
}

import {brand,theme} from '/shared/components/header.js'
import {icon} from '/shared/components/icons.js'
import {el,$} from '/shared/core/dom.js'
const mast=$('.mast'),tools=$('.tools'),menu=$('#links')
mast.prepend(brand('#home'));tools.prepend(theme())
$('.wordmark').append(brand('#home'))
const toggle=el('button',{id:'menu','aria-label':'Navigation','aria-expanded':'false','aria-controls':'links'},icon('menu',24))
tools.append(toggle)
function expand(show){
 menu.classList.toggle('open',show);toggle.setAttribute('aria-expanded',String(show))
 toggle.replaceChildren(icon(show?'x':'menu',24))
}
toggle.onclick=()=>expand(!menu.classList.contains('open'))
menu.onclick=()=>expand(false)
addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)})
;[420,760,310,590,1100,850,360].forEach((amount,i)=>{
 const bar=el('i');bar.style.height=amount/14+'px'
 $('#week').append(el('span',{title:'₹'+amount},bar,['M','T','W','T','F','S','S'][i]))
})
const sections=[...document.querySelectorAll('main section')]
let s=[]
function position(){
 let i=s.findLastIndex(x=>x<=scrollY)
 if(i<0)return 0
 if(i===s.length-1)return i
 return i+(scrollY-s[i])/(s[i+1]-s[i])
}
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const set=$('#set')
// Keep annotations near their subject during the first part of a turn.
// Native scroll still determines the camera and all links remain keyboard accessible.
const labels=sections.map(section=>[...section.querySelectorAll('h1,.intro,.edge,.chapter,.planning>.ledger')])
function compose(){
 if(!document.body.classList.contains('live'))return
 const p=position(),height=set.clientHeight
 const between=Math.min(1,Math.max(0,(.164-Math.abs(p%1-.5))*35))
 set.style.setProperty('--between',between)
 const a=Math.min(1,Math.max(0,p-3)),rise=a*a*(3-2*a)
 set.style.setProperty('--rise',rise)
 set.style.setProperty('--labels',Math.max(0,Math.min(1,(p-1.79)*8,(2.27-p)*8),Math.min(1,(p-3.74)*8,(4.19-p)*8)))
 set.style.setProperty('--values',Math.max(0,Math.min(1,(.27-Math.abs(p-2))*10)))
 set.dataset.phase=Math.floor(p)
 set.dataset.direction=['Inside the wallet','Sorting by category','Filling the meters','Comparing totals','Checking limits','Counting the remainder','Back in the wallet'][Math.floor(p)]||''
 const phone=matchMedia('(max-aspect-ratio:1.02)').matches
 labels.forEach((group,i)=>{
  const d=p-i
  for(const label of group){
   const delta=Math.abs(d),edge=label.classList.contains('edge')
   const extent=edge?.16:.348
   const shown=Math.min(1,Math.max(0,(extent-delta)/(extent*.71)))
   const x=(i===1||i===3?1:i===2?0:-1)*Math.pow(1-shown,2)*5
   const stay=i===2?.99:i===4?.91:phone?.84:.63
   // Translate children only. The sections remain stable scroll anchors.
   label.style.translate=shown>0?x+'vw '+d*stay*height+'px':'none'
   label.style.opacity=shown
   label.style.pointerEvents=shown<.25?'none':''
  }
 })
}
function resize(){
 s=sections.map(n=>n.offsetTop);compose()
}
resize();addEventListener('resize',resize)
let mounted=false,starting=false,failed=false
function hideScene(){
 document.body.classList.remove('live')
 for(const label of labels.flat()){
  for(const k of ['translate','opacity','pointer-events'])label.style.removeProperty(k)
 }
}
async function chooseScene(){
 if(motion.matches||failed){hideScene();return}
 if(starting)return
 if(!mounted){
  starting=true
  try{
   const {mount}=await import('./scene.js')
   await mount(set,position)
   mounted=true
   addEventListener('scroll',compose,{passive:true})
   new ResizeObserver(resize).observe($('main'))
   set.addEventListener('webglcontextlost',()=>{failed=true;hideScene()},true)
  }catch(error){
   failed=true
   console.warn('Using the still life.',error.message)
  }finally{starting=false}
 }
 if(!failed&&!motion.matches){
  document.body.classList.add('live')
  resize()
 }
}
motion.addEventListener('change',chooseScene)
await chooseScene()
document.body.classList.add('ready')

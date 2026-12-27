import {guard} from './auth-guard.js'
import {api} from './api.js'
import {toast} from '../components/toast.js'

const pages=['home','budget','addtr','alerts','history']
const titles=['Home','Budget','Add Transaction','Alerts','Transaction History']
const scroller=()=>document.querySelector('.page-scroll')
const route=()=>pages.indexOf(location.pathname.slice(1,-5))
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const mobile=matchMedia('(max-width:850px), (pointer:coarse) and (max-width:1100px)')
let index=route(),busy=false,controller=new AbortController()
function moduleFor(i){return import('/'+pages[i]+'/'+pages[i]+'.js')}

// Load into a detached main, keeping the current page and dock in place until
// the new session check and page data have both arrived.
function styleFor(i){
 const href='/'+pages[i]+'/'+pages[i]+'.css'
 let sheet=document.querySelector('link[href="'+href+'"]')
 if(sheet)return Promise.resolve(sheet)
 return new Promise((resolve,reject)=>{
  sheet=Object.assign(document.createElement('link'),{rel:'stylesheet',media:'not all',href})
  sheet.onload=()=>resolve(sheet)
  sheet.onerror=()=>{sheet.remove();reject(Error('The page style could not load.'))}
  document.head.append(sheet)
 })
}
async function navigate(next,push=true){
 if(next<0||next>=pages.length||busy)return
 if(next===index){scroller().scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});return}
 busy=true
 const dock=document.querySelector('.dock')
 const links=Array.from(dock.children)
 const old=document.querySelector('main')
 const incoming=old.cloneNode(false)
 const nextController=new AbortController()
 const direction=next>index?1:-1
 const url=links[next].getAttribute('href')
 links[next].classList.add('pending')
 dock.setAttribute('aria-busy','true')
 old.inert=true
 try{
  const [{render},sheet,user]=await Promise.all([moduleFor(next),styleFor(next),api('/auth/me')])
  const ready=await render(incoming,user,nextController.signal,new URL(url,location.href))
  const swap=()=>{
   controller.abort();controller=nextController
   document.querySelector('link[href="/'+pages[index]+'/'+pages[index]+'.css"]').media='not all'
   sheet.media='all'
   if(push)history.pushState(null,'',url)
   index=next;document.title=titles[index]+' · Expense Tracker'
   links.forEach((a,i)=>i===index?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
   old.replaceWith(incoming)
   incoming.tabIndex=-1
   scroller().scrollTo({top:0,behavior:'instant'})
   incoming.focus({preventScroll:true})
   ready?.()
  }
  if(!motion.matches&&document.startViewTransition){
   document.documentElement.dataset.turn=direction>0?'next':'prev'
   const transition=document.startViewTransition(swap)
   await transition.finished
  }else{
   swap()
   if(!motion.matches)incoming.animate([{transform:'translateX('+direction*12+'%)',opacity:.2},{transform:'none',opacity:1}],{duration:230,easing:'ease-out'})
  }
 }catch(error){
  nextController.abort()
  if(!push)location.reload()
  else if(error.status!==401)toast(error.message,true)
 }finally{
  delete document.documentElement.dataset.turn
  old.inert=false;links[next].classList.remove('pending');dock.removeAttribute('aria-busy')
  busy=false
 }
}
function swipe(){
 const excluded='a,button,input,textarea,label,[contenteditable],glass-choice,.choice-list,dialog,summary,.bar-chart,.breakdown,.dock,[role=slider]'
 let start=null
 const stop=()=>{start=null}
 document.addEventListener('touchstart',e=>{
  stop()
  if(!mobile.matches||busy||e.touches.length!==1||e.target.closest(excluded))return
  if(document.querySelector('dialog[open],.choice-button[aria-expanded=true]')||document.activeElement.matches('input,textarea,[contenteditable=true]'))return
  const {clientX:x,clientY:y}=e.touches[0]
  if(x<22||x>innerWidth-22)return
  start={x,y,scroll:scroller().scrollTop,time:e.timeStamp}
 },{passive:true})
 document.addEventListener('touchmove',e=>{
  if(!start)return
  if(e.touches.length!==1||Math.abs(scroller().scrollTop-start.scroll)>5)return stop()
  const dx=e.touches[0].clientX-start.x,dy=e.touches[0].clientY-start.y
  if(Math.abs(dy)>9&&Math.abs(dx)<Math.abs(dy)*1.55)stop()
 },{passive:true})
 document.addEventListener('touchcancel',stop,{passive:true})
 document.addEventListener('touchend',e=>{
  if(!start)return
  const {x,y,scroll,time}=start;stop()
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(Math.abs(scroller().scrollTop-scroll)>5||e.timeStamp-time>1500||Math.abs(dx)<Math.max(54,innerWidth*.14,Math.abs(dy)*1.8))return
  navigate(index+(dx<0?1:-1))
 },{passive:true})
}
await guard(async user=>{
 const main=document.querySelector('main')
 const {render}=await moduleFor(index)
 const ready=await render(main,user,controller.signal,new URL(location.href))
 ready?.()
 const dock=document.querySelector('.dock')
 dock.onclick=e=>{
  const a=e.target.closest('a')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
  e.preventDefault()
  navigate([...dock.children].indexOf(a))
 }
 addEventListener('popstate',()=>{
  if(busy||route()<0)return location.reload()
  if(index!==route()){
   document.querySelectorAll('dialog[open]').forEach(d=>d.close())
   navigate(route(),false)
  }
 })
 swipe()
})

;(()=>{
 const root=document.documentElement
 const preview=location.protocol==='file:'
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const small=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=4||navigator.connection?.saveData
 root.toggleAttribute('data-economy',Boolean(small))
 let stored
 try{if(!preview)stored=localStorage.getItem('theme')}catch{}
 root.dataset.theme=stored||(preview?'light':matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')
 let busy=false

 // A continuous, rippled pool, tapered jets with bulbous tips and free drops.
 // Keep the path command sequence stable so the browser interpolates the contour.
 const {sin,cos,PI,max,min,hypot}=Math
 const clamp=x=>min(1,max(0,x))
 const xy=(x,y)=>x.toFixed(1)+' '+y.toFixed(1)
 function splatter(cx,cy){
  const reach=hypot(max(cx,innerWidth-cx),max(cy,innerHeight-cy))
  const count=small?60:96, jets=small?12:20, drops=small?46:88
  const jitter=i=>.5+.5*sin(i*78.31+sin(13*i)*18.7)
  function dot(x,y,r){
   // Two cubics are sufficient for tiny satellite droplets.
   return 'M'+xy(x-r,y)+'C'+xy(x-r,y-1.34*r)+' '+xy(x+r,y-1.34*r)+' '+xy(x+r,y)+'C'+xy(x+r,y+1.34*r)+' '+xy(x-r,y+1.34*r)+' '+xy(x-r,y)+'Z'
  }
  return Array.from({length:13},(_,i)=>{
   const t=i/12,front=t*(.76+.53*t),rough=1-clamp((t-.71)*3.45)
   const point=j=>{
    const a=2*PI*j/count
    const r=reach*front*(1+rough*(.14*sin(5*a+.8)+.09*sin(11*a-.5)+.045*sin(18*a+.55)+.037*sin(29*a+2*t)))
    return [cx+cos(a)*r,cy+sin(a)*r]
   }
   const middle=([x,y],[a,b])=>xy((x+a)/2,(y+b)/2)
   let path='M'+middle(point(-1),point(0))
   for(let j=0;j<count;j++)path+='Q'+xy(...point(j))+' '+middle(point(j),point(j+1))
   path+='Z'
   for(let j=0;j<jets;j++){
    const a=2*PI*(j+.29*jitter(j))/jets+.071
    const start=front*.61
    const end=front+(1.1+jitter(j+1)*1.72)*t*(1-t)*.39
    const width=(.016+.055*jitter(j+4))*Math.sqrt(front)
    const bend=(jitter(j+9)-.5)*.158*sin(PI*t)
    const at=(u,v)=>xy(cx+reach*(cos(a)*u-sin(a)*v),cy+reach*(sin(a)*u+cos(a)*v))
    const mid=start+(end-start)*.73
    path+='M'+at(start,-width*2.8)+'C'+at(mid,-width*2.25)+' '+at(mid,bend-width*.12)+' '+at(end,bend-width*.17)
    path+='C'+at(end+width*1.55,bend-width*1.85)+' '+at(end+width*1.55,bend+width*1.85)+' '+at(end,bend+width*.2)
    path+='C'+at(mid,bend+width*.24)+' '+at(mid,width*.26)+' '+at(start,width*2.1)+'Z'
   }
   for(let j=0;j<drops;j++){
    const a=j*2.39996+.17*sin(j*5)
    const d=reach*(.19+.92*jitter(j+30)),launch=clamp((t-d/reach*.34)*14)
    const r=launch*reach*(.0028+.019*jitter(j+150)**3)*(1+.6*t)
    path+=dot(cx+d*cos(a)*(.86+.25*t),cy+d*sin(a)*(.86+.25*t)+t*t*32,r)
   }
   return {clipPath:'path("'+path+'")'}
  })
 }
 document.addEventListener('click',async event=>{
  const button=event.target.closest('#theme')
  if(!button||busy||root.dataset.turn)return
  busy=true
  const next=root.dataset.theme==='light'?'dark':'light'
  const change=()=>{
   root.dataset.theme=next
   try{if(!preview)localStorage.setItem('theme',next)}catch{}
  }
  const fade=async()=>{
   change()
   if(root.animate)await root.animate([{opacity:.67},{opacity:1}],{duration:155}).finished.catch(()=>{})
  }
  try{
   if(reduced.matches||!document.startViewTransition||!CSS.supports('clip-path','path("M0 0L1 2Z")')){
    await fade();return
   }
   const {x,y,width,height}=button.getBoundingClientRect()
   const frames=splatter(x+width/2,y+height/2)
   root.dataset.inking=next
   const transition=document.startViewTransition(change)
   await transition.ready
   const ink=root.animate(frames,{duration:1200,easing:'cubic-bezier(.26,.22,.61,.84)',pseudoElement:'::view-transition-new(root)'})
   await ink.finished.catch(()=>{})
   await transition.finished
  }catch{
   if(root.dataset.theme!==next)await fade()
  }finally{delete root.dataset.inking;busy=false}
 })
})()

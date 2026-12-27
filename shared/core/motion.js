;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const root=document.documentElement
 const count='#balance h1,#balance strong,#my-budget>h2,.budget-summary h2,.thirds .card h2,.grid>.card.compact h2,.ledger .total,.reminder strong,.ledger dd'
 const selector=count+',.bar-chart,.donut,.track,.ruler,#week'
 const money=new Intl.NumberFormat('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2})
 const integer=new Intl.NumberFormat('en-IN')
 const seen=new WeakSet()
 function play(node){
  if(node.matches(count)){
   const text=node.firstChild,original=text?.nodeValue
   if(!original)return
   const number=original.match(/[\d,]+(?:\.\d+)?/)?.[0]
   if(!number)return
   const value=Number(number.replaceAll(',',''))
   if(!Number.isFinite(value)||!value)return
   const formatter=number.includes('.')?money:integer
   const start=performance.now()
   const tick=now=>{
    const t=Math.min(1,Math.max(0,(now-start)/740))
    if(t===1||document.hidden||reduced.matches||!node.isConnected){text.nodeValue=original;return}
    text.nodeValue=original.replace(number,formatter.format(value*(1-(1-t)**3)))
    requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
  }else{
   if(node.matches('.bar-chart,#week'))Array.from(node.children).forEach((bar,i)=>bar.style.setProperty('--beat',Math.min(12,i)*34+'ms'))
   node.classList.add('run')
  }
 }
 if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting){
    observer.unobserve(target)
    if(!reduced.matches)play(target)
   }
  },{threshold:.15})
  function register(n){
   if(seen.has(n))return
   seen.add(n);observer.observe(n)
  }
  function scan(el){
   if(el.nodeType!==1)return
   if(el.matches(selector))register(el)
   el.querySelectorAll(selector).forEach(register)
  }
  scan(root)
  new MutationObserver(records=>{
   for(const {addedNodes,removedNodes} of records){
    for(const n of removedNodes)if(n.nodeType===1&&!n.isConnected){
     observer.unobserve(n)
     n.querySelectorAll(selector).forEach(child=>observer.unobserve(child))
    }
    for(const n of addedNodes)scan(n)
   }
  }).observe(root,{childList:true,subtree:true})
 }
 document.addEventListener('pointerdown',e=>{
  if(reduced.matches)return
  const control=e.target.closest('a,button,.choice-option')
  const glyph=control&&Array.from(control.querySelectorAll('svg,.logo,.tile,.action span')).find(n=>n.getClientRects().length)
  if(glyph?.animate&&!glyph.closest('.bar-chart'))glyph.animate([{scale:1},{scale:.78,rotate:'-7deg'},{scale:1.13,rotate:'5deg'},{scale:1,rotate:'0deg'}],{duration:360,easing:'ease-out'})
 },{passive:true})
})()

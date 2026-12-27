export function depth(card,signal){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const scroller=card.closest('.page-scroll')
 function move(){card.style.setProperty('--tilt',Math.max(-9,-scroller.scrollTop/30)+'deg')}
 scroller.addEventListener('scroll',move,{passive:true,signal});move()
}

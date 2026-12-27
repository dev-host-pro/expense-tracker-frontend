import {el,div,btn} from '../core/dom.js'
import {money,percent,decimal,paise} from '../core/format.js'
import {icon} from './icons.js'
const colors=['#367959','#c17739','#5d8292','#ae4936','#87945b','#c7a353','#3c7070','#956052','#688e7e','#ad9179']
const empty=()=>div('empty','No expenses in this period.')
function svgNode(tag,attrs){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v)
 return n
}
export function bars(rows){
 const max=Math.max(...rows.map(r=>Number(r.amount)))
 if(!max)return empty()
 const label=el('small',{'aria-live':'polite'},'Expenses · Select a bar to see the amount')
 const chart=div('bar-chart')
 for(const r of rows){
  const svg=svgNode('svg',{width:'100%',height:146,viewBox:'0 0 44 146',preserveAspectRatio:'none'})
  const h=Math.max(+r.amount?3:0,Number(r.amount)/max*140)
  svg.append(svgNode('rect',{x:6,y:146-h,width:32,height:h,rx:10,fill:'currentColor'}))
  const choose=()=>{
   label.textContent=r.label+' · '+money(r.amount)
   for(const x of chart.children)x.classList.toggle('chosen',x===b)
  }
  const b=btn('',choose,'bar');b.title=r.label+' '+money(r.amount)
  b.append(svg,el('small',{},r.label));b.onmouseenter=b.onfocus=choose
  chart.append(b)
 }
 return div('stack compact',label,chart)
}
export function donut(rows){
 if(!rows.length)return empty()
 const total=decimal(rows.reduce((sum,r)=>sum+paise(r.amount),0n))
 const svg=svgNode('svg',{viewBox:'0 0 124 124',width:188,height:188})
 const label=div('donut-label',el('small',{},'This month'),el('strong',{},money(total)))
 const legend=div('legend')
 let offset=0
 rows.forEach((r,i)=>{
  const part=percent(r.amount,total)
  const circle=svgNode('circle',{cx:62,cy:62,r:48,pathLength:100,fill:'none',stroke:colors[i],'stroke-width':17,
   transform:'rotate(-90 62 62)','stroke-dasharray':part+' '+(100-part),'stroke-dashoffset':-offset})
  offset+=part
  const title=svgNode('title',{});title.textContent=r.name+' '+money(r.amount);circle.append(title)
  const select=()=>{
   for(const n of svg.children)n.setAttribute('stroke-width',n===circle?23:16)
   label.replaceChildren(el('small',{},r.name),el('strong',{},money(r.amount)))
   for(const n of legend.children)n.setAttribute('aria-pressed',String(n===b))
  }
  const b=btn('',select,'row');const dot=icon(r.icon,19);dot.style.color=colors[i]
  b.append(dot,el('span',{class:'grow'},r.name),el('b',{},money(r.amount)),el('small',{},part+'%'))
  circle.onclick=select;circle.onmouseenter=select;svg.append(circle);legend.append(b)
 })
 return div('breakdown',div('donut',svg,label),legend)
}

import {div,el} from '../core/dom.js'
export function progress(value){
 const bar=el('i',{class:value>100?'over':value>=80?'near':''})
 bar.style.width=Math.min(100,Math.max(0,value))+'%'
 const node=div('track',bar)
 node.setAttribute('role','img');node.setAttribute('aria-label',value+'% spent')
 return node
}

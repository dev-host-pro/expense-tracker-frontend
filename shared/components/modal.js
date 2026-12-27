import {el,div,btn} from '../core/dom.js'
import {icon} from './icons.js'
export function modal(title,content){
 const d=el('dialog',{'aria-label':title},div('between',el('h2',{},title),el('button',{class:'icon-btn','aria-label':'Close',onclick:()=>d.close()},icon('x'))),content)
 document.body.append(d)
 d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()
 return d
}
export function confirmAction(title,message,action='Confirm'){
 return new Promise(resolve=>{
  const d=modal(title,div('stack',el('p',{},message),div('actions',btn('Cancel',()=>d.close()),btn(action,()=>d.close('yes'),'btn primary'))))
  d.addEventListener('close',()=>resolve(d.returnValue==='yes'))
 })
}

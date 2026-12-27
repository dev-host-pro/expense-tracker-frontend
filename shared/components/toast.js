import {icon} from './icons.js'
import {el} from '../core/dom.js'
export function toast(message,bad=false){
 document.querySelector('.toast')?.remove()
 const node=el('div',{role:bad?'alert':'status',class:'toast'+(bad?' bad':'')},message)
 if(!bad)node.prepend(icon('check',22))
 const dialogs=document.querySelectorAll('dialog[open]')
 ;(dialogs[dialogs.length-1]||document.body).append(node)
 setTimeout(()=>node.remove(),3800)
}
window.addEventListener('unhandledrejection',event=>toast(event.reason?.message||'Something went wrong.',true))

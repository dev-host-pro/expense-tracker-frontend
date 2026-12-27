import {el} from '../core/dom.js'
import {icon} from './icons.js'
export function navigation(page){
 const dock=el('nav',{class:'dock','aria-label':'Main navigation'})
 for(const [key,label,glyph] of [['home','Home','house'],['budget','Budget','wallet'],['addtr','Add','plus'],['alerts','Alerts','bell'],['history','History','history']]){
  dock.append(el('a',{href:'/'+key+'.html',id:'nav-'+key,'aria-current':key===page?'page':null,class:key==='addtr'?'add':''},icon(glyph,23),label))
 }
 // The scrollport ends before the raised Add button, including the safe area.
 const scrollport=el('div',{class:'page-scroll'})
 scrollport.append(document.querySelector('header'),document.querySelector('main'))
 document.body.prepend(scrollport)
 document.body.append(dock)
}

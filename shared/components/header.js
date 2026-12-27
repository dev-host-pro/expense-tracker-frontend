import {el,div} from '../core/dom.js'
import {icon} from './icons.js'
export const brand=(href='/')=>el('a',{class:'brand',href},el('img',{src:'/shared/assets/icons/logo.svg',class:'logo',alt:''}),'Expense Tracker')
export const theme=()=>el('button',{id:'theme',class:'icon-btn','aria-label':'Switch theme'},icon('moon'),icon('sun'))
export function header(profile=false){
 const target=el('a',{id:'profile',class:'icon-btn',href:profile?'/home.html':'/profile.html','aria-label':profile?'Back to Home':'Profile'},icon(profile?'back':'user'))
 document.querySelector('header').append(brand('/home.html'),div('row',theme(),target))
}

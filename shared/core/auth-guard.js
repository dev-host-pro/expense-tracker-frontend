import {api} from './api.js'
import {header} from '../components/header.js'
import {navigation} from '../components/bottom-nav.js'
import {el} from './dom.js'
import '../components/toast.js'
export async function guard(render){
 try{
  const user=await api('/auth/me')
  const page=location.pathname.slice(1,-5)
  header(page==='profile');navigation(page)
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  await render(user)
 }catch(e){
  if(e.status!==401)document.querySelector('main').replaceChildren(el('p',{class:'card'},e.message))
 }
}

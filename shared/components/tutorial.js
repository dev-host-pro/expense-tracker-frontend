import {el,div,btn,$} from '../core/dom.js'
import {api} from '../core/api.js'
import {toast} from './toast.js'
export function tutorial(){
 const steps=[
  ['balance','Your balance','See total income, expenses and the balance across all your transactions.'],
  ['spending','Explore spending','Compare days, weeks or months and select a bar for its value.'],
  ['my-budget','Plan a budget','Set a limit and track what remains.'],
  ['nav-alerts','Keep up with alerts','Check budget warnings and app updates.'],
  ['nav-history','Review history','Find, edit or remove a transaction.'],
  ['theme','Choose your theme','Switch between light and dark at any time.'],
  ['profile','Make it yours','Change your profile, settings or replay this tour.']
 ]
 let index=0,target
 const dialog=el('dialog',{class:'tour','aria-label':'Welcome tour'})
 document.body.append(dialog)
 async function finish(){
  try{
   await api('/profile/tutorial','PATCH',{})
   target?.classList.remove('spotlight');dialog.close();dialog.remove();$('.page-scroll').scrollTo(0,0)
  }catch(e){toast(e.message,true)}
 }
 dialog.oncancel=e=>{e.preventDefault();finish()}
 function show(){
  target?.classList.remove('spotlight')
  const [id,title,text]=steps[index]
  target=$('#'+id);target.classList.add('spotlight')
  const bottom=id.startsWith('nav-')
  dialog.classList.toggle('high',bottom)
  if(!bottom)target.scrollIntoView({block:'start',behavior:'instant'})
  const back=btn('Back',()=>{index--;show()});back.disabled=!index
  const next=btn(index===steps.length-1?'Finish':'Next',()=>{if(index===steps.length-1)finish();else{index++;show()}},'btn primary')
  dialog.replaceChildren(div('stack',el('small',{},'Step '+(index+1)+' of '+steps.length),el('h2',{},title),el('p',{},text),div('between wrap',btn('Skip',finish,'text-btn'),div('row',back,next))))
  next.focus({preventScroll:true})
 }
 dialog.showModal();show()
}

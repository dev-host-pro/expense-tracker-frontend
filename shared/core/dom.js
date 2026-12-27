import './motion.js'
export const $=(s,root=document)=>root.querySelector(s)
export function el(tag,attrs={},...children){
 const n=document.createElement(tag)
 for(const [key,val] of Object.entries(attrs)){
  if(val==null||val===false)continue
  if(key.startsWith('on'))n.addEventListener(key.slice(2),val)
  else n.setAttribute(key,val===true?'':String(val))
 }
 n.append(...children.flat().filter(x=>x!=null))
 return n
}
export const div=(cls,...kids)=>el('div',{class:cls},...kids)
export const btn=(label,fn,cls='btn')=>el('button',{type:'button',class:cls,onclick:fn},label)
export const link=(title,href,cls='btn')=>el('a',{href,class:cls},title)
export const field=(label,name,attrs={})=>el('label',{},label,el('input',{name,required:true,...attrs}))
export {select} from '../components/dropdown.js'
export const check=(title,name,checked=false)=>el('label',{class:'check'},el('input',{type:'checkbox',name,checked}),title)
export function tabs(options,current,change){
 const bar=div('tabs')
 for(const v of options){
  const b=btn(v,()=>{for(const x of bar.children)x.setAttribute('aria-pressed',String(b===x));change(v)},'')
  b.setAttribute('aria-pressed',String(v===current));bar.append(b)
 }
 return bar
}
export function formSubmit(form,action){
 const error=el('p',{class:'error full',role:'alert'})
 form.append(error)
 form.addEventListener('submit',async e=>{
  e.preventDefault()
  const button=e.submitter||$('button[type=submit]',form)
  if(button?.disabled)return
  if(button)button.disabled=true
  const feedback=$('.error',form)||error
  feedback.textContent=''
  try{await action(Object.fromEntries(new FormData(form)),form)}
  catch(err){feedback.textContent=err.message}
  finally{if(button)button.disabled=false}
 })
 return form
}
export const submit=title=>el('button',{type:'submit',class:'btn primary'},title)
export function passwordToggle(form){
 const c=check('Show password','show')
 c.onchange=()=>form.querySelectorAll('[autocomplete$=password]').forEach(n=>n.type=$('input',c).checked?'text':'password')
 return c
}
export const password=(label,name='password',old=false)=>field(label,name,{type:'password',autocomplete:old?'current-password':'new-password',maxlength:64,minlength:8})

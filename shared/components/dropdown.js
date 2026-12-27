import {icon} from './icons.js'
import {icons as categoryIcons} from '../core/constants.js'

// The named text field supplies native validity, reset and FormData semantics.
// The visible combobox keeps DOM focus while the listbox is in the top layer.
const symbols={...categoryIcons,UPI:'wallet',Cash:'cash','Debit Card':'card','Credit Card':'card',
 'Bank Transfer':'bank',Other:'dots',Active:'check',Suspended:'shield',All:'user',
 'Newest First':'down','Oldest First':'up'}
const fieldIcons={period:'calendar',sort:'history',user_id:'user',type:'bell',status:'user',category:'bag'}
let openChoice,serial=0
function tag(type,cls,text){
 const node=document.createElement(type)
 if(cls)node.className=cls
 if(text!=null)node.textContent=text
 return node
}
class GlassChoice extends HTMLElement{
 setup(title,name,items,initial,config){
  this.className='choice'
  this.name=name
  this.placeholder=config.placeholder||'Choose '+title.toLowerCase()
  const id='choice-'+ ++serial
  const caption=tag('label','choice-title',title)
  caption.id=id+'-label';caption.htmlFor=id
  const button=this.button=tag('button','choice-button')
  button.id=id;button.type='button'
  this.display=tag('span','choice-value')
  this.display.id=id+'-value'
  button.append(this.display,icon('chevron',17))
  const menu=this.menu=tag('div','choice-list')
  menu.id=id+'-list';menu.hidden=true
  if(menu.showPopover)menu.popover='manual'
  menu.setAttribute('role','listbox')
  menu.setAttribute('aria-labelledby',caption.id)
  const feedback=this.feedback=tag('span','choice-error')
  feedback.id=id+'-error';feedback.setAttribute('role','alert')
  const field=this.field=tag('input')
  field.hidden=true;field.name=name;field.autocomplete='off';field.required=config.required!==false
  for(const [key,value] of Object.entries({role:'combobox','aria-haspopup':'listbox','aria-expanded':false,
   'aria-required':field.required,'aria-labelledby':caption.id+' '+this.display.id,'aria-describedby':feedback.id,
   'aria-controls':menu.id}))button.setAttribute(key,String(value))
  this.append(caption,button,menu,feedback,field)
  field.oninvalid=e=>{
   e.preventDefault()
   button.setAttribute('aria-invalid','true')
   feedback.textContent=field.validationMessage||this.placeholder
   if(!field.form||field.form.querySelector(':invalid')===field)button.focus()
  }
  this.onReset=()=>queueMicrotask(()=>{this.close();this.sync()})
  button.onclick=()=>this.opened?this.close():this.open()
  button.onkeydown=e=>this.keys(e)
  // Touch also synthesizes mousedown. Keep focus on the trigger so a
  // focusable ancestor cannot dismiss the list before the option click.
  menu.onmousedown=e=>{if(e.target.closest('[role=option]'))e.preventDefault()}
  menu.onclick=e=>{
   const row=e.target.closest('[role=option]')
   if(row)this.choose(Number(row.dataset.index))
  }
  this.setOptions(items,initial)
  return this
 }
 connectedCallback(){
  this.form=this.closest('form')
  this.form?.addEventListener('reset',this.onReset)
 }
 disconnectedCallback(){
  this.close()
  this.form?.removeEventListener('reset',this.onReset)
 }
 get value(){return this.field.value}
 get selectedIndex(){return this.items.findIndex(item=>item.value===this.value)}
 get opened(){return openChoice===this}
 setOptions(items,initial){
  this.close()
  this.items=items.map(o=>typeof o==='string'?{value:o,label:o}:{value:String(o.value),label:o.label})
  const index=initial===undefined?0:this.items.findIndex(o=>o.value===String(initial))
  this.field.value=this.field.defaultValue=this.items[index]?.value??''
  this.menu.replaceChildren(...this.items.map(({label},i)=>{
   const row=tag('div','choice-option')
   row.id=this.button.id+'-'+i;row.dataset.index=i;row.setAttribute('role','option')
   row.append(icon(symbols[label]||fieldIcons[this.name]||'wallet',19),tag('span','',label),icon('check',18))
   return row
  }))
  this.sync()
 }
 sync(){
  const index=this.selectedIndex
  const text=this.items[index]?.label??this.placeholder
  this.display.replaceChildren(icon(symbols[text]||fieldIcons[this.name]||'wallet',19),tag('span','',text))
  this.button.classList.toggle('placeholder',index<0)
  this.button.removeAttribute('aria-invalid')
  this.feedback.textContent=''
  Array.from(this.menu.children).forEach((row,i)=>row.setAttribute('aria-selected',String(i===index)))
 }
 choose(i){
  if(!this.items[i])return
  const prev=this.value
  this.field.value=this.items[i].value
  this.sync();this.close()
  this.button.focus({preventScroll:true})
  if(prev!==this.value)for(const type of ['input','change'])this.field.dispatchEvent(new Event(type,{bubbles:true}))
 }
 highlight(i){
  this.active=Math.max(0,Math.min(this.items.length-1,i))
  const row=this.menu.children[this.active]
  if(!row)return
  this.menu.querySelector('.active')?.classList.remove('active')
  row.classList.add('active')
  this.button.setAttribute('aria-activedescendant',row.id)
  const top=row.offsetTop,bottom=top+row.offsetHeight
  if(top<this.menu.scrollTop)this.menu.scrollTop=top-6
  if(bottom>this.menu.scrollTop+this.menu.clientHeight)this.menu.scrollTop=bottom-this.menu.clientHeight+6
 }
 place(){
  const rect=this.button.getBoundingClientRect()
  const viewport=window.visualViewport
  const floor=(viewport?.offsetTop||0)+(viewport?.height||innerHeight)
  const top=(viewport?.offsetTop||0)+9
  const dock=this.closest('dialog')?null:document.querySelector('.dock')
  const limit=Math.min(floor,dock?dock.getBoundingClientRect().top-14:floor)-9
  const above=rect.top-top-7,below=limit-rect.bottom-7
  const desired=Math.min(310,this.items.length*46+14)
  const upward=below<desired&&above>below
  const width=Math.min(Math.max(rect.width,210),document.documentElement.clientWidth-20)
  const left=Math.min(Math.max(rect.left,10),document.documentElement.clientWidth-width-10)
  const height=Math.min(desired,Math.max(48,upward?above:below))
  this.menu.dataset.side=upward?'up':'down'
  Object.assign(this.menu.style,{width:width+'px',left:left+'px',maxHeight:height+'px'})
  const y=upward?rect.top-7-this.menu.offsetHeight:rect.bottom+7
  this.menu.style.top=Math.max(top,Math.min(y,limit-this.menu.offsetHeight))+'px'
 }
 open(){
  if(!this.items.length||this.opened)return
  openChoice?.close()
  openChoice=this
  this.button.focus({preventScroll:true})
  this.button.setAttribute('aria-expanded','true')
  this.menu.hidden=false
  // A popover escapes backdrop-filter stacking contexts, including inside a dialog.
  if(this.menu.showPopover)this.menu.showPopover()
  else (this.closest('dialog')||document.body).append(this.menu)
  this.place()
  this.highlight(Math.max(0,this.selectedIndex))
  const controller=this.controller=new AbortController()
  const {signal}=controller
  const outside=e=>{if(!this.contains(e.target)&&!this.menu.contains(e.target))this.close()}
  document.addEventListener('pointerdown',outside,{capture:true,signal})
  document.addEventListener('focusin',outside,{signal})
  document.addEventListener('scroll',e=>{
   if(e.target!==this.menu&&!this.menu.contains(e.target))this.close()
  },{capture:true,passive:true,signal})
  const reposition=()=>this.place()
  window.addEventListener('resize',reposition,{signal})
  window.visualViewport?.addEventListener('resize',reposition,{signal})
  this.closest('dialog')?.addEventListener('close',()=>this.close(),{signal})
 }
 close(){
  if(!this.opened)return
  openChoice=null
  this.controller?.abort()
  this.button.setAttribute('aria-expanded','false')
  this.button.removeAttribute('aria-activedescendant')
  if(this.menu.hidePopover)this.menu.hidePopover()
  else this.append(this.menu)
  this.menu.hidden=true
  this.query=''
 }
 keys(e){
  if(e.isComposing||e.metaKey||e.ctrlKey)return
  const key=e.key
  if(key==='Tab'){this.close();return}
  if(key==='Escape'&&this.opened){e.preventDefault();e.stopPropagation();this.close();return}
  if(['Enter',' '].includes(key)){
   e.preventDefault()
   if(this.opened)this.choose(this.active);else this.open()
   return
  }
  const jump={ArrowUp:-1,ArrowDown:1,Home:-Infinity,End:Infinity,PageUp:-6,PageDown:6}[key]
  if(jump!==undefined){
   e.preventDefault()
   const wasOpen=this.opened
   this.open()
   if(wasOpen||Math.abs(jump)>1)this.highlight(this.active+jump)
   else if(key==='ArrowUp'&&this.selectedIndex<0)this.highlight(this.items.length-1)
  }else if(key.length===1&&!e.altKey){
   e.preventDefault()
   this.open();clearTimeout(this.timer)
   this.query=(this.query||'')+key.toLowerCase()
   const match=this.items.findIndex(o=>o.label.toLowerCase().startsWith(this.query))
   if(match>=0)this.highlight(match)
   this.timer=setTimeout(()=>{this.query=''},650)
  }
 }
}
customElements.define('glass-choice',GlassChoice)
export function select(title,name,items,initial,config={}){
 return document.createElement('glass-choice').setup(title,name,items,initial,config)
}

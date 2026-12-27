import {api} from '/shared/core/api.js'
import {el,div,$,field,check,select,btn,submit,formSubmit} from '/shared/core/dom.js'
import {money,paise,decimal,localDate} from '/shared/core/format.js'
import {categories} from '/shared/core/constants.js'
import {validAmount} from '/shared/core/validators.js'
import {budgetView} from '/shared/components/budget-view.js'
import {toast} from '/shared/components/toast.js'

export async function render(main){
 let current
 function view(){
  main.replaceChildren(div('between wrap',el('h1',{},'My budget'),btn(current?'Edit Budget':'Create Budget',edit,'btn primary')),
   current?budgetView(current):div('card stack center',el('h2',{},'Plan your spending'),el('p',{},'Create a budget to see how much you have left.')))
 }
 async function load(){current=await api('/budget?today='+localDate());view()}
 function edit(){
  const b=current||{}
  const totals=div('between wrap allocation')
  const form=el('form',{class:'card stack'},div('fields',
   select('Budget Period','period',['Weekly','Monthly','Yearly'],b.period||'Monthly'),
   field('Overall Budget (₹)','total_amount',{inputmode:'decimal',value:b.total_amount,placeholder:'0.00'}),
   field('Start Date','start_date',{type:'date',value:b.start_date||localDate()}),field('End Date','end_date',{type:'date',value:b.end_date})),
   el('h2',{},'Category Limits'),el('p',{},'Leave a category blank for no limit.'),
   div('fields',...categories.expense.map(name=>field(name+' (₹)',name,{inputmode:'decimal',placeholder:'No limit',required:false,value:b.entries?.find(r=>r.name===name)?.limit_amount}))),
   totals,check('Enable budget alerts','alerts_enabled',!!(b.alerts_enabled??true)),div('actions',submit('Save Budget'),btn('Cancel',view)))
  const f=form.elements
  function end(){
   if(!f.start_date.value)return
   const d=new Date(f.start_date.value+'T12:00:00')
   if(f.period.value==='Weekly')d.setDate(d.getDate()+6)
   else{
    const day=d.getDate()
    d.setDate(1);d.setMonth(d.getMonth()+(f.period.value==='Monthly'?1:12))
    d.setDate(Math.min(day-1,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))
   }
   f.end_date.value=localDate(d)
  }
  function update(){
   const amount=s=>validAmount(s,10)?paise(s):0n
   const allocated=categories.expense.reduce((v,k)=>v+amount(f[k].value),0n)
   const remaining=amount(f.total_amount.value)-allocated
   totals.replaceChildren(el('strong',{},'Allocated '+money(decimal(allocated))),el('strong',{class:remaining<0n?'expense':''},'Unallocated '+money(decimal(remaining))))
  }
  f.period.onchange=f.start_date.onchange=end;form.oninput=update
  if(!current)end()
  update()
  formSubmit(form,async data=>{
   const {total_amount,period,start_date,end_date}=data
   const limits=Object.fromEntries(categories.expense.filter(k=>data[k]).map(k=>[k,data[k]]))
   if(![total_amount,...Object.values(limits)].every(v=>validAmount(v,10)))throw Error('Use positive amounts with up to two decimal places.')
   if(start_date>end_date)throw Error('Check the end date.')
   if(Object.values(limits).reduce((s,v)=>s+paise(v),0n)>paise(total_amount))throw Error('Allocated limits exceed your budget.')
   await api('/budget',current?'PUT':'POST',{period,total_amount,start_date,end_date,limits,alerts_enabled:f.alerts_enabled.checked})
   await load();toast('Budget saved');main.closest('.page-scroll')?.scrollTo(0,0)
  })
  main.replaceChildren(el('h1',{},current?'Edit Budget':'Create Budget'),form)
 }
 await load()
}

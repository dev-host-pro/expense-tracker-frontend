import {api} from '/shared/core/api.js'
import {el,$,div,btn,tabs,field,select} from '/shared/core/dom.js'
import {signed,day,localDate} from '/shared/core/format.js'
import {transactionForm} from '/shared/components/transaction-form.js'
import {statistics,transactionRow} from '/shared/components/rows.js'
import {modal,confirmAction} from '/shared/components/modal.js'
import {toast} from '/shared/components/toast.js'

export async function render(main,user,signal){
 const summary=div(''),list=div('stack')
 const range=select('Period','period',['This Month','Last Month','Last 3 Months','All Time','Custom Date Range'])
 const sort=select('Sort','sort',['Newest First','Oldest First'])
 const search=field('Search','search',{type:'search',placeholder:'Search title or note',maxlength:255,required:false})
 const custom=div('fields',field('From','from',{type:'date'}),field('To','to',{type:'date'}))
 custom.hidden=true
 let type='All',timer,revision=0
 signal.addEventListener('abort',()=>clearTimeout(timer),{once:true})
 const filters=div('card stack',tabs(['All','Income','Expense'],type,v=>{type=v;load()}),div('grid thirds',search,range,sort),custom)
 filters.oninput=()=>{clearTimeout(timer);timer=setTimeout(load,300)}
 main.append(el('h1',{},'Transaction history'),summary,filters,list)
 async function details(id){
  const item=await api('/transactions/'+id)
  const d=modal('Transaction details',div('stack',el('h2',{},item.title),el('strong',{class:item.type},signed(item.type,item.amount)),
   el('p',{},day(item.transaction_date)+' · '+item.category+' · '+item.payment_method),el('p',{},item.note||'No note'),
   div('actions',btn('Edit',()=>{
    d.close()
    const editor=modal('Edit Transaction',transactionForm({item,after:async()=>{editor.close();await load()}}))
   },'btn primary'),btn('Delete',async()=>{
    if(await confirmAction('Delete transaction?','This will update your totals. You cannot undo it.','Delete')){
     await api('/transactions/'+id,'DELETE');d.close();await load();toast('Transaction deleted')
    }
   },'btn danger'))))
 }
 async function load(){
  const version=++revision,d=new Date()
  const q=new URLSearchParams({today:localDate(),search:$('input',search).value,sort:sort.selectedIndex?'oldest':'newest'})
  if(type!=='All')q.set('type',type.toLowerCase())
  const period=range.selectedIndex
  custom.hidden=period!==4
  if(period<3){
   q.set('from',localDate(new Date(d.getFullYear(),d.getMonth()-period,1)))
   q.set('to',localDate(new Date(d.getFullYear(),d.getMonth()+(period===1?0:1),0)))
  }else if(period===4){
   const [from,to]=[...custom.querySelectorAll('input')].map(n=>n.value)
   if(!from||!to||from>to){summary.replaceChildren();list.replaceChildren(div('card empty','Choose a valid start and end date.'));return}
   q.set('from',from);q.set('to',to)
  }
  const result=await api('/transactions?'+q)
  if(version!==revision)return
  summary.replaceChildren(statistics(result.summary));list.replaceChildren()
  let date,group
  for(const r of result.rows){
   if(date!==r.transaction_date){
    date=r.transaction_date;group=div('card',el('h2',{},day(date)));list.append(group)
   }
   group.append(transactionRow(r,()=>details(r.id)))
  }
  if(!result.rows.length)list.append(div('card empty','No transactions match these filters.'))
 }
 await load()
}

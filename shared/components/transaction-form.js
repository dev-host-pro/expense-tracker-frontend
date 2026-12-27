import {el,field,select,formSubmit,tabs,submit,div} from '../core/dom.js'
import {validAmount,validDate} from '../core/validators.js'
import {categories,payments} from '../core/constants.js'
import {localDate} from '../core/format.js'
import {api} from '../core/api.js'
import {toast} from './toast.js'
export function transactionForm({item={},after=()=>{},catalog=categories}={}){
 let type=item.type==='income'?'income':'expense'
 const form=el('form',{class:'stack'})
 const options=select('Category','category',catalog[type],item.category||'')
 const fill=()=>options.setOptions(catalog[type],item.category||'')
 const typeBar=tabs(['Income','Expense'],type==='expense'?'Expense':'Income',label=>{type=label.toLowerCase();fill()})
 const fields=div('fields',
  field('Amount (₹)','amount',{inputmode:'decimal',placeholder:'0.00',value:item.amount||'',maxlength:12}),
  options,
  field('Date','transaction_date',{type:'date',value:item.transaction_date||localDate()}),
  select('Payment Method','payment_method',payments,item.payment_method||'UPI'),
  field('Title (optional)','title',{required:false,maxlength:100,placeholder:'Defaults to category',value:item.title||''})
 )
 fields.append(el('label',{class:'full'},'Note (optional)',el('textarea',{name:'note',maxlength:255,rows:3,placeholder:'Add a little detail'},item.note||'')))
 form.append(typeBar,fields,submit(item.id?'Save Changes':'Save Transaction'))
 return formSubmit(form,async data=>{
  if(!validAmount(data.amount))throw Error('Use a positive amount up to ₹99,99,99,999.99 with at most two decimal places.')
  if(!validDate(data.transaction_date))throw Error('Check the date.')
  await api('/transactions'+(item.id?'/'+item.id:''),item.id?'PUT':'POST',{...data,type})
  if(!item.id){form.reset();fill();form.elements.transaction_date.value=localDate()}
  await after()
  toast('Transaction saved')
 })
}

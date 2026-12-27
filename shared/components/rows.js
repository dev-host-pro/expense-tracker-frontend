import {div,el,btn} from '../core/dom.js'
import {signed,day,money} from '../core/format.js'
import {icon} from './icons.js'
export function transactionRow(item,action){
 const row=action?btn('',action,'item'):div('item')
 row.append(div('tile',icon(item.icon)),div('grow',el('strong',{},item.title),el('small',{},action?item.category+' · '+item.payment_method:day(item.transaction_date))),el('b',{class:item.type},signed(item.type,item.amount)))
 return row
}
export function statistics(s){
 return div('grid thirds',...[['Total Transactions',String(s.count),''],['Total Income',signed('income',s.income),'income'],['Total Expenses',signed('expense',s.expense),'expense']].map(([label,value,color])=>div('card stack compact',el('small',{},label),el('h2',{class:color},value))))
}
export function budgetLine(b){
 return div('between wrap',el('strong',{},money(b.spent)+' spent'),el('small',{},money(b.remaining)+' left'))
}

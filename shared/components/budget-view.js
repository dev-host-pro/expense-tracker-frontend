import {money,day} from '../core/format.js'
import {div,el} from '../core/dom.js'
import {progress} from './progress-bar.js'
import {icon} from './icons.js'
import {budgetLine} from './rows.js'
export function budgetView(b){
 if(!b)return div('card empty','No budget yet.')
 const summary=div('card stack budget-summary',div('between wrap',el('h2',{},money(b.total_amount)),el('span',{class:'badge'},b.period)),
  el('p',{},day(b.start_date)+' – '+day(b.end_date)),budgetLine(b),progress(b.percent),el('strong',{},b.percent+'% used'),
  div('between wrap',el('small',{},'Allocated '+money(b.allocated)),el('small',{},'Unallocated '+money(b.unallocated))))
 if(b.expired)summary.prepend(el('strong',{class:'expense'},'Budget expired. Set new dates to continue.'))
 const cards=b.entries.map(r=>div('card stack compact',div('between wrap',div('row',div('tile',icon(r.icon)),el('h3',{},r.name)),el('small',{},r.limit_amount?'Limit '+money(r.limit_amount):'No limit')),
  r.limit_amount?budgetLine(r):el('strong',{},money(r.spent)+' spent'),r.limit_amount?progress(r.percent):null))
 return div('stack',summary,el('h2',{},'Category Limits'),div('grid limits',...cards))
}

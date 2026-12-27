import {api} from '/shared/core/api.js'
import {money,signed,localDate} from '/shared/core/format.js'
import {div,el,link,tabs} from '/shared/core/dom.js'
import {bars,donut} from '/shared/components/charts.js'
import {depth} from './scene.js'
import {tutorial} from '/shared/components/tutorial.js'
import {progress} from '/shared/components/progress-bar.js'
import {transactionRow,budgetLine} from '/shared/components/rows.js'
import {icon} from '/shared/components/icons.js'

export async function render(main,user,signal,url){
 const heading=text=>el('h2',{},text)
 const card=(id,...kids)=>el('section',{id,class:'card stack'},...kids)
 const summary=card('balance'),chart=div(''),budget=card('my-budget'),recent=div(''),breakdown=div('')
 let period='Week'
 async function spending(){
  const current=period
  const rows=await api('/dashboard/spending?today='+localDate()+'&period='+period.toLowerCase())
  if(current===period)chart.replaceChildren(bars(rows))
 }
 async function refresh(){
  const today='?today='+localDate()
  // Keep simultaneous requests within the cloud account's connection allowance.
  const [s,b]=await Promise.all([api('/dashboard/summary'+today),api('/budget'+today)])
  summary.replaceChildren(div('between',el('span',{},'Total balance'),icon('wallet',28)),el('h1',{},money(s.balance)),div('between wrap',
   ...['income','expense'].map(t=>div('stack compact',div('row compact',icon(t==='income'?'down':'up',18),'Total '+(t==='income'?'Income':'Expenses')),el('strong',{class:t},signed(t,s[t]))))))
  budget.replaceChildren(div('between',heading('My budget'),link('View Details','/budget.html','text-btn')))
  if(b)budget.append(el('h2',{},money(b.total_amount)),budgetLine(b),progress(b.percent),el('small',{},b.expired?'Budget expired':b.percent+'% used'))
  else budget.append(el('p',{},'Set your first spending limit.'),link('Create Budget','/budget.html','btn'))
  await spending()
  const [items,cats]=await Promise.all([api('/transactions'+today+'&limit=5'),api('/dashboard/categories'+today)])
  recent.replaceChildren(...(items.rows.length?items.rows.map(r=>transactionRow(r)):[div('empty','Add a transaction to start your history.')]))
  breakdown.replaceChildren(donut(cats))
 }
 main.append(div('grid hero-grid',summary,budget),
  card('spending',div('between wrap',heading('Spending overview'),tabs(['Week','Month','Year'],period,v=>{period=v;spending()})),chart),
  div('grid journal',card('breakdown',heading('By category'),breakdown),div('stack',
   card('quick',heading('Shortcuts'),div('actions',link('Add Expense','/addtr.html?type=expense','btn primary'),link('My Budget','/budget.html'),link('Reports','#spending'))),
   card('recent',div('between',heading('Recent transactions'),link('See All','/history.html','text-btn')),recent))))
 await refresh()
 return ()=>{
  depth(summary,signal)
  if(!user.tutorial_completed||url.hash==='#tutorial'){history.replaceState(null,'',location.pathname);tutorial()}
 }
}

import {el,$,div} from '/shared/core/dom.js'
import {transactionForm} from '/shared/components/transaction-form.js'
import {api} from '/shared/core/api.js'

export async function render(main,user,signal,url){
 const rows=await api('/categories')
 const catalog=Object.fromEntries(['income','expense'].map(type=>[type,rows.filter(row=>row.type===type).map(row=>row.name)]))
 main.append(el('h1',{},'Add transaction'),div('card',transactionForm({catalog,item:{type:url.searchParams.get('type')}})))
}

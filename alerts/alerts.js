import {api} from '/shared/core/api.js'
import {el,$,div,btn,tabs} from '/shared/core/dom.js'
import {icon} from '/shared/components/icons.js'
import {timestamp} from '/shared/core/format.js'
import {confirmAction} from '/shared/components/modal.js'
import {toast} from '/shared/components/toast.js'

export async function render(main){
 const feed=div('stack'),count=el('span',{class:'badge'})
 let items=[],tab='All'
 const clear=btn('Clear all',async()=>{
  if(await confirmAction('Clear all notifications?','All your read and unread notifications will be removed.','Clear All')){
   await api('/notifications','DELETE');items=[];render();toast('Notifications cleared')
  }
 },'btn danger')
 const options=['All','Unread','Budget','App Notifications']
 main.append(div('between wrap',div('row',el('h1',{},'Alerts'),count),clear),tabs(options,tab,v=>{tab=v;render()}),feed)
 function render(){
  clear.disabled=!items.length
  count.textContent=items.filter(n=>!n.is_read).length+' unread'
  const rows=items.filter(n=>tab==='All'||(tab==='Unread'?!n.is_read:n.kind===(tab==='Budget'?'budget':'app')))
  feed.replaceChildren()
  if(!rows.length)feed.append(div('card empty',['No notifications yet.','You’re all caught up.','No budget warnings.','No app updates yet.'][options.indexOf(tab)]))
  for(const n of rows){
   const path='/notifications/'+n.id
   const read=btn('Mark as Read',async()=>{await api(path+'/read','PATCH',{});n.is_read=1;render()},'text-btn')
   read.disabled=!!n.is_read
   const remove=btn('Delete',async()=>{await api(path,'DELETE');items=items.filter(i=>i.id!==n.id);render();toast('Notification deleted')},'btn danger')
   feed.append(div('card stack compact'+(!n.is_read?' unread':''),div('between wrap',div('row',div('tile',icon(n.kind==='app'?'bell':'target')),el('h2',{},n.title)),el('small',{},n.is_read?'Read':'Unread')),
    el('p',{},n.message),div('between wrap',el('small',{},n.type+' · '+timestamp(n.created_at)),div('row',read,remove))))
  }
 }
 items=await api('/notifications?filter=all');render()
}

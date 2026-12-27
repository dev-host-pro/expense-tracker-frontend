import {api} from '/shared/core/api.js'
import {el,$,div,field,check,password,passwordToggle,btn,tabs,formSubmit,submit,select} from '/shared/core/dom.js'
import {messages} from '/shared/core/constants.js'
import {localDate,timestamp,signed} from '/shared/core/format.js'
import {brand,theme} from '/shared/components/header.js'
import {toast} from '/shared/components/toast.js'
import {modal,confirmAction} from '/shared/components/modal.js'
import {identity,passwordForm,signOut} from '/shared/components/account.js'
import {transactionRow,statistics} from '/shared/components/rows.js'
import {budgetView} from '/shared/components/budget-view.js'
const main=$('main'),content=div('stack')
$('header').append(brand(),theme())
const heading=s=>el('h2',{},s)
const request=(path,method,data)=>api('/admin'+path,method,data)
let me,all=[]
function login(){
 const form=el('form',{class:'card stack admin-login'},el('span',{class:'badge'},'Administration'),el('h1',{},'Admin ',el('em',{},'login')),
  field('Username','username',{autocomplete:'username',maxlength:20}),password('Password','password',true))
 form.append(passwordToggle(form),submit('Sign In'))
 formSubmit(form,async data=>{await request('/auth/login','POST',data);await dashboard()})
 main.replaceChildren(form)
}
async function dashboard(){
 me=await request('/me')
 const bar=tabs(['Overview','Notifications','Admin Profile'],'Overview',tab=>{
  if(tab==='Overview')overview()
  else if(tab==='Admin Profile')profile()
  else compose()
 })
 main.replaceChildren(div('between wrap',el('h1',{},'Administration'),signOut(true)),bar,content)
 await overview()
}
async function overview(){
 const stats=div('grid thirds'),accounts=el('div',{id:'accounts'})
 const search=field('Search users','search',{type:'search',required:false,placeholder:'Name or username',maxlength:100})
 const status=select('Status','status',['All','Active','Suspended'])
 content.replaceChildren(stats,div('card stack',heading('User Management'),div('fields',search,status),accounts))
 let serial=0,timer
 async function load(){
  const ticket=++serial
  const q=new URLSearchParams({search:search.lastChild.value,status:status.value.toLowerCase()})
  const rows=await request('/users?'+q)
  if(serial!==ticket)return
  if(!q.get('search')&&q.get('status')==='all')all=rows
  accounts.replaceChildren()
  for(const u of rows){
   const row=btn('',()=>details(u.id),'item')
   row.append(div('grow',el('strong',{},u.full_name),el('small',{},'@'+u.username)),el('span',{class:'badge'},u.status),el('small',{class:'last-seen'},u.last_login_at?timestamp(u.last_login_at):'Never signed in'),el('b',{},'›'))
   accounts.append(row)
  }
  if(!rows.length)accounts.append(div('empty','No accounts found.'))
 }
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(load,300)};status.onchange=load
 await Promise.all([load(),request('/stats').then(s=>{
  for(const [key,label] of Object.entries({registered:'Total Registered Users',active:'Active Users',transactions:'Total Transactions',income:'Total Income',expense:'Total Expenses',sent:'Total Notifications Sent'}))
   stats.append(div('card stack compact',el('small',{},label),el('h2',{class:key},['income','expense'].includes(key)?signed(key,s[key]):String(s[key]))))
 })])
}
async function details(id){
 const path='/users/'+id,u=await request(path)
 const data=div('stack')
 const active=u.status==='active',verb=active?'Suspend':'Reactivate'
 const change=async()=>{
  if(!await confirmAction(verb+' @'+u.username+'?',active?'This ends all active sessions.':'This user will be able to sign in.',verb))return
  await request(path+'/status','PATCH',{status:active?'suspended':'active'})
  d.close();toast('Account status updated');await overview()
 }
 function remove(){
  const form=el('form',{class:'stack'},el('p',{},'This permanently deletes the account and its financial records.'),
   field('Type '+u.username+' to confirm','username',{autocomplete:'off'}),submit('Remove User'))
  const dialog=modal('Remove user?',form)
  formSubmit(form,async({username})=>{
   if(username!==u.username)throw Error('Enter the exact username.')
   await request(path,'DELETE',{username})
   dialog.close();d.close();toast('User removed');await overview()
  })
 }
 const actions=div('actions',btn('Send Notification',()=>{const composeDialog=modal('Individual notification',messageForm(u,()=>composeDialog.close()))}),
  btn(verb,change),btn('Reset Password',()=>{const reset=modal('Reset password',passwordForm('/admin'+path+'/password',true,()=>reset.close()))}),btn('Remove User',remove,'btn danger'))
 let revision=0
 async function show(view){
  const ticket=++revision
  data.replaceChildren()
  if(view==='Profile')data.append(el('p',{},'Joined '+timestamp(u.created_at)),el('p',{},u.last_login_at?'Last login '+timestamp(u.last_login_at):'No sign-ins yet.'),actions)
  else{
   const result=await request(path+'/'+view.toLowerCase()+'?today='+localDate())
   if(ticket!==revision)return
   if(view==='Budget')data.append(budgetView(result))
   else data.append(statistics(result.summary),div('',...result.rows.map(r=>div('',transactionRow(r),el('small',{},[r.category,r.payment_method,r.note].filter(Boolean).join(' · '))))))
  }
 }
 const d=modal('User details',div('stack',identity(u),tabs(['Profile','Transactions','Budget'],'Profile',show),data))
 d.classList.add('details');show('Profile')
}
function messageForm(target,done=()=>{}){
 const recipients=target?null:select('Recipient','user_id',[{value:'',label:'All users'},
  ...all.map(u=>({value:u.id,label:u.full_name+' (@'+u.username+')'}))],'',{required:false})
 const form=el('form',{class:'stack'},target?el('p',{},'To @'+target.username):recipients,select('Type','type',messages),
  field('Title','title',{maxlength:100}),el('label',{},'Message',el('textarea',{name:'message',required:true,maxlength:1000,rows:5})),submit('Send Notification'))
 return formSubmit(form,async data=>{
  const user_id=target?.id||Number(data.user_id)
  if(!user_id&&!await confirmAction('Broadcast notification?','This message goes to everyone with app notifications enabled.','Broadcast'))return
  const result=await request('/notifications'+(user_id?'':'/broadcast'),'POST',{...data,user_id})
  form.reset();done();toast('Delivered to '+result.count+' recipients')
 })
}
async function compose(){
 if(!all.length)all=await request('/users')
 content.replaceChildren(div('card stack',heading('Send Notification'),messageForm()))
}
function profile(){
 const form=el('form',{class:'stack'},field('Username','username',{readonly:true,value:me.username}),
  field('Display Name','display_name',{value:me.display_name,minlength:2,maxlength:100}),submit('Save Changes'))
 formSubmit(form,async({display_name})=>{await request('/me','PATCH',{display_name});me.display_name=display_name;toast('Profile updated')})
 content.replaceChildren(div('grid',div('card stack',heading('Admin Profile'),form),div('card stack',heading('Change Password'),passwordForm('/admin/me/password'))))
}
try{await api('/admin/me','GET',null,true);await dashboard()}
catch(e){if(e.status===401)login();else throw e}

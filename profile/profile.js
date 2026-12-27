import {guard} from '/shared/core/auth-guard.js'
import {api} from '/shared/core/api.js'
import {el,div,$,check,field,btn,link,submit,formSubmit} from '/shared/core/dom.js'
import {validName} from '/shared/core/validators.js'
import {toast} from '/shared/components/toast.js'
import {modal} from '/shared/components/modal.js'
import {identity,passwordForm,signOut} from '/shared/components/account.js'
import {icon} from '/shared/components/icons.js'

await guard(async ()=>{
 let user=await api('/profile')
 const panel=el('section',{class:'card profile-card stack','aria-label':'Account details'})
 const card=(label,...children)=>div('card stack',el('h2',{},label),...children)
 const edit=btn('Edit Profile',editProfile,'btn primary')
 edit.prepend(icon('pen',18))
 function showProfile(focus=false){
  panel.classList.remove('editing')
  panel.replaceChildren(identity(user),edit)
  if(focus)edit.focus({preventScroll:true})
 }
 function editProfile(){
  panel.classList.add('editing')
  const file=field('Profile picture','avatar',{type:'file',accept:'image/png,image/jpeg,image/webp',required:false})
  const name=field('Full name','full_name',{value:user.full_name,maxlength:100,minlength:2,autocomplete:'name'})
  const photo=identity(user).firstChild
  const preview=el('img',{alt:'New picture preview',class:'avatar',hidden:true})
  let previewURL
  function clear(){
   if(previewURL)URL.revokeObjectURL(previewURL)
   previewURL=null;preview.hidden=true;photo.hidden=false
  }
  file.onchange=()=>{
   clear()
   const pic=file.lastChild.files[0]
   if(!pic)return
   if(pic.size>2097152||!['image/png','image/jpeg','image/webp'].includes(pic.type)){
    file.lastChild.value='';toast('Choose a JPG, PNG or WebP up to 2 MB.',true);return
   }
   previewURL=URL.createObjectURL(pic);preview.src=previewURL;preview.hidden=false;photo.hidden=true
  }
  const cancel=btn('Cancel',()=>{clear();showProfile(true)})
  const form=el('form',{class:'stack'},
   div('row picture',photo,preview,div('stack compact grow',file,el('small',{},'JPG, PNG or WebP · Up to 2 MB'))),
   name,div('between wrap locked',el('span',{},'Username'),el('strong',{},'@'+user.username)),
   div('actions',submit('Save Changes'),cancel))
  formSubmit(form,async data=>{
   if(!validName(data.full_name))throw Error('Enter a name of 2–100 characters.')
   cancel.disabled=true
   try{
    if(data.avatar.name){
     const body=new FormData();body.append('avatar',data.avatar)
     await api('/profile/avatar','POST',body)
     user.has_avatar=true
    }
    await api('/profile','PATCH',{full_name:data.full_name})
    user=await api('/profile')
    clear();showProfile(true);toast('Profile updated')
   }finally{cancel.disabled=false}
  })
  panel.replaceChildren(el('h2',{},'Edit Profile'),form)
  name.lastChild.focus({preventScroll:true})
 }

 const prefs=el('form',{class:'stack compact'})
 const keys=['notifications_enabled','budget_alerts_enabled','app_notifications_enabled']
 keys.forEach((k,i)=>prefs.append(check(['All notifications','Budget alerts','App notifications'][i],k,!!user.preferences[k])))
 function sync(){for(const k of keys.slice(1))prefs.elements[k].disabled=!prefs.elements[keys[0]].checked}
 prefs.onchange=sync;sync();prefs.append(submit('Save Preferences'))
 formSubmit(prefs,async()=>{
  await api('/profile/preferences','PUT',Object.fromEntries(keys.map(k=>[k,prefs.elements[k].checked])))
  toast('Preferences saved')
 })
 const security=el('section',{class:'card security'})
 const change=btn('Change Password',()=>{
  const form=security.querySelector('form')
  if(form)form.remove()
  else{
   const password=passwordForm('/profile/password')
   password.id='password-fields'
   security.append(password)
  }
  change.setAttribute('aria-expanded',String(!form))
 },'security-toggle')
 change.setAttribute('aria-expanded','false')
 change.prepend(icon('shield'))
 change.append(icon('chevron',18))
 security.append(change)
 const info=(title,text)=>btn(title,()=>modal(title,el('p',{},text)))
 showProfile()
 $('main').replaceChildren(el('h1',{},'Profile'),panel,div('grid settings',
  card('Notifications',prefs),
  div('stack',security,div('card stack compact resources',
   info('About Expense Tracker','A personal finance demo for recording income and expenses, planning budgets and exploring reports in rupees.'),
   info('Privacy Policy','Profile and financial records are stored in cloud MySQL. Profile images are stored on the app server. Authorized administrators can review accounts, transactions, budgets and pictures. This device stores a session cookie and your theme preference. Use sample data for this demo.'),
   link('Replay Tutorial','/home.html#tutorial'),signOut()))))
})

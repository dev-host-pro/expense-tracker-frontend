import {el,div,field,formSubmit,password,passwordToggle,submit,btn} from '../core/dom.js'
import {api} from '../core/api.js'
import {validPassword,passwordHelp} from '../core/validators.js'
import {toast} from './toast.js'
import {confirmAction} from './modal.js'
export function passwordForm(path,reset=false,done=()=>{}){
 const form=el('form',{class:'stack'},reset?null:password('Old Password','old_password',true),password('New Password'),el('small',{},passwordHelp),password('Confirm New Password','confirm_password'))
 form.append(passwordToggle(form),submit(reset?'Reset Password':'Update Password'))
 return formSubmit(form,async data=>{
  if(!validPassword(data.password))throw Error(passwordHelp)
  if(data.password!==data.confirm_password)throw Error('Passwords must match.')
  if(!await confirmAction(reset?'Reset user password?':'Update password?',reset?'All sessions for this user will end.':'You’ll be signed out on other devices.','Update'))return
  await api(path,'PUT',data);form.reset()
  form.querySelectorAll('[autocomplete$=password]').forEach(n=>n.type='password')
  done();toast('Password updated')
 })
}
export function signOut(admin=false){
 return btn('Sign Out',async()=>{
  if(await confirmAction('Sign out?','Your session on this device will end.','Sign Out')){
   await api(admin?'/admin/auth/logout':'/auth/logout','POST',{})
   location.replace(admin?'/admin.html':'/login.html?mode=signin')
  }
 },'btn danger')
}
export function identity(u,admin=false){
 const initials=u.full_name.split(/\s+/).slice(0,2).map(v=>v[0]).join('').toUpperCase()
 const avatar=u.has_avatar?el('img',{class:'avatar',alt:'Profile picture',src:(admin?'/api/admin/users/'+u.id:'/api/profile')+'/avatar'}):div('avatar',initials)
 return div('row wrap',avatar,div('grow stack compact',el('h2',{},u.full_name),el('p',{},'@'+u.username)),el('span',{class:'badge'},u.status))
}

import {brand,theme} from '/shared/components/header.js'
import {api} from '/shared/core/api.js'
import {el,$,div,field,check,password,passwordToggle,tabs,formSubmit,submit} from '/shared/core/dom.js'
import {validName,validUsername,validPassword,passwordHelp,usernameHelp} from '/shared/core/validators.js'
import {toast} from '/shared/components/toast.js'
$('header').append(brand(),theme())
const form=el('form',{class:'stack'})
const title=el('h1')
let signup=new URLSearchParams(location.search).get('mode')==='signup'
const bar=tabs(['Sign In','Sign Up'],signup?'Sign Up':'Sign In',label=>{
 signup=label==='Sign Up'
 history.replaceState(null,'','?mode='+(signup?'signup':'signin'));render()
})
$('main').append(div('card stack',title,bar,form))
function render(){
 title.replaceChildren(signup?'Create your ':'Welcome ',el('em',{},signup?'account':'back'))
 document.title=(signup?'Sign up':'Sign in')+' · Expense Tracker'
 bar.classList.toggle('signup',signup)
 const inputs=[field('Username','username',{autocomplete:'username',placeholder:'Your username',maxlength:20}),password('Password','password',!signup)]
 if(signup)inputs.unshift(field('Full Name','full_name',{autocomplete:'name',placeholder:'Your full name',maxlength:100}))
 if(signup)inputs.push(el('small',{},passwordHelp),password('Confirm Password','confirm_password'))
 const options=div('between wrap',passwordToggle(form))
 if(!signup)options.append(check('Remember me','remember'))
 form.replaceChildren(...inputs,options,submit(signup?'Sign Up':'Sign In'),el('p',{class:'error',role:'alert'}))
}
formSubmit(form,async data=>{
 if(signup){
  if(!validName(data.full_name))throw Error('Enter your full name (2–100 characters).')
  if(!validUsername(data.username))throw Error(usernameHelp)
  if(!validPassword(data.password))throw Error(passwordHelp)
  if(data.password!==data.confirm_password)throw Error('Passwords must match.')
 }
 await api('/auth/'+(signup?'register':'login'),'POST',{...data,remember:!!data.remember})
 toast(signup?'Account created':'Signed in')
 location.replace('/home.html')
})
render()
api('/auth/me','GET',null,true).then(()=>location.replace('/home.html')).catch(e=>{if(e.status!==401)toast(e.message,true)})

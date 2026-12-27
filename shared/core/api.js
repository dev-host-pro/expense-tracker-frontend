let token
const admin=location.pathname==='/admin.html'
export async function api(path,method='GET',body,quiet=false){
 const headers={}
 if(method!=='GET'){
  token??=(await api('/csrf-token'+(admin?'?scope=admin':''))).token
  headers['X-CSRF-Token']=token
  if(body&&!(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body)}
 }
 const response=await fetch('/api'+path,{method,headers,body,credentials:'same-origin',cache:'no-store'})
 const json=await response.json()
 if(!json.success){
  if(response.status===403)token=null
  if(response.status===401&&!quiet&&!path.endsWith('/login')){
   if(admin)location.reload()
   else location.replace('/login.html?mode=signin')
  }
  throw Object.assign(Error(json.error.message),{status:response.status,fields:json.error.fields})
 }
 if(/\/(register|login|logout|password)$/.test(path))token=null
 return json.data
}

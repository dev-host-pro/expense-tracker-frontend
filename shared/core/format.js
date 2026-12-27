export const localDate=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
export const money=v=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(String(v??0))
export const signed=(type,v)=>(type==='income'?'+':'−')+money(v)
export const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
export const timestamp=d=>new Date(d.replace(' ','T')+'Z').toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
export function paise(value){
 const [a,b='']=String(value).split('.')
 return BigInt(a)*100n+(a.startsWith('-')?-1n:1n)*BigInt(b.padEnd(2,'0'))
}
export function decimal(v){const n=v<0n?-v:v;return (v<0n?'-':'')+(n/100n)+'.'+String(n%100n).padStart(2,'0')}
export function percent(value,total){
 const used=paise(value),limit=paise(total)
 if(!limit)return 0
 const ratio=Number(used*10000n/limit)/100
 return used>limit&&ratio===100?100.01:ratio
}

export const validDate=s=>typeof s==='string'&&/^[1-9]\d{3}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export const validAmount=(s,digits=9)=>['number','string'].includes(typeof s)&&new RegExp('^\\d{1,'+digits+'}(?:\\.\\d{1,2})?$').test(String(s))&&/[1-9]/.test(s)
export const validUsername=s=>typeof s==='string'&&/^[a-zA-Z0-9_]{3,20}$/.test(s)
export const validPassword=s=>typeof s==='string'&&s.length>=8&&s.length<=64&&/[a-z]/i.test(s)&&/\d/.test(s)
export const validName=s=>typeof s==='string'&&s.trim().length>=2&&s.trim().length<=100
export const passwordHelp='Use 8–64 characters with a letter and a number.'
export const usernameHelp='Use 3–20 letters, numbers or underscores.'

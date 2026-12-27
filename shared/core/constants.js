export const categories={
 expense:['Food','Shopping','Transport','Bills','Rent','Healthcare','Education','Entertainment','Travel','Others'],
 income:['Salary','Freelance','Business','Investments','Interest','Pocket Money','Gifts','Rental Income','Cashback','Others']
}
export const payments=['UPI','Cash','Debit Card','Credit Card','Bank Transfer','Other']
export const messages=['Announcement','Important Notice','Update','Maintenance Alert']
export const thresholds=[80,100,101]
export const icons=Object.fromEntries([...categories.expense,...categories.income].map((name,i)=>[name,'meal bag car bill house heart book play plane dots brief pen shop chart bank wallet gift house cash dots'.split(' ')[i]]))

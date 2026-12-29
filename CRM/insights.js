import {team,today,shift} from './team.js?v=6'
export const byId=id=>team.find(x=>x.id===id)
export const departments=[...new Set(team.map(x=>x.dept))]
export const sections=[...new Set(team.map(x=>x.section))]
export const day=d=>new Date(d).toLocaleDateString('sv-SE')
export const descriptions={brief:'Уточнён бриф',audit:'Приёмка',approved:'Одобрено',rejected:'Замечания',create:'Создано',save:'Изменено',start:'Запущено',revise:'На доработку',review:'На проверке',accept:'Принято',reopen:'Возврат в работу',cancel:'Отменено',error:'Ошибка',transfer:'Передано',due:'Срок'}
export function logFor(tasks){
 const log=[]
 for(const t of tasks.filter(x=>!x.demo)){
  for(const e of t.events||[])log.push({...e,date:day(e.at),task:t})
  if(t.date&&t.status!=='cancel')log.push({date:t.date,task:t,op:'due',owner:t.owner})
 }
 return log.sort((x,y)=>(y.at||0)-(x.at||0))
}
export function stats(tasks,month){
 const all=tasks.filter(x=>!x.demo)
 const accepted=all.filter(t=>t.status==='done'&&t.completed&&day(t.completed).startsWith(month))
 const inProgress=all.filter(t=>t.status==='running'), review=all.filter(t=>t.status==='review')
 const open=all.filter(t=>!['done','cancel'].includes(t.status))
 const groups=[...departments,'Личные'].map(name=>{
  const match=t=>(byId(t.owner)?.dept||'Личные')===name
  return {name,open:open.filter(match),active:inProgress.filter(match),review:review.filter(match),done:accepted.filter(match)}
 })
 return {all,accepted,open,inProgress,review,groups,overdue:open.filter(t=>t.date&&t.date<today()),created:all.filter(t=>t.created&&day(t.created).startsWith(month))}
}
export function recommend(query){
 const text=' '+query.toLowerCase().replaceAll('ё','е').replace(/[^\p{L}\d]+/gu,' ')+' '
 return team.map(m=>[m,[m.role,m.name,...m.keys.split(' ')].reduce((n,k)=>n+(text.includes(' '+k.toLowerCase().replaceAll('ё','е')+(k.length<4?' ':''))?k.length:0),0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0])
}

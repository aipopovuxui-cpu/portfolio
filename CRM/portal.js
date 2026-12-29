import {team,today,shift,labels,stages,phases,paid,balance,caseURL} from './team.js?v=6'

import {icons} from './icons.js'
const $=q=>document.querySelector(q),app=$('#app'),modal=$('dialog')
import {byId,departments,sections,day,descriptions,logFor,stats,recommend} from './insights.js?v=6'

let floor=sections[0],unit='',compact=false,chosen=today(),month=chosen.slice(0,7),dep='',q='',group='',mode='recent',sceneList=false,reportFilter=''
const weekdays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
const monthName=m=>new Date(m+'-01T12:00:00').toLocaleDateString('ru-RU',{year:'numeric',month:'long'}).replace(' г.','')
const optList=(opts,sel)=>opts.map(o=>'<option '+(o===sel?'selected':'')+'>'+h(o)+'</option>').join('')
const count=n=>'<span class="count">'+n+'</span>'
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',weekday:'short'})
const smallIcon=(cmd,icon,label,cls='')=>'<button type="button" class="square '+cls+'" data-do="'+h(cmd)+'" aria-label="'+h(label)+'">'+I(icon,17)+'</button>'
const badge=(m)=>'<span class="avatar av'+(team.indexOf(m)%6)+'">'+h(m?.name.slice(0,1)||'Я')+'</span>'
const memberLine=m=>btn('member:'+m.id,badge(m)+'<span><b>'+h(m.name)+' · '+h(m.role)+'</b><small>'+h(m.dept)+(m.id===m.manager?' · руководитель':'')+'</small></span>'+status(m)+I('ChevronRight',15),'row')
function memberState(m){
 const tasks=working(),items=tasks.filter(t=>t.owner===m.id)
 if(tasks.some(t=>t.status==='running'&&(t.flow?.stage==='research'?t.flow.parts.some(p=>p.active&&p.id===m.id):(t.gate?t.gate.reviewers[t.gate.steps.length]:t.owner)===m.id)))return 'running'
 if(items.some(t=>t.status==='review'||(t.status==='running'&&t.gate)))return 'review'
 if(items.some(t=>t.status==='error'))return 'error'
 if(items.some(t=>t.status==='done'&&day(t.completed)===today()))return 'delivered'
 return items.some(t=>t.status==='draft')?'draft':'idle'
}
function status(m,key=memberState(m)){
 return '<span class="state '+key+'">'+({running:'Работает',review:'На проверке',error:'Ошибка',draft:'По плану',delivered:'Сдано сегодня',idle:'Свободно'})[key]+'</span>'
}
function departmentList(name){return departments.filter(d=>team.some(x=>x.dept===d&&x.section===name))}
const deputyTitle='Вова · Зам. гендиректора'
const wink='<span class="wink" aria-hidden="true"><svg viewBox="0 0 120 90" fill="none" stroke-linecap="round"><path d="M22 61Q52 32 97 46" stroke="#a44c32" stroke-width="14" opacity=".25"/><path d="M22 61Q52 32 97 46" stroke="#45251e" stroke-width="9"/></svg></span>'
const deputyFigure='<span class="deputy-figure"><img src="./vova.png" draggable="false" alt="">'+wink+'</span>'
const deputySeat='<button type="button" class="deputy" data-do="deputy" aria-label="'+deputyTitle+'">'+deputyFigure+'<span class="deputy-label"><b>Вова</b><span>Зам. гендиректора</span></span></button>'
function deputyRow(){
 return row('deputy','Вова','Зам. гендиректора','','BriefcaseBusiness')
}
function deputyInfo(){
 const active=working().filter(t=>t.status==='running').length
 const done=working().filter(t=>t.status==='done'&&day(t.completed)===today()).length
 return dialog(deputyTitle,'<div class="deputy-info"><div class="deputy-portrait" role="img" aria-label="Вова в кресле у окна">'+deputyFigure+'</div><div class="deputy-brief"><h3>Сводка по офису</h3>'+
  row('section:tasks','В работе',active+' · на проверке '+pending().length,'','CircleCheckBig')+
  row('section:dashboard','Сдано сегодня',String(done),'','ChartNoAxesCombined')+
  row('section:agents','Команда',departments.length+' отделов','','UsersRound')+'</div></div>')
}
// Measured on floor.png (1882 × 836). Each local rectangle is 146 × 71.
// Lamp lip (x,y) and visible screen glass, excluding the bezel, heads and hats.
const deskMap=[
 [39,20,'77,12.5 127,18 124.5,49 83.5,45 81.5,39.5 79,38 82,35.5 78.5,29 76,27.5'],
 [38,20,'84,12.5 133,18 130,49 88.5,45 87,42 88.5,37 85.5,34.5 84,30.5 82,27'],
 [40.5,20.5,'86,12.5 134.5,18 131.5,49 86,44.5 86.5,38.5 84.5,35'],
 [40.5,20,'82,12.5 130,18 127.5,49.5 83,44.5 83.5,38 80.5,34'],
 [37.5,20.5,'82,12.5 130.5,18 128,49.5 83,44.5 83.5,38.5 81,34.5'],
 [35.5,20.5,'81.5,12.5 130.5,18 128,50 81.5,45 82,39.5 80,36.5'],
 [36,20.5,'81.5,12.5 131,18 128.5,50 83.5,45.5 84.5,40 81,35'],
 [38,20,'79.5,12 131,17.5 128,50 79.5,45 80.5,41 78,37.5'],
 [38.5,20.5,'82.5,11 132.5,17 129.5,50.5 83.5,45 83.5,41 80.5,38'],
 [42.5,21,'85,11.5 136.5,17.5 133.5,50.5 83,45 85,38.5 83,36'],
 [40.5,21,'85,12 137.5,18 134,51 87.5,45.5 88.5,41 86,39.5 85,31.5 83,29.5'],
 [38.5,20.5,'85,12.5 136.5,18.5 133.5,51 84.5,45 84,41 82.5,36.5'],
 [36.5,20,'81,12 135,18 131.5,51.5 79.5,45 79,40 78.5,38'],
 [35,20.5,'82,13.5 134,20 131.5,52 84.5,47 85,40.5 80.5,37'],
 [37,19.5,'82,11 131,16.5 128,48.5 79.5,43'],
 [38.5,20,'89,11.5 137.5,17 134.5,48 86,42.5'],
 [41,20.5,'84,11.5 133,17.5 130,48.5 84.5,43.5 84.5,39.5 82,35.5'],
 [41.5,20.5,'85,11 137,17.5 134,48.5 85.5,43.5 85.5,39.5 83,35'],
 [38,21,'83,11 131.5,17.5 128.5,49 84,44 84.5,38.5 81,35.5'],
 [36.5,20.5,'83,11.5 131.5,17.5 128.5,49 81,44 82,40 81,37.5'],
 [36,21,'86,11.5 136.5,18 133.5,49.5 83.5,44.5']
]
function deskLight(i,single,state){
 const [x,y,glass]=deskMap[i],scale=single?2.09:1
 const left=(205+i%7*220)/1882*100,top=[235,409,590][Math.floor(i/7)]/836*100*scale
 const style='left:'+left+'%;top:'+top+'%;width:'+146/1882*100+'%;height:'+71/836*100*scale+'%;--bulb-x:'+x/146*100+'%;--bulb-y:'+y/71*100+'%'
 return '<span class="desk-light" data-state="'+state+'" aria-hidden="true" style="'+style+'"><svg viewBox="0 0 146 71" preserveAspectRatio="none"><polygon points="'+glass+'"/></svg></span>'
}
function floorGroup(){
 const designer=tab==='designers',sector=designer?'Дизайн':floor,division=designer?'':unit
 return team.filter(m=>m.section===sector&&(!division||m.dept===division))
}
function floorTabs(){
 const tabs=sections.map(s=>'<button type="button" data-do="floor:'+h(s)+'" aria-pressed="'+(s===floor)+'" class="'+(s===floor?'selected':'')+'">'+h(s)+'</button>')
 return '<div class="segments" role="group" aria-label="Этажи офиса">'+tabs.join('')+'</div>'
}
function metricTasks(key){
 const group=tab==='designers'?floorGroup():null
 return working().filter(t=>t.status===key&&(!group||group.some(m=>m.id===t.owner))&&(key!=='done'||day(t.completed)===today()))
}
const metricKeys=[['running','В работе'],['review','Проверка'],['done','Сдано сегодня']]
function floorStats(){
 const counters=metricKeys.map(([key,title])=>btn('floorMetric:'+key,'<i></i><b>'+metricTasks(key).length+'</b> '+title,key)).join('')
 return '<div class="mini" role="group" aria-label="'+(tab==='designers'?'Задачи дизайнеров':'Задачи всего офиса')+'">'+counters+'</div>'
}
function office(){
 const designer=tab==='designers',sector=designer?'Дизайн':floor,people=floorGroup()
 const single=people.length===7
 const current=working().filter(t=>people.some(x=>x.id===t.owner)&&!['done','cancel'].includes(t.status))
 const bench=people.map((m,i)=>{
  const j=Math.floor(i/7),x=15.4+i%7*11.7,y=single?91:[45.4,66.8,88.3][j]
  const key=memberState(m),st=status(m,key),tip=h(m.name+' · '+m.role+' · '+st.replace(/<[^>]+>/g,''))
  return '<button class="seat" type="button" data-do="member:'+m.id+'" style="--x:'+x+'%;--y:'+y+'%" aria-label="'+tip+'"><span class="caption"><b>'+m.name+'</b><span>'+m.role+'</span>'+st+'</span></button>'+deskLight(i,single,key)
 }).join('')
 const deptSelect=designer?'':'<span class="division-select"><select aria-label="Отдел офиса" id="division"><option value="">'+(departmentList(sector).length===1?'Весь этаж':'Все отделы')+' · '+team.filter(m=>m.section===sector).length+'</option>'+optList(departmentList(floor),unit)+'</select>'+I('ChevronDown',16)+'</span>'
 const due=plan().filter(i=>i[0]<=today())
 const controls=designer?floorStats():compact?floorTabs()+floorStats():''
 const bar='<div class="floorbar">'+controls+'<div class="actions">'+deptSelect+smallIcon('view',sceneList?'LayoutGrid':'List',sceneList?'Показать офис':'Список сотрудников')+smallIcon('wide',compact?'Minimize2':'Maximize2',compact?'Вернуть меню':'Развернуть офис')+'</div></div>'
 return '<div class="roomWrap '+(sceneList?'list':'')+'">'+bar+
 (sceneList?'<article class="directory">'+deputyRow()+people.map(memberLine).join('')+'</article>':'<div class="scene '+(single?'suite':'')+'"><span class="office-aquarium" role="img" aria-label="Аквариум с золотой рыбкой"></span><span class="sill-cat" role="img" aria-label="Кеша · Талисман"></span><span class="cat-caption" aria-hidden="true"><b>Кеша</b></span>'+deputySeat+bench+'</div><div class="smallRoster">'+deputyRow()+people.map(memberLine).join('')+'</div>')+'</div>'+
 '<div class="offNote"><span>'+I('UsersRound',15)+people.length+' из '+team.length+' сотрудников</span><span>'+I('Activity',15)+'Работают '+people.filter(m=>memberState(m)==='running').length+'</span>'+btn('go:agents','Вся команда '+I('ArrowUpRight',14))+'</div>'+
 '<div class="two"><article><h2>Задачи отдела'+btn('go:tasks','Все задачи '+I('ArrowUpRight',15))+'</h2>'+(current.slice(0,6).map(taskRow).join('')||empty('Нет активных поручений.'))+'</article><article><h2>План на сегодня'+btn('go:calendar','Календарь '+I('CalendarDays',16))+'</h2>'+planRows(due.slice(0,4))+(due.length>4?btn('plan','Ещё '+(due.length-4),'more'):'')+'</article></div>'
}
function directory(){
 const words=q.toLowerCase().replaceAll('ё','е').trim().split(/\s+/)
 const set=team.filter(m=>!group||m.dept===group).filter(m=>q.trim().toLowerCase()==='qa'?m.quality==='qa':words.every(w=>[m.name,m.role,m.dept,m.keys,m.method].join(' ').toLowerCase().replaceAll('ё','е').includes(w)))
 return '<div class="directory" id="staffList">'+departments.map(d=>{
 const a=set.filter(m=>m.dept===d)
 if(!a.length)return ''
 return '<article><h2>'+d+count(a.length)+'</h2>'+a.map(memberLine).join('')+'</article>'
 }).join('')+(set.length?'':empty('Не нашли сотрудника. Измените запрос или отдел.'))+'</div>'
}

function peopleSearch(){
 return '<div class="find"><input id="staffQuery" aria-label="Имя, роль или навык" placeholder="Имя, роль или навык" value="'+h(q)+'"><select id="staffGroup" aria-label="Отдел"><option value="">Все отделы · '+team.length+'</option>'+optList(departments,group)+'</select></div>'+directory()
}
function controls(){
 return '<div class="floorbar"><div class="actions">'+smallIcon('shift:prev','ChevronLeft','Предыдущий месяц')+'<b class="month">'+monthName(month)+'</b>'+smallIcon('shift:next','ChevronRight','Следующий месяц')+btn('shift:now','Сегодня','light')+'</div><select id="reportDep" aria-label="Отдел отчёта"><option value="">Все отделы</option>'+optList([...departments,'Личные'],dep)+'</select></div>'
}
function reports(){
 const mine=working().filter(t=>!dep||(byId(t.owner)?.dept||'Личные')===dep),view=stats(mine,month)
 const log=logFor(mine),start=month+'-01',base=new Date(start+'T12:00:00'),offset=(base.getDay()+6)%7
 const days=new Date(base.getFullYear(),base.getMonth()+1,0).getDate()
 const cells=Array.from({length:days},(_,i)=>shift(start,i))
 const daily=log.filter(e=>e.date===chosen), events=log.filter(e=>e.date.startsWith(month)&&e.op!=='due')
 const detailed=e=>row('tasks:'+e.task.id,e.task.title,[dateLabel(e.date),e.at?new Date(e.at).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):'',nameOf(e.owner),byId(e.owner)?.dept].filter(Boolean).join(' · '),chip(descriptions[e.op]))
 if(tab==='calendar'){
 const grid=cells.map((d,i)=>{
  const items=log.filter(e=>e.date===d)
  const due=items.filter(e=>e.op==='due'),done=items.filter(e=>e.op==='accept'),other=items.filter(e=>!['due','accept'].includes(e.op))
  const short=(a,label,cls)=>a.length?'<span class="'+cls+'">'+a.length+'<span> '+label+'</span></span>':''
  return btn('date:'+d,'<b>'+Number(d.slice(-2))+'</b><span class="pips">'+short(due,'срок','deadline')+short(done,'принято','accepted')+short(other,'событ.','logged')+'</span>','date '+(chosen===d?'chosen ':'')+(d===today()?'now':''))
 }).join('')
 return controls()+'<div class="calendarGrid"><article><div class="cal">'+weekdays.map(d=>'<span>'+d+'</span>').join('')+'<div></div>'.repeat(offset)+grid+'</div><div class="legend"><span>Срок</span><span>Принято</span><span>Другие события</span></div></article><article class="agenda"><h2>'+dateLabel(chosen)+'</h2>'+(daily.map(detailed).join('')||empty('Событий пока нет.'))+'</article></div>'
 }
 const totals=[['created','Создано','За месяц','Plus'],['accepted','Выполнено','Принято за месяц','CheckCheck'],['overdue','Просрочено','На сегодня','Clock3'],['inProgress','В работе','Сейчас','Activity'],['review','На проверке','Сейчас','Eye'],['open','Все открытые','Включая план','Layers3']]
 const list=reportFilter?view[reportFilter]:null
 const metrics=totals.map(([key,title,n,ic])=>btn('metric:'+key,'<span>'+title+I(ic,15)+'</span><strong>'+view[key].length+'</strong><small>'+n+'</small>','metric '+(key===reportFilter?'chosen':''))).join('')
 const histogram=cells.map(d=>view.accepted.filter(t=>day(t.completed)===d).length),max=Math.max(...histogram,1)
 const chart=cells.map((d,i)=>'<button data-do="showday:'+d+'" aria-label="'+dateLabel(d)+', принято '+histogram[i]+'"><span style="height:'+100*histogram[i]/max+'%"></span><small>'+((i%5===0||i===days-1&&i%5>2)?i+1:'')+'</small></button>').join('')
 const distribution=[['Принято',view.accepted.length],['С правками',view.accepted.filter(t=>t.history.length>1).length],['В срок',view.accepted.filter(t=>t.date&&day(t.completed)<=t.date).length]]
 const groups=view.groups.filter(x=>!dep||x.name===dep).sort((a,b)=>b.open.length-a.open.length||b.done.length-a.done.length)
 return controls()+'<div class="reportTop"><article><h2>'+(list?totals.find(x=>x[0]===reportFilter)[1]:'Последние события')+(list?btn('metric:','Сбросить'):btn('go:tasks','Все задачи '+I('ArrowRight',14)))+'</h2><div class="eventList">'+((list?list.map(taskRow):events.slice(0,8).map(detailed)).join('')||empty(list?'По этому показателю задач нет.':'За этот месяц событий пока нет.'))+'</div></article><div class="metrics">'+metrics+'</div></div>'+
 '<div class="reportMid"><article><h2>Выполнено по дням'+count(view.accepted.length)+'</h2><small>Дата последней приёмки · '+monthName(month)+'</small><div class="histogram">'+chart+'</div></article><article><h2>Итоги месяца</h2>'+distribution.map(([k,n],i)=>'<div class="bar"><span>'+k+'<b>'+n+'</b></span><div><div style="width:'+100*n/(view.accepted.length||1)+'%"></div></div></div>').join('')+'<small>Для оценки сроков учитываются задачи с датой.</small></article></div>'+
 '<article class="load"><h2>Загрузка отделов</h2><div class="deptrow"><span>Отдел и руководитель</span><span>Открыто</span><span>В работе</span><span>Проверка</span><span>За месяц</span></div>'+
 groups.map(g=>btn('dep:'+g.name,'<span>'+g.name+'<small>'+(team.find(x=>x.dept===g.name&&x.manager===x.id)?.name||'Я')+'</small></span>'+[g.open,g.active,g.review,g.done].map(a=>'<span>'+a.length+'</span>').join(''),'deptrow')).join('')+'<small>Открытые, активные и ожидающие проверки задачи показаны на текущий момент. Последняя колонка — принято за выбранный месяц. Демо исключены.</small></article>'
}

function rich(text,compact=true){
 const pics={kurli:'/work/kurli/jump.jpg',box:'/work/kurli/tray.jpg',race:'/work/kurli/race.jpg',yellow:'/work/art/Yellow.png',freight:'/work/freight/Cover-1.jpg'}
 function inline(s){
  const basic=x=>h(x).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>')
  const tokens=/\[\[image:(kurli|box|race|yellow|freight)\]\]|\[([^\]\n]+)\]\((https?:\/\/[^\s)<>"]+)\)/g
  let out='',from=0
  for(const a of s.matchAll(tokens)){
   out+=basic(s.slice(from,a.index))
   out+=a[1]?aLink(pics[a[1]],'<img class="illustration" src="'+pics[a[1]]+'" alt="Иллюстрация к ответу">'):aLink(a[3],basic(a[2]))
   from=a.index+a[0].length
  }
  return out+basic(s.slice(from))
 }
 const cells=s=>s.trim().replace(/^\||(?<!\\)\|$/g,'').split(/(?<!\\)\|/).map(x=>x.trim().replaceAll('\\|','|'))
 const shade=s=>/отказ|блокир|отмен|ошиб|не подтверж|убыток|не провер|риск|^минус|^[−-]\d/i.test(s)?'risk':/гипотез|предвар|оценк|проверить|требует|огранич|ожидан/i.test(s)?'estimate':/^(готов[оы]?|выполнен[оы]?|проверено|подтверждено|принято|итого|получено|да)(?:[.\s]|$)/i.test(s)?'positive':''
 const heading=s=>s.replace(/^#{1,6}\s+/,'').replace(/^\d+[.)]\s*/,'').replaceAll('**','')
 function block(lines){
  let out='',caption='Данные отчёта'
  for(let i=0;i<lines.length;i++){
   const line=lines[i].trim()
   if(!line)continue
   if(line.startsWith('```')){
    const code=[]
    while(++i<lines.length&&!lines[i].trim().startsWith('```'))code.push(lines[i])
    out+='<pre>'+h(code.join('\n'))+'</pre>';continue
   }
   if(/^#{1,6} /.test(line)){
    caption=heading(line)
    out+='<h3>'+inline(line.replace(/^#+\s+/,''))+'</h3>';continue
   }
   if(line.includes('|')&&lines[i+1]?.includes('|')){
    const names=cells(line),align=cells(lines[i+1])
    if(names.length>1&&names.length===align.length&&align.every(x=>/^:?-{2,}:?$/.test(x))){
     const rows=[]
     i++
     while(lines[i+1]?.includes('|')&&cells(lines[i+1]).length===names.length)rows.push(cells(lines[++i]))
     const num=align.map((a,n)=>a.endsWith(':')||rows.length>0&&rows.every(r=>/^[+\d−~≈–—-][\d\s,.:₽%€$–—−\-+]*$/.test(r[n])))
     const row=(values,head=false)=>'<tr>'+values.map((v,n)=>{
      const tag=head?'th scope="col"':n===0?'th scope="row"':'td'
      return '<'+tag+(head?'':' data-column="'+h(names[n].replaceAll('**',''))+'"')+' class="'+(num[n]?'num ':'')+(head?'':shade(v))+'">'+inline(v)+'</'+tag.split(' ')[0]+'>'
     }).join('')+'</tr>'
     out+='<div class="report-scroll" tabindex="0" role="region" aria-label="'+h(caption)+'"><table class="'+(names.length>=5?'report-wide':'')+'"><thead>'+row(names,true)+'</thead><tbody>'+rows.map(r=>row(r)).join('')+'</tbody></table></div>'
     continue
    }
   }
   if(/^[-*•] /.test(line)){
    const list=[line]
    while(/^\s*[-*•] /.test(lines[i+1]))list.push(lines[++i].trim())
    out+='<ul>'+list.map(x=>'<li>'+inline(x.slice(2))+'</li>').join('')+'</ul>';continue
   }
   const tone=/^\**(?:Статус|Важно|Риск|Ограничени|Итог|Вывод|Рекоменд|Следующий шаг)/i.test(line)?shade(line)||'key':''
   out+='<p class="'+tone+'">'+inline(line)+'</p>'
  }
  return out
 }
 const lines=String(text||'').replaceAll('\r','').split('\n')
 let groups=[[]],fenced=false
 for(const s of lines){
  if(s.trim().startsWith('```'))fenced=!fenced
  if(!fenced&&/^## /.test(s))groups.push([])
  groups.at(-1).push(s)
 }
 if(!compact||text.length<2600||groups.length<3)return block(lines)
 const intro=groups.shift()
 const primary=groups.filter(g=>/^(приоритет|вывод|итог|кратко|рекомендац|резюме|следующий шаг)/i.test(heading(g[0])))
 const sections=groups.filter(g=>!primary.includes(g))
 const firstTable=sections.find(g=>g.some(x=>/^\s*\|?[-: ]+\|[-: |]+$/.test(x)))
 const lead=intro.filter(x=>x.trim()).slice(0,2)
 const rest=intro.slice(intro.indexOf(lead.at(-1))+1)
 return block(lead)+primary.map(g=>'<div class="report-lead">'+block(g)+'</div>').join('')+
 (rest.some(x=>x.trim())?'<details><summary>Условия и допущения</summary>'+block(rest)+'</details>':'')+
 sections.map(g=>'<details class="report-part"'+(g===firstTable?' open':'')+'><summary>'+inline(g[0].slice(3))+'</summary>'+block(g.slice(1))+'</details>').join('')
}

function lookup(s){
 const normal=x=>x.toLowerCase().replaceAll('ё','е')
 const key=normal(s.trim()),words=key.split(/\s+/)
 const hit=x=>{const value=normal(x);return words.every(word=>value.includes(word))}
 return '<div id="found">'+(key?[
 ...(hit(deputyTitle+' заместитель генерального директора')?[deputyRow()]:[]),
 ...sections.filter(name=>hit('Этаж '+name)).map(name=>row('visit:'+name,name,'Этаж офиса','','Layers3')),
 ...(hit('Кеша кот талисман')?[row('officeHome','Кеша','На подоконнике в офисе','','LayoutGrid')]:[]),
 ...(hit('аквариум золотая рыбка')?[row('officeHome','Аквариум','Справа на подоконнике','','LayoutGrid')]:[]),
 ...[...menuItems,['cabinet',nav.cabinet]].filter(([id,[label]])=>hit(label)).map(([id,[label,ic]])=>row('section:'+id,label,'Раздел','',''+ic)),
 ...team.filter(m=>hit([m.role,m.name,m.keys,m.dept,m.section].join(' '))).slice(0,7).map(memberLine),
 ...working().filter(t=>hit([t.title,t.note,t.history.at(-1)?.result].join(' '))).slice(0,6).map(taskRow),
 ...db.projects.filter(p=>hit(p.title)).slice(0,6).map(p=>row('projects:'+p.id,p.title,'Проект')),
 ...db.clients.filter(c=>hit(c.name)).slice(0,6).map(c=>row('clients:'+c.id,c.name,'Клиент'))].join('')||empty('Совпадений нет.'):empty('Введите имя, роль, этаж, задачу, проект или клиента.'))+'</div>'
}

function setSearch(open,focus=false){
 const box=$('.office-search')
 if(!box)return
 const toggle=box.querySelector('button'),input=box.querySelector('input')
 box.classList.toggle('open',open)
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'Закрыть поиск':'Поиск в офисе')
 toggle.innerHTML=I(open?'X':'Search',17)
 input.disabled=!open
 if(open){setAccountOpen(false);input.focus({preventScroll:true})}
 else{input.value='';box.querySelector('#found').outerHTML=lookup('');if(focus)toggle.focus()}
}
document.addEventListener('keydown',e=>{
 if(tab==='tower'||!db||modal.open)return
 if(['k','л'].includes(e.key.toLowerCase())&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(compact){compact=false;paint()}setSearch(true);return}
 if($('.office-search.open')){
  if(e.key==='Escape'){e.preventDefault();setSearch(false,true)}
  if(e.isComposing)return
  if(e.target.id==='query'&&e.key==='Enter'){
   e.preventDefault();$('.office-search #found button')?.click()
  }else if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault()
   const items=Array.from(document.querySelectorAll('#found button'))
   const index=items.indexOf(e.target)
   if(e.key==='ArrowDown')(items[index+1]||$('#query')).focus()
   else (index===0?$('#query'):items.at(index<0?-1:index-1))?.focus()
  }
  return
 }
 if(e.key==='Escape'&&compact){compact=false;paint()}
})
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='query')$('#found').outerHTML=lookup(el.value)
 if(el.id==='staffQuery'){q=el.value;$('#staffList').outerHTML=directory()}
 
})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='division'){unit=el.value;paint()}
 if(el.id==='staffGroup'){group=el.value;paint()}
 if(el.id==='reportDep'){dep=el.value;reportFilter='';paint()}

})

const h=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const I=(n,s=18)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg>'
const btn=(a,t,cls='')=>'<button type="button" class="'+cls+'" data-do="'+h(a)+'">'+t+'</button>'
const aLink=(url,t,cls='')=>'<a class="'+cls+'" href="'+h(url)+'" target="_blank" rel="noopener noreferrer">'+t+'</a>'
const cash=n=>n.toLocaleString('ru-RU')+' ₽',sum=a=>a.reduce((s,n)=>s+n,0),nameOf=id=>team.find(x=>x.id===id)?.name||'Я'
const project=id=>db.projects.find(p=>p.id===id),client=id=>db.clients.find(c=>c.id===id)
const fmt=d=>d===today()?'Сегодня':d?new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'}):'Без срока'
const chip=s=>'<small class="tag '+(['review','В работе','running','Клиент'].includes(s)?'green':'')+'">'+h(labels[s]||s)+'</small>'
const row=(cmd,t,n='',end='',ic='')=>btn(cmd,(ic?'<i>'+I(ic)+'</i>':'')+'<span><b>'+h(t)+'</b><small>'+h(n)+'</small></span>'+end+I('ChevronRight',15),'row')
const empty=t=>'<p class="empty">'+h(t)+'</p>'
function toast(s){clearTimeout(timer);const el=$('#toast');(modal.open?modal:document.body).append(el);el.textContent=s;el.hidden=false;timer=setTimeout(()=>el.hidden=true,4800)}

function plan(){
 const a=[]
 for(const x of db.clients)if(x.date&&x.stage!=='Архив'&&x.next)a.push([x.date,'clients:'+x.id,x.name,x.next,'ContactRound'])
 for(const t of working())if(t.date&&!['done','cancel'].includes(t.status))a.push([t.date,'tasks:'+t.id,taskTitle(t),nameOf(t.owner),'CircleCheckBig'])
 for(const p of db.projects)if(p.date&&!['Сдан','Архив'].includes(p.stage))a.push([p.date,'projects:'+p.id,p.title,'Срок проекта','FolderKanban'])
 return a.sort((a,b)=>a[0].localeCompare(b[0]))
}
function planRows(a){return a.map(([d,cmd,n,t,ic])=>row(cmd,n,t,'<em class="'+(d<today()?'late':'')+'">'+fmt(d)+'</em>',ic)).join('')||empty('На сегодня всё.')}
const working=()=>db.tasks.filter(x=>!x.demo)
const pending=()=>working().filter(x=>x.status==='review')

const taskTitle=t=>{let m=team.find(x=>x.id===t.owner),head=t.history?.at(-1)?.result?.split('\n').map(l=>l.trim()).find(l=>/^#+\s/.test(l))?.replace(/^#+\s*/,'').replace(/\*+/g,'');return t.title===m?.role?(head||t.note?.slice(0,95)||t.title):t.title}
const taskRow=t=>row('tasks:'+t.id,taskTitle(t),[nameOf(t.owner),project(t.project)?.title,fmt(t.date)].filter(Boolean).join(' · '),(t.demo?chip('Нереальный заказ · демо'):'')+chip(t.status))
let search='',assignee='',demo=false
function allTasks(){
 const pool=db.tasks.filter(t=>!!t.demo===demo),a=pool.filter(t=>(!assignee||t.owner===assignee)&&(!filter||t.status===filter)&&[taskTitle(t),t.note,nameOf(t.owner),project(t.project)?.title].join(' ').toLowerCase().includes(search.toLowerCase()))
 return '<article class="all-tasks"><h2>'+(demo?'Демо-задачи':'Поручения')+' <small>'+a.length+' из '+pool.length+'</small></h2>'+(a.map(taskRow).join('')||empty('Нет задач по этим условиям.'))+'</article>'
}
document.addEventListener('input',e=>{if(e.target.id==='taskSearch'||e.target.id==='executor'){search=$('#taskSearch').value;assignee=$('#executor').value;$('.all-tasks').outerHTML=allTasks()}})
const filterBar=opts=>'<div class="filters">'+['',...opts].map(x=>btn('filter:'+x,labels[x]||x||'Все',filter===x?'selected':'')).join('')+'</div>'

let cabinetFirst=0,cabinetHidden=false
const cabinetSize=5
function cabinetGroups(){
 const groups=departments.map((name,id)=>({name,id,tasks:[],running:0,review:0,done:0}))
 const byDept=new Map(groups.map(g=>[g.name,g]))
 for(const [key] of metricKeys){
  for(const t of metricTasks(key)){
   const dept=byId(t.owner)?.dept
   if(!byDept.has(dept))byDept.set(dept,{name:'Личные',id:-1,tasks:[],running:0,review:0,done:0})
   const group=byDept.get(dept)
   group.tasks.push(t)
   group[key]++
  }
 }
 return [...byDept.values()].sort((a,b)=>(b.review+b.running)-(a.review+a.running)||b.done-a.done)
}
function cabinetPanel(){
 if(cabinetHidden)return smallIcon('cabinetToggle','ChartNoAxesCombined','Показать статистику отделов','cab-show')
 const groups=cabinetGroups()
 cabinetFirst=Math.min(cabinetFirst,Math.floor((groups.length-1)/cabinetSize)*cabinetSize)
 const end=Math.min(cabinetFirst+cabinetSize,groups.length)
 const rows=groups.slice(cabinetFirst,end).map(g=>{
  const indicators=metricKeys.map(([key,label])=>g[key]?'<span class="'+key+'" aria-label="'+label+' '+g[key]+'"><i></i>'+g[key]+'</span>':'').join('')
  return btn('cabinetDept:'+g.id,'<span>'+h(g.name)+'</span>'+(indicators||'<small aria-label="Нет задач по этим статусам">—</small>')+I('ChevronRight',15),'cab-dept')
 })
 const previous=cabinetFirst===0?' disabled':'',next=end===groups.length?' disabled':''
 return '<section class="cab-panel" aria-label="Статистика отделов">'+
  '<div class="cab-panel-head"><h2>Задачи по отделам</h2>'+smallIcon('cabinetToggle','ChevronLeft','Скрыть статистику отделов')+'</div>'+
  floorStats()+rows.join('')+
  '<div class="cab-paging"><span aria-live="polite">'+(cabinetFirst+1)+'–'+end+' из '+groups.length+'</span>'+
  '<button type="button" aria-label="Предыдущие отделы" data-do="cabinetPage:prev"'+previous+'>'+I('ChevronLeft',16)+'</button>'+
  '<button type="button" aria-label="Следующие отделы" data-do="cabinetPage:next"'+next+'>'+I('ChevronRight',16)+'</button></div></section>'
}
function cabinet(){
 return '<div class="cabinet"><div class="cab-frame"><img class="cab-art" alt="Игорь Попов за столом в кабинете с панорамными окнами и видом на зимний город" src="./cabinet.webp" width="1774" height="887" fetchpriority="high"><button type="button" class="cab-deputy" data-do="deputy" aria-label="'+deputyTitle+'"></button></div><div class="cab-overlay">'+cabinetPanel()+'</div></div>'
}
function cabinetDepartment(id){
 const g=cabinetGroups().find(group=>group.id===id)
 if(!g)return
 const staff=team.filter(m=>m.dept===g.name)
 const action=staff.length?btn('cabinetVisit:'+id,'Перейти в отдел '+I('ArrowUpRight',16),'light'):''
 const tasks=g.tasks.map(taskRow).join('')||empty('Нет задач в работе, на проверке или сданных сегодня.')
 dialog(g.name,tasks+'<div class="actions">'+action+btn('section:dashboard','Статистика '+I('ChartNoAxesCombined',16),'light')+'</div>')
}

function accountMenu(){
 const photo='<span class="userpic"><img alt="" src="./igor.jpg"><span id="connection" class="'+(connected?'':'offline')+'" role="status">'+connectionText()+'</span></span>'
 return '<div class="account"><button type="button" class="account-toggle" data-do="account" aria-label="Меню профиля Игоря Попова" aria-describedby="connection" aria-controls="account-panel" aria-expanded="false">'+photo+I('ChevronDown',16)+'</button>'+
  '<div id="account-panel" hidden>'+btn('go:cabinet',I('Armchair',17)+'Мой кабинет')+btn('go:agents',I('UsersRound',17)+'Команда')+logoutControl()+'</div></div>'
}
function setAccountOpen(open){
 const panel=$('#account-panel')
 if(!panel)return
 panel.hidden=!open
 $('.account-toggle').setAttribute('aria-expanded',String(open))
}

let stopTowerSnow
function startTowerSnow(city){
 const canvas=city.querySelector('.tower-snow'),toggle=city.querySelector('.snow-toggle')
 const ctx=canvas.getContext('2d')
 if(!ctx){toggle.remove();return}
 const controller=new AbortController(),{signal}=controller
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const key='popov.tower.snow',flakes=[]
 let on=true,width=0,height=0,frame=0,last=0,time=0,wind=0
 let px=0,py=0,gust=0
 try{on=localStorage.getItem(key)!=='off'}catch{}
 // Pre-render a soft flake once. Large near flakes fall faster than distant ones.
 const flake=document.createElement('canvas')
 flake.width=flake.height=32
 const brush=flake.getContext('2d'),glow=brush.createRadialGradient(16,16,0,16,16,16)
 glow.addColorStop(0,'#fff');glow.addColorStop(.38,'#fffffff2');glow.addColorStop(.62,'#eef5ff70');glow.addColorStop(1,'#e6f4ff00')
 brush.fillStyle=glow;brush.fillRect(0,0,32,32)
 function resize(){
  width=city.clientWidth;height=city.clientHeight
  const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(3000000/Math.max(1,width*height)))
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  const count=Math.max(65,Math.min(430,Math.round(width*height/4400)))
  flakes.length=0
  for(let i=0;i<count;i++){
   const depth=Math.random()**1.8
   flakes.push({x:Math.random()*width,y:Math.random()*height,phase:Math.random()*6.28,
    radius:1.55+depth*4.3,speed:18+depth*55+Math.random()*12,alpha:.5+Math.random()*.43,vx:0})
  }
  refresh()
 }
 function draw(now){
  const dt=last?Math.min((now-last)/1000,.05):0
  last=now;time+=dt
  ctx.clearRect(0,0,width,height)
  wind=5+7*Math.sin(time*.49)
  gust*=Math.exp(-dt*3)
  for(const f of flakes){
   const dx=f.x-px,dy=f.y-py
   const force=gust*Math.max(0,1-(dx*dx+dy*dy)/22500)
   f.vx+=(force-f.vx)*(1-Math.exp(-dt*7))
   f.x+=(wind+f.vx+Math.sin(f.phase+time*.94)*f.speed*.24)*dt
   f.y+=f.speed*dt
   if(f.y>height+7){f.y=-7;f.x=Math.random()*width;f.vx=0}
   if(f.x>width+7)f.x=-7
   if(f.x< -7)f.x=width+7
   const r=f.radius
   ctx.globalAlpha=f.alpha
   ctx.drawImage(flake,f.x-r,f.y-r,2*r,2*r)
  }
  if(!reduced.matches)frame=requestAnimationFrame(draw)
 }
 function refresh(){
  cancelAnimationFrame(frame);last=0
  canvas.hidden=!on
  toggle.setAttribute('aria-pressed',String(on))
  if(on&&!document.hidden)draw(performance.now())
 }
 toggle.addEventListener('click',()=>{
  on=!on
  try{localStorage.setItem(key,on?'on':'off')}catch{}
  refresh()
 },{signal})
 city.addEventListener('pointermove',e=>{
  if(!on||reduced.matches)return
  const dx=e.pointerType==='touch'?e.clientX-px:e.movementX
  px=e.clientX;py=e.clientY
  gust=Math.max(-155,Math.min(155,gust+dx*2))
 },{passive:true,signal})
 window.addEventListener('resize',resize,{signal})
 document.addEventListener('visibilitychange',refresh,{signal})
 reduced.addEventListener('change',refresh,{signal})
 resize()
 return ()=>{controller.abort();cancelAnimationFrame(frame)}
}
const officeMark='<i class="ip-mark" aria-hidden="true"></i>'
// The artwork supplies the lobby and roof. Lay out a matching stack of
// window bays on each face, including the recessed wall facing the tree.
const towerFloors=13
const towerViews={
 1672:{x:[639,698,725,947,973,1031],
  wings:[394,413,431,450,468,485,503,521,538,556,574,592,609,626],
  court:[380,398,416,434,452,469,487,503,520,537]},
 941:{x:[301,351,374,568,591,641],
  wings:[722,744,762,779,797,815,832,849,867,883,900,921],
  court:[694,709,724,740,754,770,785,800,814,828,844]}
}
function towerLevels(image){
 const frame=image.closest('.tower-frame'),canvas=frame.querySelector('.tower-levels')
 const view=towerViews[image.naturalWidth]
 frame.classList.remove('unavailable')
 if(!view){canvas.hidden=true;return}
 const {x,wings,court}=view
 const top=court[0],w=x[5]-x[0],height=wings.at(-1)-top
 canvas.hidden=false
 canvas.width=w*2;canvas.height=height*2
 Object.assign(canvas.style,{left:x[0]/image.naturalWidth*100+'%',top:top/image.naturalHeight*100+'%',width:w/image.naturalWidth*100+'%',height:height/image.naturalHeight*100+'%'})
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 ctx.scale(2,2)
 ctx.translate(-x[0],-top)
 const count=towerFloors-1
 const edge=(bays,i)=>Math.round(bays[0]+(bays.at(-1)-bays[0])*i/count)
 function windows(left,right,bays){
  for(let i=0;i<count;i++){
   const j=Math.round(i*(bays.length-2)/(count-1)),y=edge(bays,i)
   ctx.drawImage(image,left,bays[j],right-left,bays[j+1]-bays[j],left,y,right-left,edge(bays,i+1)-y)
  }
 }
 windows(x[0],x[1],wings)
 windows(x[2],x[3],court)
 windows(x[4],x[5],wings)
 // Run the floor edges around both inside corners in perspective.
 function corner(outer,inner){
  const dir=Math.sign(inner-outer)
  const glass=ctx.createLinearGradient(outer,0,inner,0)
  const tones=['#2344a8','#244cab','#14358e','#18347f','#264797']
  tones.forEach((color,i)=>glass.addColorStop(i/4,color))
  const line=i=>{
   const a=edge(wings,i),b=edge(court,i)
   ctx.moveTo(outer,a)
   ctx.bezierCurveTo(outer+9*dir,a,inner-4*dir,b,inner,b)
  }
  ctx.save()
  ctx.beginPath();line(0)
  ctx.lineTo(inner,court.at(-1))
  ctx.bezierCurveTo(inner-4*dir,court.at(-1),outer+9*dir,wings.at(-1),outer,wings.at(-1))
  ctx.closePath();ctx.clip()
  ctx.fillStyle=glass
  ctx.fillRect(Math.min(inner,outer),top,Math.abs(outer-inner),height)
  for(let dx=4;dx<Math.abs(inner-outer);dx+=6){
   ctx.fillStyle='#061d655c';ctx.fillRect(outer+dir*dx,top,1,height)
   ctx.fillStyle='#8cbbff55';ctx.fillRect(outer+dir*(dx+1),top,.7,height)
  }
  ctx.restore()
  ctx.save()
  ctx.translate(0,-.55)
  ctx.filter='blur(.8px)'
  for(let i=0;i<=count;i++){
   ctx.beginPath();line(i)
   ctx.strokeStyle='#0c246c';ctx.lineWidth=2.65;ctx.stroke()
   ctx.strokeStyle=i===0?'#889de0':'#d9e3ff';ctx.lineWidth=i===0?.85:1.28;ctx.stroke()
  }
  ctx.restore()
 }
 corner(x[1],x[2]);corner(x[4],x[3])
}
function showTower(){
 if(app.querySelector('.tower-entry'))return
 app.className='page-tower'
 document.title='Popov Tower · Мой офис'
 app.innerHTML=`<main class="tower-city" aria-label="Popov Tower">
  <button type="button" class="tower-entry" data-do="go:office" aria-label="Войти в офис Popov Tower">
   <span class="tower-frame">
    <picture>
     <source media="(max-aspect-ratio: 1/1)" srcset="./tower-mobile.png">
     <img src="./tower.png" alt="" fetchpriority="high" draggable="false">
    </picture>
    <span class="tower-hit"></span><span class="tower-halo"></span><canvas class="tower-levels" aria-hidden="true"></canvas>
   </span>
   <canvas class="tower-snow" aria-hidden="true"></canvas>
   <span class="tower-caption">Войти в офис ${I('ArrowRight',20)}</span>
  </button>
  <div class="tower-head"><button type="button" class="tower-brand" data-do="officeHome" aria-label="Popov — к сотрудникам офиса">${officeMark}Popov <span>CRM</span></button>
   <div class="tower-actions"><button type="button" class="snow-toggle" aria-label="Снег" aria-pressed="true">${I("Snowflake",19)}<span>Снег</span></button>${logoutControl()}</div>
  </div>
 </main>`
 stopTowerSnow=startTowerSnow(app.querySelector('.tower-city'))
 const image=app.querySelector('.tower-frame img')
 const fallback=()=>{image.closest('.tower-frame').classList.add('unavailable')}
 image.addEventListener('error',fallback)
 image.addEventListener('load',()=>towerLevels(image))
 if(image.complete){if(image.naturalWidth)towerLevels(image);else fallback()}
}

function paint(){
 if(!db)return
 if(tab==='tower')return showTower()
 if(stopTowerSnow){stopTowerSnow();stopTowerSnow=null}
 document.title=nav[tab][0]+' · Popov CRM'
 const d=stamp()
const sectionsNav={office:'Работа',leads:'Студия',agents:'ИИ-помощники',ideas:'Материалы'}
const names=menuItems.map(([k,[t,ic]])=>(sectionsNav[k]?'<small class="cap">'+sectionsNav[k]+'</small>':'')+'<button type="button" class="'+(tab===k?'active':'')+'" data-do="go:'+k+'" aria-label="'+t+'" '+(tab===k?'aria-current="page"':'')+'>'+I(ic,17)+'<span>'+t+'</span>'+(k==='tasks'&&pending().length?count(pending().length):'')+'</button>').join('')
 const sceneTab=['office','designers'].includes(tab)
 const isWide=compact&&sceneTab
 const side='<aside><div class="brand"><button type="button" class="brand-home" data-do="officeHome" aria-label="Popov — к сотрудникам офиса">'+officeMark+'<b>Popov</b></button>'+smallIcon('collapse','PanelsTopLeft','Свернуть меню')+'</div><nav>'+names+'</nav><footer>'+btn('access',I('UsersRound',16)+'<span>'+accessLabel()+'</span>')+'<div class="me"><img src="./igor.jpg" alt=""><span><b>Игорь Попов</b><small>Руководитель</small></span></div></footer></aside>'
 const inOffice=tab==='office',inCabinet=tab==='cabinet'
 const heading='<div class="page-heading">'+(inCabinet?smallIcon('officeHome','ArrowLeft','К сотрудникам офиса','back-tower'):inOffice?smallIcon('go:tower','ArrowLeft','Вернуться к Popov Tower','back-tower'):'')+'<h1 tabindex="-1">'+nav[tab][0]+'</h1></div>'
 const quick='<div class="office-search" role="search"><button type="button" class="square" aria-label="Поиск в офисе" aria-expanded="false" aria-controls="found" aria-keyshortcuts="Control+k Meta+k" data-do="lookup">'+I('Search',17)+'</button><input id="query" type="search" autocomplete="off" disabled enterkeyhint="search" aria-label="Поиск" aria-controls="found" placeholder="Поиск в офисе">'+lookup('')+'</div>'
 const dateButton=btn('go:calendar',I('CalendarDays',16)+'<span>'+h(d)+'</span>','light today')
 const bar='<div class="topbar">'+(inOffice||inCabinet?heading:'')+'<div class="actions">'+(inOffice||inCabinet?dateButton:'')+viewerChat()+quick+smallIcon('plan','Bell','План на сегодня')+accountMenu()+'</div></div>'
 const create=''
 const title=isWide||inCabinet?'':'<header>'+(inOffice?floorTabs():heading)+'<div class="actions">'+(inOffice?floorStats():dateButton)+create+'</div></header>'
 app.className=(isWide?'wide ':'')+(slim?'slim ':'')+'page-'+tab
 app.innerHTML=side+'<main>'+bar+title+content()+'</main><div class="mobileDock">'+['office','tasks','calendar','dashboard','agents'].map(k=>smallIcon('go:'+k,nav[k][1],nav[k][0],tab===k?'active':'')).join('')+smallIcon('moreNav','Menu','Все разделы')+'</div>'
 fitOffice()
}
function fitOffice(){
 const seg=$('.segments'),sel=seg?.querySelector('.selected')
 if(sel&&seg.clientWidth<seg.scrollWidth)seg.scrollLeft=sel.offsetLeft-seg.offsetLeft-(seg.clientWidth-sel.offsetWidth)/2
 const wrap=$('.roomWrap:not(.list)')
 if(!wrap)return
 const scene=wrap.querySelector('.scene'),bar=wrap.querySelector('.floorbar')
 const free=Math.floor(innerHeight-wrap.getBoundingClientRect().top-window.scrollY-(innerWidth<=820?98:24))
 const narrow=wrap.clientWidth<760
 const ratio=scene.classList.contains('suite')?4.7:2.25
 const w=Math.min(wrap.parentElement.clientWidth,Math.max(740,(free-8)*(scene.classList.contains('suite')?4.9:2.55)))
 wrap.style.width=narrow?'100%':'min(100%,'+w+'px)'
 const available=wrap.clientWidth
 // Reserve the top of the room for the floor controls, above the aquarium.
 const clearance=bar.offsetHeight+parseFloat(getComputedStyle(bar).top)+6
 const headroom=ratio>4?.25:.12
 const height=Math.min(available/ratio,Math.max(available/(ratio*1.16),Math.min(free,(free-clearance)/(1-headroom))))
 scene.style.marginTop=Math.max(0,clearance-height*headroom)+'px'
 scene.style.height=height+'px'
}
document.fonts.addEventListener('loadingdone',fitOffice)
window.addEventListener('resize',()=>{let wrap=$('.roomWrap');if(wrap)wrap.style.width='';fitOffice()})
let finger
document.addEventListener('touchstart',e=>{finger=e.target.closest('.scene')?e.touches[0]:null},{passive:true})
document.addEventListener('touchend',e=>{if(!finger||tab!=='office')return;let p=e.changedTouches[0],x=finger.clientX-p.clientX,y=finger.clientY-p.clientY;finger=null;if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)click('floor:'+sections[(sections.indexOf(floor)+(x>0?1:-1)+sections.length)%sections.length])},{passive:true})
function dialog(title,html,ctx={}){
 modal.classList.toggle('talk',!!ctx.chat);modal.classList.toggle('drawer',['tasks','projects'].includes(ctx.kind));document.body.append($('#toast'))
 editRev=db.rev;context=ctx;modal.innerHTML='<h2>'+h(title)+btn('close',I('X'))+'</h2>'+html
 modal.querySelector("h2 button").setAttribute("aria-label","Закрыть");if(!modal.open)modal.showModal()
 modal.scrollTop=0
}

async function click(cmd){
 let [a,b]=cmd.split(':'),ctx=context||{}
 if(a==='cabinetToggle'||a==='cabinetPage'){
  if(a==='cabinetToggle')cabinetHidden=!cabinetHidden
  else cabinetFirst=Math.max(0,cabinetFirst+(b==='next'?cabinetSize:-cabinetSize))
  const panel=$('.cab-overlay')
  panel.innerHTML=cabinetPanel()
  const focus=panel.querySelector('[data-do="'+cmd+'"]:enabled')||panel.querySelector('.cab-paging button:enabled')||panel.querySelector('button')
  focus?.focus({preventScroll:true})
  return
 }
 if(a==='cabinetDept')return cabinetDepartment(Number(b))
 if(a==='cabinetVisit'){
  modal.close()
  unit=departments[Number(b)]
  floor=team.find(m=>m.dept===unit).section
  return click('officeHome')
 }
 if(a==='signout')return signOut()
 if(a==='access')return access()
 if(a==='aboutSnapshot')return info()
 if(a==='account')return setAccountOpen($('#account-panel').hidden)

 if(a==='lookup'){setSearch(!$('.office-search.open'));return}

 if(a==='moreNav')return dialog('Все разделы',menuItems.map(([k,[name,ic]])=>row('section:'+k,name,'','',ic)).join('')+(local?row('phone','Подключить телефон','','','Smartphone'):''))
 if(a==='section'){modal.close();return click('go:'+b)}
 if(a==='visit'){floor=b;unit='';return click('officeHome')}
 if(a==='officeHome'){sceneList=false;return click('go:office')}
 if(a==='floor'){floor=b;unit='';paint();$('.segments .selected')?.focus({preventScroll:true});return}
 if(a==='floorMetric'){
  const list=metricTasks(b)
  return dialog(({running:'В работе',review:'На проверке',done:'Сдано сегодня'})[b],list.map(taskRow).join('')||empty('Таких задач пока нет.'))
 }
 if(a==='view'){sceneList=!sceneList;paint();return}
 if(a==='wide'){compact=!compact;window.scrollTo(0,0);paint();return}
 if(a==='collapse'){slim=!slim;paint();return}
 if(a==='dep'){dep=b;reportFilter='';paint();window.scrollTo(0,0);return}

 if(a==='metric'){reportFilter=reportFilter===b?'':b;paint();return}
 if(a==='shift'){
  let dt=new Date(month+'-01T12:00:00');dt.setMonth(dt.getMonth()+(b==='prev'?-1:1))
  chosen=b==='now'?today():day(dt);month=chosen.slice(0,7);paint();return
 }

 if(a==='date'||a==='showday'){chosen=b;if(a==='showday')return click('go:calendar');paint();if(innerWidth<821)$('.agenda').scrollIntoView({block:'nearest'});return}

 if(a==='go'){
   const entering=tab==='tower'
   tab=b

   compact=false;demo=false;filter='';search='';assignee=''
   if(startPage()!==b)history.pushState(null,'','#'+b)
   paint();window.scrollTo(0,0)
   if(b==='tower')$('.tower-entry')?.focus({preventScroll:true})
   else if(entering||b==='cabinet')$('#app .page-heading h1')?.focus({preventScroll:true})
   return
 }

 if(a==='filter'){filter=b;paint()}
 if(a==='close')modal.close()
 if(a==='plan')dialog('План контактов и задач',planRows(plan()))


 if(a==='deputy')return deputyInfo()
 if(a==='member')return memberInfo(byId(b))


 if(['clients','projects','tasks','payments'].includes(a))details(a,b)
}
document.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-do]')?.dataset.do
 if($('.office-search.open')&&(!e.target.closest('.office-search')||(cmd&&cmd!=='lookup')))setSearch(false)
 if(cmd!=='account'&&$('#account-panel:not([hidden])'))setAccountOpen(false)
 if(cmd)click(cmd).catch(e=>toast(e.message))
})
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.office-search')&&$('.office-search.open'))setSearch(false)
 if(!e.target.closest('.account')&&$('#account-panel:not([hidden])'))setAccountOpen(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#account-panel:not([hidden])')){
  setAccountOpen(false)
  $('.account-toggle').focus({preventScroll:true})
 }
})

modal.addEventListener('click',e=>{const r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()})
// Shared presentation components are included by tools/office-view.mjs.
import {snapshot,signOut} from './gate.js?v=6'
const nav={cabinet:['Мой кабинет','Armchair'],office:['Мой офис','LayoutGrid'],dashboard:['Статистика','ChartNoAxesCombined'],tasks:['Все задачи','CircleCheckBig'],calendar:['Календарь','CalendarDays'],agents:['Команда','UsersRound'],designers:['Дизайнеры','Palette']}
const privateNav={projects:['Проекты','FolderKanban'],clients:['Клиенты','ContactRound'],payments:['Финансы','Wallet']}
let db,summary,ownerView=false,menuItems=[],local=false,slim=false,connected=true,context=null,timer,editRev,tab='office',filter=''
const startPage=()=>location.hash==='#tower'?'tower':Object.hasOwn(nav,location.hash.slice(1))?location.hash.slice(1):'office'
const stamp=()=>new Date(db.timestamp).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const connectionText=()=>'Просмотр · данные на '+stamp()
const accessLabel=()=>ownerView?'Закрыть личные данные':'Личный доступ'
function logoutControl(){
 return btn('access',I('UsersRound',17)+accessLabel())+btn('aboutSnapshot',I('CalendarDays',17)+'Обновлено '+h(stamp()))+btn('signout','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/></svg>Выйти')
}
function viewerChat(id=''){
 const label=id?'Поручить':'Чат'
 return '<a class="light office-talk viewer-chat" target="_blank" rel="noopener noreferrer" href="http://127.0.0.1:4321/#chat'+(id?'/'+encodeURIComponent(id):'')+'" aria-label="'+label+' на рабочем компьютере" title="Открыть на рабочем компьютере">'+I('Bot',17)+'<span>'+label+'</span></a>'
}
function memberInfo(m){
 const head=byId(m.manager),qa=byId(m.tester)
 return dialog(m.name+' · '+m.role,'<div class="personline">'+status(m)+'<span>'+h(m.dept)+'</span></div><p>'+h(m.method)+'</p><div class="focusbox"><b>Проверка результата</b><p>'+h(m.check)+'</p><small>'+h(head?.id===m.id?'Руководитель отдела':'Руководитель · '+head?.name)+' · QA · '+h(qa?.name)+'</small></div><div class="actions">'+viewerChat(m.id)+'</div>'+working().filter(t=>t.owner===m.id).map(taskRow).join(''))
}
function content(){
 if(tab==='cabinet')return cabinet()
 if(tab==='office'||tab==='designers')return office()
 if(tab==='agents')return peopleSearch()
 if(['calendar','dashboard'].includes(tab))return reports()
 if(tab==='tasks')return '<div class="find"><input id="taskSearch" aria-label="Поиск задач" placeholder="Поиск задач" value="'+h(search)+'"><select id="executor" aria-label="Исполнитель"><option value="">Все сотрудники</option>'+team.map(m=>'<option value="'+m.id+'" '+(assignee===m.id?'selected':'')+'>'+h(m.name+' · '+m.role)+'</option>').join('')+'</select></div>'+filterBar(Object.keys(labels))+allTasks()
 if(!ownerView)return office()
 if(tab==='payments')return '<article><h2>Поступления '+cash(db.payments.reduce((s,p)=>s+(p.void?0:p.amount),0))+'</h2>'+(db.payments.map(o=>row('payments:'+o.id,project(o.project)?.title||'Платёж',o.date,chip(o.void?'Отменён':cash(o.amount)))).join('')||empty('Нет поступлений.'))+'</article><article><h2>Ожидаются</h2>'+(db.projects.filter(p=>balance(db,p)).map(p=>row('projects:'+p.id,p.title,client(p.client)?.name,chip(cash(balance(db,p))))).join('')||empty('Нет неоплаченных проектов.'))+'</article>'
 const clients=tab==='clients', list=db[tab].filter(o=>filter?o.stage===filter:o.stage!=='Архив')
 return filterBar(clients?stages:phases)+'<article>'+(list.map(o=>row(tab+':'+o.id,clients?o.name:o.title,clients?o.next||o.contact:o.category,chip(o.stage),clients?'ContactRound':'FolderKanban')).join('')||empty('Нет записей.'))+'</article>'
}
function details(kind,id){
 if(kind!=='tasks'&&!ownerView)return
 const o=db[kind].find(t=>t.id===id)
 if(!o)return
 const line=(k,v)=>v===undefined||v===null||v===''?'':'<p><b>'+h(k)+'</b><br>'+h(v).replaceAll('\n','<br>')+'</p>'
 const common=chip(o.status||o.stage||(o.void?'Отменён':'Получен'))+line('Дата',o.date)
 let info=''
 if(kind==='tasks')info=line('Ответственный',nameOf(o.owner))+line('Замечания',o.feedback)+o.history.map((v,i)=>v.result?'<h3>Результат · '+(i+1)+'</h3><div class="answer">'+rich(v.result)+'</div>':'').join('')
 if(kind==='projects')info=line('Направление',o.category)+line('Стоимость',o.price?cash(o.price):'')+line('Клиент',client(o.client)?.name)
 if(kind==='clients')info=line('Контакт',o.contact)+line('Сайт',o.url)+line('Следующий шаг',o.next)
 if(kind==='payments')info=line('Сумма',cash(o.amount))
 dialog(o.title||o.name||'Поступление','<div style="overflow-wrap:anywhere">'+common+line('Проект',project(o.project)?.title)+line('Описание',o.note)+info+(!ownerView?'<p>Подробности поручения доступны владельцу.</p>'+btn('access','Личный доступ','light'):'')+'</div>',{kind})
}
function switchView(data,privateMode){
 modal.close()
 modal.replaceChildren()
 ownerView=privateMode
 if(privateMode)Object.assign(nav,privateNav)
 else for(const k in privateNav)delete nav[k]
 menuItems=Object.entries(nav).filter(([k])=>k!=='cabinet')
 db=data
 search=q=filter=assignee=''
 context=null
 tab=startPage()
 if(location.hash!=='#'+tab)history.replaceState(null,'','#'+tab)
 paint()
}
async function openKey(value){
 const token=value.trim()
 if(!/^[a-zA-Z0-9_-]{43}$/.test(token))throw Error('key')
 const raw=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
 const encrypted=Uint8Array.from(atob(snapshot.records),c=>c.charCodeAt(0))
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:encrypted.slice(0,12)},key,encrypted.slice(12))
 switchView(JSON.parse(new TextDecoder().decode(data)),true)
}
function access(){
 if(ownerView){switchView(summary,false);toast('Личные данные закрыты.');return}
 dialog('Личный доступ','<p>Для просмотра подробностей выберите ваш файл office-view.key. Файл останется на этом устройстве. После закрытия вкладки понадобится открыть его заново.</p><label>Ключ просмотра<input id="accessFile" type="file" accept=".key"></label>')
 $('#accessFile').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  try{if(f.size>100)throw Error('size');await openKey(await f.text())}
  catch{e.target.value='';toast('Не удалось открыть данные. Проверьте ключ и подключение.')}
 }
}
function info(){
 dialog('Просмотр офиса','<p>Состояние на '+h(new Date(db.timestamp).toLocaleString('ru-RU'))+'. Изменения появятся после следующей публикации.</p><p>Кнопка «Чат» открывает поручения на рабочем компьютере. На других устройствах доступен просмотр.</p>')
}
window.addEventListener('hashchange',()=>{if(db){modal.close();click('go:'+startPage())}})
window.addEventListener('pagehide',()=>{if(ownerView)switchView(summary,false)})
async function init(){
 if(window.top!==window)return
 let token=snapshot.token
 snapshot.token=null
 summary=snapshot.summary
 switchView(summary,false)
 if(token){
   try{await openKey(token)}catch{toast('Личные данные недоступны. Откройте ключ через меню профиля.')}
   token=null
 }
}
init().catch(err=>{console.error(err);app.innerHTML='<main><article><h2>Не удалось загрузить офис</h2><a href="./">Повторить загрузку</a></article></main>'})

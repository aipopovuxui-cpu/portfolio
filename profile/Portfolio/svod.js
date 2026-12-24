// Свод. Настольная версия. Фотографии и параметры зданий из исходного проекта.
const offices=[
 ['tower','Набережная','Деловой центр',12000,48,'Этаж у воды можно разделить на командные зоны. Переговорные и кухню удобно собрать у входа, а рабочие столы поставить вдоль окон.'],
 ['svod','Арка','Деловая галерея',6300,26,'Входы в галерею выходят под крытую аркаду. В первой части блока можно принимать гостей и показывать образцы, в глубине разместить студию.'],
 ['atrium','Атриум','Клубный офис',3900,16,'Небольшой офис с общим светлым холлом. Для встреч с клиентами можно забронировать переговорную рядом с ресепшеном.']
]
const photos=[
 ['svod','Галерея «Арка»','Крытая аркада из светлого камня',1],
 ['salon','Лобби «Набережной»','Винтовая лестница в лобби делового центра',0],
 ['tower','БЦ «Набережная»','Бетонные пилоны фасада в вечернем свете',0],
 ['atrium','Клубный офис «Атриум»','Сводчатый холл с панорамными окнами',2]
]
const disciplines=[
 ['Девелопмент',0,['Поиск участка','Архитектурная концепция','Управление стройкой'],1],
 ['Офис под ключ',3,['Планировка этажа','Отделка и освещение','Организация переезда'],2],
 ['Управление зданием',1,['Обслуживание здания','Работа с арендаторами','Гостевой сервис'],4],
 ['Аренда офиса',2,['Подбор помещения','Частный показ','Условия аренды'],3]
]
const processSteps=[
 ['Задача','Знакомимся с командой',1,'Считаем, сколько человек бывает в офисе одновременно. Уточняем, как часто приезжают гости и сколько встреч идёт параллельно.'],
 ['Планировка','Расставляем рабочие места',3,'Составляем план этажа. Проверяем расстояния между столами, путь от ресепшена к переговорным и освещённость рабочих мест.'],
 ['Осмотр','Смотрим объект вместе',0,'Пройдём по маршруту сотрудника и гостя. Покажем вход, зону приёма, инженерные помещения и возможные границы аренды.'],
 ['Переезд','Готовим офис к въезду',2,'Сверяем готовность отделки и инженерных систем. Согласуем график доставки мебели и оформим доступы для сотрудников.']
]
const briefs=[
 ['Студия архитектуры','12 человек',3,2,'Нужен тихий зал для макетов и отдельная комната для встреч с заказчиками. В «Атриуме» переговорную можно бронировать по мере необходимости.'],
 ['Команда разработки','36 человек',2,0,'Три команды собираются в офисе два раза в неделю. В «Набережной» они занимают один блок с отдельными комнатами для звонков.'],
 ['Шоурум мебели','18 человек',0,1,'Важно, чтобы с улицы было легко найти вход. В «Арке» клиенты сразу попадают в галерею образцов, а рабочая зона остаётся за ней.'],
 ['Консалтинговое бюро','28 человек',1,0,'У консультантов плотная запись. В «Набережной» посетители проходят от стойки встречи к переговорным, минуя рабочие столы.']
]
const questions=[
 ['Как подобрать офис по числу сотрудников?','Укажите, сколько человек одновременно работают в офисе. Покажем здания с подходящими блоками. На просмотре уточним число кабинетов, мест для звонков и переговорных.'],
 ['Можно ли менять планировку?','Да. Перед началом отделки согласуем расположение кабинетов и перегородок. Инженер проверит, как изменения повлияют на вентиляцию и освещение.'],
 ['Как проходит частный показ?','Вместе с управляющим вы посмотрите сам офис, общие зоны и переговорные. Возьмите план рассадки, чтобы проверить его на месте.'],
 ['Что входит в ставку аренды?','Условия зависят от здания, площади и готовности помещения. В расчёте отдельно показываем базовую ставку, эксплуатационные расходы и коммунальные платежи.'],
 ['Кто отвечает за отделку и переезд?','Можно приехать со своей командой или поручить подготовку нам. Согласуем план, смету и график работ до подписания договора.'],
 ['Что происходит после получения ключей?','Менеджер здания поможет оформить пропуска и подключить сервисы. По вопросам доступа и обслуживания можно обращаться в службу эксплуатации.']
]
const journal=[
 [0,'Архитектура','Почему у «Арки» такой глубокий фасад','Аркада даёт пешеходам укрытие от дождя. За выступами фасада остаётся место для входных дверей, витрин и коротких встреч. Чередование света и тени делает отдельные входы заметными даже с другого конца галереи.'],
 [1,'Планировка','Где встречать гостей в деловом центре','Начните с гостевого маршрута. От главного входа должны быть видны стойка администратора и лестница. Переговорную лучше расположить рядом с лобби, чтобы посетители не проходили между рабочими столами.'],
 [2,'Свет','Как солнце меняет рабочее место','На просмотре попросите показать помещение в разное время дня. Глубокие оконные откосы перехватывают часть прямых лучей. Внутри проверьте, где появятся блики на мониторах и останется ли свет в дальней части комнаты.'],
 [3,'Аренда','Что проверить во время первого показа','Пройдите от входа до рабочего стола и проверьте, сколько времени занимает дорога. Затем послушайте шум в переговорной с закрытой дверью, проверьте мобильную связь и уточните, как вечером попасть в здание.']
]
const pad=n=>String(n).padStart(2,'0')
const mark='<img class="arch" alt="" src="svod.svg">'
const lines='<span class="rules" aria-hidden="true"><i></i><i></i><i></i><i></i></span>'
const photo=(i,cls='')=>img(photos[i][0],photos[i][2],cls)
const label=t=>'<div class="eyebrow">'+t+'</div>'
const nextIcon=I('right','1.65em')
const cta=(title,command,c='')=>btn('<span>'+title+'</span><i>'+nextIcon+'</i>',command,'cta '+c)
const links=[['about','О группе'],['services','Услуги'],['part0','Проекты'],['process','Этапы работы'],['part1','Подбор офиса'],['team','Команда'],['faq','Вопросы'],['journal','Журнал'],['contact','Контакты']]
const link=i=>'<a href="#'+links[i][0]+'">'+links[i][1]+'</a>'
const controls=(key,extra='')=>`<div class="rail-tools">${ib('left','Назад','shift:'+key+':-1','railbtn')}${ib('right','Вперёд','shift:'+key+':1','railbtn')}${extra}</div>`
const viewOffice=(i,kind,area)=>btn(`<span class="project-label">${photos[i][1]}<small>${kind} · ${area}</small></span><span class="shot">${photo(i)}</span>`,'office:'+photos[i][3]+':'+i,'project')
const serviceCards=disciplines.map(([name,j,items,key],i)=>btn(photo(j)+`<span class="detail"><strong>${name}</strong>${items.map(item=>'<span>'+item+'</span>').join('')}</span>`,'work:'+key,'discipline'+(i?'':' active'),'aria-label="'+name+'. '+items.join(', ')+'"')).join('')
const stepCards=processSteps.map(([stage,title,j],i)=>btn(`${photo(j)}<small>${pad(i+1)} / ${stage}</small><strong>${title}</strong>`,'process:'+i,'step')).join('')
const scenarios=briefs.map(([name,count,j,o,txt],i)=>btn(`<span class="example-top">${photo(j)}<span>${txt}${mark}</span></span><span class="example-note"><span>${name}<small>${count}</small></span>${mark}</span>`,'story:'+i,'example'+(i===1?' highlighted':''))).join('')
const articles=journal.map(([j,section,title],i)=>btn(`<span class="shot">${photo(j)}${mark}</span><b>${title}</b><span class="bottomline"><small>${section}</small>${I('right')}</span>`,'article:'+i,'entry')).join('')
let chosen=2,seats=22
let email=''
root.innerHTML=`
<section class="sv-hero" id="home">
 <div class="backdrop">${photo(chosen)}</div>${lines}
 <header><a class="word" href="#home">${mark}Свод</a><div>${btn('Меню <i></i>','menu','hamb','aria-haspopup="dialog"')}${cta('Связаться','contact','light')}</div></header>
 <h1>Свод<span aria-hidden="true">${mark}</span></h1>
 ${btn('<span class="teaser">'+photo(3)+'</span><span>Смотреть обзор<i></i></span>','tour','showreel')}
 <div class="hero-bar"><a href="#about">Деловые пространства</a>
 <div class="thumbs" aria-label="Фотографии проектов">${photos.map((p,i)=>btn(photo(i),'slide:'+i,'thumb','aria-label="'+p[1]+'" aria-pressed="'+(i===chosen)+'"')).join('')}</div>
 ${btn(photos[chosen][1],'office:0:2','featured','aria-live="polite"')}</div>
</section>
<div class="field">${lines}
 <section id="about" class="measure inset-grid">
 <div class="overview">${label('О группе')}<h2>Строим деловые<br>пространства<br>в Петербурге</h2>${cta('О компании','about')}
 <div class="stamp">${photo(1)}${mark}</div></div>
 <div class="facts">
 <div><b>10 лет</b><p>Работаем в Петербурге с 2016 года. Ведём проекты от выбора участка до заселения.</p></div>
 <div><b>22 200 м²</b><p>Общая площадь трёх зданий в нашей коллекции.</p></div>
 <div><b>48 мест</b><p>В самом большом офисном блоке на набережной.</p></div>
 </div>
 </section>
 <section id="services" class="measure gap">
 <div class="heading">${label('Наши услуги')}<h2>От участка<br>до готового офиса</h2></div>
 <div id="serviceRail" class="rail">${serviceCards}</div>
 ${controls('serviceRail',cta('Выбрать услуги','services'))}
 </section>
 <section id="part0" class="measure gap">
 <div class="centered">${label('Наши проекты')}<h2>Три здания.<br>Четыре ракурса.</h2></div>
 <div class="work-grid">
 ${viewOffice(2,'Деловой центр','12 000 м²')}${viewOffice(1,'Общая зона','Лобби')}
 ${viewOffice(3,'Клубный офис','3 900 м²')}${viewOffice(0,'Галерея','6 300 м²')}
 </div></section>
 <section id="process" class="measure gap">
 <div class="heading">${label('Как мы работаем')}<h2>От встречи<br>до переезда</h2></div>
 <div class="rail" id="processRail">${stepCards}</div>
 ${controls('processRail',cta('Обсудить проект','services'))}
 </section>
 <section id="part1" class="finder wide">${photo(3)}${mark}
 <div class="floating"><h2>Сколько мест<br>нужно вашей<br>команде?</h2>
 <div><p>Посмотрите, в каких зданиях поместится вся команда.</p>${cta('Подобрать офис','seats')}</div></div>
 </section>
 <section id="team" class="studio">
 <div>${label('Команда')}<h2>С кем вы будете<br>работать</h2>
 <p>Архитекторы, инженеры и управляющие вместе ведут проект. У вас один контакт на всех этапах.</p>${cta('Познакомиться','contact')}
 <div class="practice">${['Выбор участка','Архитектура','Отделка офиса','Просмотры','Эксплуатация','Переезд'].map((a,i)=>btn(a+I('right','1.4em'),'work:'+[0,1,2,3,4,2][i],'mini')).join('')}</div></div>
 <div class="studio-shot">${photo(0)}</div></section>
 <section class="measure scenarios">
 <div class="centered">${label('Примеры подбора')}<h2>Какой офис<br>подойдёт вам?</h2></div>
 <div class="rail" id="exampleRail">${scenarios}</div>${controls('exampleRail')}
 </section>
 <section class="measure gap" id="faq">
 <div class="centered">${label('Об аренде')}<h2>Вопросы перед<br>просмотром</h2></div>
 <div class="qa-grid">
 <aside>${photo(1)}<p>Поможем составить маршрут просмотра.</p>${cta('Связаться','contact')}</aside>
 <div>${questions.map(([q,a],i)=>`<details name="question" ${i?'':'open'}><summary><span>${pad(i+1)}</span>${q}${I('plus','1.4em')}</summary><p>${a}</p></details>`).join('')}</div>
 ${btn('Задать вопрос'+nextIcon,'contact','mini')}</div></section>
 <section class="measure gap" id="journal">
 <div class="heading news-title"><div>${label('Журнал')}<h2>Что важно<br>при выборе офиса</h2></div>${btn('Все статьи','articles','all')}</div>
 <div class="rail" id="entryRail">${articles}</div>${controls('entryRail')}
 </section>
 <section class="talk wide" id="contact">${photo(2)}${mark}${btn('Обсудим проект'+I('go','1em'),'contact','talk-btn')}</section>
</div>
<footer>${lines}<div class="measure">
 <div class="footgrid"><p>Строим деловые<br>пространства<br>в Петербурге</p>
 <div><b>Компания</b>${link(0)}${link(2)}${link(5)}${link(8)}</div>
 <div><b>Услуги</b>${btn('Девелопмент','work:1','bare')}${btn('Офис под ключ','work:2','bare')}${link(4)}${btn('Бриф','services','bare')}</div>
 <div><b>Информация</b>${link(3)}${link(6)}${link(7)}</div>
 <form id="request"><label for="reply">Обратная связь</label><div class="emailbar"><input id="reply" aria-label="Электронная почта" placeholder="Ваша почта" type="email" required>${ib('right','Составить обращение','mail','mail')}</div><small>Демо-форма без отправки</small></form>
 </div>
 <div class="base"><a href="#home" aria-label="Наверх">${mark}</a><div><b>Санкт-Петербург</b>${btn('office@svod.example','contact','bare')}</div></div>
 <div class="credits"><span>© Свод, 2016–2026</span><span>Концепт сайта · Данные для примера</span><a href="#home">Наверх ${I('go','1.2em')}</a></div>
</div></footer>`

let inTour=0,playing=false,timer
function resetTour(){
 clearInterval(timer);playing=false
 dlg.classList.remove('screening')
}
dlg.addEventListener('close',resetTour)
function frame(i){
 inTour=(i+photos.length)%photos.length
 $('#slidePhoto').innerHTML=photo(inTour)
 $('#slideTitle').textContent=pad(inTour+1)+' / 04   '+photos[inTour][1]
}
function toggle(){
 clearInterval(timer)
 playing=!playing
 $('#pause').textContent=playing?'Пауза':'Смотреть'
 if(playing)timer=setInterval(()=>frame(inTour+1),3600)
}
function tour(){
 dlg.classList.add('screening')
 modal(`<div id="slidePhoto"></div><div class="slide-tools"><span id="slideTitle" aria-live="polite"></span>${ib('left','Предыдущий кадр','frame:-1','bare')}${btn('Смотреть','pause','bare','id="pause"')}${ib('right','Следующий кадр','frame:1','bare')}${btn('Об объекте','current','bare')}</div>`)
 frame(chosen)
 if(!reduced.matches)toggle()
}
function switchPhoto(i){
 chosen=i
 const next=i===3?0:3
 $('.backdrop').innerHTML=photo(i)
 $('.teaser').innerHTML=photo(next)
 $('.featured').textContent=photos[i][1]
 $('.featured').dataset.do='office:'+photos[i][3]+':'+i
 $$('.thumb').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
}
function place(i,shot){
 const [pic,name,kind,area,count,body]=offices[i]
 modal((shot==null?img(pic,name):photo(+shot))+'<h2>'+name+'</h2><p>'+body+'</p>'+rows([['Тип',kind],['Площадь здания',area.toLocaleString('ru')+' м²'],['Офисный блок','До '+count+' человек']])+btn('Подбор по числу мест','seats')+btn('Частный показ','visit:'+i,'subbtn'))
}
function pickSeats(){
 modal(`<h2>Подобрать офис</h2><div class="between"><label for="heads">Рабочих мест</label><strong id="headcount">${seats}</strong></div><input type="range" id="heads" min="5" max="48" value="${seats}"><p>Здания с подходящими офисными блоками</p><div id="matches" aria-live="polite"></div>`)
 function match(){
  seats=+$('#heads').value;$('#headcount').textContent=seats
  $('#matches').innerHTML=offices.map(([pic,name,type,area,count],i)=>count>=seats?btn('<strong>'+name+'</strong><span>До '+count+' мест '+I('right')+'</span>','office:'+i,'linebtn'):'').join('')
 }
 $('#heads').oninput=match;match()
}
function contact(){
 modal(`<h2>Обсудить проект</h2><p>Выберите тему и сохраните обращение на компьютере.</p><form id="message"><label>Электронная почта<input type="email" placeholder="name@example.com" value="${escapeTxt(email)}" required></label><label>Ваш вопрос<textarea maxlength="1800" required>${escapeTxt(note)}</textarea></label><small>Демо-форма. Письмо не отправляется.</small><button class="action">Скачать обращение</button></form>${btn('Выбрать услуги и составить бриф','services','subbtn')}`)
 const f=$('#message')
 f.oninput=()=>{email=f.querySelector('input').value;note=f.querySelector('textarea').value}
 f.onsubmit=e=>{
  e.preventDefault();f.oninput()
  if(!note.trim()){f.querySelector('textarea').focus();return}
  saveText('Свод · Обращение\n'+email+'\n\n'+note,'svod')
  modal('<h2>Обращение подготовлено</h2><p>Вы можете отредактировать его и сохранить повторно.</p>'+btn('Изменить','contact'))
 }
}
$('#request').onsubmit=e=>{e.preventDefault();email=$('#reply').value;contact()}
const railState={}
function slideRail(name,step){
 const rail=$('#'+name),children=[...rail.children]
 const dx=children[1].offsetLeft-children[0].offsetLeft
 let index=(railState[name]||0)+step
 const max=Math.ceil((rail.scrollWidth-rail.clientWidth-1)/dx)
 if(index>max)index=0
 if(index<0)index=max
 railState[name]=index
 rail.scrollTo({left:dx*index,behavior:reduced.matches?'instant':'smooth'})
 if(name==='serviceRail')highlight(children[index])
}
function highlight(el){
 $$('.discipline').forEach(a=>a.classList.toggle('active',a===el))
}
$$('.discipline').forEach(b=>{b.onmouseenter=()=>highlight(b);b.onfocus=()=>highlight(b)})
$$('.example').forEach(b=>{b.onmouseenter=b.onfocus=()=>$$('.example').forEach(a=>a.classList.toggle('highlighted',a===b))})
function onAction(cmd,v,k){
 const i=+v||0
 if(cmd==='menu'){
  modal('<h2>Свод</h2><nav class="sections">'+links.map((a,j)=>link(j)).join('')+'</nav>')
  $$('.sections a').forEach(a=>a.onclick=()=>dlg.close())
 }
 if(cmd==='slide')switchPhoto(i)
 if(cmd==='tour')tour()
 if(cmd==='frame'){if(playing)toggle();frame(inTour+i)}
 if(cmd==='pause')toggle()
 if(cmd==='current'){resetTour();place(photos[inTour][3],inTour)}
 if(cmd==='shift')slideRail(v,+k)
 if(cmd==='office')place(i,k)
 if(cmd==='visit'){
  note='Хочу посмотреть объект «'+offices[i][1]+'».'+(note?'\n'+note:'')
  selected.add(3);serviceDialog()
 }
 if(cmd==='seats')pickSeats()
 if(cmd==='about')modal(photo(0)+'<h2>Свод</h2><p>С 2016 года проектируем и строим офисы и торговые галереи Петербурга. Планируем фасад и этаж одновременно, чтобы на рабочие места попадал дневной свет, а в переговорных сохранялась тишина.</p>'+btn('Подобрать офис','seats')+btn('Все услуги','services','subbtn'))
 if(cmd==='contact')contact()
 if(cmd==='mail')$('#request').requestSubmit()
 if(cmd==='process'){
  let a=processSteps[i];modal(photo(a[2])+'<h2>'+a[1]+'</h2><p>'+a[3]+'</p>'+btn(i===3?'Выбрать услуги':'Следующий этап',i===3?'services':'process:'+(i+1)))
 }
 if(cmd==='story'){
  let a=briefs[i];modal(photo(a[2])+'<h2>'+a[0]+'</h2><p>'+a[4]+'</p>'+btn('Посмотреть объект','office:'+a[3]))
 }
 if(cmd==='articles')modal('<h2>Журнал</h2>'+journal.map((a,j)=>btn(a[2]+I('right'),'article:'+j,'linebtn')).join(''))
 if(cmd==='article'){
  let a=journal[i];modal(photo(a[0])+'<h2>'+a[2]+'</h2><p>'+a[3]+'</p>'+btn('Все статьи','articles'))
 }
}

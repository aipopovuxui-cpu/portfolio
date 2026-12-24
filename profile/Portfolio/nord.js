const homes=[
 ['Сосны','Pines','Репино','Repino',144,2,3,9450000,0,'Гостиная высотой в два этажа и отдельный выход из кухни на террасу.','A double-height living room and a terrace just outside the kitchen.'],
 ['Полесье','Woodland','Рощино','Roshchino',108,2,2,7410000,7,'Сруб с тёплой прихожей и двумя спальнями в мансарде.','A log house with a heated entrance and two bedrooms upstairs.'],
 ['Дюны','Dunes','Комарово','Komarovo',92,1,2,6850000,6,'Одноэтажный дом с панорамным остеклением и крытой террасой у воды.','A single-storey house with panoramic windows and a covered deck by the water.'],
 ['Ручей','Brook','Сосново','Sosnovo',165,2,4,11200000,4,'Две веранды соединяет галерея с видом на лес.','A forest-facing gallery connects two verandas.'],
 ['Берег','Shore','Приозерск','Priozersk',121,1,3,8920000,3,'Спальни отделены от гостиной и выходят окнами к озеру.','A private bedroom wing overlooking the lake.'],
 ['Кряж','Ridge','Коробицыно','Korobitsyno',184,2,4,12900000,1,'Дом у склона с сауной и отдельной комнатой для лыж.','A hillside retreat with a sauna and ski storage.'],
 ['Скала','Cliff','Сортавала','Sortavala',215,2,4,15100000,2,'Крытая галерея связывает дом, мастерскую и летнюю кухню.','A covered passage links the house, workshop and summer kitchen.'],
 ['Исток','Spring','Лосево','Losevo',135,2,3,9880000,5,'Гостиная с камином выходит на утреннюю сторону реки.','Morning sun fills the riverside living room.'],
 ['Туман','Mist','Выборг','Vyborg',156,1,3,10900000,8,'Центральный зал с видом на залив и две тихие спальни в торцах дома.','A central bay-facing hall and quiet bedrooms at each end.']
]
const designers=[
 ['Андрей Северин','Andrei Severin','Главный архитектор','Principal architect','Первый эскиз я делаю прямо на участке. Сразу видно, куда повернуть дом, чтобы за завтраком смотреть на озеро.','I draw the first sketch on site. That’s where you see how to frame the lake from the breakfast table.'],
 ['Анна Рощина','Anna Roshchina','Архитектор','Architect','На плане я всегда рисую мебель. Даже зимой в прихожей должно хватать места и для всей семьи, и для мокрых лыж.','I always draw the furniture. Even in winter, there should be room for everyone and their wet skis.'],
 ['Лев Поляков','Lev Polyakov','Инженер-конструктор','Structural engineer','Усадку сруба учитываем в каждом узле. Проверяем, как будут открываться окна после первой зимы.','We allow for settling in every joint so the windows will still open after the first winter.'],
 ['Вера Ланская','Vera Lanskaya','Ландшафтный архитектор','Landscape architect','Взрослые сосны отмечаем на плане первыми. Иногда достаточно сдвинуть террасу на метр, чтобы сохранить целую рощу.','Mature pines are the first marks on the plan. Moving the terrace by a metre can save a whole grove.']
]
const questions=[
 ['С чего начать, если участка ещё нет?','What if I haven’t bought land yet?','Подберите два или три участка. На встрече оценим рельеф, вид, подъезд и расстояние до коммуникаций.','Bring two or three options. We’ll compare the terrain, views, access and connections.'],
 ['Можно изменить планировку?','Can I adapt a floor plan?','Да. Передвинем перегородки, добавим кабинет или развернём террасу. Архитектор проверит изменения вместе с конструктором и пересчитает смету.','Yes. We can move walls, add a study or reorient the terrace. An engineer will check the changes before we revise the estimate.'],
 ['Что входит в стоимость дома?','What does the price cover?','В тёплый контур входят фундамент, стены, кровля, окна и входные двери. В варианте под ключ добавляем инженерные системы и чистовую отделку.','The shell includes foundations, walls, roofing, windows and exterior doors. Turnkey adds building services and interior finishes.'],
 ['Сколько времени занимает стройка?','How long does construction take?','На проектирование закладываем два месяца. Тёплый контур из клеёного бруса собираем за сезон. Для сруба отдельно планируем время на усадку.','Allow two months for design and one season for a glulam shell. We schedule extra time for log walls to settle.'],
 ['Как ухаживать за срубом?','How do I care for a log house?','Весной и осенью проверяем компенсаторы усадки, водостоки и защитное покрытие. Передадим календарь ухода вместе с ключами.','We check settling posts, gutters and finishes every spring and autumn. You’ll receive a care schedule with the keys.']
]
const tips=[
 ['Клеёный брус','Glulam','Клеёный брус хорошо держит форму. На фасаде оставляем видимым естественный рисунок сосны.','Glulam stays dimensionally stable. A clear finish reveals the grain of the pine.'],
 ['Второй свет','Double height','Под коньком нет перекрытия. Свет из верхних окон доходит до обеденного стола в глубине комнаты.','With no floor under the ridge, daylight reaches the dining table at the back.'],
 ['Тёплый контур','Insulated shell','Окна, двери и примыкания к кровле проверяем до того, как начинаются отделочные работы.','We inspect window, door and roof seals before finishing work begins.']
]
const nm=a=>tr(a[0],a[1]),metr=()=>tr(' м²',' m²'),locName=a=>tr(a[2],a[3])
const title=i=>nm(homes[i])
const pic=(i,cls='',size=100)=>{
 let ix=homes[i][8]
 return ix===8?`<span class="piece ${cls}"><img src="v-hero.webp" alt="${title(i)}"></span>`:piece(ix<4?'v-homes':'v-homes2',ix%4,title(i),cls,2,size)
}
const arrow=(t,cmd)=>btn('<span>'+t+'</span><i>'+I('go','1.2em')+'</i>',cmd,'join')
const round=(cmd,back)=>ib('chev',back?tr('Назад','Previous'):tr('Далее','Next'),cmd,'round'+(back?' prev':''))
const word=(foot=false)=>`<svg viewBox="0 0 960 ${foot?202:540}" preserveAspectRatio="none" role="img" aria-label="${tr('Венец','Venec')}" class="wordmark"><text x="12" y="${foot?193:236}" font-size="${foot?251:224}" textLength="${foot?888:936}" lengthAdjust="spacingAndGlyphs" fill="currentColor">${tr('ВЕНЕЦ','VENEC')}</text>${foot?'<text x="901" y="75" font-size="50" fill="currentColor">©</text>':''}</svg>`
let frame=0,member=0,category=0
function scene(){
 const slides=['v-hero.webp','v-feature.webp','media-cabin.jpg']
 return `<img class="vista" alt="${tr('Деревянный дом в сумерках','Timber house at dusk')}" src="${slides[frame]}">
 ${frame===0?`<h1>${word()}</h1><div class="points">${tips.map((a,i)=>btn('<i></i><span>'+nm(a)+'</span>','tip:'+i,'point p'+i)).join('')}</div>`:`<h1 class="frame-name">${frame===1?title(5):title(0)}</h1>`}`
}
function card(i,big=false,group=''){
 let h=homes[i]
 return btn(pic(i,'zoom',big?126:100)+`<b>${title(i)}</b><small>${locName(h)} · ${h[4]+metr()} · ${i===1||i===3?tr('Сруб','Log house'):tr('Клеёный брус','Glulam')}</small>`,'house:'+i,'project '+group)
}
function team(){
 let h=designers[member],other=(member+1)%4
 return `<div class="teamid">${round('person:-1',true)}<div>${piece('v-team',member)}<span>${nm(h)}<small>${locName(h)}</small></span></div></div>
 ${piece('v-team',member,nm(h),'portrait',2,128)}<div class="quote"><p>${tr('«'+h[4]+'»','“'+h[5]+'”')}</p>${round('person:1')}</div>
 ${btn(piece('v-team',other,nm(designers[other]),'teaser',2,111),'person:1','person-next')}`
}
function draw(){
 const nav=[['home','Главная','Home'],['about','Подход','Concept'],['projects','Проекты','Projects'],['contacts','Контакты','Contact']]
 const links=nav.map(([key,r,e])=>`<a href="#${key}">${tr(r,e)}</a>`).join('')
 const phone=btn('+7 (812) 000-00-00','phone','phone')
 root.innerHTML=`
 <section id="home" class="opening"><div id="view">${scene()}</div>
 <header><a href="#home" aria-label="${tr('Венец','Venec')}"><img src="venec.svg" alt=""></a>
 <nav>${links}</nav><div>${phone}${btn(tr('EN','RU'),'lang','lang')}</div></header>
 <div class="herofoot"><p>${tr('Дома из бруса и срубы<br>на Карельском<br>перешейке','Timber and log homes<br>on the Karelian<br>Isthmus')}</p>
 <div class="arrows">${round('slide:-1',true)}<div id="dots">${[0,1,2].map(i=>btn('<i></i>','view:'+i,'dash','aria-label="'+tr('Кадр ','Slide ')+(i+1)+'" aria-pressed="'+(i===frame)+'"')).join('')}</div>${round('slide:1')}</div>
 ${arrow(tr('Обсудить проект','Get in touch'),'services')}</div></section>
 <section id="about" class="intro">
 ${pic(3,'eaves',118)}
 <div><h2>${tr('Больше, чем<br>дом. Свой ритм<br>за городом','More than a<br>house. A pace<br>of your own')}</h2>
 <p>${tr('С 2016 года проектируем и строим<br>деревянные дома для жизни круглый год.','Since 2016 we’ve designed and built<br>timber homes for every season.')}</p></div>
 <img src="v-room.webp" alt="${tr('Гостиная со вторым светом','Double-height living room')}">
 </section>
 <section class="feature"><img src="v-feature.webp" alt="${title(5)}">
 <div><h2>${tr('Продумано<br>для жизни','Built for<br>real life')}</h2><p>${tr('Подбираем древесину, проверяем<br>стыки и собираем дом на участке.','From choosing timber to checking<br>each joint and fitting it on site.')}</p></div>
 ${btn(title(5)+' / 2025 '+I('go','1em'),'house:5','feature-name')}
 <div class="marks">${[tr('Северная<br>сосна','Northern<br>pine'),tr('Ручная<br>сборка','Fitted<br>by hand'),tr('Панорамные<br>окна','Panoramic<br>windows'),tr('Крытая<br>терраса','Sheltered<br>terrace')].map((s,i)=>'<p><small>(0'+(i+1)+')</small>'+s+'</p>').join('')}</div></section>
 <section class="invitation" id="projects"><div><span>${tr('С чего начать?','Where to start?')}</span><p>${tr('Участок у воды или дом в лесу?<br>Выберите готовый проект или<br>обсудите свой с архитектором.','By the water or in the forest?<br>Choose a design or start from<br>scratch with our architects.')}</p></div>
 <div><h2>${tr('Расскажите, как хотите<br>жить. Предложим дом<br>для вас и вашего участка.','Tell us how you live.<br>We’ll design a home around<br>your life and your land.')}</h2>
 ${arrow(tr('Подобрать проект','Find a home'),'catalog')}</div></section>
 <section class="homes" aria-label="${tr('Избранные проекты','Selected projects')}">${[0,1,2,3,4].map(i=>card(i,!i)).join('')}</section>
 <section id="team"><h2>${tr('За каждым домом<br>стоит команда','Meet the people<br>behind each house')}</h2>
 <p>${tr('Архитектор, конструктор и мастера работают<br>вместе от первого выезда до передачи ключей.','Architects, engineers and craftspeople, together<br>from the first visit to the handover.')}</p>
 <div class="teamgrid">${team()}</div></section>
 <section class="answers" id="faq"><div><h2>${tr('Частые<br>вопросы','Common<br>questions')}</h2><p>${tr('О проекте, сроках строительства<br>и жизни в деревянном доме.','On design, construction time<br>and life in a timber home.')}</p>${pic(4)}</div>
 <div>${questions.map((q,i)=>`<details name="question" ${i===1?'open':''}><summary>${nm(q)}${I('go','1em')}</summary><p>${locName(q)}</p></details>`).join('')}</div></section>
 <section class="more" aria-label="${tr('Другие проекты','More projects')}">${[5,6,7,8].map((i,n)=>card(i,n===0||n===3)).join('')}</section>
 <footer id="contacts"><div class="foothead">
 <div>${btn('hello@venec.example','phone','email')}${emailForm(tr('Ваш email для консультации','Your email for a consultation'),I('go'))}${phone}</div>
 <div>${links}</div>
 <div><a href="#team">${tr('Команда','People')}</a><a href="#faq">${tr('Вопросы','FAQ')}</a>${btn(tr('Услуги','Services'),'services','plain')}${btn(tr('Все дома','All houses'),'catalog','plain')}</div></div>
 <small>${tr('Концепт сайта · Контакты и цены приведены для примера','Website concept · Sample prices and contacts')}</small>
 <a href="#home" class="bigfoot">${word(true)}</a></footer>`
}

function catalog(){
 const cats=[tr('Все','All'),tr('До 120 м²','Up to 120 m²'),'121–160'+metr(),tr('Более 160 м²','Over 160 m²')]
 modal(`<h2>${tr('Проекты домов','House designs')}</h2><div class="pills">${cats.map((c,i)=>chip(c,'filter:'+i,category===i)).join('')}</div>`+
 homes.map((h,i)=>!category||category===(h[4]<=120?1:h[4]<=160?2:3)?btn(pic(i)+`<span>${nm(h)} · ${h[4]+metr()}<small>${tr('от ','from ')+rub(h[7])}</small></span>`+I('go'),'house:'+i,'linebtn catitem'):'').join(''))
}
function house(i,k=0,estimate=false){
 const h=homes[i],total=h[7]+k*h[4]*16500
 const variants=[tr('Тёплый контур','Shell'),tr('Под ключ','Turnkey')]
 const sum=[[tr('Фундамент','Foundation'),rub(h[7]*.2)],[tr('Стены и кровля','Walls and roof'),rub(h[7]*.65)],[tr('Окна и двери','Doors and windows'),rub(h[7]*.15)],...(k?[[tr('Инженерия и отделка','Services and finishes'),rub(h[4]*16500)]]:[]),[tr('Итого','Total'),rub(total)]]
 if(estimate){
  modal('<h2>'+title(i)+' · '+h[4]+metr()+'</h2>'+variants[k]+rows(sum)+'<small>'+tr('Пример расчёта без стоимости участка, доставки материалов и подключения к сетям.','Indicative cost excluding land, materials delivery and utility connections.')+'</small>'+btn(tr('Сохранить расчёт','Save estimate')+I('download'),'save')+btn(tr('Изменить комплектацию','Edit specification'),'house:'+i+':'+k,'subbtn'))
  dlg.querySelector('[data-do="save"]').onclick=()=>exportText([document.title,title(i)+' · '+h[4]+metr(),variants[k],...sum.map(s=>s.join(' — '))].join('\n'),'venec-'+i)
 }else modal(pic(i)+'<h2>'+title(i)+' · '+h[4]+metr()+'</h2><p>'+tr(h[9],h[10])+'</p>'+
 rows([[tr('Этажей','Floors'),h[5]],[tr('Спален','Bedrooms'),h[6]]])+'<div class="pills">'+variants.map((s,v)=>chip(s,'house:'+i+':'+v,k===v)).join('')+'</div><p>'+(k?tr('Тёплый контур, инженерные системы и чистовая отделка.','Insulated shell with services and finishes.'):tr('Фундамент, стены, кровля, окна и двери.','Foundations, walls, roof, windows and doors.'))+'</p>'+btn(tr('Смета','Estimate')+' · '+rub(total),'estimate:'+i+':'+k)+btn(tr('Все проекты','All projects'),'catalog','subbtn'))
}
function runAction(cmd,v,k){
 if(cmd==='catalog')catalog()
 if(cmd==='filter'){category=+v;catalog()}
 if(cmd==='house'||cmd==='estimate')house(+v,+k||0,cmd==='estimate')
 if(cmd==='tip')modal('<h2>'+nm(tips[v])+'</h2><p>'+locName(tips[v])+'</p>'+btn(tr('Смотреть проекты','View projects'),'catalog'))
 if(cmd==='phone')modal('<h2>'+tr('Бюро «Венец»','Venec Studio')+'</h2><p>+7 (812) 000-00-00<br>hello@venec.example</p><p>'+tr('Демонстрационные контакты. Вы можете составить бриф и сохранить его на компьютере.','Sample contact details. Build a brief and save it locally.')+'</p>'+btn(tr('Выбрать услуги','Choose services'),'services'))
 if(cmd==='person'){
  member=(member+4+(+v))%4;$('.teamgrid').innerHTML=team()
  $('.teamgrid [data-do="person:'+v+'"]').focus({preventScroll:true})
 }
 if(cmd==='view'||cmd==='slide'){
  frame=cmd==='view'?+v:(frame+3+(+v))%3
  $('#view').innerHTML=scene()
  $$('.dash').forEach((el,i)=>el.setAttribute('aria-pressed',i===frame))
 }
 if(cmd==='lang'){
  english=!english;document.documentElement.lang=tr('ru','en')
  document.title=tr('Венец · Сайт · Демо','Venec · Website demo');dlg.setAttribute('aria-label',tr('Подробности','Details'))
  draw()
 }
}
draw()

const names={alarm:['Lumo','sun'],taxi:['Ближе','car'],'finance-app':['Ясно','wallet'],tempo:['Tempo','cal'],sound:['Sway','wave'],flowers:['Тихий сад','leaf'],trail:['Даль','mountain'],reader:['Лист','book']}
const [brand,symbol]=names[id],week='Пн Вт Ср Чт Пт Сб Вс'.split(' '),now=new Date()
const data={sleep:8,quotes:[],events:[],packed:[],extra:[],bouquet:0,step:0,hour:'07:30',days:[0,1,2,3,4],ring:0,ride:1,car:0,limit:50000,category:0,session:0,day:0,slot:0,mode:0,levels:[4,2,0,1,3],size:1,post:'',when:0,point:0,page:0,fs:19,night:false,mark:-1}
let st=data
try{Object.assign(st,JSON.parse(localStorage.getItem('kw-'+id)||'{}'),{step:0})}catch{}
const save=()=>{try{localStorage.setItem('kw-'+id,JSON.stringify(st))}catch{}}
const note=(s,cl='')=>'<p class="note sub '+cl+'">'+s+'</p>',title=s=>'<h1>'+s+'</h1>',sect=(s,v='')=>'<div class="between section"><h2>'+s+'</h2>'+v+'</div>'
const next=(s,k=st.step+1)=>btn(s+I('right'),'step:'+k,'action wide')
const sc=(k,list,cl='')=>'<div class="pills '+cl+'">'+list.map((s,i)=>chip(s,'set:'+k+':'+i,st[k]===i)).join('')+'</div>'
const option=(k,i,t,s,v='')=>btn('<span><b>'+t+'</b><small>'+s+'</small></span><strong>'+v+'</strong>'+I(st[k]===i?'check':'chev',19),'set:'+k+':'+i,'opt','aria-pressed="'+(st[k]===i)+'"')
const hero=(k,alt,extras='',cl='')=>'<div class="photo '+cl+'">'+img(k,alt)+extras+'</div>'
const end=(what,body,again='Вернуться')=>'<div class="result">'+I('check',36)+title(what)+'</div>'+body+btn(again,'step:0','action wide')
const dt=(d)=>{let x=new Date(now);x.setDate(now.getDate()+d);return x},fmt=x=>x.toLocaleDateString('ru',{day:'numeric',month:'long'}),pad=x=>String(x).padStart(2,'0')
function alarm(){
 const rings=['Тихий лес','Лёгкий дождь','Чистый тон']
 let when,offset
 for(let d=0;d<=7;d++){let x=dt(d);x.setHours(...st.hour.split(':').map(Number),0,0);if(st.days.includes((x.getDay()+6)%7)&&x>now){when=x;offset=d;break}}
 const mins=Math.ceil((when-now)/60000),label=when?(offset===0?'Сегодня':offset===1?'Завтра':fmt(when))+' в '+st.hour:'Выберите дни'
 const dial='<div class="sunrise"><div class="ticks"></div>'+note('Следующий подъём')+'<strong>'+st.hour+'</strong><span>'+label.split(' в ')[0]+'</span></div>'
 const days='<div class="days">'+week.map((d,i)=>chip(d,'day:'+i,st.days.includes(i))).join('')+'</div>'
 if(st.step===2)return end('План сохранён',rows([['Будильник',label],['Повтор',st.days.slice().sort().map(i=>week[i]).join(', ')],['Сигнал',rings[st.ring]]])+note('Это демонстрация. Системный будильник не установлен.'),'К расписанию')
 if(st.step===1)return title('Время подъёма')+'<label class="field">Местное время<input type="time" aria-label="Время" value="'+st.hour+'" required></label>'+sect('Повтор')+days+sect('Звук')+rings.map((r,i)=>option('ring',i,r,['Пение птиц','Ровный шум','Короткие импульсы'][i])).join('')+btn('Сохранить','step:2','action wide',when?'':'disabled')+note(label)
 return dial+sect('Расписание',ib('edit','Настроить','step:1'))+days+btn(I('wave')+'<span>'+rings[st.ring]+'<small>Плавное нарастание, 30 сек.</small></span>'+I('chev'),'step:1','opt')+note(when?'До подъёма '+Math.floor(mins/60)+' ч '+mins%60+' мин':'Выберите хотя бы один день')+next('Настроить будильник')
}
const rides=[['Литейный, 18',14,410],['Новая Голландия',22,590],['Финляндский вокзал',18,515]],cars=[['Город',4,0],['Комфорт',6,140],['Минивэн',9,310]]
function taxi(){
 const [to,t,base]=rides[st.ride],[car,wait,extra]=cars[st.car],path=['M76 78 L120 91 148 56 258 123 295 82','M76 78 L120 91 166 119 145 163 226 202 250 167 291 190','M76 78 L120 91 157 39 230 84 274 30'][st.ride]
 const map='<div class="map"><svg viewBox="0 0 360 242" aria-label="Схема маршрута" role="img"><path d="'+path+'" stroke="white" fill="none" stroke-width="10"/><path d="'+path+'" stroke="#2e43ee" fill="none" stroke-width="6" stroke-linejoin="round"/><circle cx="76" cy="78" fill="white" stroke="#13151c" stroke-width="6" r="8"/><circle cx="'+[295,291,274][st.ride]+'" cy="'+[82,190,30][st.ride]+'" r="10" stroke="white" stroke-width="4" fill="#3344ff"/></svg><b>'+t+' мин в пути</b></div>'
 if(st.step===2)return hero('cab','Такси на вечерней улице')+title('Машина через '+wait+' мин')+rows([['Откуда','Невский, 64'],['Куда',to],['Тариф',car],['Время в пути',t+' мин'],['Поездка',rub(base+extra)]])+note('Учебный маршрут. Машина не вызвана.')+btn('Отменить поездку','step:0','action wide')
 return map+(st.step===0?title('Куда поедем?')+note('Подача у дома · Невский, 64')+rides.map(([name,time,cost],i)=>option('ride',i,name,time+' мин','от '+rub(cost))).join('')+next('Сравнить тарифы'):title(to)+note('От Невского, 64 · '+t+' мин')+cars.map(([name,mins,plus],i)=>option('car',i,name,'Подача через '+mins+' мин',rub(base+plus))).join('')+next('Выбрать за '+rub(base+extra)))
}
const purchases=[['Вкус и цвет',1,2350],['Поезд до Выборга',2,920],['Кино на крыше',3,1500],['Лавка',1,3740],['Такси',2,710],['Абонемент',3,4200],['Магазин у дома',1,4630],['Метро',2,600]],categories=['Все','Еда','Транспорт','Досуг'],tones=['#fff','#c8f863','#bba5ff','#ff9970']
function finance(){
 let list=purchases.filter(x=>!st.category||x[1]===st.category),sum=a=>a.reduce((s,x)=>s+x[2],0),all=sum(purchases),left=st.limit-all
 const bars='<div class="bars">'+categories.slice(1).map((s,i)=>'<div style="background:'+tones[i+1]+';width:'+sum(purchases.filter(x=>x[1]===i+1))*100/Math.max(st.limit,all)+'%"></div>').join('')+'</div>'
 const balance='<section class="balance">'+note(left<0?'Лимит превышен на':'Доступно в этом месяце')+'<strong>'+rub(Math.abs(left))+'</strong>'+bars+'<div class="between note"><span>Расходы '+rub(all)+'</span><span>из '+rub(st.limit)+'</span></div></section>'
 const journal=list.map(item=>{let [t,c,x]=item;return '<div class="between pay"><i style="background:'+tones[c]+'">'+I(['','bag','car','star'][c])+'</i><span>'+escapeTxt(t)+'<small>'+categories[c]+'</small></span><b>−'+rub(x)+'</b>'+(st.extra.includes(item)?ib('close','Удалить расход','delete:'+st.extra.indexOf(item)):'')+'</div>'}).join('')
 if(st.step===1)return title('Лимит на месяц')+balance+'<form><label class="field">Сумма в рублях<input aria-label="Лимит" type="number" inputmode="numeric" min="1" max="9999999" step="1" required value="'+st.limit+'"></label><p class="note" role="status"></p><button class="action wide" type="submit">Применить лимит</button></form>'
 if(st.step===2)return title('Операции')+sc('category',categories)+sect(categories[st.category],rub(sum(list)))+journal
 return sect(now.toLocaleDateString('ru',{month:'long',year:'numeric'}),btn('Лимит '+I('tune',18),'step:1','chip'))+balance+sect('По категориям')+categories.slice(1).map((c,i)=>btn('<i style="background:'+tones[i+1]+'"></i><span>'+c+'</span><b>'+rub(sum(purchases.filter(x=>x[1]===i+1)))+'</b>'+I('chev',16),'cat:'+ (i+1),'opt')).join('')+next('Все операции',2)
}
const sessions=[['Разбор макета',30],['Дизайн-ревью',45],['Планирование',60]],slots=['10:00','11:30','13:00','15:30','17:00','18:30']
const meeting=()=>{let start=dt(st.day+1);start.setHours(...slots[st.slot].split(':').map(Number),0,0);return [start,new Date(+start+sessions[st.session][1]*60000)]}
function tempo(){
 let [t,l]=sessions[st.session],[x,y]=meeting(),slot=slots[st.slot]+' – '+pad(y.getHours())+':'+pad(y.getMinutes()),info=rows([['Встреча',t],['Дата',fmt(x)],['Время',slot],['Формат','Онлайн']])
 if(st.step===2)return end('Встреча в расписании',info+note('Сохраните файл .ics и откройте его в календаре. Приглашения не рассылаются.')+btn(I('download')+'Скачать встречу','ics','action wide'),'Другая встреча')
 if(st.step===1)return title('Проверить время')+info+note('Время по вашему часовому поясу')+next('Подготовить встречу')
 return title('Когда удобно?')+'<div class="poster"><span>'+I('cal',26)+' '+fmt(x)+'</span><b>'+slots[st.slot]+'</b>'+t+' · '+l+' мин</div>'+sc('session',sessions.map(x=>x[0]),'sessions')+sect('Ближайшие дни')+sc('day',Array.from({length:5},(_,i)=>{let z=dt(i+1);return week[(z.getDay()+6)%7]+'<b>'+z.getDate()+'</b>'}),'calendar')+sect('Свободное время')+sc('slot',slots,'slots')+next('Проверить выбор')
}
const modes=['Бас','Вокал','Студия','Свой'],sets=[[4,2,0,1,3],[-1,0,3,4,1],[0,0,0,0,0]]
const eq=()=>'<svg role="img" aria-label="Уровни эквалайзера" viewBox="0 0 310 78"><path d="M5 38H305M5 10H305M5 66H305" stroke="currentColor" opacity=".17" stroke-dasharray="3 4"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" points="'+st.levels.map((v,i)=>(6+i*74)+','+(38-5*v)).join(' ')+'"/>'+st.levels.map((v,i)=>'<circle cx="'+(6+i*74)+'" cy="'+(38-5*v)+'" r="5" fill="var(--accent)"/>').join('')+'</svg>'
const freq=['60 Гц','250 Гц','1 кГц','4 кГц','12 кГц']
function sound(){
 if(st.step===2)return hero('audio','Деталь наушников')+end('Профиль сохранён',rows(freq.map((f,i)=>[f,st.levels[i]+' дБ']))+note('Демо сохраняет настройки в браузере. Аудиоустройство не подключается.'),'К устройству')
 const opts=sc('mode',modes.slice(0,3)),curve='<div class="curve">'+eq()+'</div>'
 if(st.step===1)return title('Эквалайзер')+opts+curve+freq.map((f,i)=>'<label class="band">'+f+'<input type="range" min="-6" max="6" step="1" value="'+st.levels[i]+'" data-band="'+i+'"><output>'+st.levels[i]+' дБ</output></label>').join('')+next('Сохранить профиль')
 return hero('headphones','Мандариновые наушники','<div class="device"><h1>Sway 01</h1><span>Заряд 84 %</span></div>','phones')+sect('Профиль звука','<b>'+modes[st.mode]+'</b>')+opts+curve+next('Настроить частоты')
}
const sizes=['S','M','L'],costs=[2900,4400,6100],times=['10–12','12–14','14–16','16–18']
function flowers(){
 let [photo,name,blurb,surcharge]=bunches[st.bouquet],price=costs[st.size]+surcharge,count=[9,15,21][st.size],total=rub(price+350)
 if(st.step===2)return hero(photo,name)+end('Букет собран',rows([[bunches[st.bouquet][1]+' · '+sizes[st.size],rub(price)],['Доставка завтра, '+times[st.when],rub(350)],['Итого',total]])+(st.post?'<blockquote>'+escapeTxt(st.post)+'</blockquote>':'')+note('Предпросмотр. Заказ не отправлен.'),'Собрать заново')
 if(st.step===1)return title('Детали подарка')+'<label class="field">Текст открытки<textarea rows="3" maxlength="160" placeholder="Напишите пару тёплых слов">'+escapeTxt(st.post)+'</textarea></label>'+sect('Завтра, '+fmt(dt(1)))+sc('when',times)+rows([['Букет · '+sizes[st.size],rub(price)],['Открытка','Бесплатно'],['Доставка',rub(350)]])+next('Проверить · '+total)
 return hero(photo,name)+'<div class="between">'+title(name)+'<b>'+rub(price)+'</b></div>'+note(blurb)+sect('Размер букета','<span>'+count+' '+(count===21?'ветка':'веток')+'</span>')+sc('size',sizes,'slots')+note('Диаметр около '+[22,30,38][st.size]+' см · Вазу подберите отдельно.')+next('Добавить открытку')
}
const stops=[['Пристань',0,108,'Начните у деревянного настила. Держитесь правой стороны озера.'],['Хвойный лес',1.7,210,'На развилке сверните налево к ручью. Впереди самый крутой подъём.'],['Видовая точка',3.3,396,'Остановитесь на смотровой площадке. Обратный путь идёт вдоль склона.'],['Домик у воды',5.2,156,'После моста спуститесь к красной крыше и идите вдоль берега.'],['Возврат к пристани',6.4,108,'Тропа замыкается у начального настила.']]
function trail(){
 const profile='<div class="profile"><svg viewBox="0 0 320 100" role="img" aria-label="Профиль высот"><defs><linearGradient id="elev" x2="0" y2="1"><stop stop-color="#81a978"/><stop offset="1" stop-color="#81a978" stop-opacity=".05"/></linearGradient></defs><path d="M4 88L25 75 40 77 63 48 78 57 96 53 131 15 142 30 157 8 179 36 198 30 232 68 258 72 273 68 316 88V100H4Z" fill="url(#elev)" stroke="#346744" stroke-width="2"/>'+[[5,88],[78,57],[157,8],[258,72],[315,88]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(st.point===i?6:4)+'" fill="'+(st.point===i?'#fb672e':'#184829')+'" stroke="white" stroke-width="2"/>').join('')+'</svg><div class="between note">0 км<span>396 м</span><span>6,4 км</span></div></div>'
 let [name,km,m,body]=stops[st.point]
 if(st.step===2)return end('План прогулки',rows(stops.map(a=>[a[0],a[1].toLocaleString('ru')+' км']))+note('Маршрут вымышлен. Для навигации не подходит.')+btn(I('download')+'Скачать план','plan','action wide'),'К маршруту')
 if(st.step===1)return title('Остановки')+profile+sc('point',[1,2,3,4,5],'calendar')+sect(name,m+' м')+note(body)+next('Сохранить план')
 return hero('cirrahero','Горное озеро в тумане','<div class="device">'+I('mountain',28)+title('Вдоль озера')+'</div>','hike')+'<div class="stats"><b>6,4 км<small>длина</small></b><b>2 ч 10 м<small>в пути</small></b><b>288 м<small>перепад</small></b></div>'+sect('Рельеф тропы')+profile+next('Посмотреть остановки')
}
const book=['У причала','На крыше','В пути','Вечерний свет'],pages=[
'Мы пришли к воде до первого трамвая. На самом краю причала стоял почтовый ящик, аккуратно покрашенный в тот же тёмно-зелёный цвет, что и скамейки по соседству.|На крышке белой краской кто-то вывел «Письма на другой берег». Маша достала из кармана сложенную вчетверо карту.',
'Утром город казался бумажным. На крыше ветер перелистывал страницы блокнота, пока не нашёл чистую.|Я нарисовал квадратный дом с трубой и спросил, как отсюда попасть к воде. Маша долго смотрела на рисунок, потом дорисовала дверь.',
'В трамвае пахло мокрой шерстью и мандаринами. За стеклом тянулась набережная, и каждый новый поворот открывал нам ту же реку.|На третьей остановке кондуктор подошёл к нам. В руке он держал наш конверт.',
'К закату вода стала медной. Мы сидели у самой кромки, болтая ногами над течением.|На обороте карты проступили четыре короткие строчки. Это было письмо от нас самих, только почерк стал увереннее, а уголки бумаги пожелтели.']
function reader(){
 const i=st.page,flag=st.mark===i
 if(st.step===2)return title('Настройки чтения')+sect('Размер текста',st.fs+' пикс.')+'<div class="between">'+ib('minus','Мельче','font:-2')+I('book',26)+ib('plus','Крупнее','font:2')+'</div>'+sect('Оформление')+sc('night',['Светлое','Тёмное'])+'<div class="prose" style="font-size:'+st.fs/16+'rem">'+pages[i].split('|')[0]+'</div>'+next('Вернуться к книге',1)
 if(st.step===1)return '<div class="between">'+btn('Аа','step:2','chip')+note('Страница '+(i+1)+' из 4')+btn(I('saved',22,flag?'currentColor':'none'),'bookmark','circle ghost','aria-label="Закладка" aria-pressed="'+flag+'"')+'</div>'+title(book[i])+'<div class="prose" style="font-size:'+st.fs/16+'rem">'+pages[i].split('|').map(x=>'<p>'+x+'</p>').join('')+'</div>'+btn(st.quotes.includes(i)?'Убрать цитату':'Сохранить цитату','quote:'+i,'txt')+'<div class="between">'+(i?btn('← Назад','page:-1','chip'):btn('К книге','step:0','chip'))+btn(i<3?'Дальше →':'Завершить',i<3?'page:1':'step:0','action')+'</div>'
 return hero('books','Книга под деревом')+title('Другой берег')+note('Лина Зарина · Рассказ · 4 главы')+'<progress max="4" value="'+(i+1)+'"></progress>'+next('Читать с главы '+(i+1))+(st.mark!==-1?btn(I('saved',18)+'Закладка · '+book[st.mark],'jump:'+st.mark,'txt'):'')+sect('Оглавление')+book.map((n,j)=>btn((j+1)+'　'+n+I('chev',16),'jump:'+j,'between chapter')).join('')
}

const menu={
alarm:['Подъём','moon','Сон','bell','Сигнал'],taxi:['Маршрут','time','История','car','Тарифы'],'finance-app':['Бюджет','plus','Расход','wallet','Журнал'],tempo:['Встреча','cal','Расписание','check','Сверить'],sound:['Устройство','music','Сцены','tune','Частоты'],flowers:['Букет','heart','Витрина','edit','Открытка'],trail:['Тропа','bag','Рюкзак','map','Точки'],reader:['Издание','saved','Цитаты','book','Читать']
}
iconPaths.music='M10 17V5l10-2v12M10 9l10-2M10 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'
const [home,i2,t2,i3,t3]=menu[id],third=id==='finance-app'?2:1,mid=3
function dock(){
 return '<nav aria-label="Разделы">'+[[symbol,home,0],[i2,t2,mid],[i3,t3,third]].map(([ico,t,n])=>btn(I(ico,20)+'<span>'+t+'</span>','step:'+n,'dock','aria-pressed="'+(st.step===n)+'"')).join('')+'</nav>'
}
const bunches=[['roses','Рассвет','Пионовидные розы, ранункулюсы и зелень. Светлая бумага с лентой в тон.',0],['orchid','Луна','Белые орхидеи и нежная зелень в графитовой упаковке.',1300],['garden','Утро','Лилии, гвоздики и эвкалипт. Прохладная зелень и белые лепестки.',400]]
const kit=['Вода и перекус','Карта местности','Заряженный телефон','Лёгкая куртка','Фонарь и аптечка']
const scenes=[['music','Живой концерт','Бас · Акцент на ударных'],['satin','Разговор','Вокал · Чёткая речь'],['audio','Студия','Ровный баланс для работы']]
function extra(){
 if(id==='alarm'){
 let [h,m]=st.hour.split(':').map(Number),value=1440+60*h+m-60*st.sleep-15
 return hero('sunrise','Рассвет над горами')+title('Время для сна')+sect('Лечь в '+pad(Math.floor(value/60)%24)+':'+pad(value%60))+note('Подъём в '+st.hour+'. Оставили 15 минут на засыпание.')+sect('Продолжительность')+'<div class="between">'+ib('minus','Меньше','sleep:-1')+'<strong>'+st.sleep+' ч</strong>'+ib('plus','Больше','sleep:1')+'</div>'+next('Выбрать время подъёма',1)
 }
 if(id==='taxi')return hero('cab','Такси в сумерках')+title('Прошлые поездки')+note('Повторить с подачей у дома на Невском, 64')+rides.map(([t,d],i)=>btn(I('pin')+'<span>'+t+'<small>'+fmt(dt(-2-i*4))+' · '+d+' мин</small></span>'+I('right'),'again:'+i,'opt')).join('')
 if(id==='finance-app')return title('Новый расход')+'<form class="spend"><label class="field">Сумма, ₽<input type="number" inputmode="numeric" min="1" max="999999" required placeholder="1 500"></label><label class="field">Место покупки<input maxlength="24" type="text" required pattern=".*\\S.*" placeholder="Например, кафе"></label><label class="field">Категория<select>'+categories.slice(1).map((t,i)=>'<option value="'+(i+1)+'">'+t+'</option>').join('')+'</select></label><button class="action wide" type="submit">Добавить в расходы</button></form>'+note('Запись останется только здесь. Её можно удалить в журнале.')
 if(id==='tempo')return title('Мои встречи')+'<div class="poster">'+fmt(meeting()[0])+'<b>'+slots[st.slot]+'</b>'+sessions[st.session][0]+'</div>'+next('Добавить в расписание',2)+sect('Запланировано')+(st.events.length?st.events.map(([d,t,s],i)=>'<div class="between">'+I('cal')+'<span>'+sessions[s][0]+'<small>'+fmt(new Date(d))+' · '+slots[t]+'</small></span>'+ib('close','Удалить встречу','erase:'+i)+'</div>').join(''):note('Пока нет встреч. Выберите время и подтвердите его.'))
 if(id==='sound')return title('Сценарии звука')+scenes.map(([x,t,s],i)=>btn(hero(x,t)+'<span>'+t+'<small>'+s+'</small></span>'+I('chev'),'preset:'+i,'opt tile')).join('')+note('Выберите профиль и подстройте каждую из пяти частот.')
 if(id==='flowers')return title('Цветы недели')+bunches.map(([x,t,s,n],i)=>btn(hero(x,t)+'<span>'+t+'<small>от '+rub(costs[0]+n)+'</small></span>'+I('chev'),'bouquet:'+i,'opt tile')).join('')
 if(id==='trail')return hero('backpack','Синий туристический рюкзак')+title('Перед выходом')+sect('Собрано',st.packed.length+' из 5')+kit.map((t,i)=>btn(I(st.packed.includes(i)?'check':'plus')+'<span>'+t+'</span>','pack:'+i,'opt','aria-pressed="'+st.packed.includes(i)+'"')).join('')
 if(id==='reader')return title('Мои цитаты')+(st.quotes.length?st.quotes.map(i=>'<blockquote>'+pages[i].split('|')[0]+'</blockquote><div class="between">'+btn(book[i]+' →','jump:'+i,'txt')+ib('close','Убрать цитату','quote:'+i)+'</div>').join(''):hero('books','Книга под деревом')+note('На странице книги нажмите «Сохранить цитату». Первый абзац появится здесь.'))+next('Читать дальше',1)
}
function more(key,v,k){
 let n=+v
 if(key==='sleep')st.sleep=Math.min(11,Math.max(4,st.sleep+n))
 if(key==='again'){st.ride=n;st.step=1}
 if(key==='erase')st.events.splice(n,1)
 if(key==='delete'){st.extra.splice(n,1);purchases.splice(n,1)}
 if(key==='preset'){st.mode=n;st.levels=sets[n].slice();st.step=1}
 if(key==='bouquet'){st.bouquet=n;st.step=0}
 if(key==='pack'||key==='quote'){let a=key==='pack'?'packed':'quotes';st[a]=st[a].includes(n)?st[a].filter(x=>x!==n):st[a].concat(n)}
 if(id==='tempo'&&key==='step'&&n===2){
 let [start,end]=meeting()
 if(st.events.some(([d,t,s])=>+start===d&&s===st.session))return
 if(st.events.some(([d,t,s])=>+start<d+sessions[s][1]*60000&&+end>d)){st.step=0;modal('<h2>Время занято</h2><p>Выберите другой интервал или удалите встречу из расписания.</p>'+btn('Понятно','close'));return}
 st.events.push([+start,st.slot,st.session]);st.events.sort((a,b)=>a[0]-b[0])
 }
 if(['trail','finance-app','tempo'].includes(id))save()
}
function submitSpend(){
 const fields=$$('.spend input')
 $('form').onsubmit=e=>{e.preventDefault();let x=[fields[1].value.trim(),+$('select').value,+fields[0].value];purchases.unshift(x);st.extra.unshift(x);st.step=2;st.category=0;save();show()}
}
purchases.unshift(...st.extra)

function show(scroll=true){
 document.body.classList.toggle('dark',Boolean(st.night))
 let content=st.step===3?extra():({alarm,taxi,'finance-app':finance,tempo,sound,flowers,trail,reader})[id]()
 root.innerHTML='<header class="between">'+(st.step?ib('left','Назад','step:'+(st.step===3?0:st.step-1)):'')+'<b class="brand">'+I(symbol,24)+brand+'</b>'+btn('Демо','help','help')+'</header><div class="screen">'+content+'</div>'+dock()
 if(scroll)window.scrollTo(0,0)
 if($('input[type=time]'))$('input').onchange=e=>{if(e.target.value){st.hour=e.target.value;show(false)}else $('.wide').disabled=true}
 if($('.spend'))submitSpend();else if($('form')){$('form').onsubmit=e=>{e.preventDefault();st.limit=$('input').valueAsNumber;st.step=0;save();show()};$('input').oninput=e=>$('[role=status]').textContent=e.target.validity.valid?'После расходов останется '+rub(e.target.valueAsNumber-purchases.reduce((s,x)=>s+x[2],0)):'Введите сумму от 1 до 9 999 999 ₽'}
 if($('textarea'))$('textarea').oninput=e=>st.post=e.target.value
 $$('[data-band]').forEach(x=>x.oninput=()=>{st.mode=3;st.levels[+x.dataset.band]=+x.value;x.nextElementSibling.textContent=x.value+' дБ';$('.curve').innerHTML=eq();$$('.chip').forEach(b=>b.setAttribute('aria-pressed','false'))})
}
function file(name,body,type){let a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([body],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function act(key,v,k,b){
 let num=+v,idx=+k,focus=b?.dataset.do
 if(key==='help')return modal('<h2>'+brand+'</h2><p>Интерактивный концепт с примерами данных. Изменения остаются в вашем браузере.</p><a class="action" href="../Portfolio.html#mobile" target="_top">Все приложения</a>')
 if(key==='ics'){let [x,y]=meeting(),utc=d=>d.toISOString().replaceAll(/[-:]/g,'').split('.')[0]+'Z';return file('Tempo.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tempo//Demo//RU','BEGIN:VEVENT','UID:'+utc(x)+'@tempo.invalid','DTSTAMP:'+utc(new Date()),'DTSTART:'+utc(x),'DTEND:'+utc(y),'SUMMARY:'+sessions[st.session][0],'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8')}
 if(key==='plan')return file('Dal.txt','Вдоль озера · вымышленный маршрут\n\n'+stops.map(([t,d,m,s])=>d.toLocaleString('ru')+' км · '+t+' · '+m+' м\n'+s).join('\n\n'),'text/plain')
 if(key==='set'){st[v]=idx;if(v==='mode')st.levels=sets[idx].slice()}
 if(key==='step'){st.step=num;if(num===2&&['sound','alarm'].includes(id))save();if(id==='finance-app'&&num===2)st.category=0}
 if(key==='cat'){st.category=num;st.step=2}
 if(key==='day')st.days=st.days.includes(num)?st.days.filter(x=>x!==num):st.days.concat(num)
 if(key==='jump'){st.page=num;st.step=1}
 if(key==='page')st.page+=num
 if(key==='bookmark')st.mark=st.mark===st.page?-1:st.page
 if(key==='font')st.fs=Math.max(15,Math.min(29,st.fs+num))
 more(key,v,k);if(id==='reader')save()
 show(['step','cat','page','jump','preset','bouquet','again'].includes(key))
 if(!['step','cat','jump'].includes(key)&&focus)$('[data-do="'+focus+'"]')?.focus({preventScroll:true})
}
show()

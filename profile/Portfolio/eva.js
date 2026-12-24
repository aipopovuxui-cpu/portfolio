// Ева Мир. Фотографии из исходной редакции, нумерация сохранена.
const photos=[
 ['editorial','Красное пальто','Кампания',2026,'Портрет в шерстяном пальто на светлом фоне'],
 ['satin','Складки','Форма',2025,'Волна красного атласа'],
 ['velours','Изгиб','Предметы',2025,'Золотое кольцо и жемчуг на бархате'],
 ['pearls','Профиль','Кампания',2026,'Портрет модели с жемчужной серьгой'],
 ['pearl2','Серебро','Предметы',2024,'Пара серёг из серебра в солнечном свете'],
 ['floral','Маки','Форма',2024,'Красные маки крупным планом']
]
const articles=[
 ['Свет из одного окна','14.09.26',3,'До съёмки мы со стилистом убираем из комнаты всё, что даёт цветной рефлекс. Потом я поворачиваю модель к окну и смотрю на блик в жемчужине. Лицо может оставаться в полутени. Если серьга поймала свет, уже можно снимать.'],
 ['Что взять на портретную съёмку','23.04.26',0,'Два образа обычно достаточно. Возьмите вещь, в которой привыкли видеть себя каждый день, и одну, которую редко решаетесь надеть. Я начинаю с первой. Ко второй вы уже забудете про камеру.'],
 ['Между тканью и металлом','07.11.25',2,'Я принесла на площадку кусок бархата и положила кольцо в самую глубокую складку. Край ткани повторил изгиб металла. Из этого совпадения выросла вся серия о том, как по-разному материал удерживает свет.']
]
const saved=new Set()
const cats=['Все','Кампания','Форма','Предметы','Избранное']
let active=0,visible=[],frame=0
const shot=(i,cls='')=>img(photos[i][0],photos[i][4],cls)
const logo='<a class="sign" href="#start">EVA MIR</a>'
const pen=(note,cls='')=>`<span class="pen ${cls}">${note}</span>`
const pink=(title,cmd)=>btn(title+I('go','1.35em'),cmd,'rose')
const like=i=>btn(I('heart',19,saved.has(i)?'currentColor':'none'),'fave:'+i,'like','aria-label="В избранное · '+photos[i][1]+'" aria-pressed="'+saved.has(i)+'"')
const heroImages=[0,3,4,5]
const strip=['cirrahero','satin','velours','floral']
const smallNames=['Озеро на рассвете','Шёлк','Жемчужина','Ветер в маках']
root.innerHTML=`
<section class="eva-hero leak" id="start">
 <header><div>${logo}<span>Фотограф, Петербург</span></div><nav><a href="#part1">Портфолио</a>${btn('Избранное (<span id="keep">0</span>)','saved','kept')}<a href="#part2">Обо мне</a><a href="#journal">Журнал</a></nav></header>
 <span class="since">Фотоархив с 2016 года</span>
 <h1 aria-label="Ева Мир, фотограф"><span>EVA</span><span>MIR</span><span>FILM</span><span>PHOTO</span></h1>
 ${btn(img('cirrahero','Озеро в горах','behind')+shot(0,'lead'),'shuffle','polaroids','aria-label="Сменить отпечаток"')}
 <div class="caption"><span>Портреты, мода и предметы<br>на плёнку и цифру</span><a href="#part1" class="rose">Смотреть серии ${I('down',17)}</a></div>
</section>
<section id="part1" class="folio gutter">
 <div class="title"><h2>ИЗБРАННЫЕ СЕРИИ</h2>${pen('Мои любимые','ring')}</div>
 <div class="filters"></div><div class="photo-grid"></div>
 <div class="archive-bar"><span id="total" role="status"></span>${btn('Составить бриф '+I('go',16),'services','underline')}</div>
</section>
<section class="why gutter"><div><h2>ПОЧЕМУ<br>Я СНИМАЮ</h2>${pen('Ловлю свет','curve')}</div>
 <p>Меня всегда интересовал момент, когда человек перестаёт позировать. Плечи опускаются, руки находят своё место. Вот тогда я нажимаю на спуск.</p>
 <div class="facts"><div><b>10 лет</b>за камерой</div><div><b>35 мм</b>любимая плёнка</div><div><b>1 день</b>на первый отбор</div></div></section>
<section class="diary gutter">
 <div><h2>ВНЕ<br>СЕРИЙ</h2><p>Мой визуальный дневник. Возвращаюсь к этим цветам и фактурам, когда собираю настроение для следующей съёмки.</p>${pen('Заметки на полях')}</div>
 <div class="contacts">${strip.map((s,i)=>btn(img(s,smallNames[i]),'diary:'+i,'print')).join('')}</div>
 <figure id="land"></figure>
</section>
<section class="bio gutter leak" id="part2">
 <div><h2>ПРИВЕТ,<br>Я ЕВА<br>МИР.</h2>${pen('За кадром','curve')}</div>
 ${img('contact','Фотограф за работой в студии')}
 <div class="bio-text"><p>Живу в Петербурге. С 2016 года снимаю людей, одежду и украшения для независимых марок.</p><p>От первой встречи до финального отбора работаю с вами лично. Для больших кампаний собираю команду.</p>${pink('Обсудить съёмку','services')}</div>
</section>
<section class="booking gutter" id="services">
 <div class="title"><h2>СНИМАЮ ДЛЯ ВАС</h2>${pen('Вместе','ring')}</div>
 <div class="offers-eva">
 ${btn(shot(3)+'<span>Личный портрет '+I('go',28)+'</span>','work:3','offer')}
 ${btn(shot(2)+'<span>Съёмка для бренда '+I('go',28)+'</span>','work:1','offer')}
 </div><div class="archive-bar"><span>Петербург и выездные съёмки</span>${btn('Все услуги '+I('go',17),'services','underline')}</div>
</section>
<section class="journal gutter" id="journal">
 <div class="title"><h2>ЖУРНАЛ</h2>${pen('О фотографии')}</div>
 ${articles.map(([title,date,pic],i)=>btn('<small>'+date+'</small><span>'+title+'</span>'+shot(pic)+I('go','1em'),'read:'+i,'article')).join('')}
</section>
<footer class="leak gutter"><div class="title"><h2>СНИМЕМСЯ?</h2>${pen('Напишите мне','ring')}</div>
 ${pink('Составить бриф','services')}<div class="foot">${logo}<div><a href="#part1">Работы</a><a href="#part2">Обо мне</a></div><div><a href="#services">Услуги</a><a href="#journal">Журнал</a></div><span>Санкт-Петербург<br>Концепт портфолио</span><a href="#start">Наверх ${I('go',17)}</a></div></footer>`
function gallery(n){
 active=n
 visible=[0,1,3,4,5,2].filter(i=>!n||(n===4?saved.has(i):photos[i][2]===cats[n]))
 $('.filters').innerHTML=cats.map((name,i)=>btn(name+(i===4?' ('+saved.size+')':''),'pf:'+i,'filter','aria-pressed="'+(i===active)+'"')).join('')
 $('#keep').textContent=saved.size
 $('#total').textContent='Кадров в подборке — '+visible.length
 $('.photo-grid').innerHTML=visible.map(i=>`<figure>${btn(shot(i),'view:'+i,'open','aria-label="Открыть · '+photos[i][1]+'"')}<figcaption><span>${photos[i][1]}<small>${photos[i][2]} / ${photos[i][3]}</small></span>${like(i)}</figcaption></figure>`).join('')||'<div class="empty"><p>Отметьте сердечком кадры, которые хотите сохранить для съёмки.</p>'+pink('Все кадры','pf:0')+'</div>'
}
function viewer(i){
 frame=i;dlg.classList.add('lightbox')
 modal(shot(i)+'<div class="reader">'+ib('left','Предыдущий кадр','flip:-1','round')+'<span>'+photos[i][1]+'　'+(visible.indexOf(i)+1)+' / '+visible.length+'</span>'+like(i)+ib('right','Следующий кадр','flip:1','round')+'</div>')
}
dlg.addEventListener('close',()=>dlg.classList.remove('lightbox'))
dlg.addEventListener('keydown',e=>{if(dlg.classList.contains('lightbox')&&['ArrowRight','ArrowLeft'].includes(e.key))flip(e.key==='ArrowRight'?1:-1)})
function flip(step){viewer(visible[(visible.indexOf(frame)+step+visible.length)%visible.length])}
function diary(n){
 $$('.print').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
 $('#land').innerHTML=img(strip[n],smallNames[n])+'<figcaption>'+smallNames[n]+'<small>0'+(n+1)+' / 04</small></figcaption>'
}
gallery(0);diary(0)
let front=0
function onAction(cmd,v,k,b){
 const i=+v||0
 if(cmd==='shuffle'){
  front=(front+1)%heroImages.length
  $('.lead').outerHTML=shot(heroImages[front],'lead')
 }
 if(cmd==='pf')gallery(i)
 if(cmd==='saved'){gallery(4);$('#part1').scrollIntoView()}
 if(cmd==='view')viewer(i)
 if(cmd==='flip')flip(i)
 if(cmd==='fave'){
  const pos=visible.indexOf(i)
  if(saved.has(i))saved.delete(i);else saved.add(i)
  gallery(active)
  if(dlg.open){
   if(!visible.length)dlg.close()
   else viewer(visible.includes(i)?i:visible[pos%visible.length])
  }else ($('.photo-grid [data-do="fave:'+i+'"]')||$('.filter[aria-pressed="true"]')).focus({preventScroll:true})
 }
 if(cmd==='diary')diary(i)
 if(cmd==='read'){
  const [title,date,pic,body]=articles[i]
  modal(shot(pic)+'<small>'+date+'</small><h2>'+title+'</h2><p>'+body+'</p>'+btn('Следующая заметка','read:'+((i+1)%articles.length)))
 }
}

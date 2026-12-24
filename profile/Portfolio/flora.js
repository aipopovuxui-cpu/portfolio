const flowers=[
 ['Цимбидиум','Cymbidium','Orchidaceae',11,4,'Зелёные лепестки окружают контрастную бордовую губу. В срезке каждый цветок долго держит форму.','Смените воду и обновите срез на сантиметр.','Янв — апр'],
 ['Камелия','Camellia japonica','Theaceae',12,3,'На одном кусте встречаются и белые, и пёстрые цветки. Рисунок каждого лепестка неповторим.','Держите в прохладе вдали от батареи.','Янв — март'],
 ['Гиппеаструм','Hippeastrum','Amaryllidaceae',11,2,'Полый стебель несёт сразу несколько воронковидных цветков, которые открываются по очереди.','Налейте немного воды и выберите тяжёлую вазу.','Янв — фев'],
 ['Морозник','Helleborus','Ranunculaceae',12,4,'Белые чашелистики со временем зеленеют. Тонкие тычинки образуют почти прозрачное кольцо.','Поставьте в высокую вазу с прохладной водой.','Янв — апр'],
 ['Глориоза','Gloriosa superba','Colchicaceae',6,9,'Лепестки отгибаются вверх и открывают шесть длинных тычинок. У молодых цветков край жёлтый, а к концу цветения почти весь лепесток становится алым.','Используйте узкую вазу для вьющегося стебля.','Июнь — сент'],
 ['Нерине','Nerine bowdenii','Amaryllidaceae',9,11,'На верхушке длинного стебля раскрываются узкие волнистые лепестки. В букете между ними остаётся много воздуха.','Регулярно меняйте воду.','Сент — нояб'],
 ['Антуриум','Anthurium','Araceae',1,12,'Глянцевое сердцевидное покрывало обрамляет тонкое соцветие. В композиции оно работает как большое цветовое пятно.','Берегите от холодного сквозняка.','Весь год'],
 ['Леукоспермум','Leucospermum','Proteaceae',8,12,'Длинные оранжевые столбики изгибаются наружу, словно булавки на игольнице.','Обновляйте срез каждые два дня.','Авг — дек']
]
const products=[
 ['После дождя','Ванда, антуриум и ветви фаленопсиса',6400,0,'Фиолетовый'],
 ['Малиновый чай','Садовые розы, гвоздики и цветущая ветка',5200,1,'Красный'],
 ['Ранняя зелень','Цимбидиум, антуриум и амарант',4900,2,'Зелёный'],
 ['Сумерки','Бордовый антуриум, ванда и скабиоза',7300,3,'Фиолетовый']
]
const stories=[
 ['Как раскрывается тюльпан','В мастерской','Тюльпан продолжает расти и после срезки. В первый день мы оставляем вокруг него немного воздуха. К утру стебель вытягивается и наклоняется к окну. Попробуйте поставить рядом две вазы с одним сортом и повернуть одну из них к свету. К вечеру у вас будут два разных силуэта.'],
 ['Один день на ферме','Люди','За сезонными цветами мы приезжаем к шести утра. Срезаем те стебли, у которых только окрасились бутоны. Полевые цветы едут в студию в вёдрах с водой, а в полдень мы собираем из них первые букеты.'],
 ['Вторая жизнь стебля','Гербарий','Выберите несколько цветков до того, как лепестки начнут осыпаться. Расправьте стебли между двумя листами бумаги и положите под тяжёлую книгу. Первые дни меняйте бумагу ежедневно. Через две недели подпишите образец и дату сбора.']
]
let basket=[],zone=0,selected=4,filter='Все',sort='default',pageMode='home',active=0
const quantity=()=>basket.reduce((s,b)=>s+b.q,0)
const money=(i,k)=>products[i][2]+[0,1800,3900][k]
const mono='mono'
const tag=s=>'<div class="mono">'+s+'</div>'
const cut=(i,alt='')=>piece('g-detail',i,alt,'cut')
const specimen=i=>i<4?piece('g-spec',i,flowers[i][0],'spec'):cut([2,0,1,3][i-4],flowers[i][0])
const bouquet=(i,cls='',size=100)=>piece('g-compositions',products[i][3],products[i][0],cls,2,size)
const smallLink=(t,c)=>btn(t+I('right','1.4em'),c,'mono fine')
function serif(s,w=510,cls=''){
 return `<svg class="type ${cls}" viewBox="0 0 ${w} 108" role="img" aria-label="${s}"><text x="1" y="89" font-size="96" textLength="${w-4}" lengthAdjust="spacingAndGlyphs" fill="currentColor">${s}</text></svg>`
}
function mast(){
 return `<header class="mono"><a href="#top" class="brand">[ Тихий сад. ]</a>
 <nav><a href="#shop">Магазин</a><a href="#herbarium">Гербарий</a><a href="#journal">Журнал</a><a href="#studio">Студия</a></nav>
 <div>${btn('Поиск','search','plain')}${btn('Корзина (<span class="qty">'+quantity()+'</span>)','cart','plain bag')}</div></header>`
}
function wreath(){
 const field=[[0,16.9,24.7,14.4,-9],[1,32,12,19,17],[2,51,7,18,3],[3,70,12,16,24],[4,84,29,18,15],[6,90,49.5,15,-24],[5,81,69,18,26],[6,66,85,18,12],[7,47,91,19,-8],[8,28,85,20,19],[10,17,65,16,-32],[9,11.3,44.3,16.5,21]]
 return `<section class="canvas" aria-label="Тихий сад"><div class="stage">${mast()}
 <div class="orbit" aria-hidden="true">${field.map(([n,x,y,w,a],i)=>`<div style="left:${x}%;top:${y}%;width:${w}%;--rot:${a}deg;--phase:${i%4}">${n<9?piece('g-blooms',n,'','cut',3):cut(n-9)}</div>`).join('')}</div>
 <h1 lang="ru"><span>С любовью</span> <span>к цветам.</span></h1></div></section>`
}
function seasonCard(f,i){
 return btn(`<span class="specimen">${specimen(i)}<span class="mono"><span>№ 0${11+i}</span><span>${f[2]}</span></span></span>
 <span class="caption"><strong>${f[0]}</strong>${I('go','1.3em')}</span>
 <span class="family">${f[1]}</span><span class="calendar" aria-label="${f[3]}–${f[4]} мес.">${Array.from({length:12},(_,j)=>'<i class="'+(j+1>=f[3]||j+1<=f[4]?'in':'')+'"></i>').join('')}</span>
 <span class="mono months"><span>Янв</span><span>Дек</span></span>`,'plant:'+i,'season-card')
}
function collection(){
 return `<section class="collection" id="bouquets"><div class="collection-text">
 ${tag('(03) Коллекция')}<h2>${serif('АВТОРСКИЕ',505)}${serif('БУКЕТЫ',360)}</h2>
 ${products.slice(0,3).map(([name,note,price],i)=>btn(`<span class="mono">[0${i+1}]</span><span>${name}<small>${note}</small></span><span class="mono">[${rub(price)}]</span>`,'item:'+i,'bqrow','data-index="'+i+'" aria-pressed="'+(i===active)+'"')).join('')}
 <a class="mono framebtn" href="#shop">Все букеты ${I('right')}</a></div>
 ${btn(bouquet(active,'zoom',132),'item:'+active,'bigbq')} </section>`
}
function plate(){
 let f=flowers[selected]
 return `<div class="latin" lang="la">${f[1].split(' ')[0]}</div>
 <div class="drawing">${specimen(selected)}${selected===4?'<span class="pin1 mono">Лепесток</span><span class="pin2 mono">Тычинка</span>':''}</div>
 <div class="bio">${tag('(04) Из гербария')}<h2 lang="la">${f[1]}</h2><p>${f[5]}</p>
 ${[['Семейство',f[2]],['Сезон',f[7]],['Образец','№ 0'+(11+selected)]].map(a=>'<div class="attribute mono"><span>'+a[0]+'</span><span>'+a[1]+'</span></div>').join('')}
 ${smallLink('Смотреть образец','plant:'+selected)}
 <div class="samples">${[4,5,6,7].map(i=>btn(specimen(i),'sample:'+i,'mini','aria-pressed="'+(i===selected)+'"')).join('')}</div></div>`
}
function ending(){
 return `<section class="newsletter grid">
 <div>${cut(3)}</div>
 <div><h2>${serif('ЦВЕТОК',327)}${serif('НЕДЕЛИ',330)}</h2>
 <div class="steps">${['Один цветок','Одна история','Каждую пятницу'].map((s,i)=>'<div><small class="mono">[0'+(i+1)+']</small>'+s+'</div>').join('')}</div></div>
 <div><p>Письма из студии о сезонных цветах, редких сортах и том, как за ними ухаживать.</p>
 ${emailForm('Электронная почта',I('right'))}<small>Демо-форма. Подписка не оформляется.</small></div></section>
 <footer><div class="fgrid grid">
 <div>${tag('В гости в студию')}<p>Санкт-Петербург<br>Со среды по воскресенье<br>11:00 — 20:00</p></div>
 <div>${tag('Магазин')}<a href="#shop">Букеты</a>${btn('Доставка','shipping','plain')}${btn('Корзина','cart','plain')}</div>
 <div>${tag('Студия')}<a href="#studio">О нас</a>${btn('Услуги','services','plain')}${btn('Мастерская','workshop','plain')}</div>
 <div>${tag('Читайте')}<a href="#herbarium">Гербарий</a><a href="#journal">Журнал</a><a href="#season">В сезоне</a></div>
 <div>${tag('Связь')}${btn('Написать нам','contact','plain')}${btn('Поиск','search','plain')}<a href="#top">Наверх ${I('go','1em')}</a></div>
 </div><a href="#top" class="sign">${serif('ТИХИЙ САД.',555)}</a>
 <div class="imprint mono"><span>© Тихий сад · 2016–2026</span><span>Концепт магазина · Пример цен и условий</span></div></footer>`
}
function home(){
 return `<div id="top"></div>${wreath()}
 <section class="manifest grid"><div class="mono">(01) Манифест</div>
 <p>В «Тихом саду» мы замечаем ${cut(0)} изгиб стебля, неровный край лепестка и то, как постепенно ${cut(1)} раскрывается бутон. С этого начинается каждый наш букет.<sup>[1]</sup></p>
 <small class="mono">[1] Петербург, с 2016 года</small></section>
 <section class="season grid" id="season"><h2>${serif('ДЕКАБРЬ',382)}${serif('В ЦВЕТУ',353)}</h2>
 ${tag('(02) Сейчас в сезоне')}<div><p>Среди зимы расцветают камелии и морозники. Выбрали четыре цветка, которые ждём каждый декабрь.</p><a class="mono fine" href="#herbarium">Открыть гербарий ${I('right')}</a></div></section>
 <section class="season-grid grid">${flowers.slice(0,4).map(seasonCard).join('')}</section>
 ${collection()}
 <section class="plate">${plate()}</section>
 <section class="atelier" id="studio"><img src="g-makers.webp" alt="Пять флористов студии с цветами в руках">
 <div>${tag('(05) Студия')}<h2>${serif('ТИХИЙ САД.',527)}</h2><p>Десять лет собираем букеты в Петербурге. Подбираем цветы для домов, отелей и камерных торжеств.</p>${btn('Услуги студии '+I('right'),'services','mono framebtn')}</div></section>
 <section id="herbarium" class="index"><h2>${serif('ГЕРБ',213)}${cut(0)}${serif('АРИЙ',240)}</h2>
 <div class="listing mono"><span>Образец</span><span>Название</span><span>Семейство</span><span>Сезон</span><span></span></div>
 ${flowers.map((f,i)=>btn(`<span class="mono">0${i+11}</span><span lang="la">${f[1]}</span><span>${f[2]}</span><span>${f[7]}</span>${I('go')}${specimen(i)}`,'plant:'+i,'listing')).join('')}</section>
 <section id="journal" class="journal grid">
 <h2>${serif('ЖУРНАЛ',369)}</h2>${tag('(06) Из записной книжки')}
 ${stories.map(([name,cat],i)=>btn(piece('g-story',i,name,'zoom',2,i===1?116:100)+tag(cat)+'<strong>'+name+'</strong>','story:'+i,'story')).join('')}</section>
 <section class="event">${piece('g-story',3,'Цветы в руках флориста')}<div>${tag('По субботам · 12:00')}<h2>${serif('ОТКРЫТАЯ',481)}${serif('СТУДИЯ',355)}</h2><p>Соберите первый асимметричный букет за большим столом нашей мастерской.</p>${smallLink('Как проходит встреча','workshop')}</div></section>
 ${ending()}`
}

function cards(){
 let ids=[0,1,2,3].filter(i=>filter==='Все'||products[i][4]===filter)
 if(sort!=='default')ids.sort((a,b)=>(products[a][2]-products[b][2])*(sort==='up'?1:-1))
 return ids.map(i=>btn(bouquet(i,'zoom',114)+`<span class="caption"><strong>${products[i][0]}</strong><span class="mono">${rub(products[i][2])}</span></span><small>${products[i][1]}</small>`,'item:'+i,'listingcard')).join('')
}
function shop(){
 return `<section class="shop">${mast()}<div class="band">${cut(0)}<h1>${serif('БУКЕТЫ',358)}</h1></div>
 <div class="tools mono"><div>${['Все','Фиолетовый','Красный','Зелёный'].map((f,i)=>btn(f,'color:'+i,'plain','aria-pressed="'+(f===filter)+'"')).join('')}</div>
 <select aria-label="Сортировка" id="sort"><option value="default">Выбор студии</option><option value="up">Сначала дешевле</option><option value="down">Сначала дороже</option></select></div>
 <div class="shopgrid grid">${cards()}</div></section>${ending()}`
}
function render(){
 pageMode=location.hash==='#shop'?'shop':'home'
 root.innerHTML=pageMode==='shop'?shop():home()
 if(pageMode==='shop'){
  $('#sort').value=sort;$('#sort').onchange=e=>{sort=e.target.value;$('.shopgrid').innerHTML=cards()}
 }else{
  $$('.bqrow').forEach(el=>{
   function select(){
    const next=+el.dataset.index
    if(next===active)return
    active=next
    $('.bigbq').innerHTML=bouquet(active,'zoom',132)
    $('.bigbq').dataset.do='item:'+active
    $$('.bqrow').forEach((a,i)=>a.setAttribute('aria-pressed',i===active))
   }
   el.onmouseenter=select;el.onfocus=select
  })
 }
}
function route(){
 if(dlg.open)dlg.close()
 const switched=(pageMode==='shop')!==(location.hash==='#shop')
 if(switched)render()
 const section=document.getElementById(location.hash.slice(1))
 if(section)section.scrollIntoView({behavior:switched?'instant':'auto'})
 else if(switched)window.scrollTo({top:0,behavior:'instant'})
}
window.addEventListener('hashchange',route)
const sizes=['Малый','Средний','Большой']
function product(i,k=0){
 const [name,note]=products[i]
 modal(bouquet(i,'demoimage')+'<h2>'+name+'</h2><p>'+note+'.</p><p>Соберём утром в день доставки, приложим открытку и памятку по уходу.</p><div class="pills">'+sizes.map((s,n)=>chip(s,'item:'+i+':'+n,k===n)).join('')+'</div>'+
 rows([['Диаметр букета',[25,35,45][k]+' см'],['Высота',[35,45,55][k]+' см'],['Доставка по Петербургу','от 350 ₽']])+btn('В корзину · '+rub(money(i,k)),'add:'+i+':'+k)+btn('К другим букетам','shop','subbtn'))
}
const total=()=>basket.reduce((sum,b)=>sum+b.q*money(b.i,b.k),0)
const areas=[['Курьер по городу',350],['За КАД до 15 км',850],['В студии',0]]
function cart(){
 $$('.qty').forEach(n=>n.textContent=quantity())
 modal('<h2>Корзина ('+quantity()+')</h2>'+(basket.length?basket.map(({i,k,q},index)=>`<div class="cartline">${bouquet(i)}<div><strong>${products[i][0]}</strong> · ${sizes[k]}<div>${ib('minus','Уменьшить','amount:'+index+':-1','adjust')}${q}${ib('plus','Увеличить','amount:'+index+':1','adjust')}</div></div><div>${rub(q*money(i,k))}<br>${btn('Удалить','remove:'+index,'subbtn')}</div></div>`).join('')+btn('Уточнить доставку · '+rub(total()),'review'):'<p>Пока здесь нет цветов.</p>')+btn('Смотреть букеты','shop','subbtn'))
}
function review(){
 modal('<h2>Как получить букет?</h2>'+areas.map(([name,price],i)=>btn(name+' · '+(price?rub(price):'Бесплатно')+I(i===zone?'check':'plus'),'zone:'+i,'linebtn','aria-pressed="'+(zone===i)+'"')).join('')+
 rows([['Букеты',rub(total())],['Доставка',rub(areas[zone][1])],['Итого',rub(total()+areas[zone][1])]])+'<small>Демо-расчёт. Заказ не отправляется, оплата не требуется.</small>'+btn('Вернуться в корзину','primary'))
}
function searchPanel(){
 modal('<h2>Поиск в студии</h2><input id="query" placeholder="Название, цветок или оттенок" aria-label="Поиск"><div id="results"></div>')
 const list=[...products.map((p,i)=>[p[0],p.join(' '),'Букет','item:'+i]),...flowers.map((p,i)=>[p[0],p.slice(0,3).join(' '),'Гербарий','plant:'+i]),...stories.map((p,i)=>[p[0],p.join(' '),'Журнал','story:'+i])]
 const draw=s=>$('#results').innerHTML=list.filter(a=>a[1].toLowerCase().includes(s.trim().toLowerCase())).map(a=>btn(a[0]+'<small>'+a[2]+'</small>',a[3],'linebtn')).join('')||'<p>Совпадений нет. Попробуйте «камелия» или «розы».</p>'
 draw('');$('#query').focus();$('#query').oninput=e=>draw(e.target.value)
}
function runAction(cmd,v,k,b){
 const i=+v,n=+k||0
 if(cmd==='search')searchPanel()
 if(cmd==='shop'){dlg.close();if(pageMode==='shop')window.scrollTo(0,0);else location.hash='shop'}
 if(cmd==='sample'){selected=i;$('.plate').innerHTML=plate();$('.plate [aria-pressed=true]').focus({preventScroll:true})}
 if(cmd==='color'){
  filter=b.textContent;$$('.tools button').forEach(el=>el.setAttribute('aria-pressed',b===el));$('.shopgrid').innerHTML=cards()
 }
 if(cmd==='plant'){
  const f=flowers[i]
  modal('<div class="specpanel">'+specimen(i)+'</div>'+tag(f[1])+'<h2>'+f[0]+'</h2><p>'+f[5]+'</p><p>'+f[6]+'</p>'+rows([['Семейство',f[2]],['Сезон',f[7]]])+btn('Следующий образец '+I('right'),'plant:'+(i+1)%flowers.length))
 }
 if(cmd==='item')product(i,n)
 if(cmd==='add'){
  const found=basket.find(a=>a.i===i&&a.k===n)
  if(found)found.q++;else basket.push({i,k:n,q:1})
  cart()
 }
 if(cmd==='remove'){basket.splice(i,1);cart()}
 if(cmd==='amount'){if((basket[i].q+=n)<1)basket.splice(i,1);cart()}
 if(cmd==='cart'||cmd==='primary')cart()
 if(cmd==='review'||cmd==='zone'){if(cmd==='zone')zone=i;review()}
 if(cmd==='story')modal(piece('g-story',i,stories[i][0])+tag(stories[i][1])+'<h2>'+stories[i][0]+'</h2><p>'+stories[i][2]+'</p>'+btn('Дальше · '+stories[(i+1)%3][0],'story:'+(i+1)%3))
 if(cmd==='contact')modal('<h2>Тихий сад</h2><p>studio@tihiysad.example</p><p>Это демонстрационный адрес. Сохраните пожелания для флориста в файле.</p>'+btn('Составить бриф','services'))
 if(cmd==='shipping')modal('<h2>Доставка</h2><p>По Петербургу доставляем с 10 до 21 часа. Самовывоз из студии бесплатный.</p>'+rows(areas.map(([a,p])=>[a,rub(p)]))+btn('Выбрать букет','shop'))
 if(cmd==='workshop')modal('<h2>Открытая студия</h2><p>По субботам с 12 до 14 часов. Вместе с флористом вы выберете главный цветок, добавите ветви и соберёте букет в спиральной технике.</p>'+rows([['Группа','До 6 гостей'],['Материалы','Включены'],['Участие','4 500 ₽']])+'<small>Пример программы, запись не ведётся.</small>'+btn('Закрыть','close'))
}
render()
if(location.hash)requestAnimationFrame(route)

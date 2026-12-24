// Сайт и мобильная витрина используют общий каталог.
const app=id==='lyuma-app'
const goods=[
 ['Свет','Серьги','Позолота',3490,1,'Крупная жемчужина подвешена к рельефному лепестку. Длина серьги 32 мм.','Жемчуг'],
 ['Изгиб','Кольца','Позолота',5290,1,'Широкая лента серебра складывается в одну мягкую складку. Края отполированы вручную.'],
 ['Полумесяц','Серьги','Серебро',4190,0,'Зеркальные полумесяцы повторяют изгиб мочки. Можно носить острым краем вперёд или назад.'],
 ['Прилив','Браслеты','Серебро',5790,0,'Тонкая серебряная линия идёт волной вокруг запястья. Внутренний диаметр 62 мм.'],
 ['Раковина','Колье','Позолота',7290,2,'Барочная жемчужина на цепи из вытянутых звеньев. Длину можно менять от 40 до 45 см.','Жемчуг'],
 ['Олива','Кольца','Серебро',4890,0,'Свет проходит сквозь кабошон из оливкового стекла. Гладкая оправа не цепляется за ткань.'],
 ['Капля','Колье','Серебро',3890,2,'Скользящая подвеска в форме капли на тонкой цепочке. Длина 42 см.'],
 ['Полдень','Серьги','Позолота',4490,1,'Рельефные кольца с шарнирной застёжкой. Диаметр 19 мм.'],
 ['Две луны','Браслеты','Позолота',6390,2,'Открытый браслет с двумя жемчужинами подходит для запястья 16–17 см.','Жемчуг']
]
const titles=['Серьги','Кольцо','Серьги','Браслет','Колье','Кольцо','Колье','Серьги','Браслет']
const edits=[
 ['Вода','Сила течения','Серебро повторяет линии воды. Изгиб браслета виден дважды — в самом металле и в его тени.',3],
 ['Свет','В лучах солнца','В складках металла свет собирается в узкую полосу. На поверхности жемчуга он становится мягче.',0],
 ['Берег','Морская пена','У каждой жемчужины своя форма. Подбираем к ней звенья и оставляем подвеску свободно двигаться.',4]
]
const cats=['Все','Кольца','Серьги','Колье','Браслеты']
const appKey='lyuma.wardrobe.'+id
const read=()=>{try{return JSON.parse(localStorage.getItem(appKey))||{}}catch{return {}}}
const state=read(),saved=new Set(state.likes||[]),bag=state.cart||[]
let tab='home',collection=-1,cat=0,metal='',phrase='',order=0,pack=0,ring=state.ring||17,mode=0,view=-1
const store=()=>{try{localStorage.setItem(appKey,JSON.stringify({likes:[...saved],cart:bag,ring}))}catch{}}
const logo='<img class="signature" src="lyuma-sign.svg" alt="Люма">'
const mark='<img class="seal" src="lyuma.svg" alt="">'
const label=i=>titles[i]+' «'+goods[i][0]+'»'
const count=()=>bag.reduce((s,a)=>s+a.qty,0)
const number=i=>String(i+1).padStart(2,'0')
const txt=(t,cmd)=>btn(t,cmd,'simple')
const link=(t,cmd)=>btn(t+I('right',19),cmd,'li-link')
const photo=(i,c='')=>`<span role="img" aria-label="${label(i)}" class="packshot ${c}" style="--x:${(i%3)*50}%;--y:${Math.floor(i/3)*50}%"></span>`
const mood=(i,alt='')=>`<span class="campaign scene${i}" role="img" aria-label="${alt||['Волнистый браслет и его тень','Звенья колье на раковине','Серьга с жемчугом на модели','Кольцо и жемчуг'][i]}"></span>`
Object.assign(iconPaths,{find:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',user:'M5 21a7 7 0 0 1 14 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0'})
const like=i=>btn(I('heart',20,saved.has(i)?'currentColor':'none'),'like:'+i,'heart','aria-label="Избранное · '+label(i)+'" aria-pressed="'+saved.has(i)+'"')
const hero=i=>i===0?mood(0):i===2?mood(1):`<span class="triptych">${mood(2)}${mood(3)}${img('velours','Изгиб золотистой ленты')}</span>`
const cover=i=>`<article class="edit"><div class="over"><b>${edits[i][0]}</b>Коллекция ( ${number(i)} )</div>${btn(hero(i),'edit:'+i,'art','aria-label="Коллекция '+edits[i][1]+'"')}<h2>${edits[i][1]}</h2><p>${edits[i][2]}</p>${link('Смотреть','edit:'+i)}</article>`
const artCard=i=>`<article class="jewel">${btn(photo(i)+'<span>'+label(i)+'</span><small>'+goods[i][2]+(goods[i][6]?' · жемчуг':'')+'</small><b>'+rub(goods[i][3])+'</b>','item:'+i,'product')}${like(i)}</article>`
const lineItems=ids=>'<div class="pieces">'+ids.map(artCard).join('')+'</div>'
const links='<a href="#collections">Коллекции</a><a href="#shop">Все украшения</a><a href="#house">О доме</a><a href="#services">Услуги</a>'
const head=()=>`<header><div>${btn(I('menu',22)+'<span>Магазин</span>'+I('plus',15),'menu','shop-toggle','aria-label="Магазин"')}${ib('find','Поиск','search','plain')}</div><a href="#top" class="brand">${logo}</a><div><a href="#collections">Коллекции</a><a href="#house">О доме</a>${ib('heart','Избранное','likes','plain wish')+btn('Корзина (<span class="qty">'+count()+'</span>)','primary','cart-link')+ib('bag','Корзина','primary','plain compact')}</div></header>`
const help=`<section class="atelier" id="services"><h2>Ателье</h2><div>${services.map(([t,d],i)=>`<details name="atelier"><summary>${t}</summary><p>${d}</p>${link('Добавить в бриф','work:'+i)}</details>`).join('')}${link('Выбрать услуги','services')}</div></section>`
function shop(){
 return `<section id="shop"><div class="catalog-heading"><h2>Украшения</h2><span class="amount" aria-live="polite"></span></div>
 <div class="tools"><div class="cats">${cats.map((t,i)=>btn(t,'category:'+i,'category')).join('')}</div>
 ${btn(I('tune',18)+'Фильтры','filter','filter')+ib('find','Найти украшение','search','plain')}</div>
 <div class="tags"></div><div class="listing"></div></section>`
}
let activeEdit=0
function changeEdit(step){
 activeEdit=(activeEdit+step+edits.length)%edits.length
 $$('.edit').forEach((el,i)=>el.classList.toggle('selected',i===activeEdit))
 $('.turn span').innerHTML='<b>'+edits[activeEdit][0]+'</b> Коллекция '+number(activeEdit)+' / 03'
}
function swipe(el,move){
 let start,dragged=false
 el.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return
  dragged=false
  start=[e.clientX,e.clientY]
 }
 el.onpointercancel=()=>{start=null}
 el.onpointerup=e=>{
  if(!start||!e.isPrimary)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  start=null
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){
   dragged=true;move(dx<0?1:-1)
  }
 }
 el.addEventListener('click',e=>{
  if(dragged&&e.detail){e.preventDefault();e.stopPropagation();dragged=false}
 },true)
}
function site(){
 root.innerHTML=`<div id="top">${head()}<section class="editorial" id="collections"><div class="turn"><span aria-live="polite"></span>${ib('left','Предыдущая коллекция','turn:-1','plain')+ib('right','Следующая коллекция','turn:1','plain')}</div>${[0,1,2].map(cover).join('')}</section>
 ${shop()}
 <section class="house" id="house"><div>${mark}<div><small>Санкт-Петербург · с 2016 года</small><h2>Дом «Люма»</h2><p>В мастерской мы раскладываем жемчужины на тёмном бархате. Две одинаковые найти почти невозможно. Для пары серёг ищем близкие по оттенку, а оправу делаем для каждой отдельно.</p>${link('Частная примерка','work:0')}</div></div>${img('pearls','Барочная жемчужина на модели')}</section>
 ${help}<footer>${logo}<div>${links}</div><div>${txt('Подобрать размер','size')+txt('Уход за украшениями','care')+txt('Упаковка','gift')}<a href="#top">Наверх ↑</a></div><small>© Люма　/　Концепт магазина<br>Без оплаты и отправки заказа</small></footer></div>`
 changeEdit(0)
 swipe($('.editorial'),step=>{if(matchMedia('(max-width:760px)').matches)changeEdit(step)})
 listing()
}
function clearFilters(){cat=0;collection=-1;phrase='';metal='';order=0}
function filtered(){
 const ls=goods.map((g,i)=>i).filter(i=>(!cat||goods[i][1]===cats[cat])&&(collection<0||goods[i][4]===collection)&&(!metal||goods[i].includes(metal))&&phrase.toLowerCase().replaceAll('ё','е').trim().split(/\s+/).every(t=>(label(i)+' '+goods[i].join(' ')+' '+edits[goods[i][4]][1]).toLowerCase().replaceAll('ё','е').includes(t)))
 return order?ls.sort((a,b)=>(goods[a][3]-goods[b][3])*order):ls
}
function listing(){
 if(!$('#shop'))return
 const ids=filtered()
 $$('.category').forEach((el,i)=>el.setAttribute('aria-pressed',i===cat))
 $('.amount').textContent=ids.length+' / '+goods.length
 $('.tags').innerHTML=[collection>=0?edits[collection][1]:'',metal,phrase,order?order===1?'Сначала дешевле':'Сначала дороже':''].map((t,i)=>t?btn(escapeTxt(t)+I('close',13),'untag:'+i,'tag'):'').join('')
 $('.listing').innerHTML=ids.length?lineItems(ids):empty('Такого сочетания пока нет','Сбросить фильтры','reset')
}
function empty(t,name='В каталог',cmd='catalog'){return '<div class="empty">'+mark+'<h3>'+t+'</h3>'+btn(name,cmd)+'</div>'}
function menu(){
 modal('<div class="shade">'+btn('Все украшения '+I('right'),'catalog','simple')+cats.slice(1).map((t,j)=>txt(t,'browse:'+(j+1))).join('')+'<div>'+links+'</div></div><div class="menu-art">'+mood(1)+logo+'</div>')
 dlg.classList.add('drawer')
 $$('.shade a').forEach(a=>a.onclick=()=>dlg.close())
}
function openShop(){
 if(dlg.open)dlg.close()
 if(app){tab='catalog';phone()}else{listing();$('#shop').scrollIntoView()}
}
function filter(){
 const field=(title,key,items,val)=>`<label>${title}<select name="${key}">${items.map(([t,k])=>'<option value="'+k+'" '+(k===val?'selected':'')+'>'+t+'</option>').join('')}</select></label>`
 modal('<h2>Фильтры</h2><form id="filters">'+field('Коллекция','edit',[['Все',-1],...edits.map((e,i)=>[e[1],i])],collection)+field('Материал','metal',['','Позолота','Серебро','Жемчуг'].map(m=>[m||'Все',m]),metal)+field('Цена','sort',[['По умолчанию',0],['Сначала дешевле',1],['Сначала дороже',-1]],order)+'<button class="action">Применить</button>'+txt('Сбросить','reset')+'</form>')
 $('#filters').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);collection=+f.get('edit');metal=f.get('metal');order=+f.get('sort');openShop()}
}
function search(){
 modal('<h2>Поиск</h2><form id="find"><label>Название, материал или вид украшения<input type="search" maxlength="64" placeholder="Например, жемчуг" value="'+escapeTxt(phrase)+'"></label><button class="action">Показать результаты</button></form><div class="suggest">'+['Жемчуг','Серьги','Серебро','Кольца'].map(t=>txt(t,'query:'+t)).join('')+'</div>')
 $('#find input').focus()
 $('#find').onsubmit=e=>{e.preventDefault();clearFilters();phrase=$('#find input').value.trim();openShop()}
}
function favorites(){
 const list=saved.size?lineItems([...saved]):empty('Здесь будут ваши украшения')
 if(app){if(dlg.open)dlg.close();tab='likes';phone()}
 else modal('<h2>Избранное</h2>'+list)
}
function update(){
 store()
 $$('.qty').forEach(e=>e.textContent=count())
 $$('.wish').forEach(e=>e.classList.toggle('has',!!saved.size))
 $$('.heart').forEach(b=>{const i=+b.dataset.do.split(':')[1];b.setAttribute('aria-pressed',saved.has(i));b.querySelector('svg').setAttribute('fill',saved.has(i)?'currentColor':'none')})
}
function product(i,v=0){
 view=i;pack=v
 const [title,type,material,price,series,copy]=goods[i]
 const four=type==='Кольца'
 const scene=[2,3,-1,0,1,-1,-1,-1,-1][i]
 const media=mode&&scene>=0?mood(scene):photo(i)
 modal(`<div class="detail"><div class="product-view">${media}${like(i)}${scene>=0?btn(mode?'На белом фоне':'В коллекции','angle:'+i,'angle'):''}</div>
 <div class="info"><small>${edits[series][1]}　/　${material}</small><h2>${label(i)}</h2><p>${copy}</p>
 ${four?'<div class="size-row">Размер '+txt('Как определить?','guide')+'</div><div class="choices">'+[15,16,17,18,19].map(x=>btn(x,'ring:'+x,'pick','aria-pressed="'+(x===ring)+'"')).join('')+'</div>':''}
 <div class="size-row">Упаковка</div><div class="choices">${['Мешочек','Коробка +300 ₽'].map((s,j)=>btn(s,'item:'+i+':'+j,'pick','aria-pressed="'+(j===pack)+'"')).join('')}</div>
 ${btn('В корзину　'+rub(price+300*pack),'add:'+i)+txt('Подобрать комплект','together:'+i)}
 </div></div>`)
 dlg.classList.add('detail-box')
}
const unit=x=>goods[x.i][3]+300*x.pack
const price=()=>bag.reduce((s,x)=>s+unit(x)*x.qty,0)
const orderLine=x=>label(x.i)+(x.ring?' · '+x.ring:'')+' · '+(x.pack?'Коробка':'Мешочек')
function cart(review=false){
 update()
 if(!bag.length)return modal(empty('Корзина пуста'))
 const lines=bag.map((x,j)=>`<article class="basket-row">${photo(x.i)}<div><b>${label(x.i)}</b><small>${x.pack?'Коробка':'Мешочек'}${x.ring?' · размер '+x.ring:''}</small><div class="stepper">${ib('minus','Уменьшить','qty:'+j+':-1','plain')}${x.qty}${ib('plus','Добавить','qty:'+j+':1','plain')}</div></div><div>${ib('close','Убрать '+label(x.i),'remove:'+j,'plain')}<b>${rub(unit(x)*x.qty)}</b></div></article>`).join('')
 modal('<h2>'+(review?'Проверка заказа':'Корзина')+'</h2>'+lines+rows([['Итого',rub(price())]])+(review?'<small>Демо магазина. Можно сохранить список, деньги не списываются.</small>'+btn('Сохранить заказ','receipt')+txt('Вернуться в корзину','primary'):btn('Проверить заказ','review')+txt('Продолжить выбор','close')))
}
let focusEdit=1
const nav=[['home','Дом','home'],['catalog','Каталог','grid'],['likes','Избранное','heart'],['primary','Корзина','bag'],['account','Профиль','user']]
function carousel(){
 const j=focusEdit
 $('.slide').innerHTML=btn(hero(j)+'<span><small>Коллекция '+number(j)+' / 03</small><strong>'+edits[j][1]+'</strong>'+I('go',27)+'</span>','edit:'+j,'poster')
 $$('.dot').forEach((el,i)=>el.setAttribute('aria-pressed',j===i))
}
function phone(reset=true){
 const body={
  home:()=>`<div class="slide"></div><div class="pagination">${edits.map((e,i)=>btn('<i></i>','show:'+i,'dot','aria-label="'+e[1]+'"')).join('')}</div>
  <div class="app-head"><h2>Выбор ателье</h2>${link('Все','catalog')}</div>${lineItems([0,5,4,3])}<div class="app-head"><h2>Услуги</h2></div>${btn('Собрать бриф '+I('right'),'services')}`,
  catalog:shop,
  likes:()=>'<h2>Избранное</h2>'+(saved.size?lineItems([...saved]):empty('Здесь будут ваши украшения')),
  account:()=>'<h2>Моя Люма</h2><p>Петербург · Частная мастерская</p>'+[['Мой размер · '+ring,'mysize'],['Избранное ('+saved.size+')','likes'],['Запланировать примерку','work:0'],['Все услуги','services'],['Упаковка','gift'],['Уход за украшениями','care']].map(([t,c])=>link(t,c)).join('')+'<small>Размер, избранное и корзина сохраняются в этом браузере.</small>'
 }
 root.innerHTML=`<div class="phone-body"><header>${ib('find','Поиск','search','plain')}${btn(logo,'home','brand')}${ib('bag','Корзина','primary','plain')}</header><div class="screen ${tab}">${body[tab]()}</div></div><nav class="dock">${nav.map(([key,t,icon])=>btn(I(icon,21)+t+(key==='primary'?'<b class="qty">'+count()+'</b>':''),key,'dock-btn','aria-pressed="'+(key===tab)+'"')).join('')}</nav>`
 if(tab==='catalog')listing()
 if(tab==='home'){
  carousel()
  swipe($('.slide'),step=>{focusEdit=(focusEdit+step+3)%3;carousel()})
 }
 if(reset)$('.phone-body').scrollTop=0
}
function resetDialog(){dlg.classList.remove('drawer','detail-box')}
dlg.addEventListener('close',resetDialog)
document.addEventListener('click',e=>{if(dlg.open&&e.target.closest('[data-do]')&&!e.target.closest('.heart'))resetDialog()},true)
function onAction(cmd,v,k,b){
 const i=+v||0
 if(cmd==='menu')menu()
 if(cmd==='turn')changeEdit(i)
 if(cmd==='show'){focusEdit=i;carousel()}
 if(cmd==='home'||cmd==='account'){tab=cmd;phone()}
 if(cmd==='catalog'||cmd==='reset'||cmd==='browse'||cmd==='edit'){
  clearFilters();if(cmd==='browse')cat=i;if(cmd==='edit')collection=i;openShop()
 }
 if(cmd==='likes')favorites()
 if(cmd==='like'){
  saved.has(i)?saved.delete(i):saved.add(i);update()
  if(dlg.open&&dlg.querySelector('.pieces')&&dlg.querySelector('h2')?.textContent==='Избранное')favorites()
  if(app&&tab==='likes'){const pos=$('.phone-body').scrollTop;phone(false);$('.phone-body').scrollTop=pos}
 }
 if(cmd==='search')search()
 if(cmd==='query'){clearFilters();phrase=v;openShop()}
 if(cmd==='category'){cat=i;listing()}
 if(cmd==='untag'){if(i===0)collection=-1;if(i===1)metal='';if(i===2)phrase='';if(i===3)order=0;listing()}
 if(cmd==='filter')filter()
 if(cmd==='item'){if(k===undefined)mode=0;product(i,+k||0)}
 if(cmd==='angle'){mode=1-mode;product(i,pack)}
 if(cmd==='ring'){ring=i;store();product(view,pack)}
 if(cmd==='together'){modal('<h2>В комплект</h2>'+lineItems(goods.map((g,j)=>g[4]===goods[i][4]&&i!==j?j:-1).filter(j=>j>=0))+txt('Назад к украшению','item:'+i+':'+pack))}
 if(cmd==='size'||cmd==='guide'||cmd==='mysize'){
  modal('<h2>Размер кольца</h2><p>Измерьте внутренний диаметр подходящего кольца в миллиметрах. Значение 17 мм соответствует размеру 17.</p><div class="choices">'+[15,16,17,18,19].map(x=>btn(x,'picksize:'+x+':'+cmd,'pick','aria-pressed="'+(x===ring)+'"')).join('')+'</div>')
 }
 if(cmd==='picksize'){ring=i;store();if(k==='guide')product(view,pack);else{dlg.close();if(app)phone()}}
 if(cmd==='care')modal('<h2>Уход за украшениями</h2><p>Храните жемчуг отдельно от металла, в мягком мешочке. После носки протрите его слегка влажной мягкой тканью.</p>'+link('Уход в мастерской','work:4'))
 if(cmd==='gift')modal('<h2>Упаковка</h2><p>Мягкий мешочек входит в стоимость. Для подарка можно выбрать жёсткую коробку с бархатной вставкой за 300 ₽.</p>'+link('К украшениям','catalog'))
 if(cmd==='add'){
  const size=goods[i][1]==='Кольца'?ring:0
  const old=bag.find(x=>x.i===i&&x.pack===pack&&x.ring===size)
  if(old)old.qty++;else bag.push({i,pack,ring:size,qty:1})
  cart()
 }
 if(cmd==='qty'||cmd==='remove'){
  if(cmd==='remove'||(bag[i].qty+=+k)<=0)bag.splice(i,1)
  cart(!!dlg.querySelector('[data-do="receipt"]'))
 }
 if(cmd==='review'||cmd==='primary')cart(cmd==='review')
 if(cmd==='receipt')saveText('Люма · Список украшений\n'+bag.map(x=>orderLine(x)+' × '+x.qty+'   '+rub(unit(x)*x.qty)).join('\n')+'\nИтого '+rub(price()),'Lyuma')
}
if(app)phone();else site()
update()

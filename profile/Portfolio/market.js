const [pic,brand,product,label,variants,details,short,desc]=JSON.parse($('#product').textContent)
let which=Number(new URLSearchParams(location.search).get('v'))||0,qty=1,slide=0,mode=0
if(!variants[which])which=0
const views=['Инфографика','Главный ракурс','Вид спереди','Второй ракурс','Крупный план','В обстановке']
const art=(n,cl='')=>n>1?'<div role="img" aria-label="'+views[n]+'" class="image '+cl+'" style="background-image:url(media-set-'+pic+'.jpg);background-position:'+((n-2)%2*100)+'% '+(n>3?100:0)+'%"></div>':'<img class="image '+cl+'" src="'+(n?'media-'+pic:id)+'.jpg" alt="'+product+' · '+views[n]+'">'
const shipping=()=>mode?350:0
const total=()=>variants[which][1]*qty
function layout(){
 root.innerHTML='<header class="between"><a href="../Portfolio.html#goods">'+I('left',19)+' Витрина</a><span>Демо · Условные цены</span></header><div class="detail"><div class="view"><div class="big">'+btn(art(slide),'zoom','open','aria-label="Увеличить фото"')+ib('left','Предыдущее фото','swap:-1','circle prev')+ib('right','Следующее фото','swap:1','circle after')+'</div><div class="thumbs">'+views.map((t,i)=>btn(art(i),'slide:'+i,'thumb','aria-pressed="'+(slide===i)+'" aria-label="'+t+'"')).join('')+'</div><div class="between note sub"><span>'+views[slide]+'</span><span>'+(slide+1)+' / 6</span></div></div><div class="buy"><div class="between"><b class="brand">'+brand+'</b><a href="#reviews">Нет отзывов</a></div><h1>'+product+'</h1><p>'+short+'</p><div class="value" aria-live="polite">'+rub(variants[which][1])+'</div><div class="between"><b>'+label+'</b><a href="#compare">Сравнить</a></div><div class="pills">'+variants.map(([s],i)=>chip(s,'pick:'+i,which===i)).join('')+'</div><div class="order"><div class="count">'+btn(I('minus',16),'qty:-1','','aria-label="Уменьшить" '+(qty===1?'disabled':''))+'<b>'+qty+'</b>'+btn(I('plus',16),'qty:1','','aria-label="Увеличить" '+(qty===10?'disabled':''))+'</div>'+btn('В корзину · '+rub(total()),'cart')+'</div>'+rows(Object.entries(details))+'<a class="download" download href="'+id+'-info'+(which?'-'+(which+1):'')+'.jpg">'+I('download',18)+'Скачать описание с ценой</a></div></div><section class="pair"><div><h2>О товаре</h2><p>'+desc+'</p></div><div class="story">'+art(4)+art(5)+'</div></section><section id="compare"><h2>Сравнить варианты</h2><p class="sub">'+advice()+'</p>'+variants.map(([t,c],i)=>btn('<span>'+t+'</span><strong>'+rub(c)+'</strong>'+I(i===which?'check':'plus'),'pick:'+i,'compare','aria-pressed="'+(i===which)+'"')).join('')+'</section><section class="pair"><div><h2>Получение</h2><p>Пример расчёта для Петербурга</p>'+delivery()+'</div><div><h3>Как оформить возврат</h3><p>В личном кабинете откройте заказ, выберите товар и укажите причину. Если упаковка повреждена, приложите фото.</p><p class="sub">Доступность возврата зависит от категории товара и причины обращения.</p></div></section><section id="reviews"><h2>Отзывы</h2><p>У этого товара пока нет оценок. После первой покупки здесь появится возможность оставить отзыв.</p></section><footer>Учебная витрина. Бренд, свойства товара, цены и условия доставки придуманы для демонстрации дизайна. Оплата отключена.</footer>'
}
function advice(){
 if(pic==='can2'||pic==='serum')return 'За единицу в каждой упаковке — '+variants.map(([t,c])=>rub(Math.round(c/parseInt(t)))).join(' / ')+'.'
 return 'Доплата за вариант «'+variants[1][0]+'» составит '+rub(variants[1][1]-variants[0][1])+'.'
}
const delivery=()=>'<div class="pills">'+chip('Самовывоз','mode:0',mode===0)+chip('Курьер','mode:1',mode===1)+'</div>'+rows([['Получение',mode?'Завтра с 14 до 18':'Завтра с 10 до 21'],['Стоимость',mode?rub(350):'Бесплатно']])
function cart(){
 modal('<h2>Корзина</h2><div class="line">'+art(2)+'<span>'+brand+' · '+product+'<br>'+variants[which][0]+' × '+qty+'</span></div>'+delivery()+rows([['Товар',rub(total())],['Итого',rub(total()+shipping())]])+'<p class="note">Расчёт для примера. Оплата и отправка заказа отключены.</p>'+btn('Изменить выбор','close'))
}
function act(key,v){
 let q=+v,focus=key+':'+v
 if(key==='cart')return cart()
 if(key==='zoom')return modal(art(slide,'zoomed')+'<p>'+views[slide]+'</p>')
 if(key==='slide')slide=q
 if(key==='swap')slide=(slide+q+6)%6
 if(key==='qty')qty=Math.min(10,Math.max(1,qty+q))
 if(key==='mode')mode=q
 if(key==='pick')which=q
 let target=document.activeElement?.closest('#compare')?'#compare ':''
 layout()
 if(dlg.open)cart()
 else $(target+'[data-do="'+focus+'"]')?.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(!dlg.open&&e.key.startsWith('Arrow')&&['ArrowLeft','ArrowRight'].includes(e.key))act('swap',e.key==='ArrowLeft'?-1:1)})
layout()

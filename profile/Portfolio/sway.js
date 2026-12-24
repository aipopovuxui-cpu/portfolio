// Sway 01. Адаптивная витрина с локальной звуковой пробой.
const parts=[
 ['Амбушюр','Мягкая посадка','Мягкий валик повторяет контур уха. Сдвиньте чашки по направляющим, чтобы вес распределился равномерно.','sun'],
 ['Сетка','Тонкая защита','За текстильной сеткой находится мембрана. Сетка задерживает пыль и отделяет динамик от уха.','wave'],
 ['Динамик','Живой звук','Мембрана превращает электрический сигнал в колебания воздуха. Послушайте, как меняется характер баса на одном и том же фрагменте.','tune'],
 ['Корпус','Кнопки под рукой','Рельефные клавиши на чашке позволяют менять громкость на ощупь. Рядом с ними расположен порт USB-C.','plus']
]
const navItems=[['model','Модель'],['build','Конструкция'],['sound','Звук'],['spec','Характеристики'],['services','Услуги'],['faq','Вопросы']]
const navLinks=navItems.map(([k,t])=>`<a href="#${k}">${t}</a>`).join('')
const logo='<a class="sw-logo" href="#model" aria-label="Sway, к началу">sway<i></i></a>'
const metrics=[['40 ч','Без подзарядки'],['5.3','Bluetooth'],['USB-C','Зарядка']]
const band=(n,k)=>'<i class="band">'+Array.from({length:n},(_,i)=>'<i class="'+(i>=k?'hot':'')+'"></i>').join('')+'</i>'
const indicators=metrics.map(([val,desc],i)=>`<div><div>${i===0?'<small>до </small>':''}<b>${val}</b><span>${desc}</span></div>${band([4,18,24][i],[3,15,21][i])}</div>`).join('')
const layers=i=>`<i class="component c${i}" aria-hidden="true"></i>`
const dial=(key,label,value)=>`<label class="dial"><span class="knob"><i></i><input id="${key}" aria-label="${label}" type="range" min="0" max="100" step="1" value="${value}"></span><span class="dial-text">${label} <output for="${key}">${value}%</output></span></label>`
const qa=[
 ['Как подключить Sway 01 к телефону?','Включите наушники, откройте настройки Bluetooth на телефоне и выберите Sway 01. Если они уже подключены к другому устройству, сначала отключите их там.'],
 ['Что входит в комплект?','В базовом наборе наушники и кабель USB-C. В дорожном к ним добавляется защитный чехол. Разница в цене — 700 ₽.'],
 ['Сколько держится заряд?','До 40 часов воспроизведения. Фактическое время зависит от громкости и условий использования. Для зарядки используйте кабель USB-C из комплекта.'],
 ['Можно ли примерить наушники?','В лаборатории можно сравнить посадку, подобрать амбушюры и послушать свои треки. В разделе услуг выберите «Прослушивание» и «Подбор посадки», затем сохраните бриф.']
]
root.innerHTML=`
<section class="sound-hero" id="model">
 <header>${logo}<nav>${navLinks}</nav><div>${btn(I('bag',18)+'<span>Корзина</span><b id="count" hidden>0</b>','primary','outline cart-open','aria-label="Корзина"')}${ib('menu','Меню','menu','hamb')}</div></header>
 <div class="hero-copy"><h1><b>Музыка</b> <span class="phrase">без пауз<span>.</span></span></h1>
 <p>Мягкие амбушюры и до 40 часов звука на одном заряде.</p>
 <div class="hero-cta"><a class="listen" href="#sound"><i>${I('wave',20)}</i>Послушать</a>${btn('Купить <span>6 490 ₽</span>'+I('go',16),'item:0','outline buy')}</div></div>
 <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><clipPath id="arc-edge" clipPathUnits="objectBoundingBox"><path d="M0.36700 0.44444 C0.38700 0.34667 0.45500 0.14222 0.54600 0.14222 C0.60700 0.14222 0.66500 0.22400 0.65600 0.38222 L0.64800 0.40356 L0.63700 0.43378 L0.65600 0.50844 L0.66400 0.77333 L0.46000 0.87111 L0.37000 0.80000 Q0.32000 0.71111 0.33900 0.59556 Q0.34200 0.56178 0.35800 0.52978 L0.36300 0.49244 L0.35900 0.48356 L0.36500 0.44622Z"/></clipPath></defs></svg><div class="headset"><img src="s-hero.webp" alt="Беспроводные Sway 01 с оранжевыми амбушюрами и металлическими чашками" fetchpriority="high"></div>
 <div class="metrics">${indicators}</div>
 <div class="hero-base"><span><i></i>Мандарин</span><a href="#build" aria-label="К конструкции">${I('down',22)}</a><span>от 6 490 ₽</span></div>
</section>
<section id="build">
 <div class="macro"><div class="display"></div>
 <div class="part-info"><div class="idx"><span>01</span><span> / 04</span><div>${ib('left','Предыдущая деталь','switch:-1','outline')}${ib('right','Следующая деталь','switch:1','outline')}</div></div>
 <div class="part-text" aria-live="polite"></div><div class="part-nav">${parts.map(([name,,,icon],i)=>btn(I(icon,24)+name,'part:'+i,'part-tab')).join('')}</div></div></div>
 <div class="cutaway"><div class="kicker">SWAY 01　/　Устройство</div><h2><b>Четыре детали.</b> Одна чашка.</h2>
 <div class="exploded">${parts.map(([name],i)=>btn(layers(i)+`<span>0${i+1}　${name}</span>`,'detail:'+i,'layer l'+i)).join('')}</div>
 <p>Выберите деталь, чтобы рассмотреть её ближе.</p></div>
</section>
<section id="sound"><div class="sound-copy"><div class="kicker"><i></i> Sway Lab　/　Демо</div>
 <h2><b>Ваш звук.</b><br>Ваши настройки.</h2><p>Включите трек и добавьте бас. Сравните два профиля на своём устройстве.</p>
 <div class="player">${btn('<i></i><span>Слушать</span>','play','play','aria-pressed="false"')}<div>${btn('Вечер','preset:0','preset','aria-pressed="true"')}${btn('Энергия','preset:1','preset','aria-pressed="false"')}</div></div>
 <small id="status" role="status">Демо эквалайзера. Звучание зависит от ваших динамиков.</small></div>
 <div class="dials">${dial('volume','Громкость',32)}${dial('bass','Бас',24)}</div>
</section>
<section id="spec"><div><div class="kicker">Sway 01</div><h2><b>Главное</b><br>о модели.</h2>${btn('Выбрать комплект '+I('go',17),'item:0','black')}</div>${img('audio','Амбушюр, клавиша громкости и USB-C крупным планом')}
 <div class="spec-list">${metrics.map(([val,t],i)=>`<div><b>${i===0?'до ':''}${val}</b>${t}</div>`).join('')}</div></section>
<section id="services">${img('speakerlab','Динамик Sway')}<div><div class="kicker"><i></i> Sway Lab</div><h2>Послушайте<br><b>вживую.</b></h2><p>Возьмите с собой любимый плейлист. Подберём посадку и настроим звук вместе с инженером.</p>${btn('Услуги лаборатории'+I('go',16),'services','outline')}</div></section>
<section id="faq"><h2><b>Частые</b><br>вопросы.</h2><div>${qa.map(([q,a])=>`<details name="help"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<footer>${logo}<small>Концепт магазина　/　Без оплаты и отправки</small><a href="#model">Наверх ${I('go',16)}</a></footer>`
// Учитываем пользовательское увеличение межбуквенного интервала.
const headline=$('.hero-copy h1')
const spaced=()=>headline.classList.toggle('relaxed',parseFloat(getComputedStyle(headline).letterSpacing)>0)
new ResizeObserver(spaced).observe(headline)
spaced()
let current=0
function part(j){
 current=(j+4)%4
 $('.display').innerHTML=layers(current)
 $('.idx>span').textContent='0'+(current+1)
 const [name,title,copy]=parts[current]
 $('.part-text').innerHTML=`<h2><b>${name}.</b><br>${title}.</h2><p>${copy}</p>`
 $$('.part-tab').forEach((el,i)=>el.setAttribute('aria-pressed',i===current))
}
part(0)
let start
$('.display').onpointerdown=e=>{start=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}
$('.display').onpointerup=e=>{if(Math.abs(e.clientX-start)>35)part(current+(e.clientX<start?1:-1))}
const price=i=>6490+i*700, version=i=>['Базовый','С чехлом'][i]
let cart=[0,0]
function sync(){
 const q=cart[0]+cart[1]
 $('#count').hidden=!q;$('#count').textContent=q
 $('.cart-open').setAttribute('aria-label','Корзина, товаров '+q)
}
let angle=1
const angles=['Sway 01 в три четверти','Наушники спереди','Кнопки на чашке','Наушники на подставке']
function setView(i){
 angle=i
 $('.shop-photo').className='shop-photo shot'+i
 $('.shop-photo').setAttribute('aria-label',angles[i])
 $$('.angle').forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
}
function item(i){
 const gallery='<div class="shop-gallery"><div class="shop-photo" role="img"></div><div>'+angles.map((text,k)=>btn('','angle:'+k,'angle shot'+k,'aria-label="'+text+'"')).join('')+'</div></div>'
 modal(gallery+'<h2>Sway 01</h2><div class="pills">'+[0,1].map(j=>chip(version(j),'item:0:'+j,i===j)).join('')+'</div><p>Беспроводные наушники, кабель USB-C'+(i?', защитный чехол':'')+'.</p>'+btn('В корзину　'+rub(price(i)),'add:'+i))
 setView(angle)
}
function basket(review=false){
 sync()
 const sum=cart.reduce((s,n,i)=>s+n*price(i),0)
 if(!sum)return modal('<h2>Корзина пуста</h2>'+btn('Выбрать Sway 01','item:0'))
 const lines=cart.map((n,i)=>n?`<section class="basket"><div><b>Sway 01 · ${version(i)}</b>${ib('close','Убрать комплект','remove:0:'+i,'discard')}</div><div><div class="quantity">${ib('minus','Уменьшить','qty:'+i+':-1','adjust')}${n}${ib('plus','Увеличить','qty:'+i+':1','adjust')}</div>${rub(price(i)*n)}</div></section>`:'').join('')
 modal('<h2>'+(review?'Проверка заказа':'Корзина')+'</h2>'+lines+rows([['Итого',rub(sum)]])+(review?'<small>Демонстрация магазина. Заказ не отправляется, оплата не взимается.</small>'+btn('Вернуться в корзину','primary')+btn('Скачать состав заказа','receipt','subbtn'):btn('Проверить заказ','review')+btn('Добавить комплект','item:0','subbtn')))
}
// Синтезируем короткую петлю на устройстве. Старт только по нажатию.
let ctx,master,eq,playing=false,beat=0,nextBeat=0,timer
function knobs(){
 for(const el of $$('.knob input')){
  el.parentNode.style.setProperty('--angle',(+el.value*2.7-135)+'deg')
  el.closest('label').querySelector('output').textContent=el.value+'%'
  el.setAttribute('aria-valuetext',el.value+'%')
 }
 if(ctx){
  master.gain.setTargetAtTime((+$('#volume').value/100)**1.4*.45,ctx.currentTime,.022)
  eq.gain.setTargetAtTime((+$('#bass').value-40)*.18,ctx.currentTime,.022)
 }
 $$('.preset').forEach((el,i)=>el.setAttribute('aria-pressed',+$('#bass').value===[24,78][i]))
}
$$('.knob input').forEach(el=>{
 el.oninput=knobs
 let x,y,initial
 el.onpointerdown=e=>{e.preventDefault();el.focus({preventScroll:true});x=e.clientX;y=e.clientY;initial=+el.value;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){el.value=Math.round(initial+(e.clientX-x+y-e.clientY)*100/Math.max(110,el.offsetWidth));knobs()}}
})
knobs()
function voice(time,midi,length,gain,wave='sine'){
 const osc=ctx.createOscillator(),env=ctx.createGain()
 osc.type=wave;osc.frequency.value=440*2**((midi-69)/12)
 env.gain.setValueAtTime(0,time);env.gain.linearRampToValueAtTime(gain,time+.013)
 env.gain.exponentialRampToValueAtTime(.0001,time+length)
 osc.connect(env).connect(eq);osc.start(time);osc.stop(time+length+.02)
}
function schedule(){
 if(nextBeat<ctx.currentTime)nextBeat=ctx.currentTime+.03
 while(nextBeat<ctx.currentTime+.22){
  const chord=[[38,57,60,65,69],[34,53,57,60,62],[41,57,60,64,67],[36,55,59,62,64]][Math.floor(beat/8)%4],j=beat%8
  if(j===0||j===5)voice(nextBeat,chord[0],1.45,.43,'triangle')
  if(j%2===0)voice(nextBeat,chord[0]+12,1,.19)
  voice(nextBeat,chord[[1,3,2,4,3,2,4,2][j]]+(j===6?12:0),1.2,j%2?.13:.24)
  nextBeat+=.288;beat++
 }
}
function stop(){
 playing=false;clearInterval(timer)
 if(ctx){const old=ctx;master.gain.setTargetAtTime(0,ctx.currentTime,.012);ctx=null;setTimeout(()=>old.close(),90)}
 $('.play span').textContent='Слушать';$('.play').setAttribute('aria-pressed',false)
}
async function play(){
 if(playing)return stop()
 try{
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  const audio=ctx
  master=ctx.createGain();eq=ctx.createBiquadFilter();eq.type='lowshelf';eq.frequency.value=200
  eq.connect(master).connect(ctx.destination);knobs()
  playing=true;await audio.resume();if(audio!==ctx)return
  nextBeat=ctx.currentTime+.045;schedule();timer=setInterval(schedule,80)
  $('.play span').textContent='Пауза';$('.play').setAttribute('aria-pressed',true)
 }catch{stop();$('#status').textContent='Звук недоступен. Проверьте разрешение на воспроизведение в браузере.'}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()})
window.addEventListener('pagehide',stop)
function onAction(cmd,v,k){
 const i=+v||0
 if(cmd==='menu'){
  modal('<nav class="phone-nav">'+navLinks+'</nav>')
  $$('.phone-nav a').forEach(a=>a.onclick=()=>dlg.close())
 }
 if(cmd==='switch')part(current+i)
 if(cmd==='part')part(i)
 if(cmd==='detail'){part(i);$('.macro').scrollIntoView({block:'center'})}
 if(cmd==='play')play()
 if(cmd==='preset'){$('#bass').value=i?78:24;knobs()}
 if(cmd==='item')item(+k||0)
 if(cmd==='angle')setView(i)
 if(cmd==='add'){cart[i]++;basket()}
 if(cmd==='primary'||cmd==='review')basket(cmd==='review')
 if(cmd==='remove'){cart[+k]=0;basket()}
 if(cmd==='qty'){cart[i]=Math.max(0,cart[i]+Number(k));basket(dlg.querySelector('[data-do="receipt"]')!=null)}
 if(cmd==='receipt')saveText('Sway 01 · Демо\n'+cart.map((q,j)=>q?version(j)+' × '+q+'   '+rub(q*price(j)):'').join('\n')+'\nИтого '+rub(cart[0]*price(0)+cart[1]*price(1)),'sway')
}

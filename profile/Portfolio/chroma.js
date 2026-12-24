// Flori. Геометрия композиций вычисляется локально и сохраняется в векторе.
const presets=[
 ['Медный шёлк',['#18080a','#a31909','#ff6223','#fff6c0'],0,51,74,7],
 ['Полярный свет',['#080a22','#2234bb','#a597ff','#e1fffa'],1,52,65,21],
 ['Гранат',['#130514','#750725','#f32373','#ffdeac'],2,40,89,13],
 ['Талый лёд',['#06202b','#086c82','#60ecd9','#dbffbf'],3,54,78,27],
 ['Оливин',['#111801','#516505','#d3ef4e','#fffeea'],1,39,67,16],
 ['Жемчуг',['#231514','#80635c','#ebcaaf','#fff9ec'],0,63,92,24],
 ['Северная ночь',['#100c2b','#32009a','#894dfc','#ffd8fc'],3,62,63,19],
 ['Солнечный диск',['#29090b','#c82b10','#ffb416','#fffacc'],2,39,45,9]
]
const formats=[['3:2',1200,800],['16:9',1920,1080],['1:1',1200,1200],['9:16',1080,1920]]
const types=['Шёлк','Орбиты','Лепестки','Волны']
const stats=['Складки','Изгиб','Поворот']
const pick=n=>({palette:n,colours:[...presets[n][1]],type:presets[n][2],folds:presets[n][3],curve:presets[n][4],seed:presets[n][5],rotation:0,ratio:0})
let art=pick(0),last=null
const keep=()=>{last=structuredClone(art)}
const lKey='flori.library.1'
let stash=[]
try{stash=JSON.parse(localStorage.getItem(lKey))||[]}catch{}
const round=n=>+n.toFixed(2)
function generate(a,uid){
 const [,w,h]=formats[a.ratio],r=a.rotation,f=a.folds,g=a.curve/100,t=a.seed*.23
 const [dark,mid,bright,light]=a.colours
 const grad=(key,values,deg)=>'<linearGradient id="'+uid+key+'" x1="0%" x2="100%" y1="0%" y2="0%" gradientTransform="rotate('+deg+' .5 .5)">'+values.map(([c,o])=>'<stop offset="'+o+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const paint=k=>'url(#'+uid+k+')'
 const defs=grad('bg',[[dark,0],[mid,52],[dark,96]],25)+grad('s',[[mid,0],[bright,23],[light,35],[bright,39],[mid,59],[dark,71],[bright,87],[light,100]],40)+grad('l',[[dark,1],[bright,34],[light,50],[bright,61],[mid,100]],12)
 let paths=''
 const pi=Math.PI,sin=Math.sin,cos=Math.cos
 for(let j=0;j<f;j++){
  const u=j/(f-1),rot=round(t*13+u*(52+g*145))
  if(a.type===0){
   const y=round((u-.5)*760),y1=round(-400+sin(u*3.1+t*.4)*250),y2=round(-530+u*970)
   const d=`M-1000 ${y} C-320 ${round(y1+g*410)} -560 ${round(g*960-y)} -80 ${round(y*.3+sin(t*.7+u*5)*140)} S 355 ${round(y2-270*g)} 920 ${round(-y*.7+130)}`
   paths+=`<path d="${d}" fill="none" stroke="${paint('s')}" stroke-width="${round(54*54/f)}"/><path d="${d}" fill="none" stroke="${light}" stroke-opacity=".23" stroke-width="1" transform="translate(0 ${round(27*54/f-1)})"/>`
  }else if(a.type===1){
   paths+=`<ellipse rx="${round(396-u*130)}" ry="${round(90+u*90+g*92)}" fill="none" stroke="${paint('l')}" stroke-width="${round(230/f)}" transform="rotate(${rot}) translate(${round(65*sin(u*6+t))} 0)"/>`
  }else if(a.type===2){
   paths+=`<path d="M0 -12 Q-90 ${round(-90-180*g)} 0 -407 Q${round(310*g+18)} -170 0 -12Z" fill="${paint('s')}" stroke="${bright}" stroke-width=".75" transform="rotate(${round(360*j/f+t*28)}) translate(0 ${round(-28-62*sin(u*pi*5+t))}) rotate(${round(27+17*cos(u*6+t))})"/>`
  }else{
   const a0=(u-.5)*980
   let d=''
   for(let x=-850;x<=850;x+=10){
    const y=a0*.77+g*182*sin(x*.007+u*5+t)+cos(x*.011+t-u*3)*83
    d+=(x===-850?'M':'L')+x+' '+round(y)
   }
   paths+=`<path d="${d} V1000H-850Z" fill="${paint('bg')}" stroke="${paint('l')}" stroke-width="${round(192/f)}"/>`
  }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${types[a.type]}"><defs>${defs}</defs><rect width="100%" height="100%" fill="${dark}"/><rect width="100%" height="100%" fill="${paint('bg')}" opacity=".36"/><g transform="translate(${w/2} ${h/2}) scale(${Math.max(w/1200,h/900)}) rotate(${r})">${paths}</g></svg>`
}
Object.assign(iconPaths,{magic:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6m-3-3h6',roll:'M3 5h2c6 0 7 14 14 14h2l-3-3m3 3-3 3M3 19h2c2 0 3-2 4-4M15 7q1-2 4-2h2l-3-3m3 3-3 3',wide:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',circle:'M12 2a10 10 0 1 0 .1 0M12 6a6 6 0 1 0 .1 0',frame:'M3 5h18v14H3Z',undo:'M4 5v6h6M4 11c3-10 18-6 16 4q-1 6-10 5'})
const logo='<a class="identity" href="#home"><i></i>Flori<span>Studio</span></a>'
const chipBtn=(text,cmd,style='blur-btn')=>btn(text,cmd,style)
const slider=(key,i,min,max)=>`<label><span>${stats[i]}<output for="${key}"></output></span><input id="${key}" type="range" min="${min}" max="${max}" step="1"></label>`
const samples=[['Обложка','3:2'],['Постер','9:16'],['Альбом','1:1'],['Заставка','16:9']]
root.innerHTML=`
<div class="lightfield" id="home"><header>${logo}<nav><a href="#studio">Генератор</a><a href="#samples">Галерея</a><a href="#services">Услуги</a><a href="#help">Вопросы</a></nav>${chipBtn(I('saved',16)+'Мои работы <span id="amount"></span>','stash','library')}</header>
<section class="intro"><small><i></i> Генератор графики</small><h1>Пластика цвета</h1>
<p>Превратите изгибы шёлка и блики металла в графику<br>для обложки, постера или экрана.</p>
<a class="launch" href="#studio">${I('magic',18)}Создать композицию</a></section>
<section class="console" id="studio">
 <aside>${logo}${chipBtn('Новый проект'+I('plus',17),'new','new')}<span>Студия</span>
 <a href="#studio" class="active">${I('tune',18)} Редактор</a>${chipBtn(I('saved',18)+'Мои работы','stash','side')}
 <a href="#samples">${I('frame',18)} Галерея</a><span>Форма</span>
 ${types.map((t,i)=>chipBtn(I(['wave','circle','leaf','roll'][i],17)+t,'kind:'+i,'side kind')).join('')}
 ${chipBtn(I('undo',17)+'Сбросить','reset','side reset')}</aside>
 <div class="workspace"><div class="workbar"><span>Редактор　<em>/</em>　<b id="name"></b></span><div>${ib('undo','Отменить изменение','undo','sq undo')+chipBtn(I('saved',16)+'Сохранить','save','blur-btn')+chipBtn(I('download',16)+'Скачать SVG','download','white')}</div></div>
 <div class="canvas" id="art"></div>
 <div class="workbar under"><span id="resolution"></span><div>${chipBtn(I('roll',16)+'Новый вариант','shuffle')+ib('wide','Во весь экран','preview','sq')}</div></div></div>
 <div class="control"><h3>Настройки</h3>
 <div class="properties">Формат<div class="ratios">${formats.map(([s],i)=>btn(s,'ratio:'+i,'ratio')).join('')}</div></div>
 <div class="properties">Палитра<select aria-label="Выбрать палитру" id="pal">${presets.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select>
 <div class="wells">${[1,2,3,4].map(n=>'<input type="color" aria-label="Цвет '+n+'">').join('')}</div></div>
 <div class="properties">Рельеф${slider('folds',0,8,72)+slider('curve',1,5,100)+slider('rotation',2,-180,180)}</div>
 ${chipBtn('Экспорт в PNG'+I('download',16),'png','blur-btn')}</div></section>
</div>
<section class="gallery" id="samples"><small><i></i>Готовые композиции</small><h2>С чего начнём?</h2>
<p>Выберите основу и настройте её в редакторе.</p><div class="studies">
${presets.map(([n],i)=>{const a=pick(i);a.ratio=3;return btn('<span>'+generate(a,'p'+i+'x')+'</span><b>'+n+I('go',16)+'</b><small>'+types[a.type]+'</small>','preset:'+i,'study')}).join('')}</div></section>
<section class="commission" id="services"><div><small><i></i>Flori Studio　/　с 2016 года</small><h2>Графика<br>для бренда</h2><p>Создадим палитру и набор форм для вашей коллекции. Соберём из них генератор, в котором команда сможет выпускать новые серии.</p>${chipBtn('Выбрать услуги'+I('go',17),'services','launch')}</div>
 <div>${services.map(([title,text],i)=>btn('<span><b>'+title+'</b>'+text+'</span>'+I('plus',21),'work:'+i,'task')).join('')}</div></section>
<section class="help" id="help"><h2>Вопросы</h2>
 ${[['Как собрать серию?','Выберите форму слева, установите палитру и нажмите «Новый вариант». Меняются изгибы и ритм, а цвета и пропорции холста сохраняются.'],['Как поменять один цвет?','В панели настроек нажмите на нужный образец под названием палитры. Выберите оттенок или введите его код.'],['Чем отличаются SVG и PNG?','SVG содержит редактируемые векторные контуры и градиенты. PNG — готовое изображение с размерами, указанными под холстом.'],['Где остаются мои работы?','Проекты сохраняются локально в этом браузере. Чтобы перенести изображение на другое устройство, скачайте файл.']].map(([q,a])=>'<details name="help"><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}
</section>
<footer>${logo}<span>© Flori Studio · Концепт</span><a href="#home">Наверх ↑</a></footer>
<div id="toast" role="status"></div>`
let toastId
function say(str){
 $('#toast').textContent=str;clearTimeout(toastId)
 toastId=setTimeout(()=>$('#toast').textContent='',2900)
}
function update(){
 $('#art').innerHTML=generate(art,'main')
 $('#name').textContent=presets[art.palette][0]
 $('#pal').value=art.palette
 $('#resolution').textContent=formats[art.ratio].slice(1).join(' × ')+' px'
 $('#amount').textContent=stash.length?'('+stash.length+')':''
 $('.undo').disabled=!last
 $$('.kind').forEach((el,i)=>el.setAttribute('aria-pressed',art.type===i))
 $$('.ratio').forEach((el,i)=>el.setAttribute('aria-pressed',art.ratio===i))
 $$('.wells input').forEach((el,i)=>el.value=art.colours[i])
 $$('.properties input[type=range]').forEach(el=>{
  el.value=art[el.id];el.closest('label').querySelector('output').value=art[el.id]+(el.id==='rotation'?'°':'')
 })
}
function download(blob,ext){
 const anchor=document.createElement('a')
 anchor.href=URL.createObjectURL(blob);anchor.download='Flori-'+types[art.type]+'-'+formats[art.ratio][1]+'.'+ext;anchor.click()
 setTimeout(()=>URL.revokeObjectURL(anchor.href),1500)
}
async function raster(blob){
 const url=URL.createObjectURL(blob)
 try{
  const im=new Image();im.src=url;await im.decode()
  const canvas=document.createElement('canvas')
  canvas.width=im.naturalWidth;canvas.height=im.naturalHeight
  canvas.getContext('2d').drawImage(im,0,0)
  canvas.toBlob(b=>b?download(b,'png'):say('Не удалось создать PNG. Скачайте SVG.'),'image/png')
 }catch{say('Не удалось создать PNG. Скачайте SVG.')}
 finally{URL.revokeObjectURL(url)}
}
const go=()=>$('#studio').scrollIntoView({block:'center'})
function library(){
 modal('<h2>Мои работы</h2>'+(stash.length?'<div class="my-grid">'+stash.map((a,i)=>'<div>'+btn(generate(a,'thumb'+i+'x')+'<span>'+presets[a.palette][0]+'</span>','open:'+i,'stored')+ib('close','Удалить '+presets[a.palette][0],'ask:'+i,'erase')+'</div>').join('')+'</div>':'<p>Здесь появятся сохранённые композиции. Их можно открыть и продолжить редактировать.</p>'+btn('В редактор','return')))
}
function commit(){
 try{localStorage.setItem(lKey,JSON.stringify(stash));return true}
 catch{say('Хранилище недоступно. Скачайте работу на устройство.');return false}
}
function onAction(cmd,v){
 const i=+v||0
 if(cmd==='download'||cmd==='png'){
  const blob=new Blob([generate(art,'flori')],{type:'image/svg+xml;charset=utf-8'})
  if(cmd==='png')raster(blob);else download(blob,'svg')
  return
 }
 if(cmd==='preview'){
  dlg.classList.add('exp')
  modal(generate(art,'large'))
  return
 }
 if(cmd==='stash')return library()
 if(cmd==='save'){
  if(stash.some(a=>JSON.stringify(a)===JSON.stringify(art)))return say('Уже есть в «Моих работах»')
  stash.unshift(structuredClone(art));if(commit())say('Добавлено в «Мои работы»');update();return
 }
 if(cmd==='ask')return modal('<h2>Удалить работу?</h2><p>Сохранённая копия исчезнет из этого браузера.</p>'+btn('Удалить','del:'+i)+btn('Отмена','stash','subbtn'))
 if(cmd==='del'){stash.splice(i,1);commit();update();library();return}
 if(cmd==='return'){dlg.close();go();return}
 if(cmd==='undo'&&last){art=last;last=null;update();return}
 keep()
 if(cmd==='kind')art.type=i
 if(cmd==='ratio')art.ratio=i
 if(cmd==='shuffle'){art.seed+=1+Math.floor(Math.random()*28);art.folds=24+Math.floor(Math.random()*46);art.curve=32+Math.floor(Math.random()*66)}
 if(cmd==='reset')art=pick(0)
 if(cmd==='new'){art=pick(0);art.seed=1+Math.floor(Math.random()*39);say('Новый проект. Предыдущий можно вернуть кнопкой отмены.')}
 if(cmd==='open'){art=structuredClone(stash[i]);dlg.close();go()}
 if(cmd==='preset'){art=pick(i);go()}
 update()
}
dlg.addEventListener('close',()=>dlg.classList.remove('exp'))
$('#pal').onchange=e=>{keep();art.palette=+e.target.value;art.colours=[...presets[art.palette][1]];update()}
$$('.properties input').forEach((el,i)=>{
 el.onpointerdown=keep;el.onkeydown=keep
 el.oninput=()=>{if(el.type==='range')art[el.id]=+el.value;else art.colours[i]=el.value;update()}
})
update()

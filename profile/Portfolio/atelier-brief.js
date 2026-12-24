const services={"lyuma-site":[["Частная примерка","Подготовим к визиту несколько комплектов под ваш образ и покажем их при дневном свете."],["Украшение на заказ","Рисунок от руки, подбор вставок, восковой прототип и примерка до финишной полировки."],["Обручальные кольца","Совместно выберем профиль и фактуру, изготовим пробные размеры, нанесём гравировку."],["Новая оправа","Предложим три варианта оправы для камня из семейного украшения."],["Уход в мастерской","Проверим замок и крепление вставок, восстановим поверхность и подберём футляр."]],"lyuma-app":[["Частная примерка","Подготовим к визиту несколько комплектов под ваш образ и покажем их при дневном свете."],["Украшение на заказ","Рисунок от руки, подбор вставок, восковой прототип и примерка до финишной полировки."],["Обручальные кольца","Совместно выберем профиль и фактуру, изготовим пробные размеры, нанесём гравировку."],["Новая оправа","Предложим три варианта оправы для камня из семейного украшения."],["Уход в мастерской","Проверим замок и крепление вставок, восстановим поверхность и подберём футляр."]],"flori-site":[["Графическое исследование","Три направления на основе материала, палитры и характера бренда."],["Фирменная текстура","Набор композиций для экранов, обложек коллекций и страниц товаров."],["Генератор для команды","Настраиваемая библиотека узоров с ограничениями по цвету, масштабу и ритму."],["Динамическая айдентика","Движение знака, переходы и петли для экранов приложения."],["Интеграция","Компонент для сайта, правила экспорта SVG и обучение внутренней дизайн-команды."]]}[id]
const selected=new Set()
let note=''
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function saveText(text,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}))
 link.download=name+'.txt';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function serviceDialog(){
 modal('<h2>Услуги</h2><p>Что включить в бриф?</p>'+services.map(([title,text],i)=>btn('<span><strong>'+title+'</strong>'+text+'</span>'+I(selected.has(i)?'check':'plus'),'want:'+i,'linebtn','aria-pressed="'+selected.has(i)+'"')).join('')+btn('Составить бриф ('+selected.size+')','brief','action',selected.size?'':'disabled'))
}
function act(cmd,v,k,b){
 const i=+v||0
 if(cmd==='services')return serviceDialog()
 if(cmd==='work'){
  selected.add(i);return serviceDialog()
 }
 if(cmd==='want'){
  const pos=dlg.scrollTop
  if(selected.has(i))selected.delete(i);else selected.add(i)
  serviceDialog();dlg.scrollTop=pos;dlg.querySelector('[data-do="want:'+i+'"]').focus({preventScroll:true});return
 }
 if(cmd==='brief'){
  modal('<h2>Ваш бриф</h2>'+[...selected].map(index=>'<p>• '+services[index][0]+'</p>').join('')+
   '<label>Пожелания и сроки<textarea id="briefnote" maxlength="1800">'+escapeTxt(note)+'</textarea></label><small>Файл сохранится на вашем устройстве. Данные не отправляются.</small>'+
   btn('Скачать бриф '+I('download'),'exportbrief')+btn('Изменить услуги','services','subbtn'))
  $('#briefnote').oninput=e=>note=e.target.value
  return
 }
 if(cmd==='exportbrief')return saveText([document.title,...[...selected].map(x=>services[x].join(' — ')),note].join('\n\n'),id+'-brief')
 onAction(cmd,v,k,b)
}

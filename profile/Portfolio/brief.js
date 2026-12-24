const services={"svod-site":[["Поиск площадки","Карта доступности, оценка трафика и сопоставление участков по потенциалу застройки."],["Девелопмент","Финансовая модель объекта, проектирование, управление стройкой и ввод в эксплуатацию."],["Штаб-квартира под ключ","План рассадки, инженерия, акустика переговорных и контроль переезда."],["Частный показ","Индивидуальный маршрут по зданиям, расчёт мест и сравнение условий аренды."],["Управление объектом","Служба эксплуатации, консьерж, бронирование общих пространств и отчёты собственнику."]],"sway":[["Прослушивание","Час в тихой комнате с вашей музыкой и несколькими парами наушников."],["Подбор посадки","Подбор материала амбушюров и настройка оголовья под привычную длительность сессии."],["Личный профиль","Сравнение частотных настроек с инженером и сохранение профиля для приложения."],["Индивидуальная отделка","Подбор сочетания анодированного алюминия и текстиля, гравировка на футляре."],["Сервис лаборатории","Диагностика, замена изношенных деталей и контроль парности каналов."]],"cirra-site":[["Визуальная концепция","Разбор коллекции, кастинг, поиск локации и раскадровка серии."],["Кампания коллекции","Работа со стилистом и моделями. Главный кадр и серия для цифровых площадок."],["Предметная съёмка","Макрооптика для ювелирных изделий и съёмка фактур для каталога."],["Частный портрет","Личная встреча, подбор двух образов и закрытая галерея для отбора кадров."],["Арт-дирекция","Подбор последовательности кадров, контроль ретуши, цвет и адаптация под форматы бренда."]]}[id]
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

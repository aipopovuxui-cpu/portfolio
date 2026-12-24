const garden=id==='garden-site'
let english=false
const tr=(a,b)=>english?b:a
const piece=(file,index,alt='',cls='',n=2,width=100)=>{
 let x=index%n*100/(n-1),y=Math.floor(index/n)*100/(n-1)
 return '<span class="piece '+cls+'" '+(alt?'role="img" aria-label="'+escapeTxt(alt)+'"':'aria-hidden="true"')+' style="--crop:'+width+'%"><i style="background-image:url('+file+'.webp);background-size:'+(n*100+1)+'%;background-position:'+x+'% '+y+'%"></i></span>'
}
const steps=new Set()
let memo=''
const serviceList=[[["Выбор участка","Выезд с архитектором, карта видовых точек и оценка подъезда для техники."],["Индивидуальный проект","Эскиз для семьи, план этажей, фасады и посадка дома на рельеф."],["Ручная рубка","Отбор брёвен по диаметру и рисунку, пробная сборка венцов в цехе."],["Гостевой дом и баня","Единый план усадьбы с террасой, отдельной парной и выходом к воде."],["Авторский надзор","Выезды на стройку, фото скрытых узлов и приёмка каждого этапа с архитектором."],["Уход за домом","Сезонный осмотр сруба, регулировка компенсаторов и обновление защитного покрытия."]],[["Авторский букет","Флорист подберёт сезонные цветы к палитре вашего события и пришлёт фото перед выездом."],["Домашняя подписка","Смена композиций и ваз по четвергам. На время отпуска доставку можно приостановить."],["Камерная свадьба","Букет невесты, бутоньерка, цветы для церемонии и пробная сервировка."],["Ужин и приём","Невысокие композиции для стола, свободный обзор между гостями, монтаж к началу вечера."],["Цветы для отелей","Вазы для лобби и номеров, доставка до заезда и уход в течение недели."]]][+garden]
const actionsEn=[['Site visit','Walk the site, find key views and assess access for machinery.'],['Custom design','Develop the floor plans, elevations and orientation.'],['Hand-hewn logs','Select and test-fit each course in the workshop.'],['Guest house & sauna','Plan a terrace, steam room and path to the lake.'],['Site supervision','Record hidden details and inspect each stage on site.'],['Seasonal care','Inspect the logs, adjust settling posts and renew coatings.']]
function serviceDialog(){
 modal('<h2>'+tr('Услуги '+(garden?'ателье':'бюро'),'Our services')+'</h2><p>'+tr('Выберите, что включить в бриф.','Select services to include in your brief.')+'</p>'+
 (english?actionsEn:serviceList).map(([name,detail],i)=>btn('<span><strong>'+name+'</strong>'+detail+'</span>'+I(steps.has(i)?'check':'plus'),'want:'+i,'linebtn','aria-pressed="'+steps.has(i)+'"')).join('')+
 btn(tr('Составить бриф','Create brief')+' ('+steps.size+')','brief','action',steps.size?'':'disabled'))
}
function briefPanel(){
 modal('<h2>'+tr('Ваш бриф','Your brief')+'</h2>'+[...steps].map(i=>'<p>• '+(english?actionsEn:serviceList)[i][0]+'</p>').join('')+
 '<label>'+tr('Пожелания и сроки','Preferences and timing')+'<textarea id="memo" maxlength="1600">'+escapeTxt(memo)+'</textarea></label><small>'+tr('Файл сохранится на вашем устройстве. Заявка не отправляется.','Saved on your device. No request is sent.')+'</small>'+
 btn(tr('Скачать бриф','Save brief')+I('download'),'exportbrief')+btn(tr('Вернуться к услугам','Back to services'),'services','subbtn'))
 $('#memo').oninput=e=>memo=e.target.value
}
function exportText(str,file){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',str],{type:'text/plain;charset=utf-8'}))
 a.download=file+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function act(cmd,v,k,b){
 if(cmd==='services')return serviceDialog()
 if(cmd==='want'){
  const pos=dlg.scrollTop
  if(steps.has(+v))steps.delete(+v);else steps.add(+v)
  serviceDialog();dlg.scrollTop=pos;dlg.querySelector('[data-do="want:'+v+'"]').focus({preventScroll:true});return
 }
 if(cmd==='brief')return briefPanel()
 if(cmd==='exportbrief')return exportText([document.title,...[...steps].map(i=>(english?actionsEn:serviceList)[i].join(' — ')),memo].join('\n\n'),id+'-brief')
 runAction(cmd,v,k,b)
}
function emailForm(label,button){
 return '<form class="emailbar"><input aria-label="'+label+'" type="email" placeholder="'+label+'" autocomplete="email" required><button aria-label="'+tr('Продолжить','Continue')+'">'+button+'</button></form>'
}
document.addEventListener('submit',e=>{
 if(!e.target.matches('.emailbar'))return
 e.preventDefault()
 e.target.reset()
 modal('<h2>'+tr('Демонстрационная форма','Demo form')+'</h2><p>'+tr('Адрес прошёл проверку. В этом макете данные остаются на устройстве, письма не отправляются.','Email format checked. This demo does not send emails or store the address.')+'</p>'+btn(tr('Закрыть','Close'),'close'))
})

'use strict'
const base='http://127.0.0.1:4321'
const find=s=>document.querySelector(s)
const submit=find('#submit'), message=find('#message'), frame=find('iframe'), main=find('main')
const offline='Запустите офис через start.cmd на рабочем компьютере. Если браузер запросит доступ к локальной сети, разрешите подключение.'
let timer, state='idle'
function closeOffice(text,caption){
  clearTimeout(timer)
  state='idle'
  frame.hidden=true
  frame.removeAttribute('src')
  main.hidden=false
  message.textContent=text
  submit.textContent=caption
  submit.hidden=false
}
function failed(){
  closeOffice(offline,'Повторить подключение')
}
async function connect(){
  if(window.top!==window||state!=='idle')return
  state='connecting'
  message.textContent='Подключаемся к офису…'
  submit.hidden=true
  try{
    const response=await fetch(base+'/api/portal',{
      method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000),body:JSON.stringify({action:'open'})
    })
    if(!response.ok)throw Error()
    const {ticket}=await response.json()
    if(typeof ticket!=='string'||!/^[a-f0-9]{64}$/.test(ticket))throw Error()
    state='loading'
    timer=setTimeout(failed,18000)
    frame.src=base+'/portal/'+ticket+'#office'
  }catch{failed()}
}
submit.onclick=connect
window.addEventListener('message',event=>{
  if(event.origin!==base||event.source!==frame.contentWindow)return
  if(event.data==='popov:ready'&&state==='loading'){
    clearTimeout(timer)
    state='ready'
    main.hidden=true
    frame.hidden=false
    frame.focus()
  }
  if(event.data==='popov:logout'&&state==='ready'){
    closeOffice('Вкладка отключена от офиса.','Открыть офис')
    submit.focus()
  }
})
if(window.top===window)connect()
else message.textContent='Откройте офис в отдельной вкладке.'

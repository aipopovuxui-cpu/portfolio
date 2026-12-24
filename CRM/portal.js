'use strict'
const base='http://127.0.0.1:4321'
const find=s=>document.querySelector(s)
const form=find('form'), login=find('#login'), password=find('#password'), save=find('#remember')
const submit=find('#submit'), message=find('#message'), frame=find('iframe'), main=find('main')
const reveal=find('#reveal'), hint='popov.crm.remember'
const offline='Нет связи с офисом. Откройте start.cmd на рабочем компьютере и разрешите браузеру доступ к локальной сети. Затем повторите вход.'
let timer,waiting=false
function note(text,neutral=false){
  message.textContent=text
  message.toggleAttribute('data-ok',neutral)
}
function busy(value){
  submit.disabled=value
  form.setAttribute('aria-busy',String(value))
}
function remember(value){
  try{if(value)localStorage.setItem(hint,'yes');else localStorage.removeItem(hint)}catch{}
}
function hideOffice(){
  clearTimeout(timer)
  waiting=false
  frame.hidden=true
  frame.removeAttribute('src')
  main.hidden=false
  document.title='Вход в офис · Popov CRM'
  busy(false)
}
function mask(visible){
  password.type=visible?'text':'password'
  reveal.setAttribute('aria-pressed',String(visible))
  reveal.setAttribute('aria-label',visible?'Скрыть пароль':'Показать пароль')
}
reveal.onclick=()=>mask(password.type==='password')
async function request(action,fields={}){
  return fetch(base+'/api/portal',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000),body:JSON.stringify({action,...fields})})
}
async function signIn(resume){
  if(window.top!==window||submit.disabled)return
  busy(true)
  mask(false)
  note('Подключаемся к офису…',true)
  try{
    const response=await (resume?request('resume'):request('login',{username:login.value,password:password.value,remember:save.checked}))
    if(response.status===401){
      remember(false)
      note(resume?'Войдите заново, чтобы продолжить работу.':'Неверный логин или пароль.',resume)
      if(!resume){password.value='';password.focus()}
      return
    }
    if(response.status===429)return note('Слишком много попыток. Повторите вход через минуту.')
    if(response.status===503)return note('На рабочем компьютере ещё не настроен доступ с сайта.')
    if(!response.ok)throw Error()
    const {ticket}=await response.json()
    if(!/^[a-f0-9]{64}$/.test(ticket))throw Error()
    if(!resume){
      remember(save.checked)
      if(save.checked&&window.PasswordCredential&&navigator.credentials?.store){
        try{navigator.credentials.store(new PasswordCredential(form)).catch(()=>{})}catch{}
      }
    }
    password.value=''
    waiting=true
    timer=setTimeout(()=>{hideOffice();note(offline)},18000)
    frame.src=base+'/portal/'+ticket
  }catch{note(offline)}finally{if(!waiting)busy(false)}
}
form.onsubmit=event=>{event.preventDefault();signIn(false)}
window.addEventListener('message',async event=>{
  if(event.origin!==base||event.source!==frame.contentWindow)return
  if(event.data==='popov:ready'&&waiting){
    clearTimeout(timer)
    waiting=false
    main.hidden=true
    frame.hidden=false
    frame.focus()
    document.title='Мой офис · Popov CRM'
    note('')
  }
  if(event.data==='popov:logout'&&!frame.hidden){
    remember(false)
    hideOffice()
    busy(true)
    form.reset()
    try{
      const response=await request('logout')
      if(!response.ok)throw Error()
      note('Вы вышли из офиса.',true)
    }catch{note('Офис закрыт. Чтобы завершить сохранённый сеанс, восстановите связь, войдите и выйдите ещё раз.')}
    busy(false)
    login.focus()
  }
})
window.addEventListener('storage',e=>{if(e.key===hint&&!e.newValue){hideOffice();form.reset()}})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
if(window.top!==window){form.remove();document.querySelector('.note').textContent='Откройте страницу входа в отдельной вкладке.'}
else{try{if(localStorage.getItem(hint)==='yes')signIn(true)}catch{}}

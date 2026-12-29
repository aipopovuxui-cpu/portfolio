// The static site only has authenticated ciphertext. Passwords never leave this page.
const byId=id=>document.getElementById(id)
const form=document.querySelector('form')
const login=byId('login'),password=byId('password'),show=byId('reveal')
const remember=byId('remember'),message=byId('message'),submit=byId('submit')
const loginKey='popov.office.login'
let token=location.hash.match(/^#open=([a-zA-Z0-9_-]{43})$/)?.[1]
if(location.hash.startsWith('#open='))history.replaceState(null,'','#office')
export let snapshot
export function signOut(){
 document.body.replaceChildren()
 snapshot=undefined
 token=null
 history.replaceState(null,'',location.pathname)
 location.reload()
}
window.addEventListener('pagehide',()=>{
 document.documentElement.hidden=true
 password.value=''
})
window.addEventListener('pageshow',event=>{if(event.persisted)signOut()})
try{
 login.value=localStorage.getItem(loginKey)||''
 remember.checked=!!login.value
}catch{remember.parentElement.hidden=true}
remember.onchange=()=>{if(!remember.checked)try{localStorage.removeItem(loginKey)}catch{}}
function reveal(on){
 password.type=on?'text':'password'
 show.setAttribute('aria-pressed',String(on))
 show.setAttribute('aria-label',on?'Скрыть пароль':'Показать пароль')
}
show.onclick=()=>reveal(password.type==='password')
function style(file){
 return new Promise((resolve,reject)=>{
  const sheet=document.createElement('link')
  sheet.rel='stylesheet'
  sheet.media='not all'
  sheet.href='./'+file
  sheet.onload=()=>resolve(sheet)
  sheet.onerror=()=>{sheet.remove();reject(Error('style'))}
  document.head.append(sheet)
 })
}
async function unlock(bytes,user,pass){
 const normalized=user.trim().toLowerCase()
 const credentials=JSON.stringify([normalized==='админ'?'admin':normalized,pass])
 const raw=await crypto.subtle.importKey('raw',new TextEncoder().encode(credentials),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes.subarray(0,16),iterations:600000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['decrypt'])
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(16,28)},key,bytes.subarray(28))
 return JSON.parse(new TextDecoder().decode(clear))
}
form.onsubmit=async event=>{
 event.preventDefault()
 if(submit.disabled||window.top!==window)return
 if(!globalThis.crypto?.subtle){message.textContent='Откройте офис в современном браузере по HTTPS.';return}
 submit.disabled=true
 reveal(false)
 message.dataset.ok='true'
 message.textContent='Проверяем данные…'
 const user=login.value,pass=password.value.trim()
 try{
  const response=await fetch('./office.bin',{credentials:'omit',cache:'no-store',redirect:'error'})
  if(!response.ok)throw Error('load')
  const data=await unlock(new Uint8Array(await response.arrayBuffer()),user,pass)
  if(!data.summary||!Array.isArray(data.staff)||!data.records)throw Error('snapshot')
  const sheets=await Promise.all(['style.css','xui.css'].map(style))
  try{
   if(remember.checked)localStorage.setItem(loginKey,user.trim())
   else localStorage.removeItem(loginKey)
  }catch{}
  snapshot={...data,token}
  token=null
  password.value=''
  form.closest('main').remove()
  byId('welcome').remove()
  for(const sheet of sheets)sheet.media='all'
  byId('app').hidden=false
  document.title='Мой офис · Popov CRM'
  await import('./portal.js?v=4')
 }catch(error){
  if(snapshot){signOut();return}
  password.value=''
  delete message.dataset.ok
  message.textContent=error.name==='OperationError'?'Неверный логин или пароль. Проверьте раскладку и сохранённый пароль в браузере.':'Не удалось открыть офис. Проверьте подключение и повторите вход.'
  password.focus()
 }finally{submit.disabled=false}
}

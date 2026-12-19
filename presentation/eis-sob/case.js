import {createProblemFlow} from './problem-flow.js'
import {project} from './project.js?v=eis-3'
import {eis} from './story.js'
import {component,questionIcon} from './components.js'

const $ = q=>document.querySelector(q)
const id='eis-sob'
const base='/presentation/assets/img/projects/automate/'
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const pair=([label,value])=>`<div><dt>${escapeText(label)}</dt><dd>${escapeText(value)}</dd></div>`
const text=items=>items.map(t=>`<p>${escapeText(t)}</p>`).join('')
const image=({src,width,height,alt},cls='',loading='lazy')=>
  `<img class="${cls}" src="${escapeText(src)}" alt="${escapeText(alt||'')}" ${width?'width="'+width+'" height="'+height+'"':''} loading="${loading}" decoding="async">`
const header=(title,lines)=>`<div class="section-copy"><h2>${escapeText(title)}</h2><div>${text(lines)}</div></div>`
const shot=(src,alt='')=>({src,alt})
const media=section=>section.items.flatMap(i=>i.carousel||[i]).filter(i=>i.src&&!i.scheme)
const copy=section=>section.items.filter(i=>i.text).map(i=>i.text)
function mosaic(scene,insert,question,flip,icon){
  return `<div class="mosaic${flip?' flip':''}">${scene}${insert}
    <div class="emphasis">${icon || (flip?'<div class="statusline" aria-hidden="true"><i></i><i></i><i></i></div>':'<span class="rings" aria-hidden="true"></span>')}
    <p>${escapeText(question)}</p></div></div>`
}
function operator(board){
  return `<figure class="shot portrait desk">
    ${image({src:'/presentation/assets/img/projects/eis-sob/operator.png',width:1672,height:941,alt:'Сотрудник службы безопасности за монитором'},'photo')}
    <span class="display">${image(board)}</span>
  </figure>`
}
function intro(p,story){
  const c=p.cover
  return `<section id="about">
    <figure class="belt" style="aspect-ratio:${c.width}/${c.height}">
      ${c.videoSrc?`<video src="${c.videoSrc}" poster="${c.src}" width="${c.width}" height="${c.height}" muted playsinline loop preload="metadata" tabindex="-1" aria-hidden="true"></video>`:''}
      ${image(c,c.videoSrc?'belt-poster':'static-cover','eager')}
      ${image(shot(base+'severstal-logo.svg','Северсталь'),'belt-logo','eager')}
    </figure>
    <div class="lead">
      <h2 id="case-intro-title">${escapeText(p.heading)}</h2>
      <div class="lead-content">${image(shot(story.lead,p.title))}<p>${escapeText(p.intro.join(' '))}</p></div>
    </div>
  </section>`
}
// Keep existing hash links while presenting process analysis before the interviews.
const researchOrder=[2,1,3,4]
function research(p,story){
  const sections=researchOrder.map((sourceIndex,index)=>{
    const section=p.sections[sourceIndex]
    return `<section class="research${index===0||index===2?' light':''}" id="research-${sourceIndex}">
      <h2>Этап ${index+1}: ${escapeText(section.title)}</h2>
      ${sourceIndex===1
        ?`<div class="interview-body"><figure>${image(story.interviewPhoto,'interview-photo')}</figure>
          <div>${text(copy(section))}</div></div>`
        :`<div>${text(copy(section))}</div>`}
      ${sourceIndex===4?'<div data-flow="journey"></div>':''}
    </section>`
  }).join('')
  return `<section class="problem-feature" id="problem" aria-labelledby="problem-title">
    <div class="problem-intro">
      <h2 id="problem-title">Проблема</h2>
      ${text(copy(p.sections[0]))}
    </div>
    <div data-flow="analysis"></div>
  </section>
  <section class="task-feature" id="task"><h2>Задача</h2><p class="task-introduction">${escapeText(story.task||p.task)}</p></section>
  ${sections}
  <section class="solution-feature" id="solution"><h2>Решение: ${story.solution}</h2>
    ${p.summary?text([p.summary]):''}${operator(p.introDemo)}
  </section>`
}
function desktop(item,index){
  const wide=index%2===1
  return `<figure class="shot scene computer${wide?' wide':''}">
    <div class="screen-shell">
      <span class="screen-stand" aria-hidden="true"></span>
      <span class="screen-side" aria-hidden="true"></span>
      <span class="screen-side right" aria-hidden="true"></span>
      ${image(item)}
    </div>
  </figure>`
}
function securityArt(story,index,images){
  const [main,question]=story.shots[index]
  const screen=images.find(i=>i.src.endsWith('/'+String(main).padStart(2,'0')+'.webp'))
  const frame=desktop(screen,index)
  if(index%2===1)return frame
  return mosaic(frame,component(index),question,index===2,questionIcon(index))
}
function stage(p,story,s,index){
  const kind=index===3||index===5?'dark':''
  const title='Этап '+(researchOrder.length+index+1)+': '+s.title.replace(/^Этап \d+[.:]\s*/,'')
  const images=media(s)
  const lines=copy(s)
  const art=securityArt(story,index,images)
  return `<section class="chapter ${kind}" id="step-${index+1}">${header(title,lines)}${art}</section>`
}
function outcome(p,story,metrics){
  const last=p.sections.at(-1)
  const lines=copy(last)
  return `<section class="chapter wrap" id="outcome">
    ${header('Результаты проекта',lines)}
    <div class="summary blue">${image(shot(story.result),'outcome-photo')}
    <h3>${escapeText(p.metricsTitle)}</h3><dl>${metrics}</dl></div>
  </section>`
}
function displayCase(p,story){
  document.body.dataset.project=id
  document.title=p.title+' — Игорь Попов'
  $('.case-return').href='/#'+id
  const facts=[['Период:',p.period],['Клиент:',p.client],['Роль:',p.role],['Компетенции:',p.skills?.join(' / ')],['Команда:',p.teamDescription],['Проблема:',p.problem]]
  $('[data-overview]').innerHTML=`<ul class="project-tags" lang="en">${p.tags.map(t=>'<li>'+escapeText(t)+'</li>').join('')}</ul>
    <h1 id="case-name">${escapeText(p.title)}</h1><p class="case-subtitle">${escapeText(p.subtitle)}</p>
    <dl class="case-facts">${facts.filter(f=>f[1]).map(pair).join('')}</dl>
    <section class="case-summary case-summary-card"><h2>Решение</h2><p>${escapeText(p.solution)}</p></section>`
  const metrics=p.metrics.map(pair).join('')
  $('.case-reading').insertAdjacentHTML('afterend',`<section class="case-metrics">
    <h2>${escapeText(p.metricsTitle)}</h2><dl>${metrics}</dl>
    <button class="back-to-top case-back-to-top" type="button" aria-label="Вернуться к началу проекта" hidden></button></section>`)
  const stages=p.sections.filter(s=>/^Этап \d+/.test(s.title)||s.title==='Личные кабинеты')
  $('.case-article').innerHTML=intro(p,story)+research(p,story)+stages.map((s,i)=>stage(p,story,s,i)).join('')+outcome(p,story,metrics)
  for(const diagram of story.diagrams){
    $('[data-flow="'+diagram.arrangement+'"]').replaceWith(createProblemFlow(diagram))
  }
  placeSections()
}
function placeSections(){
  const compact=matchMedia('(max-width:1000px), (max-height:680px), (max-width:1150px) and (max-height:760px)')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const layout=$('.case-layout'),sidebar=$('.case-sidebar'),reading=$('.case-reading'),jump=$('.case-back-to-top')
  const cover=$('.belt'),lead=$('.lead'),article=$('#about')
  const video=$('.belt video')
  function play(){
    if(!video)return
    if(reduce.matches||document.hidden)video.pause()
    else video.play().catch(()=>{})
  }
  function place(){
    const target=compact.matches?layout:article
    if(cover.parentElement!==target){
      if(target.moveBefore)target.moveBefore(cover,target.firstElementChild)
      else target.prepend(cover)
      cover.after(lead)
      if(compact.matches)layout.append(sidebar)
      else reading.before(sidebar)
    }
    play()
  }
  place()
  compact.addEventListener('change',place)
  reduce.addEventListener('change',play)
  document.addEventListener('visibilitychange',play)
  const showTop=()=>{jump.hidden=window.scrollY<=1 && reading.scrollTop<=1}
  for(const node of [window,reading])node.addEventListener('scroll',showTop,{passive:true})
  jump.onclick=()=>{
    const behavior=reduce.matches?'instant':'smooth'
    for(const node of [reading,window])node.scrollTo({top:0,behavior})
  }
  window.addEventListener('wheel',e=>{
    if(compact.matches||reading.contains(e.target)||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
    if(sidebar.contains(e.target)&&sidebar.scrollHeight>sidebar.clientHeight)return
    reading.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?reading.clientHeight:1)
  },{passive:true})
  if(location.hash) document.fonts.ready.then(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}))
}
displayCase(project,eis)

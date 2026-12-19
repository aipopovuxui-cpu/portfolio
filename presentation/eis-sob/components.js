// Standalone interface illustrations. All text is rendered at the display resolution.
const briefcase='<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M2 5h14v10H2zM6 5V3h6v2M2 8l7 3 7-3M9 9v3"/></svg>'
const portfolios=[9,2,0].map((n,i)=>`<div class="w-row">${briefcase}<div>Портфель ${i+1} <span class="w-count">${n}</span><small>Свеза${i?' '+i:''}</small></div><span class="w-code">IBSDUNICE ${i+1}</span><span class="w-arrow"></span></div>`).join('')
const person=(name,role)=>`<div class="w-row"><span class="w-avatar">${name.split(' ').slice(0,2).map(s=>s[0]).join('')}</span><div>${name}<small>${role}</small></div></div>`
const manager='Заместитель директора по обеспечению бизнеса'
const picker=`<div class="w-heading">Исполнитель</div><div class="w-field">Андрианов<span class="w-arrow"></span></div>
  ${person('Андрианов Антон Викторович',manager)}
  ${person('Андрианов Сергей Викторович','Помощник генерального директора')}`
const calendar=`<div class="w-heading">График времени<span>1–7 января</span></div>
  <div class="w-timeline">${[1,2,3,4,5,6,7].map(i=>'<span>'+i+'</span>').join('')}
  <div class="w-work">В работе</div><div class="w-created">Создана</div><div class="w-done">Завершена</div></div>`
const status=`<div class="w-heading">Согласование<span>02.01.2025</span></div>
  <div class="w-row">Изменение статуса активности А-123</div>
  <div class="w-row"><span class="w-count">А-15</span>Проверка информации о злоупотреблении</div>
  <div class="w-change"><span>Создано</span>→<span>В работе</span></div>`
const reviewers=`<div class="w-heading">Редактирование согласующих</div>
  ${person('Андрианов Алексей Владимирович',manager)}
  ${person('Петров Иван Иванович','Директор')}
  <div class="w-actions"><span>Отменить</span><span>Сохранить</span></div>`
const stats=`<div class="w-heading">Статусы моих задач<span>Все задачи →</span></div>
  <div class="w-stats"><div class="w-chart"><div>12<small>задач</small></div></div>
    <div>${[['Новые',3,25],['В работе',7,58],['На согласовании',2,17]].map(([label,count,percent])=>
      `<div class="w-row"><i></i>${label}<b>${count}</b><span>${percent}%</span></div>`).join('')}
    </div>
  </div>`
const cards=[portfolios,picker,calendar,status,reviewers,stats]
export const component=index=>`<div class="shot crop blue detail-card"><div class="widget">${cards[index]}</div></div>`

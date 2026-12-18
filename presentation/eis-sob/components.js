// Standalone interface illustrations. All text is rendered at the display resolution.
const glyphs=[
  // Portfolio search
  '<path d="M22 35H8a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3h29a3 3 0 0 1 3 3v6M16 12V8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v4M5 19l11 5h6"/><g stroke="currentColor"><circle cx="32" cy="31" r="7.5"/><path d="m37.5 36.5 6 6"/></g>',
  // Assignment
  '<circle cx="18" cy="16" r="8"/><path d="M5 39v-3a10 10 0 0 1 10-10h6a10 10 0 0 1 10 10v3z"/><path stroke="currentColor" d="M31 19h12m-5-5 5 5-5 5"/>',
  // Timeline
  '<rect x="5" y="9" width="38" height="32" rx="4"/><path d="M14 5v8m20-8v8M5 17h38"/><path stroke="currentColor" d="M12 23h10m-4 6h16m-7 6h10"/>',
  // Review pending
  '<path d="M19 36h-2l-9 6v-8a5 5 0 0 1-3-5V13a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v6M13 17h16m-16 7h8"/><g stroke="currentColor"><circle cx="34" cy="33" r="10"/><path d="M34 27v6l4 2"/></g>',
  // Approval
  '<path d="M24 42H10a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h17l10 10v7m-10-17v10h10M15 22h12m-12 7h6"/><path stroke="currentColor" d="m26 34 6 6 12-14"/>',
  // Dashboard
  '<path d="M5 25h6v15H5zm11-9h6v24h-6zm11 14h6v10h-6z"/><path stroke="currentColor" d="M32 5v10h10A10 10 0 0 0 32 5zM27 8a9 9 0 1 0 12 12H27z"/>'
]
export const questionIcon=index=>`<svg class="case-glyph" viewBox="0 0 48 48" width="46" height="46" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${glyphs[index]}</svg>`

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

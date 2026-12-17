export const caseMetricFields = [
  ['metric1Value', 'metric1Label'],
  ['metric2Value', 'metric2Label'],
  ['metric3Value', 'metric3Label'],
];
export const caseFields = ['title', 'category', 'subtitle', 'summary', 'details', 'period', 'client', 'role', 'team', 'task',
  'skills', 'src', 'alt', 'resultsTitle', ...caseMetricFields.flat()];
export const isCaseFile = name => /^case-[a-z0-9]+(?:-[a-z0-9]+)*\.html$/.test(name) && name.length <= 81;
export const caseMedia = value => typeof value === 'string' && /^(?:https?:\/\/[^/]|assets\/)/i.test(value) &&
  !/[\\\s]/.test(value) ? value : '';
const escape = (value = '') => value.replace(/[&<>"']/g, symbol => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[symbol]);

export function renderCase(shell, project, sourceShell) {
  if (sourceShell) {
    return sourceShell.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(project.title)} | Игорь Попов</title>`);
  }
  const { title, category, subtitle, summary, details, period, client, role, team, task, skills, src, alt, video } = project;
  const facts = [['category', 'Категория', category], ['period', 'Период', period], ['client', 'Заказчик', client],
    ['role', 'Роль', role]].filter(([, , value]) => value)
    .map(([key, label, value]) => `<div id="case-fact-${key}"><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('');
  const closingFacts = [['team', 'Команда', team], ['task', 'Задача', task]].filter(([, , value]) => value)
    .map(([key, label, value]) => `<div id="case-fact-${key}"><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('');
  const skillItems = (skills || '').split(/\r?\n/).map(skill => skill.trim()).filter(Boolean)
    .map(skill => `<li>${escape(skill)}</li>`).join('');
  const paragraphs = (details || '').split(/\r?\n/).map(paragraph => paragraph.trim()).filter(Boolean)
    .map(paragraph => `<p class="case-story__text">${escape(paragraph)}</p>`).join('');
  const cover = !caseMedia(src) ? '' : video
    ? `<figure id="case-cover" class="portfolio-case-video"><video src="${escape(src)}" controls playsinline preload="metadata"></video></figure>`
    : `<figure id="case-cover" class="case-photo"><img data-portfolio-src="${escape(src)}" alt="${escape(alt)}"></figure>`;
  const back = shell.match(/<a class="case-back"[\s\S]*?<\/a>/)?.[0];
  const metrics = caseMetricFields.map(([value, label], index) => project[value] && project[label]
    ? `<div id="case-metric-${index + 1}"><dt>${escape(project[label])}</dt><dd>${escape(project[value])}</dd></div>`
    : '').join('');
  const main = `
  <main class="case-layout">
    <div class="case-columns">
      <div class="case-sidebar" id="case-sidebar" tabindex="0">
        ${back || '<a class="case-back" href="/presentation/#projects-intro">Вернуться</a>'}
        <aside class="case-facts" aria-labelledby="case-title">
          <h1 id="case-title" class="case-title case-title--picker">${escape(title)}</h1>
          ${subtitle ? `<p class="case-subtitle" id="case-subtitle">${escape(subtitle)}</p>` : ''}
          <dl id="case-metadata" class="case-facts__list">${facts}${skillItems ? `<div id="case-fact-skills"><dt>Ключевые навыки</dt><dd><ul class="case-skills">${skillItems}</ul></dd></div>` : ''}${closingFacts}</dl>
        </aside>
      </div>
      <article class="case-story" id="case-story" aria-labelledby="case-story-title">
        ${cover}
        <div class="case-story__intro" id="case-summary">
          <h2 id="case-story-title" class="showcase__case-title">${escape(title)}</h2>
          ${summary ? `<p class="case-story__text">${escape(summary)}</p>` : ''}
        </div>
        <div class="portfolio-case-details" id="case-details">${paragraphs}</div>
      </article>
      <div class="case-rail">
        ${metrics ? `<aside class="case-results" id="case-results" aria-labelledby="case-results-title">
          <h2 class="case-results__title" id="case-results-title">${escape(project.resultsTitle || 'Показатели после запуска проекта')}</h2>
          <dl class="case-results__grid">${metrics}</dl>
        </aside>` : ''}
        <span class="case-mark" role="presentation"></span>
      </div>
    </div>
  </main>`;
  return shell
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(title)} | Игорь Попов</title>`)
    .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${escape(summary || title)}">`)
    .replace(/<main class="case-layout">[\s\S]*?<\/main>/, () => main);
}

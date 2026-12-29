import {snapshot} from './gate.js?v=6'
export const team=snapshot.staff
export const stages=['Потенциальный','Написал','Переговоры','Клиент','Архив']
export const phases=['Идея','Предложение','В работе','Сдан','Архив']
export const labels={draft:'Запланировано',running:'В работе',review:'На проверке',done:'Принято',error:'Нужен повтор',cancel:'Отменено'}
export const portfolio={
 'D-Freight':['d-freight','Контейнерные перевозки, кабинеты оператора и клиента. После запуска веб-MVP время оформления заявки сократилось вдвое. Мобильный интерфейс подготовлен и протестирован.'],
 'Finance':['finance-delivery-central','Бюджет, расходы и прогноз в модуле финансового контроля Delivery Central.'],
 'Radar':['radar-design-system','Аудит и внедрение дизайн-системы с семантическими токенами, Figma и Storybook.'],
 'Prism':['prism','Сценарии оценки сотрудников и логика условных вопросов.'],
 'Автотехнолог':['autotechnolog','Каталог моделей и настройка цепочек технологических расчётов.'],
 'ЕИС СОБ':['eis-sob','Регистрация и разбор инцидента с учётом ролей.'],
 'ВТБ':['vtb','Общие сценарии устройств самообслуживания с разными способами ввода.']
}
export const caseURL=k=>portfolio[k]?'https://popovdesigner.ru/presentation/'+portfolio[k][0]+'/':'https://popovdesigner.ru/'
export const today=()=>new Date().toLocaleDateString('sv-SE')
export function shift(day,n){const d=new Date(day+'T12:00:00'); d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')}
export const paid=(db,id)=>db.payments.filter(p=>p.project===id&&!p.void).reduce((a,p)=>a+p.amount,0)
export const balance=(db,p)=>['В работе','Сдан'].includes(p.stage)?Math.max(0,p.price-paid(db,p.id)):0

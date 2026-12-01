import {dayKey,photoDay,recentDays,dailySummary} from './daily.js';
import {escapeHTML as e,dateLabel} from './store.js';

export function skinStories(photos,records,{art,icon},now=new Date()) {
 const daily=dailySummary(photos,records,now),today=dayKey(now);
 return `<section class="skin-stories" aria-label="Your private Skin Stories"><div class="stories-heading"><h2>Skin Stories</h2><button class="small-link" data-action="stories-journal">My photos</button></div><div class="stories-track">${recentDays(7,now).reverse().map(day=>{
  const photo=photos.find(p=>p.type==='skin'&&photoDay(p)===day),isToday=day===today,complete=daily.days.has(day);
  const label=isToday?'Today':new Date(day+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'});
  return `<button class="skin-story ${isToday?'story-today':''} ${complete?'story-saved':''}" ${photo?`data-action="view-photo" data-id="${e(photo.id)}"`:isToday?'data-action="daily-photo"':'disabled'} aria-label="${isToday?'Today':dateLabel(day+'T12:00:00')}, ${complete?'skin check-in saved':'no skin photo'}"><span class="skin-story-ring"><span class="skin-story-picture">${photo?`<img src="${photo.data}" alt="Private skin photo from ${dateLabel(photo.date)}">`:isToday?art('camera'):complete?icon('check'):'<span class="story-placeholder"></span>'}</span>${isToday&&!complete?`<span class="story-add">${icon('plus')}</span>`:complete?`<span class="story-tick">${icon('check')}</span>`:''}</span><strong>${label}</strong><small>${complete?'Saved':isToday?'Add photo':'—'}</small></button>`;
 }).join('')}</div></section>`;
}

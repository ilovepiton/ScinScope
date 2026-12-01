export const dayKey = (date = new Date()) => {
 const d = new Date(date);
 return Number.isNaN(+d) ? '' : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
export function validDay(value) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
 return dayKey(new Date(`${value}T12:00:00`)) === value;
}
export function shiftDay(day, amount) {
 const date = new Date(`${day}T12:00:00`);
 date.setDate(date.getDate()+amount);
 return dayKey(date);
}
export const recentDays = (count=7, date=new Date()) => Array.from({length:count},(_,i)=>shiftDay(dayKey(date),i-count+1));
export const preferences = state => ({reminderEnabled:true,reminderTime:'09:00',notifications:false,theme:'light',reducedMotion:false,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,...state.preferences});
export const photoDay = photo => validDay(photo.localDay) ? photo.localDay : dayKey(photo.date);
export function checkinRecords(photos=[], records=[], now=new Date()) {
 const days=new Map(), today=dayKey(now);
 for(const item of records) if(validDay(item.day)&&item.day<=today&&typeof item.photoId==='string'&&Number.isFinite(Date.parse(item.date))) days.set(item.day,{day:item.day,photoId:item.photoId,date:item.date});
 for(const photo of photos) {
  if(photo.type!=='skin'||!photo.data||!Number.isFinite(Date.parse(photo.date)))continue;
  const day=photoDay(photo);
  if(validDay(day)&&day<=today)days.set(day,{day,photoId:photo.id,date:photo.date});
 }
 return [...days.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
export function dailySummary(photos=[],records=[],now=new Date()) {
 const entries=checkinRecords(photos,records,now),days=new Set(entries.map(r=>r.day)),today=dayKey(now);
 let cursor=days.has(today)?today:shiftDay(today,-1),current=0,longest=0,run=0,last='';
 while(days.has(cursor)){current++;cursor=shiftDay(cursor,-1);}
 for(const {day} of entries){run=last&&shiftDay(last,1)===day?run+1:1;longest=Math.max(longest,run);last=day;}
 return {entries,days,today,complete:days.has(today),current,longest,total:entries.length};
}
export function participation(state,photos,now=new Date()) {
 return Object.values(state.tests||{}).filter(t=>t.completedAt).length*10+dailySummary(photos,state.checkins,now).total*5;
}
export function greeting(date=new Date()) {
 const hour=date.getHours();return hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
}

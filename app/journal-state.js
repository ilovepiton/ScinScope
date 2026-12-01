import {checkinRecords} from './daily.js';

export function mergeJournalState(local,remote) {
 if(!remote)return local;
 const tests={...remote.tests};
 for(const [id,test] of Object.entries(local.tests||{})) {
  if(!tests[id]||Date.parse(test.completedAt)>=Date.parse(tests[id].completedAt))tests[id]=test;
 }
 const activity=new Map();
 for(const item of [...(remote.activity||[]),...(local.activity||[])])activity.set([item.type,item.testId,item.date].join(':'),item);
 return {...local,profile:{...local.profile,...remote.profile,avatar:local.profile.avatar},tests,
  activity:[...activity.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(-1000),
  checkins:checkinRecords([],[...(local.checkins||[]),...(remote.checkins||[])]),
  preferences:{...remote.preferences,...local.preferences}};
}

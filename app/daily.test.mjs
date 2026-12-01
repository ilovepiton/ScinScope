import test from 'node:test';
import assert from 'node:assert/strict';
import {dayKey,shiftDay,dailySummary,checkinRecords} from './daily.js';
import {createDailyController} from './daily-controller.js';
test('calendar arithmetic crosses month and DST boundaries without UTC dates',()=>{
 assert.equal(shiftDay('2026-03-29',1),'2026-03-30');assert.equal(shiftDay('2026-03-01',-1),'2026-02-28');
 assert.equal(dayKey(new Date(2026,0,1,0,1)),'2026-01-01');
});
test('only saved skin images count, once per local day',()=>{
 const now=new Date(2026,11,1,15),date=now.toISOString();
 const photos=[{id:'a',type:'skin',date,data:'image'},{id:'b',type:'skin',date,data:'image'},{id:'c',type:'product',date,data:'image'},{id:'d',type:'skin',date}];
 assert.equal(dailySummary(photos,[],now).total,1);
 assert.equal(dailySummary(photos.slice(2),[],now).complete,false);
});
test('streak uses daily photos, accepts yesterday, and tracks longest',()=>{
 const records=['2026-11-25','2026-11-26','2026-11-27','2026-11-30'].map(day=>({day,photoId:day,date:day+'T12:00:00Z'}));
 const stats=dailySummary([],records,new Date(2026,11,1));assert.equal(stats.current,1);assert.equal(stats.longest,3);
 assert.equal(checkinRecords([],[{day:'2026-02-31',photoId:'x',date:'bad'}]).length,0);
});
test('reminder persists five minutes, never opens camera, and respects completion',()=>{
 let state={},time=+new Date(2026,11,1,12),prompts=0,complete=false;
 const options={getState:()=>state,isComplete:()=>complete,save(){},onPrompt(){prompts++;},now:()=>time,setTimer:()=>1,clearTimer(){}};
 let controller=createDailyController(options);controller.start();controller.check();assert.equal(prompts,1);
 controller.snooze();assert.equal(state.daily.remindAt,time+300000);controller.stop();
 time+=300001;controller=createDailyController(options);controller.start();assert.equal(prompts,2);
 controller.snooze();complete=true;controller.check();assert.equal(state.daily.remindAt,null);assert.equal(prompts,2);
});
test('a background new-day prompt waits for preferred time; opening the app does not',()=>{
 let state={preferences:{reminderTime:'18:00'},daily:{promptedDay:'2026-11-30'}},time=+new Date(2026,11,1,8),prompts=0;
 const controller=createDailyController({getState:()=>state,isComplete:()=>false,save(){},onPrompt(){prompts++;},now:()=>time,setTimer:()=>1,clearTimer(){}});
 controller.start();assert.equal(prompts,1);state.daily.promptedDay='2026-11-30';controller.check();assert.equal(prompts,1);
 time=+new Date(2026,11,1,18);controller.check();assert.equal(prompts,2);
});
test('a pending reminder waits behind a camera or dialog without losing its deadline',()=>{
 let state={},time=+new Date(2026,11,1,12),available=true,prompts=0;
 const controller=createDailyController({getState:()=>state,isComplete:()=>false,save(){},onPrompt(){prompts++;},canPrompt:()=>available,now:()=>time,setTimer:()=>1,clearTimer(){}});
 controller.start();controller.snooze();available=false;time+=300001;controller.check();assert.equal(prompts,1);assert.ok(state.daily.remindAt);
 available=true;controller.check();assert.equal(prompts,2);assert.equal(state.daily.remindAt,null);
});

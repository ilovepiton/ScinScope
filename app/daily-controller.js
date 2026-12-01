import {dayKey,preferences} from './daily.js';

export function createDailyController({getState,isComplete,save,onPrompt,canPrompt=()=>true,notify=()=>{},now=()=>Date.now(),setTimer=setTimeout,clearTimer=clearTimeout}) {
 let timer,stopped=true;
 function check({entry=false}={}) {
  if(stopped)return;
  clearTimer(timer);
  const state=getState(),daily=state.daily||={},prefs=preferences(state),time=now(),today=dayKey(new Date(time));
  if(isComplete()) {
   if(daily.remindAt){state.daily={...daily,remindAt:null};save();}
  } else {
   const due=Number.isFinite(daily.remindAt)&&daily.remindAt<=time;
   const currentTime=new Date(time).toTimeString().slice(0,5);
   if(prefs.reminderEnabled&&(due||(daily.promptedDay!==today&&(entry||currentTime>=prefs.reminderTime)))) {
    if(canPrompt()) {
     state.daily={...daily,promptedDay:today,remindAt:null};save();onPrompt();
    } else if(due&&prefs.notifications&&daily.notifiedFor!==daily.remindAt) {
     notify();state.daily={...daily,notifiedFor:daily.remindAt};save();
    }
   }
  }
  const due=getState().daily?.remindAt;
  timer=setTimer(check,due>time?Math.min(60000,due-time):60000);
 }
 return {
  start(){stopped=false;check({entry:true});},check,
  snooze(){const state=getState();state.daily={...state.daily,promptedDay:dayKey(new Date(now())),remindAt:now()+300000};save();check();},
  dismiss(){const state=getState();state.daily={...state.daily,promptedDay:dayKey(new Date(now())),remindAt:null};save();},
  stop(){stopped=true;clearTimer(timer);}
 };
}

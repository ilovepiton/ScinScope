import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeJournalState} from '../app/journal-state.js';
test('sync retains unsynced local answers, private avatar, preferences and check-ins',()=>{
 const a={type:'test',testId:'skin',date:'2026-11-30T12:00:00Z'};
 const local={profile:{name:'Alice',avatar:'PRIVATE IMAGE'},tests:{skin:{answers:[1,1,1],completedAt:a.date}},activity:[a],preferences:{theme:'dark'},checkins:[{day:'2026-11-30',photoId:'one',date:a.date}],introSeen:true};
 const merged=mergeJournalState(local,{profile:{name:'Alice remote'},tests:{pores:{answers:[0,0,0],completedAt:a.date}},activity:[a],preferences:{theme:'light'},checkins:[]});
 assert.deepEqual(Object.keys(merged.tests).sort(),['pores','skin']);assert.equal(merged.profile.avatar,'PRIVATE IMAGE');assert.equal(merged.preferences.theme,'dark');assert.equal(merged.checkins.length,1);assert.equal(merged.activity.length,1);assert.equal(merged.introSeen,true);
});

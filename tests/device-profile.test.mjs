import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../app/store.js';
import {prepareDeviceProfile,deviceLeaderboardEntry} from '../app/device-profile.js';

test('a new device account gets a stable identity without a fabricated server session',()=>{
 const initial=fresh(),profile=prepareDeviceProfile(initial,{makeId:()=> 'local-test-id'});
 assert.equal(profile.profile.name,'Skin Explorer');assert.equal(profile.profile.localId,'local-test-id');
 assert.equal(initial.profile.name,'Guest');assert.equal(initial.profile.localId,undefined);
 assert.equal(profile.session,undefined);assert.equal(profile.token,undefined);assert.equal(profile.email_verified,undefined);
 assert.deepEqual(profile.profile.privacy,{publicRank:false,shareStats:false,shareActivity:false});
 const restored=prepareDeviceProfile(JSON.parse(JSON.stringify(profile)),{makeId:()=>{throw new Error('Identity was recreated');}});
 assert.equal(restored.profile.localId,'local-test-id');
});
test('migration retains the existing name, avatar, answers, activity and intro state',()=>{
 const initial=fresh();initial.profile.name='Klim';initial.profile.avatar='data:image/jpeg;base64,test';
 initial.tests.skin={answers:[0,1,2],completedAt:'2026-11-29T12:00:00Z'};
 initial.activity=[{type:'test',testId:'skin',date:'2026-11-29T12:00:00Z'}];initial.introSeen=true;initial.welcomeVersion=4;
 const migrated=prepareDeviceProfile(initial,{makeId:()=> 'preserved-id'});
 assert.equal(migrated.profile.name,'Klim');assert.equal(migrated.profile.avatar,initial.profile.avatar);
 assert.equal(migrated.tests,initial.tests);assert.equal(migrated.activity,initial.activity);
 assert.equal(migrated.introSeen,true);assert.equal(migrated.welcomeVersion,4);
});
test('the local leaderboard uses this profile and actual completed check-in points',()=>{
 const state=prepareDeviceProfile(fresh(),{makeId:()=> 'this-device'});
 assert.deepEqual(deviceLeaderboardEntry(state,'all'),{id:'device:this-device',name:'Skin Explorer',avatar:'',score:0,local:true});
 state.activity=[{type:'test',testId:'skin',date:'2026-11-29T12:00:00Z'},{type:'test',testId:'skin',date:'2026-11-29T13:00:00Z'},{type:'test',testId:'pores',date:'2026-11-29T14:00:00Z'},{type:'photo',date:'2026-11-29T15:00:00Z'}];
 assert.equal(deviceLeaderboardEntry(state,'all').score,20);
});

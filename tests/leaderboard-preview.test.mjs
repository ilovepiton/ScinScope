import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../app/store.js';
import {prepareDeviceProfile} from '../app/device-profile.js';
import {previewLeaderboard} from '../app/leaderboard-preview.js';

const state=()=>prepareDeviceProfile(fresh(),{makeId:()=> 'preview-owner'});
test('the preview has twelve clearly marked fictional players and the actual local owner',()=>{
 const source=state(),before=JSON.stringify(source),rows=previewLeaderboard(source);
 assert.equal(rows.length,13);assert.equal(new Set(rows.map(p=>p.id)).size,13);
 assert.equal(rows.filter(p=>p.demo===true).length,12);assert.equal(rows.filter(p=>p.local).length,1);
 assert.ok(rows.filter(p=>p.demo).every(p=>p.id.startsWith('demo:')));
 const self=rows.find(p=>p.local);assert.equal(self.id,'device:preview-owner');assert.equal(self.score,0);assert.equal(self.demo,undefined);
 assert.equal(JSON.stringify(source),before);
});
test('periods change only fixture scores while the owner score uses real local activity',()=>{
 const source=state();source.activity=[{type:'test',testId:'skin',date:new Date().toISOString()}];
 const week=previewLeaderboard(source,'week'),month=previewLeaderboard(source,'month'),all=previewLeaderboard(source,'all');
 assert.equal(week.find(p=>p.local).score,10);assert.equal(month.find(p=>p.local).score,10);assert.equal(all.find(p=>p.local).score,10);
 assert.equal(week.find(p=>p.name==='Sofia').score,100);assert.equal(month.find(p=>p.name==='Sofia').score,300);
 assert.equal(all.find(p=>p.name==='Sofia').score,1240);
 for(const rows of [week,month,all])assert.ok(rows.every((r,i)=>!i||rows[i-1].score>=r.score));
});
test('rank order is stable, and real progress can move the owner up',()=>{
 const source=state();source.activity=Array.from({length:10},(_,i)=>({type:'test',testId:'test'+i,date:new Date().toISOString()}));
 const rows=previewLeaderboard(source,'week');assert.equal(rows[0].local,true);assert.equal(rows[0].score,100);
 assert.deepEqual(rows,previewLeaderboard(source,'week'));
});

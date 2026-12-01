import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createJourneyRouter} from '../server/skinscope-server/journey.js';
import {deleteAccountData} from '../server/skinscope-server/account-data.js';

function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE users(id TEXT PRIMARY KEY,name TEXT,email TEXT,verified INTEGER,avatar_data_url TEXT);');
 for(const id of ['alice','bob','stranger'])db.prepare('INSERT INTO users VALUES(?,?,?,1,?)').run(id,id,id+'@private.test','');
 const router=createJourneyRouter({db,getAuthUser:req=>req.user?db.prepare('SELECT * FROM users WHERE id=?').get(req.user):null,readJson:async req=>req.body,jsonResponse:(_req,res,status,data)=>Object.assign(res,{status,data})});
 const call=async(user,path,method='GET',body={})=>{const res={};await router({user,method,body},res,new URL('http://test/api/journey'+path));return res;};
 const save=(user,privacy={})=>call(user,'/journal','PUT',{profile:{name:user,bio:'Hello',privacy},tests:{skin:{answers:[0,1,2],completedAt:'2099-01-01T00:00:00.000Z'}},activity:[{type:'test',testId:'skin',date:'2099-01-01T00:00:00.000Z'}]});
 return {db,call,save};
}
test('journey API requires authentication',async()=>{const {db,call}=setup();assert.equal((await call(null,'/journal')).status,401);db.close();});
test('journal saves only valid tests and uses server completion times',async()=>{const {db,call,save}=setup();await save('alice');let j=(await call('alice','/journal')).data.journal;assert.equal(j.tests.skin.answers.length,3);assert.notEqual(j.tests.skin.completedAt.slice(0,4),'2099');assert.equal(j.activity.length,1);await save('alice');j=(await call('alice','/journal')).data.journal;assert.equal(j.activity.length,1);assert.equal((await call('bob','/journal')).data.journal,null);db.close();});
test('strangers see public profile, never email, answers, stats or activity',async()=>{const {db,call,save}=setup();await save('alice',{shareStats:true,shareActivity:true});const data=(await call('stranger','/people/alice')).data;assert.equal(data.person.name,'alice');assert.equal(data.person.email,undefined);assert.equal(data.tests,undefined);assert.equal(data.stats,undefined);assert.equal(data.activity,undefined);db.close();});
test('friend request can only be accepted by recipient',async()=>{const {db,call}=setup();await call('alice','/friends','POST',{personId:'bob'});await call('stranger','/friends/respond','POST',{personId:'alice',accept:true});assert.equal((await call('alice','/people/bob')).data.isFriend,false);await call('bob','/friends/respond','POST',{personId:'alice',accept:true});assert.equal((await call('alice','/people/bob')).data.isFriend,true);db.close();});
test('accepted friends still need explicit sharing; removal revokes access',async()=>{const {db,call,save}=setup();await save('alice');await call('alice','/friends','POST',{personId:'bob'});await call('bob','/friends/respond','POST',{personId:'alice',accept:true});assert.equal((await call('bob','/people/alice')).data.stats,undefined);await save('alice',{shareStats:true,shareActivity:true});const shared=(await call('bob','/people/alice')).data;assert.equal(shared.stats.tests,1);assert.equal(shared.activity[0].testId,'skin');assert.equal(shared.activity[0].answers,undefined);assert.equal(shared.photos,undefined);assert.equal((await call('stranger','/people/alice')).data.stats,undefined);await call('bob','/friends','DELETE',{personId:'alice'});assert.equal((await call('bob','/people/alice')).data.stats,undefined);db.close();});
test('leaderboard is opt-in, uses check-ins, never private skin data',async()=>{const {db,call,save}=setup();await save('alice');assert.equal((await call('bob','/leaderboard?period=all')).data.people.length,0);await save('alice',{publicRank:true});const people=(await call('bob','/leaderboard?period=week')).data.people;assert.equal(people[0].score,10);assert.deepEqual(Object.keys(people[0]).sort(),['avatar','id','name','score']);await save('alice',{publicRank:false});assert.equal((await call('bob','/leaderboard?period=all')).data.people.length,0);db.close();});
test('search never exposes emails or detailed results',async()=>{const {db,call,save}=setup();await save('alice');const people=(await call('bob','/search?q=ali')).data.people;assert.equal(people[0].id,'alice');assert.deepEqual(Object.keys(people[0]).sort(),['avatar','id','name']);db.close();});
test('group membership is enforced, and leaving revokes group access',async()=>{const {db,call}=setup();const g=(await call('alice','/groups','POST',{name:'Care club'})).data;assert.equal((await call('bob','/groups/'+g.id)).status,403);await call('bob','/groups/join','POST',{code:g.code});assert.equal((await call('bob','/groups/'+g.id)).data.people.length,2);assert.equal((await call('stranger','/groups/'+g.id)).status,403);assert.equal((await call('bob','/people/alice')).data.isFriend,false);await call('bob','/groups/leave','POST',{groupId:g.id});assert.equal((await call('bob','/groups/'+g.id)).status,403);db.close();});

test('check-in metadata is owner-scoped, deduplicated and never shares photo identifiers',async()=>{
 const {db,call}=setup(),date=new Date().toISOString(),day=date.slice(0,10);
 await call('alice','/journal','PUT',{user_id:'bob',profile:{name:'Alice',privacy:{publicRank:true,shareActivity:true}},checkins:[{day,date,photoId:'photo-one',data:'PRIVATE IMAGE'},{day,date,photoId:'photo-two'},{day:'2026-02-31',date,photoId:'bad'},{day:'2099-01-01',date,photoId:'future'}]});
 const journal=(await call('alice','/journal')).data.journal;assert.equal(journal.checkins.length,1);assert.equal(journal.checkins[0].data,undefined);assert.equal((await call('bob','/journal')).data.journal,null);
 assert.equal((await call('bob','/leaderboard?period=all')).data.people[0].score,5);
 await call('alice','/friends','POST',{personId:'bob'});await call('bob','/friends/respond','POST',{personId:'alice',accept:true});
 const shared=(await call('bob','/people/alice')).data;assert.deepEqual(Object.keys(shared.activity[0]).sort(),['date','type']);assert.equal(shared.activity[0].type,'photo-checkin');assert.equal(shared.checkins,undefined);db.close();
});
test('friends list and private bio require acceptance and explicit list sharing',async()=>{
 const {db,call}=setup();await call('alice','/journal','PUT',{profile:{name:'Alice',bio:'Private bio',privacy:{shareFriendsList:true,profileVisibility:'friends'}}});
 assert.equal((await call('stranger','/people/alice')).data.person.bio,'');assert.equal((await call('stranger','/people/alice')).data.friends,undefined);
 await call('alice','/friends','POST',{personId:'bob'});assert.equal((await call('bob','/people/alice')).data.friends,undefined);
 await call('bob','/friends/respond','POST',{personId:'alice',accept:true});const shared=(await call('bob','/people/alice')).data;assert.equal(shared.person.bio,'Private bio');assert.equal(shared.friends.length,1);assert.deepEqual(Object.keys(shared.friends[0]).sort(),['avatar','id','name']);
 await call('bob','/friends','DELETE',{personId:'alice'});assert.equal((await call('bob','/people/alice')).data.friends,undefined);db.close();
});
test('group membership does not expose a private bio, friends, activity or results',async()=>{
 const {db,call,save}=setup();await save('alice',{shareStats:true,shareFriendsList:true,shareActivity:true});const g=(await call('alice','/groups','POST',{name:'Care'})).data;
 await call('bob','/groups/join','POST',{code:g.code});assert.equal((await call('bob','/groups/'+g.id)).data.people.find(p=>p.id==='alice').bio,'');
 const p=(await call('bob','/people/alice')).data;for(const key of ['stats','friends','activity','photos','tests','groups'])assert.equal(p[key],undefined);db.close();
});
test('additive journal migration retains existing answers and validates preferences',async()=>{
 const {db,call,save}=setup();await save('alice');await call('alice','/journal','PUT',{profile:{name:'Alice'},preferences:{theme:'bad',reminderTime:'99:99',notifications:true},checkins:'bad'});
 const journal=(await call('alice','/journal')).data.journal;assert.equal(journal.tests.skin.answers.length,3);assert.equal(journal.preferences.theme,'light');assert.equal(journal.preferences.reminderTime,'09:00');assert.deepEqual(journal.checkins,[]);db.close();
});
test('account data deletion is atomic and preserves another member’s shared group',async()=>{
 const {db,call,save}=setup();db.exec('PRAGMA foreign_keys=ON; CREATE TABLE email_codes(email TEXT PRIMARY KEY);');await save('alice');const group=(await call('alice','/groups','POST',{name:'Care'})).data;await call('bob','/groups/join','POST',{code:group.code});
 db.prepare('INSERT INTO email_codes VALUES(?)').run('alice@private.test');deleteAccountData(db,{id:'alice',email:'alice@private.test'});
 assert.equal(db.prepare('SELECT * FROM users WHERE id=?').get('alice'),undefined);assert.equal(db.prepare('SELECT * FROM journey_journals WHERE user_id=?').get('alice'),undefined);assert.equal(db.prepare('SELECT created_by FROM journey_groups WHERE id=?').get(group.id).created_by,'bob');assert.equal((await call('bob','/groups/'+group.id)).data.people.length,1);db.close();
});

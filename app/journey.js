import {icon,art,courseFigure,avatarArt} from './reference-art.js?v=companion-20261201';
import {createCamera,cameraErrorMessage} from './camera.js?v=sharp-camera-20261111';
import {createWelcome} from './welcome.js?v=ref-20261111';
import {coreCompleted,isCourseLocked,dailyGoalCount} from './course-state.js';
import {modules,navItems} from './data.js';
import {prepareDeviceProfile} from './device-profile.js?v=characters-20261130';
import {companionViews} from './companion-views.js?v=companion-20261201';
import {dayKey,photoDay,dailySummary,checkinRecords,preferences} from './daily.js';
import {createDailyController} from './daily-controller.js';
import {mergeJournalState} from './journal-state.js';
import {escapeHTML as e,loadState,saveState,streak,periodScore,dateLabel,photosFor,putPhoto,deletePhoto,imageData} from './store.js';

const $=s=>document.querySelector(s),api=window.SkinScopeApi;
let owner='guest',state=loadState(owner),photos=[],session=null,photoDraft=null,photoStep='type',analysisType='skin';
let testDraft=null,progressTab='overview',rankPeriod='week',social=null,ranking=[],friendsTab='friends',busy=false,toastTimer;
let cameraRequest=0,cameraBusy=false,cameraHelpTimer;
let journalView='calendar',photoFilter='all',calendarOffset=0,socialError='';
const camera=createCamera({onEnded(){showCameraError({name:'NotReadableError'});}});
const completed=()=>modules.filter(m=>state.tests[m.id]?.completedAt);
const current=()=>location.hash.slice(2).split('/').filter(Boolean);
const go=path=>{if(location.hash==='#/'+path)render();else location.hash='/'+path;};
const persist=()=>{saveState(owner,state);scheduleSync();};
const button=(label,action,cls='primary',extra='')=>`<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
const heading=(title,sub='',back='')=>`<div class="page-heading ${back?'has-back':''}">${back?`<button class="heading-back" data-go="${back}" aria-label="Back">${icon('back')}</button>`:''}<div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div></div>`;
const bar=(n,total=10,label='Completed tests')=>`<div class="bar" role="progressbar" aria-label="${label}" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${Math.max(0,Math.min(100,n/total*100))}%"></span></div>`;
const empty=(type,title,copy,cta='')=>`<div class="empty-state">${art(type)}<h2>${title}</h2><p>${copy}</p>${cta}</div>`;
const avatar=(profile=state.profile,cls='avatar')=>profile.avatar?`<img class="${cls}" src="${e(profile.avatar)}" alt="${e(profile.name)}" referrerpolicy="no-referrer">`:`<span class="${cls==='avatar'?'avatar-placeholder':'friend-avatar'}" aria-hidden="true">${profile.demo?avatarArt(profile.avatarKey):cls==='avatar'||profile.local||profile.localId?avatarArt(0):e(profile.name?.trim().slice(0,1).toUpperCase()||'S')}</span>`;
const rank=()=>social?.rank||null;
const dailyStats=()=>dailySummary(photos,state.checkins);
function views(){return companionViews({state,photos,modules,art,icon,button,heading,bar,avatar,session,rank,courses,photoDraft,photoStep,analysisType,busy,progressTab,journalView,photoFilter,calendarOffset,recentTests,pendingTests});}
function applyPreferences(){const prefs=preferences(state);document.documentElement.dataset.theme=prefs.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):prefs.theme;document.documentElement.dataset.reducedMotion=String(prefs.reducedMotion);}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3400);}
function dialog(html){$('#dialogBody').innerHTML=html;$('#messageDialog').showModal();}
function closeDialog(){$('#messageDialog').close();}
function renderHeader(){
 const items=[['flame',dailyStats().current,'Daily photo streak'],['crown',rank()??'—','Current rank'],['phone',photos.length,'Saved photos']];
 $('#headerMetrics').innerHTML=items.map(([type,value,label])=>`<button class="metric" data-go="${type==='crown'?'leaderboard':type==='phone'?'profile/photos':'profile/stats'}" title="${label}" aria-label="${label}: ${value}">${art(type)}<span>${value}</span></button>`).join('');
 const section=current()[0]||'home';
 $('.header-context').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 const nav=navItems.map(([id,label])=>`<a class="nav-link ${section===id?'active':''}" href="#/${id}" ${section===id?'aria-current="page"':''}>${icon(id)}<span>${label}</span></a>`).join('');
 $('#desktopLinks').innerHTML=nav;$('#bottomNav').innerHTML=nav;
}
function renderContext(){const home=current()[0]==='home'&&!current()[1];$('#contextPanel').hidden=!home;$('#contextPanel').innerHTML=home?views().context():'';}
function courses(){
 const descriptions=['Find out your<br>skin type','What is your<br>main concern?','How often do<br>you get breakouts?','How does your skin<br>feel right now?','Do you notice<br>visible pores?','What is your<br>skin tone?','Do you spend a lot<br>of time in the sun?','What products<br>do you use regularly?','Do you have<br>any sensitivities?','What is your skin<br>goal?'];
 return `<div class="course-grid">${modules.map((m,i)=>{const done=!!state.tests[m.id]?.completedAt,locked=isCourseLocked(m.id,state.tests);return `<button class="course ${locked?'is-locked':''}" ${locked?'data-action="locked-course"':`data-go="home/test/${m.id}"`} aria-label="${e(m.name)}, ${locked?'locked, complete the first eight tests':done?'completed, view or retake':'start test'}" ${locked?'aria-disabled="true"':''}><span class="course-ring ${done?'done':''}">${courseFigure(m.id,{unlocked:!locked})}${done?`<span class="course-check">${icon('check')}</span>`:''}</span><span class="course-name">${i+1}. ${m.name}</span><span class="course-state">${descriptions[i]}</span></button>`;}).join('')}</div>`;
}
function testView(id){
 const m=modules.find(x=>x.id===id);if(!m)return views().home();
 if(isCourseLocked(id,state.tests))return `<div class="empty-state">${art(m.id)}<h1>One step at a time</h1><p class="space-top">Complete the first 8 tests to unlock this check-in. ${coreCompleted(state.tests)}/8 complete.</p>${button('Back to Home','open-home')}</div>`;
 if(!testDraft||testDraft.id!==id)testDraft={id,index:0,answers:[],complete:false};
 if(testDraft.complete)return `<div class="success">${art('goal')}<span class="pill">${icon('check')} Test complete</span><h1 class="space-top">A little more you.</h1><p>Your ${m.name.toLowerCase()} answers are saved. Keep learning about your skin, one step at a time.</p>${button('Back to your journey','finish-test')}<button class="small-link full" data-action="view-answers" data-id="${m.id}">View my answers</button></div>`;
 const [question,choices]=m.questions[testDraft.index],selected=testDraft.answers[testDraft.index];
 const types={Oily:'oily',Dry:'dry',Combination:'combination',Normal:'normal'};
 return `<div class="test-top">${button(icon('close'),'exit-test','icon-button','aria-label="Close test"')}${bar(testDraft.index,m.questions.length)}<span class="counter">${testDraft.index+1} of ${m.questions.length}</span></div><div class="question-art">${art(m.id)}</div><h1 class="test-question">${e(question)}</h1><div class="answer-grid">${choices.map((c,i)=>`<button class="answer ${selected===i?'selected':''}" data-action="answer" data-index="${i}" aria-pressed="${selected===i}">${art(types[c]||m.id)}<span>${e(c)}</span>${selected===i?`<span class="choice-check">${icon('check')}</span>`:''}</button>`).join('')}</div><div class="question-footer">${button(testDraft.index===m.questions.length-1?'Finish test':'Continue','next-question','primary full',selected===undefined?'disabled':'')}${testDraft.index>0?button('Previous question','previous-question','small-link full'):''}<p>Your observations, not a medical diagnosis.</p></div>`;
}
function photoView(){return views().photo();}
function recentTests(){return completed().sort((a,b)=>state.tests[b.id].completedAt.localeCompare(state.tests[a.id].completedAt)).map(m=>`<button class="list-row" data-action="view-answers" data-id="${m.id}"><span class="list-art">${art(m.id)}</span><span class="list-text"><strong>${m.name}</strong><small>Completed ${dateLabel(state.tests[m.id].completedAt)}</small></span><span class="list-link">View</span>${icon('right')}</button>`).join('');}
function photoGrid(){return photos.length?`<div class="photo-grid">${photos.map(p=>`<button class="photo-item card" data-action="view-photo" data-id="${p.id}"><img src="${p.data}" alt="${p.type==='product'?'Product':'Skin'} journal photo from ${dateLabel(p.date)}" loading="lazy"><span class="photo-caption"><strong>${p.type==='product'?'Product':'My skin'}</strong><small>${dateLabel(p.date)} · Private</small></span></button>`).join('')}</div>`:empty('camera','Your story, in photos','Add your first photo to start your private journal.',button('Add a photo','open-photo'));}
function pendingTests(items=modules){return items.map(m=>`<button class="list-row" data-go="home/test/${m.id}"><span class="list-art">${art(m.id)}</span><span class="list-text"><strong>${m.name}</strong><small>Not started</small></span><span class="list-link">Start</span>${icon('right')}</button>`).join('');}
function progressView(){return views().progress();}
function leaderboardView(){
 return `${heading('Leaderboard','A little motivation. Never a measure of your skin.')}<div class="tabs" role="tablist" aria-label="Leaderboard period">${[['week','This Week'],['month','This Month'],['all','All Time']].map(([id,label])=>`<button class="tab ${rankPeriod===id?'active':''}" role="tab" aria-selected="${rankPeriod===id}" data-action="rank-period" data-period="${id}">${label}</button>`).join('')}</div><div class="leaderboard-view"><div class="rank-list-heading"><span>#</span><span>Member</span><span>Points</span></div>${ranking.length?ranking.map((r,i)=>`<div class="rank-row ${['first','second','third'][i]||''} ${r.id===session?.user.id?'local-player':''}"><span class="${i<3?'rank-medal medal-'+(i+1):'rank-number'}">${i+1}</span>${avatar(r,'friend-avatar')}<button class="rank-name" ${r.id===session?.user.id?'data-go="profile"':`data-action="public-profile" data-id="${e(r.id)}"`}>${e(r.name)}${r.id===session?.user.id?' <small>You</small>':''}</button><span class="rank-score">${r.score}</span></div>`).join(''):`<div class="journal-empty">${art('trophy')}<h2>A little friendly motivation.</h2><p>${socialError?'The leaderboard could not be loaded. Your private journal is still here.':session?'No public participants yet. Join when you feel ready.':'Connect your account to join a real leaderboard. No demo players, just real people.'}</p>${button(session?'Privacy settings':'Account settings','open-settings','secondary')}${socialError?button('Try again','reload-social','small-link'):''}</div>`}<p class="small muted space-top">Points celebrate daily skin check-ins and guided tests, not appearance. Participation is optional.</p></div>`;
}
function profileStats(profile=state.profile,stats={streak:dailyStats().current,photos:photos.length,rank:rank()}){return `<div class="profile-stats">${[['flame',stats.streak??'—','Day streak'],['crown',stats.rank??'—','Rank'],['phone',stats.photos??'—','Photos']].map(([type,n,label])=>`<div class="profile-stat"><div class="row">${art(type)}<span>${n}</span></div><small>${label}</small></div>`).join('')}</div>`;}
function profileView(){return views().profile();}
function editProfile(){return `${heading('Edit Profile','','profile')}<form id="profileForm" class="edit-profile"><div class="avatar-wrap">${avatar()}<button type="button" class="avatar-edit" data-action="choose-avatar" aria-label="Change profile photo">${icon('edit')}</button></div><label class="field">Name<input name="name" autocomplete="nickname" value="${e(state.profile.name)}" maxlength="24" minlength="2" required></label><label class="field">Bio (optional)<input name="bio" maxlength="160" placeholder="A little about you" value="${e(state.profile.bio)}"></label><button class="primary full" type="submit">Save profile</button><a class="small-link full" href="#/profile/settings">Privacy settings</a></form>`;}
function scoreChart(){return '';}
function statsView(){return views().stats();}
function friendTools(){
 const add=`<span class="friend-tool-icon">${icon('person')}</span><span class="list-text"><strong>Add Friends</strong><small>Share your profile link</small></span>${icon('right')}`;
 return `<div class="friend-tools">${session?`<button class="list-row" data-action="share-invite">${add}</button>`:`<button class="list-row" data-action="share-app"><span class="friend-tool-icon">${icon('link')}</span><span class="list-text"><strong>Share SkinScope</strong><small>Send the app to a friend</small></span>${icon('right')}</button>`}</div>`;
}
function socialGate(){return `<div class="friend-gate">${art('friends','friends-characters')}${friendTools()}<div class="section-title"><h2>My Friends (0)</h2></div><div class="compact-empty"><p>Your device profile is private. Friends and groups become available with a connected cloud account.</p>${button('Edit my profile','edit-profile','secondary')}</div></div>`;}
function friendsView(){
 const title=heading('Friends & Groups','A small circle, by invitation.','profile');
 if(!session)return title+socialGate();
 const tabs=`<div class="tabs"><button class="tab ${friendsTab==='friends'?'active':''}" data-action="friends-tab" data-tab="friends">Friends</button><button class="tab ${friendsTab==='groups'?'active':''}" data-action="friends-tab" data-tab="groups">Groups</button></div>`;
 if(friendsTab==='groups')return title+tabs+`<div class="row">${button(`${icon('plus')} Create group`,'create-group','secondary')}${button('Join a group','join-group','secondary')}</div><div class="section-title"><h2>My Groups</h2></div>${social?.groups?.length?social.groups.map(g=>`<button class="list-row" data-action="view-group" data-id="${g.id}">${icon('group')}<span class="list-text"><strong>${e(g.name)}</strong><small>${g.members} member${g.members===1?'':'s'}</small></span>${icon('right')}</button>`).join(''):empty('goal','Find your people','Create a small group or join with an invite code.')}`;
 return title+tabs+`<form id="friendSearch" class="search-field">${icon('search')}<input name="query" placeholder="Search friends" aria-label="Search people" minlength="2"><button class="icon-button" aria-label="Search" type="submit">${icon('right')}</button></form><div id="searchResults"></div>${friendTools()}${(social?.requests||[]).length?`<div class="section-title"><h2>Friend Requests</h2></div>${social.requests.map(f=>friendRow(f,'request')).join('')}`:''}<div class="section-title"><h2>My Friends (${social?.friends?.length||0})</h2></div>${social?.friends?.length?social.friends.map(f=>friendRow(f,'friend')).join(''):empty('skin','Your circle starts here','Search for a friend or share your profile link.')}`;
}
function friendRow(f,mode){return `<div class="list-row">${avatar(f,'friend-avatar')}<button class="list-text" data-action="public-profile" data-id="${f.id}"><strong>${e(f.name)}</strong><small>${mode==='request'?'Would like to be friends':'Friends'}</small></button><div class="friend-actions">${mode==='request'?`${button(icon('check'),'respond-friend','icon-button',`data-id="${f.id}" data-accept="true" aria-label="Accept ${e(f.name)}"`)}${button(icon('close'),'respond-friend','icon-button',`data-id="${f.id}" data-accept="false" aria-label="Decline ${e(f.name)}"`)}`:button(icon('close'),'remove-friend','icon-button',`data-id="${f.id}" aria-label="Remove ${e(f.name)} from friends"`)}</div></div>`;}
function settingsView(){return views().settings();}
function render(){
 if(current()[0]!=='photo')closeCamera();
 applyPreferences();
 const [page='home',sub,id]=current();renderHeader();renderContext();$('#main').dataset.page=page;$('#main').dataset.view=sub||'';$('#main').dataset.step=photoStep;
 $('.content-layout').dataset.route=page;$('.content-layout').dataset.sub=sub||'';
 let html=page==='home'?(sub==='test'?testView(id):views().home()):page==='photo'?photoView():page==='progress'?progressView():page==='leaderboard'?leaderboardView():page==='profile'?(sub==='edit'?editProfile():sub==='stats'?statsView():sub==='photos'?`${heading('My photos','Your private photo story.','profile')}<div class="journal-add">${button(`${icon('plus')} Add photo`,'open-photo','secondary')}</div>${views().journal()}`:sub==='achievements'?views().achievements():sub==='friends'?friendsView():sub==='settings'?settingsView():profileView()):views().home();
 $('#main').innerHTML=`<div class="view-enter">${html}</div>`;
 if(page==='photo'&&photoStep==='source')bindDrop();
}

let syncTimer;
function scheduleSync(){if(!session)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncJournal().catch(()=>toast('Saved on this device. Server sync is unavailable.')),600);}
async function server(path,method='GET',body){if(!session||window.SKINSCOPE_API_NEEDS_PUBLIC_URL)throw new Error('Sign in to a connected SkinScope server to use this feature.');const response=await fetch(api.apiUrl+'/api/journey'+path,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+api.getToken()},body:body?JSON.stringify(body):undefined});const data=await response.json();if(!response.ok)throw new Error(data.message||'Please try again.');return data;}
async function syncJournal(){await server('/journal','PUT',{profile:{name:state.profile.name,bio:state.profile.bio,privacy:state.profile.privacy},tests:state.tests,activity:state.activity,checkins:checkinRecords(photos,state.checkins),preferences:preferences(state)});}
async function loadSocial(){if(!session)return;socialError='';try{social=await server('/social');const r=await server('/leaderboard?period='+rankPeriod);ranking=r.people||[];}catch(error){socialError=error.message;social=null;ranking=[];}}
async function readPhotos(){try{photos=await photosFor(owner);}catch{photos=[];toast('Photo storage is unavailable in this browser.');}}
async function selectFile(file){if(!file)return;try{const data=await imageData(file);photoDraft={data,note:''};photoStep='review';go('photo');if(current()[0]==='photo')render();}catch(error){toast(error.message);}}
function closeCamera(){
 clearTimeout(cameraHelpTimer);cameraRequest++;cameraBusy=false;camera.stop();
 if($('#cameraDialog').open)$('#cameraDialog').close();
}
function showCameraError(error){
 clearTimeout(cameraHelpTimer);camera.stop();
 $('#cameraStatus').textContent=cameraErrorMessage(error);
 $('#cameraDialog').dataset.state='error';
 $('#takePhoto').disabled=true;$('#flipCamera').disabled=true;
 $('#retryCamera').hidden=false;
}
async function openCamera(flip=false){
 if(cameraBusy)return;
 rememberDraft();const id=++cameraRequest;cameraBusy=true;
 const cameraDialog=$('#cameraDialog');
 if(!cameraDialog.open)cameraDialog.showModal();
 cameraDialog.dataset.state='loading';
 $('#cameraStatus').textContent='Allow camera access in your browser to start the preview.';
 clearTimeout(cameraHelpTimer);cameraHelpTimer=setTimeout(()=>{if(id===cameraRequest)$('#cameraStatus').textContent='Still waiting for the camera. Check the browser permission prompt, or use the photo picker.';},12000);
 $('#retryCamera').hidden=true;$('#takePhoto').disabled=true;$('#flipCamera').disabled=true;
 try{
  const started=await (flip?camera.flip($('#cameraVideo')):camera.start($('#cameraVideo')));
  if(!started||id!==cameraRequest||!cameraDialog.open)return;
  clearTimeout(cameraHelpTimer);
  cameraDialog.dataset.state='ready';$('#cameraStatus').textContent='Camera ready';
  $('#takePhoto').disabled=false;
  navigator.mediaDevices.enumerateDevices?.().then(devices=>{if(id===cameraRequest)$('#flipCamera').disabled=devices.filter(d=>d.kind==='videoinput').length<2;}).catch(()=>{});
 }catch(error){if(id===cameraRequest&&cameraDialog.open)showCameraError(error);}
 finally{if(id===cameraRequest)cameraBusy=false;}
}
async function takePhoto(){
 if(cameraBusy)return;
 const id=cameraRequest;cameraBusy=true;$('#takePhoto').disabled=true;
 try{
  const blob=await camera.capture();
  if(id!==cameraRequest||!$('#cameraDialog').open)return;
  closeCamera();await selectFile(new File([blob],'skinscope-camera.jpg',{type:'image/jpeg'}));
 }catch(error){if(id===cameraRequest)showCameraError(error);}
 finally{if(id===cameraRequest)cameraBusy=false;}
}
function bindDrop(){const zone=$('#dropZone');zone.addEventListener('dragover',event=>{event.preventDefault();zone.classList.add('dragover');});zone.addEventListener('dragleave',()=>zone.classList.remove('dragover'));zone.addEventListener('drop',event=>{event.preventDefault();zone.classList.remove('dragover');selectFile(event.dataTransfer.files[0]);});}
function showAnswers(id){const m=modules.find(x=>x.id===id),saved=state.tests[id];if(!m||!saved)return;dialog(`<h2>${m.name}</h2><p>Completed ${dateLabel(saved.completedAt)}</p><dl class="result-answers">${m.questions.map(([q,answers],i)=>`<dt>${e(q)}</dt><dd>${e(answers[saved.answers[i]]||'Not answered')}</dd>`).join('')}</dl><div class="dialog-actions">${button('Close','close-dialog','secondary')}${button('Retake','retake-test','primary',`data-id="${id}"`)}</div>`);}
function showPhoto(id){const p=photos.find(x=>x.id===id);if(!p)return;dialog(`<h2>${p.type==='product'?'Product':'My skin'}</h2><p>${dateLabel(p.date)} · Private</p><div class="photo-preview"><img src="${p.data}" alt="Your private journal photo"></div>${p.note?`<p class="space-top">${e(p.note)}</p>`:''}<div class="dialog-actions">${button(`${icon('download')} Save image`,'download-photo','secondary',`data-id="${p.id}"`)}${button(icon('bin'),'delete-photo','danger-button',`data-id="${p.id}" aria-label="Delete photo"`)}</div>`);}
function comparePhotos(){if(photos.length<2)return;const items=photos.filter(p=>p.type==='skin');if(items.length<2)return toast('Save two skin photos to compare.');dialog(`<h2>Your photos over time</h2><p class="small muted">Different lighting and angles can change how skin looks. Compare without assuming improvement.</p><div class="comparison">${items.slice(0,2).reverse().map(p=>`<div><img src="${p.data}" alt="Private photo from ${dateLabel(p.date)}"><p>${dateLabel(p.date)}</p></div>`).join('')}</div><label class="field space-top">Earlier photo<select id="compareEarlier">${items.map(p=>`<option value="${p.id}" ${p.id===items[1].id?'selected':''}>${dateLabel(p.date)} · ${p.type==='product'?'Product':'Skin'}</option>`).join('')}</select></label><label class="field">Later photo<select id="compareLater">${items.map(p=>`<option value="${p.id}" ${p.id===items[0].id?'selected':''}>${dateLabel(p.date)} · ${p.type==='product'?'Product':'Skin'}</option>`).join('')}</select></label>${button('Compare selected','update-comparison','primary full')}`);}
async function publicProfile(id){try{const data=await server('/people/'+encodeURIComponent(id));const p=data.person;dialog(`<div class="profile-hero"><div class="avatar-wrap">${avatar(p)}</div><h2>${e(p.name)}</h2><p>${e(p.bio)}</p>${data.stats?profileStats(p,data.stats):''}</div>${data.isFriend?'<p class="small space-top">Friends</p>':p.id===session.user.id?'':button(data.pending?'Request sent':'Add friend','request-friend','primary full',`data-id="${p.id}" ${data.pending?'disabled':''}`)}${data.friends?`<h3 class="space-top">Shared friends</h3>${data.friends.length?data.friends.map(f=>`<div class="list-row">${avatar(f,'friend-avatar')}<span class="list-text"><strong>${e(f.name)}</strong></span></div>`).join(''):'<p>No shared friends to show.</p>'}`:''}${data.activity?.length?`<h3 class="space-top">Shared activity</h3>${data.activity.map(a=>`<div class="list-row"><span class="list-art">${art(a.type==='photo-checkin'?'journal':a.testId)}</span><span class="list-text"><strong>${e(a.type==='photo-checkin'?'Daily skin check-in':modules.find(m=>m.id===a.testId)?.name||'Check-in')} completed</strong><small>${dateLabel(a.date)}</small></span></div>`).join('')}`:''}<p class="small muted space-top">Photos and detailed answers are private.</p>`);}catch(error){toast(error.message);}}
async function showGroup(id){try{const data=await server('/groups/'+id);dialog(`<h2>${e(data.group.name)}</h2><p>Invite code: <strong>${e(data.group.code)}</strong></p>${data.people.map(p=>`<button class="list-row" data-action="public-profile" data-id="${p.id}">${avatar(p,'friend-avatar')}<span class="list-text"><strong>${e(p.name)}</strong></span>${icon('right')}</button>`).join('')}<div class="dialog-actions">${button('Copy invite','copy-group','secondary',`data-code="${e(data.group.code)}"`)}${button('Leave group','leave-group','danger-button',`data-id="${id}"`)}</div>`);}catch(error){toast(error.message);}}
async function copyText(text){if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);toast('Copied to clipboard.');}else dialog(`<h2>Share this link</h2><label class="field"><input readonly value="${e(text)}" onclick="this.select()"></label>`);}
function rememberDraft(){const note=$('#photoNote');if(note&&photoDraft)photoDraft.note=note.value;}

document.addEventListener('click',async event=>{
 const route=event.target.closest('[data-go]');if(route){go(route.dataset.go);return;}
 const el=event.target.closest('[data-action]');if(!el||el.disabled)return;
 const a=el.dataset.action;
 try{
  if(a==='locked-course')toast(`Complete the first 8 tests to unlock this check-in. ${coreCompleted(state.tests)}/8 complete.`);
  else if(a==='close-dialog')closeDialog();
  else if(a==='open-home'||a==='finish-test'){testDraft=null;go('home');}
  else if(a==='edit-profile')go('profile/edit');
  else if(a==='open-photo'){photoStep='type';photoDraft=null;go('photo');}
  else if(a==='exit-test'){dialog(`<h2>Take a little break?</h2><p>This test isn’t finished yet.</p><div class="dialog-actions">${button('Keep going','close-dialog','secondary')}${button('Leave test','confirm-exit')}</div>`);}
  else if(a==='confirm-exit'){closeDialog();testDraft=null;go('home');}
  else if(a==='answer'){testDraft.answers[testDraft.index]=Number(el.dataset.index);render();}
  else if(a==='previous-question'){testDraft.index--;render();}
  else if(a==='next-question'){
   if(testDraft.answers[testDraft.index]===undefined)return;
   const m=modules.find(x=>x.id===testDraft.id);
   if(testDraft.index<m.questions.length-1){testDraft.index++;render();}
   else {const date=new Date().toISOString();state.tests[m.id]={answers:[...testDraft.answers],completedAt:date};state.activity.push({type:'test',testId:m.id,date});state.activity=state.activity.slice(-1000);testDraft.complete=true;persist();render();}
  }
  else if(a==='retake-test'){closeDialog();testDraft=null;go('home/test/'+el.dataset.id);}
  else if(a==='view-answers')showAnswers(el.dataset.id);
  else if(a==='choose-camera')openCamera();
  else if(a==='choose-gallery'||a==='replace-photo'){rememberDraft();$('#photoFile').value='';$('#photoFile').click();}
  else if(a==='analysis-type'){analysisType=el.dataset.type;render();}
  else if(a==='photo-source'){photoStep='source';render();}
  else if(a==='photo-type'){photoStep='type';render();}
  else if(a==='photo-results'){rememberDraft();photoStep='results';render();}
  else if(a==='photo-review'){photoStep='review';render();}
  else if(a==='daily-photo'){closeDialog();photoDraft=null;photoStep='source';analysisType='skin';go('photo');}
  else if(a==='daily-snooze'){closeDialog();dailyController.snooze();toast('We’ll remind you in five minutes.');}
  else if(a==='daily-dismiss'){dailyController.dismiss();closeDialog();}
  else if(a==='view-today'){const p=photos.find(p=>p.type==='skin'&&photoDay(p)===dayKey());if(p)showPhoto(p.id);else{progressTab='photos';go('progress');}}
  else if(a==='journal-view'){journalView=el.dataset.view;render();}
  else if(a==='photo-filter'){photoFilter=el.dataset.filter;render();}
  else if(a==='calendar-prev'){calendarOffset--;render();}
  else if(a==='calendar-next'){calendarOffset++;render();}
  else if(a==='day-photos'){const items=photos.filter(p=>photoDay(p)===el.dataset.day&&(photoFilter==='all'||p.type===photoFilter));dialog(`<h2>${dateLabel(el.dataset.day+'T12:00:00')}</h2><div class="day-photo-list">${items.map(p=>`<button data-action="view-photo" data-id="${e(p.id)}"><img src="${p.data}" alt="Private ${p.type} photo"><span>${p.type==='skin'?'My skin':'Product'}</span></button>`).join('')}</div>`);}
  else if(a==='open-settings')go('profile/settings');
  else if(a==='reload-social'){await loadSocial();render();}
  else if(a==='photo-preview'){photoStep='preview';render();}
  else if(a==='remove-draft'){photoDraft=null;photoStep='source';render();}
  else if(a==='save-photo'){
   if(busy||!photoDraft)return;rememberDraft();busy=true;
   try{const wasComplete=dailyStats().complete;await putPhoto({id:crypto.randomUUID(),owner,date:new Date().toISOString(),localDay:dayKey(),type:analysisType,data:photoDraft.data,note:photoDraft.note});await readPhotos();state.checkins=checkinRecords(photos,state.checkins);persist();dailyController.check();photoDraft=null;photoStep='type';progressTab='photos';if(analysisType==='skin')go('home');else go('progress');toast(analysisType==='skin'&&!wasComplete?'Today’s check-in is saved. A little care, well done.':'Saved to your private journal.');}finally{busy=false;render();}
  }
  else if(a==='progress-tab'){progressTab=el.dataset.tab;render();}
  else if(a==='view-photo')showPhoto(el.dataset.id);
  else if(a==='download-photo'){const p=photos.find(x=>x.id===el.dataset.id);if(p){const link=document.createElement('a');link.href=p.data;link.download='skinscope-'+p.date.slice(0,10)+'.jpg';link.click();}}
  else if(a==='delete-photo'){const id=el.dataset.id;dialog(`<h2>Delete this photo?</h2><p>This removes it from this browser’s private journal.</p><div class="dialog-actions">${button('Keep photo','close-dialog','secondary')}${button('Delete','confirm-delete-photo','danger-button',`data-id="${id}"`)}</div>`);}
  else if(a==='confirm-delete-photo'){await deletePhoto(el.dataset.id,owner);await readPhotos();closeDialog();render();toast('Photo deleted.');}
  else if(a==='compare-photos')comparePhotos();
  else if(a==='update-comparison'){const ids=[$('#compareEarlier').value,$('#compareLater').value];if(ids[0]===ids[1])return toast('Choose two different photos.');$('.comparison').innerHTML=ids.map(id=>{const p=photos.find(x=>x.id===id);return `<div><img src="${p.data}" alt="Private photo from ${dateLabel(p.date)}"><p>${dateLabel(p.date)}</p></div>`;}).join('');}
  else if(a==='choose-avatar'){$('#avatarFile').value='';$('#avatarFile').click();}
  else if(a==='rank-period'){rankPeriod=el.dataset.period;await loadSocial();render();}
  else if(a==='friends-tab'){friendsTab=el.dataset.tab;render();}
  else if(a==='share-invite'){await copyText(location.origin+location.pathname+'#/profile/friend/'+session.user.id);}
  else if(a==='share-app'){
   const url=location.origin+location.pathname+'#/home';
   if(navigator.share){try{await navigator.share({title:'SkinScope',url});}catch(error){if(error.name!=='AbortError')await copyText(url);}}
   else await copyText(url);
  }
  else if(a==='nearby')dialog(`<h2>Your location stays yours.</h2><p>Nearby discovery isn’t enabled. Add friends by name or share a profile link instead; SkinScope does not request or share your precise location.</p>${button('Got it','close-dialog','primary full')}`);
  else if(a==='public-profile'){if($('#messageDialog').open)closeDialog();await publicProfile(el.dataset.id);}
  else if(a==='request-friend'){await server('/friends','POST',{personId:el.dataset.id});closeDialog();await loadSocial();render();toast('Friend request sent.');}
  else if(a==='respond-friend'){await server('/friends/respond','POST',{personId:el.dataset.id,accept:el.dataset.accept==='true'});await loadSocial();render();toast(el.dataset.accept==='true'?'You’re now friends.':'Request declined.');}
  else if(a==='remove-friend')dialog(`<h2>Remove this friend?</h2><p>They will no longer see any friend-only stats or activity.</p><div class="dialog-actions">${button('Cancel','close-dialog','secondary')}${button('Remove','confirm-remove-friend','danger-button',`data-id="${el.dataset.id}"`)}</div>`);
  else if(a==='confirm-remove-friend'){await server('/friends','DELETE',{personId:el.dataset.id});closeDialog();await loadSocial();render();}
  else if(a==='create-group')dialog(`<h2>A little circle of care.</h2><form id="groupCreate"><label class="field">Group name<input name="name" maxlength="40" minlength="2" required placeholder="Your group name"></label><button class="primary full">Create group</button></form>`);
  else if(a==='join-group')dialog(`<h2>Join your people.</h2><form id="groupJoin"><label class="field">Invite code<input name="code" maxlength="16" required placeholder="Enter a group code" autocomplete="off"></label><button class="primary full">Join group</button></form>`);
  else if(a==='view-group')await showGroup(el.dataset.id);
  else if(a==='copy-group')await copyText(el.dataset.code);
  else if(a==='leave-group'){await server('/groups/leave','POST',{groupId:el.dataset.id});closeDialog();await loadSocial();render();toast('You left the group.');}
  else if(a==='replay-welcome'){go('home');showWelcome();}
  else if(a==='delete-account'){dialog(`<h2>${session?'Delete your account?':'Delete device data?'}</h2><p>${session?'This permanently removes your server account, private journal metadata and this account’s photos on this device. Shared groups remain for other members.':'This permanently removes this device profile, tests, preferences and private photos from this browser.'} Export your journal first if you want to keep a copy.</p><form id="deleteAccountForm">${session?'<label class="field">Current password<input name="password" type="password" autocomplete="current-password" maxlength="1024" required></label>':''}<label class="field">Type DELETE to confirm<input name="confirmation" pattern="DELETE" required autocomplete="off"></label><div class="dialog-actions">${button('Cancel','close-dialog','secondary')}<button class="danger-button" type="submit">Delete permanently</button></div><p id="deleteError" role="alert"></p></form>`);}
  else if(a==='sign-out'){try{await api.logout();}finally{location.reload();}}
  else if(a==='export-data'){const url=URL.createObjectURL(new Blob([JSON.stringify({profile:state.profile,tests:state.tests,activity:state.activity,checkins:state.checkins,preferences:preferences(state),photos},null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='skinscope-private-journal.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your private journal export is ready.');}
 }catch(error){toast(error.message||'Something went wrong. Please try again.');}
});
document.addEventListener('submit',async event=>{
 const form=event.target;if(!['profileForm','friendSearch','groupCreate','groupJoin'].includes(form.id))return;event.preventDefault();const values=new FormData(form);
 try{
  if(form.id==='profileForm'){
   state.profile.name=String(values.get('name')).trim();state.profile.bio=String(values.get('bio')).trim();
   if(state.profile.name.length<2)return toast('Use at least 2 characters for your name.');
   saveState(owner,state);if(session){try{await syncJournal();await loadSocial();}catch{toast('Saved on this device. Server sync is unavailable.');go('profile');return;}}
   go('profile');toast('Profile saved.');
  }
  else if(form.id==='friendSearch'){
   const q=String(values.get('query')).trim();if(q.length<2)return;const data=await server('/search?q='+encodeURIComponent(q));
   $('#searchResults').innerHTML=data.people.length?data.people.map(p=>`<button class="list-row" data-action="public-profile" data-id="${p.id}">${avatar(p,'friend-avatar')}<span class="list-text"><strong>${e(p.name)}</strong></span>${icon('right')}</button>`).join(''):'<p class="no-results">No people found. Try another name.</p>';
  }
  else if(form.id==='groupCreate'){await server('/groups','POST',{name:values.get('name')});closeDialog();await loadSocial();render();toast('Your group is ready.');}
  else if(form.id==='groupJoin'){await server('/groups/join','POST',{code:values.get('code')});closeDialog();await loadSocial();render();toast('You joined the group.');}
 }catch(error){toast(error.message);}
});
$('#photoFile').addEventListener('change',event=>selectFile(event.target.files[0]));
$('#cameraFile').addEventListener('change',event=>selectFile(event.target.files[0]));
$('#cameraDialog').addEventListener('click',event=>{
 const action=event.target.closest('[data-camera]')?.dataset.camera;
 if(event.target===$('#cameraDialog')||action==='close')closeCamera();
 else if(action==='retry')openCamera();
 else if(action==='flip')openCamera(true);
 else if(action==='capture')takePhoto();
 else if(action==='picker'){closeCamera();$('#cameraFile').value='';$('#cameraFile').click();}
});
$('#cameraDialog').addEventListener('cancel',event=>{event.preventDefault();closeCamera();});
$('#cameraDialog').addEventListener('close',()=>{if(!$('#cameraDialog').open){cameraRequest++;cameraBusy=false;camera.stop();}});
window.addEventListener('pagehide',closeCamera);
document.addEventListener('visibilitychange',()=>{if(document.hidden)closeCamera();});
$('#avatarFile').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;try{const form=$('#profileForm');if(form){state.profile.name=form.elements.name.value;state.profile.bio=form.elements.bio.value;}state.profile.avatar=await imageData(file,350);saveState(owner,state);if(session){const blob=await fetch(state.profile.avatar).then(r=>r.blob());await api.updateAvatar(new File([blob],'avatar.jpg',{type:'image/jpeg'}));}render();toast('Profile photo updated.');}catch(error){toast(error.message);}});
$('#messageDialog').addEventListener('click',event=>{if(event.target===$('#messageDialog'))closeDialog();});
$('#messageDialog .dialog-close').innerHTML=icon('close');
window.addEventListener('hashchange',()=>{rememberDraft();render();window.scrollTo({top:0});if(!$('#welcome').hidden)return;$('#main').focus({preventScroll:true});const [p,s,id]=current();if(p==='profile'&&s==='friend'){if(session)publicProfile(id);else dialog(`<h2>A friend is waiting.</h2><p>Sign in to view this profile and send a friend request.</p><a class="primary full" href="./pages/account.html">Sign in</a>`);}});
const welcomeController=createWelcome({onEnter(){state.introSeen=true;state.welcomeVersion=4;saveState(owner,state);dailyController.check();}});
function showWelcome(){welcomeController.show();}
async function init(){
 if(!location.hash.startsWith('#/'))history.replaceState(null,'','#/home');
 state=prepareDeviceProfile(state);saveState(owner,state);
 await readPhotos();render();if(!state.introSeen||state.welcomeVersion!==4)showWelcome();
 if(api?.getToken()&&!window.SKINSCOPE_API_NEEDS_PUBLIC_URL){const result=await api.getSession();if(result.session){session=result.session;owner=session.user.id;state=loadState(owner);if(state.profile.name==='Guest')state.profile.name=session.profile?.name||session.user.user_metadata?.name||'My profile';state.profile.avatar=session.profile?.avatar_url||state.profile.avatar;try{const remote=await server('/journal');if(remote.journal){state=mergeJournalState(state,remote.journal);}saveState(owner,state);}catch{}await readPhotos();await loadSocial();render();}}
 const [p,s,id]=current();if(p==='profile'&&s==='friend'){if(session)publicProfile(id);else if($('#welcome').hidden)dialog(`<h2>A friend is waiting.</h2><p>Sign in to add your friend.</p><a class="primary full" href="./pages/account.html">Sign in</a>`);}
}
let initialized=false;
const dailyController=createDailyController({
 getState:()=>state,isComplete:()=>dailyStats().complete,save:()=>saveState(owner,state),
 canPrompt:()=>!document.hidden&&$('#welcome').hidden&&!$('#messageDialog').open&&!$('#cameraDialog').open&&current()[0]!=='photo'&&current()[1]!=='test',
 onPrompt:()=>dialog(`<div class="daily-prompt">${art('camera')}<span class="eyebrow">A MOMENT FOR YOU</span><h2>A little care, today?</h2><p>Take a private skin photo to keep your story going. No perfect lighting or perfect days required.</p>${button('Take today’s photo','daily-photo','primary full')}${button('Remind me in 5 minutes','daily-snooze','secondary full')}${button('Not now','daily-dismiss','small-link full')}</div>`),
 notify(){if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification('A little care, today?',{body:'Your private skin check-in is waiting.',tag:'skinscope-daily'});}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&initialized){dailyController.check({entry:true});render();}});
window.addEventListener('pagehide',()=>dailyController.stop());
window.addEventListener('pageshow',()=>{if(initialized)dailyController.start();});
init().then(()=>{state.checkins=checkinRecords(photos,state.checkins);saveState(owner,state);initialized=true;dailyController.start();}).catch(()=>{render();toast('Some saved data could not be opened.');});
document.addEventListener('change',async event=>{
 const input=event.target,key=input.dataset.setting;if(!key)return;
 const value=input.type==='checkbox'?input.checked:input.value;
 if(input.dataset.scope==='privacy'){
  if(!session&&key!=='profileVisibility')return;
  const previous={...state.profile.privacy};state.profile.privacy={...previous,[key]:value};
  if(session){input.disabled=true;try{await syncJournal();await loadSocial();}catch{state.profile.privacy=previous;render();toast('Cloud privacy was not changed. Check your connection and try again.');return;}}
  saveState(owner,state);render();toast('Privacy preference saved.');return;
 }
 if(key==='notifications'&&value){
  if(!('Notification' in window)){toast('This browser does not support notifications. In-app reminders still work.');render();return;}
  const permission=await Notification.requestPermission();
  if(permission!=='granted'){toast('Notifications are off. In-app reminders still work.');render();return;}
 }
 state.preferences={...preferences(state),[key]:value};if(key==='reminderEnabled'&&!value)state.daily={...state.daily,remindAt:null};persist();applyPreferences();dailyController.check();
});
document.addEventListener('keydown',event=>{if(event.target.id==='dropZone'&&(event.key==='Enter'||event.key===' ')){event.preventDefault();$('#photoFile').value='';$('#photoFile').click();}});
document.addEventListener('submit',async event=>{
 if(event.target.id!=='deleteAccountForm')return;event.preventDefault();
 const form=event.target,values=new FormData(form);if(values.get('confirmation')!=='DELETE')return;
 const submit=form.querySelector('button[type="submit"]');submit.disabled=true;
 try{
  if(session)await api.deleteAccount(String(values.get('password')),String(values.get('confirmation')));
  for(const photo of photos)await deletePhoto(photo.id,owner);
  localStorage.removeItem('skinscope.journey.'+owner);
  closeDialog();location.reload();
 }catch(error){$('#deleteError').textContent=error.message||'Your data could not be deleted. Try again.';submit.disabled=false;}
});

import {icon,art,courseFigure,avatarArt} from './reference-art.js?v=round-concern-20261201';
import {answerArt,questionArt} from './quiz-art.js?v=quiz-choices-20261201';
import {createCamera,cameraErrorMessage} from './camera.js?v=sharp-camera-20261111';
import {createWelcome} from './welcome.js?v=ref-20261111';
import {coreCompleted,isCourseLocked,dailyGoalCount} from './course-state.js';
import {modules,navItems} from './data.js';
import {prepareDeviceProfile} from './device-profile.js?v=characters-20261130';
import {previewLeaderboard} from './leaderboard-preview.js?v=stories-20261201';
import {skinStories} from './skin-stories.js?v=stories-20261201';
import {dayKey,dailySummary,checkinRecords,preferences} from './daily.js';
import {createDailyController} from './daily-controller.js';
import {mergeJournalState} from './journal-state.js';
import {escapeHTML as e,loadState,saveState,streak,periodScore,dateLabel,photosFor,putPhoto,deletePhoto,imageData} from './store.js';

const $=s=>document.querySelector(s),api=window.SkinScopeApi;
let owner='guest',state=loadState(owner),photos=[],session=null,photoDraft=null,photoStep='upload',analysisType='skin';
let testDraft=null,progressTab='overview',rankPeriod='week',social=null,ranking=[],friendsTab='friends',busy=false,toastTimer;
let cameraRequest=0,cameraBusy=false,cameraHelpTimer;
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
const rank=()=>session?(social?.rank||null):previewLeaderboard(state,rankPeriod).findIndex(player=>player.local)+1;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3400);}
function dialog(html){$('#dialogBody').innerHTML=html;$('#messageDialog').showModal();}
function closeDialog(){$('#messageDialog').close();}
function renderHeader(){
 const items=[['flame',dailySummary(photos,state.checkins).current,'Day streak',''],['crown',rank()??'—','Current rank','rank'],['phone',photos.length,'Saved photos','photos']];
 $('#headerMetrics').innerHTML=items.map(([type,value,label,cls])=>cls==='rank'?`<button class="metric rank" data-go="leaderboard" title="${session?'Leaderboard':'Demo league rank'}" aria-label="Open ${session?'leaderboard':'demo league'}, current rank: ${value}">${art(type)}<span>${value}</span></button>`:`<div class="metric ${cls}" title="${label}" aria-label="${label}: ${value}">${art(type)}<span>${value}</span></div>`).join('');
 const section=current()[0]||'home';
 $('.header-context').innerHTML=`<h1>SkinScope</h1><p>${section==='home'?'Choose a test to get your personal skin analysis':section==='photo'?'Your private skin and product photo journal':section==='progress'?'Your check-ins and photos over time':section==='leaderboard'?'A little friendly motivation':'Your own pace. Your own journey.'}</p>`;
 const nav=navItems.map(([id,label])=>`<a class="nav-link ${section===id?'active':''}" href="#/${id}" ${section===id?'aria-current="page"':''}>${icon(id)}<span>${label}</span></a>`).join('');
 $('#desktopLinks').innerHTML=nav;
 $('#bottomNav').innerHTML=nav;
}
function renderContext(){
 const done=completed().length,goal=dailyGoalCount(state.activity),next=modules.find(m=>!state.tests[m.id]?.completedAt&&!isCourseLocked(m.id,state.tests))||modules[0];
 $('#contextPanel').innerHTML=`<section class="context-card context-progress"><h2>Your Progress</h2>${art('skin')}<strong>${done}/10</strong>${bar(done)}</section><button class="context-card context-goal" data-go="home/test/${next.id}">${art('target')}<h2>Daily Goal</h2><p>Finish 1 test today</p><div class="row">${bar(goal,1,'Daily goal')}<span>${goal}/1</span></div></button><button class="context-card context-leaderboard" data-go="leaderboard"><span class="context-title">${art('trophy')}<h2>Leaderboard</h2></span>${art('podium','podium-art')}</button><section class="context-card context-statistics"><h2>Your Stats</h2>${[['skin','Skin Score',''],['feel','Hydration',''],['sensitive','Sensitivity','orange']].map(([type,label,color])=>`<div class="context-stat ${color}">${art(type)}<span>${label}</span><div class="bar" aria-label="${label}: no analysis yet"><span style="width:0%"></span></div><b aria-label="No analysis yet">—</b></div>`).join('')}</section>`;
}
function home(){
 const descriptions=['Find out your<br>skin type','What is your<br>main concern?','How often do<br>you get breakouts?','How does your skin<br>feel right now?','Do you notice<br>visible pores?','What is your<br>skin tone?','Do you spend a lot<br>of time in the sun?','What products<br>do you use regularly?','Do you have<br>any sensitivities?','What is your skin<br>goal?'];
 return `${skinStories(photos,state.checkins,{art,icon})}<div class="course-grid">${modules.map((m,i)=>{const done=!!state.tests[m.id]?.completedAt,locked=isCourseLocked(m.id,state.tests);return `<button class="course ${locked?'is-locked':''}" ${locked?'data-action="locked-course"':`data-go="home/test/${m.id}"`} aria-label="${e(m.name)}, ${locked?'locked, complete the first eight tests':done?'completed, view or retake':'start test'}" ${locked?'aria-disabled="true"':''}><span class="course-ring ${done?'done':''}">${courseFigure(m.id,{unlocked:!locked})}${done?`<span class="course-check">${icon('check')}</span>`:''}</span><span class="course-name">${i+1}. ${m.name}</span><span class="course-state">${descriptions[i]}</span></button>`;}).join('')}</div>`;
}
function testView(id){
 const m=modules.find(x=>x.id===id);if(!m)return home();
 if(isCourseLocked(id,state.tests))return `<div class="empty-state">${art(m.id)}<h1>One step at a time</h1><p class="space-top">Complete the first 8 tests to unlock this check-in. ${coreCompleted(state.tests)}/8 complete.</p>${button('Back to Home','open-home')}</div>`;
 if(!testDraft||testDraft.id!==id)testDraft={id,index:0,answers:[],complete:false};
 if(testDraft.complete)return `<div class="success">${art('goal')}<span class="pill">${icon('check')} Check-in complete</span><h1 class="space-top">A little more you.</h1><p>Your ${m.name.toLowerCase()} answers are saved. Keep building your skin story, one step at a time.</p>${button('Back to your journey','finish-test')}<button class="small-link full" data-action="view-answers" data-id="${m.id}">View my answers</button></div>`;
 const [question,choices]=m.questions[testDraft.index],selected=testDraft.answers[testDraft.index];
 return `<div class="test-top">${button(icon('close'),'exit-test','icon-button','aria-label="Close test"')}${bar(testDraft.index,m.questions.length)}<span class="counter">${testDraft.index+1} of ${m.questions.length}</span></div><div class="question-art">${questionArt(m.id,testDraft.index)}</div><h1 class="test-question">${e(question)}</h1><div class="answer-grid">${choices.map((c,i)=>`<button class="answer ${selected===i?'selected':''}" data-action="answer" data-index="${i}" aria-pressed="${selected===i}">${answerArt(m.id,testDraft.index,i)}<span>${e(c)}</span>${selected===i?`<span class="choice-check">${icon('check')}</span>`:''}</button>`).join('')}</div><div class="question-footer">${button(testDraft.index===m.questions.length-1?'Finish check-in':'Continue','next-question','primary full',selected===undefined?'disabled':'')}${testDraft.index>0?button('Previous question','previous-question','small-link full'):''}<p>Your observations, not a medical diagnosis.</p></div>`;
}
function photoView(){
 if(photoStep==='upload'||!photoDraft)return `${heading('Photo')}<button class="upload-zone" id="dropZone" data-action="choose-gallery">${icon('capture')}<h1>Take a photo<br>of your skin</h1><p>Use good lighting and a clear photo for the most accurate result.</p></button><div class="upload-choices"><button class="upload-choice" data-action="choose-camera">${art('camera')}<span>Camera</span></button><button class="upload-choice gallery" data-action="choose-gallery">${art('gallery')}<span>Gallery</span></button></div><div class="upload-note">${icon('lock')}Only you can see your photos.</div>`;
 if(photoStep==='options')return `${heading('What do you want to analyze?')}<div class="analysis-options">${[['skin','My skin','Keep a record of your skin condition'],['product','Product','Keep your product in your journal']].map(([id,title,copy])=>`<button class="analysis-choice ${id} ${analysisType===id?'selected':''}" data-action="analysis-type" data-type="${id}" aria-pressed="${analysisType===id}"><div class="analysis-art">${art(id)}</div><h2>${title}</h2><p>${copy}</p></button>`).join('')}</div><div class="info-strip">${icon('info')}Make sure the photo is clear, well-lit and in focus.</div>${button('Continue','photo-preview','primary full')}`;
 return `${heading(analysisType==='skin'?'Your skin photo':'Your product photo','Ready for your private journal.')}<div class="photo-preview"><img src="${photoDraft.data}" alt="Your selected ${analysisType==='skin'?'skin':'product'} photo"><span class="preview-tag">${icon('lock')} Private</span></div><div class="photo-actions">${button(`${icon('gallery')} Replace`,'replace-photo','secondary')}${button(`${icon('bin')} Remove`,'remove-draft','secondary')}</div><label class="field">A note (optional)<textarea id="photoNote" maxlength="500" placeholder="How does your skin feel today?">${e(photoDraft.note||'')}</textarea></label>${button(busy?'Saving…':'Save to my journal','save-photo','primary full',busy?'disabled':'')}<p class="small muted space-top">Photos are stored privately on this device. AI analysis is not connected yet; no skin score will be guessed.</p>`;
}
function recentTests(){return completed().sort((a,b)=>state.tests[b.id].completedAt.localeCompare(state.tests[a.id].completedAt)).map(m=>`<button class="list-row" data-action="view-answers" data-id="${m.id}"><span class="list-art">${art(m.id)}</span><span class="list-text"><strong>${m.name}</strong><small>Completed ${dateLabel(state.tests[m.id].completedAt)}</small></span><span class="list-link">View</span>${icon('right')}</button>`).join('');}
function photoGrid(){return photos.length?`<div class="photo-grid">${photos.map(p=>`<button class="photo-item card" data-action="view-photo" data-id="${p.id}"><img src="${p.data}" alt="${p.type==='product'?'Product':'Skin'} journal photo from ${dateLabel(p.date)}" loading="lazy"><span class="photo-caption"><strong>${p.type==='product'?'Product':'My skin'}</strong><small>${dateLabel(p.date)} · Private</small></span></button>`).join('')}</div>`:empty('camera','Your story, in photos','Add your first photo to start your private journal.',button('Add a photo','open-photo'));}
function pendingTests(items=modules){return items.map(m=>`<button class="list-row" data-go="home/test/${m.id}"><span class="list-art">${art(m.id)}</span><span class="list-text"><strong>${m.name}</strong><small>Not started</small></span><span class="list-link">Start</span>${icon('right')}</button>`).join('');}
function progressView(){return `${heading('Your progress')}<div class="tabs" role="tablist" aria-label="Progress views">${['overview','tests','photos'].map(t=>`<button class="tab ${progressTab===t?'active':''}" role="tab" aria-selected="${progressTab===t}" data-action="progress-tab" data-tab="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div>${progressTab==='photos'?`<div class="section-title"><h2>My Photos</h2>${photos.length>=2?button('Compare','compare-photos','small-link'):''}</div>${photoGrid()}`:progressTab==='tests'?`<div class="section-title"><h2>Your Tests</h2></div><div class="list">${recentTests()||pendingTests()}</div>`:`<div class="overall card"><h2>Overall Progress</h2><div class="row">${bar(completed().length)}<strong>${completed().length}/10</strong></div></div><div class="section-title"><h2>${completed().length?'Recent Tests':'Your Next Tests'}</h2></div><div class="list">${recentTests()||pendingTests(['skin','pores','tone','product'].map(id=>modules.find(m=>m.id===id)))}</div>${photos.length?`<div class="section-title"><h2>Recent Photos</h2><button data-action="progress-tab" data-tab="photos">View all</button></div><div class="photo-grid">${photos.slice(0,2).map(p=>`<button class="photo-item card" data-action="view-photo" data-id="${p.id}"><img src="${p.data}" alt="Private journal photo" loading="lazy"><span class="photo-caption">${dateLabel(p.date)}</span></button>`).join('')}</div>`:''}`}`;}
function leaderboardView(){
 const people=session?ranking:previewLeaderboard(state,rankPeriod),title={week:'Weekly league',month:'Monthly league',all:'All-time league'}[rankPeriod];
 const medal=i=>i<3?`<span class="rank-medal medal-${i+1}"><svg viewBox="0 0 28 32" aria-hidden="true"><path d="m6 17-2 14 10-6 10 6-2-14" fill="${['#ffd36b','#dce5ec','#efb292'][i]}"/><path d="m14 1 4 3 5 1 1 5 3 4-3 4-1 5-5 1-4 3-4-3-5-1-1-5-3-4 3-4 1-5 5-1Z" fill="${['#ffc137','#b3c6d5','#ed9971'][i]}"/></svg><b>${i+1}</b></span>`:`<span class="rank-number">${i+1}</span>`;
 return `${heading('Leaderboard')}<div class="leaderboard-view"><div class="tabs" role="tablist" aria-label="Leaderboard period">${[['week','This Week'],['month','This Month'],['all','All Time']].map(([id,label])=>`<button class="tab ${rankPeriod===id?'active':''}" role="tab" aria-selected="${rankPeriod===id}" data-action="rank-period" data-period="${id}">${label}</button>`).join('')}</div><div class="league-meta"><h2>${title}</h2>${!session?'<span class="demo-label">Demo league</span>':''}</div><div class="rank-list-heading"><span>#</span><span>Player</span><span>Points</span></div>${people.length?people.map((r,i)=>`<div class="rank-row ${['first','second','third'][i]||''} ${r.local?'local-player':''}">${medal(i)}${avatar(r,'friend-avatar')}<button class="rank-name" ${r.local?'data-go="profile"':`data-action="${r.demo?'demo-profile':'public-profile'}" data-id="${r.id}"`}>${e(r.name)}${r.local||r.id===session?.user.id?' <small>You</small>':''}</button><span class="rank-score">${r.score}</span></div>`).join(''):`<div class="compact-empty"><p>Public ranking is off.</p>${button('Privacy settings','edit-profile')}</div>`}${!session?button(completed().length?'Your next check-in':'Start a check-in','open-home','primary full space-top'):''}<p class="small muted space-top">${session?'Earn points for completed check-ins, not appearance. Your photos and skin results stay private.':'Demo opponents. Your own points come from check-ins saved on this device.'}</p></div>`;
}
function profileStats(profile=state.profile,stats={streak:dailySummary(photos,state.checkins).current,photos:photos.length,rank:rank()}){return `<div class="profile-stats">${[['flame',stats.streak??'—','Day streak'],['crown',stats.rank??'—',session?'Rank':'Demo rank'],['phone',stats.photos??'—','Photos']].map(([type,n,label])=>`<div class="profile-stat"><div class="row">${art(type)}<span>${n}</span></div><small>${label}</small></div>`).join('')}</div>`;}
function profileView(){return `<div class="profile-hero"><div class="avatar-wrap">${avatar()}<button class="avatar-edit" data-action="edit-profile" aria-label="Edit profile">${icon('edit')}</button></div><h1>${e(state.profile.name)}</h1><p>${e(state.profile.bio||'Small steps. A little care. Your own pace.')}</p><span class="profile-status">${icon('check')}${session?'Account connected':'Saved on this device'}</span>${profileStats()}</div><div class="list profile-menu">${[['stats','My Stats','profile/stats'],['gallery','My Photos','profile/photos'],['friends','Friends','profile/friends'],['settings','Settings','profile/settings']].map(([type,label,path])=>`<button class="list-row" data-go="${path}">${icon(type)}<span class="list-text"><strong>${label}</strong></span>${icon('right')}</button>`).join('')}</div>`;}
function editProfile(){return `${heading('Edit Profile','','profile')}<form id="profileForm" class="edit-profile"><div class="avatar-wrap">${avatar()}<button type="button" class="avatar-edit" data-action="choose-avatar" aria-label="Change profile photo">${icon('edit')}</button></div><label class="field">Name<input name="name" autocomplete="nickname" value="${e(state.profile.name)}" maxlength="24" minlength="2" required></label><label class="field">Bio (optional)<input name="bio" maxlength="160" placeholder="A little about you" value="${e(state.profile.bio)}"></label><button class="primary full" type="submit">Save</button><details class="privacy-options"><summary>Privacy preferences</summary>${[['publicRank','Join the public leaderboard','Your name, avatar and check-in points.'],['shareStats','Share stats with friends','Your streak and completed check-ins.'],['shareActivity','Share activity with friends','Completed test names and dates only.']].map(([key,title,copy])=>`<label class="toggle-row"><span><strong>${title}</strong><p>${copy}</p></span><input name="${key}" type="checkbox" ${state.profile.privacy?.[key]?'checked':''} ${!session?'disabled':''}></label>`).join('')}<p class="small muted space-top">${session?'Photos and detailed answers are always private.':'Cloud sharing is off. This profile stays on your device.'}</p></details></form>`;}
function scoreChart(){return `<div class="score-chart"><svg viewBox="0 0 360 185" role="img" aria-label="Skin Score history: no analysis data yet"><g stroke="#e6eff8" stroke-width="1">${[25,65,105,145].map(y=>`<path d="M35 ${y}H350"/>`).join('')}${[35,113,192,271,350].map(x=>`<path d="M${x} 25V145"/>`).join('')}</g><g fill="#71829b" font-family="Arial,sans-serif" font-size="11">${[100,75,50,25].map((n,i)=>`<text x="4" y="${29+i*40}">${n}</text>`).join('')}<text x="35" y="171">Analysis history</text></g></svg><p>No analyses yet</p></div>`;}
function statsView(){return `${heading('My Statistics','','profile')}<div class="stats-grid">${[['flame',dailySummary(photos,state.checkins).current,'Day streak'],['progress',completed().length,'Tests completed'],['phone',photos.length,'Photos'],['crown',rank()??'—','Current rank']].map(([type,n,label])=>`<div class="stat-tile card">${type==='progress'?icon(type):art(type)}<div><strong>${n}</strong><small>${label}</small></div></div>`).join('')}</div><section class="chart card"><h2>Skin Score</h2>${scoreChart()}<p class="small muted">Scores appear after real skin analysis, not check-ins.</p></section><div class="section-title"><h2>Check-in Activity</h2></div><div class="list">${recentTests()||'<p class="small muted">No check-ins yet.</p>'}</div>`;}
function friendTools(){
 const add=`<span class="friend-tool-icon">${icon('person')}</span><span class="list-text"><strong>Add Friends</strong><small>Share your profile link</small></span>${icon('right')}`;
 return `<div class="friend-tools">${session?`<button class="list-row" data-action="share-invite">${add}</button>`:`<button class="list-row" data-action="share-app"><span class="friend-tool-icon">${icon('link')}</span><span class="list-text"><strong>Share SkinScope</strong><small>Send the app to a friend</small></span>${icon('right')}</button>`}<button class="list-row" data-action="nearby"><span class="friend-tool-icon">${icon('location')}</span><span class="list-text"><strong>Find Nearby</strong><small>Location stays private</small></span>${icon('right')}</button></div>`;
}
function socialGate(){return `<div class="friend-gate">${art('podium','friends-characters')}${friendTools()}<div class="section-title"><h2>My Friends (0)</h2></div><div class="compact-empty"><p>Your device profile is private. Friends and groups become available with a connected cloud account.</p>${button('Edit my profile','edit-profile','secondary')}</div></div>`;}
function friendsView(){
 const title=heading('Friends','','profile');
 if(!session)return title+socialGate();
 const tabs=`<div class="tabs"><button class="tab ${friendsTab==='friends'?'active':''}" data-action="friends-tab" data-tab="friends">Friends</button><button class="tab ${friendsTab==='groups'?'active':''}" data-action="friends-tab" data-tab="groups">Groups</button></div>`;
 if(friendsTab==='groups')return title+tabs+`<div class="row">${button(`${icon('plus')} Create group`,'create-group','secondary')}${button('Join a group','join-group','secondary')}</div><div class="section-title"><h2>My Groups</h2></div>${social?.groups?.length?social.groups.map(g=>`<button class="list-row" data-action="view-group" data-id="${g.id}">${icon('group')}<span class="list-text"><strong>${e(g.name)}</strong><small>${g.members} member${g.members===1?'':'s'}</small></span>${icon('right')}</button>`).join(''):empty('goal','Find your people','Create a small group or join with an invite code.')}`;
 return title+tabs+`<form id="friendSearch" class="search-field">${icon('search')}<input name="query" placeholder="Search friends" aria-label="Search people" minlength="2"><button class="icon-button" aria-label="Search" type="submit">${icon('right')}</button></form><div id="searchResults"></div>${friendTools()}${(social?.requests||[]).length?`<div class="section-title"><h2>Friend Requests</h2></div>${social.requests.map(f=>friendRow(f,'request')).join('')}`:''}<div class="section-title"><h2>My Friends (${social?.friends?.length||0})</h2></div>${social?.friends?.length?social.friends.map(f=>friendRow(f,'friend')).join(''):empty('skin','Your circle starts here','Search for a friend or share your profile link.')}`;
}
function friendRow(f,mode){return `<div class="list-row">${avatar(f,'friend-avatar')}<button class="list-text" data-action="public-profile" data-id="${f.id}"><strong>${e(f.name)}</strong><small>${mode==='request'?'Would like to be friends':'Friends'}</small></button><div class="friend-actions">${mode==='request'?`${button(icon('check'),'respond-friend','icon-button',`data-id="${f.id}" data-accept="true" aria-label="Accept ${e(f.name)}"`)}${button(icon('close'),'respond-friend','icon-button',`data-id="${f.id}" data-accept="false" aria-label="Decline ${e(f.name)}"`)}`:button(icon('close'),'remove-friend','icon-button',`data-id="${f.id}" aria-label="Remove ${e(f.name)} from friends"`)}</div></div>`;}
function settingsView(){return `${heading('Settings','','profile')}<div class="device-account-status">${avatar()}<div><strong>${e(state.profile.name)}</strong><span>${session?'Cloud account connected':'Device account · ready'}</span></div>${icon('check')}</div><div class="settings-links"><a href="#/profile/edit">Edit profile & privacy ${icon('right')}</a><a href="./pages/account.html">${session?'Manage cloud account':'Connect cloud account'} ${icon('right')}</a><a href="./pages/plan.html">Plans ${icon('right')}</a><a href="./pages/legacy-home.html">Classic SkinScope ${icon('right')}</a></div><div class="section-title"><h2>On this device</h2></div><div class="stack">${button('Replay welcome','replay-welcome','secondary full')}${button(`${icon('download')} Export my journal`,'export-data','secondary full')}${session?button('Sign out','sign-out','secondary full'):''}</div><p class="small muted space-top">Photos stay in this browser. Cloud sync is optional. Public ranking and friend sharing are opt-in.</p>`;}
function render(){
 if(current()[0]!=='photo')closeCamera();
 const [page='home',sub,id]=current();renderHeader();renderContext();$('#main').dataset.page=page;$('#main').dataset.view=sub||'';$('#main').dataset.step=photoStep;
 let html=page==='home'?(sub==='test'?testView(id):home()):page==='photo'?photoView():page==='progress'?progressView():page==='leaderboard'?leaderboardView():page==='profile'?(sub==='edit'?editProfile():sub==='stats'?statsView():sub==='photos'?`${heading('My photos','','profile')}<div class="row spread space-top">${button(`${icon('plus')} Add photo`,'open-photo','secondary')}${photos.length>=2?button('Compare','compare-photos','small-link'):''}</div><div class="space-top">${photoGrid()}</div>`:sub==='friends'?friendsView():sub==='settings'?settingsView():profileView()):home();
 $('#main').innerHTML=`<div class="view-enter">${html}</div>`;
 if(page==='photo'&&photoStep==='upload')bindDrop();
}

let syncTimer;
function scheduleSync(){if(!session)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncJournal().catch(()=>toast('Saved on this device. Server sync is unavailable.')),600);}
async function server(path,method='GET',body){if(!session||window.SKINSCOPE_API_NEEDS_PUBLIC_URL)throw new Error('Sign in to a connected SkinScope server to use this feature.');const response=await fetch(api.apiUrl+'/api/journey'+path,{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+api.getToken()},body:body?JSON.stringify(body):undefined});const data=await response.json();if(!response.ok)throw new Error(data.message||'Please try again.');return data;}
async function syncJournal(){await server('/journal','PUT',{profile:{name:state.profile.name,bio:state.profile.bio,privacy:state.profile.privacy},tests:state.tests,activity:state.activity,checkins:checkinRecords(photos,state.checkins),preferences:preferences(state)});}
async function loadSocial(){if(!session)return;try{social=await server('/social');const r=await server('/leaderboard?period='+rankPeriod);ranking=r.people||[];}catch{social=null;ranking=[];}}
async function readPhotos(){try{photos=await photosFor(owner);}catch{photos=[];toast('Photo storage is unavailable in this browser.');}}
async function selectFile(file){if(!file)return;try{const data=await imageData(file);photoDraft={data,note:''};photoStep='options';go('photo');if(current()[0]==='photo')render();}catch(error){toast(error.message);}}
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
function comparePhotos(){if(photos.length<2)return;const items=photos.filter(p=>p.type==='skin');if(items.length<2)return toast('Save two skin photos to compare.');dialog(`<h2>Your photos over time</h2><div class="comparison">${items.slice(0,2).reverse().map(p=>`<div><img src="${p.data}" alt="Private photo from ${dateLabel(p.date)}"><p>${dateLabel(p.date)}</p></div>`).join('')}</div><label class="field space-top">Earlier photo<select id="compareEarlier">${items.map(p=>`<option value="${p.id}" ${p.id===items[1].id?'selected':''}>${dateLabel(p.date)} · ${p.type==='product'?'Product':'Skin'}</option>`).join('')}</select></label><label class="field">Later photo<select id="compareLater">${items.map(p=>`<option value="${p.id}" ${p.id===items[0].id?'selected':''}>${dateLabel(p.date)} · ${p.type==='product'?'Product':'Skin'}</option>`).join('')}</select></label>${button('Compare selected','update-comparison','primary full')}`);}
async function publicProfile(id){try{const data=await server('/people/'+encodeURIComponent(id));const p=data.person;dialog(`<div class="profile-hero"><div class="avatar-wrap">${avatar(p)}</div><h2>${e(p.name)}</h2><p>${e(p.bio)}</p>${data.stats?profileStats(p,data.stats):''}</div>${data.isFriend?'<p class="small space-top">Friends</p>':p.id===session.user.id?'':button(data.pending?'Request sent':'Add friend','request-friend','primary full',`data-id="${p.id}" ${data.pending?'disabled':''}`)}${data.activity?.length?`<h3 class="space-top">Shared activity</h3>${data.activity.map(a=>`<div class="list-row"><span class="list-art">${art(a.testId)}</span><span class="list-text"><strong>${e(modules.find(m=>m.id===a.testId)?.name||'Check-in')} completed</strong><small>${dateLabel(a.date)}</small></span></div>`).join('')}`:''}<p class="small muted space-top">Photos and detailed answers are private.</p>`);}catch(error){toast(error.message);}}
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
  else if(a==='open-photo'){photoStep='upload';photoDraft=null;go('photo');}
  else if(a==='daily-photo'){closeDialog();photoDraft=null;photoStep='upload';analysisType='skin';go('photo');}
  else if(a==='daily-snooze'){closeDialog();dailyController.snooze();toast('We’ll remind you in five minutes.');}
  else if(a==='daily-dismiss'){dailyController.dismiss();closeDialog();}
  else if(a==='stories-journal'){progressTab='photos';go('progress');}
  else if(a==='exit-test'){dialog(`<h2>Take a little break?</h2><p>This check-in isn’t finished yet.</p><div class="dialog-actions">${button('Keep going','close-dialog','secondary')}${button('Leave check-in','confirm-exit')}</div>`);}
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
  else if(a==='photo-preview'){photoStep='preview';render();}
  else if(a==='remove-draft'){photoDraft=null;photoStep='upload';render();}
  else if(a==='save-photo'){
   if(busy||!photoDraft)return;rememberDraft();busy=true;
   try{const wasComplete=dailySummary(photos,state.checkins).complete;await putPhoto({id:crypto.randomUUID(),owner,date:new Date().toISOString(),localDay:dayKey(),type:analysisType,data:photoDraft.data,note:photoDraft.note});await readPhotos();state.checkins=checkinRecords(photos,state.checkins);persist();dailyController.check();photoDraft=null;photoStep='upload';progressTab='photos';go('progress');toast(analysisType==='skin'&&!wasComplete?'Your daily Skin Story is saved.':'Saved to your private journal.');}finally{busy=false;render();}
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
  else if(a==='demo-profile'){
   const player=previewLeaderboard(state,rankPeriod).find(p=>p.demo&&p.id===el.dataset.id);if(!player)return;
   dialog(`<div class="demo-player-profile">${avatarArt(player.avatarKey,'demo-player-avatar')}<h2>${e(player.name)}</h2><span class="demo-label">Demo player</span><strong class="demo-player-points">${player.score}<small>preview points</small></strong><p>This is an illustrative league participant, not a live account.</p></div><div class="dialog-actions">${button('Close','close-dialog','primary full')}</div>`);
  }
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
  else if(a==='sign-out'){try{await api.logout();}finally{location.reload();}}
  else if(a==='export-data'){const url=URL.createObjectURL(new Blob([JSON.stringify({profile:state.profile,tests:state.tests,activity:state.activity,checkins:state.checkins,preferences:preferences(state),photos},null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='skinscope-private-journal.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Your private journal export is ready.');}
 }catch(error){toast(error.message||'Something went wrong. Please try again.');}
});
document.addEventListener('submit',async event=>{
 const form=event.target;if(!['profileForm','friendSearch','groupCreate','groupJoin'].includes(form.id))return;event.preventDefault();const values=new FormData(form);
 try{
  if(form.id==='profileForm'){
   state.profile.name=String(values.get('name')).trim();state.profile.bio=String(values.get('bio')).trim();
   state.profile.privacy={...state.profile.privacy,...Object.fromEntries(['publicRank','shareStats','shareActivity'].map(k=>[k,!!session&&values.get(k)==='on']))};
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
 getState:()=>state,isComplete:()=>dailySummary(photos,state.checkins).complete,save:()=>saveState(owner,state),
 canPrompt:()=>!document.hidden&&$('#welcome').hidden&&!$('#messageDialog').open&&!$('#cameraDialog').open&&current()[0]!=='photo'&&current()[1]!=='test',
 onPrompt:()=>dialog(`<div class="daily-story-prompt">${art('camera')}<span class="story-label">SKIN STORIES</span><h2>A little photo. A new story.</h2><p>Keep a private photo of your skin today. Small moments make a story, one day at a time.</p>${button('Add today’s photo','daily-photo','primary full')}${button('Remind me in 5 minutes','daily-snooze','secondary full')}${button('Not now','daily-dismiss','small-link full')}</div>`),
 notify(){if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification('Time for your Skin Story',{body:'Add a private skin photo for today.',tag:'skinscope-daily'});}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&initialized){dailyController.check({entry:true});render();}});
window.addEventListener('pagehide',()=>dailyController.stop());
window.addEventListener('pageshow',()=>{if(initialized)dailyController.start();});
init().then(()=>{state.checkins=checkinRecords(photos,state.checkins);saveState(owner,state);initialized=true;dailyController.start();}).catch(()=>{render();toast('Some saved data could not be opened.');});

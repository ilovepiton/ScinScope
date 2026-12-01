import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {companionViews} from '../app/companion-views.js';
import {fresh} from '../app/store.js';
import {modules} from '../app/data.js';
import {art,icon} from '../app/reference-art.js';

function render(overrides={}){
 return companionViews({state:{...fresh(),profile:{name:'Skin Explorer',bio:'',privacy:{}}},photos:[],modules,art,icon,button:(label,action)=>`<button data-action="${action}">${label}</button>`,heading:(title,sub='')=>`<h1>${title}</h1><p>${sub}</p>`,bar:()=>'<div class="bar"></div>',avatar:()=>'<span>Avatar</span>',session:null,rank:()=>null,courses:()=>'<div>Ten tests</div>',photoStep:'type',analysisType:'skin',progressTab:'overview',journalView:'calendar',photoFilter:'all',calendarOffset:0,recentTests:()=>'',pendingTests:()=>'',...overrides});
}
test('Home has one daily action, private stories, ten retained tests and no fabricated records',()=>{
 const html=render().home();assert.match(html,/Take today/);assert.match(html,/Skin Stories/);assert.match(html,/Ten tests/);assert.doesNotMatch(html,/<img|Good morning, Skin\.|podium|demo player/i);
});
test('photo type comes before Camera and Gallery; results disclose unavailable AI',()=>{
 assert.match(render().photo(),/My Skin/);assert.doesNotMatch(render().photo(),/data-action="choose-camera"/);
 assert.match(render({photoStep:'source'}).photo(),/data-action="choose-camera"/);
 const html=render({photoStep:'results',photoDraft:{data:'data:image/jpeg;base64,abc',note:'<script>bad</script>'}}).photo();assert.match(html,/Automated analysis is not connected/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);
});
test('calendar is a six-week grid with real filter and month actions',()=>{
 const html=render().journal();assert.equal((html.match(/class="calendar-day /g)||[]).length,42);assert.match(html,/calendar-prev/);assert.match(html,/data-filter="product"/);
});
test('production controller does not import demo ranking or render a podium',async()=>{
 const source=await readFile(new URL('../app/journey.js',import.meta.url),'utf8');const artSource=await readFile(new URL('../app/flat-art.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/previewLeaderboard|demo-profile|art\('podium'/);assert.doesNotMatch(artSource,/function podium/);
 const css=await readFile(new URL('../app/companion.css',import.meta.url),'utf8');assert.match(css,/data-route="home"\]\[data-sub=""/);assert.match(css,/--blue:#2478ff/);
});

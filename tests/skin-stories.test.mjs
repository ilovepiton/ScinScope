import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {skinStories} from '../app/skin-stories.js';
import {art,icon} from '../app/reference-art.js';

const now=new Date(2026,11,1,12),date=now.toISOString();
test('Skin Stories shows seven real local days and an explicit photo action',()=>{
 const html=skinStories([],[],{art,icon},now);
 assert.equal((html.match(/class="skin-story /g)||[]).length,7);
 assert.match(html,/data-action="daily-photo"/);assert.doesNotMatch(html,/<img|story-saved/);
});
test('only actual skin photos get a thumbnail and daily completion',()=>{
 const photo={id:'skin-one',type:'skin',date,data:'data:image/jpeg;base64,abc'};
 const skin=skinStories([photo],[],{art,icon},now);assert.match(skin,/story-saved/);assert.match(skin,/data-id="skin-one"/);assert.match(skin,/<img/);
 const product=skinStories([{...photo,type:'product'}],[],{art,icon},now);assert.doesNotMatch(product,/story-saved|<img/);
});
test('synced completion without a local image never fabricates a photo',()=>{
 const html=skinStories([],[{day:'2026-12-01',photoId:'remote',date}],{art,icon},now);
 assert.match(html,/story-saved/);assert.match(html,/Saved/);assert.doesNotMatch(html,/<img/);
});
test('the original app shell is active, with Skin Stories as its only design addition',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8'),controller=await readFile(new URL('../app/journey.js',import.meta.url),'utf8');
 assert.match(html,/interface\.css/);assert.match(html,/Roboto\.ttf/);assert.match(html,/skin-stories\.css/);assert.doesNotMatch(html,/companion\.css|NunitoSans/);
 assert.match(controller,/previewLeaderboard/);assert.match(controller,/function home\(\)/);assert.match(controller,/skinStories\(photos,state.checkins/);assert.doesNotMatch(controller,/companionViews|views\(\)\.home/);
});

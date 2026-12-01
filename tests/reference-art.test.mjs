import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {icon,art,courseFigure,avatarArt} from '../app/reference-art.js';

test('quiz variants do not change the agreed Home artwork or profile avatars',()=>{
 const hash=value=>createHash('sha256').update(value).digest('hex');
 const keys=['skin','concern','breakouts','feel','pores','tone','sun','product','sensitive','goal'];
 assert.equal(hash(keys.map(key=>art(key)+courseFigure(key)).join('')),'e7694b7a03246fe142a542e155f69dce2007550fcc6011d569ec79959a20d5c0');
 assert.equal(hash(Array.from({length:12},(_,i)=>avatarArt(i)).join('')),'c062553b76d5fe864ead209587d0681d5a1cd2811d33b2676fff4ea36c655778');
});

test('navigation and camera tools use vector paths instead of small bitmap masks',()=>{
 for(const name of ['home','photo','progress','leaderboard','profile','capture','edit','location','person','stats']){
  assert.match(icon(name),/^<svg/);assert.doesNotMatch(icon(name),/\.png|mask|<image/);
  assert.match(icon(name),/viewBox="0 0 24 24"/);
 }
});
test('task art and badges are flat editable vectors without bitmap renders',()=>{
 for(const name of ['skin','concern','breakouts','feel','pores','tone','sun','product','sensitive','goal']){
  assert.match(courseFigure(name),/^<svg/);assert.match(art(name),/^<svg/);
  assert.doesNotMatch(courseFigure(name)+art(name),/<img|<image|Gradient|<filter|\.webp|\.png|url\(/);
 }
 assert.match(courseFigure('feel'),/course-level-mobile">2/);
 assert.match(courseFigure('feel'),/course-level-desktop">1/);
 assert.doesNotMatch(courseFigure('goal',{unlocked:true}),/translate\(92 91\)/);
 assert.equal(art('normal'),art('skin'));assert.equal(art('profile'),art('skin'));
});
test('twelve preview avatars have distinct flat silhouettes and palettes',()=>{
 const faces=Array.from({length:12},(_,i)=>avatarArt(i));
 assert.equal(new Set(faces).size,12);
 for(const face of faces){assert.match(face,/class="[^"]*flat-avatar/);assert.doesNotMatch(face,/Gradient|<image|<img|<filter/);}
 assert.doesNotMatch(art('podium'),/Gradient|<image|<img|<filter/);
});
test('Main Concern uses round skin and spots, including the magnified spot',()=>{
 const image=art('concern');
 assert.match(image,/<circle cx="57" cy="57" r="44"/);
 assert.equal((image.match(/<circle /g)||[]).length,8);
 assert.doesNotMatch(image,/<rect|h13v13|h12v9/);
});
test('the welcome uses a flat vector bottle, not the prior rendered image',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const bottle=await readFile(new URL('../app/flat-bottle.svg',import.meta.url),'utf8');
 assert.match(html,/src="\.\/app\/flat-bottle\.svg"/);assert.doesNotMatch(html,/welcome-pump-v4\.png/);
 assert.doesNotMatch(bottle,/Gradient|<image|<filter/);
});

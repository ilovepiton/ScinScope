import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {icon,art,courseFigure,avatarArt} from '../app/reference-art.js';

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
 for(const type of ['journal','friends','camera','progress'])assert.doesNotMatch(art(type),/Gradient|<image|<img|<filter/);
});
test('the welcome uses a flat vector bottle, not the prior rendered image',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const bottle=await readFile(new URL('../app/flat-bottle.svg',import.meta.url),'utf8');
 assert.match(html,/src="\.\/app\/flat-bottle\.svg"/);assert.doesNotMatch(html,/welcome-pump-v4\.png/);
 assert.doesNotMatch(bottle,/Gradient|<image|<filter/);
});

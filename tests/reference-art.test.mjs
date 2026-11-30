import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {icon,art,courseFigure} from '../app/reference-art.js';

test('navigation and camera tools use vector paths instead of small bitmap masks',()=>{
 for(const name of ['home','photo','progress','leaderboard','profile','capture','edit','location','person','stats']){
  assert.match(icon(name),/^<svg/);assert.doesNotMatch(icon(name),/\.png|mask|<image/);
  assert.match(icon(name),/viewBox="0 0 24 24"/);
 }
});
test('high-resolution individual illustrations sit inside vector rings and badges',()=>{
 for(const name of ['skin','concern','breakouts','feel','pores','tone','sun','product','sensitive','goal']){
  assert.match(courseFigure(name),/^<svg/);assert.match(courseFigure(name),/<image href="[^"]+art-20261130\//);assert.doesNotMatch(courseFigure(name),/\.png/);
  assert.match(art(name),/^<img/);assert.match(art(name),/width="512" height="512"/);
 }
 assert.match(courseFigure('feel'),/course-level-mobile">2/);
 assert.match(courseFigure('feel'),/course-level-desktop">1/);
 assert.doesNotMatch(courseFigure('goal',{unlocked:true}),/translate\(92 91\)/);
 assert.match(art('normal'),/skin\.webp/);assert.match(art('profile'),/skin\.webp/);
});
test('gradient IDs stay unique when multiple instances are on a page',()=>{
 const markup=art('skin')+courseFigure('skin')+art('podium')+art('feel');
 const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,id] of markup.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(id));
});
test('all eleven generated assets are present with sufficient native resolution',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../app/art-20261130/manifest.json',import.meta.url),'utf8'));
 assert.equal(manifest.assets.length,11);
 for(const asset of manifest.assets){
  assert.ok(asset.width>=512&&asset.height>=512);
  const bytes=await readFile(new URL('../app/art-20261130/'+asset.file,import.meta.url));
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 }
});

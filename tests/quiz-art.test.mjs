import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {modules} from '../app/data.js';
import {answerArt,questionArt} from '../app/quiz-art.js';

const body=svg=>svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>')).replace(/ data-[a-z-]+="[^"]*"/g,'');
test('all 120 answers have four visually distinct illustrations per question',()=>{
 let answers=0;
 for(const module of modules)for(const [q,question] of module.questions.entries()){
  const pictures=question[1].map((_,i)=>answerArt(module.id,q,i));answers+=pictures.length;
  assert.equal(new Set(pictures.map(body)).size,4,`${module.id}, question ${q+1} repeats artwork`);
  for(const image of pictures){assert.match(image,/viewBox="0 0 120 120"/);assert.match(image,/aria-hidden="true"/);assert.doesNotMatch(image,/NaN|undefined|<img|<image|Gradient|<filter|<script/);}
 }
 assert.equal(answers,120);
});
test('all 30 questions have relevant flat vector header artwork',()=>{
 for(const module of modules)for(const q of module.questions.keys()){
  const image=questionArt(module.id,q);assert.match(image,/class="[^"]*quiz-art/);assert.doesNotMatch(image,/data-quiz-art="unsure"|NaN|undefined/);
 }
 assert.match(questionArt('skin',1),/data-quiz-art="cleansing"/);
});
test('cleansing choices show comfortable, tight, combination and oily skin',()=>{
 const states=['comfortable','tight','combination','oily'];
 states.forEach((state,i)=>assert.match(answerArt('skin',1,i),new RegExp(`data-skin-state="${state}"`)));
});
test('skin choices reuse the original Home character with different expressions and poses',()=>{
 const images=Array.from({length:4},(_,i)=>answerArt('skin',1,i));
 for(const image of images){assert.match(image,/class="quiz-character"/);assert.match(image,/#f27574/);assert.doesNotMatch(image,/M28 38q0-24 32-24/);}
 assert.match(images[0],/data-character-pose="wave"/);
 assert.match(images[1],/data-character-pose="stretch"/);
 assert.match(images[2],/data-character-pose="point"/);
 assert.match(images[3],/data-character-mood="wink"/);
});
test('breakout frequency illustrates days, not increasing severity',()=>{
 [1,3,6].forEach((days,i)=>assert.match(answerArt('breakouts',0,i),new RegExp(`data-marked-days="${days}"`)));
 assert.match(answerArt('breakouts',0,3),/data-quiz-art="unsure"/);
});
test('sun exposure uses different clock arcs and different times of day',()=>{
 for(let i=0;i<4;i++)assert.match(answerArt('sun',0,i),new RegExp(`data-duration-level="${i}"`));
 const scenes=Array.from({length:4},(_,i)=>body(answerArt('sun',1,i)));assert.equal(new Set(scenes).size,4);
});
test('quiz renderer uses question and answer positions without changing answer values',async()=>{
 const source=await readFile(new URL('../app/journey.js',import.meta.url),'utf8');
 assert.match(source,/questionArt\(m\.id,testDraft\.index\)/);assert.match(source,/answerArt\(m\.id,testDraft\.index,i\)/);
 assert.doesNotMatch(source,/art\(types\[c\]\|\|m\.id\)/);assert.match(source,/testDraft\.answers\[testDraft\.index\]=Number\(el\.dataset\.index\)/);
});

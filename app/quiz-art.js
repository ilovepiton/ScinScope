const C={blue:'#3179e8',sky:'#ddebff',pale:'#f0f7ff',ink:'#40577a',gold:'#ffd23b',orange:'#f9a43c',coral:'#f67e80',peach:'#ffd0ad',pink:'#ffe7df',purple:'#9575d8',lilac:'#e5dcfa',mint:'#71cba9',green:'#399b78',white:'#ffffff'};
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const rect=(x,y,w,h,r,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const line=(d,color=C.blue,width=5)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group=(x,y,scale,body)=>`<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;
const droplet=(x,y,scale=1,color=C.blue)=>group(x,y,scale,`<path d="M0-15C-4-7-12 1-12 9a12 12 0 0 0 24 0C12 1 4-7 0-15Z" fill="${color}"/>${line('M-6 7q-2 7 4 9','#b8eaff',3)}`);

function badge(kind,color=C.blue){
 const marks={check:line('m-8 0 5 5 11-11',C.white,4),pause:line('M-5-7V7M5-7V7',C.white,4),plus:line('M0-8V8M-8 0H8',C.white,4),question:line('M-6-5q0-9 10-7 9 3 0 11L0 3',C.white,3)+circle(0,9,2,C.white),clock:circle(0,0,10,'none',`stroke="white" stroke-width="2.5"`)+line('M0-6V0l5 3',C.white,3),calendar:rect(-9,-7,18,16,3,C.white)+line('M-9-2H9M-4-10v5M4-10v5',color,2)+circle(-3,4,1.5,color)+circle(3,4,1.5,color)};
 return group(94,94,1,circle(0,0,19,color,'stroke="white" stroke-width="4"')+(marks[kind]||marks.question));
}
function question(){return `<path d="M18 45Q18 19 50 17h23q31 0 31 28v25q0 26-31 26H51L31 110V92Q18 87 18 70Z" fill="${C.sky}"/>${line('M48 40q2-12 15-10 15 3 10 16-2 5-12 10v7',C.blue,7)}${circle(61,78,4,C.blue)}`;}
function face(state='comfortable'){
 let details='';
 if(state==='dry'||state==='tight')details=`<path d="M27 67q13-10 21 3l-5 15-14-2Zm45 2q10-11 20-2l-3 17-15-1Z" fill="#f5b994"/>${line('m33 68 5 7-5 6m48-13-5 7 5 6','#d78f74',3)}`;
 if(state==='tight')details+=line('m12 55 6-7m-6 7 6 7m-6-7h12m84 0-6-7m6 7-6 7m6-7H96','#d78f74',3);
 if(state==='oily')details=droplet(60,34,.5)+droplet(32,75,.38)+droplet(88,75,.38)+line('M31 43q10-11 20-6M70 37q12-4 19 7','#fff2c9',5);
 if(state==='combination')details=`<path d="M35 31h50v13H68v30H52V44H35Z" fill="#92d6f1"/>${droplet(60,38,.3)}${line('M28 73h9m46 0h9','#e9a47f',3)}`;
 if(['redness','sensitive','stinging','spots'].includes(state))details=circle(36,74,12,'#f6a0a0')+circle(84,74,12,'#f6a0a0');
 if(state==='stinging')details+='<path d="m94 26-10 18h10l-6 20 24-27h-13l9-11Z" fill="#f9a43c"/>';
 if(state==='sensitive')details+=group(90,27,.4,`<path d="M-24 28Q-30-10 22-24 23 22-15 28Z" fill="${C.mint}"/>${line('M-18 37Q-2 2 17-17',C.green,5)}`);
 if(state==='spots')details+=[ [40,35],[74,39],[37,75],[80,78],[62,29] ].map(([x,y])=>circle(x,y,4.5,C.coral)).join('');
 return `<g data-skin-state="${state}"><path d="M28 38q0-24 32-24t32 24v28q0 33-32 43Q28 99 28 66Z" fill="${C.peach}"/>${details}${line('M39 54h8m26 0h8',C.ink,4)}${line('M59 58v10h6','#dca17f',3)}${line(state==='comfortable'?'M48 84q12 11 24 0':'M50 86q10 3 20 0',C.ink,3)}</g>`;
}
function faceZone(zone,pores=false){
 const areas={forehead:`<path d="M35 31q25-14 50 0v17H35Z" fill="${C.coral}"/>`,cheeks:circle(38,73,11,C.coral)+circle(82,73,11,C.coral),chin:`<path d="M42 89h36q-18 27-36 0Z" fill="${C.coral}"/>`,nose:`<path d="m56 53-8 24q12 9 24 0l-8-24Z" fill="${C.coral}"/>`};
 const mask=zone==='several'?areas.forehead+areas.cheeks+areas.chin:areas[zone];
 return face('neutral')+`<g opacity=".8">${mask||''}</g>`+(pores?[[43,38],[58,35],[73,38],[37,73],[83,73]].filter((_,i)=>zone==='forehead'?i<3:i>=3).map(([x,y])=>circle(x,y,2,'#b85c76')).join(''):'');
}
function sun(x=60,y=50,size=1){return group(x,y,size,`<g stroke="${C.orange}" stroke-width="5" stroke-linecap="round"><path d="M0-33v-7m0 73v7M-33 0h-7m73 0h7M-24-24l-5-5m53 53 5 5M-24 24l-5 5m53-53 5-5"/></g>${circle(0,0,24,C.gold)}${line('M-9 6q9 7 18 0','#e9a632',3)}`);}
function moon(){return `<path d="M78 14Q47 27 59 59q10 23 39 15Q86 111 50 99 14 86 23 51 31 20 78 14Z" fill="${C.purple}"/>${line('M94 21v12m-6-6h12M104 51v8m-4-4h8',C.gold,3)}`;}
function dayScene(time){
 if(time==='evening')return moon();
 if(time==='varies')return group(-3,18,.65,sun(44,40,.75))+group(55,7,.55,moon())+line('M22 104h76','#a2c9ee',5);
 const positions={morning:[29,64,.55],midday:[60,35,.65],afternoon:[89,64,.55]};
 return sun(...positions[time])+`<path d="M9 85q24-18 49-6t53-2v28H9Z" fill="#b9e8d4"/>${line('M11 78h98','#74bdaf',3)}${time==='morning'?line('M60 48v21m-7-14 7-7 7 7',C.blue,3):time==='afternoon'?line('M52 48v21m-7-7 7 7 7-7',C.blue,3):''}`;
}
function clock(level=1){
 const angles=[-.9,.2,1.3,2.6],angle=angles[level],x=60+25*Math.sin(angle),y=56-25*Math.cos(angle);
 return `<g data-duration-level="${level}">${circle(58,57,41,C.sky)}${circle(58,57,33,C.white)}${circle(58,57,33,'none',`stroke="${C.blue}" stroke-width="6" stroke-dasharray="${[26,62,132,180][level]} 208" transform="rotate(-90 58 57)"`)}${line('M58 31v5m26 21h-5M58 83v-5M32 57h5','#a2bfeb',2)}${line(`M58 57 58 44M58 57 ${x.toFixed(2)} ${y.toFixed(2)}`,C.ink,4)}${circle(58,57,4,C.blue)}</g>`;
}
function duration(level){return clock(level)+group(89,89,.54,sun(0,0,.7));}
function calendar(marked=1,context='plain'){
 const positions=[[32,61],[51,61],[70,61],[89,61],[32,82],[51,82],[70,82]];
 const cells=positions.map(([x,y],i)=>rect(x-6,y-6,12,12,4,i<marked?C.blue:'#e6edf7')+(i<marked?line(`m${x-3} ${y} 2 2 4-5`,C.white,2):'')).join('');
 let tag='';
 if(context==='breakouts')tag=group(95,96,1,circle(0,0,17,C.pink,'stroke="white" stroke-width="3"')+circle(-5,-4,4,C.coral)+circle(5,5,4,C.coral));
 if(context==='product')tag=group(81,78,.31,bottle('cleanser'));
 if(context==='sensitive')tag=group(94,94,.6,`<path d="M-23 23Q-32-14 24-25 24 21-15 25Z" fill="${C.mint}"/>${line('M-19 31 17-18',C.green,4)}`);
 return `<g data-marked-days="${marked}">${rect(15,27,90,75,12,C.sky)}${rect(19,43,82,55,8,C.white)}${line('M35 19v17M85 19v17',C.blue,6)}${cells}${tag}</g>`;
}
function calendarStack(count=2){return group(2,0,.9,Array.from({length:count},(_,i)=>rect(18+i*6,20+i*7,77,75,10,[C.lilac,C.sky,C.white][i%3],`stroke="${C.blue}" stroke-width="2"`)).join('')+line('M42 29v15M89 29v15M31 52h63',C.blue,4)+[0,1,2].map(i=>line(`M36 ${65+i*12}h47`,'#9cc1ed',4)).join(''));
}
function seasons(){
 return circle(60,60,46,C.pale)+group(10,9,.55,sun(30,30,.6))+group(61,10,.5,`<path d="M10 55Q-1 14 64 1 61 47 20 59Z" fill="${C.orange}"/>${line('M13 68 53 15','#c47c31',6)}`)+droplet(33,79,.65)+group(68,73,.65,line('M0-17V17M-15-9l30 18M-15 9l30-18','#90bcf3',5))+line('M60 18v84M18 60h84','#d2e3f6',2);
}
function bottle(kind='cleanser'){
 if(kind==='moisturizer')return rect(17,45,86,56,13,C.lilac)+rect(13,36,94,18,6,C.purple)+rect(28,66,64,20,5,C.white)+droplet(60,73,.4,C.purple);
 if(kind==='sunscreen')return `<path d="M29 17h62l-8 78H37Z" fill="#ffe5a0"/>${rect(35,91,50,16,4,C.orange)}${group(60,55,.54,sun(0,0,.8))}`;
 return rect(31,35,58,72,13,'#9bc7fa')+rect(45,22,28,18,4,C.blue)+`<path d="M42 13h39l16 8v8L77 23H42Z" fill="${C.blue}"/>`+rect(42,59,36,30,7,C.white)+droplet(60,70,.4)+circle(20,65,6,C.sky)+circle(21,46,4,C.sky);
}
function bottles(count=3){
 if(count===0)return line('M15 102h90',C.blue,6)+`<path d="M42 85V42q0-6 6-6h24q6 0 6 6v43Z" fill="none" stroke="#afc9e8" stroke-width="3" stroke-dasharray="5 5"/>${line('M53 29h14','#afc9e8',4)}`;
 const scale=count>4?.37:count>2?.48:.55,cols=count>4?3:count>2?3:count,rowHeight=count>4?51:56;
 return Array.from({length:count},(_,i)=>group(4+(i%cols)*(105/cols),count>4?-1+Math.floor(i/cols)*rowHeight:count>3?3+Math.floor(i/cols)*rowHeight:20,scale,bottle(['cleanser','moisturizer','sunscreen'][i%3]))).join('');
}
function routine(){return rect(14,15,62,87,10,C.sky)+line('M29 38h30M29 55h20M29 72h18',C.blue,4)+group(52,41,.63,bottle('cleanser'));}
function photo(){return rect(12,21,80,74,10,C.sky,'transform="rotate(-9 52 58)"')+rect(25,27,83,77,10,C.white,`stroke="${C.blue}" stroke-width="4"`)+circle(84,47,9,C.gold)+`<path d="m34 91 19-30 17 20 12-15 17 25Z" fill="#91bbf1"/>`;}
function notebook(){return rect(22,17,75,89,9,C.sky)+rect(30,21,63,80,6,C.white)+line('M23 27v63',C.blue,7)+line('M43 40h32M43 54h25M43 68h19','#8aafe4',4)+`<path d="m78 65 9-9 16 16-9 9-17 17-12 4 4-12Z" fill="${C.purple}"/>`+line('m84 62 16 16','#d5c6f4',3);}
function collection(){return group(1,1,.65,photo())+group(47,44,.68,notebook())+group(0,67,.4,bottle('cleanser'));}
function swatches(kind='medium'){
 const palettes={light:['#ffe6d2','#f6cfb2','#ebba99'],medium:['#dcad84','#be8964','#a56d4b'],deep:['#a57050','#805039','#593626']};
 const colors=palettes[kind];return colors.map((fill,i)=>rect(36,20,43,76,10,fill,`transform="rotate(${[-24,0,24][i]} 60 92)"`)).join('')+circle(59,84,4,C.white);
}
function toneEven(varied=false){return circle(43,60,30,'#f2c7a6')+circle(79,60,30,varied?'#bc8664':'#f2c7a6')+line('M25 102h70','#bfd7f2',5)+(varied?circle(81,51,7,'#a97153'):line('M28 53q15-9 29 0m8 0q13-9 28 0','#f9dec7',4));}
function poreLens(level=0){return circle(53,53,37,C.sky)+circle(53,53,28,C.peach)+line('m80 81 24 24',C.blue,11)+[[44,42],[61,43],[39,61],[58,64],[68,59]].map(([x,y])=>circle(x,y,[1.6,3.3,5.3][level],'#cf947e')).join('');}
function shield(){return `<path d="m60 13 38 14v29q0 31-38 51Q22 88 22 56V27Z" fill="#c6eddf"/>${line('m41 59 13 13 26-29',C.green,7)}`;}
function book(){return `<path d="M12 30q24-12 48 0 24-12 48 0v65q-24-12-48 0-24-12-48 0Z" fill="${C.sky}"/>${line('M60 31v64',C.blue,4)}${line('M24 45q12-3 23 0m-23 14q12-3 23 0m25-14q12-3 23 0m-23 14q12-3 23 0','#83ade6',4)}${circle(89,24,16,C.gold)}${line('M83 43h12','#e8a733',4)}`;}
function chart(){return line('M21 19v84h84','#bdd3ee',5)+rect(32,73,15,20,4,C.sky)+rect(56,53,15,40,4,'#98bfff')+rect(80,29,15,64,4,C.blue)+line('M28 59 52 40 72 44 99 16',C.purple,5)+[ [28,59],[52,40],[72,44],[99,16] ].map(([x,y])=>circle(x,y,4,C.purple)).join('');}
function steps(){return rect(15,87,25,17,6,'#b1d5ff')+rect(47,63,25,41,6,'#80b3fb')+rect(79,38,25,66,6,C.blue)+line('M22 65 51 40 84 15',C.purple,4)+circle(22,65,5,C.purple)+circle(51,40,5,C.purple)+circle(84,15,5,C.purple);}
function trophy(){return `<path d="M41 20h38v27q0 26-19 31-19-5-19-31Z" fill="${C.gold}"/>${line('M40 31H27v13q0 14 16 15m36-28h14v13q0 14-16 15',C.orange,6)}${rect(54,76,12,19,3,C.orange)}${rect(39,94,42,10,4,C.gold)}${circle(21,84,12,C.peach)}${circle(100,84,12,'#a96f51')}${line('M10 106q11-20 22 0','#6ba9ef',8)}${line('M89 106q11-20 22 0',C.mint,8)}`;}

const choiceKeys={
 skin:[['oily','dry','combination','comfortable'],['comfortable','tight','combination','oily'],['rarely','seasons','frequent','unsure']],
 concern:[['dry','spots','uneven-tone','routine'],['recent','weeks','months','history'],['comfortable','routine','photos','collection']],
 breakouts:[['breakouts-rare','breakouts-sometimes','breakouts-often','unsure'],['forehead','cheeks','chin','several'],['frequency','location','products','collection']],
 feel:[['comfortable','tight','oily','sensitive'],['morning','cleansing','daytime','evening'],['unchanged','new-product','many-changes','empty-routine']],
 pores:[['nose','pore-cheeks','pore-forehead','unsure'],['pores-small','pores-medium','pores-large','pores-change'],['photos','notes','products','collection']],
 tone:[['tone-light','tone-medium','tone-deep','private'],['even-tone','uneven-tone','tone-change','unsure'],['photos-yes','photos-sometimes','photos-pause','photos-later']],
 sun:[['sun-short','sun-medium','sun-long','sun-longest'],['morning','midday','afternoon','varied-time'],['sun-yes','sun-sometimes','sun-pause','unsure']],
 product:[['products-none','products-two','products-four','products-six'],['cleanser','moisturizer','sunscreen','products'],['products-rare','products-monthly','products-often','routine']],
 sensitive:[['sensitive-rare','sensitive-sometimes','sensitive-often','unsure'],['tight','stinging','redness','none'],['notes-yes','notes-sometimes','notes-pause','notes-later']],
 goal:[['routine','understand','compare','consistent'],['daily','few-days','weekly','own-pace'],['small-steps','progress','learning','sharing']]
};
const questionKeys={skin:['understand','cleansing','seasons'],concern:['understand','history','collection'],breakouts:['breakouts-sometimes','location','notes'],feel:['comfortable','varied-time','routine'],pores:['pores-medium','pores-large','collection'],tone:['tone-medium','uneven-tone','compare'],sun:['sun-medium','varied-time','sun-yes'],product:['products','routine','new-product'],sensitive:['sensitive','redness','notes'],goal:['goal','consistent','sharing']};

function drawing(key){
 if(['comfortable','tight','dry','oily','combination','sensitive','stinging','redness','spots'].includes(key))return face(key);
 if(['forehead','cheeks','chin','nose','several'].includes(key))return faceZone(key);
 if(key.startsWith('pore-'))return faceZone(key.slice(5),true);
 if(key==='unsure')return question();
 if(key==='private')return shield()+badge('pause',C.purple);
 if(key==='seasons')return seasons();
 if(['morning','midday','afternoon','evening'].includes(key))return dayScene(key);
 if(key==='daytime')return sun(60,55,.95);
 if(key==='varied-time')return dayScene('varies');
 if(key==='recent')return clock(0)+badge('plus',C.purple);
 if(key==='weeks')return calendar(4);
 if(key==='months')return calendarStack(2);
 if(key==='history')return calendarStack(3)+badge('clock',C.purple);
 if(key==='routine')return routine();
 if(key==='photos')return photo();
 if(key==='notes')return notebook();
 if(key==='collection')return collection();
 if(key==='products')return bottles(3);
 if(key==='frequency')return calendar(3,'breakouts');
 if(key==='location')return faceZone('several')+group(65,67,.35,`<path d="M60 5q35 0 35 35 0 29-35 65Q25 69 25 40 25 5 60 5Z" fill="${C.blue}"/>${circle(60,39,12,C.white)}`);
 if(key==='rarely')return calendar(1);
 if(key==='frequent')return calendar(5);
 if(key.startsWith('breakouts-'))return calendar({rare:1,sometimes:3,often:6}[key.slice(10)],'breakouts');
 if(key.startsWith('sensitive-'))return calendar({rare:1,sometimes:3,often:6}[key.slice(10)],'sensitive');
 if(key==='cleansing'||key==='cleanser')return bottle('cleanser');
 if(key==='moisturizer'||key==='sunscreen')return bottle(key);
 if(key==='unchanged'||key==='none')return shield();
 if(key==='new-product')return bottle('cleanser')+badge('plus',C.purple);
 if(key==='many-changes')return bottles(3)+badge('plus',C.purple);
 if(key==='empty-routine')return bottles(0)+badge('plus');
 if(key.startsWith('tone-')&&key!=='tone-change')return swatches(key.slice(5));
 if(key==='even-tone'||key==='uneven-tone')return toneEven(key==='uneven-tone');
 if(key==='tone-change')return toneEven(true)+badge('calendar',C.purple);
 if(key.startsWith('pores-'))return key==='pores-change'?poreLens(1)+badge('clock',C.purple):poreLens({small:0,medium:1,large:2}[key.slice(6)]);
 for(const [prefix,body] of [['photos-',photo],['notes-',notebook],['sun-',()=>sun(52,48,.85)]])if(key.startsWith(prefix)){
  const suffix=key.slice(prefix.length),status={yes:'check',sometimes:'calendar',pause:'pause',later:'clock'}[suffix];
  if(status)return body()+badge(status,status==='pause'?C.purple:C.blue);
 }
 if(key.startsWith('sun-'))return duration({short:0,medium:1,long:2,longest:3}[key.slice(4)]);
 if(key.startsWith('products-')){
  const suffix=key.slice(9),count={none:0,two:2,four:4,six:6}[suffix];
  if(count!==undefined)return bottles(count);
  return suffix==='monthly'?calendarStack(2)+group(69,70,.35,bottle('cleanser')):calendar(suffix==='rare'?1:6,'product');
 }
 if(key==='understand')return face('neutral')+group(66,63,.43,circle(25,25,24,C.white,`stroke="${C.blue}" stroke-width="7"`)+line('m43 43 23 23',C.blue,10)+circle(25,25,7,C.coral));
 if(key==='compare')return group(0,14,.6,photo())+group(48,28,.6,photo());
 if(key==='consistent'||key==='daily')return calendar(7);
 if(key==='few-days')return calendar(3);
 if(key==='weekly')return calendar(1)+badge('check');
 if(key==='own-pace')return clock(1)+group(93,92,.5,`<path d="M-23 23Q-32-14 24-25 24 21-15 25Z" fill="${C.mint}"/>${line('M-19 31 17-18',C.green,4)}`);
 if(key==='small-steps')return steps();
 if(key==='progress')return chart();
 if(key==='learning')return book();
 if(key==='sharing')return trophy();
 if(key==='goal')return circle(56,62,42,C.lilac)+circle(56,62,29,C.purple)+circle(56,62,17,C.white)+line('m56 62 42-43m-13 1 13-1-2 13',C.blue,6);
 return question();
}
function svg(key){return `<svg class="illustration reference-art flat-art quiz-art" data-quiz-art="${key}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${drawing(key)}</svg>`;}
export function answerArt(moduleId,questionIndex,choiceIndex){return svg(choiceKeys[moduleId]?.[questionIndex]?.[choiceIndex]||'unsure');}
export function questionArt(moduleId,questionIndex){return svg(questionKeys[moduleId]?.[questionIndex]||'unsure');}

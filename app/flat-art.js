const aliases={normal:'skin',oily:'feel',dry:'feel',combination:'tone'};
const svg=(body,cls='',box='0 0 120 120')=>`<svg class="illustration reference-art flat-art ${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const cast=[
 {skin:'#ffd0a9',nose:'#f3ac83',hair:'#f27574',shirt:'#32b9b0',pants:'#147d94',bg:'#ffede8',cut:'wave',mood:'happy'},
 {skin:'#bd795b',nose:'#a8634b',hair:'#28384b',shirt:'#ffbe3c',pants:'#286995',bg:'#e5f6f5',cut:'curl',mood:'happy'},
 {skin:'#f2b78b',nose:'#dc986e',hair:'#604038',shirt:'#4a9bf5',pants:'#253957',bg:'#e9f2ff',cut:'sweep',mood:'wink'},
 {skin:'#f9c39e',nose:'#e8a881',hair:'#5d88cd',shirt:'#f58a9d',pants:'#336cb5',bg:'#e8f3ff',cut:'bob',mood:'calm'},
 {skin:'#b36c4e',nose:'#9b583e',hair:'#342c3e',shirt:'#ff8e66',pants:'#533f71',bg:'#fff1dc',cut:'bun',mood:'wink'},
 {skin:'#ffd5b7',nose:'#eeb590',hair:'#a66d3d',shirt:'#7e77d7',pants:'#415b91',bg:'#f0edff',cut:'sweep',mood:'happy'},
 {skin:'#e7a478',nose:'#cc8b64',hair:'#374147',shirt:'#43bcb7',pants:'#33627f',bg:'#e1f5f0',cut:'curl',mood:'calm'},
 {skin:'#ffccaa',nose:'#efae89',hair:'#de8545',shirt:'#7bb34c',pants:'#2e6e79',bg:'#fff2d7',cut:'wave',mood:'wink'},
 {skin:'#eac1a7',nose:'#d5a38b',hair:'#7b64a6',shirt:'#e6ad42',pants:'#605b8d',bg:'#f2eafa',cut:'bob',mood:'happy',glasses:true},
 {skin:'#be8164',nose:'#a66a52',hair:'#68433b',shirt:'#72a9ce',pants:'#355d7d',bg:'#e7f2fa',cut:'curl',mood:'happy',beard:true},
 {skin:'#ffe0c1',nose:'#f0b994',hair:'#313b54',shirt:'#d783b3',pants:'#775886',bg:'#f8eaf3',cut:'bun',mood:'calm'},
 {skin:'#bc7953',nose:'#a36746',hair:'#2b3543',shirt:'#8ca753',pants:'#526a3b',bg:'#f0f3df',cut:'sweep',mood:'happy',glasses:true}
];

// Original flat characters: silhouettes and expressions, not raster renders.
function head(key=0,options={}){
 const original=cast[Math.abs(Number(key)||0)%cast.length],p={...original,mood:options.mood||original.mood};
 const backs={
  wave:'M23 64C9 51 13 33 26 27 25 12 42 7 54 12 73 0 96 17 91 35 105 46 99 68 91 79L75 91H35Z',
  curl:'M24 55C9 47 13 32 23 29 19 15 33 8 44 14 48 1 66 4 70 14 84 5 99 20 91 31 103 38 99 52 90 60Z',
  sweep:'M24 64V31C24 6 50 9 68 11 85 4 99 21 92 43L87 71Z',
  bob:'M18 86 21 31C23 4 91 4 95 32L101 88 78 94 37 94Z',
  bun:'M25 69V33C24 8 95 8 93 35L91 72Z'
 };
 const fronts={
  wave:'M24 48C20 26 34 16 50 20 59 9 85 16 92 35L87 50 73 42 70 28C61 43 45 42 37 34L32 50Z',
  curl:'M25 40C16 37 21 23 31 26 29 13 43 13 48 22 56 11 67 17 68 24 79 13 94 24 89 36L84 46 75 34C58 43 43 27 34 40Z',
  sweep:'M24 49V30C28 7 65 17 76 10 93 12 99 29 90 40L85 50 79 29C64 45 43 38 33 34L32 50Z',
  bob:'M22 47V30C29 8 81 9 93 31L95 49H82L78 28C69 43 53 39 44 28L40 48Z',
  bun:'M25 48V31C28 10 88 10 93 34L86 48 78 28C66 36 48 35 36 29L33 49Z'
 };
 const customMouth={tight:'<rect x="46" y="73" width="29" height="12" rx="6" fill="#75494a"/><rect x="49" y="75" width="23" height="5" rx="2" fill="white"/>',curious:'<path d="M50 76q12 11 25-2" fill="none" stroke="#75494a" stroke-width="4" stroke-linecap="round"/>',thoughtful:'<path d="M52 77q7-5 15 0" fill="none" stroke="#75494a" stroke-width="4" stroke-linecap="round"/>'};
 const mouth=customMouth[p.mood]||(p.mood==='happy'?'<path d="M44 71Q60 78 78 68C75 91 51 94 44 71Z" fill="#633c45"/><path d="M46 72Q60 77 76 70L72 78H50Z" fill="white"/><path d="M56 86Q63 79 70 85Q63 91 56 86" fill="#ef818c"/>':p.mood==='wink'?'<path d="M46 75Q60 86 76 73" fill="none" stroke="#75494a" stroke-width="5" stroke-linecap="round"/>':'<path d="M49 77Q61 84 72 76" fill="none" stroke="#75494a" stroke-width="4" stroke-linecap="round"/>');
 const rightEye=p.mood==='wink'?'<path d="M65 54Q72 48 79 54" fill="none" stroke="#393d50" stroke-width="5" stroke-linecap="round"/>':'<rect x="64" y="43" width="16" height="23" rx="7" fill="white"/><rect x="65" y="49" width="7" height="12" rx="3.5" fill="#343d4b"/>';
 const beard=p.beard?`<path d="M31 66Q39 71 45 67L56 72 67 67 86 66 84 81Q79 98 61 98 40 97 34 83Z" fill="${p.hair}"/>`:'';
 const glasses=p.glasses?'<g fill="none" stroke="#314d6c" stroke-width="3.5"><rect x="34" y="42" width="24" height="25" rx="7"/><rect x="62" y="42" width="24" height="25" rx="7"/><path d="M58 52h4"/></g>':'';
 return `<path d="${backs[p.cut]}" fill="${p.hair}"/>${p.cut==='bun'?`<path d="M48 15C32 9 43-8 58-4 77-7 84 8 68 17Z" fill="${p.hair}"/>`:''}<rect x="47" y="77" width="24" height="29" rx="8" fill="${p.skin}"/><path d="M22 52C13 49 13 70 25 72L32 63Z" fill="${p.skin}"/><path d="M87 51C100 46 102 69 88 71L82 62Z" fill="${p.skin}"/><path d="M29 31Q30 17 48 17H72Q91 20 90 42L87 70Q83 91 61 93 34 91 30 72Z" fill="${p.skin}"/>${beard}${options.overlay||''}<rect x="39" y="43" width="17" height="23" rx="7" fill="white"/><rect x="41" y="49" width="7" height="12" rx="3.5" fill="#343d4b"/>${rightEye}<path d="M38 37Q46 32 54 36M65 35Q73 31 80 36" fill="none" stroke="${p.hair}" stroke-width="5" stroke-linecap="round"/><path d="M56 51H64V64Q65 69 59 69H54Z" fill="${p.nose}"/>${mouth}${glasses}<path d="${options.openForehead?'M24 48C20 29 30 17 48 20C58 9 83 16 92 33L88 49 81 40 77 25Q62 35 48 27L35 35 32 49Z':fronts[p.cut]}" fill="${p.hair}"/>`;
}

function portrait(key=0){
 const p=cast[Math.abs(Number(key)||0)%cast.length];
 return `<path d="M18 124V109Q21 93 44 91L60 102 77 91Q102 94 105 110V124Z" fill="${p.shirt}"/>${head(key)}`;
}

function person(key=0,pose='cheer'){
 const p=cast[key%cast.length];
 const arms=pose==='cheer'?`<path d="M34 105 15 82 11 61M86 105l21-28 2-20" fill="none" stroke="${p.shirt}" stroke-width="15" stroke-linecap="round"/><path d="M9 64 3 52Q1 44 8 46L11 49V38Q15 33 18 39L19 49 25 44Q31 43 30 50L21 64Z" fill="${p.skin}"/><path d="m106 59-5-14q0-8 6-5l3 5 1-12q4-5 7 0l-1 14 6-5q7 0 3 7l-11 13Z" fill="${p.skin}"/>`:`<path d="M32 105 17 124 28 139M87 105l14 16-7 19" fill="none" stroke="${p.shirt}" stroke-width="15" stroke-linecap="round"/><rect x="20" y="132" width="16" height="18" rx="7" fill="${p.skin}"/><rect x="85" y="132" width="16" height="18" rx="7" fill="${p.skin}"/>`;
 return `<path d="M38 142 35 189H53L61 151 70 189H88L82 142Z" fill="${p.pants}"/><path d="M33 195H52V207H23Q19 199 33 195ZM71 195H90L99 203Q100 209 91 209H71Z" fill="${p.shirt}"/>${arms}<path d="M32 103Q35 92 48 91L60 98 72 91Q87 94 89 104L85 153H34Z" fill="${p.shirt}"/><path d="M48 93 60 104 72 93" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/>${head(key)}`;
}

function drawing(type){
 if(type==='skin'||type==='profile')return portrait(0);
 if(/^avatar(?:[0-9]|1[01])$/.test(type))return portrait(Number(type.slice(6)));
 if(type==='concern')return '<circle cx="57" cy="57" r="44" fill="#ffc5ad"/><g fill="#f67e80"><circle cx="40" cy="40" r="7"/><circle cx="72" cy="32" r="6"/><circle cx="34" cy="73" r="6"/><circle cx="56" cy="58" r="5"/></g><circle cx="78" cy="76" r="22" fill="#3179e8"/><circle cx="78" cy="76" r="14" fill="#eaf6ff"/><path d="m94 92 15 15" stroke="#3179e8" stroke-width="11" stroke-linecap="round"/><circle cx="78" cy="76" r="6" fill="#f67e80"/>';
 if(type==='breakouts')return '<path d="M13 45Q28 37 45 44L61 48 82 40 107 45V98Q87 106 63 101L39 105 13 99Z" fill="#ffd5a9"/><path d="M13 45Q28 37 45 44L61 48 82 40 107 45V59L83 54 61 61 41 56 13 58Z" fill="#ff9c88"/><path d="M60 17C59 42 43 61 44 82 45 105 77 105 79 83 81 63 63 52 68 17Z" fill="#bd7954"/><path d="M60 10C58 36 53 49 53 75Q53 90 63 90 72 89 70 77C67 56 62 42 68 10Z" fill="#67412c"/><path d="M21 75h13v7H21Zm65 7h13v7H86Z" fill="#f7b782"/>';
 if(type==='feel')return '<path d="M60 9C48 29 24 55 24 78 24 102 41 114 60 114S96 102 96 78C96 55 72 29 60 9Z" fill="#28bdf1"/><path d="M44 50Q32 70 35 84" fill="none" stroke="#a7edff" stroke-width="8" stroke-linecap="round"/><path d="M41 91q20 12 40-1" fill="none" stroke="#149cdb" stroke-width="7" stroke-linecap="round"/>';
 if(type==='pores')return '<path d="M50 14H69L72 47 90 80Q101 100 81 103L69 96Q60 108 50 96L37 103Q18 99 30 81L47 47Z" fill="#ffaeaa"/><path d="M53 21H61L58 63H50Z" fill="#ffd4bd"/><path d="M32 92Q40 80 49 92M71 92Q80 80 89 92" fill="none" stroke="#bf6970" stroke-width="7" stroke-linecap="round"/><g fill="#ee8791"><circle cx="64" cy="66" r="3"/><circle cx="53" cy="75" r="3"/><circle cx="71" cy="80" r="3"/><circle cx="60" cy="87" r="2.5"/></g>';
 if(type==='tone')return '<path d="M17 31Q17 20 29 20H55Q65 21 65 32V82Q63 94 51 94H28Q16 92 17 82Z" fill="#ffdfb7" transform="rotate(-22 41 58)"/><path d="M41 23Q42 13 54 14H78Q89 15 88 28L80 88Q77 99 65 96L43 93Q32 91 35 78Z" fill="#e5a36c"/><path d="M68 29Q74 19 85 25L108 38Q116 43 109 55L80 99Q73 108 63 102L44 91Q35 85 42 76Z" fill="#a96c48"/><path d="m82 39 12 7-24 38-12-7Z" fill="#bd8155"/>';
 if(type==='sun')return '<g stroke="#ffbf21" stroke-width="8" stroke-linecap="round"><path d="M60 9v12m0 78v12M9 60h12m78 0h12M24 24l9 9m54 54 9 9M24 96l9-9m54-54 9-9"/></g><circle cx="60" cy="60" r="28" fill="#ffd23b"/><path d="M43 66q17 14 34 0" fill="none" stroke="#ecaa1a" stroke-width="5" stroke-linecap="round"/>';
 if(type==='product')return '<path d="M22 51Q22 43 31 43H45Q54 43 54 52V105H22Z" fill="#ab82e7"/><path d="M28 31h20v15H28Z" fill="#8562cd"/><rect x="25" y="25" width="26" height="8" rx="3" fill="#ab82e7"/><rect x="29" y="61" width="18" height="29" rx="3" fill="#eee5ff"/><path d="M65 33Q65 25 74 25H91Q100 25 100 34V105H65Z" fill="#8663d8"/><path d="M75 12h14v15H75Z" fill="#6b4fc2"/><path d="M72 7h24v8H72Z" fill="#9c78e3"/><rect x="72" y="45" width="21" height="40" rx="3" fill="#c6aff3"/><path d="m82 52 7 12-7 10-7-10Z" fill="#f4edff"/>';
 if(type==='sensitive')return '<path d="M23 90C8 42 47 22 103 15 104 70 77 110 35 93Z" fill="#65cf84"/><path d="M30 104Q50 62 94 26" fill="none" stroke="#249a65" stroke-width="7" stroke-linecap="round"/><path d="m42 79-4-25m18 9 1-23m-5 31 27-3" fill="none" stroke="#39b975" stroke-width="5" stroke-linecap="round"/>';
 if(type==='goal'||type==='target')return `<circle cx="54" cy="66" r="37" fill="${type==='target'?'#277ceb':'#9d7ae4'}"/><circle cx="54" cy="66" r="26" fill="#f1edff"/><circle cx="54" cy="66" r="16" fill="${type==='target'?'#277ceb':'#9d7ae4'}"/><path d="m54 66 40-44m-1 0 15-3-3 15m-12-12-1 15 13-3" fill="none" stroke="${type==='target'?'#236ee1':'#7454c6'}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(type==='crown')return '<path d="m12 36 25 18L60 22l23 32 25-18-13 65H25Z" fill="#ffd02f"/><path d="m60 57 11 14-11 14-11-14Z" fill="#ffe998"/>';
 if(type==='flame')return '<path d="M62 6C77 29 69 36 80 45L87 33C110 64 99 109 62 114 23 116 10 88 23 62L39 34C35 58 55 55 52 37Z" fill="#ff9c20"/><path d="M61 53C64 72 80 77 75 93 69 111 40 105 42 87 43 73 54 68 61 53Z" fill="#ffe058"/>';
 if(type==='phone')return '<rect x="34" y="7" width="52" height="106" rx="9" fill="#2276f3"/><rect x="39" y="15" width="42" height="88" rx="4" fill="#d9f4ff"/>';
 if(type==='camera')return '<path d="m36 33 8-13h31l9 13H99Q109 33 109 45V94Q109 105 97 105H22Q11 105 11 94V45Q11 33 23 33Z" fill="#2375f3"/><circle cx="60" cy="68" r="24" fill="white"/><circle cx="60" cy="68" r="17" fill="#2375f3"/><rect x="86" y="42" width="12" height="7" rx="3" fill="#b7dcff"/>';
 if(type==='gallery')return '<rect x="12" y="22" width="96" height="84" rx="16" fill="#9d7be6"/><circle cx="39" cy="45" r="10" fill="#e5d9ff"/><path d="m22 94 25-30 17 19 16-26 20 37Z" fill="white"/>';
 if(type==='trophy')return '<path d="M34 17H86V51Q84 81 60 84 36 81 34 51Z" fill="#ffcb2c"/><path d="M34 28H18V44Q18 61 38 64m48-36h16V44Q102 61 82 64" fill="none" stroke="#ffcb2c" stroke-width="8"/><path d="M54 80h12v21H54Z" fill="#edb321"/><rect x="33" y="100" width="54" height="10" rx="4" fill="#ffd354"/>';
 return portrait(0);
}

export function art(type,cls=''){
 type=aliases[type]||type;
 if(type==='podium')return podium(cls);
 return svg(drawing(type),cls);
}

export function avatarArt(key=0,cls=''){
 const p=cast[Math.abs(Number(key)||0)%cast.length];
 return svg(`<rect width="120" height="120" rx="60" fill="${p.bg}"/>${portrait(key)}`,`flat-avatar ${cls}`);
}

export function courseFigure(type,{unlocked=false}={}){
 const locked=['sensitive','goal'].includes(type)&&!unlocked,blue=type==='feel';
 const track=locked?'#e1e9ed':blue?'#d7edf8':'#ffedce',color=locked?'#cbd8df':blue?'#3fbff3':'#ffca29';
 const level=type==='sun'?2:1,mobileLevel=['feel','tone'].includes(type)?2:level;
 const crown=`<g transform="translate(89 88)"><path d="m1 9 8 6 8-11 8 11 8-6-4 27H5Z" fill="#ffca29" stroke="white" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/><text x="17" y="28" text-anchor="middle" fill="white" font-family="Roboto,Arial,sans-serif" font-size="18" font-weight="700" class="course-level-desktop">${level}</text><text x="17" y="28" text-anchor="middle" fill="white" font-family="Roboto,Arial,sans-serif" font-size="18" font-weight="700" class="course-level-mobile">${mobileLevel}</text></g>`;
 const lock='<g transform="translate(92 91)"><rect x="0" y="9" width="26" height="26" rx="5" fill="#7b91ac" stroke="white" stroke-width="3"/><path d="M6 10V6a7 7 0 0 1 14 0v4" fill="none" stroke="#7b91ac" stroke-width="5"/><circle cx="13" cy="21" r="3" fill="white"/><path d="M13 23v5" stroke="white" stroke-width="3"/></g>';
 return svg(`<circle cx="58" cy="58" r="51" fill="white" stroke="${track}" stroke-width="6"/><circle cx="58" cy="58" r="51" fill="none" stroke="${color}" stroke-width="6" stroke-dasharray="${locked?'0 321':'248 73'}" stroke-linecap="round" transform="rotate(-93 58 58)"/><svg x="12" y="12" width="92" height="92" viewBox="0 0 120 120">${drawing(type)}</svg>${locked?lock:crown}`,'reference-course','0 0 128 128');
}

function podium(cls){
 return svg('<rect x="24" y="167" width="101" height="46" rx="7" fill="#bddceb"/><rect x="123" y="138" width="99" height="75" rx="7" fill="#ffcf37"/><rect x="220" y="167" width="98" height="46" rx="7" fill="#ff997c"/>'+`<g transform="translate(28 36) scale(.62)">${person(1,'relaxed')}</g><g transform="translate(128 8) scale(.62)">${person(0)}</g><g transform="translate(226 36) scale(.62)">${person(2,'relaxed')}</g>`+'<g fill="white" font-family="Roboto,Arial,sans-serif" font-weight="700" text-anchor="middle"><text x="73" y="199" font-size="25">2</text><text x="172" y="190" font-size="36">1</text><text x="270" y="199" font-size="25">3</text></g>',cls,'0 0 340 220');
}

export function characterDrawing({key=0,mood='happy',pose='rest',overlay='',openForehead=false}={}){
 const p=cast[Math.abs(Number(key)||0)%cast.length],arms={
  wave:`<path d="M27 109 11 94 12 77" fill="none" stroke="${p.shirt}" stroke-width="13" stroke-linecap="round"/><path d="M6 80V65q3-5 6 0v8l3-14q5-4 7 2l-3 15 7-5q6 0 3 6L17 91Z" fill="${p.skin}"/>`,
  stretch:`<path d="M23 110 17 95 26 81m73 29 5-15-9-14" fill="none" stroke="${p.shirt}" stroke-width="13" stroke-linecap="round"/><path d="M21 88q-5-7 0-13l9-10q6-2 6 4l-3 7 6-2q7 2 2 8l-11 10Zm79 0q5-7 0-13L91 65q-6-2-6 4l3 7-6-2q-7 2-2 8l11 10Z" fill="${p.skin}"/>`,
  think:`<path d="M93 112q19-16-2-28" fill="none" stroke="${p.shirt}" stroke-width="13" stroke-linecap="round"/><path d="m91 87-9-8-7-1q-5-4 0-7l10 3 8-2q7 7-2 15Z" fill="${p.skin}"/>`,
  point:`<path d="M96 112q15-9 5-28" fill="none" stroke="${p.shirt}" stroke-width="13" stroke-linecap="round"/><path d="M94 87V69q3-5 6 0v8l5-3q9 8-2 18Z" fill="${p.skin}"/>`
 };
 return `<g class="quiz-character" data-character-mood="${mood}" data-character-pose="${pose}"><path d="M18 124V109Q21 93 44 91L60 102 77 91Q102 94 105 110V124Z" fill="${p.shirt}"/>${head(key,{mood,overlay,openForehead})}${arms[pose]||''}</g>`;
}
export const flatDrawing=type=>drawing(type);

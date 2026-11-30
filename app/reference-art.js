import {icon as baseIcon} from './icons.js?v=sharp-camera-20261111';
import {art as vectorArt,courseFigure as vectorCourse} from './vector-art.js?v=characters-20261130';

const subjects=['skin','concern','breakouts','feel','pores','tone','sun','product','sensitive','goal','podium'];
const artAliases={normal:'skin',oily:'feel',dry:'feel',combination:'tone',profile:'skin'};
const artUrl=type=>new URL(`./art-20261130/${type}.webp`,import.meta.url).href;
export function art(type,cls=''){
 type=artAliases[type]||type;
 if(!subjects.includes(type))return vectorArt(type,cls);
 return `<img class="illustration reference-art character-art ${cls}" src="${artUrl(type)}" width="${type==='podium'?960:512}" height="${type==='podium'?640:512}" alt="" aria-hidden="true" draggable="false" decoding="async">`;
}
export function courseFigure(type,options={}){
 const artwork=subjects.includes(type)?`<image href="${artUrl(type)}" width="120" height="120" preserveAspectRatio="xMidYMid meet"/>`:'';
 return vectorCourse(type,{...options,artwork});
}

const aliases={capture:'photo',person:'profile',stats:'progress'};
export function icon(name,cls=''){
 return baseIcon(aliases[name]||name,`reference-icon ref-${name} ${cls}`);
}

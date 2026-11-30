import {deviceLeaderboardEntry} from './device-profile.js';

const players=[
 ['sofia','Sofia',0,100,300,1240],['alex','Alex',1,90,280,1130],
 ['mia','Mia',3,80,260,1070],['leo','Leo',2,70,250,990],
 ['emma','Emma',4,60,230,950],['noah','Noah',5,50,210,910],
 ['ava','Ava',6,40,200,850],['lucas','Lucas',7,30,180,790],
 ['chloe','Chloe',8,20,160,730],['daniel','Daniel',9,20,150,680],
 ['hana','Hana',10,10,130,620],['omar','Omar',11,10,120,580]
];

// Only the preview uses these fictional players; they are never sent to the API.
export function previewLeaderboard(state,period='week'){
 const column={week:3,month:4,all:5}[period]??3;
 const demo=players.map(row=>({id:'demo:'+row[0],name:row[1],avatarKey:row[2],score:row[column],demo:true}));
 return [...demo,deviceLeaderboardEntry(state,period)].sort((a,b)=>b.score-a.score||Number(!!b.local)-Number(!!a.local)||a.id.localeCompare(b.id));
}

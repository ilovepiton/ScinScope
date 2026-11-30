import {periodScore} from './store.js';

// A device profile is a real local journal owner, never a server session.
export function prepareDeviceProfile(state,{makeId=()=>crypto.randomUUID()}={}){
 const profile={...state.profile};
 profile.localId=profile.localId||makeId();
 if(!profile.name||profile.name==='Guest')profile.name='Skin Explorer';
 return {...state,profile};
}

export function deviceLeaderboardEntry(state,period){
 return {id:`device:${state.profile.localId}`,name:state.profile.name,avatar:state.profile.avatar,
  score:periodScore(state.activity,period),local:true};
}

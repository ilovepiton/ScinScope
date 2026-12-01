import {icon as baseIcon} from './icons.js?v=sharp-camera-20261111';
export {art,courseFigure,avatarArt} from './flat-art.js?v=round-concern-20261201';

const aliases={capture:'photo',person:'profile',stats:'progress'};
export function icon(name,cls=''){
 return baseIcon(aliases[name]||name,`reference-icon ref-${name} ${cls}`);
}

import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const require=createRequire(import.meta.url),sharp=require(process.env.SHARP_PATH||'sharp');
const sourceRoot=process.argv[2];
if(!sourceRoot)throw new Error('Pass the generated-images directory as the first argument.');
const output=resolve(dirname(fileURLToPath(import.meta.url)),'../app/art-20261130');
const sources={
 skin:'exec-5347bb3b-ae29-4058-a424-fae094a9faaa.png',
 concern:'exec-55235584-4b94-4bd4-a6fc-d493404d57f7.png',
 breakouts:'exec-2d978f3e-5d83-4ea9-9159-c35e619c47ed.png',
 feel:'exec-fa0d14ec-c8d8-4b83-9f8a-f046ad374b22.png',
 pores:'exec-bf2e7a6e-3835-44c1-b060-e26edef33870.png',
 tone:'exec-98aa5dc6-ec57-432a-a248-fc6a2f486b8c.png',
 sun:'exec-a4581f4e-59b0-4325-99cb-ed0ac65acda5.png',
 product:'exec-957306da-8f0b-4a40-86b2-533ee7aaf7a4.png',
 sensitive:'exec-e5b4c24a-039c-4804-b38e-8afa0d25f074.png',
 goal:'exec-85309645-4c81-46ff-b3e2-776428bb83b0.png',
 podium:'exec-8e359159-e1d7-4486-9dc4-9e74191ca242.png'
};
await mkdir(output,{recursive:true});
const assets=[];
for(const [name,source] of Object.entries(sources)){
 const width=name==='podium'?960:512,height=name==='podium'?640:512;
 const info=await sharp(resolve(sourceRoot,source)).resize(width,height,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:92,alphaQuality:100}).toFile(resolve(output,name+'.webp'));
 assets.push({name,source,file:name+'.webp',width:info.width,height:info.height,bytes:info.size});
 console.log(`${name}: ${info.width}x${info.height}, ${info.size} bytes`);
}
await writeFile(resolve(output,'manifest.json'),JSON.stringify({generated:'2026-11-30',method:'Built-in image generation; individual transparent illustrations; resized and encoded to WebP without retouching.',assets},null,2)+'\n');

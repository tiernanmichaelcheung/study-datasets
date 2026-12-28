import {readdir,readFile,writeFile,mkdir,rm,realpath} from 'node:fs/promises';
import {join,resolve,dirname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {datasetSchema,mediaPaths} from './schema.mjs';
const validateOnly=process.argv.includes('--validate');
const out=resolve('dist');
const hash=b=>createHash('sha256').update(b).digest('hex');
function validateImage(b){
  if(!b.length||b.length>10*1024*1024)throw new Error('Image exceeds 10 MB.');
  const sig=b.subarray(0,16);
  if(!(sig.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||
       sig.subarray(0,3).equals(Buffer.from([255,216,255]))||
       ['GIF87a','GIF89a'].includes(sig.subarray(0,6).toString())||
       (sig.subarray(0,4).toString()==='RIFF'&&sig.subarray(8,12).toString()==='WEBP')))throw new Error('Allowed images: PNG, JPEG, GIF, WebP.');
}
const entries=[];let overall=0;
if(!validateOnly){await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});}
for(const entry of (await readdir('datasets',{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  if(!entry.isDirectory())continue;
  const root=await realpath(join('datasets',entry.name));
  const data=datasetSchema.parse(JSON.parse(await readFile(join(root,'dataset.json'),'utf8')));
  if(data.id!==entry.name)throw new Error('Dataset folder and id must match: '+entry.name);
  const bytes=Buffer.from(JSON.stringify(data));const sha256=hash(bytes);
  if(bytes.length>30*1024*1024)throw new Error('Dataset JSON exceeds 30 MB.');
  const files=[];
  for(const path of mediaPaths(data)){
    const file=await realpath(join(root,path));if(!file.startsWith(root+sep))throw new Error('Image path escapes dataset directory');
    const content=await readFile(file);validateImage(content);files.push({path,content,sha256:hash(content),bytes:content.length});
  }
  const length=bytes.length+files.reduce((s,f)=>s+f.bytes,0);overall+=length;
  if(length>350*1024*1024)throw new Error('Dataset exceeds 350 MB; split it.');
  // Include media hashes in the immutable folder so a changed image cannot reuse a prior release path.
  const fingerprint=hash(Buffer.from(sha256+files.map(f=>f.sha256).join(''))).slice(0,16);
  const versionDir='sets/'+data.id+'/v'+data.version+'-'+fingerprint;
  const path=versionDir+'/dataset.json';
  const catalogEntry={id:data.id,name:data.name,description:data.description,version:data.version,schemaVersion:1,cardCount:data.cards.length,path,sha256,bytes:bytes.length,media:files.map(({path,sha256,bytes})=>({path,sha256,bytes}))};
  entries.push(catalogEntry);
  if(!validateOnly){
    await mkdir(join(out,versionDir),{recursive:true});await writeFile(join(out,path),bytes);
    for(const f of files){const target=join(out,versionDir,f.path);await mkdir(dirname(target),{recursive:true});await writeFile(target,f.content);}
  }
  console.log(data.name+': '+data.cards.length+' cards, '+Math.round(length/1024)+' KB');
}
if(overall>900*1024*1024)throw new Error('Published dataset site exceeds the 900 MB safety budget.');
const catalog=JSON.stringify({schemaVersion:1,datasets:entries},null,2);
if(Buffer.byteLength(catalog)>10*1024*1024)throw new Error('Catalog exceeds 10 MB.');
if(!validateOnly){await writeFile(join(out,'catalog.json'),catalog);await writeFile(join(out,'.nojekyll'),'');await writeFile(join(out,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><title>Study datasets</title><body><h1>Study datasets</h1><p><a href="catalog.json">JSON catalog</a></p></body></html>');}
console.log(validateOnly?'All datasets valid.':'Published '+entries.length+' datasets to dist/.');

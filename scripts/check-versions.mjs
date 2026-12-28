// Compare a proposed publication against its parent/base. A changed published folder
// must increase version; removed sets are allowed, but IDs must not be repurposed.
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
const base=process.env.DATASET_BASE_SHA;
if(!base||/^0+$/.test(base)){console.log('No previous commit; skipping version comparison.');process.exit(0);}
const git=(args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});
const paths=git(['diff','--name-only',base,'HEAD','--','datasets/']).trim().split('\n').filter(Boolean);
for(const id of new Set(paths.map(p=>p.split('/')[1]))){
  if(!id)continue;
  const path='datasets/'+id+'/dataset.json';
  if(!existsSync(path))continue;
  let previous;
  try{previous=JSON.parse(git(['show',base+':'+path]));}catch{continue;}
  const now=JSON.parse(readFileSync(path,'utf8'));
  if(now.version<=previous.version)throw new Error('Content changed for '+id+'; increase version above '+previous.version);
}
console.log('Dataset version checks passed.');

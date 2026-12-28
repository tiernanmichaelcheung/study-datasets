import {mkdir,writeFile} from 'node:fs/promises';
const id=process.argv[2];if(!id||!/^[a-z][a-z0-9-]*$/.test(id))throw new Error('Usage: pnpm create-dataset new-set');
const name=process.argv.slice(3).join(' ')||id;
await mkdir('datasets/'+id);
await mkdir('datasets/'+id+'/media');
await writeFile('datasets/'+id+'/dataset.json',JSON.stringify({schemaVersion:1,id,name,description:'',version:1,cards:[{id:'example-1',front:{text:'Example question'},back:{text:'Example answer'}}]},null,2)+'\n');
console.log('Created datasets/'+id+'/dataset.json');

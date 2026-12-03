import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {validate,midi,wav} from '../docs/core.mjs';
const read=f=>JSON.parse(readFileSync(new URL('../docs/'+f,import.meta.url),'utf8'));
const catalog=read('catalog.json');validate(catalog,read('ontology.json'));
const out=process.argv[2]||'build';mkdirSync(out,{recursive:true});for(const x of catalog){const name=out+'/'+x.id+'-r'+x.revision;writeFileSync(name+'.mid',midi(x));writeFileSync(name+'.wav',wav(x));console.log(name+' MIDI + WAV');}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validate,midi,wav} from '../docs/core.mjs';
const read=f=>JSON.parse(readFileSync(new URL('../docs/'+f,import.meta.url),'utf8'));
const c=read('catalog.json'),o=read('ontology.json');
test('catalog validates and IDs are unique',()=>{assert.equal(validate(c,o),true);assert.throws(()=>validate([...c,c[0]],o));});
for(const x of c)test(x.id+' valid MIDI and audible signal data',()=>{const m=midi(x),w=wav(x),d=new DataView(w.buffer);assert.equal(Buffer.from(m.slice(0,4)).toString(),'MThd');assert.equal(Buffer.from(m.slice(14,18)).toString(),'MTrk');assert.deepEqual([...m.slice(-4)],[0,255,47,0]);assert.equal(Buffer.from(w.slice(0,4)).toString(),'RIFF');assert.equal(d.getUint32(4,true),w.length-8);assert.equal(d.getUint32(40,true),w.length-44);assert.equal(d.getUint32(24,true),22050);assert.ok(w.slice(44).some(b=>b!==0));assert.deepEqual(m,midi(x));});

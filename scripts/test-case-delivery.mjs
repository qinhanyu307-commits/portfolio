import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../site/',import.meta.url);
for(const name of ['go','yadea','tomato']){
 const path='assets/case-studies/'+name+'/',originals=JSON.parse(await fs.readFile(new URL(path+'manifest.json',root),'utf8')),delivery=JSON.parse(await fs.readFile(new URL(path+'delivery.json',root),'utf8')),html=await fs.readFile(new URL('watch/'+name+'/index.html',root),'utf8');
 assert.equal(delivery.images.length,originals.parts.length);let before=0,after=0;
 for(const [index,item] of delivery.images.entries()){
  const original=originals.parts[index];assert.equal(item.original,original.file);assert.deepEqual(item.variants.map(v=>v.width),[640,1280,1920]);
  const originalBytes=await fs.readFile(new URL(path+item.original,root));assert.equal(createHash('sha256').update(originalBytes).digest('hex'),original.sha256);before+=originalBytes.length;
  for(const v of item.variants){
   const bytes=await fs.readFile(new URL(path+v.file,root));assert.equal(bytes.length,v.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),v.sha256);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
   assert(html.includes('/'+path+v.file+' '+v.width+'w'),'Responsive candidate missing');
   assert(Math.abs(v.height/v.width-item.height/item.width)<.002);
  }
  assert(html.includes('data-original-src="/'+path+item.original+'"'));after+=item.variants.at(-1).bytes;
 }
 assert(after<before*.4,'Desktop image delivery exceeded the performance budget');
 assert.equal((html.match(/imagesrcset=/g)||[]).length,1,'First image preload missing or duplicated');
 console.log(name+' delivery passed: originals intact, all responsive files present, desktop bytes reduced '+Math.round((1-after/before)*100)+'%.');
}

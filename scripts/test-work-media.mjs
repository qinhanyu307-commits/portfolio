import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
const window={};vm.runInNewContext(await fs.readFile(new URL('../site/work-media.js',import.meta.url),'utf8'),{window,WeakMap,Promise});
class Media extends EventTarget {
 constructor(){super();this.style={opacity:'0'};this.dataset={};this.readyState=0;this.paused=true;this.error=null;this.pending=new Promise((resolve,reject)=>{this.resolve=resolve;this.reject=reject;});}
 play(){return this.pending;}
 pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}
}
const cover=()=>({style:{opacity:'1'},querySelector:()=>({currentSrc:'/cover.jpg'})});
const gsap={killTweensOf(){},to(node,properties){node.style.opacity=String(properties.opacity);}};
const start=(video,image)=>window.__PORTFOLIO_START_PREVIEW__(video,image,1,gsap);
const stop=(video,image)=>window.__PORTFOLIO_STOP_PREVIEW__(video,image,gsap);
const flush=async()=>{await Promise.resolve();await Promise.resolve();};
{
 const video=new Media(),image=cover();start(video,image);
 assert.equal(image.style.opacity,'1');assert.equal(video.style.opacity,'0');
 video.readyState=2;video.paused=false;video.dispatchEvent(new Event('playing'));
 assert.equal(video.style.opacity,'1');assert.equal(image.style.opacity,'1');
 video.dispatchEvent(new Event('waiting'));assert.equal(video.style.opacity,'0');
 video.dispatchEvent(new Event('playing'));assert.equal(video.style.opacity,'1');
 stop(video,image);assert.equal(video.style.opacity,'0');assert.equal(image.style.opacity,'1');
}
{
 const video=new Media(),image=cover();start(video,image);video.reject(new Error('Autoplay denied'));await flush();
 assert.equal(image.style.opacity,'1');assert.equal(video.style.opacity,'0');assert.equal(video.dataset.previewState,'fallback');
}
{
 const video=new Media(),image=cover();start(video,image);stop(video,image);
 video.readyState=4;video.paused=false;video.resolve();video.dispatchEvent(new Event('playing'));await flush();
 assert.equal(image.style.opacity,'1');assert.equal(video.style.opacity,'0','A late play resolution must not reveal a preview after pointer leave');
}
console.log('Media recovery passed: pending/rejected playback retains cover, waiting restores it, and late playback cannot override pointer leave.');

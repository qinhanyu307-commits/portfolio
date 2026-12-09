// Keep the still artwork visible until a hover preview has a playable frame.
(() => {
 const active=new WeakMap();
 const showCover=(video,cover,gsap)=>{
  if(video)gsap?.killTweensOf(video);
  if(cover)gsap?.killTweensOf(cover);
  if(video)video.style.opacity='0';
  if(cover)cover.style.opacity='1';
 };
 window.__PORTFOLIO_STOP_PREVIEW__=(video,cover,gsap)=>{
  const state=video&&active.get(video);state?.cleanup();
  if(video){active.delete(video);video.dataset.previewState='idle';video.pause();}
  showCover(video,cover,gsap);
 };
 window.__PORTFOLIO_START_PREVIEW__=(video,cover,rate,gsap)=>{
  if(!video)return;
  window.__PORTFOLIO_STOP_PREVIEW__(video,cover,gsap);
  const state={cleanup:()=>{}};active.set(video,state);
  const reveal=()=>{
   if(active.get(video)!==state||video.paused||video.error||video.readyState<2)return;
   video.dataset.previewState='playing';
   if(gsap)gsap.to(video,{opacity:1,duration:.4,overwrite:true});else video.style.opacity='1';
  };
  const fallback=()=>{if(active.get(video)!==state)return;video.dataset.previewState='fallback';showCover(video,cover,gsap);};
  state.cleanup=()=>{video.removeEventListener('playing',reveal);video.removeEventListener('waiting',fallback);video.removeEventListener('error',fallback);video.removeEventListener('pause',fallback);};
  video.addEventListener('playing',reveal);video.addEventListener('waiting',fallback);video.addEventListener('error',fallback);video.addEventListener('pause',fallback);
  video.dataset.previewState='loading';video.muted=true;video.playsInline=true;video.preload='auto';video.playbackRate=rate||1;
  const image=cover?.querySelector('img');if(image)video.poster=image.currentSrc||image.src;
  try{Promise.resolve(video.play()).then(reveal).catch(fallback);}catch{fallback();}
 };
})();

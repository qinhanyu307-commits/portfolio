(() => {
 const video=document.querySelector('.go-demo-video video');if(!video)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let visible=false,userPaused=false,expectedPause=false;
 function pause(){if(!video.paused){expectedPause=true;video.pause();}}
 function update(){
  if(!visible||document.hidden||reduced.matches||userPaused){pause();return;}
  video.muted=true;video.play().catch(()=>{/* The poster and native play control remain available. */});
 }
 video.addEventListener('play',()=>{userPaused=false;});
 video.addEventListener('pause',()=>{if(expectedPause){expectedPause=false;return;}if(visible&&!document.hidden)userPaused=true;});
 const preload=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;video.preload='metadata';preload.disconnect();},{rootMargin:'300px'});preload.observe(video);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.25;update();},{threshold:[0,.25]}).observe(video);
 document.addEventListener('visibilitychange',update);window.addEventListener('pageshow',update);reduced.addEventListener('change',update);
})();

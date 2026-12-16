// Navigation for the static Go case; no motion or animation enhancement runs here.
(() => {
 const embedded=parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
 if(embedded)parent.postMessage({type:'portfolio-case-ready'},location.origin);
 function close(event){
  if(embedded){event.preventDefault();parent.postMessage({type:'portfolio-close-video'},location.origin);return;}
  try{if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1){event.preventDefault();history.back();}}catch{}
 }
 document.querySelectorAll('[data-case-back]').forEach(link=>link.addEventListener('click',close));
 addEventListener('keydown',event=>{if(event.key==='Escape'&&embedded)close(event);});
})();

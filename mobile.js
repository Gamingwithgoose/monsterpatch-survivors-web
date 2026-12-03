(() => {
 const control=document.getElementById('web-fullscreen');
 const rotate=document.getElementById('rotate-fullscreen');
 const hint=document.getElementById('rotate-hint');
 const portrait=matchMedia('(any-pointer:coarse) and (orientation:portrait)');
 const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const sync=()=>{const on=!!fullscreen();control.textContent=on?'✕':'⛶';control.setAttribute('aria-label',on?'Exit fullscreen':'Enter fullscreen');control.title=on?'Exit fullscreen':'Fullscreen';rotate.textContent=on?'Exit Fullscreen':'Enter Fullscreen';if(portrait.matches&&typeof state!=='undefined'&&state==='play')pause()};
 async function toggle(){try{if(fullscreen()){screen.orientation?.unlock?.();const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);return}const root=document.documentElement;const enter=root.requestFullscreen||root.webkitRequestFullscreen;if(!enter)throw Error('Fullscreen is not supported in this browser.');await enter.call(root);try{await screen.orientation?.lock?.('landscape')}catch(e){/* Manual rotation remains available. */}if(portrait.matches)hint.textContent='Turn your phone sideways to continue.'}catch(e){hint.textContent='Rotate your phone manually. Fullscreen may not be available in this browser.';control.title='Fullscreen unavailable';}finally{sync()}}
 control.addEventListener('click',toggle);rotate.addEventListener('click',toggle);
 document.addEventListener('fullscreenchange',sync);document.addEventListener('webkitfullscreenchange',sync);
 if(portrait.addEventListener)portrait.addEventListener('change',sync);else portrait.addListener(sync);
 sync();
})();

(() => {
 const current=document.documentElement.dataset.build;
 if(!current)return;
 let pending='',checking=false;
 const notice=document.getElementById('web-update');
 const atTitle=()=>typeof state!=='undefined'&&state==='menu'&&!r;
 function render(){notice.hidden=!(pending&&atTitle());}
 async function check(){if(checking||document.hidden||!navigator.onLine)return;checking=true;try{const res=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!res.ok)return;const info=await res.json();if(typeof info.build==='string'&&/^[a-f0-9]{16}$/.test(info.build)&&info.build!==current){pending=info.build;render()}}catch(e){}finally{checking=false}}
 notice.addEventListener('click',()=>{if(!pending||!atTitle())return;const url=new URL(location.href);url.searchParams.set('build',pending);location.replace(url.href)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('online',check);setInterval(check,60000);setInterval(render,1000);check();
})();

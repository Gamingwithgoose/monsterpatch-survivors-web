'use strict';
const c=document.querySelector('canvas'),g=c.getContext('2d'),panel=document.querySelector('#panel'),W=960,H=540,HUD_H=94;
g.imageSmoothingEnabled=false;
const switchLayout=typeof window!=='undefined'&&window.MP_SWITCH_LAYOUT===true;
function buttonIndex(i){return switchLayout&&i>=0&&i<4?i^1:i}
const images={};function load(n){if(!images[n]){let im=new Image();im.src='assets/'+n+'.png';images[n]=im}return images[n]}
const starters={0:'fireball',3:'ricochet',6:'grove',9:'whimsical',12:'poison',15:'paralyze',195:'bolt',18:'spitfire',21:'finblade',27:'milkglob',33:'quickslash',36:'stab',39:'forcepaw',42:'spicebomb',45:'boneshield',48:'bubble',126:'boomerclaw',189:'sonicblast',171:'brambleseeker',153:'poisonbarbs',54:'bubblesap',192:'inkbomb',201:'tracbat',138:'heartbreakbomb'};
const MAX_RANGE_MULTIPLIER=1.85;
const attacks={
fireball:{name:'Fireball',damage:20,speed:390,cooldown:1.1,range:235,hit:7,desc:'Fast straight projectile.'},
whimsical:{name:'Whimsical',damage:27,speed:230,cooldown:1.6,range:245,hit:8,tracking:true,desc:'Slower, stronger homing projectile.'},
ricochet:{name:'Ricochet',damage:17,speed:320,cooldown:1.35,range:240,hit:7,desc:'Bounces once to another enemy; twice at level 5.'},
grove:{name:'Grove',damage:23,speed:300,cooldown:2,range:230,hit:8,desc:'Kills plant a tree dealing 125% damage on contact.'},
poison:{name:'Poison',damage:17,speed:330,cooldown:1.35,range:235,hit:7,desc:'Two poison ticks, each dealing 25% of hit damage.'},
paralyze:{name:'Paralyze',damage:12,speed:330,cooldown:.725,range:235,hit:7,desc:'10% chance to stop enemies for 1 second; improves at level 5.'},
bolt:{name:'Bolt',damage:25,speed:330,cooldown:1.4,range:245*MAX_RANGE_MULTIPLIER,hit:18,desc:'Random enemy within fixed maximum range; other nearby enemies take 75% splash damage. Range upgrades do not affect Bolt.'},
spitfire:{name:'Spitfire',damage:18,speed:340,cooldown:1.25,range:235,hit:7,desc:'Stops on impact; two flames deal 50% damage per contact second for 2 seconds.'},
finblade:{name:'Fin Blade',damage:22,speed:360,cooldown:1.2,range:240,hit:7,desc:'Pierces one extra enemy, stacking with Pierce.'},
milkglob:{name:'Milk Glob',damage:15,speed:290,cooldown:.95,range:230,hit:8,desc:'Slows enemies 20% for 1 second; half effect on bosses.'},
quickslash:{name:'Quick Slash',damage:30,speed:0,cooldown:.85,range:70,hit:0,fixedRange:true,desc:'Hits up to three nearby enemies; fixed range, no Pierce.'},
stab:{name:'Stab',damage:25,speed:0,cooldown:.85,range:70,hit:0,fixedRange:true,desc:'Hits three nearby enemies; bleed deals 2 HP/sec for 2 seconds. Fixed range.'},
forcepaw:{name:'Force Paw',damage:18,speed:300,cooldown:1.4,range:235,hit:8,desc:'25% chance to confuse a normal enemy for 2 seconds; up to three confused.'},
spicebomb:{name:'Spice Bomb',damage:24,speed:280,cooldown:1.5,range:230,hit:9,desc:'Stops on impact; explosion deals 50% damage, including primary target.'},
boneshield:{name:'Bone Shield',damage:20,speed:0,cooldown:2.5,range:44,hit:0,desc:'Two orbiting bones damage enemies and respawn individually after contact.'},
bubble:{name:'Bubble',damage:16,speed:285,cooldown:1.2,range:235,hit:8,desc:'Bounces once; 25% chance to sleep normal enemies for 1 second.'},
boomerclaw:{name:'Boomerclaw',damage:20,speed:320,cooldown:1.5,range:140,hit:8,desc:'Unlimited Pierce; returns to you, hitting again for 50% damage.'},
sonicblast:{name:'Sonic Blast',damage:18,speed:340,cooldown:1.1,range:235,hit:8,desc:'Knocks enemies back 20 pixels; bosses resist 75%.'},
brambleseeker:{name:'Bramble Seeker',damage:25,speed:270,cooldown:1.5,range:245,hit:8,tracking:true,desc:'Homing plant projectile; slows by 15% for 1.5 seconds.'},
poisonbarbs:{name:'Poison Barbs',damage:15,speed:330,cooldown:1.5,range:235,hit:7,desc:'Four poison ticks at 25% damage each; stacks with Poison.'},
bubblesap:{name:'Bubble Sap',damage:20,speed:300,cooldown:1.4,range:235,hit:8,desc:'Heals 20% of actual damage by day, 10% by night. No Pierce.'},
inkbomb:{name:'Ink Bomb',damage:22,speed:280,cooldown:1.6,range:230,hit:9,desc:'50% explosion splash; blinds normal enemies for 1.5 seconds.'},
tracbat:{name:'TracBat',damage:24,speed:260,cooldown:1.65,range:245,hit:8,tracking:true,desc:'Homing bat retargets after kills, losing 20% damage each time; up to 3 kills.'},
heartbreakbomb:{name:'Heartbreak Bomb',damage:22,speed:280,cooldown:1.8,range:230,hit:9,desc:'50% splash; normal enemies killed by this attack have 10% extra chance of dropping 1 SAT.'}};
for(const n of ['grass','red','yellow','blue','egg','ground','slimeapple','plumberry','peachot','goldenbell','screenwipe','screenwipe2','tree',...Object.keys(attacks),...enemyIds.map(i=>'mon'+i),...shinyIds.map(i=>'shiny'+i)])load(n);
let gameplaySpeed=1;
function toggleSpeed(){if(state==='play'||state==='pause'){gameplaySpeed=gameplaySpeed===1?2:1;if(r)r.gameplaySpeed=gameplaySpeed}}
const keys=new Set();let upgradePadBlocked=false,upgradeKeysBlocked=new Set();let navIndex=0,navButton=null,touchId=null,touchOrigin=null,touchVector={x:0,y:0},touchUsed=false,padPrevious={},padRepeatAt=0,padDirection='';
function menuButtons(){return panel.hidden||!panel.querySelectorAll?[]:[...panel.querySelectorAll('button')].filter(b=>!b.disabled)}
function selectNav(b,scroll=true){if(!b)return;navButton?.classList?.remove('nav-selected');navButton=b;navIndex=menuButtons().indexOf(b);b.classList?.add('nav-selected');if(scroll)b.scrollIntoView?.({block:'nearest',inline:'nearest'})}
function refreshNav(){let bs=menuButtons();if(!bs.length)return;if(!bs.includes(navButton)){navButton=null;selectNav(bs[0],false)}}
function upgradeNavTarget(cards,reroll,current,dir){let i=cards.indexOf(current);if(current===reroll)return dir==='up'?cards.at(-1):null;if(i<0)return cards[0];if(dir==='down')return i===cards.length-1?reroll:null;if(dir==='left')return cards[i-1]||null;if(dir==='right')return cards[i+1]||null;return null}
function moveNav(dir){let bs=menuButtons();if(!bs.length)return;refreshNav();if(panel.className==='upgrade-panel normal-upgrade-panel'){let cards=bs.filter(b=>b.className==='upgrade-card'||b.classList?.contains('upgrade-card')),reroll=bs.find(b=>b.className==='reroll-button');let next=upgradeNavTarget(cards,reroll,navButton,dir);if(next)selectNav(next);return}let current=navButton,rect=current.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;let best=null,score=Infinity;for(const b of bs){if(b===current)continue;let q=b.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;let primary=dir==='left'?-dx:dir==='right'?dx:dir==='up'?-dy:dy,secondary=dir==='left'||dir==='right'?Math.abs(dy):Math.abs(dx);if(primary<3)continue;let v=primary+secondary*3;if(v<score){score=v;best=b}}if(best)selectNav(best);else if(bs.length>1)selectNav(bs[(navIndex+(dir==='left'||dir==='up'?-1:1)+bs.length)%bs.length])}
function confirmNav(){refreshNav();if(navButton&&!navButton.disabled)navButton.click?.()}
let pendingRerollConfirm=null;
function backNav(){if(state==='upgrade'&&pendingRerollConfirm){cancelReroll();return}if(state==='saving'||state==='upgrade'||state==='loot')return;if(state==='play'){pause();return}if(state==='pause'){resume();return}if(state==='options'){r?pause():menu();return}if(state==='confirm'){select();return}if(['hatched','eggInventory','incubateConfirm','nestConfirm'].includes(state)){hatchery();return}if(state==='farm'){menu();return}if(state==='select'||state==='hatchery'||state==='over'){menu();return}}
addEventListener('keydown',e=>{if(e.code==='Tab'&&state==='upgrade'){e.preventDefault();return}if(e.code==='Tab'&&(state==='play'||state==='pause')){e.preventDefault();if(!e.repeat)toggleSpeed();return}keys.add(e.code);let dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'}[e.code];if(dir||['Space','Escape','Enter'].includes(e.code))e.preventDefault();if(e.code==='Escape'){if(!e.repeat)backNav();return}if(state!=='play'){if(state==='upgrade'&&(upgradeKeysBlocked.has(e.code)||e.repeat))return;if(dir)moveNav(dir);else if((e.code==='Space'||e.code==='Enter')&&!e.repeat)confirmNav()}});
addEventListener('keyup',e=>{keys.delete(e.code);upgradeKeysBlocked.delete(e.code)});addEventListener('blur',()=>{keys.clear();upgradeKeysBlocked.clear();touchId=null;touchVector={x:0,y:0}});
function activePad(){return [...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected!==false)}
function padDirectionNow(pad){if(!pad)return '';let pressed=i=>!!pad.buttons?.[i]?.pressed,x=pad.axes?.[0]||0,y=pad.axes?.[1]||0;return pressed(12)?'up':pressed(13)?'down':pressed(14)?'left':pressed(15)?'right':Math.max(Math.abs(x),Math.abs(y))>.35?(Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')):''}
function readPad(t){let pad=activePad();if(!pad){padPrevious={};padDirection='';upgradePadBlocked=false;return}let pressed=i=>!!pad.buttons?.[buttonIndex(i)]?.pressed;let a=pressed(0),b=pressed(1),start=pressed(9),select=pressed(8);if(select&&!padPrevious.select)toggleSpeed();if(start&&!padPrevious.start){if(state==='play')pause();else if(state==='pause')resume()}else if(b&&!padPrevious.b)backNav();else if(a&&!padPrevious.a&&state!=='play')confirmNav();let x=pad.axes?.[0]||0,y=pad.axes?.[1]||0;let dir=pressed(12)?'up':pressed(13)?'down':pressed(14)?'left':pressed(15)?'right':Math.max(Math.abs(x),Math.abs(y))>.55?(Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')):'';if(!r&&(a||b||start||dir)&&!menuMusicStarted){menuMusicStarted=true;menuMusic()}if(state==='upgrade'){if(!padDirectionNow(pad)){upgradePadBlocked=false;padDirection=''}if(dir&&!upgradePadBlocked){moveNav(dir);upgradePadBlocked=true}}else if(state!=='play'&&dir&&(dir!==padDirection||t>=padRepeatAt)){moveNav(dir);padRepeatAt=t+(dir===padDirection?135:320)}padDirection=dir;padPrevious={a,b,start,select}}
function touchMove(e){if(e.pointerId!==touchId||!touchOrigin)return;let dx=e.clientX-touchOrigin.x,dy=e.clientY-touchOrigin.y,d=Math.hypot(dx,dy),scale=Math.min(1,d/35);touchVector=d<4?{x:0,y:0}:{x:dx/d*scale,y:dy/d*scale};e.preventDefault()}
c.addEventListener?.('pointerdown',e=>{if(state!=='play'||!r)return;let rect=c.getBoundingClientRect();let x=(e.clientX-rect.left)*c.width/rect.width,y=(e.clientY-rect.top)*c.height/rect.height;if(x>=0&&x<=100&&y>=0&&y<=60){e.preventDefault();toggleSpeed();return}if(e.pointerType==='mouse'||touchId!==null||y>=H)return;touchUsed=true;touchId=e.pointerId;touchOrigin={x:e.clientX,y:e.clientY};touchVector={x:0,y:0};c.setPointerCapture?.(e.pointerId);e.preventDefault()});c.addEventListener?.('pointermove',touchMove);
for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener?.(event,e=>{if(e.pointerId===touchId){touchId=null;touchOrigin=null;touchVector={x:0,y:0}}});
let touchPause=document.querySelector('#touch-pause');if(touchPause)touchPause.onclick=()=>{if(state==='play')pause()};
function syncTouch(){touchPause?.classList?.toggle('visible',state==='play'&&(touchUsed||navigator.maxTouchPoints>0))}
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const saveKey='mp-survivors-run-v5',metaKey='mp-survivors-v0',optionKey='mp-survivors-options';
let saved=read(metaKey,{points:0,eggs:0,shinySeen:[]}),opts=read(optionKey,{music:28,sfx:45});saved.shinySeen??=[];saved.unlocked=[...new Set([...[0,3,6,9,12,15],...(saved.unlocked||[])])];saved.hatchery??=[];opts.mp3eTrack??='r1_d';opts.miniTrack??='vs_wild';opts.bossTrack??='vs_legend';
normalizeEconomy(saved);
const colors={uncommon:'#79bf73',common:'#c5e6b0',rare:'#72c5ff',epic:'#c38aff',legendary:'#ffd16b'};
const music=new Audio('assets/music.mp3');music.loop=true;
let activeTrack=null,menuMusicStarted=false;
function menuMusic(){if(r)return;if(activeTrack==='menu-intro.mp3'||activeTrack==='menu-loop.mp3'){music.play().catch(()=>{});return}activeTrack='menu-intro.mp3';music.loop=false;music.src='assets/menu-intro.mp3';music.play().catch(()=>{})}
music.onended=()=>{if(r&&r.victoryAt!==null&&activeTrack==='victory-intro.mp3'){activeTrack='victory-loop.mp3';music.src='assets/'+activeTrack;music.loop=true;music.play().catch(()=>{});return}if(!r&&activeTrack==='menu-intro.mp3'){activeTrack='menu-loop.mp3';music.src='assets/menu-loop.mp3';music.loop=true;music.play().catch(()=>{})}};
function unlockMenuAudio(){if(!r)menuMusic()}
addEventListener('pointerdown',unlockMenuAudio);addEventListener('keydown',unlockMenuAudio);

function musicMode(){return r?.enemies.some(e=>e.hp>0&&e.boss===2)?'bossTrack':r?.enemies.some(e=>e.hp>0&&e.boss===1)?'miniTrack':'waveTrack'}
function victoryMusic(){if(activeTrack==='victory-intro.mp3'||activeTrack==='victory-loop.mp3'){music.play().catch(()=>{});return}activeTrack='victory-intro.mp3';music.loop=false;music.src='assets/'+activeTrack;music.play().catch(()=>{})}
function syncMusic(force=false){if(r?.victoryAt!==null&&r?.victoryAt!==undefined){victoryMusic();return}music.loop=true;let mode=musicMode(),group=mode==='waveTrack'?'wave':'battle',pool=musicTracks[group],key=opts[mode],track=pool[key]||Object.values(pool)[0];if(!track)return;if(activeTrack!==track.file){music.src='assets/'+track.file;activeTrack=track.file;music.play().catch(()=>{})}else if(force)music.play().catch(()=>{})}
const effects={};for(const n of ['cast','xp','level','click','heal'])effects[n]=new Audio('assets/'+n+'.mp3');
const castVoices=Array.from({length:5},()=>new Audio('assets/cast.mp3'));let castVoice=0;
function volume(){music.volume=opts.music/100;for(const [n,a] of Object.entries(effects))a.volume=Math.max(0,Math.min(1,opts.sfx/100*(n==='cast'?1:.7)));for(const a of castVoices)a.volume=Math.max(0,Math.min(1,opts.sfx/100))}volume();
let lastSound={};function sound(n){let t=performance.now();if(t-(lastSound[n]||0)<85)return;lastSound[n]=t;let a=n==='cast'?castVoices[castVoice++%castVoices.length]:effects[n];a.currentTime=0;a.play().catch(()=>{})}
let state='menu',r=null,notice='',noticeTime=0,flash=0;
function persist(){write(metaKey,saved);backupSave().catch(()=>{})}
let saveQueue=Promise.resolve(),suspendedRun=read(saveKey,null);
function validRun(value){return !!(value&&[5,6].includes(value.version)&&value.run&&value.run.p&&value.run.weapons&&Number.isFinite(value.run.elapsed)&&(!value.run.runId||!saved.retiredRuns.includes(value.run.runId)))}
function setRun(value){suspendedRun=value;try{return value?write(saveKey,value):(localStorage.removeItem(saveKey),true)}catch{return false}}
function backupSave(){const ok=write(metaKey,saved)&&write(optionKey,opts)&&(suspendedRun?write(saveKey,suspendedRun):setRun(null));return ok?Promise.resolve(true):Promise.reject(Error("Browser storage unavailable"))}
async function saveAndClose(){if(state==="saving")return;state="saving";ui("Saving run...","");let snapshot={version:6,run:JSON.parse(JSON.stringify(r))};try{if(!setRun(snapshot))throw Error("Browser storage unavailable");await backupSave();if(JSON.stringify(read(saveKey,null))!==JSON.stringify(snapshot))throw Error("Save verification failed");menu()}catch(e){state="pause";ui("Save failed",String(e.message||e));button("Retry Save & Return",saveAndClose);button("Resume",resume)}}
const attackOwners={fireball:0,ricochet:3,grove:6,whimsical:9,poison:12,paralyze:15,bolt:195,spitfire:18,finblade:21,milkglob:27,quickslash:33,stab:36,forcepaw:39,spicebomb:42,boneshield:45,bubble:48,boomerclaw:126,sonicblast:189,brambleseeker:171,poisonbarbs:153,bubblesap:54,inkbomb:192,tracbat:201,heartbreakbomb:138};
function attackUnlocked(key){return Object.hasOwn(attackOwners,key)&&saved.unlocked.includes(attackOwners[key])&&(key!=='bolt'||r?.baseId===195||(r?.level||0)>=10)}
const signatureUpgrades={fireball:'Two back-to-back projectiles',whimsical:'2x homing turn speed',ricochet:'Second ricochet',grove:'1.5x tree contact damage',poison:'1.5x poison damage per tick',paralyze:'15% paralysis chance; duration 1.5 seconds',spitfire:'Flames last 3 seconds',finblade:'One more innate Pierce',milkglob:'30% slow for 1.5 seconds',quickslash:'Hits up to 4 targets',stab:'Bleed damage 4 HP/sec',forcepaw:'Confusion lasts 3 seconds',spicebomb:'Explosion radius +50%',boneshield:'Four orbiting bones',bubble:'35% sleep chance; duration 1.5 seconds',boomerclaw:'Return damage 75%',sonicblast:'Knockback 35 pixels',brambleseeker:'25% slow for 2 seconds',poisonbarbs:'Poison ticks deal 37.5% damage',bubblesap:'Heal 30% by day / 15% by night',inkbomb:'Blind lasts 2.5 seconds',tracbat:'Up to five kills per bat',heartbreakbomb:'20% extra SAT drop chance'};
function upgradeDescription(key,level){if(key==='boomerclaw'&&level===4)return 'Travel distance +50%';if(key==='boneshield'&&level===4)return 'Orbit radius +25%';if(key==='bolt'&&level>=4)return level===4?'Splash radius +50%':'Two falling strikes';return level===2||level===4?'Ability cooldown -3%':level===3?'Attack damage +10%':signatureUpgrades[key]}
const evolutionBuffs=[{hp:100,damage:1,cooldown:1,speed:1,radius:1},{hp:125,damage:1.15,cooldown:.95,speed:1.05,radius:1.10},{hp:150,damage:1.30,cooldown:.90,speed:1.10,radius:1.20}];
function evolutionTier(){return Math.max(0,Math.min(2,r?.evolutionTier??0))}
function evolutionBuff(){return evolutionBuffs[evolutionTier()]}
function maxHP(){return evolutionBuff().hp}
function applyEvolution(tier){if(tier<=evolutionTier())return;let old=maxHP();r.evolutionTier=tier;r.p.hp=Math.min(maxHP(),r.p.hp+maxHP()-old)}
function attackStats(key,level){return {damage:attacks[key].damage*(1+(level>=3?.10:0)+(level>=6?.15:0))*evolutionBuff().damage,cooldown:attacks[key].cooldown*Math.pow(.97,Number(level>=2)+Number(!['bolt','boneshield','boomerclaw'].includes(key)&&level>=4))*evolutionBuff().cooldown,bounces:key==='ricochet'?(level>=5?2:1):key==='bubble'?1:0}}
function clearRun(){setRun(null);backupSave().catch(()=>{})}
function ui(title,body){navButton=null;navIndex=0;panel.hidden=false;panel.replaceChildren();panel.className='';let h=document.createElement('h1');h.textContent=title;panel.append(h);if(body){let b=document.createElement('p');b.textContent=body;panel.append(b)}}
function button(name,fn,disabled=false,parent=panel){let b=document.createElement('button');b.textContent=name;b.disabled=disabled;b.onclick=()=>{sound('click');fn()};b.addEventListener?.('pointerenter',()=>{if(!b.disabled)selectNav(b,false)});parent.append(b);return b}
function card(parent,title,desc,icon,fn){let b=button('',fn,false,parent);b.className='upgrade-card';if(icon){let im=document.createElement('img');im.src='assets/'+icon+'.png';b.append(im)}let h=document.createElement('strong');h.textContent=title;b.append(h);if(desc){let p=document.createElement('span');p.textContent=desc;b.append(p)}return b}
function row(){let d=document.createElement('div');d.className='cards';panel.append(d);return d}
function menu(){state='menu';r=null;menuMusic();ui('','');panel.replaceChildren();panel.className='title-panel';let logo=document.createElement('img');logo.className='title-logo';logo.src='assets/ui-logo.png';logo.alt='Monsterpatch';let subtitle=document.createElement('div');subtitle.className='title-sub';subtitle.textContent='SURVIVORS';let actions=document.createElement('div');actions.className='title-actions';panel.append(logo,subtitle,actions);button('New Run',select,false,actions);button('Continue Run',continueRun,!validRun(suspendedRun),actions);button('Hatchery',hatchery,false,actions);button('Farm',farm,false,actions);button('Options',options,false,actions);button('Save & Quit',exitGame,false,actions);let footer=document.createElement('div');footer.className='title-footer';footer.textContent='Web Test Build | v0.8 | ';appendSatBalance(footer);panel.append(footer)}
async function exitGame(){try{await backupSave();ui("Saved","You can safely close this browser tab.");button("Back",menu)}catch(e){ui("Save failed",String(e.message||e));button("Retry",exitGame);button("Back",menu)}}
function options(){const fromPause=!!r;state='options';ui('Options','');panel.className='options-panel';let list=document.createElement('div');list.className='option-list';panel.append(list);
function setting(label,get,change){let row=document.createElement('div');row.className='option-row';let name=document.createElement('label');name.textContent=label;let value=document.createElement('span');value.className='value';value.textContent=get();row.append(name);function arrow(dir){let b=button('',()=>{change(dir);value.textContent=get();write(optionKey,opts);backupSave().catch(()=>{})},false,row);b.setAttribute?.('aria-label',label+(dir<0?' previous':' next'));let im=document.createElement('img');im.src='assets/ui-'+(dir<0?'left':'right')+'.png';im.alt=dir<0?'Previous':'Next';b.append(im)}arrow(-1);row.append(value);arrow(1);list.append(row)}
for(const [key,label] of [['music','Music Volume'],['sfx','SFX Volume']])setting(label,()=>opts[key]+'%',dir=>{opts[key]=Math.max(0,Math.min(100,opts[key]+dir*10));volume();if(key==='sfx')sound('click')});
for(const [key,label,group] of [['waveTrack','Wave Track','wave'],['miniTrack','Mini-Boss Theme','battle'],['bossTrack','Boss Theme','battle']]){let pool=musicTracks[group],ids=Object.keys(pool);setting(label,()=>pool[opts[key]]?.label||pool[ids[0]].label,dir=>{opts[key]=ids[(Math.max(0,ids.indexOf(opts[key]))+dir+ids.length)%ids.length]})}
if(!fromPause){button('Export Save',exportBrowserSave);button('Import Save',importBrowserSave)}button('Back',fromPause?pause:menu)}
// Economy and incubation. Metadata contains all imported species, including legends.
const eggRules={common:250,uncommon:500,rare:1000,epic:2000,legendary:4000};
const eggPrice=500,nestPrices={4:500,5:750,6:1000};
function eggRarity(roll=Math.random()){return roll<.43?'common':roll<.63?'uncommon':roll<.88?'rare':roll<.99?'epic':'legendary'}
function baseSpecies(id){return baseSpeciesMap[id]??Number(id)}
function speciesRarity(id){return baseEggTiers[baseSpecies(id)]||'common'}
function playableSpecies(id){return Object.hasOwn(starters,Number(id))}
function allEggPool(rarity){return Object.keys(baseEggTiers).map(Number).filter(id=>baseEggTiers[id]===rarity)}
function eggPool(rarity){return allEggPool(rarity).filter(playableSpecies)}
function eggAvailable(e){return e.species!=null?playableSpecies(baseSpecies(e.species)):!e.rarity||eggPool(e.rarity).length>0}

function makeIncubation(egg){
 const rarity=egg.rarity|| (egg.species!=null?speciesRarity(egg.species):eggRarity());
 const pool=eggPool(rarity);
 const species=egg.species!=null?baseSpecies(egg.species):pool[Math.floor(Math.random()*pool.length)];
 if(species==null||!Object.hasOwn(monNames,species))throw Error('Empty egg pool: '+rarity);
 return {species,rarity,known:egg.known??(egg.species!=null),kos:egg.kos??0,required:egg.required??eggRules[rarity]};
}
function normalizeEconomy(s){
 s.sats=Math.max(0,Math.floor(Number(s.sats)||0));
 s.eggs=Math.max(0,Math.floor(Number(s.eggs)||0));
 s.hatched=s.hatched&&typeof s.hatched==='object'?s.hatched:{};
 s.retiredRuns=Array.isArray(s.retiredRuns)?s.retiredRuns:[];
 s.eggInventory=Array.isArray(s.eggInventory)?s.eggInventory:[];
 s.nests=Math.max(3,Math.min(6,Math.floor(Number(s.nests)||3)));
 if(!s.eggEconomyVersion){
  // Legacy eggs already had known rarity; retain it rather than reroll.
  for(const e of s.hatchery||[])if(e)s.eggInventory.push({rarity:e.rarity||'common',legacy:true});
  s.hatchery=[];s.eggEconomyVersion=1;
 }
 s.hatchery=Array.isArray(s.hatchery)?s.hatchery:[];
 s.hatchery.length=s.nests;
 for(let i=0;i<s.nests;i++)s.hatchery[i]??=null;
 s.unlocked=[...new Set((s.unlocked||[]).map(baseSpecies).filter(id=>Object.hasOwn(baseEggTiers,id)))];
 s.shinySeen=[...new Set((s.shinySeen||[]).map(baseSpecies).filter(id=>Object.hasOwn(baseEggTiers,id)))];
 let merged={};for(const [id,n] of Object.entries(s.hatched)){let base=baseSpecies(id);merged[base]=(merged[base]||0)+(Number(n)||0)}s.hatched=merged;
 for(const e of [...s.eggInventory,...s.hatchery])if(e&&e.species!=null)e.species=baseSpecies(e.species);for(let i=0;i<s.hatchery.length;i++){let e=s.hatchery[i];if(e&&!eggAvailable(e)){s.eggInventory.push({...e});s.hatchery[i]=null}}
 s.eggEconomyVersion=2;
 return s;
}
function buyEgg(){if(saved.sats<eggPrice)return false;saved.sats-=eggPrice;saved.eggInventory.push({});persist();return true}
function buyNest(){let next=saved.nests+1,cost=nestPrices[next];if(saved.eggs<10||!cost||saved.sats<cost)return false;saved.sats-=cost;saved.nests=next;saved.hatchery.push(null);persist();return true}
function incubate(slot,index){
 if(slot<0||slot>=saved.nests||saved.hatchery[slot]||!saved.eggInventory[index])return false;
 let item=saved.eggInventory[index];if(!item.rarity&&item.species==null){item.rarity=eggRarity();if(!eggAvailable(item)){persist();return false}}if(!eggAvailable(item))return false;let egg=makeIncubation(item);
 saved.eggInventory.splice(index,1);saved.hatchery[slot]=egg;persist();return true;
}
function advanceEggs(){
 for(const e of saved.hatchery){if(!e||e.kos>=e.required||!playableSpecies(baseSpecies(e.species)))continue;e.kos++;if(e.kos===e.required){tell('An egg is ready to hatch!');persist()}}
}
function hatchEgg(slot){
 const e=saved.hatchery[slot];if(!e||e.kos<e.required||!playableSpecies(baseSpecies(e.species)))return null;
 let id=baseSpecies(e.species),prior=Number(saved.hatched[id])||0;
 let shiny=shinyIds.includes(id)&&(!saved.shinySeen.includes(id)&&prior>=100||Math.random()<1/256);
 let fresh=!saved.unlocked.includes(id),newShiny=shiny&&!saved.shinySeen.includes(id);
 if(fresh)saved.unlocked.push(id);
 if(newShiny)saved.shinySeen.push(id);
 saved.hatched[id]=prior+1;saved.eggs++;saved.hatchery[slot]=null;persist();
 return {id,shiny,fresh,newShiny};
}
function satReward(e,roll=Math.random()){
 if(e.final)return 100;if(e.boss===2)return 50;if(e.boss===1)return 15;
 let stage=e.stage||1;return roll<(.05+stage*.05)?stage:0;
}
function survivalBonus(elapsed){return Math.floor(Math.max(0,Math.min(2400,elapsed))/60)*5}
function satBalance(){return saved.sats+' SATs'}
function appendSatBalance(parent){let d=document.createElement('span');d.className='sat-balance';let im=document.createElement('img');im.src='assets/sats.png';im.alt='';let label=document.createElement('span');label.textContent=satBalance();d.append(im,label);parent.append(d)}
function eggName(e){return e.species!=null?monNames[e.species]+' Egg':e.rarity?e.rarity[0].toUpperCase()+e.rarity.slice(1)+' Egg':'Mystery Egg'}
function eggIcon(e){return e.rarity?'egg-'+e.rarity:e.species!=null?'egg-'+speciesRarity(e.species):'egg-mystery'}
function farm(){
 state='farm';ui('Farm','');panel.className='farm-panel';appendSatBalance(panel);
 let im=document.createElement('img');im.src='assets/farmer-ben.png';im.className='farmer-ben';panel.append(im);
 let p=document.createElement('p');p.textContent='Farmer Ben: Would you like to buy a Mystery Egg for 500 SATs?';panel.append(p);
 let e=document.createElement('img');e.src='assets/egg-mystery.png';e.className='farm-egg';panel.append(e);
 button('Yes - 500 SATs',()=>{if(buyEgg())farm()},saved.sats<eggPrice);
 button('No',menu);
}
function hatchery(){
 state='hatchery';ui('Hatchery',saved.hatchery.filter(Boolean).length+' / '+saved.nests+' nests | '+saved.eggs+' hatched | '+satBalance());panel.className='hatchery-panel';
 let d=document.createElement('div');d.className='nest-grid';panel.append(d);
 for(let i=0;i<6;i++){
  let e=saved.hatchery[i];
  if(i>=saved.nests){let price=nestPrices[i+1];card(d,'Nest '+(i+1),saved.eggs<10?'Unlock at 10 hatches':i===saved.nests?price+' SATs':'Purchase previous nest',null,()=>nestConfirm()).disabled=saved.eggs<10||i!==saved.nests;continue}
  if(!e){card(d,'Empty nest','Select egg',null,()=>eggInventory(i));continue}
  let ready=e.kos>=e.required&&playableSpecies(baseSpecies(e.species));
  // Do not reveal the species of incubating mystery eggs.
  let b=card(d,e.known?eggName(e):e.rarity[0].toUpperCase()+e.rarity.slice(1)+' Egg',ready?'Ready to Hatch!':e.kos+' / '+e.required+' KOs',eggIcon(e),()=>revealHatch(i));b.disabled=!ready;b.style.borderColor=colors[e.rarity];
 }
 button('Egg inventory ('+saved.eggInventory.length+')',()=>eggInventory(null));button('Back',menu);
}
function nestConfirm(){state='nestConfirm';let next=saved.nests+1,cost=nestPrices[next];ui('Expand Hatchery','Purchase nest '+next+' for '+cost+' SATs?');button('Yes',()=>{buyNest();hatchery()},saved.sats<cost||saved.eggs<10);button('No',hatchery)}
function eggInventory(slot){
 state='eggInventory';ui('Egg inventory',saved.eggInventory.length+' eggs');panel.className='hatchery-panel';
 let groups=new Map();saved.eggInventory.forEach((e,i)=>{let key=JSON.stringify(e);let group=groups.get(key);if(group)group.count++;else groups.set(key,{e,i,count:1})});
 let d=document.createElement('div');d.className='nest-grid';panel.append(d);
 for(const {e,i,count} of groups.values()){let b=card(d,eggName(e)+' x'+count,!eggAvailable(e)?'Future content update':slot==null?'Choose an empty nest first':'Incubate',eggIcon(e),()=>incubateConfirm(slot,i));b.disabled=slot==null||!eggAvailable(e)}
 button('Back',hatchery)
}
function incubateConfirm(slot,i){let e=saved.eggInventory[i];if(!e){hatchery();return}state='incubateConfirm';ui('Incubate egg','Incubate this '+eggName(e)+'? It cannot be removed until it hatches.');button('Yes',()=>{incubate(slot,i);hatchery()});button('No',()=>eggInventory(slot))}
function revealHatch(slot){
 let result=hatchEgg(slot);if(!result)return;
 state='hatched';ui('Egg hatched!',monNames[result.id]+(result.shiny?' (Shiny)':'')+(result.fresh||result.newShiny?' unlocked!':' | Hatched: '+saved.hatched[result.id]));
 let im=document.createElement('img');im.src='assets/portrait-'+(result.shiny?'shiny':'mon')+result.id+'.png';im.className='hatch-icon hatch-reveal';panel.append(im);
 button('Back to Hatchery',hatchery)
}

function select(){state='select';ui('Select your MoN','');panel.className='roster-panel';let d=document.createElement('div');d.className='roster-grid';panel.append(d);for(const id of saved.unlocked.filter(playableSpecies)){for(const shiny of [false,true]){if(shiny&&(!saved.shinySeen.includes(id)||!shinyIds.includes(id)))continue;let atk=starters[id]||starters[baseSpecies(id)]||'fireball';card(d,monNames[id]+(shiny?' (Shiny)':''),'','portrait-roster-'+(shiny?'shiny':'mon')+id,()=>confirmMon(id,atk,shiny))}}button('Back',menu)}
function confirmMon(id,atk,shiny){state='confirm';let a=attacks[atk];ui(monNames[id]+(shiny?' (Shiny)':''),'Hatched: '+(saved.hatched[id]||0));let im=document.createElement('img');im.className='hatch-icon';im.src='assets/portrait-'+(shiny?'shiny':'mon')+id+'.png';panel.append(im);let d=document.createElement('div');d.className='attack-details';let icon=document.createElement('img');icon.src='assets/'+atk+'.png';d.append(icon);let details=document.createElement('div');let name=document.createElement('strong');name.textContent=a.name;let info=document.createElement('p');info.textContent=a.desc;let stats=document.createElement('p');stats.textContent='Damage: '+a.damage+' | Cooldown: '+a.cooldown+'s | Range: '+a.range+' | Speed: '+a.speed;details.append(name,info,stats);d.append(details);panel.append(d);button('Confirm',()=>start(id,atk,shiny));button('Cancel',select)}
function start(id,atk,shiny){id=baseSpecies(id);if(!playableSpecies(id))return false;atk=starters[id];if(validRun(suspendedRun)&&!confirm('Replace saved run?'))return;clearRun();gameplaySpeed=1;r={flames:[],bursts:[],slashes:[],bones:[],effectUid:0,pierce:0,evolutionTier:0,overchargePending:false,overchargeUsed:false,overchargeEarned:[],overchargeSpent:0,bossShots:[],finalChest:null,arena:null,playerHitUntil:0,specialGuardUntil:0,runId:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),gameplaySpeed:1,satsCollected:0,bonusAwarded:false,id,baseId:id,shiny,p:{x:0,y:0,hp:100,face:1},enemies:[],shots:[],drops:[],trees:[],rewardChoices:0,elapsed:0,spawn:0,kills:0,level:1,xp:0,need:8,speed:155,rate:1,radius:1,magnet:75,bosses:[],victoryAt:null,uid:0,nextCast:0,pendingShots:[],bolts:[],weapons:{[atk]:{level:1,timer:0}}};notice='';noticeTime=0;flash=0;music.currentTime=0;resume()}
function continueRun(){let s=suspendedRun||read(saveKey,null);if(!validRun(s)){clearRun();menu();return}r=JSON.parse(JSON.stringify(s.run));let previousBase=r.baseId;r.baseId=baseSpecies(previousBase);if(previousBase!==r.baseId){r.evolutionTier=0;let tier=r.level>=30?2:r.level>=15?1:0;let line=evolutionLines[r.baseId];r.id=line?.[tier]??r.baseId;if(r.id!==r.baseId)applyEvolution(tier)}r.flames??=[];r.bursts??=[];r.slashes??=[];r.bones??=[];r.effectUid??=0;r.bossShots??=[];r.finalChest??=null;r.playerHitUntil??=0;r.specialGuardUntil??=0;if(r.elapsed>=2400&&r.victoryAt===null&&r.enemies.some(e=>e.final&&e.hp>0))r.arena??={x:r.p.x,y:r.p.y,radius:360};for(const e of r.enemies||[])if(e.final&&!allEggPool('legendary').includes(e.id)){e.id=allEggPool('legendary')[0];e.rare=false}else if(!e.final&&speciesRarity(e.id)==='legendary'){e.id=stageIds[e.stage||3].find(id=>speciesRarity(id)!=='legendary');e.rare=false}r.pierce=Math.max(0,Math.min(2,Math.floor(Number(r.pierce)||0)));if(r.evolutionTier==null){let line=evolutionLines[r.baseId];let tier=line&&r.id!==r.baseId?(r.level>=30&&r.id===line[2]?2:r.level>=15&&r.id===line[1]?1:0):0;r.evolutionTier=0;applyEvolution(tier)}r.runId??=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);gameplaySpeed=r.gameplaySpeed===2?2:1;r.pendingShots??=[];let queuedBolt=false;r.pendingShots=r.pendingShots.filter(q=>{if(q.key!=='bolt')return true;if(q.level<5||queuedBolt)return false;queuedBolt=true;return true});r.bolts??=[];if(!r.overchargeUsed&&r.bosses?.includes(600)&&!r.bosses.includes(1200)){let boss=r.enemies.find(e=>e.boss===2&&e.scheduledAt==null);if(boss)boss.scheduledAt=600}for(const shot of r.shots||[]){shot.level??=r.weapons[shot.key]?.level||1;shot.pierce=Math.max(0,Math.min(projectilePierce(shot.key,shot.level),Number(shot.pierce)||0));shot.damage=attackStats(shot.key,shot.level).damage*(shot.key==='tracbat'?Math.pow(.8,shot.kills||0):1);if(['ricochet','bubble'].includes(shot.key))shot.bounces=Math.min(shot.bounces,attackStats(shot.key,shot.level).bounces)}notice='';noticeTime=0;flash=0;resume()}
function resume(){state='play';panel.hidden=true;keys.clear();syncMusic(true)}
function pause(){touchId=null;touchOrigin=null;touchVector={x:0,y:0};music.pause();state='pause';ui('Paused','Your run is suspended.');button('Resume',resume);button('Options',options);button('Save & Return to Title',saveAndClose);button('Abandon Run',()=>{if(confirm('Abandon this run?')){clearRun();persist();menu()}})}
function tell(s){notice=s;noticeTime=3}
const abilityRarity={bolt:'uncommon',quickslash:'uncommon',stab:'uncommon',forcepaw:'rare',spicebomb:'uncommon',boneshield:'rare',bubble:'uncommon',boomerclaw:'uncommon',brambleseeker:'uncommon',poisonbarbs:'uncommon',bubblesap:'rare',inkbomb:'rare',tracbat:'rare',heartbreakbomb:'rare'};
function attackWeight(key){return attackOwners[key]===r?.baseId?1:abilityRarity[key]==='rare'?.45:abilityRarity[key]==='uncommon'?.75:1}
function weightedChoices(entries,count,random=Math.random){let pool=entries.slice(),out=[];while(pool.length&&out.length<count){let total=pool.reduce((sum,e)=>sum+attackWeight(e[2]),0),roll=random()*total,index=pool.length-1;for(let i=0;i<pool.length;i++){roll-=attackWeight(pool[i][2]);if(roll<0){index=i;break}}out.push(pool.splice(index,1)[0])}return out}
function overchargeChoices(){let pool=Object.keys(r.weapons).filter(k=>r.weapons[k].level===5);let out=[];while(pool.length&&out.length<3)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);return out}
function chargeState(){if(!Array.isArray(r.overchargeEarned)){r.overchargeEarned=[600,1200,1800].filter(at=>r.bosses?.includes(at)&&!r.enemies.some(e=>e.boss===2&&e.scheduledAt===at&&e.hp>0));if((r.overchargeUsed||r.overchargePending)&&!r.overchargeEarned.includes(600))r.overchargeEarned.push(600)}r.overchargeSpent??=r.overchargeUsed?1:0;r.overchargePending=r.overchargeEarned.length>r.overchargeSpent;return r.overchargePending}
function overcharge(){let choices=overchargeChoices();if(!chargeState()||!choices.length)return false;sound('level');state='upgrade';upgradeKeysBlocked=new Set(keys);upgradePadBlocked=!!padDirectionNow(activePad());ui('Overcharge','Choose one Level 5 spell to reach Level 6');panel.className='upgrade-panel';let d=row();for(const key of choices){let b=card(d,attacks[key].name,'Level 5 to 6 | Base damage +15%',key,()=>{if(!chargeState()||r.weapons[key].level!==5)return;r.weapons[key].level=6;r.overchargeSpent++;r.overchargeUsed=true;chargeState();state='play';panel.hidden=true});b.classList?.add('rarity-overcharge')}return true}
function pierceLevel(){return Math.max(0,Math.min(2,r?.pierce||0))}
function projectilePierce(key,level=1){return ['bolt','spitfire','spicebomb','quickslash','stab','boneshield','boomerclaw','bubblesap','inkbomb','tracbat','heartbreakbomb'].includes(key)?0:pierceLevel()+(key==='finblade'?(level>=5?2:1):0)}
function regularSpawnRate(){return r.enemies.some(e=>e.boss&&e.hp>0)?.5:1}
function regularSpawnInterval(t){return .90-.38*Math.max(0,Math.min(1,t/2400))}
function regularEnemyCap(t){return Math.min(120,35+Math.floor(t/28))}
function screenClear(){for(const e of r.enemies)if(!e.boss&&visible(e))e.hp=0}
const MAX_SPELLS=7,REROLL_PRICE=200;
function upgradePool(){let all=[];for(const [key,a] of Object.entries(attacks)){let w=r.weapons[key];if(!w&&Object.keys(r.weapons).length<MAX_SPELLS&&attackUnlocked(key))all.push([a.name,'Learn: '+a.desc,key,()=>r.weapons[key]={level:1,timer:.2+Object.keys(r.weapons).length*.19}]);else if(w&&w.level<5)all.push([a.name,'Level '+w.level+' to '+(w.level+1)+' | '+upgradeDescription(key,w.level+1),key,()=>w.level++])}all.push(['Attack Speed','All attacks recharge 7% faster (minimum 55% cooldown)',null,()=>r.rate=Math.max(.55,r.rate*.93)],['Attack Radius','Enemy detection range +8% (Bolt excluded)',null,()=>r.radius=Math.min(MAX_RANGE_MULTIPLIER,r.radius*1.08)],['Move Speed','Movement speed +10%',null,()=>r.speed=Math.min(220,r.speed*1.08)],['Recovery','Restore 30 HP',null,()=>r.p.hp=Math.min(maxHP(),r.p.hp+30)],['Pickup Range','Pickup range +10%',null,()=>r.magnet*=1.1]);if(pierceLevel()<2)all.push(['Pierce','Level '+(pierceLevel()+1)+' / 2 | +1 enemy hit per projectile (Bolt excluded)',null,()=>r.pierce=Math.min(2,pierceLevel()+1)]);return all}
function cancelReroll(){let session=pendingRerollConfirm;if(!session)return;pendingRerollConfirm=null;showUpgrade(session,true)}
function requestReroll(session){if(state!=='upgrade'||session.used||session.done||saved.sats<REROLL_PRICE)return false;pendingRerollConfirm=session;upgradeKeysBlocked=new Set(keys);upgradePadBlocked=!!padDirectionNow(activePad());ui('Confirm reroll','Spend 200 SATs to reroll all three upgrade cards?');let no=button('No',cancelReroll);button('Yes - 200 SATs',()=>rerollUpgrade(session));selectNav(no,false);return true}
function rerollUpgrade(session){if(pendingRerollConfirm!==session||state!=='upgrade'||session.used||session.done||saved.sats<REROLL_PRICE)return false;pendingRerollConfirm=null;saved.sats-=REROLL_PRICE;session.used=true;persist();showUpgrade(session);return true}
function showUpgrade(session,keep=false){pendingRerollConfirm=null;state='upgrade';upgradeKeysBlocked=new Set(keys);upgradePadBlocked=!!padDirectionNow(activePad());ui(session.reward?'Boss reward':'Level '+r.level,'Choose one upgrade');panel.className='upgrade-panel normal-upgrade-panel';let d=row();let all=upgradePool();let fresh=all.filter(e=>!session.previous.includes(e[0]));let choices=keep&&session.choices?session.choices:session.used?[...weightedChoices(fresh,3),...weightedChoices(all.filter(e=>session.previous.includes(e[0])),Math.max(0,3-fresh.length))]:weightedChoices(all,3);session.choices=choices;session.previous=choices.map(e=>e[0]);let cards=[];for(const [n,desc,icon,f] of choices){let b=card(d,n,desc,icon,()=>{if(session.done||pendingRerollConfirm)return;session.done=true;f();state='play';panel.hidden=true});cards.push(b);if(abilityRarity[icon]){b.classList?.add('rarity-'+abilityRarity[icon]);b.title=abilityRarity[icon]+' ability'}}let footer=document.createElement('div');footer.className='reroll-footer';panel.append(footer);let b=button('',()=>requestReroll(session),session.used||saved.sats<REROLL_PRICE,footer);b.className='reroll-button';let im=document.createElement('img');im.src='assets/reroll-die.png';im.alt='';let label=document.createElement('span');label.textContent=session.used?'Reroll used':'Reroll - 200 SATs';b.append(im,label);b.title=session.used?'One reroll per selection':saved.sats<REROLL_PRICE?'Not enough SATs':'Reroll all three cards';if(keep)selectNav(cards.at(-1),false);else selectNav(cards[0],false)}
function upgrade(reward=false){sound('level');showUpgrade({reward,used:false,done:false,previous:[]})}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function nearest(from,range=Infinity,exclude=[]){let best=null,d=range;for(const e of r.enemies){if(e.hp<=0||exclude.includes(e.uid))continue;let v=dist(from,e);if(v<d){d=v;best=e}}return best}
function enemyHP(st,boss,t){return boss?(750+Math.min(t,2400)*1.8)*(boss===2?1.30:1):(14+st*14)*(1+t/480)*(1+.15*Math.max(0,Math.min(1,(t-1200)/1200)))}
function spawnEnemy(st,boss=0,final=false,scheduledAt=null){let a=Math.random()*Math.PI*2,rad=boss?380:520,p=r.p,pool=final?allEggPool('legendary'):stageIds[st].filter(id=>speciesRarity(id)!=='legendary'),id=pool[Math.floor(Math.random()*pool.length)],hp=enemyHP(st,boss,r.elapsed);r.enemies.push({uid:++r.uid,x:p.x+Math.cos(a)*rad,y:p.y+Math.sin(a)*rad,hp,maxHp:hp,id,stage:st,face:1,rare:shinyIds.includes(id)&&Math.random()<1/50000,boss,final,scheduledAt})}
function visible(e){return Math.abs(e.x-r.p.x)<=W/2&&Math.abs(e.y-r.p.y)<=H/2}
function magnetizeDrops(){for(const z of r.drops)if(!z.used)z.magnetized=true}
function drop(e,kind){r.drops.push({x:e.x,y:e.y,kind})}
function bossEggChance(id){return ({common:.50,uncommon:.32,rare:.15,epic:.08,legendary:.03})[speciesRarity(id)]||0}
function dropBossEggs(e,random=Math.random){
 let add=(species,rarity,offset)=>r.drops.push({x:e.x+24+offset*12,y:e.y,kind:'egg',species,rarity});
 if(e.final){let i=0;for(let [rarity,chance] of Object.entries({common:.50,uncommon:.32,rare:.15,epic:.08})){let pool=eggPool(rarity);if(random()<chance&&pool.length)add(pool[Math.floor(random()*pool.length)],rarity,i++);}
 if(random()<.03)add(baseSpecies(e.id),'legendary',i);return}
 let species=baseSpecies(e.id);if(playableSpecies(species)&&speciesRarity(species)!=='legendary'&&random()<bossEggChance(species))add(species,speciesRarity(species),0);
}
function deaths(){let finaleDefeated=false;for(const e of r.enemies){if(e.hp>0)continue;if(e.final){finaleDefeated=true;r.victoryAt=r.elapsed;r.finalChest={x:e.x,y:e.y};r.bossShots=[];r.arena=null}if(e.boss===2&&[600,1200,1800].includes(e.scheduledAt)){chargeState();if(!r.overchargeEarned.includes(e.scheduledAt))r.overchargeEarned.push(e.scheduledAt);chargeState()}r.kills++;saved.points++;advanceEggs();let sats=satReward(e);if(sats)r.drops.push({x:e.x+12,y:e.y,kind:'sats',value:sats});if(!e.boss&&e.killKey==='heartbreakbomb'&&Math.random()<((e.killLevel||1)>=5?.20:.10))r.drops.push({x:e.x-12,y:e.y,kind:'sats',value:1});if(r.kills%25===0)persist();r.drops.push({x:e.x,y:e.y,kind:'xp',value:e.boss?1:(e.stage||1)});if(e.boss){for(let i=0;i<(e.boss===2?24:12);i++){let a=i*2.399;drop({x:e.x+Math.cos(a)*(15+i*2),y:e.y+Math.sin(a)*(15+i*2)},'xp')}drop(e,'upgrade');if(e.boss===2)dropBossEggs(e);if(e.boss===2&&Math.random()<.2)drop({x:e.x-24,y:e.y},'screenwipe')}else{let roll=Math.random();if(roll<.002)drop(e,'screenwipe');else if(roll<.035)drop(e,'heal');else if(roll<.06)drop(e,'bonusxp');else if(roll<.068)drop(e,'magnet')}if(e.killKey==='grove')r.trees.push({x:e.x,y:e.y,damage:e.killDamage*1.25*((e.killLevel||1)>=5?1.5:1)});if(e.rare){let base=baseSpecies(e.id);if(!saved.shinySeen.includes(base))saved.shinySeen.push(base);tell('Shiny '+monNames[e.id]+' recorded!');persist()}}r.enemies=r.enemies.filter(e=>e.hp>0);if(finaleDefeated){r.enemies=[];r.shots=[];r.pendingShots=[];r.bolts=[];r.flames=[];r.bursts=[];r.slashes=[];r.bones=[];r.trees=[]}}
const daySchedule=[[150,1,1],[300,2,1],[450,2,1],[600,3,2],[750,3,1],[900,3,1],[1050,3,1],[1200,3,2]];const schedule=[...daySchedule,...daySchedule.map(([t,s,b])=>[t+1200,Math.min(3,s+1),b])];
function randomBoltTarget(){let pool=r.enemies.filter(e=>e.hp>0&&visible(e)&&dist(r.p,e)<=attacks.bolt.range);return pool.length?pool[Math.floor(Math.random()*pool.length)]:null}
function emitBolt(level,target=randomBoltTarget()){if(!target)return false;r.bolts??=[];r.bolts.push({target:target.uid,x:target.x,y:target.y,level,startAt:r.elapsed,landAt:r.elapsed+.10,endAt:r.elapsed+.28,landed:false});sound('cast');return true}
function updateBolts(){r.bolts??=[];for(const b of r.bolts){if(b.landed||r.elapsed<b.landAt)continue;b.landed=true;let target=r.enemies.find(e=>e.uid===b.target&&e.hp>0);let damage=attackStats('bolt',b.level).damage,radius=attacks.bolt.hit*(b.level>=4?1.5:1);function hit(e,amount){damageEnemy(e,amount);e.killKey='bolt';e.killDamage=amount;e.killLevel=b.level}if(target)hit(target,damage);for(const e of r.enemies){if(e.uid!==b.target&&e.hp>0&&dist(b,e)<=radius)hit(e,damage*.75)}}r.bolts=r.bolts.filter(b=>r.elapsed<b.endAt)}
// New attack mechanics. All transient state is plain JSON for suspended runs.
function attackRange(key,level=r?.weapons[key]?.level||1){let a=attacks[key];return a.fixedRange?a.range:a.range*r.radius*evolutionBuff().radius*(key==='boomerclaw'&&level>=4?1.5:1)}
function hitSpell(e,key,damage,level){if(e.hp<=0)return;damageEnemy(e,damage);e.killKey=key;e.killDamage=damage;e.killLevel=level}
function impactNewSpell(s,e,actualDamage=0){
 let t=r.elapsed,level=s.level||1;
 switch(s.key){
 case 'sonicblast':{let d=(level>=5?35:20)*(e.boss?.25:1),len=Math.hypot(s.vx,s.vy)||1;e.x+=s.vx/len*d;e.y+=s.vy/len*d;break}
 case 'brambleseeker':if(e.hp>0){e.slowAmount=Math.max(e.slowUntil>t?e.slowAmount||0:0,level>=5?.25:.15);e.slowUntil=Math.max(e.slowUntil||0,t+(level>=5?2:1.5))}break;
 case 'poisonbarbs':if(e.hp>0){if(!(e.barbTicks>0))e.barbAt=t+1;e.barbTicks=4;e.barbDamage=s.damage*(level>=5?.375:.25);e.barbLevel=level}break;
 case 'bubblesap':r.p.hp=Math.min(maxHP(),r.p.hp+actualDamage*(t>=1200?(level>=5?.15:.10):(level>=5?.30:.20)));break;
 case 'inkbomb':case 'heartbreakbomb':{
  let radius=36;r.bursts??=[];r.bursts.push({x:e.x,y:e.y,radius,end:t+.24,key:s.key});
  for(let z of r.enemies)if(z.hp>0&&dist(e,z)<=radius){hitSpell(z,s.key,s.damage*.5,level);if(s.key==='inkbomb'&&!z.boss&&z.hp>0){z.blindUntil=t+(level>=5?2.5:1.5);z.blindAngle=Math.random()*Math.PI*2}}
  break;
 }
 case 'spitfire':{
  r.flames??=[];r.effectUid??=0;let duration=level>=5?3:2,angle=Math.atan2(s.vy,s.vx),cast=++r.effectUid;
  for(let side of [-1,1])r.flames.push({x:e.x+Math.cos(angle+side*Math.PI/2)*13,y:e.y+Math.sin(angle+side*Math.PI/2)*13,cast,damage:s.damage*.5,level,start:t,end:t+duration,hitAt:{}});
  break;
 }
 case 'milkglob':e.slowAmount=Math.max(e.slowUntil>t?e.slowAmount||0:0,level>=5?.3:.2);e.slowUntil=Math.max(e.slowUntil||0,t+(level>=5?1.5:1));break;
 case 'forcepaw':
  if(!e.boss&&e.hp>0&&Math.random()<.25&&(e.confusedUntil>t||r.enemies.filter(z=>z.hp>0&&z.confusedUntil>t).length<3))e.confusedUntil=t+(level>=5?3:2);
  break;
 case 'spicebomb':{
  let radius=level>=5?54:36;r.bursts??=[];r.bursts.push({x:e.x,y:e.y,radius,end:t+.24});
  // Include primary target in splash, provided it survived impact.
  for(let z of r.enemies)if(z.hp>0&&dist(e,z)<=radius)hitSpell(z,s.key,s.damage*.5,level);
  break;
 }
 case 'bubble':
  if(!e.boss&&e.hp>0&&Math.random()<(level>=5?.35:.25))e.sleepUntil=t+(level>=5?1.5:1);
  break;
 }
}
function castMelee(key,level){
 let a=attacks[key],targets=r.enemies.filter(e=>e.hp>0&&dist(r.p,e)<=a.range).sort((x,y)=>dist(r.p,x)-dist(r.p,y)).slice(0,key==='quickslash'&&level>=5?4:3);
 let damage=attackStats(key,level).damage;
 r.slashes??=[];sound('cast');
 for(let e of targets){
  hitSpell(e,key,damage,level);
  if(key==='stab'&&e.hp>0){if(!(e.bleedTicks>0)){e.bleedAt=r.elapsed+1;e.bleedTicks=2}e.bleedDamage=(level>=5?4:2)*(level>=6?1.15:1);e.bleedLevel=level}
  r.slashes.push({x:e.x,y:e.y,key,angle:Math.atan2(e.y-r.p.y,e.x-r.p.x),end:r.elapsed+.22});
 }
 return targets.length>0;
}
function updateNewEffects(dt){
 let t=r.elapsed;r.flames??=[];r.bursts??=[];r.slashes??=[];r.effectUid??=0;
 // Both patches from one cast share one damage interval per target.
 r.flames=r.flames.filter(f=>t-dt<f.end);
 let groups=new Map();
 for(let f of r.flames){let group=groups.get(f.cast);if(group)group.push(f);else groups.set(f.cast,[f])}
 for(let group of groups.values()){
  let f=group[0];
  for(let e of r.enemies){
   if(e.hp<=0||!group.some(z=>dist(z,e)<23))continue;
   // Accumulate time spent in contact; no double damage from overlapping patches.
   let entry=f.hitAt[e.uid]??0;entry+=Math.max(0,Math.min(t,f.end)-Math.max(t-dt,f.start??t-dt));
   if(entry>=1-1e-8){hitSpell(e,'spitfire',f.damage,f.level);entry-=1}
   f.hitAt[e.uid]=entry;
  }
 }
 r.flames=r.flames.filter(f=>t<f.end);
 r.bursts=r.bursts.filter(z=>z.end>t);r.slashes=r.slashes.filter(z=>z.end>t);
 let w=r.weapons.boneshield;
 if(!w){r.bones=[];return}
 let count=w.level>=5?4:2,range=44*(w.level>=4?1.25:1)*r.radius*evolutionBuff().radius;
 r.bones??=[];while(r.bones.length<count)r.bones.push({readyAt:0});
 r.bones.length=count;
 for(let i=0;i<count;i++){
  let bone=r.bones[i],angle=t*2.4+i*2*Math.PI/count;bone.x=r.p.x+Math.cos(angle)*range;bone.y=r.p.y+Math.sin(angle)*range;
  if(bone.readyAt>t)continue;
  let e=r.enemies.find(z=>z.hp>0&&dist(bone,z)<(z.boss?32:18));
  if(e){hitSpell(e,'boneshield',attackStats('boneshield',w.level).damage,w.level);bone.readyAt=t+attackStats('boneshield',w.level).cooldown*r.rate;sound('cast')}
 }
}
function updateEnemyStatus(e,t){if(e.barbTicks>0&&t>=e.barbAt){hitSpell(e,'poisonbarbs',e.barbDamage,e.barbLevel||1);e.barbTicks--;e.barbAt+=1;e.poisonFlash=t+.24}
 if(e.bleedTicks>0&&t>=e.bleedAt){hitSpell(e,'stab',e.bleedDamage,e.bleedLevel||1);e.bleedTicks--;e.bleedAt+=1;e.bleedFlash=t+.25}
}
function enemyTarget(e,t){
 if(e.boss||!(e.confusedUntil>t))return r.p;
 let target=nearest(e,Infinity,[e.uid,...r.enemies.filter(z=>z.confusedUntil>t).map(z=>z.uid)]);
 return target||null;
}
function directionalPose(angle){let left=Math.cos(angle)<-1e-8;return {angle:left?angle-Math.sign(angle||1)*Math.PI:angle,flip:left?-1:1}}
function orientAttack(angle){let pose=directionalPose(angle);g.rotate(pose.angle);g.scale(pose.flip,1)}
function drawNewEffects(ox,oy){
 for(let f of r.flames||[])drawImg('spitfire',f.x-ox-9,f.y-oy-9,18,18);
 for(let z of r.bursts||[]){g.save();g.globalAlpha=Math.max(0,(z.end-r.elapsed)/.24)*.6;g.fillStyle=z.key==='inkbomb'?'#30263f':z.key==='heartbreakbomb'?'#f58ab8':'#f8b44e';g.beginPath();g.arc(z.x-ox,z.y-oy,z.radius,0,Math.PI*2);g.fill();g.restore()}
 for(let z of r.slashes||[]){g.save();g.translate(z.x-ox,z.y-oy);orientAttack(z.angle);drawImg(z.key,-20,-20,40,40);g.restore()}
 for(let b of r.bones||[])if(b.readyAt<=r.elapsed){g.save();g.translate(b.x-ox,b.y-oy);g.rotate(r.elapsed*2.4);drawImg('boneshield',-12,-12,24,24);g.restore()}
}

function updateBoomerclaw(s,dt){
 let a=attacks.boomerclaw,p=r.p,level=s.level||1;
 s.travelLimit??=attackRange('boomerclaw',level);s.travel??=0;
 let remaining=a.speed*dt;
 // Process outbound and return legs separately, preserving one hit per leg.
 for(let phase=0;phase<2&&s.life>0;phase++){
  let step=remaining,dx=s.vx/a.speed,dy=s.vy/a.speed;
  if(s.returning){let d=dist(s,p);if(d<=1){s.life=0;break}dx=(p.x-s.x)/d;dy=(p.y-s.y)/d;step=Math.min(step,d);s.vx=dx*a.speed;s.vy=dy*a.speed}
  else step=Math.min(step,Math.max(0,s.travelLimit-s.travel));
  let x=s.x,y=s.y;s.x+=dx*step;s.y+=dy*step;
  for(let e of r.enemies){if(e.hp<=0||s.hitIds.includes(e.uid))continue;let u=step?Math.max(0,Math.min(step,(e.x-x)*dx+(e.y-y)*dy)):0;if(Math.hypot(e.x-x-dx*u,e.y-y-dy*u)<(e.boss?24:10)+a.hit){hitSpell(e,s.key,s.damage*(s.returning?(level>=5?.75:.5):1),level);s.hitIds.push(e.uid)}}
  remaining-=step;
  if(s.returning){if(dist(s,p)<=1)s.life=0;break}
  s.travel+=step;if(s.travel+1e-8>=s.travelLimit){s.returning=true;s.hitIds=[]}else break;
  if(remaining<=0)break;
 }
 s.life-=dt;
}
function emitShot(key,level,ang,target){let a=attacks[key],st=attackStats(key,level),p=r.p;sound('cast');r.shots.push({key,level,x:p.x,y:p.y,vx:Math.cos(ang)*a.speed,vy:Math.sin(ang)*a.speed,life:12,damage:st.damage,target,bounces:st.bounces,pierce:projectilePierce(key,level),hitIds:[],travel:0,returning:false,kills:0,travelLimit:key==='boomerclaw'?attackRange(key,level):0})}
const legendaryAttackArt={217:'boss-raivern',218:'boss-lycana',219:'boss-wrathalisk'};
function legendaryPhase(e){let ratio=e.hp/(e.maxHp||e.hp||1);return ratio<=.30?3:ratio<=.70?2:1}
function hurtPlayer(amount,special=false){
 if(!(amount>0))return false;
 if(special&&(r.specialGuardUntil||0)>r.elapsed)return false;
 r.p.hp=Math.max(0,r.p.hp-amount);
 r.playerHitUntil=r.elapsed+.22;
 if(special)r.specialGuardUntil=r.elapsed+.5;
 return true;
}
function clampArena(o,margin=12){
 if(!r.arena)return;let a=r.arena,d=dist(o,a),radius=a.radius-margin;
 if(d>radius){o.x=a.x+(o.x-a.x)*radius/d;o.y=a.y+(o.y-a.y)*radius/d}
}
function startLegendaryArena(e){
 if(r.arena)return;r.arena={x:r.p.x,y:r.p.y,radius:360};clampArena(e,35);
 for(let z of r.enemies)clampArena(z,z.boss?35:12);
}
function bossProjectile(e,angle,damage=16,special=false,speed=260){
 r.bossShots.push({x:e.x,y:e.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:3,key:legendaryAttackArt[e.id]||'boss-raivern',damage,special});
}
function beginLegendarySpecial(e,t){
 let p=r.p,angle=Math.atan2(p.y-e.y,p.x-e.x);
 let attack={kind:e.id===217?'radial':e.id===218?'charge':'eruption',start:t,fireAt:t+1,end:t+1.35,x:e.x,y:e.y,angle,fired:false};
 if(attack.kind==='charge'){let target={x:e.x+Math.cos(angle)*420,y:e.y+Math.sin(angle)*420};clampArena(target,35);attack.tx=target.x;attack.ty=target.y;attack.end=t+2}
 if(attack.kind==='eruption'){attack.zones=[{x:p.x,y:p.y}];for(let i=0;i<4;i++){let a=angle+i*Math.PI/2;let q={x:p.x+Math.cos(a)*105,y:p.y+Math.sin(a)*105};clampArena(q,45);attack.zones.push(q)}}
 e.special=attack;e.volleyLeft=0;
}
function updateLegendarySpecial(e,dt){
 let a=e.special,t=r.elapsed,p=r.p;
 if(!a)return false;
 if(t<a.fireAt)return true;
 if(!a.fired){a.fired=true;sound('cast');
  if(a.kind==='radial'){for(let i=0;i<12;i++)bossProjectile(e,a.angle+i*Math.PI/6,20,true,230)}
  if(a.kind==='eruption'){if(a.zones.some(z=>dist(z,p)<48))hurtPlayer(26,true)}
 }
 if(a.kind==='charge'&&t<a.fireAt+.45){let dx=a.tx-e.x,dy=a.ty-e.y,d=Math.hypot(dx,dy);let step=Math.min(d,900*dt),x=e.x,y=e.y;if(d>0){e.x+=dx/d*step;e.y+=dy/d*step}let vx=e.x-x,vy=e.y-y,l=vx*vx+vy*vy,u=l?Math.max(0,Math.min(1,((p.x-x)*vx+(p.y-y)*vy)/l)):0;if(!a.hit&&Math.hypot(p.x-x-u*vx,p.y-y-u*vy)<35){a.hit=true;hurtPlayer(32,true)}}
 if(t>=a.end){e.special=null;e.nextSpecial=t+(legendaryPhase(e)===3?4.5:6);e.nextVolley=t+.65;return false}
 return true;
}
function updateLegendaryShots(dt){
 r.bossShots??=[];let t=r.elapsed,p=r.p;
 for(let e of r.enemies){if(!e.final||e.hp<=0)continue;
  if(e.maxHp)startLegendaryArena(e);
  let phase=legendaryPhase(e);if(e.phase!==phase){e.phase=phase;if(phase>1){e.nextSpecial=t+1.25;tell(phase===3?'Legendary enraged!':'Phase II - special attacks!')}}
  if(updateLegendarySpecial(e,dt))continue;
  if(phase>=2&&t>=(e.nextSpecial??Infinity)&&!e.volleyLeft){beginLegendarySpecial(e,t);continue}
  e.nextVolley??=t+1.2;e.volleyLeft??=0;
  if(t+1e-8>=e.nextVolley&&dist(e,p)<520){
   let angle=Math.atan2(p.y-e.y,p.x-e.x);
   if(!e.volleyLeft)e.volleyLeft=2;
   bossProjectile(e,angle);
   e.volleyLeft--;e.nextVolley=t+(e.volleyLeft?.24:1.8*(phase===3?.75:1));sound('cast');
  }
 }
 for(let shot of r.bossShots){let x=shot.x,y=shot.y;shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;
  let dx=shot.x-x,dy=shot.y-y,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((p.x-x)*dx+(p.y-y)*dy)/l)):0;
  if(Math.hypot(p.x-x-u*dx,p.y-y-u*dy)<17){hurtPlayer(shot.damage??16,!!shot.special);shot.life=0}
 }
 r.bossShots=r.bossShots.filter(s=>s.life>0);
}
function drawLegendaryArena(ox,oy){
 if(r.arena){let a=r.arena;g.save();g.strokeStyle='#f0c778';g.lineWidth=5;g.beginPath();g.arc(a.x-ox,a.y-oy,a.radius,0,Math.PI*2);g.stroke();g.restore()}
 for(let e of r.enemies){let a=e.special;if(!e.final||!a)continue;let warning=r.elapsed<a.fireAt;g.save();g.fillStyle=warning?'rgba(230,65,55,.22)':'rgba(255,150,65,.35)';g.strokeStyle='#ff926e';g.lineWidth=2;
 if(a.kind==='radial'&&warning){for(let i=0;i<12;i++){let angle=a.angle+i*Math.PI/6;g.beginPath();g.moveTo(e.x-ox,e.y-oy);g.lineTo(e.x-ox+Math.cos(angle)*600,e.y-oy+Math.sin(angle)*600);g.stroke()}}
 if(a.kind==='charge'&&warning){g.lineWidth=65;g.strokeStyle='rgba(230,65,55,.25)';g.beginPath();g.moveTo(a.x-ox,a.y-oy);g.lineTo(a.tx-ox,a.ty-oy);g.stroke();g.lineWidth=2;g.strokeStyle='#ff926e';g.stroke()}
 if(a.kind==='eruption'){for(let z of a.zones){g.beginPath();g.arc(z.x-ox,z.y-oy,48,0,Math.PI*2);g.fill();g.stroke();if(!warning)drawImg(legendaryAttackArt[e.id],z.x-ox-36,z.y-oy-36,72,72)}}
 g.restore()}
}
function drawLegendaryHUD(){
 let e=r.enemies.find(e=>e.final&&e.hp>0);if(!e)return;
 let w=360,x=(W-w)/2,y=54;hudFrame(x,y,w,48);
 hudText(monNames[e.id]+' | PHASE '+['I','II','III'][legendaryPhase(e)-1],W/2,y+15,13,'#352222','center');
 hudBar(x+12,y+25,w-24,14,e.hp/e.maxHp,'#c65349');hudText(Math.ceil(e.hp)+' / '+Math.ceil(e.maxHp),W/2,y+32,10,'#fff4db','center');
}
function claimFinalChest(){
 if(!r.finalChest||r.finalChest.claimed)return;
 r.finalChest.claimed=true;let eggs=[],sats=0;
 for(const d of r.drops){if(d.kind==='egg'){let egg=d.species==null?{rarity:d.rarity||'common',legacy:true}:{species:baseSpecies(d.species)};saved.eggInventory.push(egg);eggs.push(egg)}else if(d.kind==='sats')sats+=d.value||1}
 saved.sats+=sats;r.satsCollected=(r.satsCollected||0)+sats;r.drops=[];r.finalLoot={sats,eggs};r.finalBonus=survivalBonus(r.elapsed);if(!r.bonusAwarded){saved.sats+=r.finalBonus;r.bonusAwarded=true}state='loot';ui('Legendary rewards',sats+' SATs collected');let d=row();for(let egg of eggs){let b=card(d,eggName(egg),'Collected',eggIcon(egg),()=>{});b.disabled=true}if(!eggs.length){let p=document.createElement('p');p.textContent='No eggs this time.';panel.append(p)}button('Continue',()=>finish(true));if(r.runId&&!saved.retiredRuns.includes(r.runId))saved.retiredRuns.push(r.runId);clearRun();persist();
}
function update(dt){r.elapsed+=dt;noticeTime-=dt;flash=Math.max(0,flash-dt);let p=r.p,t=r.elapsed;
let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),y=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));let pad=activePad();if(pad){x+=(Math.abs(pad.axes[0]||0)>.2?pad.axes[0]:0)+Number(!!pad.buttons?.[15]?.pressed)-Number(!!pad.buttons?.[14]?.pressed);y+=(Math.abs(pad.axes[1]||0)>.2?pad.axes[1]:0)+Number(!!pad.buttons?.[13]?.pressed)-Number(!!pad.buttons?.[12]?.pressed)}x+=touchVector.x;y+=touchVector.y;let l=Math.hypot(x,y);if(l){p.x+=x/Math.max(1,l)*r.speed*evolutionBuff().speed*dt;p.y+=y/Math.max(1,l)*r.speed*evolutionBuff().speed*dt;if(x)p.face=Math.sign(x)}
clampArena(p);if(r.victoryAt!==null){r.finalChest??={x:p.x,y:p.y};if(dist(p,r.finalChest)<30)claimFinalChest();return}let stage=t<150?1:t<300?(Math.random()<.18?2:1):t<450?2:t<600?(Math.random()<.25?3:2):3;
for(const [at,st,b] of schedule)if(t>=at&&!r.bosses.includes(at)){r.bosses.push(at);spawnEnemy(st,b,at===2400,at);if(at===2400)startLegendaryArena(r.enemies.at(-1));tell(at===2400?'Final boss approaching!':at===1200?'Night falls - boss approaching!':b===2?'Boss approaching!':'Miniboss approaching!')}
for(const e of r.enemies){if(!r.arena&&!e.boss&&dist(p,e)>900){let a=Math.random()*Math.PI*2;e.x=p.x+Math.cos(a)*520;e.y=p.y+Math.sin(a)*520}}r.spawn-=dt*regularSpawnRate();if(t<2400&&r.spawn<=0&&r.enemies.length<regularEnemyCap(t)){r.spawn=regularSpawnInterval(t);spawnEnemy(stage)}
for(const q of r.pendingShots){if(q.at>t)continue;if(q.key==='bolt'){emitBolt(q.level);q.done=true;continue}let target=r.enemies.find(e=>e.uid===q.target&&e.hp>0)||nearest(p,attackRange(q.key));let ang=target?Math.atan2(target.y-p.y,target.x-p.x):q.angle;emitShot(q.key,q.level,ang,target?.uid);q.done=true}
r.pendingShots=r.pendingShots.filter(q=>!q.done);updateBolts();
for(const w of Object.values(r.weapons))w.timer-=dt;for(const [key,w] of Object.entries(r.weapons).sort((a,b)=>a[1].timer-b[1].timer)){let a=attacks[key];if(key==='boneshield'||w.timer>0||t<(r.nextCast||0))continue;let target=key==='bolt'?randomBoltTarget():nearest(p,attackRange(key));if(!target)continue;w.timer=attackStats(key,w.level).cooldown*r.rate;r.nextCast=t+.19;if(key==='quickslash'||key==='stab'){castMelee(key,w.level);continue}if(key==='bolt'){emitBolt(w.level,target);let count=w.level>=5?2:1;for(let i=1;i<count;i++)r.pendingShots.push({key,level:w.level,at:t+i*.19});continue}let angle=Math.atan2(target.y-p.y,target.x-p.x);emitShot(key,w.level,angle,target.uid);if(key==='fireball'&&w.level>=5)r.pendingShots.push({key,level:w.level,angle,target:target.uid,at:t+.13})}
for(const e of r.enemies){if(e.poisonTicks>0&&t>=e.poisonAt){damageEnemy(e,e.poisonDamage);e.killKey='poison';e.poisonTicks--;e.poisonFlash=t+.24;e.poisonAt=t+1}updateEnemyStatus(e,t);if(e.hp<=0||e.paralyzedUntil>t||e.sleepUntil>t)continue;if(e.final&&e.special)continue;let target=enemyTarget(e,t);if(!target)continue;if(!e.boss&&e.blindUntil>t){let v=48+Math.min(70,t*.045);e.x+=Math.cos(e.blindAngle)*v*dt;e.y+=Math.sin(e.blindAngle)*v*dt;continue}let dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy);if(d>(target===p?(e.boss?28:15):(target.boss?28:15))){let v=e.boss?55+Math.min(35,t*.025):48+Math.min(70,t*.045);if(e.final&&legendaryPhase(e)===3)v*=1.15;if(e.slowUntil>t)v*=1-(e.slowAmount||0)*(e.boss?.5:1);e.x+=dx/d*v*dt;e.y+=dy/d*v*dt;e.face=Math.sign(dx)||1}else if(target===p)hurtPlayer((e.boss?23:10)*dt);else hitSpell(target,'forcepaw',10*dt,1)}
for(let i=0;i<r.enemies.length;i++){let a=r.enemies[i];if(a.hp<=0)continue;for(let j=i+1;j<r.enemies.length;j++){let b=r.enemies[j];if(b.hp<=0)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),gap=(a.boss||b.boss)?28:20;if(d<gap){let push=(gap-d)*Math.min(1,dt*5)*.5;if(d<.001){dx=1;dy=0;d=1}a.x-=dx/d*push;a.y-=dy/d*push;b.x+=dx/d*push;b.y+=dy/d*push}}}if(r.arena)for(let e of r.enemies)clampArena(e,e.boss?35:12);for(const s of r.shots){let a=attacks[s.key];if(s.key==='boomerclaw'){updateBoomerclaw(s,dt);continue}if(a.tracking||['ricochet','bubble'].includes(s.key)&&s.hitIds.length){let target=r.enemies.find(e=>e.uid===s.target&&e.hp>0&&!s.hitIds.includes(e.uid))||nearest(s,Infinity,s.hitIds);if(target){let angle=Math.atan2(target.y-s.y,target.x-s.x);if(['whimsical','brambleseeker','tracbat'].includes(s.key)){let current=Math.atan2(s.vy,s.vx),delta=Math.atan2(Math.sin(angle-current),Math.cos(angle-current)),limit=5*(s.key==='whimsical'&&(s.level||1)>=5?2:1)*dt;angle=current+Math.max(-limit,Math.min(limit,delta))}s.vx=Math.cos(angle)*a.speed;s.vy=Math.sin(angle)*a.speed;s.target=target.uid}}s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;for(const e of r.enemies){if(e.hp<=0||s.hitIds.includes(e.uid)||dist(s,e)>=(e.boss?24:10)+a.hit)continue;let actualDamage=Math.min(e.hp,s.damage);damageEnemy(e,s.damage);e.killKey=s.key;e.killDamage=s.damage;e.killLevel=s.level||1;s.hitIds.push(e.uid);impactNewSpell(s,e,actualDamage);if(s.key==='tracbat'&&e.hp<=0){s.kills=(s.kills||0)+1;if(s.kills<(s.level>=5?5:3)){let next=nearest(s,Infinity,s.hitIds);if(next){s.damage*=.8;s.target=next.uid;s.life=12;break}}}if(s.key==='poison'){if(!(e.poisonTicks>0)){e.poisonAt=t+1;e.poisonTicks=2}e.poisonDamage=s.damage*.25*((s.level||1)>=5?1.5:1)}if(s.key==='paralyze'&&Math.random()<((s.level||1)>=5?.15:.10))e.paralyzedUntil=t+((s.level||1)>=5?1.5:1);if(s.bounces>0){let next=nearest(s,Infinity,s.hitIds);if(next){let ang=Math.atan2(next.y-s.y,next.x-s.x);s.vx=Math.cos(ang)*a.speed;s.vy=Math.sin(ang)*a.speed;s.target=next.uid;s.life=Math.max(.2,dist(s,next)/a.speed+.3);s.bounces--;break}}if((s.pierce||0)>0){s.pierce--;continue}s.life=0;break}}r.shots=r.shots.filter(s=>s.life>0&&(s.key==='boomerclaw'||Math.abs(s.x-p.x)<=W/2+24&&Math.abs(s.y-p.y)<=H/2+24));
for(const tree of r.trees){let e=r.enemies.find(e=>e.hp>0&&dist(tree,e)<22);if(e){damageEnemy(e,tree.damage);e.killKey='tree';tree.used=true}}r.trees=r.trees.filter(z=>!z.used);updateNewEffects(dt);if(r.arena)for(let e of r.enemies)clampArena(e,e.boss?35:12);deaths();if(r.victoryAt===null)updateLegendaryShots(dt);else{tell('Legendary defeated! Collect the reward chest.');victoryMusic();return}
for(const d of r.drops){let v=dist(p,d);if((d.magnetized||v<r.magnet)&&v>1){let step=Math.min(v,(d.magnetized?Math.max(300,v*.8):220)*dt);d.x+=(p.x-d.x)/v*step;d.y+=(p.y-d.y)/v*step}if(v<20){d.used=true;switch(d.kind){case 'xp':r.xp+=d.value||1;sound('xp');break;case 'bonusxp':r.xp+=5;sound('xp');break;case 'heal':p.hp=Math.min(maxHP(),p.hp+25);sound('heal');break;case 'magnet':magnetizeDrops();tell('Item magnet!');break;case 'screenwipe':screenClear();flash=.3;tell('Screen cleared!');break;case 'upgrade':magnetizeDrops();r.rewardChoices++;break;case 'sats':saved.sats+=d.value||1;r.satsCollected=(r.satsCollected||0)+(d.value||1);persist();sound('xp');break;case 'egg':saved.eggInventory.push(d.species==null?{rarity:d.rarity||'common',legacy:true} :{species:baseSpecies(d.species)});persist();tell('Egg sent to inventory!');break}}}r.drops=r.drops.filter(d=>!d.used);deaths();syncMusic();
if(r.victoryAt!==null){tell('Legendary defeated! Collect the reward chest.');return}if(p.hp<=0){finish(false);return}if(chargeState()&&overcharge())return;if(r.rewardChoices>0){r.rewardChoices--;upgrade(true);return}if(r.xp>=r.need){r.xp-=r.need;r.level++;r.need=Math.ceil(8+2.1*r.level+0.12*r.level*r.level);if(r.level===15||r.level===30){let next=evolutionLines[r.baseId]?.[r.level===15?1:2];if(next!==undefined&&next!==r.id){r.id=next;applyEvolution(r.level===15?1:2);tell('Evolved into '+monNames[next]+'!')}}upgrade();return}}
function finish(win){if(state==='over')return;if(win)victoryMusic();else music.pause();let bonus=r.bonusAwarded?(r.finalBonus||0):survivalBonus(r.elapsed);let payBonus=!r.bonusAwarded;r.bonusAwarded=true;if(r.runId&&!saved.retiredRuns.includes(r.runId))saved.retiredRuns.push(r.runId);if(payBonus)saved.sats+=bonus;let collected=r.satsCollected||0;state='over';write(metaKey,saved);clearRun();ui(win?'Stage cleared!':'Run ended',r.kills+' KOs | Level '+r.level);let p=document.createElement('p');p.textContent='Collected: '+collected+' SATs | Survival bonus: '+bonus+' SATs | Total: '+(collected+bonus)+' SATs';panel.append(p);if(win&&r.finalLoot){let loot=document.createElement('p');loot.textContent='Chest: '+r.finalLoot.sats+' SATs | '+(r.finalLoot.eggs.length?r.finalLoot.eggs.map(eggName).join(', '):'No eggs');panel.append(loot)}button('Main Menu',menu)}
function drawImg(n,x,y,w,h){const im=load(r?.elapsed>=1200?'night-'+n:n);if(im.complete&&im.naturalWidth)g.drawImage(im,x,y,w,h)}
function damageEnemy(e,amount){if(amount>0)e.sleepUntil=0;e.hp-=amount;e.hitFlash=r.elapsed+.10}
const flashSprites=new Map();
function sprite(n,x,y,face,enemy=null){const im=load(r?.elapsed>=1200?'night-'+n:n);if(!im.complete||!im.naturalWidth)return;let f=Math.floor((r?.elapsed||0)*4)%2;g.save();g.translate(Math.round(x),Math.round(y));g.scale(face||1,1);if(enemy&&(enemy.poisonTicks>0||enemy.barbTicks>0||enemy.poisonFlash>r.elapsed))g.filter=enemy.poisonFlash>r.elapsed?'sepia(1) saturate(5) hue-rotate(235deg) brightness(1.55)':'sepia(.8) saturate(2.5) hue-rotate(235deg)';if(enemy&&enemy.blindUntil>r.elapsed)g.filter='brightness(.45)';if(enemy&&enemy.confusedUntil>r.elapsed)g.filter='sepia(.7) saturate(3) hue-rotate(65deg)';if(enemy&&(enemy.bleedTicks>0||enemy.bleedFlash>r.elapsed))g.filter='sepia(1) saturate(6) hue-rotate(320deg)';g.drawImage(im,f*36,0,36,36,-36,-52,72,72);if(enemy&&enemy.hitFlash>r.elapsed){let k=n+':'+f+':'+(r.elapsed>=1200);let mask=flashSprites.get(k);if(!mask){mask=document.createElement('canvas');mask.width=36;mask.height=36;let ctx=mask.getContext('2d');ctx.drawImage(im,f*36,0,36,36,0,0,36,36);ctx.globalCompositeOperation='source-in';ctx.fillStyle='#fff7e7';ctx.fillRect(0,0,36,36);flashSprites.set(k,mask)}g.filter='none';g.globalAlpha=.72;g.drawImage(mask,-36,-52,72,72)}g.restore()}
function spriteTop(n){let f=Math.floor((r?.elapsed||0)*4)%2;return (typeof spriteTops!=='undefined'?spriteTops[n]?.[f]:0)||0}
function hash(x,y){let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
const terrainPatterns={};
function drawGround(ox,oy){let n=r?.elapsed>=1200?'night-ground':'ground',im=load(n);if(!im.complete||!im.naturalWidth)return;if(!terrainPatterns[n]){let cv=document.createElement('canvas');cv.width=80;cv.height=80;let ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0,80,80);terrainPatterns[n]=g.createPattern(cv,'repeat')}g.save();g.translate(-((ox%80+80)%80),-((oy%80+80)%80));g.fillStyle=terrainPatterns[n];g.fillRect(0,0,W+80,H+80);g.restore()}
function render(){let height=H+(r?HUD_H:0);if(c.height!==height){c.height=height;g.imageSmoothingEnabled=false}let shell=document.querySelector('#game-shell');if(shell?.classList)shell.classList.toggle('in-run',!!r);g.fillStyle=r?.elapsed>=1200?'#496488':'#719d53';g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();let px=r?.p.x||0,py=r?.p.y||0,ox=Math.round(px-W/2),oy=Math.round(py-H/2);drawGround(ox,oy);for(let y=Math.floor(oy/40);y<=Math.floor((oy+H)/40);y++)for(let x=Math.floor(ox/40);x<=Math.floor((ox+W)/40);x++){let h=hash(x,y);if(h<.16)drawImg('grass',x*40-ox,y*40-oy,40,40);else if(h<.21)drawImg(['red','yellow','blue'][Math.floor(hash(y,x)*3)],x*40-ox,y*40-oy,40,40)}
if(!r){g.restore();return}drawLegendaryArena(ox,oy);if(r.finalChest){let x=r.finalChest.x-ox,y=r.finalChest.y-oy;g.fillStyle='#38251c';g.fillRect(x-23,y-17,46,34);g.fillStyle='#d6a04c';g.fillRect(x-20,y-14,40,12);g.fillStyle='#9b602f';g.fillRect(x-20,y+1,40,13);g.fillStyle='#ffe090';g.fillRect(x-5,y-4,10,12);hudText('LOOT',x,y-25,14,'#fff4c9','center')}for(const d of r.drops){let x=d.x-ox,y=d.y-oy,n={xp:'slimeapple',bonusxp:'plumberry',heal:'peachot',magnet:'goldenbell',egg:'egg',sats:'sats',screenwipe:Math.floor(r.elapsed*2)%2?'screenwipe':'screenwipe2',upgrade:'goldenbell'}[d.kind],size=d.kind==='xp'?32:36;if(d.kind==='egg'||d.kind==='upgrade'){g.fillStyle=d.kind==='egg'?(colors[d.rarity]||'#fff'):'#ffe080';g.beginPath();g.arc(x,y,18,0,7);g.fill()}drawImg(n,x-size/2,y-size/2,size,size)}
for(const tree of r.trees)drawImg('tree',tree.x-16-ox,tree.y-48-oy,32,64);drawNewEffects(ox,oy);
for(const e of r.enemies){let x=e.x-ox,y=e.y-oy;if(x<-100||x>W+100||y<-100||y>H+100)continue;let n=(e.rare?'shiny':'mon')+e.id;if(e.boss){g.save();g.translate(x,y);g.scale(1.8,1.8);sprite(n,0,0,e.face,e);g.restore();let by=y+(-52+spriteTop(n)*2)*1.8-9;g.fillStyle='#52282b';g.fillRect(x-35,by,70,5);g.fillStyle='#e65353';g.fillRect(x-35,by,70*Math.max(0,e.hp/e.maxHp),5)}else sprite(n,x,y,e.face,e)}
for(const b of r.bolts||[]){let x=b.x-ox,y=b.y-oy;if(!b.landed){let duration=b.landAt-(b.startAt??b.landAt-.10),fraction=Math.max(0,Math.min(1,(r.elapsed-(b.startAt??b.landAt-.10))/Math.max(.001,duration)));let bottom=-8+(y+8)*fraction;drawImg('bolt-tall',x-12,bottom-96,24,96)}else{g.save();g.globalAlpha=Math.max(0,(b.endAt-r.elapsed)/.18);g.fillStyle='#f5e7ad';g.beginPath();g.arc(x,y,attacks.bolt.hit*(b.level>=4?1.5:1),0,Math.PI*2);g.fill();g.restore();drawImg('bolt-tall',x-12,y-96,24,96)}}
for(const s of r.bossShots||[]){g.save();g.translate(s.x-ox,s.y-oy);orientAttack(Math.atan2(s.vy,s.vx));drawImg(s.key,-18,-18,36,36);g.restore()}for(const s of r.shots){let size=24;g.save();g.translate(s.x-ox,s.y-oy);orientAttack(Math.atan2(s.vy,s.vx));drawImg(s.key,-size/2,-size/2,size,size);g.restore()}
sprite((r.shiny&&shinyIds.includes(r.id)?'shiny':'mon')+r.id,W/2,H/2,r.p.face,{hitFlash:r.playerHitUntil||0});if((r.playerHitUntil||0)>r.elapsed){g.save();g.strokeStyle='rgba(210,35,42,'+Math.min(.65,Math.max(0,(r.playerHitUntil-r.elapsed)/.22*.65))+')';g.lineWidth=10;g.strokeRect(0,0,W,H);g.restore()}if(flash>0){g.fillStyle='rgba(255,255,255,'+flash+')';g.fillRect(0,0,W,H)}g.restore();drawHUD();drawTouchStick()}
function drawTouchStick(){if(touchId===null||!touchOrigin||state!=='play')return;let rect=c.getBoundingClientRect();let x=(touchOrigin.x-rect.left)*W/rect.width,y=(touchOrigin.y-rect.top)*c.height/rect.height;if(y>H)return;g.save();g.globalAlpha=.55;g.fillStyle='#2c1e19';g.beginPath();g.arc(x,y,32,0,Math.PI*2);g.fill();g.fillStyle='#efe5c2';g.beginPath();g.arc(x+touchVector.x*22,y+touchVector.y*22,13,0,Math.PI*2);g.fill();g.restore()}
function hudFrame(x,y,w,h,fill='#efe5c2'){g.fillStyle='#2c1e19';g.fillRect(x+2,y,w-4,h);g.fillRect(x,y+2,w,h-4);g.fillStyle='#f7efd2';g.fillRect(x+3,y+3,w-6,h-6);g.fillStyle='#2c1e19';g.fillRect(x+5,y+5,w-10,h-10);g.fillStyle=fill;g.fillRect(x+7,y+7,w-14,h-14)}
function hudText(text,x,y,size=15,color='#352222',align='left'){g.font=size+'px MP, monospace';g.fillStyle=color;g.strokeStyle=color;g.lineWidth=.8;g.lineJoin='round';g.textAlign=align;g.textBaseline='middle';g.fillText(text,x,y);g.strokeText(text,x,y);g.textAlign='left';g.textBaseline='alphabetic'}
function hudBar(x,y,w,h,value,color){g.fillStyle='#2c1e19';g.fillRect(x,y,w,h);g.fillStyle='#d6c9a7';g.fillRect(x+2,y+2,w-4,h-4);let f=Math.max(0,Math.min(1,value));if(f){g.fillStyle=color;g.fillRect(x+2,y+2,Math.floor((w-4)*f),h-4);g.fillStyle='#ffffff38';g.fillRect(x+2,y+2,Math.floor((w-4)*f),2)}}
function drawSatCounter(){let value=String(saved.sats||0);g.font='14px MP, monospace';let iconSize=24,gap=4,tw=Math.ceil(g.measureText(value).width),content=iconSize+gap+tw,w=Math.max(84,content+22),h=42,x=Math.round((W-w)/2),y=8,left=Math.round((W-content)/2);hudFrame(x,y,w,h);let im=load('sats');if(im.complete&&im.naturalWidth)g.drawImage(im,left,y+(h-iconSize)/2,iconSize,iconSize);hudText(value,left+iconSize+gap,y+h/2,14)}
function drawHUD(){g.save();g.fillStyle='#2c1e19';g.fillRect(0,H,W,HUD_H);g.translate(0,H);hudFrame(10,8,300,78);hudFrame(318,8,324,78);hudFrame(650,8,300,78);
let name=monNames[r.id]||'MoN';let portrait='portrait-'+(r.shiny&&shinyIds.includes(r.id)?'shiny':'mon')+r.id;let im=load(portrait);g.fillStyle='#a3bb9d';g.fillRect(22,20,51,51);if(im.complete&&im.naturalWidth)g.drawImage(im,22,20,51,51);hudText(name,83,25,17);hudText('LV '+r.level,294,25,15,'#426548','right');hudText('HP '+Math.max(0,Math.ceil(r.p.hp))+' / '+maxHP(),83,45,13);hudBar(83,56,211,13,r.p.hp/maxHP(),r.p.hp/maxHP()<.3?'#c96161':'#66965c');
hudText('EXPERIENCE',334,25,14);hudText(r.xp+' / '+r.need,626,25,13,'#352222','right');hudBar(334,36,292,18,r.xp/r.need,'#85acbd');hudText('KO '+r.kills,480,68,15,'#426548','center');
let time=Math.floor(r.elapsed/60)+':'+String(Math.floor(r.elapsed%60)).padStart(2,'0');hudText(r.elapsed>=1200?'NIGHT':'DAY',666,25,13,'#426548');hudText(r.elapsed>=2400?time+' | FINAL':time+' / 40:00',934,25,17,'#352222','right');hudBar(666,38,268,12,r.elapsed/2400,r.elapsed>=1200?'#4b69a0':'#d8bc6a');hudText('Next boss',666,68,12);let next=schedule.find(([at])=>at>r.elapsed);let left=next?Math.ceil(next[0]-r.elapsed):0;hudText(next?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'FINAL',934,68,15,'#352222','right');
g.restore();g.save();hudFrame(10,8,72,38);let speedIcon=load('speed-'+gameplaySpeed);if(speedIcon.complete&&speedIcon.naturalWidth)g.drawImage(speedIcon,17,10,34,34);hudText(gameplaySpeed+'x',73,27,15,'#352222','right');drawSatCounter();drawLegendaryHUD();let i=0;for(const [key,w] of Object.entries(r.weapons)){let x=10+i*48,y=H-49;hudFrame(x,y,44,42,'#a3bb9d');let icon=load(key);if(icon.complete&&icon.naturalWidth)g.drawImage(icon,x+7,y+7,26,26);g.fillStyle='#efe5c2';g.fillRect(x+28,y+25,12,12);hudText(String(w.level),x+34,y+31,11,'#352222','center');i++}if(noticeTime>0){hudFrame(10,H-88,Math.min(500,Math.max(180,notice.length*8+30)),34);hudText(notice,23,H-71,14)}g.restore()}
function advanceGameplay(dt){for(let i=0;i<gameplaySpeed&&state==='play';i++)update(dt)}
let last=performance.now();function loop(t){let dt=Math.min(.05,(t-last)/1000);last=t;readPad(t);refreshNav();syncTouch();if(state==='play')advanceGameplay(dt);render();requestAnimationFrame(loop)}function boot(){menu();requestAnimationFrame(loop)}boot();
function exportBrowserSave(){const data={format:"MonsterpatchSurvivors",version:1,collection:saved,options:opts,run:suspendedRun};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="monsterpatch-survivors-save.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function importBrowserSave(){const input=document.createElement("input");input.type="file";input.accept=".json,application/json";input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>5000000)throw Error("Save is too large");const d=JSON.parse(await f.text());if(d.format!=="MonsterpatchSurvivors"||d.version!==1||!d.collection||!Array.isArray(d.collection.unlocked)||!Array.isArray(d.collection.shinySeen)||!d.options||typeof d.options!=="object"||d.run!==null&&(!d.run||![5,6].includes(d.run.version)||!d.run.run?.p||!d.run.run?.weapons||!Array.isArray(d.run.run.enemies)||!Number.isFinite(d.run.run.elapsed)))throw Error("Invalid Survivors backup");if(!confirm("Replace your current browser save?"))return;const old=[saved,opts,suspendedRun];try{saved=normalizeEconomy(d.collection);opts={...opts,...d.options};volume();if(!setRun(d.run)||!await backupSave())throw Error("Browser storage unavailable");menu()}catch(e){[saved,opts,suspendedRun]=old;await backupSave().catch(()=>{});throw e}}catch(e){ui("Import failed",String(e.message||e));button("Back",options)}};input.click()}

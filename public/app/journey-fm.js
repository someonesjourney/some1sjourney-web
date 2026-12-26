/* Journey FM – runtime for the published web app. Existing recordings only. */
(() => {
  'use strict';
  if (typeof window==='undefined'||typeof document==='undefined'||window.JourneyFM) return;
  const tracks = [{"title":"The Yellow Chair","icon":"chair","url":"/journey-fm-media/yellow-chair.mp3","fallback":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080759/JourneyFM_0700_The_Yellow_Chair_ee91zf.mp3"},{"title":"Between Signals","icon":"wave","url":"/journey-fm-media/between-signals.mp3","fallback":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080724/FM_D01_00_bfijar.mp3"},{"title":"Who Are You, Really?","icon":"identity","url":"/journey-fm-media/who-are-you.mp3","fallback":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080718/FM_D01_01_pll3d2.mp3"},{"title":"The Unsent Messages","icon":"envelope","url":"/journey-fm-media/unsent-messages.mp3","fallback":"https://res.cloudinary.com/dooth0ops/video/upload/v1798080711/FM_D01_02_w0xyn9.mp3"},{"title":"FM Intro + Episode 1","icon":"antenna","url":"/journey-fm-media/first-episode.mp3","fallback":"https://res.cloudinary.com/dooth0ops/video/upload/v1781314560/Some1sJourney_FM_Intro_with_Ep1_1_ujgipu.mp3"}];
  const icons = {
    chair:'<path d="M7 12V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v7M5 11h14v6H5zM7 17v4m10-4v4"/>',
    wave:'<path d="M3 12h3l2-6 4 12 3-12 3 6h3"/>',
    identity:'<circle cx="12" cy="7" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2M9 18h6"/>',
    envelope:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    antenna:'<path d="M12 11v9m-5 0h10M9 10a4 4 0 0 1 0-6m6 0a4 4 0 0 1 0 6M5 13a8 8 0 0 1 0-12m14 0a8 8 0 0 1 0 12"/><circle cx="12" cy="7" r="1"/>',
    play:'<path d="m9 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M9 5v14M15 5v14" stroke-width="3.4"/>',
    mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l5 6m0-6-5 6"/>',
    volume:'<path d="M3 9v6h4l5 4V5L7 9zM16 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
    close:'<path d="m7 10 5 5 5-5"/>',
    error:'<circle cx="12" cy="12" r="9"/><path d="M12 6v7m0 3v1"/>'
  };
  const svg = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.antenna)+'</svg>';
  let audio, panel, rail, playBtn, muteBtn, progress, statusWave, changePref, selected=0, fallbackUsed=false, enabled=true, activated=false, pausedForHidden=false, error=false, loading=false, opened=false, style;
  let stationButtons=[];
  const redraw=()=>{
    if (!panel || !audio) return;
    const playing=!audio.paused && !audio.ended && !error && !loading;
    panel.classList.toggle('jfm-playing',playing);panel.classList.toggle('jfm-loading',loading);
    playBtn.innerHTML=svg(error?'error':audio.paused?'play':'pause');
    playBtn.setAttribute('aria-label',error?'Retry audio':audio.paused?'Play radio':'Pause radio');
    muteBtn.innerHTML=svg(audio.muted?'mute':'volume');muteBtn.setAttribute('aria-label',audio.muted?'Unmute':'Mute');
    stationButtons.forEach((b,i)=>{b.classList.toggle('active',i===selected);b.setAttribute('aria-pressed',String(i===selected))});
    if (Number.isFinite(audio.duration) && audio.duration>0) {progress.disabled=false;progress.value=String(audio.currentTime/audio.duration*1000);progress.style.setProperty('--played',String(audio.currentTime/audio.duration*100)+'%');} else {progress.disabled=true;progress.value='0';progress.style.setProperty('--played','0%')}
  };
  function setTrack(i, start) {if(!audio||!tracks[i])return;selected=i;fallbackUsed=false;error=false;loading=false;audio.pause();audio.src=tracks[i].url;audio.load();redraw();if(start){activated=true;startPlaying();}}
  function startPlaying() {if(!audio||document.visibilityState==='hidden')return;activated=true;error=false;loading=true;redraw();const p=audio.play();if(p&&p.catch)p.catch(()=>{loading=false;error=true;redraw()});}
  function setEnabled(next, gesture=false) {enabled=!!next;if(!audio)return;if(!enabled){pausedForHidden=false;audio.pause();loading=false;redraw();}else if(gesture||activated)startPlaying();}
  function preference(next){if(next!==enabled){setEnabled(next,true);if(typeof changePref==='function')changePref();}else if(next)startPlaying();else{audio.pause();loading=false;redraw();}}
  function button(icon,label,fn){const b=document.createElement('button');b.type='button';b.innerHTML=svg(icon);b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b;}
  function position(){if(!opened||!panel)return;const h=document.querySelector('[data-testid="app-player-bar"]')||document.querySelector('[aria-label="Music"]')||document.querySelector('[aria-label="الموسيقى"]');const rect=h?.getBoundingClientRect();panel.style.top=Math.max(8,Math.min(window.innerHeight-62,(rect?.bottom||58)+8))+'px';}
  function close(){opened=false;if(panel)panel.hidden=true;}
  function togglePanel(){if(!audio)mount();if(opened){close();return;}opened=true;panel.hidden=false;position();if(!activated&&enabled)startPlaying();redraw();}
  const visibility=()=>{if(!audio)return;if(document.visibilityState==='hidden'){pausedForHidden=!audio.paused;audio.pause();}else if(pausedForHidden&&enabled){pausedForHidden=false;startPlaying();}};
  function mount(){
    if(audio)return ()=>{};
    audio=new Audio();audio.preload='none';audio.loop=true;audio.volume=.7;
    for(const ev of ['play','pause','timeupdate','loadedmetadata','durationchange','volumechange','ended'])audio.addEventListener(ev,redraw);
    audio.addEventListener('playing',()=>{loading=false;error=false;redraw()});audio.addEventListener('waiting',()=>{loading=true;redraw()});audio.addEventListener('error',()=>{if(!fallbackUsed&&tracks[selected].fallback){fallbackUsed=true;audio.src=tracks[selected].fallback;audio.load();if(activated&&enabled)startPlaying();return;}loading=false;error=true;redraw()});
    style=document.createElement('style');style.id='journey-fm-style';style.textContent=`
      #journey-fm{position:fixed;z-index:2147483000;right:12px;max-width:calc(100vw - 24px);width:390px;border:1px solid #7e57ad66;border-radius:50px;background:linear-gradient(105deg,#171323f5,#2a1c3ff5);padding:6px 9px 7px;box-sizing:border-box;box-shadow:0 12px 28px #080510a3,0 0 23px #9b55dd20;backdrop-filter:blur(14px);color:#d6c6f7;font-family:system-ui;direction:ltr}
      #journey-fm[hidden]{display:none!important}
      #journey-fm .jfm-rail{display:flex;align-items:center;justify-content:space-between;gap:3px;width:100%}
      #journey-fm button{appearance:none;flex:1;max-width:42px;min-width:30px;height:36px;display:grid;place-items:center;padding:5px;border:0;border-radius:50%;background:transparent;color:#b7a4de;cursor:pointer;touch-action:manipulation;transition:background .18s,transform .18s,color .18s}
      #journey-fm button svg{width:22px;height:22px} #journey-fm button.active{background:#d7a83622;color:#ffd262;box-shadow:inset 0 0 0 1px #ffd26275,0 0 12px #e7ae2d22}
      #journey-fm button:hover,#journey-fm button:focus-visible{background:#9669eb29;outline:1px solid #a685d9}
      #journey-fm button:active{transform:scale(.94)}
      #journey-fm .jfm-play{background:#7b51cf55;color:white;border:1px solid #c09cfe70}
      #journey-fm.jfm-loading .jfm-play{animation:jfm-pulse 1s linear infinite alternate}
      #journey-fm .jfm-line{display:flex;align-items:center;gap:8px;margin:1px 12px 0}
      #journey-fm input{appearance:none;width:100%;height:3px;border-radius:10px;background:linear-gradient(to right,#d6a843 var(--played,0%),#604d7b var(--played,0%));margin:4px 0;cursor:pointer}
      #journey-fm input::-webkit-slider-thumb{appearance:none;width:11px;height:11px;border-radius:50%;background:#f8cd66}
      #journey-fm .jfm-wave{height:12px;display:flex;align-items:center;gap:2px}
      #journey-fm .jfm-wave i{display:block;width:2px;height:3px;border-radius:3px;background:#d5ab58}
      #journey-fm.jfm-playing .jfm-wave i{animation:jfm-wave .85s ease-in-out infinite alternate}
      #journey-fm .jfm-wave i:nth-child(2){animation-delay:-.23s} #journey-fm .jfm-wave i:nth-child(3){animation-delay:-.62s} #journey-fm .jfm-wave i:nth-child(4){animation-delay:-.12s}
      @keyframes jfm-wave{to{height:11px}} @keyframes jfm-pulse{to{opacity:.45}}
      @media(prefers-reduced-motion:reduce){#journey-fm *{animation:none!important;transition:none!important}}
      @media(max-width:350px){#journey-fm{right:6px;max-width:calc(100vw - 12px);padding:4px}#journey-fm button{min-width:26px}#journey-fm button svg{width:18px;height:18px}}
    `;document.head.append(style);
    panel=document.createElement('section');panel.id='journey-fm';panel.setAttribute('aria-label','Journey FM');panel.setAttribute('role','region');panel.hidden=true;
    rail=document.createElement('div');rail.className='jfm-rail';
    playBtn=button('play','Play radio',()=>{if(error||audio.paused)preference(true);else preference(false)});playBtn.className='jfm-play';rail.append(playBtn);
    stationButtons=tracks.map((x,i)=>button(x.icon,x.title,()=>{if(i===selected&&!audio.paused)return;if(!enabled){enabled=true;if(typeof changePref==='function')changePref()}setTrack(i,true)}));stationButtons.forEach(b=>rail.append(b));
    muteBtn=button('volume','Mute',()=>{audio.muted=!audio.muted;redraw()});rail.append(muteBtn,button('close','Collapse radio',close));panel.append(rail);
    const line=document.createElement('div');line.className='jfm-line';statusWave=document.createElement('span');statusWave.className='jfm-wave';statusWave.setAttribute('aria-hidden','true');statusWave.innerHTML='<i></i><i></i><i></i><i></i>';
    progress=document.createElement('input');progress.type='range';progress.min='0';progress.max='1000';progress.value='0';progress.disabled=true;progress.setAttribute('aria-label','Seek within program');
    progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=Number(progress.value)/1000*audio.duration;redraw()});
    line.append(statusWave,progress);panel.append(line);document.body.append(panel);
    window.addEventListener('resize',position);document.addEventListener('visibilitychange',visibility);setTrack(0,false);
    return ()=>{window.removeEventListener('resize',position);document.removeEventListener('visibilitychange',visibility);audio.pause();audio.removeAttribute('src');audio.load();panel.remove();style.remove();audio=panel=null;opened=activated=false;};
  }
  function sync(value,callback){changePref=callback;if(enabled!==!!value)setEnabled(value)}
  window.JourneyFM={mount,sync,togglePanel,setEnabled,close};
})();
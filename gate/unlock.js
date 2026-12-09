import {decryptVault} from '../security/pages-vault.js';
import './style.css';

const form=document.getElementById('unlock-form'),input=document.getElementById('password'),button=document.getElementById('unlock-button'),feedback=document.getElementById('feedback'),page=document.getElementById('access-page');
let busy=false,frame=null;
function message(text,error=false){feedback.textContent=text;feedback.dataset.error=String(error);}
function lock(){
  frame?.remove();frame=null;document.body.classList.remove('unlocked');page.hidden=false;
  document.title='Accès privé · Atelier Footage';input.value='';message('');input.focus();
}
window.addEventListener('message',event=>{
  if(frame&&event.source===frame.contentWindow&&event.origin===location.origin&&event.data?.type==='atelier-footage:lock')lock();
});
form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||!form.reportValidity())return;
  if(!globalThis.crypto?.subtle||typeof DecompressionStream!=='function'){message('Utilisez un navigateur récent et une adresse HTTPS pour ouvrir l’atelier.',true);return;}
  busy=true;button.disabled=true;input.disabled=true;form.setAttribute('aria-busy','true');message('Déverrouillage de l’atelier…');
  let password=input.value;input.value='';
  try {
    const filename=import.meta.env.VITE_VAULT_FILE||'application.bin';
    const response=await fetch(new URL('./'+filename,document.baseURI),{cache:'no-store',credentials:'omit'});
    if(!response.ok)throw Error('download');
    const payload=new Uint8Array(await response.arrayBuffer());
    let decrypted;
    try{decrypted=await decryptVault(payload,password);}catch{throw Error('password');}finally{password='';}
    const html=await new Response(new Blob([decrypted]).stream().pipeThrough(new DecompressionStream('gzip'))).text();decrypted.fill(0);
    frame=document.createElement('iframe');frame.title='Atelier Footage';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads allow-modals allow-forms');
    frame.addEventListener('load',()=>frame?.contentWindow?.focus(),{once:true});
    frame.srcdoc=html;document.body.append(frame);page.hidden=true;document.body.classList.add('unlocked');document.title='Atelier Footage · Primark';message('');
  }catch(error){message(error.message==='password'?'Mot de passe incorrect. Réessayez.':'L’atelier ne peut pas être chargé. Vérifiez votre connexion, puis rechargez la page.',true);input.focus();}
  finally{password='';busy=false;button.disabled=false;input.disabled=false;form.removeAttribute('aria-busy');if(!frame)input.focus();}
});
input.addEventListener('input',()=>{if(feedback.dataset.error==='true')message('');});
button.disabled=false;input.focus();

const hero=document.querySelector('.hero'),video=hero.querySelector('video'),canvas=hero.querySelector('canvas'),motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');if(motion){const scratch=document.createElement('canvas');scratch.width=2880;scratch.height=1080;const ctx=scratch.getContext('2d',{willReadFrequently:true}),out=canvas.getContext('2d');let raf=0,last=-1;function draw(){if(video.paused||page.hidden||motion.matches)return;if(video.currentTime===last){raf=window.requestAnimationFrame(draw);return;}last=video.currentTime;try{ctx.drawImage(video,0,0,2880,1080);const rgb=ctx.getImageData(0,0,1440,1080),alpha=ctx.getImageData(1440,0,1440,1080);for(let i=0;i<rgb.data.length;i+=4){const a=alpha.data[i];rgb.data[i+3]=a<12?0:a>243?255:a;}out.putImageData(rgb,0,0);hero.classList.add('playing');raf=window.requestAnimationFrame(draw);}catch{hero.classList.remove('playing');video.pause();}}function syncHero(){window.cancelAnimationFrame(raf);if(motion.matches||page.hidden){video.pause();hero.classList.remove('playing');return;}if(!video.src)video.src=video.dataset.src;video.muted=true;video.play().then(()=>{window.cancelAnimationFrame(raf);draw();}).catch(()=>hero.classList.remove('playing'));}video.addEventListener('error',()=>hero.classList.remove('playing'));motion.addEventListener('change',syncHero);new window.MutationObserver(syncHero).observe(page,{attributes:true,attributeFilter:['hidden']});syncHero();}

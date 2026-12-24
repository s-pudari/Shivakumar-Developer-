(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const nav=$('#nav'), menu=$('.menu');
  const changeMenu=open=>{menu.setAttribute('aria-expanded', String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open)};
  menu.addEventListener('click',()=>changeMenu(menu.getAttribute('aria-expanded')!=='true'));
  $$('#nav a, .header-cta, .brand').forEach(a=>a.addEventListener('click',()=>changeMenu(false)));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){changeMenu(false);menu.focus()}});
  const mq=window.matchMedia('(max-width:760px)');mq.addEventListener?.('change',()=>changeMenu(false));
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced&&'IntersectionObserver' in window){
    document.documentElement.classList.add('motion-ready');
    const observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){item.target.classList.add('visible');observer.unobserve(item.target)}}),{threshold:0.07});
    $$('.reveal').forEach((element,i)=>{element.style.setProperty('--delay',(i%3)*60+'ms');observer.observe(element)});
    const counters=new IntersectionObserver(items=>items.forEach(item=>{if(!item.isIntersecting)return;
      const el=item.target, max=Number(el.dataset.count), suffix=el.dataset.suffix, start=performance.now();
      const draw=now=>{const fraction=Math.min(1,(now-start)/850);el.textContent=Math.round(max*(1-(1-fraction)**3))+suffix;if(fraction<1)requestAnimationFrame(draw)};
      requestAnimationFrame(draw);counters.unobserve(el);
    }),{threshold:.55});$$('[data-count]').forEach(el=>counters.observe(el));
  }
  const sections=$$('main section[id]');let pending=false;
  function scrollUpdate(){const range=document.documentElement.scrollHeight-innerHeight;$('.progress').style.transform='scaleX('+(range?Math.max(0,Math.min(1,scrollY/range)):0)+')';
    let id='home'; sections.forEach(s=>{if(s.getBoundingClientRect().top<=Math.max(130,innerHeight*.25))id=s.id}); 
    $$('#nav a').forEach(a=>{let active=a.hash==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});pending=false}
  function queue(){if(!pending){pending=true;requestAnimationFrame(scrollUpdate)}} addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);scrollUpdate();
  const toast=$('.toast');let timeout;function notify(s){toast.textContent=s;toast.classList.add('visible');clearTimeout(timeout);timeout=setTimeout(()=>toast.classList.remove('visible'),3000)}
  $$('.copy-email').forEach(button=>button.addEventListener('click',async()=>{let email=button.dataset.email;try{await navigator.clipboard.writeText(email);notify('Email copied to clipboard.')}catch{const t=document.createElement('textarea');t.value=email;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();notify(ok?'Email copied to clipboard.':email)}}));
  $('#year').textContent=new Date().getFullYear();
})();

const art=document.querySelector('.art');
if(art&&matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 const hero=document.querySelector('#home');
 hero.addEventListener('pointermove',e=>{
 const box=hero.getBoundingClientRect();
 art.style.setProperty('--x',((e.clientX-box.left)/box.width-.5)*14+'px');
 art.style.setProperty('--y',((e.clientY-box.top)/box.height-.5)*12+'px');
 });
 hero.addEventListener('pointerleave',()=>{art.style.removeProperty('--x');art.style.removeProperty('--y')});
}
document.addEventListener('click',e=>{if(!e.target.closest('header')&&document.querySelector('.menu').getAttribute('aria-expanded')==='true')document.querySelector('.menu').click()});

// Leave the native player available when JavaScript is disabled.
(() => {
  const videos = Array.from(document.querySelectorAll('.reel video'));
  for (const video of videos) {
    const start = video.parentElement.querySelector('.reel-start');
    const showPlayer = () => {
      start.hidden = true;
      video.controls = true;
    };
    video.controls = false;
    start.hidden = false;
    start.addEventListener('click', () => {
      showPlayer();
      if (start.matches(':focus-visible')) video.focus({preventScroll: true});
      video.play().catch(showPlayer);
    });
    video.addEventListener('play', () => {
      showPlayer();
      videos.forEach(other => { if (other !== video) other.pause(); });
    });
    video.addEventListener('ended', () => {
      video.controls = false;
      start.hidden = false;
    });
    video.addEventListener('error', () => {
      showPlayer();
      const message = document.createElement('p');
      message.className = 'reel-error';
      message.textContent = 'This video could not load. Please refresh to try again.';
      video.parentElement.append(message);
    }, {once: true});
  }
})();

// Count fixed event names in Netlify Observability. No form values or visitor IDs.
(() => {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || location.protocol !== 'https:') return;
  function count(name) {
    fetch('/events/'+name, {credentials:'omit', referrerPolicy:'no-referrer', keepalive:true, cache:'no-store'}).catch(()=>{});
  }
  count('page-view');
  document.querySelectorAll('.reel video').forEach(video => {
    video.addEventListener('playing', () => {
      const brand=video.getAttribute('src').split('/').pop().split('.')[0];
      if (['snapchat','hackwave','propeers'].includes(brand)) count('play-'+brand);
    }, {once:true});
  });
  document.addEventListener('click', e => {
    const link=e.target.closest('a');
    if (!link) return;
    if (link.hasAttribute('download')) count(link.pathname.endsWith('Media-Kit.pdf')?'media-kit':'resume');
    else if (link.protocol==='mailto:') count('email');
    else if (link.closest('.project-actions')) count(link.hostname==='github.com'?'project-source':'project-demo');
  });
})();

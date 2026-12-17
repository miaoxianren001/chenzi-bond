'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const header = $('header');
const menu = $('.hamburger');
function setMenu(value) {
  menu.setAttribute('aria-expanded', value);
  menu.setAttribute('aria-label', value ? '关闭导航' : '展开导航');
  header.classList.toggle('open', value);
}
menu.onclick = () => setMenu(!header.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) { setMenu(false); menu.focus(); }
});
const sections = all('main > section[id]');
function updateNav() {
  header.classList.toggle('stuck', scrollY > 50);
  const current = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * .32).pop();
  for (const a of all('nav a')) {
    const active = a.dataset.page === (current?.id || (sections.length ? 'top' : 'guides'));
    a.classList.toggle('selected', active);
    if (active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
updateNav();
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('resize',updateNav);
const theme = $('#theme');
const audio = $('.audio');
const movie = $('#movie');
const clip = $('video');
let resume = false;
let noticeTimer;
function flash(msg) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = msg;
  noticeTimer = setTimeout(() => { $('#notice').textContent = ''; },3200);
}
function syncMusic() {
  audio.setAttribute('aria-pressed', !theme.paused);
  audio.title = theme.paused ? '播放青溪村配乐' : '暂停青溪村配乐';
  audio.setAttribute('aria-label',audio.title);
}
theme.volume = .45;
theme.onplay = theme.onpause = syncMusic;
function playMusic() { theme.play().catch(()=>{syncMusic();flash('配乐暂时无法播放，请重试。');}); }
audio.onclick = () => theme.paused ? playMusic() : theme.pause();
for (const trigger of all('[data-open]')) {
  trigger.onclick = () => {
    const win = document.getElementById(trigger.dataset.open);
    win.showModal();
    if (win === movie) {
      resume = !theme.paused;
      theme.pause();
      clip.play().catch(()=>{clip.controls = true;});
    }
  };
}
if(movie) {
  movie.onclose = () => { clip.pause(); if(resume) playMusic(); resume=false; };
}
for (const d of all('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('click', e => {
    if (e.target === d) d.close();
  });
}
function zoom(img) {
  $('#full').src = img.src;
  $('#full').alt = img.alt;
  $('#lightbox').showModal();
}
function select(items, active) {
  items.forEach((b,i)=> b.setAttribute('aria-pressed', i === active));
}
const stage = $('.stage');
if(stage){
  const slides = all('[data-slide]');
  const topics = all('[data-shot]');
  let current = 0;
  function show(index) {
    const n = slides.length;
    current = (index + n) % n;
    slides.forEach((fig,i) => {
      fig.className = ['now','next'][ (i - current + n) % n ] || (i === (current+n-1)%n ? 'prev' : '');
      fig.setAttribute('aria-hidden',i!==current);
      if(fig.className) fig.querySelector('img').loading='eager';
    });
    stage.setAttribute('aria-label', topics[current].textContent+'，左右切换，回车放大');
    select(topics,current);
  }
  topics.forEach((btn,i)=>btn.onclick=()=>show(i));
  show(0);
  const openStill = () => zoom(slides[current].querySelector('img'));
  $('.enlarge').onclick = openStill;
  let started,swiped=0;
  stage.addEventListener('touchstart',e=>{started=e.touches[0];},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!started) return;
    const dx=e.changedTouches[0].clientX-started.clientX;
    const dy=e.changedTouches[0].clientY-started.clientY;
    if (Math.abs(dx)>38 && Math.abs(dx)>Math.abs(dy)) {
      swiped=Date.now();show(current + (dx<0?1:-1));
    }
    started=null;
  },{passive:true});
  slides.forEach((fig,i)=>fig.onclick=()=>{
    if(Date.now()-swiped>350) i===current ? openStill() : show(i);
  });
  stage.onkeydown = e=>{
    if(e.key==='ArrowRight') show(current+1);
    if(e.key==='ArrowLeft') show(current-1);
    if(e.key==='Enter' && e.target===stage) openStill();
  };
  const pets = all('[data-pet]');
  const image = $('.painting img');
  pets.forEach((btn,i)=>btn.onclick=()=>{
    select(pets,i);
    all('.profile').forEach((p,k)=>p.hidden=k!==i);
    image.src='media/pet'+i+'.webp';
    image.alt=btn.getAttribute('aria-label')+'画笺';
  });
  $('.painting').onclick=()=>zoom(image);
  const tabs=all('[data-filter]');
  tabs.forEach((btn,i)=>btn.onclick=()=>{
    select(tabs,i);
    all('[data-kind]').forEach(row=>row.hidden=Boolean(i && row.dataset.kind!==btn.dataset.filter));
  });
}
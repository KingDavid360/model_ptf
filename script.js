const SPEED = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--speed'));
const pages = [...document.querySelectorAll('.page')];
const book = document.getElementById('book');
const bar = document.getElementById('bar');
const counter = document.getElementById('counter');
const prev = document.querySelector('[data-action="prev"]');
const next = document.querySelector('[data-action="next"]');
const gridBtn = document.getElementById('gridBtn');
const fsBtn = document.getElementById('fsBtn');
const overlay = document.getElementById('overlay');
const thumbs = document.getElementById('thumbs');
const closeBtn = document.getElementById('closeBtn');

let cur = 0;

function go(to) {
  if (to < 0 || to >= pages.length || to === cur) return;
  const direction = to > cur ? 1 : -1;
  pages[cur].classList.remove('current');
  pages[cur].classList.add(direction > 0 ? 'flip-out' : 'flip-in');
  if (cur > 0 && cur < pages.length - 1) pages[cur - direction]?.classList.toggle('under');
  cur = to;
  if (cur > 0 && cur < pages.length - 1) pages[cur - direction]?.classList.add('under');
  pages[cur].classList.remove('flip-in', 'flip-out');
  pages[cur].classList.add('current');
  setTimeout(render, SPEED);
}

function render() {
  const label = pages[cur].dataset.label;
  counter.textContent = label || `${cur} / ${pages.length - 2}`;
  prev.disabled = cur === 0;
  next.disabled = cur === pages.length - 1;
  bar.style.width = (cur / (pages.length - 1)) * 100 + '%';
  history.replaceState(null, '', '#' + cur);
  preload();
}

function preload() {
  [cur - 1, cur + 1].forEach(i => {
    if (i >= 0 && i < pages.length) {
      const img = pages[i].querySelector('img');
      if (img && img.loading === 'lazy') img.loading = 'eager';
    }
  });
}

function setupThumbs() {
  thumbs.innerHTML = '';
  pages.forEach((p, i) => {
    const img = p.querySelector('img');
    const thumb = document.createElement('button');
    thumb.className = 'thumb';
    thumb.type = 'button';
    thumb.setAttribute('aria-label', `Page ${i}`);
    if (i === cur) thumb.setAttribute('aria-current', 'true');
    if (img) {
      const thumbImg = document.createElement('img');
      thumbImg.src = img.src.replace('/images/', '/images/thumbs/');
      thumbImg.alt = img.alt;
      thumb.appendChild(thumbImg);
    }
    thumb.addEventListener('click', () => { go(i); overlay.hidden = true; });
    thumbs.appendChild(thumb);
  });
}

prev.addEventListener('click', () => go(cur - 1));
next.addEventListener('click', () => go(cur + 1));
gridBtn.addEventListener('click', () => { overlay.hidden = false; setupThumbs(); });
closeBtn.addEventListener('click', () => overlay.hidden = true);
fsBtn.addEventListener('click', () => document.documentElement.requestFullscreen());

document.addEventListener('keydown', e => {
  if (overlay.hidden === false && e.key !== 'Escape') return;
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
  else if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1);
  else if (e.key === ' ') go(cur + 1);
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(pages.length - 1);
  else if (e.key === 'Escape') overlay.hidden = true;
});

document.addEventListener('click', e => {
  if (e.target === book) {
    const rect = book.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 2) go(cur - 1);
    else go(cur + 1);
  }
});

let touchStart = 0;
book.addEventListener('touchstart', e => touchStart = e.touches[0].clientX);
book.addEventListener('touchend', e => {
  const delta = e.changedTouches[0].clientX - touchStart;
  if (Math.abs(delta) > 50) go(cur + (delta > 0 ? -1 : 1));
});

window.addEventListener('hashchange', () => {
  const page = parseInt(location.hash.slice(1));
  if (!isNaN(page) && page !== cur) go(page);
});

render();

const SPEED = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--speed'));
const pages = [...document.querySelectorAll('.page')];
const book = document.getElementById('book');
const bar = document.getElementById('bar');
const counter = document.getElementById('counter');
const prev = document.querySelector('.controls [data-action="prev"]');
const next = document.querySelector('.controls [data-action="next"]');
const gridBtn = document.getElementById('gridBtn');
const fsBtn = document.getElementById('fsBtn');
const overlay = document.getElementById('overlay');
const thumbs = document.getElementById('thumbs');
const closeBtn = document.getElementById('closeBtn');

let cur = 0;
let animating = false;

function go(to) {
  if (to < 0 || to >= pages.length || to === cur || animating) return;
  const forward = to > cur;
  const leaving = pages[cur];
  const entering = pages[to];
  animating = true;

  // defensively clear any stray state from a previous (e.g. non-adjacent) jump
  pages.forEach(p => {
    if (p !== leaving && p !== entering) p.classList.remove('current', 'under', 'flip-in', 'flip-out');
  });

  entering.classList.add('current');
  if (forward) {
    leaving.classList.remove('current');
    leaving.classList.add('flip-out');
  } else {
    entering.classList.add('flip-in');
  }

  cur = to;
  render();

  setTimeout(() => {
    leaving.classList.remove('flip-out', 'flip-in', 'current', 'under');
    entering.classList.remove('flip-in');
    animating = false;
  }, SPEED);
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

document.querySelectorAll('[data-action="next"]').forEach(b => b.addEventListener('click', () => go(cur + 1)));
document.querySelectorAll('[data-action="prev"]').forEach(b => b.addEventListener('click', () => go(cur - 1)));
document.querySelectorAll('[data-action="first"]').forEach(b => b.addEventListener('click', () => go(0)));
gridBtn.addEventListener('click', () => { overlay.hidden = false; setupThumbs(); });
closeBtn.addEventListener('click', () => overlay.hidden = true);
fsBtn.addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
});
document.addEventListener('fullscreenchange', () => {
  fsBtn.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  fsBtn.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});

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

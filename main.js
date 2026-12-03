'use strict';

const themeButton = document.querySelector('#theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
function syncTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题');
  themeButton.setAttribute('aria-pressed', String(dark));
  themeMeta.setAttribute('content', dark ? '#201d2b' : '#fff8fb');
}
syncTheme();
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('hutao-theme', theme); } catch (_) { /* Theme still works when storage is disabled. */ }
  syncTheme();
});

const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#main-nav');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', '打开导航菜单');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
});
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('click', event => { if (!event.target.closest('.nav-wrap')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) { closeMenu(); menuButton.focus(); }
});
const desktopQuery = window.matchMedia('(min-width: 761px)');
desktopQuery.addEventListener('change', event => { if (event.matches) closeMenu(); });

const sections = [...document.querySelectorAll('main > section[id]')];
const navLinks = [...navigation.querySelectorAll('a')];
const backTop = document.querySelector('.back-top');
// Scroll frames compare cached positions and only write when the UI changes.
let sectionStarts = [];
let maxScroll = 0;
let previousSection;
let topVisible;
let frame = 0;
let needsMeasure = true;
function updateNavigation() {
  frame = 0;
  const y = window.scrollY;
  if (needsMeasure) {
    sectionStarts = sections.map(section => section.getBoundingClientRect().top + y);
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    needsMeasure = false;
  }
  let activeIndex = 0;
  for (let i = 1; i < sectionStarts.length; i++) {
    if (sectionStarts[i] <= y + 125) activeIndex = i;
  }
  if (maxScroll > 8 && y >= maxScroll - 8) activeIndex = sections.length - 1;
  const current = sections[activeIndex].id;
  if (current !== previousSection) {
    for (const link of navLinks) {
      const active = link.hash === '#' + current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    previousSection = current;
  }
  const showTop = y > 500;
  if (showTop !== topVisible) {
    backTop.classList.toggle('visible', showTop);
    topVisible = showTop;
  }
}
function queueNavigation() {
  if (!frame) frame = requestAnimationFrame(updateNavigation);
}
function invalidateNavigation() {
  needsMeasure = true;
  queueNavigation();
}
window.addEventListener('scroll', queueNavigation, { passive: true });
window.addEventListener('resize', invalidateNavigation);
window.addEventListener('pageshow', invalidateNavigation);
if ('ResizeObserver' in window) {
  const layoutObserver = new ResizeObserver(invalidateNavigation);
  layoutObserver.observe(document.body);
  sections.forEach(section => layoutObserver.observe(section));
}
updateNavigation();

const ghost = document.querySelector('#ghost-button');
const toast = document.querySelector('#toast');
const greetings = ['小幽灵收到你的招呼啦，啵唧 ♡', '送你一朵小花，今天也要开心呀 ✿', '欢迎常来胡桃的小窝坐坐 (｡･ω･｡)'];
let greetingIndex = 0;
let toastTimer;
let ghostAnimation;
ghost.addEventListener('click', () => {
  toast.textContent = greetings[greetingIndex++ % greetings.length];
  toast.classList.add('visible');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && ghost.animate) {
    ghostAnimation?.cancel();
    ghostAnimation = ghost.animate([
      { transform: 'rotate(12deg)' },
      { transform: 'rotate(-8deg) translateY(-10px) scale(1.06)', offset: .45 },
      { transform: 'rotate(12deg)' }
    ], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 3200);
});

const avatar = document.querySelector('.hero-avatar');
function avatarFallback() { avatar.hidden = true; }
avatar.addEventListener('error', avatarFallback);
if (avatar.complete && !avatar.naturalWidth) avatarFallback();

const chart = document.querySelector('#contribution-chart');
const chartError = document.querySelector('#chart-error');
function chartFallback() { chart.parentElement.hidden = true; chartError.hidden = false; }
chart.addEventListener('error', chartFallback);
if (chart.complete && !chart.naturalWidth) chartFallback();
document.querySelector('#year').textContent = String(new Date().getFullYear());

// Autoplay where allowed; a gesture retries only while music is wanted.
const music = document.querySelector('#background-music');
const musicToggle = document.querySelector('#music-toggle');
const musicStatus = document.querySelector('#music-status');
const musicKey = 'hutao-music';
let musicWanted = true;
try { musicWanted = localStorage.getItem(musicKey) !== 'off'; } catch (_) {}
let playPending = false;
let attempt = 0;
function syncMusic(playing) {
  musicToggle.setAttribute('aria-pressed', String(playing));
  musicToggle.title = playing ? '暂停背景音乐' : '播放背景音乐';
}
async function startMusic(interactive = false) {
  if (!musicWanted || playPending || !music.paused) return;
  playPending = true;
  const request = ++attempt;
  try {
    await music.play();
  } catch (error) {
    if (request === attempt && interactive && error.name !== 'AbortError') {
      musicStatus.textContent = '暂时无法播放背景音乐，请再试一次。';
    }
  } finally {
    if (request === attempt) playPending = false;
  }
}
music.addEventListener('playing', () => {
  if (!musicWanted) { music.pause(); return; }
  musicStatus.textContent = '';
  syncMusic(true);
});
music.addEventListener('pause', () => syncMusic(false));
music.addEventListener('error', () => syncMusic(false));
musicToggle.addEventListener('click', () => {
  musicWanted = music.paused && !playPending;
  try { localStorage.setItem(musicKey, musicWanted ? 'on' : 'off'); } catch (_) {}
  if (musicWanted) {
    musicStatus.textContent = '';
    startMusic(true);
  } else {
    ++attempt;
    playPending = false;
    music.pause();
    syncMusic(false);
  }
});
document.addEventListener('click', event => {
  if (!musicToggle.contains(event.target)) startMusic();
}, { passive: true });
musicToggle.hidden = false;
if ('requestIdleCallback' in window) requestIdleCallback(() => startMusic(), { timeout: 1100 });
else window.setTimeout(() => startMusic(), 500);

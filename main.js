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
let scrollQueued = false;
function updateNavigation() {
  const position = window.scrollY + 160;
  let current = sections[0].id;
  for (const section of sections) { if (section.offsetTop <= position) current = section.id; }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) current = sections.at(-1).id;
  for (const link of navLinks) {
    const active = link.hash === '#' + current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  }
  backTop.classList.toggle('visible', window.scrollY > 500);
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; window.requestAnimationFrame(updateNavigation); }
}, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const ghost = document.querySelector('#ghost-button');
const toast = document.querySelector('#toast');
const greetings = ['小幽灵收到你的招呼啦，啵唧 ♡', '送你一朵小花，今天也要开心呀 ✿', '欢迎常来胡桃的小窝坐坐 (｡･ω･｡)'];
let greetingIndex = 0;
let toastTimer;
ghost.addEventListener('click', () => {
  toast.textContent = greetings[greetingIndex++ % greetings.length];
  toast.classList.add('visible');
  ghost.classList.remove('boop');
  void ghost.offsetWidth;
  ghost.classList.add('boop');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 3200);
});
ghost.addEventListener('animationend', () => ghost.classList.remove('boop'));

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

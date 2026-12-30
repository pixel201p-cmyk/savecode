import type { Category, Snippet } from '@/types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-experiments', name: 'Experiments', icon: '🧪', color: '#1a7fff', createdAt: 0 },
  { id: 'cat-clocks', name: 'Clocks', icon: '⏰', color: '#f59e0b', createdAt: 1 },
  { id: 'cat-ui', name: 'UI', icon: '🎨', color: '#10b981', createdAt: 2 },
  { id: 'cat-animation', name: 'Animation', icon: '✨', color: '#ec4899', createdAt: 3 },
  { id: 'cat-fun', name: 'Fun / Entertainment', icon: '🕹️', color: '#8b5cf6', createdAt: 4 },
  { id: 'cat-uncategorized', name: 'Uncategorized', icon: '📦', color: '#64748b', createdAt: 5 },
];

export const UNCATEGORIZED_ID = 'cat-uncategorized';

export const CATEGORY_COLORS = [
  '#1a7fff', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#ef4444', '#84cc16', '#64748b',
];

const day = 86_400_000;
const now = Date.now();

const CLOCK_HTML = `<div class="clock">
  <div class="time" id="time">00:00:00</div>
  <div class="date" id="date">&nbsp;</div>
</div>`;

const CLOCK_CSS = `body {
  margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 30% 20%, #1e293b, #020617);
  font-family: 'Segoe UI', sans-serif;
}
.clock { text-align: center; }
.time {
  font-size: 56px; font-weight: 700; letter-spacing: 4px;
  color: #fbbf24; text-shadow: 0 0 24px rgba(251, 191, 36, .45);
}
.date { margin-top: 6px; color: #94a3b8; font-size: 14px; letter-spacing: 2px; }`;

const CLOCK_JS = `function tick() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('time').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  document.getElementById('date').textContent = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}
tick();
setInterval(tick, 1000);`;

const CLOCK_PREVIEW_JS = `let t = 0;
setInterval(() => {
  t = (t + 1) % 12;
  document.getElementById('time').textContent = '10:' + String(20 + t).padStart(2, '0') + ':' + String(t * 7 % 60).padStart(2, '0');
}, 500);`;

const BTN_HTML = `<button class="btn-shine">Hover me</button>`;

const BTN_CSS = `body {
  margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center;
  background: #0f172a;
}
.btn-shine {
  position: relative; padding: 14px 40px; font-size: 16px; font-weight: 600;
  color: #fff; background: linear-gradient(135deg, #1a7fff, #0b62e6);
  border: none; border-radius: 12px; cursor: pointer; overflow: hidden;
  box-shadow: 0 8px 24px rgba(26, 127, 255, .35);
  transition: transform .2s;
}
.btn-shine:hover { transform: translateY(-2px); }
.btn-shine::after {
  content: ''; position: absolute; top: 0; left: -80%; width: 60%; height: 100%;
  background: linear-gradient(105deg, transparent, rgba(255,255,255,.45), transparent);
  transform: skewX(-20deg);
  animation: shine 2.4s infinite;
}
@keyframes shine { 0% { left: -80%; } 60%, 100% { left: 130%; } }`;

const LOADER_HTML = `<div class="orbit">
  <span></span><span></span><span></span>
</div>`;

const LOADER_CSS = `body {
  margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center;
  background: #020617;
}
.orbit { position: relative; width: 80px; height: 80px; }
.orbit span {
  position: absolute; inset: 0; border-radius: 50%; border: 3px solid transparent;
  animation: spin 1.4s cubic-bezier(.6,.1,.4,.9) infinite;
}
.orbit span:nth-child(1) { border-top-color: #1a7fff; animation-duration: 1.2s; }
.orbit span:nth-child(2) { border-right-color: #ec4899; animation-duration: 1.8s; inset: 12px; }
.orbit span:nth-child(3) { border-bottom-color: #10b981; animation-duration: 2.4s; inset: 24px; }
@keyframes spin { to { transform: rotate(360deg); } }`;

const TOAST_HTML = `<button id="show" class="trigger">Show toast</button>
<div id="toast" class="toast">Saved successfully</div>`;

const TOAST_CSS = `body {
  margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center;
  background: #0f172a; font-family: sans-serif;
}
.trigger { padding: 12px 28px; border-radius: 10px; border: none; background: #10b981; color: #04281c; font-weight: 700; cursor: pointer; }
.toast {
  position: fixed; bottom: 24px; left: 50%; transform: translate(-50%, 80px);
  background: #1e293b; color: #e2e8f0; padding: 12px 20px; border-radius: 10px;
  border: 1px solid #334155; transition: transform .35s cubic-bezier(.2,.8,.2,1);
}
.toast.show { transform: translate(-50%, 0); }`;

const TOAST_JS = `const btn = document.getElementById('show');
const toast = document.getElementById('toast');
btn.addEventListener('click', () => {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
});`;

const GAME_HTML = `<div id="board"></div>
<div id="score">Score: <b>0</b></div>`;

const GAME_CSS = `body { margin: 0; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; background: #020617; color: #94a3b8; font-family: monospace; }
#board { display: grid; grid-template-columns: repeat(10, 18px); gap: 2px; }
.cell { width: 18px; height: 18px; background: #0f172a; border-radius: 3px; }
.cell.on { background: #34d399; box-shadow: 0 0 8px #34d39988; }
#score b { color: #34d399; }`;

const GAME_JS = `const board = document.getElementById('board');
const cells = [];
for (let i = 0; i < 100; i++) {
  const c = document.createElement('div');
  c.className = 'cell';
  board.appendChild(c);
  cells.push(c);
}
let head = 45, dir = 1, tail = [45], score = 0;
document.getElementById('score').querySelector('b').textContent = score;
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') dir = 1;
  if (e.key === 'ArrowLeft') dir = -1;
  if (e.key === 'ArrowDown') dir = 10;
  if (e.key === 'ArrowUp') dir = -10;
});
setInterval(() => {
  head += dir;
  if (head < 0 || head >= 100) head = (head + 100) % 100;
  tail.push(head);
  if (tail.length > 6) tail.shift();
  cells.forEach((c) => c.classList.remove('on'));
  tail.forEach((i) => cells[i].classList.add('on'));
  score += 1;
  document.getElementById('score').querySelector('b').textContent = Math.floor(score / 6);
}, 120);`;

const CHART_HTML = `<div class="chart">
  <div class="bar" style="--v:72%">72</div>
  <div class="bar" style="--v:45%">45</div>
  <div class="bar" style="--v:88%">88</div>
  <div class="bar" style="--v:61%">61</div>
  <div class="bar" style="--v:95%">95</div>
</div>`;

const CHART_CSS = `body { margin: 0; height: 100vh; display: flex; align-items: flex-end; justify-content: center; gap: 14px; padding-bottom: 40px; box-sizing: border-box; background: #0f172a; }
.chart { display: flex; gap: 14px; align-items: flex-end; height: 70%; }
.bar {
  width: 34px; height: var(--v); border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, #1a7fff, #0b62e6);
  display: flex; align-items: flex-start; justify-content: center; color: #fff;
  font-size: 12px; padding-top: 4px; box-sizing: border-box;
  transform-origin: bottom; animation: grow .9s cubic-bezier(.2,.8,.2,1) backwards;
}
.bar:nth-child(2) { animation-delay: .1s; }
.bar:nth-child(3) { animation-delay: .2s; }
.bar:nth-child(4) { animation-delay: .3s; }
.bar:nth-child(5) { animation-delay: .4s; }
@keyframes grow { from { transform: scaleY(0); } }`;

const MODAL_HTML = `<button id="open" class="trigger">Open modal</button>
<div id="overlay" class="overlay">
  <div class="modal">
    <h3>Delete item?</h3>
    <p>This action cannot be undone.</p>
    <div class="row"><button id="cancel">Cancel</button><button id="confirm" class="danger">Delete</button></div>
  </div>
</div>`;

const MODAL_CSS = `body { margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center; background: #0f172a; font-family: sans-serif; }
.trigger { padding: 12px 28px; border-radius: 10px; border: none; background: #1a7fff; color: #fff; font-weight: 600; cursor: pointer; }
.overlay {
  position: fixed; inset: 0; background: rgba(2, 6, 23, .7); display: flex;
  align-items: center; justify-content: center; opacity: 0; pointer-events: none; transition: opacity .25s;
}
.overlay.show { opacity: 1; pointer-events: auto; }
.modal {
  background: #1e293b; border: 1px solid #334155; border-radius: 14px; padding: 24px;
  width: 300px; color: #e2e8f0; transform: scale(.94); transition: transform .25s;
}
.overlay.show .modal { transform: scale(1); }
.modal h3 { margin: 0 0 6px; }
.modal p { margin: 0 0 18px; color: #94a3b8; font-size: 14px; }
.row { display: flex; justify-content: flex-end; gap: 10px; }
.row button { padding: 8px 18px; border-radius: 8px; border: 1px solid #475569; background: transparent; color: #e2e8f0; cursor: pointer; }
.row .danger { background: #dc2626; border-color: #dc2626; }`;

const MODAL_JS = `const overlay = document.getElementById('overlay');
document.getElementById('open').addEventListener('click', () => overlay.classList.add('show'));
document.getElementById('cancel').addEventListener('click', () => overlay.classList.remove('show'));
document.getElementById('confirm').addEventListener('click', () => overlay.classList.remove('show'));`;

const DRAFT_HTML = `<div class="card">
  <h2>Work in progress</h2>
  <p>This snippet is still being built...</p>
  <div class="skeleton"></div>
</div>`;

const DRAFT_CSS = `body { margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center; background: #0f172a; font-family: sans-serif; }
.card { width: 260px; padding: 20px; background: #1e293b; border-radius: 14px; color: #e2e8f0; }
.card h2 { margin: 0 0 8px; font-size: 18px; }
.card p { margin: 0 0 16px; color: #94a3b8; font-size: 13px; }
.skeleton { height: 12px; border-radius: 6px; background: linear-gradient(90deg, #334155 25%, #475569 50%, #334155 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; }
@keyframes shimmer { to { background-position: -200% 0; } }`;

const UI_CARD_HTML = `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<div class="relative bg-white rounded-[2.5rem] p-3 shadow-2xl transition-transform hover:scale-[1.01] duration-300 w-full max-w-sm mx-auto group cursor-pointer h-full flex flex-col justify-center">
  <div class="h-52 w-full bg-black rounded-[2rem] overflow-hidden relative">
    <img src="https://images.pexels.com/photos/30596292/pexels-photo-30596292.png?auto=compress&cs=tinysrgb&h=650&w=940"
         alt="Astronauta"
         class="w-full h-full object-cover grayscale contrast-125 object-top transition-transform duration-700 ease-in-out group-hover:scale-110">
  </div>
  <div class="px-5 pb-4 pt-5">
    <h2 class="text-xl font-bold text-gray-900 leading-tight mb-2">Crafting a Timeless Brand Identity</h2>
    <p class="text-gray-500 text-sm leading-relaxed mb-5">We're a small team in Berlin doing design work for brands that want to stand out.</p>
    <div class="flex justify-between items-center text-xs font-semibold text-gray-900">
      <span class="opacity-80">5 min read</span>
      <div class="flex items-center gap-1">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-green-500 fill-current" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
        <span>320</span>
      </div>
    </div>
  </div>
</div>`;

const UI_CARD_CSS = `@tailwind base;
@tailwind components;
@tailwind utilities;
body { margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center; background: #e5e5e5; font-family: Inter, sans-serif; }`;

const UI_CARD_JS = ``;

function snippet(partial: Partial<Snippet> & { id: string; title: string }): Snippet {
  return {
    description: '',
    status: 'archived',
    categoryId: null,
    tags: [],
    sourceUrl: '',
    version: 'v1.0',
    html: '',
    css: '',
    js: '',
    previewMode: 'source',
    previewCustomHtml: '',
    previewCustomCss: '',
    previewCustomJs: '',
    previewImageUrl: '',
    isPinned: false,
    trashedAt: null,
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

export const SEED_SNIPPETS: Snippet[] = [
  snippet({
    id: 'seed-clock',
    title: 'Neon Digital Clock',
    description: 'A glowing retro digital clock that updates every second and shows the current weekday and date.',
    categoryId: 'cat-clocks',
    tags: ['clock', 'dark-mode', 'neon'],
    sourceUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Date',
    version: 'v1.2',
    html: CLOCK_HTML,
    css: CLOCK_CSS,
    js: CLOCK_JS,
    previewMode: 'custom',
    previewCustomHtml: CLOCK_HTML,
    previewCustomCss: CLOCK_CSS,
    previewCustomJs: CLOCK_PREVIEW_JS,
    isPinned: true,
    createdAt: now - 12 * day,
    updatedAt: now - 2 * day,
  }),
  snippet({
    id: 'seed-button',
    title: 'Shine Button',
    description: 'Call-to-action button with an animated light sweep on hover and a soft lift shadow.',
    categoryId: 'cat-ui',
    tags: ['pure-css', 'button', 'hover-effect'],
    version: 'v1.0',
    html: BTN_HTML,
    css: BTN_CSS,
    createdAt: now - 9 * day,
    updatedAt: now - 4 * day,
  }),
  snippet({
    id: 'seed-loader',
    title: 'Triple Orbit Loader',
    description: 'Pure CSS spinner with three orbiting rings at different speeds for loading states.',
    categoryId: 'cat-animation',
    tags: ['loader', 'pure-css', 'spinner'],
    version: 'v1.1',
    html: LOADER_HTML,
    css: LOADER_CSS,
    previewMode: 'image',
    previewImageUrl:
      'https://images.pexels.com/photos/29355994/pexels-photo-29355994.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: now - 8 * day,
    updatedAt: now - 6 * day,
  }),
  snippet({
    id: 'seed-toast',
    title: 'Toast Notification',
    description: 'Slide-in toast notification with a smooth cubic-bezier entrance and auto dismiss.',
    categoryId: 'cat-ui',
    tags: ['toast', 'notification', 'vanilla-js'],
    version: 'v1.0',
    html: TOAST_HTML,
    css: TOAST_CSS,
    js: TOAST_JS,
    previewMode: 'custom',
    previewCustomHtml: TOAST_HTML,
    previewCustomCss: TOAST_CSS,
    previewCustomJs: `setTimeout(() => document.getElementById('toast').classList.add('show'), 400);`,
    createdAt: now - 6 * day,
    updatedAt: now - 3 * day,
  }),
  snippet({
    id: 'seed-chart',
    title: 'Animated Bar Chart',
    description: 'Responsive bar chart built with CSS custom properties and a staggered grow animation.',
    categoryId: 'cat-animation',
    tags: ['chart', 'pure-css', 'animation'],
    version: 'v1.0',
    html: CHART_HTML,
    css: CHART_CSS,
    createdAt: now - 5 * day,
    updatedAt: now - 5 * day,
  }),
  snippet({
    id: 'seed-modal',
    title: 'Confirm Modal',
    description: 'Accessible confirmation dialog with fade/scale transition, cancel and delete actions.',
    categoryId: 'cat-ui',
    tags: ['modal', 'dialog', 'vanilla-js'],
    version: 'v1.0',
    html: MODAL_HTML,
    css: MODAL_CSS,
    js: MODAL_JS,
    createdAt: now - 4 * day,
    updatedAt: now - 4 * day,
  }),
  snippet({
    id: 'seed-ui-card',
    title: 'Xây dựng bản sắc thương hiệu vượt thời gian',
    description: 'Chúng tôi là một nhóm nhỏ tại Berlin chuyên thiết kế các thương hiệu muốn tạo sự khác biệt.',
    categoryId: 'cat-ui',
    tags: ['card', 'tailwind', 'hover-effect'],
    version: 'v1.0',
    html: UI_CARD_HTML,
    css: UI_CARD_CSS,
    js: UI_CARD_JS,
    previewMode: 'image',
    previewImageUrl: 'https://images.pexels.com/photos/30596292/pexels-photo-30596292.png?auto=compress&cs=tinysrgb&h=650&w=940',
    createdAt: now - 3 * day,
    updatedAt: now - day,
  }),
  snippet({
    id: 'seed-game',
    title: 'Mini Snake Game',
    description: 'Tiny grid-based snake experiment driven by arrow keys. Still rough around the edges.',
    categoryId: 'cat-fun',
    tags: ['game', 'canvas', 'vanilla-js'],
    version: 'v0.3',
    status: 'editing',
    html: GAME_HTML,
    css: GAME_CSS,
    js: GAME_JS,
    createdAt: now - 2 * day,
    updatedAt: now - 6 * 3600_000,
  }),
  snippet({
    id: 'seed-draft',
    title: 'Profile Card (draft)',
    description: 'Skeleton loading card — planning to add an avatar and social row next.',
    categoryId: 'cat-experiments',
    tags: ['draft', 'skeleton'],
    version: 'v0.1',
    status: 'editing',
    html: DRAFT_HTML,
    css: DRAFT_CSS,
    createdAt: now - 3600_000,
    updatedAt: now - 1800_000,
  }),
];


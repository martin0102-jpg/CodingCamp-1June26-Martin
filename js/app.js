/* =============================================
   Life Dashboard — app.js
   Vanilla JS · No frameworks · LocalStorage

   5 Challenges implemented:
   1. Light / Dark mode toggle
   2. Custom name in greeting
   3. Change Pomodoro time
   4. Prevent duplicate tasks
   5. Sort tasks (A→Z, Z→A, Done-last, Default)
   ============================================= */

// ── Storage Keys ────────────────────────────────────────────
const KEYS = {
  tasks:    'ld_tasks',
  links:    'ld_links',
  theme:    'ld_theme',
  name:     'ld_name',
  duration: 'ld_duration',
  sort:     'ld_sort'
};

// ── Tiny helpers ─────────────────────────────────────────────
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch (_) { return fallback; }
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ═══════════════════════════════════════════════════════════
// CHALLENGE 1 — LIGHT / DARK MODE
// ═══════════════════════════════════════════════════════════
const elHtml         = document.documentElement;
const elThemeToggle  = document.getElementById('theme-toggle');

function applyTheme(theme) {
  elHtml.setAttribute('data-theme', theme);
  elThemeToggle.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  save(KEYS.theme, theme);
}

function toggleTheme() {
  const current = elHtml.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

function initTheme() {
  const saved = load(KEYS.theme, 'dark');
  applyTheme(saved);
  elThemeToggle.addEventListener('click', toggleTheme);
}

// ═══════════════════════════════════════════════════════════
// 1. GREETING  +  CHALLENGE 2 — CUSTOM NAME
// ═══════════════════════════════════════════════════════════
const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];

let userName = load(KEYS.name, '');

function getGreeting(hour) {
  if (hour >= 5  && hour < 12) return '🌅 Good Morning';
  if (hour >= 12 && hour < 17) return '☀️ Good Afternoon';
  if (hour >= 17 && hour < 21) return '🌆 Good Evening';
  return '🌙 Good Night';
}

function updateGreeting() {
  const now = new Date();
  const hh  = String(now.getHours()).padStart(2, '0');
  const mm  = String(now.getMinutes()).padStart(2, '0');
  const ss  = String(now.getSeconds()).padStart(2, '0');

  document.getElementById('greeting-time').textContent =
    `${hh}:${mm}:${ss}`;

  document.getElementById('greeting-date').textContent =
    `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  const base = getGreeting(now.getHours());
  document.getElementById('greeting-message').textContent =
    userName ? `${base}, ${userName}! 👋` : `${base}! 👋`;
}

function renderNameDisplay() {
  const el = document.getElementById('greeting-name-display');
  el.textContent = userName ? `Hi, ${userName}` : '';
}

function initGreeting() {
  // Name UI
  const elNameDisplay    = document.getElementById('greeting-name-display');
  const elBtnSetName     = document.getElementById('btn-set-name');
  const elNameEditRow    = document.getElementById('name-edit-row');
  const elNameInput      = document.getElementById('name-input');
  const elBtnSaveName    = document.getElementById('btn-save-name');
  const elBtnCancelName  = document.getElementById('btn-cancel-name');

  renderNameDisplay();

  elBtnSetName.addEventListener('click', () => {
    elNameInput.value = userName;
    elNameEditRow.hidden = false;
    elBtnSetName.hidden = true;
    elNameDisplay.hidden = true;
    elNameInput.focus();
    elNameInput.select();
  });

  function saveName() {
    userName = elNameInput.value.trim();
    save(KEYS.name, userName);
    elNameEditRow.hidden = true;
    elBtnSetName.hidden = false;
    elNameDisplay.hidden = false;
    renderNameDisplay();
    updateGreeting();
  }

  function cancelName() {
    elNameEditRow.hidden = true;
    elBtnSetName.hidden = false;
    elNameDisplay.hidden = false;
  }

  elBtnSaveName.addEventListener('click', saveName);
  elBtnCancelName.addEventListener('click', cancelName);
  elNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter')  saveName();
    if (e.key === 'Escape') cancelName();
  });

  // Clock
  updateGreeting();
  setInterval(updateGreeting, 1000);
}

// ═══════════════════════════════════════════════════════════
// 2. FOCUS TIMER  +  CHALLENGE 3 — CUSTOM POMODORO DURATION
// ═══════════════════════════════════════════════════════════
let timerDuration = load(KEYS.duration, 25) * 60; // in seconds

const timer = {
  remaining: timerDuration,
  intervalId: null,
  running: false
};

const elDisplay = document.getElementById('timer-display');
const elStatus  = document.getElementById('timer-status');

function formatTimer(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderTimer() {
  elDisplay.textContent = formatTimer(timer.remaining);
  elDisplay.classList.remove('running', 'done');

  if (timer.remaining === 0) {
    elDisplay.classList.add('done');
    elStatus.textContent = '🎉 Session complete! Take a break.';
  } else if (timer.running) {
    elDisplay.classList.add('running');
    elStatus.textContent = '⏱️ Focus session in progress…';
  } else {
    elStatus.textContent = timer.remaining < timerDuration
      ? '⏸ Paused'
      : '🧘 Ready to focus?';
  }
}

function timerTick() {
  if (timer.remaining <= 0) {
    clearInterval(timer.intervalId);
    timer.intervalId = null;
    timer.running = false;
    renderTimer();
    return;
  }
  timer.remaining--;
  renderTimer();
}

document.getElementById('btn-start').addEventListener('click', () => {
  if (timer.running || timer.remaining <= 0) return;
  timer.running = true;
  timer.intervalId = setInterval(timerTick, 1000);
  renderTimer();
});

document.getElementById('btn-stop').addEventListener('click', () => {
  if (!timer.running) return;
  clearInterval(timer.intervalId);
  timer.intervalId = null;
  timer.running = false;
  renderTimer();
});

document.getElementById('btn-reset').addEventListener('click', () => {
  clearInterval(timer.intervalId);
  timer.intervalId = null;
  timer.running = false;
  timer.remaining = timerDuration;
  renderTimer();
});

// Challenge 3 — set custom duration
document.getElementById('btn-set-duration').addEventListener('click', () => {
  const input = document.getElementById('timer-custom-input');
  const mins  = parseInt(input.value, 10);
  if (!mins || mins < 1 || mins > 120) {
    input.focus();
    return;
  }
  // stop running timer first
  clearInterval(timer.intervalId);
  timer.intervalId = null;
  timer.running = false;
  timerDuration = mins * 60;
  timer.remaining = timerDuration;
  save(KEYS.duration, mins);
  renderTimer();
});

// Also allow pressing Enter in the number input
document.getElementById('timer-custom-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('btn-set-duration').click();
});

function initTimer() {
  // Restore saved duration label
  const savedMins = load(KEYS.duration, 25);
  document.getElementById('timer-custom-input').value = savedMins;
  timer.remaining = timerDuration;
  renderTimer();
}

// ═══════════════════════════════════════════════════════════
// 3. TO-DO LIST
//    Challenge 4 — Prevent duplicate tasks
//    Challenge 5 — Sort tasks
// ═══════════════════════════════════════════════════════════
let tasks   = load(KEYS.tasks, []);
let sortMode = load(KEYS.sort, 'default'); // 'default' | 'az' | 'za' | 'done'

const elTodoList  = document.getElementById('todo-list');
const elTodoEmpty = document.getElementById('todo-empty');
const elDupWarn   = document.getElementById('todo-duplicate-warn');

function saveTasks() { save(KEYS.tasks, tasks); }

// Challenge 5 — return a sorted copy without mutating the source
function getSortedTasks() {
  const copy = [...tasks];
  if (sortMode === 'az') {
    copy.sort((a, b) => a.text.localeCompare(b.text));
  } else if (sortMode === 'za') {
    copy.sort((a, b) => b.text.localeCompare(a.text));
  } else if (sortMode === 'done') {
    copy.sort((a, b) => Number(a.done) - Number(b.done));
  }
  // 'default' → insertion order (no sort needed)
  return copy;
}

function renderTasks() {
  elTodoList.innerHTML = '';
  elTodoEmpty.style.display = tasks.length === 0 ? 'block' : 'none';

  getSortedTasks().forEach((task) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (task.done ? ' done' : '');
    li.dataset.id = task.id;

    li.innerHTML = `
      <input type="checkbox" class="todo-check" ${task.done ? 'checked' : ''} aria-label="Mark done" />
      <span class="todo-text">${escapeHtml(task.text)}</span>
      <div class="todo-actions">
        <button class="btn-icon edit-btn"  aria-label="Edit">✏️</button>
        <button class="btn-icon danger del-btn" aria-label="Delete">🗑️</button>
      </div>
    `;

    // Checkbox
    li.querySelector('.todo-check').addEventListener('change', () => {
      const t = tasks.find(t => t.id === task.id);
      if (t) t.done = !t.done;
      saveTasks();
      renderTasks();
    });

    // Delete
    li.querySelector('.del-btn').addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks();
      renderTasks();
    });

    // Edit
    li.querySelector('.edit-btn').addEventListener('click', () => {
      startEditTask(li, task);
    });

    elTodoList.appendChild(li);
  });
}

function startEditTask(li, task) {
  const textSpan   = li.querySelector('.todo-text');
  const actionsDiv = li.querySelector('.todo-actions');

  const input = document.createElement('input');
  input.type      = 'text';
  input.className = 'todo-text-edit';
  input.value     = task.text;
  input.maxLength = 200;
  li.replaceChild(input, textSpan);
  input.focus();
  input.select();

  actionsDiv.innerHTML = `
    <button class="btn-icon save-edit" aria-label="Save">✅</button>
    <button class="btn-icon danger cancel-edit" aria-label="Cancel">✖</button>
  `;

  function commitEdit() {
    const val = input.value.trim();
    if (!val) { renderTasks(); return; }

    // Challenge 4 — block duplicate on edit (ignore self)
    const isDup = tasks.some(t => t.id !== task.id &&
      t.text.toLowerCase() === val.toLowerCase());
    if (isDup) {
      input.style.borderColor = 'var(--warn)';
      input.focus();
      return;
    }

    const t = tasks.find(t => t.id === task.id);
    if (t) t.text = val;
    saveTasks();
    renderTasks();
  }

  actionsDiv.querySelector('.save-edit').addEventListener('click', commitEdit);
  actionsDiv.querySelector('.cancel-edit').addEventListener('click', renderTasks);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter')  commitEdit();
    if (e.key === 'Escape') renderTasks();
  });
}

// Sort buttons
document.querySelectorAll('.btn-sort').forEach(btn => {
  btn.addEventListener('click', () => {
    sortMode = btn.dataset.sort;
    save(KEYS.sort, sortMode);
    document.querySelectorAll('.btn-sort').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTasks();
  });
});

// Add task form
document.getElementById('todo-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('todo-input');
  const text  = input.value.trim();
  if (!text) return;

  // Challenge 4 — prevent duplicate
  const isDuplicate = tasks.some(t => t.text.toLowerCase() === text.toLowerCase());
  if (isDuplicate) {
    elDupWarn.hidden = false;
    input.focus();
    setTimeout(() => { elDupWarn.hidden = true; }, 3000);
    return;
  }

  elDupWarn.hidden = true;
  tasks.push({ id: genId(), text, done: false });
  saveTasks();
  renderTasks();
  input.value = '';
  input.focus();
});

function initTodos() {
  // Restore active sort button
  const activeBtn = document.querySelector(`.btn-sort[data-sort="${sortMode}"]`);
  if (activeBtn) {
    document.querySelectorAll('.btn-sort').forEach(b => b.classList.remove('active'));
    activeBtn.classList.add('active');
  }
  renderTasks();
}

// ═══════════════════════════════════════════════════════════
// 4. QUICK LINKS
// ═══════════════════════════════════════════════════════════
let links = load(KEYS.links, []);

const elLinksGrid  = document.getElementById('links-grid');
const elLinksEmpty = document.getElementById('links-empty');

function saveLinks() { save(KEYS.links, links); }

function normalizeUrl(url) {
  url = url.trim();
  if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url;
}

function renderLinks() {
  elLinksGrid.innerHTML = '';
  elLinksEmpty.style.display = links.length === 0 ? 'block' : 'none';

  links.forEach((link) => {
    const div = document.createElement('div');
    div.className = 'link-item';

    const a = document.createElement('a');
    a.href      = link.url;
    a.target    = '_blank';
    a.rel       = 'noopener noreferrer';
    a.className = 'link-btn';
    a.textContent = link.label;

    const delBtn = document.createElement('button');
    delBtn.className   = 'link-delete btn-icon';
    delBtn.textContent = '✖';
    delBtn.setAttribute('aria-label', `Remove ${link.label}`);
    delBtn.addEventListener('click', () => {
      links = links.filter(l => l.id !== link.id);
      saveLinks();
      renderLinks();
    });

    div.appendChild(a);
    div.appendChild(delBtn);
    elLinksGrid.appendChild(div);
  });
}

document.getElementById('link-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const labelInput = document.getElementById('link-label');
  const urlInput   = document.getElementById('link-url');

  const label = labelInput.value.trim();
  const url   = normalizeUrl(urlInput.value);
  if (!label || !url) return;

  links.push({ id: genId(), label, url });
  saveLinks();
  renderLinks();

  labelInput.value = '';
  urlInput.value   = '';
  labelInput.focus();
});

function initLinks() { renderLinks(); }

// ═══════════════════════════════════════════════════════════
// INIT — wrap everything in a grid container
// ═══════════════════════════════════════════════════════════

// Wrap all cards in .grid-wrap so the topbar doesn't collide
(function wrapCards() {
  const wrap = document.createElement('div');
  wrap.className = 'grid-wrap';
  const cards = document.querySelectorAll('.card');
  const parent = cards[0].parentNode;
  parent.insertBefore(wrap, cards[0]);
  cards.forEach(c => wrap.appendChild(c));
})();

initTheme();
initGreeting();
initTimer();
initTodos();
initLinks();

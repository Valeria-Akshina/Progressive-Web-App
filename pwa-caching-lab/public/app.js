const networkBadge = document.getElementById('network-badge');
const swStatusEl = document.getElementById('sw-status');
const refreshBtn = document.getElementById('refresh-btn');
const installBtn = document.getElementById('install-btn');
const newsListEl = document.getElementById('news-list');
const tipsListEl = document.getElementById('tips-list');
const newsMetaEl = document.getElementById('news-meta');
const tipsMetaEl = document.getElementById('tips-meta');

let deferredPrompt = null;

function updateNetworkStatus() {
  const isOnline = navigator.onLine;
  networkBadge.textContent = isOnline ? 'Онлайн' : 'Вы офлайн';
  networkBadge.className = `badge ${isOnline ? 'online' : 'offline'}`;
}

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);
updateNetworkStatus();

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  installBtn.hidden = true;
  swStatusEl.textContent += ' | Приложение установлено.';
});

function renderNews(items) {
  if (!items || !items.length) {
    newsListEl.innerHTML = '<p class="item-desc">Нет кэшированных новостей.</p>';
    return;
  }
  newsListEl.innerHTML = items.map((n) => `
    <article class="item">
      <div class="item-title">${n.title}</div>
      <span class="item-cat">${n.category}</span>
      <p class="item-desc">${n.summary}</p>
    </article>
  `).join('');
}

function renderTips(items) {
  if (!items || !items.length) {
    tipsListEl.innerHTML = '<p class="item-desc">Нет кэшированных советов.</p>';
    return;
  }
  tipsListEl.innerHTML = items.map((t) => `
    <article class="item">
      <div class="item-title">${t.title}</div>
      <p class="item-desc">${t.detail}</p>
    </article>
  `).join('');
}

async function loadNews() {
  try {
    const res = await fetch('/api/news');
    const data = await res.json();
    newsMetaEl.textContent = `serverTime: ${data.serverTime || 'из кэша'} (status ${res.status})`;
    renderNews(data.items);
  } catch (err) {
    newsMetaEl.textContent = 'Ошибка загрузки /api/news';
    renderNews([]);
  }
}

async function loadTips() {
  const started = performance.now();
  try {
    const res = await fetch('/api/tips');
    const data = await res.json();
    const elapsed = Math.round(performance.now() - started);
    tipsMetaEl.textContent = `updatedAt: ${data.updatedAt || '—'} (${elapsed} мс)`;
    renderTips(data.items);
  } catch (err) {
    tipsMetaEl.textContent = 'Ошибка загрузки /api/tips';
    renderTips([]);
  }
}

async function refreshAll() {
  await Promise.all([loadNews(), loadTips()]);
}

refreshBtn.addEventListener('click', refreshAll);
refreshAll();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      const state = reg.active ? reg.active.state : (reg.installing ? 'installing' : 'registered');
      swStatusEl.textContent = `Service Worker активен (scope: ${reg.scope}, state: ${state})`;
    } catch (err) {
      swStatusEl.textContent = `Ошибка регистрации Service Worker: ${err.message}`;
    }
  });
} else {
  swStatusEl.textContent = 'Service Worker не поддерживается браузером.';
}

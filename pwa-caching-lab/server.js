const path = require('path');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const NEWS = [
  { id: 1, title: 'Service Worker: архитектура оффлайн-приложений', category: 'PWA', summary: 'Разбор событий install, activate и fetch для надёжного кэширования.' },
  { id: 2, title: 'Node.js LTS: улучшения производительности HTTP', category: 'Backend', summary: 'Оптимизация обработки запросов и работа со стримами.' },
  { id: 3, title: 'Web App Manifest и кроссплатформенная установка', category: 'Frontend', summary: 'Настройка display: standalone, иконок 192/512 и beforeinstallprompt.' },
  { id: 4, title: 'Stale-While-Revalidate для справочников', category: 'Caching', summary: 'Мгновенный ответ из кэша с фоновым обновлением данных.' },
  { id: 5, title: 'Диагностика кэша в Chrome DevTools', category: 'Tooling', summary: 'Проверка Cache Storage, эмуляция Offline и отладка жизненного цикла SW.' },
  { id: 6, title: 'Клонирование Response при работе с Cache API', category: 'Best Practices', summary: 'Почему поток тела ответа можно прочитать только один раз.' }
];

const TIPS = [
  { id: 1, title: 'cache.addAll() атомарен', detail: 'Любой 404 в массиве App Shell прерывает установку Service Worker.' },
  { id: 2, title: 'Проверяйте response.ok', detail: 'Не кладите в кэш ответы 404 или 500 при Network-First.' },
  { id: 3, title: 'Фильтруйте GET и origin', detail: 'Игнорируйте POST/PUT/DELETE и схемы вроде chrome-extension://.' },
  { id: 4, title: 'event.waitUntil() в SWR', detail: 'Удерживает фоновое обновление кэша до завершения fetch.' }
];

app.use(express.static(PUBLIC_DIR));

app.get('/api/news', (req, res) => {
  res.json({
    serverTime: new Date().toISOString(),
    items: NEWS
  });
});

app.get('/api/tips', (req, res) => {
  setTimeout(() => {
    res.json({
      updatedAt: new Date().toISOString(),
      items: TIPS
    });
  }, 700);
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, 'offline.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

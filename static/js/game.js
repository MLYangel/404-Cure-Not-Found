// ==========================================
// КОНФИГ ПРОФИЛЕЙ И ВЛОЖЕННОЙ ФАЙЛОВОЙ СИСТЕМЫ
// ==========================================
function makeFile(id, name, type, sizeKb, date, content = '') {
    return {
        id,
        name,
        kind: 'file',
        type,
        sizeKb,
        date,
        cost: sizeKb >= 5000 ? 3 : 1, // Большой файл = 3★, обычный = 1★
        content,
        infected: false,
        scanned: false,
        quarantined: false
    };
}

function makeFolder(id, name, date, children = []) {
    return { id, name, kind: 'folder', type: 'Папка с файлами', date, children };
}

function buildDesignerFS() {
    return makeFolder('root', 'Этот компьютер', '06.12.2026', [
        makeFolder('desktop', 'Рабочий стол', '06.12.2026 09:40', [
            makeFile('f_note', 'Правки.txt', 'Текстовый документ', 4, '06.12.2026 09:15',
                'Не забыть отправить финальные правки заказчику до 18:00!\nШрифты скачала с торрента, вроде всё норм, только ноут чуть-чуть шумит.'),
            makeFile('f_brief', 'ТЗ_брендбук.docx', 'Документ Word', 124, '05.12.2026 18:20',
                'Брендбук для кофейни: пастельные тона, мягкие шрифты, сдача в пятницу.')
        ]),
        makeFolder('docs', 'Документы', '05.12.2026 19:10', [
            makeFolder('d_makets', 'Макеты_финал_2', '05.12.2026 21:00', [
                makeFile('f_logo', 'Логотип_финал_v3.psd', 'Файл Photoshop', 18400, '05.12.2026 20:45'),
                makeFile('f_banner', 'Баннер_главная.fig', 'Проект Figma', 6200, '05.12.2026 19:30'),
                makeFile('f_palette', 'Палитра_цветов.txt', 'Текстовый документ', 2, '04.12.2026 14:10',
                    '#FCE7F3 - розовый\n#E0E7FF - лавандовый\n#DCFCE7 - мятный')
            ]),
            makeFolder('d_refs', 'Референсы_2026', '03.12.2026 12:00', [
                makeFile('f_mood', 'Мудборд_осень.png', 'Изображение PNG', 2450, '03.12.2026 11:50'),
                makeFile('f_ui', 'UI_кит_пример.png', 'Изображение PNG', 1820, '02.12.2026 16:40')
            ])
        ]),
        makeFolder('downloads', 'Загрузки', '06.12.2026 10:02', [
            makeFile('f_fonts', 'Free_Fonts_Pack_CRACK.exe', 'Приложение', 8400, '06.12.2026 09:55'),
            makeFile('f_patch', 'Abobe_Patcher_2026.bat', 'Пакетный файл', 18, '06.12.2026 09:58'),
            makeFile('f_torr', 'Illustrator_Plugins.torrent', 'Файл TORRENT', 42, '05.12.2026 23:14')
        ]),
        makeFolder('images', 'Изображения', '04.12.2026 17:30', [
            makeFile('f_cat', 'Котик_на_обои.jpg', 'Изображение JPEG', 940, '01.12.2026 10:15'),
            makeFile('f_shot', 'Скриншот_макета.png', 'Изображение PNG', 620, '04.12.2026 17:28')
        ]),
        makeFolder('music', 'Музыка', '20.11.2026 22:00', [
            makeFile('f_lofi', 'LoFi_для_верстки.mp3', 'Аудио MP3', 5400, '20.11.2026 21:55')
        ]),
        makeFolder('disk_c', 'Локальный диск (C:)', '06.12.2026 08:00', [
            makeFolder('c_sys', 'DenialOS', '01.11.2026 10:00', [
                makeFile('f_kernel', 'system_core.dll', 'Системная библиотека', 12800, '01.11.2026 10:00'),
                makeFile('f_drv', 'video_driver.sys', 'Системный файл', 3100, '15.11.2026 14:22')
            ]),
            makeFolder('c_prog', 'Program Files', '02.12.2026 13:00', [
                makeFile('f_abobe_exe', 'AbobeStudio.exe', 'Приложение', 24500, '02.12.2026 13:00')
            ])
        ])
    ]);
}

function buildGamerFS() {
    return makeFolder('root', 'Этот компьютер', '06.12.2026', [
        makeFolder('desktop', 'Рабочий стол', '06.12.2026 09:00', [
            makeFile('g_note', 'Заметки.txt', 'Текстовый документ', 3, '06.12.2026 08:40',
                'Рейд в 21:00! Не качать левые моды на Террарию — только Steam Workshop.')
        ]),
        makeFolder('docs', 'Документы', '04.12.2026 18:00', [
            makeFolder('g_games', 'Игры', '05.12.2026 22:10', [
                makeFile('g_ter', 'Terrarium.exe', 'Приложение', 14200, '04.12.2026 18:00'),
                makeFile('g_er', 'Elden_Ring_Save.dat', 'Файл сохранения', 820, '05.12.2026 22:05'),
                makeFile('g_ut', 'Under_Tale.exe', 'Приложение', 6400, '01.12.2026 15:10')
            ])
        ]),
        makeFolder('downloads', 'Загрузки', '06.12.2026 09:12', [
            makeFile('g_fps', 'FPS_Booster_v9.exe', 'Приложение', 4100, '06.12.2026 09:10'),
            makeFile('g_mod', 'Calamity_Mod_Pack.zip', 'Архив ZIP', 11200, '05.12.2026 20:00')
        ]),
        makeFolder('images', 'Изображения', '03.12.2026 23:40', [
            makeFile('g_scr', 'Boss_Victory.png', 'Изображение PNG', 1800, '03.12.2026 23:40')
        ]),
        makeFolder('disk_c', 'Локальный диск (C:)', '06.12.2026 08:00', [
            makeFolder('g_sys', 'DenialOS', '01.11.2026 10:00', [
                makeFile('g_core', 'system_core.dll', 'Системная библиотека', 12800, '01.11.2026 10:00')
            ])
        ])
    ]);
}

function buildWriterFS() {
    return makeFolder('root', 'Мой компьютер', '06.12.2026', [
        makeFolder('desktop', 'Рабочий стол', '06.12.2026 08:30', [
            makeFile('w_book', 'Глава_4.docx', 'Документ Word', 92, '06.12.2026 08:25',
                'Глава 4. Вечер выдался туманным...\n(P.S. Нажал на какую-то мигающую кнопку «Вы выиграли пенсию», теперь компьютер гудит!)')
        ]),
        makeFolder('docs', 'Мои документы', '05.12.2026 17:00', [
            makeFolder('w_drafts', 'Черновики', '05.12.2026 17:00', [
                makeFile('w_ch1', 'Глава_1_итог.docx', 'Документ Word', 110, '01.12.2026 11:00'),
                makeFile('w_ed', 'Контакты_редактора.txt', 'Текстовый документ', 2, '12.11.2026 15:00',
                    'Редактор Михаил Петрович — написать в WhatsApp до понедельника.')
            ])
        ]),
        makeFolder('downloads', 'Загрузки', '06.12.2026 08:50', [
            makeFile('w_pen', 'POBEDA_PENSIYA_2026.exe', 'Приложение', 3200, '06.12.2026 08:48'),
            makeFile('w_net', 'Ускоритель_интернета.exe', 'Приложение', 6500, '06.12.2026 08:49')
        ]),
        makeFolder('disk_c', 'Локальный диск (C:)', '06.12.2026 08:00', [
            makeFolder('w_sys', 'DenialOS_XP', '01.11.2026 10:00', [
                makeFile('w_core', 'ntoskrnl.exe', 'Системный файл', 9400, '01.11.2026 10:00')
            ])
        ])
    ]);
}

const PROFILES = {
    designer: {
        id: 'designer',
        name: 'Девушка-дизайнер',
        theme: 'cozy',
        startPoints: 15,
        diskUsedPct: 78,
        diskMeta: '24,2 ГБ свободно из 111 ГБ',
        buildFS: buildDesignerFS,
        shortcuts: [
            { id: 'pc', label: 'Этот компьютер', icon: 'pc', fallback: '🖥️', action: 'explorer', path: 'root' },
            { id: 'bin', label: 'Корзина', icon: 'bin', fallback: '🗑️', action: 'bin' },
            { id: 'antivirus', label: 'Denial Guard', icon: 'antivirus', fallback: '🛡️', action: 'antivirus' },
            { id: 'taskmgr', label: 'Диспетчер задач', icon: 'taskmgr', fallback: '📊', action: 'taskmgr' },
            { id: 'settings', label: 'Параметры', icon: 'settings', fallback: '⚙️', action: 'settings' },
            { id: 'usb', label: 'USB_CORE', icon: 'usb', fallback: '💾', action: 'usb' },
            { id: 'abobe', label: 'Абобе Студио', icon: 'paint', fallback: '🎨', action: 'dummy' },
            { id: 'figma', label: 'Figma', icon: 'code', fallback: '📐', action: 'dummy' },
            { id: 'notes', label: 'Правки.txt', icon: 'notes', fallback: '📝', action: 'notepad', fileId: 'f_note' },
            { id: 'makets', label: 'Макеты_финал_2', icon: 'folder', fallback: '📁', action: 'explorer', path: 'root/docs/d_makets' }
        ]
    },
    gamer: {
        id: 'gamer',
        name: 'Геймер',
        theme: 'pixel',
        startPoints: 12,
        diskUsedPct: 86,
        diskMeta: '140 ГБ свободно из 1 ТБ',
        buildFS: buildGamerFS,
        shortcuts: [
            { id: 'pc', label: 'Этот компьютер', icon: 'pc', fallback: '🖥️', action: 'explorer', path: 'root' },
            { id: 'bin', label: 'Корзина', icon: 'bin', fallback: '🗑️', action: 'bin' },
            { id: 'antivirus', label: 'Denial Guard', icon: 'antivirus', fallback: '🛡️', action: 'antivirus' },
            { id: 'taskmgr', label: 'Диспетчер задач', icon: 'taskmgr', fallback: '📊', action: 'taskmgr' },
            { id: 'settings', label: 'Параметры', icon: 'settings', fallback: '⚙️', action: 'settings' },
            { id: 'steam', label: 'Steam', icon: 'game', fallback: '🎮', action: 'dummy' },
            { id: 'games', label: 'Игры', icon: 'folder', fallback: '📁', action: 'explorer', path: 'root/docs/g_games' },
            { id: 'notes', label: 'Заметки.txt', icon: 'notes', fallback: '📝', action: 'notepad', fileId: 'g_note' }
        ]
    },
    writer: {
        id: 'writer',
        name: 'Старый писатель',
        theme: 'winxp',
        startPoints: 19,
        diskUsedPct: 42,
        diskMeta: '46,5 ГБ свободно из 80 ГБ',
        buildFS: buildWriterFS,
        shortcuts: [
            { id: 'pc', label: 'Мой компьютер', icon: 'pc', fallback: '🖥️', action: 'explorer', path: 'root' },
            { id: 'bin', label: 'Корзина', icon: 'bin', fallback: '🗑️', action: 'bin' },
            { id: 'antivirus', label: 'Denial Guard', icon: 'antivirus', fallback: '🛡️', action: 'antivirus' },
            { id: 'taskmgr', label: 'Диспетчер задач', icon: 'taskmgr', fallback: '📊', action: 'taskmgr' },
            { id: 'settings', label: 'Параметры', icon: 'settings', fallback: '⚙️', action: 'settings' },
            { id: 'book', label: 'Глава_4.docx', icon: 'word', fallback: '📄', action: 'notepad', fileId: 'w_book' },
            { id: 'whatsapp', label: 'WhatsApp', icon: 'browser', fallback: '💬', action: 'dummy' }
        ]
    }
};

// ==========================================
// СОСТОЯНИЕ МАТЧА
// ==========================================
const urlParams = new URLSearchParams(window.location.search);
const playerRole = (urlParams.get('role') || 'virus').toLowerCase(); // 'virus' | 'antivirus'
const gameMode = (urlParams.get('mode') || 'bot').toLowerCase();

let currentProfile = null;
let fsRoot = null;
let matchPhase = 'preparation'; // 'preparation' | 'active'
let prepSecondsLeft = 120;      // 2-минутная подушка для Вируса
let prepInterval = null;
let points = 15;
let cpuLoad = 10;
let processes = [];
let zCounter = 100;
let toastTimer = null;

// Навигация открытого Проводника
let explorerPath = 'root';
let explorerHistory = ['root'];
let explorerSearch = '';

// ==========================================
// ХЕЛПЕРЫ ФАЙЛОВОЙ СИСТЕМЫ
// ==========================================
function getNodeByPath(pathStr) {
    const parts = pathStr.split('/').filter(Boolean);
    let node = fsRoot;
    for (let i = 1; i < parts.length; i++) {
        if (!node || !node.children) return null;
        node = node.children.find(c => c.id === parts[i]);
    }
    return node;
}

function getAllFiles(node = fsRoot, out = []) {
    if (!node) return out;
    if (node.kind === 'file') {
        out.push(node);
    } else if (node.children) {
        node.children.forEach(ch => getAllFiles(ch, out));
    }
    return out;
}

function findFileById(fileId) {
    return getAllFiles().find(f => f.id === fileId) || null;
}

function getBreadcrumbs(pathStr) {
    const parts = pathStr.split('/').filter(Boolean);
    const crumbs = [];
    let acc = '';
    let node = fsRoot;
    parts.forEach((p, idx) => {
        acc = idx === 0 ? p : `${acc}/${p}`;
        if (idx > 0 && node?.children) {
            node = node.children.find(c => c.id === p);
        }
        if (node) crumbs.push({ label: node.name, path: acc });
    });
    return crumbs;
}

function formatSize(kb) {
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} МБ` : `${kb} КБ`;
}

function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function getIconPath(iconName) {
    return `/static/images/themes/${currentProfile.theme}/${iconName}.png`;
}

function showToast(text) {
    const toast = document.getElementById('os-toast');
    toast.textContent = text;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 2800);
}

function recalcCpu() {
    const files = getAllFiles();
    const infectedCount = files.filter(f => f.infected && !f.quarantined).length;
    const procCpu = processes.reduce((acc, p) => acc + p.cpu, 0);
    cpuLoad = Math.min(100, procCpu + infectedCount * 9);
    updateStatsUI();
}

function updateStatsUI() {
    document.getElementById('tray-points').textContent = `★ ${points}`;
    document.getElementById('tray-cpu').textContent = `ЦП: ${cpuLoad}%`;
}

// ==========================================
// 2-МИНУТНАЯ ПОДГОТОВКА ВИРУСА И ФАЗЫ
// ==========================================
function startPreparationPhase() {
    clearInterval(prepInterval);
    matchPhase = 'preparation';
    prepSecondsLeft = 120;

    const badge = document.getElementById('hud-role-badge');
    badge.textContent = playerRole === 'virus' ? 'ВИРУС' : 'АНТИВИРУС';
    badge.className = `hud-badge role-${playerRole}`;

    document.getElementById('hud-phase-label').textContent = 'ПОДГОТОВКА (120с)';
    document.getElementById('hud-timer').textContent = formatTime(prepSecondsLeft);

    const finishBtn = document.getElementById('btn-finish-prep');
    const avLock = document.getElementById('av-prep-lock');

    if (playerRole === 'virus') {
        avLock.classList.add('hidden');
        finishBtn.classList.remove('hidden');
        document.getElementById('hud-hint').textContent =
            'Откройте «Этот компьютер» или папки и заразите нужные файлы, пока Антивирус отключён';
    } else {
        // Антивирус ждёт окончания 2-минутной подготовки Вируса
        avLock.classList.remove('hidden');
        finishBtn.classList.add('hidden');
        document.getElementById('hud-hint').textContent = 'Ожидание подключения Denial Guard...';
        document.getElementById('av-prep-countdown').textContent = formatTime(prepSecondsLeft);
    }

    prepInterval = setInterval(() => {
        prepSecondsLeft -= 1;
        const formatted = formatTime(Math.max(0, prepSecondsLeft));
        document.getElementById('hud-timer').textContent = formatted;
        document.getElementById('av-prep-countdown').textContent = formatted;

        if (prepSecondsLeft <= 0) {
            enterActivePhase();
        }
    }, 1000);
}

function botPlantViruses() {
    // Если игрок — Антивирус против бота, бот сам незаметно заражает 2-3 файла
    const files = getAllFiles().filter(f => !f.infected);
    const shuffled = [...files].sort(() => 0.5 - Math.random());
    shuffled.slice(0, 3).forEach(f => {
        f.infected = true;
        f.scanned = false;
    });
    processes.push({ name: 'svchost_miner.exe', cpu: 18, bad: true });
    recalcCpu();
}

function enterActivePhase() {
    clearInterval(prepInterval);
    if (matchPhase === 'active') return;
    matchPhase = 'active';

    document.getElementById('av-prep-lock').classList.add('hidden');
    document.getElementById('btn-finish-prep').classList.add('hidden');
    document.getElementById('hud-phase-label').textContent = 'АКТИВНАЯ ФАЗА';
    document.getElementById('hud-timer').textContent = 'LIVE';

    if (playerRole === 'antivirus' && gameMode === 'bot') {
        botPlantViruses();
        document.getElementById('hud-hint').textContent =
            'Откройте Denial Guard для сканирования, затем найдите и изолируйте угрозы в папках';
        showToast('Denial Guard подключён! Сканируйте систему.');
    } else {
        document.getElementById('hud-hint').textContent =
            'Антивирус активирован! Доведите нагрузку ЦП выше 85%';
        showToast('Подготовка завершена — Антивирус вошёл в систему!');
    }

    if (document.getElementById('win-explorer')) {
        renderExplorerContent();
    }
}

// ==========================================
// ОТРИСОВКА РАБОЧЕГО СТОЛА
// ==========================================
function updateTaskbarIcons() {
    const map = {
        'tray-icon-start': 'start',
        'pin-icon-folder': 'folder',
        'pin-icon-antivirus': 'antivirus',
        'pin-icon-taskmgr': 'taskmgr',
        'pin-icon-settings': 'settings',
        'tray-icon-wifi': 'wifi',
        'tray-icon-volume': 'volume',
        'tray-icon-battery': 'battery',
        'tray-icon-notifications': 'notifications'
    };
    Object.entries(map).forEach(([elId, iconName]) => {
        const img = document.getElementById(elId);
        if (!img) return;
        img.src = getIconPath(iconName);
        img.onerror = () => { img.src = `/static/images/themes/cozy/${iconName}.png`; };
    });
}

function renderDesktop(isFirstMission = true) {
    if (isFirstMission) {
        currentProfile = PROFILES.designer;
    } else {
        const keys = Object.keys(PROFILES);
        const other = currentProfile ? keys.filter(k => k !== currentProfile.id) : keys;
        currentProfile = PROFILES[other[Math.floor(Math.random() * other.length)]];
    }

    fsRoot = currentProfile.buildFS();
    points = currentProfile.startPoints;
    processes = [
        { name: 'denial_os.exe', cpu: 6, bad: false },
        { name: 'explorer.exe', cpu: 4, bad: false }
    ];
    explorerPath = 'root';
    explorerHistory = ['root'];
    explorerSearch = '';

    document.body.classList.remove('theme-cozy', 'theme-pixel', 'theme-winxp');
    document.body.classList.add(`theme-${currentProfile.theme}`);
    document.getElementById('start-username').textContent = currentProfile.name;
    document.getElementById('windows-layer').innerHTML = '';

    updateTaskbarIcons();
    recalcCpu();

    const desktop = document.getElementById('desktop-icons');
    desktop.innerHTML = '';

    currentProfile.shortcuts.forEach(item => {
        const el = document.createElement('div');
        el.className = 'desktop-icon';

        const img = document.createElement('img');
        img.src = getIconPath(item.icon);
        img.alt = item.label;
        img.onerror = () => {
            img.replaceWith(Object.assign(document.createElement('div'), {
                className: 'icon-fallback',
                textContent: item.fallback || '📄'
            }));
        };

        const label = document.createElement('span');
        label.textContent = item.label;

        el.appendChild(img);
        el.appendChild(label);
        el.addEventListener('dblclick', () => handleIconAction(item));
        desktop.appendChild(el);
    });

    const startList = document.getElementById('start-programs');
    startList.innerHTML = '';
    currentProfile.shortcuts.slice(0, 7).forEach(item => {
        const btn = document.createElement('button');
        btn.className = 'start-prog-btn';
        btn.innerHTML = `<img src="${getIconPath(item.icon)}" onerror="this.style.display='none'"><span>${item.label}</span>`;
        btn.addEventListener('click', () => {
            document.getElementById('start-menu').classList.add('hidden');
            handleIconAction(item);
        });
        startList.appendChild(btn);
    });

    startPreparationPhase();
}

// ==========================================
// СИСТЕМА ОКОН (С ПЕРЕТАСКИВАНИЕМ И РАЗВОРАЧИВАНИЕМ)
// ==========================================
function openWindow(id, title, bodyHtml, extraClass = '') {
    const layer = document.getElementById('windows-layer');
    const existing = document.getElementById(`win-${id}`);
    if (existing) {
        existing.style.zIndex = ++zCounter;
        existing.querySelector('.win-title-text').textContent = title;
        existing.querySelector('.win-body').innerHTML = bodyHtml;
        return existing;
    }

    const win = document.createElement('div');
    win.id = `win-${id}`;
    win.className = `os-window ${extraClass}`;
    win.style.left = `${110 + (zCounter % 5) * 26}px`;
    win.style.top = `${26 + (zCounter % 4) * 22}px`;
    win.style.zIndex = ++zCounter;

    win.innerHTML = `
        <div class="win-header">
            <div class="win-title-group">
                <span class="win-title-text">${title}</span>
            </div>
            <div class="win-controls">
                <button class="win-ctrl-btn win-max" title="Развернуть">□</button>
                <button class="win-ctrl-btn win-close" title="Закрыть">×</button>
            </div>
        </div>
        <div class="win-body">${bodyHtml}</div>
    `;

    win.querySelector('.win-close').addEventListener('click', () => win.remove());
    win.querySelector('.win-max').addEventListener('click', () => win.classList.toggle('win-maximized'));
    win.addEventListener('mousedown', () => { win.style.zIndex = ++zCounter; });

    const header = win.querySelector('.win-header');
    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('.win-controls') || win.classList.contains('win-maximized')) return;
        const shiftX = e.clientX - win.getBoundingClientRect().left;
        const shiftY = e.clientY - win.getBoundingClientRect().top;

        function onMove(ev) {
            win.style.left = `${Math.max(0, ev.clientX - shiftX)}px`;
            win.style.top = `${Math.max(0, ev.clientY - shiftY - 38)}px`;
        }
        function onUp() {
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        }
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    });

    layer.appendChild(win);
    return win;
}

// ==========================================
// ПРОВОДНИК (РЕАЛЬНАЯ СТРУКТУРА ПАПОК И ДИСКОВ)
// ==========================================
function openExplorer(path = 'root') {
    explorerPath = path;
    if (explorerHistory[explorerHistory.length - 1] !== path) {
        explorerHistory.push(path);
    }
    explorerSearch = '';
    const node = getNodeByPath(path) || fsRoot;
    openWindow('explorer', node.name, '<div id="explorer-mount" style="display:flex;flex-direction:column;height:100%;"></div>');
    renderExplorerContent();
}

function navigateExplorer(path) {
    if (!getNodeByPath(path)) return;
    explorerPath = path;
    explorerHistory.push(path);
    explorerSearch = '';
    renderExplorerContent();
}

function goUpExplorer() {
    const parts = explorerPath.split('/').filter(Boolean);
    if (parts.length > 1) {
        parts.pop();
        navigateExplorer(parts.join('/'));
    }
}

function goBackExplorer() {
    if (explorerHistory.length > 1) {
        explorerHistory.pop();
        explorerPath = explorerHistory[explorerHistory.length - 1];
        renderExplorerContent();
    }
}

function renderExplorerContent() {
    const mount = document.getElementById('explorer-mount');
    if (!mount) return;

    const currentNode = getNodeByPath(explorerPath) || fsRoot;
    const winTitle = document.querySelector('#win-explorer .win-title-text');
    if (winTitle) winTitle.textContent = currentNode.name;

    const crumbs = getBreadcrumbs(explorerPath);
    const crumbsHtml = crumbs.map((c, idx) =>
        `<span class="exp-crumb" data-path="${c.path}">${c.label}</span>${idx < crumbs.length - 1 ? '<span>›</span>' : ''}`
    ).join('');

    const sidebarItems = [
        { label: 'Рабочий стол', icon: '🖥️', path: 'root/desktop' },
        { label: 'Загрузки', icon: '⬇️', path: 'root/downloads' },
        { label: 'Документы', icon: '📄', path: 'root/docs' },
        { label: 'Изображения', icon: '🖼️', path: 'root/images' },
        { label: 'Этот компьютер', icon: '💻', path: 'root' },
        { label: 'Локальный диск (C:)', icon: '💽', path: 'root/disk_c' }
    ].filter(item => getNodeByPath(item.path));

    const sidebarHtml = `
        <div class="exp-side-group">Быстрый доступ</div>
        ${sidebarItems.slice(0, 4).map(it => `
            <div class="exp-side-item ${explorerPath === it.path ? 'active' : ''}" data-path="${it.path}">
                <span>${it.icon}</span><span>${it.label}</span>
            </div>
        `).join('')}
        <div class="exp-side-group">Компьютер</div>
        ${sidebarItems.slice(4).map(it => `
            <div class="exp-side-item ${explorerPath === it.path ? 'active' : ''}" data-path="${it.path}">
                <span>${it.icon}</span><span>${it.label}</span>
            </div>
        `).join('')}
    `;

    let mainHtml = '';
    let visibleCount = 0;

    if (explorerPath === 'root' && !explorerSearch) {
        const folders = (currentNode.children || []).filter(c => c.id !== 'disk_c');
        visibleCount = folders.length + 2;
        mainHtml = `
            <div class="exp-section-title">Папки (${folders.length})</div>
            <table class="exp-table" style="margin-bottom:16px;">
                <thead><tr><th>Имя</th><th>Дата изменения</th><th>Тип</th></tr></thead>
                <tbody>
                    ${folders.map(f => `
                        <tr class="exp-row" data-open-folder="root/${f.id}">
                            <td class="exp-name-cell"><span>📁</span><span>${f.name}</span></td>
                            <td>${f.date}</td>
                            <td>${f.type}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="exp-section-title">Устройства и диски (2)</div>
            <div class="exp-drives-grid">
                <div class="drive-card" data-open-folder="root/disk_c">
                    <div class="drive-icon">💽</div>
                    <div class="drive-info">
                        <strong>Локальный диск (C:)</strong>
                        <div class="drive-bar"><div class="drive-bar-fill" style="width:${currentProfile.diskUsedPct}%"></div></div>
                        <div class="drive-meta">${currentProfile.diskMeta}</div>
                    </div>
                </div>
                <div class="drive-card" id="exp-usb-drive">
                    <div class="drive-icon">💾</div>
                    <div class="drive-info">
                        <strong>USB_CORE (E:)</strong>
                        <div class="drive-bar"><div class="drive-bar-fill" style="width:100%;background:#ef4444;"></div></div>
                        <div class="drive-meta">Заблокировано до финала</div>
                    </div>
                </div>
            </div>
        `;
    } else {
        let items = (currentNode.children || []).filter(item => !item.quarantined);
        if (explorerSearch) {
            const q = explorerSearch.toLowerCase();
            items = items.filter(it => it.name.toLowerCase().includes(q));
        }
        visibleCount = items.length;

        const rowsHtml = items.length ? items.map(item => {
            if (item.kind === 'folder') {
                return `
                    <tr class="exp-row" data-open-folder="${explorerPath}/${item.id}">
                        <td class="exp-name-cell"><span>📁</span><span>${item.name}</span></td>
                        <td>${item.date}</td>
                        <td>${item.type}</td>
                        <td>—</td>
                        <td></td>
                    </tr>
                `;
            }

            // Действие для файла зависит от роли игрока!
            let actionHtml = '';
            let rowClass = '';
            let iconEmoji = item.name.endsWith('.txt') || item.name.endsWith('.docx') ? '📝' : '📄';

            if (playerRole === 'virus') {
                if (item.infected) {
                    rowClass = 'row-infected';
                    iconEmoji = '☣️';
                    actionHtml = `<span style="color:#dc2626;font-weight:700;">Заражён</span>`;
                } else {
                    actionHtml = `<button class="os-btn danger" data-infect-id="${item.id}">Заразить (${item.cost}★)</button>`;
                }
            } else {
                // Антивирус
                if (item.infected && item.scanned) {
                    rowClass = 'row-infected';
                    iconEmoji = '⚠️';
                }
                actionHtml = `<button class="os-btn" data-quarantine-id="${item.id}">В карантин</button>`;
            }

            return `
                <tr class="exp-row ${rowClass}" data-open-file="${item.id}">
                    <td class="exp-name-cell"><span>${iconEmoji}</span><span>${item.name}</span></td>
                    <td>${item.date}</td>
                    <td>${item.type}</td>
                    <td>${formatSize(item.sizeKb)}</td>
                    <td>${actionHtml}</td>
                </tr>
            `;
        }).join('') : `<tr><td colspan="5" style="padding:18px;text-align:center;color:var(--win-muted);">Папка пуста</td></tr>`;

        mainHtml = `
            <table class="exp-table">
                <thead>
                    <tr>
                        <th>Имя</th>
                        <th>Дата изменения</th>
                        <th>Тип</th>
                        <th>Размер</th>
                        <th>Действие</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        `;
    }

    mount.innerHTML = `
        <div class="exp-toolbar">
            <button class="exp-nav-btn" id="exp-back" title="Назад" ${explorerHistory.length <= 1 ? 'disabled' : ''}>←</button>
            <button class="exp-nav-btn" id="exp-up" title="Вверх" ${explorerPath === 'root' ? 'disabled' : ''}>↑</button>
            <div class="exp-breadcrumbs">${crumbsHtml}</div>
            <input type="text" class="exp-search" id="exp-search-input" placeholder="Поиск в папке..." value="${explorerSearch}">
        </div>
        <div class="exp-main">
            <aside class="exp-sidebar">${sidebarHtml}</aside>
            <section class="exp-content">${mainHtml}</section>
        </div>
        <div class="exp-statusbar">
            <span>Элементов: ${visibleCount}</span>
            <span>${playerRole === 'virus' ? 'Режим Вируса: двойной клик открывает папку, кнопка заражает файл' : 'Двойной клик открывает папку или документ'}</span>
        </div>
    `;

    // События внутри Проводника
    mount.querySelector('#exp-back')?.addEventListener('click', goBackExplorer);
    mount.querySelector('#exp-up')?.addEventListener('click', goUpExplorer);

    const searchInp = mount.querySelector('#exp-search-input');
    searchInp?.addEventListener('input', (e) => {
        explorerSearch = e.target.value;
        renderExplorerContent();
        const fresh = document.getElementById('exp-search-input');
        if (fresh) {
            fresh.focus();
            fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
    });

    mount.querySelectorAll('[data-path]').forEach(el => {
        el.addEventListener('click', () => navigateExplorer(el.dataset.path));
    });

    mount.querySelectorAll('[data-open-folder]').forEach(el => {
        el.addEventListener('dblclick', () => navigateExplorer(el.dataset.openFolder));
    });

    mount.querySelector('#exp-usb-drive')?.addEventListener('dblclick', () => {
        showToast('USB_CORE заблокирована до финальной фазы матча.');
    });

    mount.querySelectorAll('[data-open-file]').forEach(el => {
        el.addEventListener('dblclick', (e) => {
            if (e.target.closest('button')) return;
            const f = findFileById(el.dataset.openFile);
            if (f && (f.name.endsWith('.txt') || f.name.endsWith('.docx'))) {
                openNotepad(f);
            } else if (f) {
                showToast(`Файл «${f.name}» (${formatSize(f.sizeKb)})`);
            }
        });
    });

    mount.querySelectorAll('[data-infect-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            infectFile(btn.dataset.infectId);
        });
    });

    mount.querySelectorAll('[data-quarantine-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            quarantineFile(btn.dataset.quarantineId);
        });
    });
}

// ==========================================
// ДЕЙСТВИЯ ВИРУСА И АНТИВИРУСА
// ==========================================
function infectFile(fileId) {
    const f = findFileById(fileId);
    if (!f || f.infected) return;
    if (points < f.cost) {
        showToast(`Недостаточно очков! Нужно ${f.cost} ★ (сейчас ${points} ★).`);
        return;
    }
    points -= f.cost;
    f.infected = true;
    f.scanned = false;
    recalcCpu();
    showToast(`Файл «${f.name}» заражён! (-${f.cost} ★, ЦП: ${cpuLoad}%)`);
    renderExplorerContent();
}

function quarantineFile(fileId) {
    const f = findFileById(fileId);
    if (!f || f.quarantined) return;
    f.quarantined = true;
    if (f.infected) {
        points += 5;
        showToast(`Угроза «${f.name}» отправлена в карантин! (+5 ★)`);
    } else {
        points = Math.max(0, points - 2);
        showToast(`Ошибка: «${f.name}» был чистым файлом (-2 ★)`);
    }
    recalcCpu();
    renderExplorerContent();
}

// ==========================================
// БЛОКНОТ (NOTEPAD)
// ==========================================
function openNotepad(fileObj) {
    const title = fileObj ? `${fileObj.name} — Блокнот` : 'Безымянный — Блокнот';
    const text = fileObj?.content || '';
    const html = `
        <div class="notepad-menubar">
            <span>Файл</span><span>Правка</span><span>Формат</span><span>Вид</span><span>Справка</span>
        </div>
        <textarea class="notepad-area" id="notepad-editor">${text}</textarea>
        <div class="exp-statusbar">
            <span id="notepad-pos">Стр 1, стлб 1</span>
            <span>100% &nbsp;|&nbsp; Windows (CRLF) &nbsp;|&nbsp; UTF-8</span>
        </div>
    `;
    const win = openWindow('notepad', title, html, 'win-compact');
    const area = win.querySelector('#notepad-editor');
    const pos = win.querySelector('#notepad-pos');
    const updateCaret = () => {
        const before = area.value.slice(0, area.selectionStart);
        const lines = before.split('\n');
        pos.textContent = `Стр ${lines.length}, стлб ${lines[lines.length - 1].length + 1}`;
        if (fileObj) fileObj.content = area.value;
    };
    area.addEventListener('keyup', updateCaret);
    area.addEventListener('click', updateCaret);
}

// ==========================================
// ПАРАМЕТРЫ (SETTINGS)
// ==========================================
function openSettings() {
    const tiles = [
        { icon: '💻', title: 'Система', desc: 'Экран, звук, уведомления, питание' },
        { icon: '🖱️', title: 'Устройства', desc: 'Bluetooth, принтеры, мышь' },
        { icon: '🌐', title: 'Сеть и Интернет', desc: 'Wi-Fi, прокси, VPN' },
        { icon: '🎨', title: 'Персонализация', desc: `Текущая тема: ${currentProfile.theme}` },
        { icon: '📦', title: 'Приложения', desc: 'Установленные программы и права' },
        { icon: '🛡️', title: 'Обновление и безопасность', desc: 'Denial Guard, карантин, резервные копии' }
    ];

    const html = `
        <div class="settings-hero">
            <div class="settings-user">
                <div class="settings-avatar">👤</div>
                <div>
                    <div style="font-size:18px;font-weight:700;">${currentProfile.name}</div>
                    <div style="font-size:12px;color:var(--win-muted);">Локальная учётная запись Denial OS</div>
                </div>
            </div>
            <div class="settings-badges">
                <div><strong>Denial Guard</strong><br>${matchPhase === 'preparation' ? 'Ожидание' : 'Активен'}</div>
                <div><strong>Сеть</strong><br>Подключено</div>
            </div>
        </div>
        <div class="settings-search-wrap">
            <input type="text" placeholder="Найти параметр">
        </div>
        <div class="settings-grid">
            ${tiles.map(t => `
                <div class="settings-tile" data-tile="${t.title}">
                    <div class="settings-tile-icon">${t.icon}</div>
                    <div>
                        <div class="settings-tile-title">${t.title}</div>
                        <div class="settings-tile-desc">${t.desc}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    const win = openWindow('settings', 'Параметры', html);
    win.querySelectorAll('.settings-tile').forEach(tile => {
        tile.addEventListener('click', () => {
            if (tile.dataset.tile === 'Обновление и безопасность') {
                openAntivirus();
            } else {
                showToast(`Раздел «${tile.dataset.tile}» — системные параметры в норме.`);
            }
        });
    });
}

// ==========================================
// АНТИВИРУС И ДИСПЕТЧЕР ЗАДАЧ
// ==========================================
function openAntivirus() {
    if (playerRole === 'virus' && matchPhase === 'preparation') {
        openWindow('antivirus', 'Denial Guard', '<div class="win-pad"><p>Антивирус отключён на время фазы подготовки.</p></div>', 'win-compact');
        return;
    }
    const files = getAllFiles();
    const threats = files.filter(f => f.infected && !f.quarantined);
    const scannedCount = threats.filter(f => f.scanned).length;

    const html = `
        <div class="win-pad">
            <h3 style="margin-bottom:8px;">Denial Guard — Защита системы</h3>
            <p style="margin-bottom:12px;color:var(--win-muted);">
                Просканируйте директории, чтобы подсветить заражённые файлы в Проводнике.
            </p>
            <p style="margin-bottom:14px;">
                Выявлено угроз после сканирования: <strong style="color:${scannedCount ? '#dc2626' : '#16a34a'}">${scannedCount}</strong>
            </p>
            <div style="display:flex;gap:8px;">
                <button class="os-btn" id="btn-run-scan">Запустить сканирование</button>
                <button class="os-btn success" id="btn-open-exp-av">Открыть Проводник</button>
            </div>
        </div>
    `;
    const win = openWindow('antivirus', 'Denial Guard — Антивирус', html, 'win-compact');
    win.querySelector('#btn-run-scan')?.addEventListener('click', () => {
        threats.forEach(f => { f.scanned = true; });
        showToast(`Сканирование завершено! Найдено угроз: ${threats.length}`);
        openAntivirus();
        if (document.getElementById('win-explorer')) renderExplorerContent();
    });
    win.querySelector('#btn-open-exp-av')?.addEventListener('click', () => openExplorer('root'));
}

function openTaskManager() {
    const canSpawn = playerRole === 'virus';
    const html = `
        <div class="win-pad">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <strong>Активные процессы (ЦП: ${cpuLoad}%)</strong>
                ${canSpawn ? `<button class="os-btn danger" id="btn-spawn-miner">+ Запустить майнер (2★)</button>` : ''}
            </div>
            ${processes.map((p, idx) => `
                <div class="proc-row">
                    <span>${p.bad ? '⚠️' : '⚙️'} ${p.name} — ${p.cpu}% ЦП</span>
                    ${p.bad && playerRole === 'antivirus'
                        ? `<button class="os-btn danger" data-kill="${idx}">Завершить</button>`
                        : `<span style="opacity:.6">${p.bad ? 'Вредоносный' : 'Системный'}</span>`}
                </div>
            `).join('')}
        </div>
    `;
    const win = openWindow('taskmgr', 'Диспетчер задач', html, 'win-compact');
    win.querySelector('#btn-spawn-miner')?.addEventListener('click', () => {
        if (points < 2) {
            showToast('Недостаточно очков (нужно 2 ★)');
            return;
        }
        points -= 2;
        processes.push({ name: `sys_worker_${Math.floor(Math.random() * 90 + 10)}.exe`, cpu: 14, bad: true });
        recalcCpu();
        showToast('Запущен скрытый мусорный процесс (+14% ЦП)');
        openTaskManager();
    });
    win.querySelectorAll('[data-kill]').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.kill);
            const proc = processes[idx];
            if (!proc) return;
            processes.splice(idx, 1);
            points += 4;
            recalcCpu();
            showToast(`Процесс ${proc.name} завершён (+4 ★)`);
            openTaskManager();
        });
    });
}

// ==========================================
// ОБРАБОТКА ЯРЛЫКОВ И СТАРТ
// ==========================================
function handleIconAction(item) {
    if (item.action === 'dummy') {
        showToast(`«${item.label}» сейчас не нужен для задания.`);
    } else if (item.action === 'explorer') {
        openExplorer(item.path || 'root');
    } else if (item.action === 'antivirus') {
        openAntivirus();
    } else if (item.action === 'taskmgr') {
        openTaskManager();
    } else if (item.action === 'settings') {
        openSettings();
    } else if (item.action === 'notepad' || item.action === 'notes') {
        const f = item.fileId ? findFileById(item.fileId) : getAllFiles().find(x => x.name.endsWith('.txt'));
        openNotepad(f);
    } else if (item.action === 'usb') {
        showToast('USB_CORE заблокирована до финальной фазы матча.');
    } else if (item.action === 'bin') {
        openWindow('bin', 'Корзина', '<div class="win-pad"><p>Корзина пуста.</p></div>', 'win-compact');
    }
}

function startClock() {
    const tick = () => {
        const now = new Date();
        document.getElementById('tray-time').textContent =
            now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        document.getElementById('tray-date').textContent =
            now.toLocaleDateString('ru-RU');
    };
    tick();
    setInterval(tick, 10000);
}

document.addEventListener('DOMContentLoaded', () => {
    renderDesktop(true);
    startClock();

    const startMenu = document.getElementById('start-menu');
    document.getElementById('start-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        startMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!startMenu.contains(e.target) && !e.target.closest('#start-btn')) {
            startMenu.classList.add('hidden');
        }
    });

    document.querySelectorAll('[data-open-app]').forEach(btn => {
        btn.addEventListener('click', () => {
            startMenu.classList.add('hidden');
            handleIconAction({ action: btn.dataset.openApp, label: btn.textContent.trim() });
        });
    });

    document.getElementById('btn-regen-pc').addEventListener('click', () => {
        startMenu.classList.add('hidden');
        renderDesktop(false);
    });

    document.getElementById('btn-finish-prep').addEventListener('click', enterActivePhase);
    document.getElementById('btn-skip-bot-prep').addEventListener('click', enterActivePhase);
});

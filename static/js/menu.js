document.addEventListener("DOMContentLoaded", () => {

    // --- ДАННЫЕ О ДОСТИЖЕНИЯХ И ВИТРИНЕ ---

    const achievementsData = [
        { id: 'creator', rarity: 'iridium', icon: 'C', titleKey: 'ach_creator_title', descKey: 'ach_creator_desc', current: 1, max: 1, hidden: true },
        { id: 'tester', rarity: 'iridium', icon: 'β', titleKey: 'ach_tester_title', descKey: 'ach_tester_desc', current: 1, max: 1, hidden: true },
        { id: 'ghost', rarity: 'diamond', icon: '?', titleKey: 'ach_ghost_title', descKey: 'ach_classified', current: 0, max: 1, hidden: false },
        { id: 'chaos', rarity: 'gold', icon: '☠', titleKey: 'ach_chaos_title', descKey: 'ach_chaos_desc', current: 850, max: 1000, hidden: false },
        { id: 'pandemic', rarity: 'silver', icon: '☣', titleKey: 'ach_pandemic_title', descKey: 'ach_pandemic_desc', current: 45, max: 100, hidden: false },
        { id: 'contact', rarity: 'bronze', icon: '!', titleKey: 'ach_contact_title', descKey: 'ach_contact_desc', current: 1, max: 1, hidden: false }
    ];

    window.showcaseSlots = ['creator', 'tester', null];

    // --- ФУНКЦИИ УПРАВЛЕНИЯ ВИТРИНОЙ ---

    window.addToShowcase = function(achId) {
        const emptyIndex = window.showcaseSlots.indexOf(null);
        if (emptyIndex !== -1 && !window.showcaseSlots.includes(achId)) {
            window.showcaseSlots[emptyIndex] = achId;
            renderShowcase();
            renderAchievements();
        }
    };

    window.removeFromShowcase = function(index) {
        window.showcaseSlots[index] = null;
        renderShowcase();
        renderAchievements();
    };

    function renderAchievements() {
        const container = document.getElementById('achievements-container');
        if (!container) return;
        container.innerHTML = '';
        const t = translations[currentLang];

        achievementsData.forEach(ach => {
            const isCompleted = ach.current >= ach.max;
            if (ach.hidden && !isCompleted) return;

            const progressPercent = Math.min(100, Math.floor((ach.current / ach.max) * 100));
            const inShowcase = window.showcaseSlots.includes(ach.id);
            const canAdd = window.showcaseSlots.includes(null);

            const card = document.createElement('div');
            card.className = `ach-card rarity-${ach.rarity}`;

            let btnHtml = '';
            if (isCompleted) {
                if (inShowcase) {
                    btnHtml = `<button class="ach-action-btn" disabled>${t.btn_in_showcase}</button>`;
                } else {
                    btnHtml = `<button class="ach-action-btn" onclick="window.addToShowcase('${ach.id}')" ${!canAdd ? 'disabled' : ''}>${t.btn_add_showcase}</button>`;
                }
            }

            card.innerHTML = `
                <div class="ach-header">
                    <span class="ach-title">${t[ach.titleKey]}</span>
                    <span class="ach-rarity">${t['rarity_' + ach.rarity]}</span>
                </div>
                <p class="ach-desc">${t[ach.descKey]}</p>
                <div class="ach-progress-container">
                    <div class="ach-progress-bar" style="width: ${progressPercent}%; background: var(--color-${ach.rarity});"></div>
                </div>
                <div class="ach-progress-row">
                    <span class="ach-progress-text">${ach.current}/${ach.max} (${progressPercent}%)</span>
                    ${btnHtml}
                </div>
            `;
            container.appendChild(card);
        });
    }

    function renderShowcase() {
        const container = document.getElementById('showcase-container');
        if (!container) return;
        container.innerHTML = '';
        const t = translations[currentLang];

        for (let i = 0; i < 3; i++) {
            const slot = document.createElement('div');
            slot.className = 'slot';
            const achId = window.showcaseSlots[i];

            if (achId) {
                const ach = achievementsData.find(a => a.id === achId);
                slot.classList.add(`rarity-${ach.rarity}-box`);
                slot.title = t[ach.titleKey];
                slot.innerHTML = `
                    <div class="slot-icon">${ach.icon}</div>
                    <div class="slot-remove" onclick="window.removeFromShowcase(${i})" title="Remove">×</div>
                `;
            } else {
                slot.classList.add('empty-slot');
            }
            container.appendChild(slot);
        }
    }

    // --- СОХРАНЁННЫЕ НАСТРОЙКИ (ЯЗЫК, ТЕМА, ГРОМКОСТЬ) ---

    const langs = ['en', 'ru'];
    let currentLang = localStorage.getItem('denial_lang') || 'en';
    let pendingLangIndex = langs.indexOf(currentLang) !== -1 ? langs.indexOf(currentLang) : 0;

    const themes = ['light', 'dark'];
    let currentTheme = localStorage.getItem('denial_theme') || 'light';
    let pendingThemeIndex = themes.indexOf(currentTheme) !== -1 ? themes.indexOf(currentTheme) : 0;

    const defaultVolumes = { master: 100, music: 80, sfx: 100 };
    const savedVolumes = {
        master: localStorage.getItem('denial_vol_master') ?? defaultVolumes.master,
        music: localStorage.getItem('denial_vol_music') ?? defaultVolumes.music,
        sfx: localStorage.getItem('denial_vol_sfx') ?? defaultVolumes.sfx
    };

    function applyTheme() {
        const body = document.body;
        const bgVideo = document.getElementById('bg-video');

        if (currentTheme === 'dark') {
            body.setAttribute('data-theme', 'dark');
            if (bgVideo && !bgVideo.src.includes('menu-screen2.mp4')) {
                bgVideo.src = "/static/videos/menu-screen2.mp4";
            }
        } else {
            body.removeAttribute('data-theme');
            if (bgVideo && !bgVideo.src.includes('menu-screen1.mp4')) {
                bgVideo.src = "/static/videos/menu-screen1.mp4";
            }
        }
    }

    function syncVolumeSliders() {
        ['master', 'music', 'sfx'].forEach(type => {
            const slider = document.getElementById(`vol-${type}`);
            const display = document.getElementById(`val-${type}`);
            if (slider && display) {
                slider.value = savedVolumes[type];
                display.textContent = `${savedVolumes[type]}%`;
            }
        });
    }

    // --- 1. УПРАВЛЕНИЕ ОКНАМИ И ВКЛАДКАМИ НАСТРОЕК ---

    document.querySelectorAll('.modal-trigger').forEach(button => {
        button.addEventListener('click', () => {
            const modalId = button.getAttribute('data-modal');
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.hidden = false;
                if (modalId === 'modal-settings') {
                    pendingLangIndex = langs.indexOf(currentLang);
                    pendingThemeIndex = themes.indexOf(currentTheme);
                    syncVolumeSliders();
                    updateSettingsUI();
                }
            }
        });
    });

    document.querySelectorAll('.close-modal-btn').forEach(button => {
        button.addEventListener('click', () => {
            const modalId = button.getAttribute('data-close');
            const modal = document.getElementById(modalId);
            if (modal) modal.hidden = true;
        });
    });

    const btnStartGame = document.querySelector('[data-section="game"]');
    if (btnStartGame) {
        btnStartGame.addEventListener('click', () => {
            window.location.assign('/modes');
        });
    }

    document.querySelectorAll('.tab-btn').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.settings-panel').forEach(panel => panel.classList.remove('active'));

            button.classList.add('active');
            const targetId = 'tab-' + button.getAttribute('data-tab');
            document.getElementById(targetId).classList.add('active');
        });
    });

    ['master', 'music', 'sfx'].forEach(type => {
        const slider = document.getElementById(`vol-${type}`);
        const display = document.getElementById(`val-${type}`);
        if (slider && display) {
            slider.addEventListener('input', (e) => {
                display.textContent = `${e.target.value}%`;
            });
        }
    });

    // --- 2. ЛОГИКА ВЫХОДА ИЗ АККАУНТА ---

    const btnLogoutYes = document.getElementById('btn-logout-yes');
    if (btnLogoutYes) {
        btnLogoutYes.addEventListener('click', async () => {
            window.location.assign('/auth');
        });
    }

    // --- 3. СИСТЕМА ЛОКАЛИЗАЦИИ ---

    const translations = {
        'en': {
            'welcome': 'Welcome,',
            'start': 'START GAME',
            'profile': 'PROFILE',
            'settings': 'SETTINGS',
            'achievements': 'ACHIEVEMENTS',
            'extras': 'EXTRAS',

            'settings_title': 'SETTINGS',
            'apply': 'APPLY CHANGES',
            'reset': 'RESTORE DEFAULTS',
            'logout': 'LOG OUT',
            'logout_title': 'SYSTEM LOGOUT',
            'sure': 'ARE YOU SURE?',
            'yes': 'YES',
            'no': 'NO',

            'tab_general': 'GENERAL',
            'tab_audio': 'AUDIO',
            'tab_graphics': 'GRAPHICS',
            'label_language': 'LANGUAGE',
            'label_theme': 'THEME',
            'label_master_vol': 'MASTER VOLUME',
            'label_music_vol': 'MUSIC',
            'label_sfx_vol': 'UI EFFECTS',
            'label_vfx': 'VFX INTENSITY',

            'val_lang_en': 'ENGLISH',
            'val_lang_ru': 'RUSSIAN',
            'val_theme_light': 'LIGHT',
            'val_theme_dark': 'DARK',

            'profile_title': 'OPERATOR PROFILE',
            'tag_creator': 'CREATOR',
            'tag_tester': 'BETA TESTER',
            'stat_matches': 'MATCHES',
            'stat_winrate': 'WINRATE',
            'stat_rank': 'RANK',
            'stat_virus': 'VIRUS',
            'stat_antivirus': 'ANTIVIRUS',
            'stat_win': 'Win: 99%',
            'stat_showcase': 'ACHIEVEMENTS SHOWCASE',

            'achievements_title': 'ACHIEVEMENTS',
            'extras_title': 'EXTRA MODULES',
            'extras_desc': 'Additional content unavailable.',

            'ach_creator_title': 'CREATOR',
            'ach_creator_desc': 'Project Architect.',
            'ach_tester_title': 'BETA TESTER',
            'ach_tester_desc': 'Pioneer of the System.',
            'ach_ghost_title': 'GHOST IN THE MACHINE',
            'ach_classified': '[DATA CLASSIFIED]',
            'ach_chaos_title': 'ARCHITECT OF CHAOS',
            'ach_chaos_desc': 'Play 1000 sessions as Virus.',
            'ach_pandemic_title': 'DIGITAL PANDEMIC',
            'ach_pandemic_desc': 'Win 100 times as Virus.',
            'ach_contact_title': 'FIRST CONTACT',
            'ach_contact_desc': 'Complete system initialization.',

            'rarity_iridium': 'IRIDIUM',
            'rarity_diamond': 'DIAMOND',
            'rarity_gold': 'GOLD',
            'rarity_silver': 'SILVER',
            'rarity_bronze': 'BRONZE',
            'btn_add_showcase': 'ADD TO SHOWCASE',
            'btn_in_showcase': 'IN SHOWCASE'
        },
        'ru': {
            'welcome': 'Добро пожаловать,',
            'start': 'НАЧАТЬ ИГРУ',
            'profile': 'ПРОФИЛЬ',
            'settings': 'НАСТРОЙКИ',
            'achievements': 'ДОСТИЖЕНИЯ',
            'extras': 'ДОПОЛНИТЕЛЬНО',

            'settings_title': 'НАСТРОЙКИ',
            'apply': 'ПРИМЕНИТЬ ИЗМЕНЕНИЯ',
            'reset': 'СБРОСИТЬ ПО УМОЛЧАНИЮ',
            'logout': 'ВЫЙТИ',
            'logout_title': 'ВЫХОД ИЗ СИСТЕМЫ',
            'sure': 'ВЫ УВЕРЕНЫ?',
            'yes': 'ДА',
            'no': 'НЕТ',

            'tab_general': 'ОБЩИЕ',
            'tab_audio': 'ЗВУК',
            'tab_graphics': 'ГРАФИКА',
            'label_language': 'ЯЗЫК',
            'label_theme': 'ТЕМА',
            'label_master_vol': 'ОБЩАЯ ГРОМКОСТЬ',
            'label_music_vol': 'МУЗЫКА',
            'label_sfx_vol': 'ЭФФЕКТЫ ИНТЕРФЕЙСА',
            'label_vfx': 'СИЛА ЭФФЕКТОВ',

            'val_lang_en': 'АНГЛИЙСКИЙ',
            'val_lang_ru': 'РУССКИЙ',
            'val_theme_light': 'СВЕТЛАЯ',
            'val_theme_dark': 'ТЁМНАЯ',

            'profile_title': 'ПРОФИЛЬ ОПЕРАТОРА',
            'tag_creator': 'СОЗДАТЕЛЬ',
            'tag_tester': 'БЕТА ТЕСТЕР',
            'stat_matches': 'МАТЧИ',
            'stat_winrate': 'ПОБЕДЫ',
            'stat_rank': 'РЕЙТИНГ',
            'stat_virus': 'ВИРУС',
            'stat_antivirus': 'АНТИВИРУС',
            'stat_win': 'Побед: 99%',
            'stat_showcase': 'СТЕНД ДОСТИЖЕНИЙ',

            'achievements_title': 'ДОСТИЖЕНИЯ',
            'extras_title': 'ДОПОЛНИТЕЛЬНЫЕ МОДУЛИ',
            'extras_desc': 'Дополнительный контент недоступен.',

            'ach_creator_title': 'СОЗДАТЕЛЬ',
            'ach_creator_desc': 'Архитектор проекта.',
            'ach_tester_title': 'БЕТА ТЕСТЕР',
            'ach_tester_desc': 'Первопроходец системы.',
            'ach_ghost_title': 'ПРИЗРАК В МАШИНЕ',
            'ach_classified': '[ДАННЫЕ ЗАСЕКРЕЧЕНЫ]',
            'ach_chaos_title': 'АРХИТЕКТОР ХАОСА',
            'ach_chaos_desc': 'Сыграйте 1000 матчей за Вируса.',
            'ach_pandemic_title': 'ЦИФРОВАЯ ПАНДЕМИЯ',
            'ach_pandemic_desc': 'Одержите 100 побед за Вируса.',
            'ach_contact_title': 'ПЕРВЫЙ КОНТАКТ',
            'ach_contact_desc': 'Успешно инициализируйте систему.',

            'rarity_iridium': 'ИРИДИЙ',
            'rarity_diamond': 'АЛМАЗ',
            'rarity_gold': 'ЗОЛОТО',
            'rarity_silver': 'СЕРЕБРО',
            'rarity_bronze': 'БРОНЗА',
            'btn_add_showcase': 'НА ВИТРИНУ',
            'btn_in_showcase': 'НА ВИТРИНЕ'
        }
    };

    function updateSettingsUI() {
        const t = translations[currentLang];

        const langDisplay = document.getElementById("lang-display");
        if (langDisplay) {
            langDisplay.textContent = langs[pendingLangIndex] === 'en' ? t.val_lang_en : t.val_lang_ru;
        }

        const themeDisplay = document.getElementById("theme-display");
        if (themeDisplay) {
            themeDisplay.textContent = themes[pendingThemeIndex] === 'light' ? t.val_theme_light : t.val_theme_dark;
        }
    }

    function applyLanguage() {
        const t = translations[currentLang];

        const setText = (selector, key) => {
            const el = document.querySelector(selector);
            if (el && t[key]) el.textContent = t[key];
        };

        const setAllText = (selector, key) => {
            document.querySelectorAll(selector).forEach(el => {
                if (t[key]) el.textContent = t[key];
            });
        };

        setText('.lang-welcome', 'welcome');
        setText('.lang-start', 'start');
        setText('.lang-profile', 'profile');
        setText('.lang-settings', 'settings');
        setText('.lang-achievements', 'achievements');
        setText('.lang-extras', 'extras');

        setText('.lang-settings-title', 'settings_title');
        setText('.lang-apply', 'apply');
        setText('.lang-reset', 'reset');
        setText('.lang-logout', 'logout');

        setText('.lang-logout-title', 'logout_title');
        setText('.lang-sure', 'sure');
        setText('.lang-yes', 'yes');
        setText('.lang-no', 'no');

        setText('.lang-tab-general', 'tab_general');
        setText('.lang-tab-audio', 'tab_audio');
        setText('.lang-tab-graphics', 'tab_graphics');
        setText('.lang-label-language', 'label_language');
        setText('.lang-label-theme', 'label_theme');
        setText('.lang-label-master-vol', 'label_master_vol');
        setText('.lang-label-music-vol', 'label_music_vol');
        setText('.lang-label-sfx-vol', 'label_sfx_vol');
        setText('.lang-label-vfx', 'label_vfx');

        setText('.lang-profile-title', 'profile_title');
        setText('.lang-tag-creator', 'tag_creator');
        setText('.lang-tag-tester', 'tag_tester');
        setText('.lang-stat-matches', 'stat_matches');
        setText('.lang-stat-winrate', 'stat_winrate');
        setText('.lang-stat-rank', 'stat_rank');
        setText('.lang-stat-virus', 'stat_virus');
        setText('.lang-stat-antivirus', 'stat_antivirus');
        setAllText('.lang-stat-win', 'stat_win');
        setText('.lang-stat-showcase', 'stat_showcase');

        setText('.lang-achievements-title', 'achievements_title');
        setText('.lang-extras-title', 'extras_title');
        setText('.lang-extras-desc', 'extras_desc');

        renderShowcase();
        renderAchievements();
    }

    document.getElementById("lang-prev")?.addEventListener('click', () => {
        pendingLangIndex = (pendingLangIndex - 1 + langs.length) % langs.length;
        updateSettingsUI();
    });
    document.getElementById("lang-next")?.addEventListener('click', () => {
        pendingLangIndex = (pendingLangIndex + 1) % langs.length;
        updateSettingsUI();
    });

    document.getElementById("theme-prev")?.addEventListener('click', () => {
        pendingThemeIndex = (pendingThemeIndex - 1 + themes.length) % themes.length;
        updateSettingsUI();
    });
    document.getElementById("theme-next")?.addEventListener('click', () => {
        pendingThemeIndex = (pendingThemeIndex + 1) % themes.length;
        updateSettingsUI();
    });

    document.getElementById("btn-reset-settings")?.addEventListener('click', () => {
        pendingLangIndex = 0;
        pendingThemeIndex = 0;
        ['master', 'music', 'sfx'].forEach(type => {
            const slider = document.getElementById(`vol-${type}`);
            const display = document.getElementById(`val-${type}`);
            if (slider && display) {
                const defaultVal = defaultVolumes[type];
                slider.value = defaultVal;
                display.textContent = `${defaultVal}%`;
            }
        });
        updateSettingsUI();
    });

    const btnApplySettings = document.getElementById("btn-apply-settings");
    if (btnApplySettings) {
        btnApplySettings.addEventListener('click', () => {
            const body = document.body;
            const settingsModal = document.getElementById('modal-settings');

            body.classList.add('glitch-active');

            currentLang = langs[pendingLangIndex];
            currentTheme = themes[pendingThemeIndex];

            localStorage.setItem('denial_lang', currentLang);
            localStorage.setItem('denial_theme', currentTheme);

            ['master', 'music', 'sfx'].forEach(type => {
                const slider = document.getElementById(`vol-${type}`);
                if (slider) {
                    savedVolumes[type] = slider.value;
                    localStorage.setItem(`denial_vol_${type}`, slider.value);
                }
            });

            applyTheme();
            applyLanguage();
            updateSettingsUI();

            setTimeout(() => {
                body.classList.remove('glitch-active');
                if (settingsModal) settingsModal.hidden = true;
            }, 600);
        });
    }

    // Инициализация при старте
    applyTheme();
    syncVolumeSliders();
    applyLanguage();
    updateSettingsUI();
});
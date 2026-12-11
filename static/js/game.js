function detectGameLanguage() {
    let savedLanguage = localStorage.getItem('denial_lang');
    if (!savedLanguage) savedLanguage = localStorage.getItem('language');
    if (!savedLanguage) savedLanguage = localStorage.getItem('lang');
    if (!savedLanguage) savedLanguage = localStorage.getItem('selectedLanguage');
    if (!savedLanguage) savedLanguage = localStorage.getItem('app_lang');
    if (!savedLanguage) savedLanguage = localStorage.getItem('i18n_lang');
    if (!savedLanguage) savedLanguage = 'ru';

    const normalizedLanguage = savedLanguage.toLowerCase();
    if (normalizedLanguage.startsWith('en')) {
        return 'en';
    }
    return 'ru';
}

const GAME_LANG = detectGameLanguage();
const IS_EN = GAME_LANG === 'en';

function tr(russianText, englishText) {
    if (IS_EN) {
        return englishText;
    }
    return russianText;
}

function makeFile(id, name, type, sizeKb, date, opts = {}) {
    let sizeClass = 'small';
    if (sizeKb >= 10240) {
        sizeClass = 'large';
    } else if (sizeKb >= 1024) {
        sizeClass = 'medium';
    }

    let infectReward = 2;
    let cleanReward = 4;
    let cpuImpact = 2;

    if (sizeClass === 'large') {
        infectReward = 16;
        cleanReward = 16;
        cpuImpact = 9;
    } else if (sizeClass === 'medium') {
        infectReward = 6;
        cleanReward = 6;
        cpuImpact = 5;
    }
    return {
        id,
        name,
        kind: 'file',
        type,
        sizeKb,
        sizeClass,
        infectReward,
        cleanReward,
        cpuImpact,
        date,
        isSystem: Boolean(opts.isSystem),
        content: opts.content || '',
        infected: false,
        detected: false,
        quarantined: false,
        immuneUntil: 0
    };
}

function makeFolder(id, name, date, children = []) {
    return { id, name, kind: 'folder', type: tr('Папка с файлами', 'File folder'), date, children };
}

function pickRandomSubset(arr, minCount, maxCount) {
    const copy = [...arr].sort(() => 0.5 - Math.random());
    const count = minCount + Math.floor(Math.random() * (maxCount - minCount + 1));
    return copy.slice(0, Math.min(count, copy.length));
}

function buildRandomExtraUserFolders(profileId) {
    const pools = {
        designer: [
            makeFolder('rnd_d1', 'Брендбук_кофейня', '04.12.2026 16:20', [
                makeFile('rf_d1', 'menu_layout_v2.psd', 'Файл Photoshop', 14200, '04.12.2026 16:15'),
                makeFile('rf_d2', 'cups_mockup.png', 'Изображение PNG', 3100, '04.12.2026 15:40')
            ]),
            makeFolder('rnd_d2', 'Шрифты_кряк', '03.12.2026 21:10', [
                makeFile('rf_d3', 'Cyrillic_Pro_Pack.zip', 'Сжатая ZIP-папка', 8600, '03.12.2026 21:05'),
                makeFile('rf_d4', 'install_fonts.bat', 'Пакетный файл', 14, '03.12.2026 21:10')
            ]),
            makeFolder('rnd_d3', 'Правки_срочно', '06.12.2026 09:05', [
                makeFile('rf_d5', 'banner_final_FINAL.fig', 'Проект Figma', 5800, '06.12.2026 09:02'),
                makeFile('rf_d6', 'комменты_клиента.txt', 'Текстовый документ', 6, '06.12.2026 08:55', { content: 'Сделайте кнопку ещё заметнее и шрифт крупнее!' })
            ]),
            makeFolder('rnd_d4', 'Иконки_проект', '02.12.2026 18:30', [
                makeFile('rf_d7', 'icons_sheet_4x3.png', 'Изображение PNG', 1940, '02.12.2026 18:25'),
                makeFile('rf_d8', 'palette_export.ase', 'Файл палитры', 48, '02.12.2026 18:20')
            ]),
            makeFolder('rnd_d5', 'Архив_2025', '11.11.2025 12:00', [
                makeFile('rf_d9', 'portfolio_old.pdf', 'Документ PDF', 11400, '11.11.2025 11:50')
            ]),
            makeFolder('rnd_d6', 'Плагины_Figma', '01.12.2026 14:40', [
                makeFile('rf_d10', 'auto_grid_helper.js', 'Сценарий JS', 124, '01.12.2026 14:40')
            ])
        ],
    };
    return pickRandomSubset(pools[profileId] || pools.designer, 3, 5);
}

function buildSystemDiskFolders(userDir, extraPrograms = [], extraGames = []) {
    return [
        makeFolder('c_games', 'Games', '01.04.2026 16:14', [
            makeFolder('gm_chess', 'Classic_Chess', '12.02.2026 14:00', [
                makeFile('gm_ch_exe', 'chess_engine.exe', 'Приложение', 4200, '12.02.2026 14:00'),
                makeFile('gm_ch_dat', 'openings_book.bin', 'Файл BIN', 840, '12.02.2026 14:00')
            ]),
            ...extraGames
        ]),
        makeFolder('c_inetpub', 'inetpub', '13.09.2025 21:09', [
            makeFolder('inet_logs', 'logs', '13.09.2025 21:09', [
                makeFile('inet_l1', 'w3svc_access.log', 'Текстовый документ', 64, '04.12.2026 19:20', { content: '127.0.0.1 GET /status 200 OK' })
            ]),
            makeFolder('inet_www', 'wwwroot', '13.09.2025 21:09', [
                makeFile('inet_w1', 'iisstart.htm', 'Документ HTML', 12, '13.09.2025 21:09')
            ])
        ]),
        makeFolder('c_intel', 'Intel', '03.12.2026 10:22', [
            makeFolder('int_logs', 'Logs', '03.12.2026 10:22', [
                makeFile('int_1', 'IntelChipset.log', 'Текстовый документ', 148, '03.12.2026 10:22', { isSystem: true }),
                makeFile('int_2', 'igfx_driver_setup.log', 'Текстовый документ', 92, '03.12.2026 10:22', { isSystem: true })
            ]),
            makeFolder('int_drv', 'Wireless_Drivers', '14.10.2026 10:52', [
                makeFile('int_w1', 'Netwtw10.sys', 'Системный файл', 6420, '14.10.2026 10:52', { isSystem: true })
            ])
        ]),
        makeFolder('c_perf', 'PerfLogs', '07.12.2019 12:14', [
            makeFolder('perf_admin', 'Admin', '06.12.2026 08:30', [
                makeFile('perf_1', 'cpu_metrics_2026.csv', 'Файл CSV', 180, '06.12.2026 08:30'),
                makeFile('perf_2', 'disk_io_trace.blg', 'Журнал счётчиков', 1420, '05.12.2026 22:10')
            ])
        ]),
        makeFolder('c_pf', 'Program Files', '15.11.2026 13:56', [
            makeFolder('pf_bonjour', 'Bonjour', '05.10.2023 15:51', [
                makeFile('pf_bn1', 'mDNSResponder.exe', 'Приложение', 460, '05.10.2023 15:51', { isSystem: true })
            ]),
            makeFolder('pf_common', 'Common Files', '12.09.2026 19:57', [
                makeFolder('cf_apple', 'Apple', '05.10.2023 15:52', [
                    makeFile('cf_ap1', 'AppleApplicationSupport.dll', 'Расширение приложения', 1240, '05.10.2023 15:52')
                ]),
                makeFolder('cf_services', 'Services', '07.12.2019 12:14', [
                    makeFile('cf_sv1', 'verisign.bmp', 'Изображение BMP', 18, '07.12.2019 12:14')
                ]),
                makeFolder('cf_system', 'System', '12.09.2026 19:57', [
                    makeFolder('cfs_ado', 'ado', '14.09.2025 10:10', [
                        makeFile('cfs_a1', 'msado15.dll', 'Расширение приложения', 1180, '14.09.2025 10:10', { isSystem: true })
                    ]),
                    makeFolder('cfs_oledb', 'Ole DB', '14.09.2025 10:10', [
                        makeFile('cfs_o1', 'oledb32.dll', 'Расширение приложения', 960, '14.09.2025 10:10', { isSystem: true })
                    ]),
                    makeFile('cfs_ie', 'iediagcmd.exe', 'Приложение', 86, '12.09.2026 19:57', { isSystem: true }),
                    makeFile('cfs_w1', 'wab32.dll', 'Расширение приложения', 872, '13.09.2025 08:45', { isSystem: true }),
                    makeFile('cfs_w2', 'wab32res.dll', 'Расширение приложения', 942, '13.09.2025 08:45', { isSystem: true })
                ])
            ]),
            makeFolder('pf_cpuid', 'CPUID', '12.09.2026 19:57', [
                makeFile('pf_cp1', 'cpuz_x64.exe', 'Приложение', 2890, '12.09.2026 19:57')
            ]),
            makeFolder('pf_git', 'Git', '06.02.2026 17:35', [
                makeFile('pf_gt1', 'git-bash.exe', 'Приложение', 1320, '06.02.2026 17:35'),
                makeFile('pf_gt2', 'gitconfig.ini', 'Параметры конфигурации', 8, '06.02.2026 17:35')
            ]),
            makeFolder('pf_google', 'Google', '12.09.2022 13:33', [
                makeFolder('pf_chrome', 'Chrome', '02.12.2026 11:00', [
                    makeFile('pf_ch1', 'chrome.exe', 'Приложение', 3450, '02.12.2026 11:00'),
                    makeFile('pf_ch2', 'chrome_elf.dll', 'Расширение приложения', 1120, '02.12.2026 11:00')
                ])
            ]),
            makeFolder('pf_guard', 'Denial Guard', '01.12.2026 11:00', [
                makeFile('pf_av_exe', 'DenialGuardSvc.exe', 'Приложение', 6400, '01.12.2026 11:00', { isSystem: true }),
                makeFile('pf_av_db', 'signatures_v7.db', 'База данных', 14200, '06.12.2026 07:30', { isSystem: true })
            ]),
            makeFolder('pf_oracle', 'Oracle', '12.07.2026 23:04', [
                makeFile('pf_or1', 'VirtualBox.exe', 'Приложение', 11800, '12.07.2026 23:04')
            ]),
            makeFolder('pf_qvpn', 'Quattro VPN', '15.11.2026 13:57', [
                makeFile('pf_qv1', 'qvpn_client.exe', 'Приложение', 5120, '15.11.2026 13:57'),
                makeFile('pf_qv2', 'tunnel_driver.sys', 'Системный файл', 620, '15.11.2026 13:57', { isSystem: true })
            ]),
            makeFolder('pf_wifi', 'WiFi&BT driver', '14.10.2026 10:52', [
                makeFile('pf_wf1', 'RtkBtManServ.exe', 'Приложение', 698, '14.10.2026 10:52', { isSystem: true })
            ]),
            makeFolder('pf_ps', 'PowerShell', '07.12.2019 12:31', [
                makeFile('pf_ps1', 'powershell.exe', 'Приложение', 520, '07.12.2019 12:31', { isSystem: true })
            ]),
            ...extraPrograms
        ]),
        makeFolder('c_pf86', 'Program Files (x86)', '22.11.2026 12:41', [
            makeFolder('pf86_radmin', 'Radmin VPN', '12.10.2026 11:13', [
                makeFile('pf86_rv1', 'RvControlSvc.exe', 'Приложение', 2940, '12.10.2026 11:13')
            ]),
            makeFolder('pf86_usb', 'USB Disk Security', '09.03.2024 19:14', [
                makeFile('pf86_us1', 'USBGuard.exe', 'Приложение', 1840, '09.03.2024 19:14')
            ]),
            makeFolder('pf86_dotnet', 'Microsoft.NET', '09.03.2024 19:05', [
                makeFile('pf86_dn1', 'mscorlib.dll', 'Расширение приложения', 5320, '09.03.2024 19:05', { isSystem: true })
            ]),
            makeFolder('pf86_media', 'Media Player', '14.09.2025 10:10', [
                makeFile('pf86_mp1', 'wmplayer.exe', 'Приложение', 1640, '14.09.2025 10:10')
            ])
        ]),
        makeFolder('c_win', 'DenialOS', '27.11.2026 10:48', [
            makeFolder('win_boot', 'Boot', '13.09.2025 21:09', [
                makeFile('sys_bcd', 'BCD.log', 'Текстовый документ', 28, '06.12.2026 08:01', { isSystem: true, content: 'Denial OS Boot Loader v4.04 — OK' }),
                makeFile('sys_efi', 'bootmgfw.efi', 'Системный файл', 1540, '13.09.2025 21:09', { isSystem: true })
            ]),
            makeFolder('win_cursors', 'Cursors', '07.12.2019 12:14', [
                makeFile('sys_cur1', 'aero_arrow.cur', 'Курсор', 6, '07.12.2019 12:14', { isSystem: true }),
                makeFile('sys_cur2', 'aero_busy.ani', 'Анимированный курсор', 24, '07.12.2019 12:14', { isSystem: true })
            ]),
            makeFolder('win_diag', 'Diagnostics', '14.09.2025 10:10', [
                makeFile('diag_1', 'event_trace.etl', 'Журнал событий', 4200, '06.12.2026 08:15', { isSystem: true }),
                makeFile('diag_2', 'DiagTrack_cache.dat', 'Файл DAT', 860, '05.12.2026 19:00')
            ]),
            makeFolder('win_fonts', 'Fonts', '12.09.2026 19:57', [
                makeFile('sys_f1', 'segoeui.ttf', 'Шрифт TrueType', 940, '07.12.2019 12:14', { isSystem: true }),
                makeFile('sys_f2', 'consola.ttf', 'Шрифт TrueType', 482, '07.12.2019 12:14', { isSystem: true }),
                makeFile('sys_f3', 'Montserrat_Custom.otf', 'Шрифт OpenType', 320, '05.12.2026 19:14')
            ]),
            makeFolder('win_logs', 'Logs', '23.11.2026 20:10', [
                makeFile('log_cbs', 'CBS_update.log', 'Текстовый документ', 1420, '23.11.2026 20:10', { content: 'Package update applied successfully.' }),
                makeFile('log_dism', 'dism_check.log', 'Текстовый документ', 310, '20.11.2026 11:40')
            ]),
            makeFolder('win_minidump', 'Minidump', '23.11.2026 21:50', [
                makeFile('dmp_1', '112326-crash-01.dmp', 'Файл дампа', 12400, '23.11.2026 21:50')
            ]),
            makeFolder('win_sys32', 'System32', '03.12.2026 10:26', [
                makeFile('sys_ntos', 'ntoskrnl.exe', 'Приложение', 11420, '14.09.2025 10:10', { isSystem: true }),
                makeFile('sys_kern', 'kernel32.dll', 'Расширение приложения', 784, '14.09.2025 10:10', { isSystem: true }),
                makeFile('sys_svc', 'svchost.exe', 'Приложение', 64, '14.09.2025 10:10', { isSystem: true }),
                makeFile('sys_dwm', 'dwm.exe', 'Приложение', 142, '14.09.2025 10:10', { isSystem: true }),
                makeFile('sys_net', 'netcfg_helper.dll', 'Расширение приложения', 1640, '03.12.2026 09:12', { isSystem: true })
            ]),
            makeFolder('win_syswow', 'SysWOW64', '30.09.2026 21:21', [
                makeFile('sys_w32', 'ntdll_wow.dll', 'Расширение приложения', 1920, '30.09.2026 21:21', { isSystem: true }),
                makeFile('sys_cmd', 'cmd.exe', 'Приложение', 284, '30.09.2026 21:21', { isSystem: true })
            ]),
            makeFolder('win_tasks', 'Tasks', '22.11.2026 12:41', [
                makeFile('tsk_1', 'AutoUpdate_Task.xml', 'Файл XML', 14, '22.11.2026 12:41'),
                makeFile('tsk_2', 'Telemetry_Daily.xml', 'Файл XML', 19, '22.11.2026 12:41')
            ]),
            makeFolder('win_temp', 'Temp', '06.12.2026 18:59', [
                makeFile('tmp_1', 'cab_8821_0.tmp', 'Файл TMP', 410, '06.12.2026 09:42'),
                makeFile('tmp_2', 'updater_cache.dat', 'Файл DAT', 2380, '06.12.2026 09:48'),
                makeFile('tmp_3', 'telemetry_dump.log', 'Текстовый документ', 112, '06.12.2026 09:50', { content: 'Session telemetry initialized. No critical errors.' })
            ]),
            makeFolder('win_winsxs', 'WinSxS', '23.11.2026 20:13', [
                makeFile('sxs_1', 'manifest_backup.cat', 'Каталог безопасности', 4850, '23.11.2026 20:13', { isSystem: true })
            ]),
            makeFile('win_exp', 'explorer.exe', 'Приложение', 5947, '18.10.2025 11:07', { isSystem: true }),
            makeFile('win_note', 'notepad.exe', 'Приложение', 196, '13.09.2025 08:48', { isSystem: true }),
            makeFile('win_reg', 'regedit.exe', 'Приложение', 362, '13.09.2025 08:45', { isSystem: true }),
            makeFile('win_bootst', 'bootstat.dat', 'Файл DAT', 66, '06.12.2026 18:34', { isSystem: true }),
            makeFile('win_dpinst', 'DPINST.LOG', 'Текстовый документ', 7, '14.10.2026 10:52', { content: 'INFO: Driver package installation finished.' })
        ]),
        makeFolder('c_users', 'Пользователи', '12.09.2022 09:40', [
            makeFolder('u_home', userDir, '06.12.2026 10:15', [
                makeFolder('u_cache', '.cache', '31.03.2026 23:56', [
                    makeFile('uc_1', 'font_index.cache', 'Файл CACHE', 640, '31.03.2026 23:56'),
                    makeFile('uc_2', 'shader_blob.bin', 'Файл BIN', 3120, '04.12.2026 20:10')
                ]),
                makeFolder('u_ssh', '.ssh', '13.02.2026 19:30', [
                    makeFile('ussh_1', 'known_hosts', 'Файл', 4, '13.02.2026 19:30', { content: 'github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5...' })
                ]),
                makeFolder('u_vbox', '.VirtualBox', '12.10.2026 11:15', [
                    makeFile('uvb_1', 'selectorwindow.log', 'Текстовый документ', 2, '12.10.2026 11:16'),
                    makeFile('uvb_2', 'VBoxSVC.log', 'Текстовый документ', 61, '13.07.2026 07:10'),
                    makeFile('uvb_3', 'VirtualBox.xml', 'Файл XML', 3, '12.10.2026 11:15')
                ]),
                makeFolder('u_appdata', 'AppData', '05.12.2026 16:00', [
                    makeFolder('u_local', 'Local', '05.12.2026 16:00', [
                        makeFile('ual_1', 'IconCache.db', 'База данных', 4620, '06.12.2026 08:10'),
                        makeFile('ual_2', 'CrashDumps_index.dat', 'Файл DAT', 920, '04.12.2026 21:00')
                    ]),
                    makeFolder('u_roam', 'Roaming', '05.12.2026 16:00', [
                        makeFile('uar_1', 'user_profile_sync.json', 'Файл JSON', 42, '05.12.2026 16:00')
                    ])
                ]),
                makeFolder('u_onedrive', 'OneDrive', '12.09.2022 09:28', [
                    makeFile('uod_1', 'Облачные_заметки.docx', 'Документ Word', 184, '02.12.2026 14:20')
                ]),
                makeFolder('u_openvpn', 'OpenVPN', '22.12.2022 16:19', [
                    makeFile('uov_1', 'client_work.ovpn', 'Конфигурация VPN', 6, '22.12.2022 16:19')
                ]),
                makeFolder('u_saved', 'Сохраненные игры', '12.09.2022 09:22', [
                    makeFile('usg_1', 'autosave_slot0.sav', 'Файл сохранения', 1280, '01.12.2026 23:00')
                ]),
                makeFile('u_bash', '.bash_history', 'Текстовый документ', 4, '10.10.2026 11:16', { content: 'git status\\ngit pull origin master\\npython main.py' }),
                makeFile('u_git', '.gitconfig', 'Файл GITCONFIG', 1, '13.02.2026 19:37', { content: '[user]\\n  name = Operator' })
            ])
        ])
    ];
}

function buildDesignerFS() {
    const abobeFolder = makeFolder('pf_abobe', 'Abobe Studio', '02.12.2026 13:00', [
        makeFile('ab_exe', 'AbobeStudio.exe', 'Приложение', 18500, '02.12.2026 13:00'),
        makeFile('ab_plg', 'color_lut_plugin.dll', 'Расширение приложения', 2450, '04.12.2026 17:12'),
        makeFile('ab_br', 'brushes_2026.abr', 'Набор кистей', 6800, '01.12.2026 10:00')
    ]);
    return makeFolder('root', 'Этот компьютер', '06.12.2026', [
        makeFolder('desktop', 'Рабочий стол', '06.12.2026 09:40', [
            makeFile('d_note', 'Правки_заказчика.txt', 'Текстовый документ', 4, '06.12.2026 09:15', {
                content: '1. Сделать логотип чуть мягче по цвету\\n2. Выгрузить иконки в PNG без фона\\n3. Отправить архив до пятницы 18:00'
            }),
            makeFile('d_brief', 'ТЗ_Кофейня_2026.docx', 'Документ Word', 124, '05.12.2026 18:20', {
                content: 'Брендбук кофейни: пастельные тона, скруглённые формы, уютный стиль.'
            })
        ]),
        makeFolder('docs', 'Документы', '05.12.2026 19:10', [
            makeFolder('d_makets', 'Макеты_финал_2', '05.12.2026 21:00', [
                makeFile('d_logo', 'Логотип_финал_v3.psd', 'Файл Photoshop', 18400, '05.12.2026 20:45'),
                makeFile('d_banner', 'Баннер_главная.fig', 'Проект Figma', 6200, '05.12.2026 19:30'),
                makeFile('d_pal', 'Палитра_цветов.txt', 'Текстовый документ', 2, '04.12.2026 14:10', {
                    content: '#FCE7F3 — розовый\\n#E0E7FF — лавандовый\\n#DCFCE7 — мятный'
                })
            ]),
            makeFolder('d_refs', 'Референсы_2026', '03.12.2026 12:00', [
                makeFile('d_mood', 'Мудборд_осень.png', 'Изображение PNG', 2450, '03.12.2026 11:50'),
                makeFile('d_ui', 'UI_кит_пример.png', 'Изображение PNG', 1820, '02.12.2026 16:40')
            ]),
            makeFolder('d_contracts', 'Договоры', '18.11.2026 14:00', [
                makeFile('d_dog', 'Акт_выполненных_работ.pdf', 'Документ PDF', 480, '18.11.2026 14:00'),
                makeFile('d_inv', 'Счет_декабрь_2026.xlsx', 'Лист Excel', 62, '04.12.2026 11:20')
            ]),
            makeFolder('d_study', 'Курсы_UX', '25.11.2026 19:00', [
                makeFile('d_lec1', 'Типографика_конспект.docx', 'Документ Word', 95, '25.11.2026 19:00')
            ]),
            ...buildRandomExtraUserFolders('designer')
        ]),
        makeFolder('downloads', 'Загрузки', '06.12.2026 10:02', [
            makeFile('d_fonts', 'Fonts_Bundle_2026_Setup.exe', 'Приложение', 8400, '06.12.2026 09:55'),
            makeFile('d_patch', 'plugin_activator.bat', 'Пакетный файл', 18, '06.12.2026 09:58'),
            makeFile('d_arch', 'Cozy_Textures_Pack.zip', 'Сжатая ZIP-папка', 15200, '05.12.2026 23:14'),
            makeFile('d_ico', 'Icons_Essential_v2.zip', 'Сжатая ZIP-папка', 4410, '04.12.2026 12:55')
        ]),
        makeFolder('images', 'Изображения', '04.12.2026 17:30', [
            makeFile('d_cat', 'Котик_на_обои.jpg', 'Изображение JPEG', 940, '01.12.2026 10:15'),
            makeFile('d_shot', 'Скриншот_презентации.png', 'Изображение PNG', 620, '04.12.2026 17:28'),
            makeFile('d_mock', 'Визитка_рендер.png', 'Изображение PNG', 3180, '05.12.2026 15:40')
        ]),
        makeFolder('video', 'Видео', '16.01.2026 16:16', [
            makeFile('d_vid', 'Анимация_лого_экспорт.mp4', 'Файл MP4', 24600, '04.12.2026 22:10'),
            makeFile('d_reel', 'Шоурил_черновик.mp4', 'Файл MP4', 16400, '28.11.2026 19:00')
        ]),
        makeFolder('music', 'Музыка', '20.11.2026 22:00', [
            makeFile('d_lofi', 'LoFi_для_верстки.mp3', 'Аудио MP3', 5400, '20.11.2026 21:55'),
            makeFile('d_amb', 'Rain_Cafe_Ambient.mp3', 'Аудио MP3', 7200, '18.11.2026 20:10')
        ]),
        makeFolder('disk_c', 'Локальный диск (C:)', '06.12.2026 08:00', buildSystemDiskFolders('Alina', [abobeFolder]))
    ]);
}

function buildInitialRecycleBin(userFolderName) {
    const base = `C:\\Users\\${userFolderName}\\`;
    return [
        { id: 'rb_1', name: 'old_mockup_draft.png', origin: base + 'Desktop', deletedAt: '04.12.2026 18:22', sizeKb: 3401, type: 'Файл "PNG"' },
        { id: 'rb_2', name: 'All_in_One_x64.zip', origin: base + 'Downloads', deletedAt: '03.12.2026 11:16', sizeKb: 27210, type: 'Сжатая ZIP-папка' },
        { id: 'rb_3', name: 'backup_2025.rar', origin: base + 'Documents', deletedAt: '02.12.2026 10:38', sizeKb: 6168, type: 'Файл "RAR"' },
        { id: 'rb_4', name: 'temp_notes_copy.docx', origin: base + 'Documents', deletedAt: '01.12.2026 13:00', sizeKb: 38, type: 'Документ Word' },
        { id: 'rb_5', name: 'screen_rec_01.mp4', origin: base + 'Videos', deletedAt: '29.11.2026 21:14', sizeKb: 136536, type: 'Файл "MP4"' },
        { id: 'rb_6', name: 'Icons_Pack_v1.zip', origin: base + 'Downloads', deletedAt: '28.11.2026 10:39', sizeKb: 8198, type: 'Сжатая ZIP-папка' }
    ];
}

const PROFILES = {
    designer: {
        id: 'designer',
        name: tr('Девушка-дизайнер', 'Designer Girl'),
        userDir: 'Alina',
        theme: 'cozy',
        diskUsedPct: 78,
        diskMeta: tr('24,2 ГБ свободно из 111 ГБ', '24.2 GB free of 111 GB'),
        buildFS: buildDesignerFS,
        shortcuts: [
            { id: 'pc', label: tr('Этот компьютер', 'This PC'), icon: 'pc', fallback: '🖥️', action: 'explorer', path: 'root' },
            { id: 'bin', label: tr('Корзина', 'Recycle Bin'), icon: 'bin', fallback: '🗑️', action: 'bin' },
            { id: 'antivirus', label: 'Denial Guard', icon: 'antivirus', fallback: '🛡️', action: 'antivirus' },
            { id: 'taskmgr', label: tr('Диспетчер задач', 'Task Manager'), icon: 'taskmgr', fallback: '📊', action: 'taskmgr' },
            { id: 'settings', label: tr('Параметры', 'Settings'), icon: 'settings', fallback: '⚙️', action: 'settings' },
            { id: 'usb', label: 'USB_CORE', icon: 'usb', fallback: '💾', action: 'usb' },
            { id: 'browser', label: tr('Браузер', 'Browser'), icon: 'browser', fallback: '🌐', action: 'browser' },
            { id: 'paint', label: 'Paint', icon: 'paint', fallback: '🎨', action: 'paint' },
            { id: 'abobe', label: tr('Абобе Студио', 'Abobe Studio'), icon: 'paint', fallback: '🖌️', action: 'abobe' },
            { id: 'figma', label: 'Figma', icon: 'code', fallback: '📐', action: 'figma' },
            { id: 'notes', label: tr('Правки_заказчика.txt', 'Client_Edits.txt'), icon: 'notes', fallback: '📝', action: 'notepad', fileId: 'd_note' },
            { id: 'makets', label: tr('Макеты_финал_2', 'Final_Mockups_2'), icon: 'folder', fallback: '📁', action: 'explorer', path: 'root/docs/d_makets' }
        ]
    }
};

const VIRUS_SKILL_TREE = [
    {
        id: 'junk', label: 'Мусор и ЦП',
        nodes: [
            { id: 'v_small_junk', icon: '🗑️', name: 'Малый мусор', desc: 'Ур.1 (+1% ЦП) → Ур.2 (+2% ЦП) → Ур.3 (+3% ЦП). Выбор папки и имени маскировки.', levels: [0, 12, 22], useCost: 1, cdSec: 2, startUnlocked: true },
            { id: 'v_microvirus', icon: '🦠', name: 'Микровирус', desc: 'Ур. 2 мини-игра + выбор папки и имени (+3% / +4% / +5% ЦП, плодит мусор).', requires: 'v_small_junk', levels: [30, 24, 34], useCost: 16, cdSec: 15, mgTier: 2 },
            { id: 'v_core_gen', icon: '⚙️', name: 'Ядро-Генератор', desc: 'Ур. 4 комбо-игра (+6% ЦП). Автономно плодит малый мусор каждые 15 сек.', requires: 'v_microvirus', levels: [50, 40], useCost: 24, cdSec: 30, mgTier: 4 },
            { id: 'v_cpu_spike', icon: '🔥', name: 'Разгон ЦП (+20%)', desc: 'Дорогая ульта с долгим откатом (60с): даёт мощный всплеск +20% нагрузки ЦП на 25 секунд!', requires: 'v_core_gen', levels: [45], useCost: 35, cdSec: 60 }
        ]
    },
    {
        id: 'stealth', label: 'Маскировка',
        nodes: [
            { id: 'v_false_sig', icon: '🎭', name: 'Ложная сигнатура', desc: 'Пассив: 15% / 25% / 35% шанс обмануть сканер Антивируса.', levels: [0, 14, 24], passive: true, startUnlocked: true },
            { id: 'v_hide_tm', icon: '👁️', name: 'Скрытие процесса', desc: 'Прячет вредоносный процесс в Диспетчере (контрится Глубоким следом 2 ур.).', requires: 'v_false_sig', levels: [20, 20], useCost: 10, cdSec: 20 },
            { id: 'v_ghost', icon: '👻', name: 'Призрачный протокол', desc: 'Ур. 4 комбо-игра. Полная невидимость всех заражений на 30 сек (перебивает радары).', requires: 'v_hide_tm', levels: [40], useCost: 20, cdSec: 60, mgTier: 4 }
        ]
    },
    {
        id: 'sabotage', label: 'Саботаж UI',
        nodes: [
            { id: 'v_popup', icon: '📢', name: 'Рекламный спам', desc: 'Засыпает экран Антивируса баннерами (Ур.1: 3 / Ур.2: 5 / Ур.3: 7 шт.) — не исчезают сами!', levels: [0, 15, 25], useCost: 6, cdSec: 20, startUnlocked: true },
            { id: 'v_dropper', icon: '📦', name: 'Дроппер на стол', desc: 'Ставит мусорные программы (Minecraft, Casino, Amigo) прямо на рабочий стол (+2–3% ЦП).', requires: 'v_popup', levels: [14, 22], useCost: 8, cdSec: 18 },
            { id: 'v_jam', icon: '⚡', name: 'Сбой системы', desc: 'Жёсткая тряска, RGB-глитчи (8 / 12 / 16с) + тихо ставит 1 мусорную программу на стол.', requires: 'v_dropper', levels: [20, 22, 30], useCost: 10, cdSec: 25 },
            { id: 'v_crash', icon: '💥', name: 'Тотальный сбой', desc: 'Закрывает Диспетчер, врубает тряску + глитчи, заваливает экран 12 баннерами и ставит 2 программы!', requires: 'v_jam', levels: [25, 35], useCost: 20, cdSec: 30 }
        ]
    },
    {
        id: 'quarantine', label: 'Карантин',
        nodes: [
            { id: 'v_leak', icon: '🔓', name: 'Утечка', desc: 'Ур. 3 мини-игра. Выпускает 1 (Ур.2: до 2) файлов из Карантина обратно в систему.', levels: [0, 22], useCost: 10, cdSec: 15, mgTier: 3, startUnlocked: true },
            { id: 'v_gate_lock', icon: '🚫', name: 'Блокировка шлюза', desc: 'Ур. 3 мини-игра. Запрещает класть угрозы в Карантин на 15 / 22 сек.', requires: 'v_leak', levels: [30, 28], useCost: 16, cdSec: 35, mgTier: 3 }
        ]
    }
];

const AV_SKILL_TREE = [
    {
        id: 'tm', label: 'Диспетчер и ЦП',
        nodes: [
            { id: 'av_deep_trace', icon: '🔎', name: 'Глубокий след', desc: 'Ур.1: путь к заражённой папке/процессу (очистка вручную) | Ур.2: раскрывает скрытые процессы Вируса | Ур.3: быстрый переход в папку по двойному клику.', levels: [20, 30, 50], passive: true },
            { id: 'av_tm_shield', icon: '🛡️', name: 'Защита Диспетчера', desc: 'Ур.1 (10с) / Ур.2 (15с) / Ур.3: щит отражает Тотальный сбой и удваивает его откат.', requires: 'av_deep_trace', levels: [20, 16, 40], useCost: 6, cdSec: 25 },
            { id: 'av_defrag', icon: '🧹', name: 'Дефрагментация', desc: 'Автоматически удаляет до 3 малых мусорных процессов каждые 20 сек.', requires: 'av_tm_shield', levels: [50], passive: true },
            { id: 'av_cpu_flush', icon: '❄️', name: 'Охлаждение ЦП (−20%)', desc: 'Дорогая ульта с долгим откатом (60с): мгновенно снимает −20% нагрузки ЦП на 25с и убивает до 2 мусорных процессов!', requires: 'av_defrag', levels: [45], useCost: 30, cdSec: 60 }
        ]
    },
    {
        id: 'scan', label: 'Сканирование',
        nodes: [
            { id: 'av_heuristics', icon: '📡', name: 'Эвристика (+10%)', desc: 'Повышает шанс обнаружения заражений (55% → 65% → 75% → 85%).', levels: [15, 20, 30], passive: true },
            { id: 'av_radar', icon: '🎯', name: 'Радар угроз', desc: 'Мгновенно подсвечивает все скрытые заражения (кроме Призрачного протокола).', requires: 'av_heuristics', levels: [30], useCost: 16, cdSec: 30 }
        ]
    },
    {
        id: 'clean', label: 'Очистка и UI',
        nodes: [
            { id: 'av_ui_reset', icon: '🔄', name: 'Сброс UI', desc: 'Мгновенно снимает все баннеры, тряску и глитчи с экрана.', levels: [0], useCost: 8, cdSec: 15, startUnlocked: true },
            { id: 'av_code_opt', icon: '⏱️', name: 'Оптимизация кода', desc: 'Упрощает мини-игры лечения (+10с / +16с к таймеру).', requires: 'av_ui_reset', levels: [20, 25], passive: true },
            { id: 'av_batch_clean', icon: '✨', name: 'Пакетная очистка', desc: 'Лечит сразу 2 заражённых малых файла из Карантина.', requires: 'av_code_opt', levels: [24], useCost: 6, cdSec: 20 },
            { id: 'av_safe_mode', icon: '🔒', name: 'Иммунитет', desc: 'Вылеченный большой файл получает щит неуязвимости на 60 сек.', requires: 'av_batch_clean', levels: [25], passive: true }
        ]
    },
    {
        id: 'iso', label: 'Изолятор',
        nodes: [
            { id: 'av_quarantine_unlock', icon: '🔒', name: 'Открыть Карантин', desc: 'Открывает Карантин (3 слота). Самостоятельно медленно проверяет и лечит по 1 файлу за раз.', levels: [20], passive: true },
            { id: 'av_cluster', icon: '🗂️', name: 'Кластер (+1 слот)', desc: '+1 слот Карантина за уровень (3 → 4 → 5 → 6 слотов).', requires: 'av_quarantine_unlock', levels: [12, 16, 22], passive: true },
            { id: 'av_q_speed', icon: '⏩', name: 'Ускорение проверки', desc: 'Ускоряет автолечение и проверку файлов в Карантине (+40% / +85% / +140% скорости).', requires: 'av_cluster', levels: [18, 28, 40], passive: true },
            { id: 'av_q_parallel', icon: '🔀', name: 'Многопоточность', desc: 'Позволяет Карантину проверять и лечить несколько файлов одновременно (Ур.1: 2 файла, Ур.2: 3 файла).', requires: 'av_q_speed', levels: [45, 70], passive: true },
            { id: 'av_q_shield', icon: '🧱', name: 'Генератор щитов', desc: 'Пассивный щит, блокирующий атаки «Утечка» на Карантин.', requires: 'av_q_parallel', levels: [25], passive: true }
        ]
    }
];

const urlParams = new URLSearchParams(window.location.search);
const playerRole = (urlParams.get('role') || 'virus').toLowerCase();
const gameMode = (urlParams.get('mode') || 'bot').toLowerCase();
const roomCode = (urlParams.get('room') || '').trim().toUpperCase();
const isDuoOnline = gameMode === 'duo' && Boolean(roomCode);

const SYSTEM_FOLDER_IDS = new Set([
    'c_win', 'win_sys32', 'win_boot', 'win_syswow', 'win_winsxs', 'win_fonts',
    'c_pf', 'pf_guard', 'pf_common', 'cf_system', 'c_pf86', 'c_users'
]);

const JUNK_DESKTOP_APPS = [
    { label: 'Minecraft_Free_2026.exe', icon: 'game', fallback: '⛏️', cpu: 3 },
    { label: 'Amigo_Browser.exe', icon: 'browser', fallback: '🌐', cpu: 2 },
    { label: 'Casino_777_Bonus.exe', icon: 'game', fallback: '🎰', cpu: 3 },
    { label: 'Super_RAM_Cleaner.exe', icon: 'settings', fallback: '🧹', cpu: 2 },
    { label: 'Free_VPN_Turbo.exe', icon: 'browser', fallback: '🚀', cpu: 2 },
    { label: 'Brawl_Gems_Hack.exe', icon: 'game', fallback: '💎', cpu: 3 },
    { label: 'Driver_Booster_CRACK.exe', icon: 'settings', fallback: '⚙️', cpu: 3 },
    { label: 'Yandex_Bar_Setup.exe', icon: 'browser', fallback: '📦', cpu: 2 }
];

let desktopJunkApps = [];
let deletedFolderIds = new Set();
let seenSabotageIds = new Set();
let duoSyncInterval = null;
let paintStrokes = [];
let paintClearVer = 0;
let activeNotepadFileId = null;
let noteSyncDebounce = null;
let bsodTriggered = false;
let cpuTempOffset = 0;
let cpuTempOffsetUntil = 0;
let selectedSkillId = null;
let lastFinalEventIds = new Set();
let avSignature = 0;
let avQuarantineOpen = false;
let botQuarantineTimer = null;
let finalFailCounts = { virus: 0, antivirus: 0 };
let matchStartTs = Date.now();
let matchStats = { filesInfected: 0, filesCleaned: 0, procsKilled: 0, finalAttempts: 0, peakCpu: 14 };
let matchRedirectInterval = null;

let currentProfile = null;
let fsRoot = null;
let recycleBin = [];
let matchPhase = 'preparation';
let prepSecondsLeft = 120;
let prepInterval = null;
let economyInterval = null;
let generatorInterval = null;
let defragInterval = null;
let quarantineAutoHealInterval = null;
let liveCpuInterval = null;
let uiTickerInterval = null;

let points = 30;
let baseCpuLoad = 14;
let displayCpuLoad = 14;
let cpuHistory = Array.from({ length: 40 }, () => 13 + Math.round(Math.random() * 2));
let processes = [];
let zCounter = 100;
let toastTimer = null;

let skillLevels = {};
let skillCooldowns = {};
let stealCooldownUntil = 0;
let killCooldownUntil = 0;
let infectCooldownUntil = 0;
let minigameActive = false;
let ghostProtocolUntil = 0;
let gateLockedUntil = 0;
let tmShieldUntil = 0;
let activeSkillTab = null;

let explorerPath = 'root';
let explorerHistory = ['root'];
let explorerSearch = '';
let selectedBinId = null;
let selectedProcPid = null;
let tmActiveTab = 'processes';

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
    if (node.kind === 'file') out.push(node);
    else if (node.children) node.children.forEach(ch => getAllFiles(ch, out));
    return out;
}

function findFileById(fileId) {
    return getAllFiles().find(f => f.id === fileId) || null;
}

function getFileFullPath(fileId, node = fsRoot, expPath = 'root', displayPrefix = '') {
    if (!node || !node.children) return null;
    for (const ch of node.children) {
        if (ch.kind === 'file' && ch.id === fileId) {
            return {
                folderPath: expPath,
                displayFolder: displayPrefix || node.name,
                displayFull: displayPrefix ? `${displayPrefix}\\${ch.name}` : ch.name
            };
        }
        if (ch.kind === 'folder') {
            let nextDisp = '';
            if (expPath === 'root') {
                nextDisp = ch.id === 'disk_c' ? 'C:' : `C:\\Users\\${currentProfile?.userDir || 'User'}\\${ch.name}`;
            } else {
                nextDisp = `${displayPrefix}\\${ch.name}`;
            }
            const found = getFileFullPath(fileId, ch, `${expPath}/${ch.id}`, nextDisp);
            if (found) return found;
        }
    }
    return null;
}

function addAvSignature(delta, reason = '') {
    const prev = avSignature;
    avSignature = Math.max(0, Math.min(100, Math.round(avSignature + delta)));
    if (avSignature !== prev) {
        sendDuoAction('av_signature_set', { value: avSignature });
        updateStatsUI();
        if (avSignature >= 100 && prev < 100 && playerRole === 'antivirus') {
            showToast('🎯 Сигнатура угрозы 100%! Откройте USB_CORE для финальной атаки на Ядро Вируса!');
        } else if (reason) {
            showToast(`${reason} (Сигнатура: ${avSignature}%)`);
        }
    }
}

function getBreadcrumbs(pathStr) {
    const parts = pathStr.split('/').filter(Boolean);
    const crumbs = [];
    let acc = '';
    let node = fsRoot;
    parts.forEach((p, idx) => {
        acc = idx === 0 ? p : `${acc}/${p}`;
        if (idx > 0 && node?.children) node = node.children.find(c => c.id === p);
        if (node) crumbs.push({ label: node.name, path: acc });
    });
    return crumbs;
}

function formatSize(sizeInKb) {
    if (sizeInKb >= 1024 * 1024) {
        const sizeInGb = (sizeInKb / (1024 * 1024)).toFixed(2);
        return `${sizeInGb} ГБ`;
    }
    if (sizeInKb >= 1024) {
        const sizeInMb = (sizeInKb / 1024).toFixed(1);
        return `${sizeInMb} МБ`;
    }
    return `${sizeInKb} КБ`;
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
    toast.textContent = IS_EN ? translateRuToEn(String(text)) : text;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function isQuarantineUnlocked() {
    return (skillLevels['av_quarantine_unlock'] || 0) >= 1;
}

function getQuarantineLimit() {
    if (!isQuarantineUnlocked()) {
        return 0;
    }
    const extraSlots = skillLevels['av_cluster'] || 0;
    return 3 + extraSlots;
}

function getQuarantineParallelLimit() {
    return 1 + (skillLevels['av_q_parallel'] || 0);
}

function getQuarantineSpeedMult() {
    const lvl = skillLevels['av_q_speed'] || 0;
    const mults = [1.0, 1.4, 1.85, 2.4];
    return mults[Math.min(lvl, mults.length - 1)];
}

function getQuarantineHealDurationSec(fileObj) {
    if (!fileObj.infected) return 10;
    if (fileObj.sizeClass === 'large') return 46;
    if (fileObj.sizeClass === 'medium') return 32;
    return 20;
}

function recalcBaseCpu() {
    const files = getAllFiles();
    const fileCpu = files
        .filter(f => f.infected && !f.quarantined && !f.deleted)
        .reduce((sum, f) => sum + f.cpuImpact, 0);
    const procCpu = processes.reduce((sum, p) => sum + p.cpu, 0);
    const junkCpu = desktopJunkApps.reduce((sum, j) => sum + (j.cpu || 2), 0);
    const activeOffset = Date.now() < cpuTempOffsetUntil ? cpuTempOffset : 0;
    baseCpuLoad = Math.max(4, Math.min(100, Math.round(procCpu + fileCpu + junkCpu + activeOffset)));
    displayCpuLoad = baseCpuLoad;
    if (baseCpuLoad > matchStats.peakCpu) matchStats.peakCpu = baseCpuLoad;
    updateStatsUI();
}

function startLiveCpuBreathing() {
    clearInterval(liveCpuInterval);
    liveCpuInterval = setInterval(() => {

        processes.forEach(p => {
            const cpuJitter = (Math.random() * 1.0 - 0.45);
            p.liveCpu = Math.max(0.1, Number((p.cpu + cpuJitter).toFixed(1)));

            const memJitter = Math.round(Math.random() * 6 - 3);
            p.liveMemMb = Math.max(12, p.memMb + memJitter);

            const diskJitter = Math.random() < 0.35 ? Number((Math.random() * 0.4).toFixed(1)) : 0;
            p.liveDisk = Number(Math.max(0, p.disk + diskJitter).toFixed(1));

            const netJitter = Math.random() < 0.3 ? Number((Math.random() * 0.3).toFixed(1)) : 0;
            p.liveNet = Number(Math.max(0, p.net + netJitter).toFixed(1));
        });

        const totalJitter = Math.round(Math.random() * 4 - 2);
        displayCpuLoad = Math.max(3, Math.min(100, baseCpuLoad + totalJitter));

        cpuHistory.push(displayCpuLoad);
        if (cpuHistory.length > 40) cpuHistory.shift();

        updateStatsUI();
        updateTaskManagerLiveValues();
    }, 1000);
}

function getCurrentPassivePer10s() {

    if (matchPhase === 'preparation') return 1;
    if (baseCpuLoad >= 45 && baseCpuLoad <= 55) return 2;
    if (playerRole === 'virus') {
        if (baseCpuLoad > 75) return 8;
        if (baseCpuLoad > 55) return 4;
        return 1;
    } else {
        if (baseCpuLoad < 25) return 8;
        if (baseCpuLoad < 45) return 4;
        return 1;
    }
}

function pulsePointsUI() {
    const pEl = document.getElementById('tray-points');
    const hEl = document.getElementById('hud-income-badge');
    [pEl, hEl].forEach(el => {
        if (!el) return;
        el.classList.remove('pulse-gain');
        void el.offsetWidth;
        el.classList.add('pulse-gain');
    });
}

function updateStatsUI() {
    document.getElementById('tray-points').textContent = `★ ${points}`;
    document.getElementById('tray-cpu').textContent = `${tr('ЦП', 'CPU')}: ${displayCpuLoad}%`;
    const sigEl = document.getElementById('tray-sig');
    if (sigEl) sigEl.textContent = `${tr('Сигн', 'Sig')}: ${avSignature}%`;
    const perMin = getCurrentPassivePer10s() * 6;
    const badge = document.getElementById('hud-income-badge');
    if (badge) badge.textContent = `+${perMin}${tr('★/мин', '★/min')}`;
}

function startEconomyLoops() {
    clearInterval(economyInterval);
    clearInterval(generatorInterval);
    clearInterval(defragInterval);
    clearInterval(quarantineAutoHealInterval);

    economyInterval = setInterval(() => {
        const gain = getCurrentPassivePer10s();
        points += gain;
        updateStatsUI();
        pulsePointsUI();
        const skillsBalance = document.getElementById('skills-live-balance');
        if (skillsBalance) skillsBalance.textContent = `★ ${points}`;
    }, 10000);

    generatorInterval = setInterval(() => {
        if (matchPhase !== 'active') return;
        const genProc = processes.find(p => p.kind === 'core_gen');
        if (genProc) {
            spawnJunkProcess('small', true, genProc.folderDisplay, genProc.explorerPath);
        }
    }, 15000);

    defragInterval = setInterval(() => {
        if (matchPhase !== 'active' || !skillLevels['av_defrag']) return;
        let removed = 0;
        processes = processes.filter(p => {
            if (p.kind === 'small' && removed < 3) {
                removed++;
                return false;
            }
            return true;
        });
        if (removed > 0) {
            recalcBaseCpu();
            if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
            showToast(`Фоновая дефрагментация удалила процессов: ${removed}`);
        }
    }, 20000);

    quarantineAutoHealInterval = setInterval(() => {
        if (matchPhase !== 'active' || playerRole !== 'antivirus' || !isQuarantineUnlocked()) return;
        const qFiles = getAllFiles().filter(f => f.quarantined && !f.deleted);
        if (!qFiles.length) return;

        const maxParallel = getQuarantineParallelLimit();
        const speedMult = getQuarantineSpeedMult();
        const activeFiles = qFiles.slice(0, maxParallel);
        let finishedAny = false;

        activeFiles.forEach(f => {
            const totalSec = Math.max(4, getQuarantineHealDurationSec(f) / speedMult);
            const stepPct = (0.5 / totalSec) * 100;
            f.qProgress = Math.min(100, (f.qProgress || 0) + stepPct);

            if (f.qProgress >= 100) {
                finishedAny = true;
                f.quarantined = false;
                f.qProgress = 0;
                if (f.infected) {
                    f.infected = false;
                    f.detected = false;
                    points += f.cleanReward;
                    sendDuoAction('file_update', { id: f.id, quarantined: false, infected: false, detected: false });
                    if (f.sizeClass === 'large' && skillLevels['av_safe_mode']) {
                        f.immuneUntil = Date.now() + 60000;
                    }
                    matchStats.filesCleaned++;
                    let sigGain = 6;
            if (f.sizeClass === 'large') {
                sigGain = 15;
            } else if (f.sizeClass === 'medium') {
                sigGain = 10;
            }
                    recalcBaseCpu();
                    pulsePointsUI();
                    addAvSignature(sigGain, `🛡️ Карантин вылечил «${f.name}» (+${f.cleanReward} ★, +${sigGain}% сигнатуры)`);
                } else {
                    sendDuoAction('file_update', { id: f.id, quarantined: false });
                    recalcBaseCpu();
                    showToast(`✅ Карантин проверил «${f.name}» — файл чист и возвращён.`);
                }
            } else {
                const barEl = document.getElementById(`q-bar-${f.id}`);
                const stEl = document.getElementById(`q-status-${f.id}`);
                const pct = Math.round(f.qProgress);
                const remSec = Math.max(1, Math.ceil(totalSec * (1 - f.qProgress / 100)));
                if (barEl) barEl.style.width = `${pct}%`;
                if (stEl) {
                    stEl.className = 'q-status-txt';
                    stEl.textContent = `🔄 Проверка: ${pct}% (~${remSec}с)`;
                }
            }
        });

        if (finishedAny) {
            if (document.getElementById('win-antivirus')) openAntivirus();
            if (document.getElementById('win-explorer')) renderExplorerContent();
            if (document.getElementById('win-skills')) renderSkillsContent();
        }
    }, 500);
}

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
            'Заражайте файлы через мини-игры (+2/+6/+16★) и прячьте процессы в папках';
    } else {
        avLock.classList.remove('hidden');
        finishBtn.classList.add('hidden');
        document.getElementById('hud-hint').textContent = 'Ожидание подключения Denial Guard...';
        document.getElementById('av-prep-countdown').textContent = formatTime(prepSecondsLeft);
    }

    startEconomyLoops();

    prepInterval = setInterval(() => {
        prepSecondsLeft -= 1;
        const formatted = formatTime(Math.max(0, prepSecondsLeft));
        document.getElementById('hud-timer').textContent = formatted;
        document.getElementById('av-prep-countdown').textContent = formatted;
        if (prepSecondsLeft <= 0) enterActivePhase();
    }, 1000);
}

function botPlantViruses() {
    const files = getAllFiles().filter(f => !f.infected && !f.isSystem);
    const shuffled = [...files].sort(() => 0.5 - Math.random());
    shuffled.slice(0, 3).forEach(f => {
        f.infected = true;
        f.detected = false;
    });
    spawnJunkProcess('micro', true, 'C:\\DenialOS\\Temp', 'root/disk_c/c_win/win_temp');
    spawnJunkProcess('small', true, 'C:\\Program Files\\Common Files', 'root/disk_c/c_pf/pf_common');
    recalcBaseCpu();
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
            'Сканируйте систему в Denial Guard и проверяйте Диспетчер задач — системные файлы не трогайте!';
        showToast('Denial Guard активен! Начинайте диагностику.');
    } else {
        document.getElementById('hud-hint').textContent =
            'Антивирус в сети! Доведите ЦП > 85% через заражения, мусор и саботаж.';
        showToast('Подготовка завершена — началась активная фаза!');
    }

    if (!isDuoOnline) {
        startBotMacroLoop();
    }

    if (document.getElementById('win-explorer')) renderExplorerContent();
    if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
}

const PROCESS_NAME_POOLS = {
    small: [
        'svchost_helper.exe', 'RuntimeBroker32.exe', 'SearchIndexerHost.exe', 'FontCacheSvc.exe',
        'conhost_mgr.exe', 'ctfmon_ext.exe', 'taskhostw_bg.exe', 'sihost_util.exe',
        'dllhost_com.exe', 'spoolsv_drv.exe', 'audiodg_mix.exe', 'WmiPrvSE_ext.exe',
        'BackgroundTaskHost.exe', 'CompPkgSrv.exe', 'ApplicationFrameSvc.exe', 'SearchProtocolHost.exe',
        'SecurityHealthAgent.exe', 'StartMenuSync.exe', 'TextInputHost32.exe', 'ShellExpHost.exe'
    ],
    micro: [
        'winlogon_svc.exe', 'telemetry_worker.exe', 'lsass_bridge.exe', 'csrss_monitor.exe',
        'smss_loader.exe', 'services_proxy.exe', 'dwm_overlay.exe', 'netprofm_relay.exe',
        'upnphost_daemon.exe', 'cryptsvc_agent.exe', 'bits_transfer.exe', 'wuauserv_patch.exe',
        'diagtrack_core.exe', 'sysmain_prefetch.exe', 'vssvc_shadow.exe', 'werfault_dump.exe',
        'msiexec_silent.exe', 'trustedinstaller_x.exe', 'igfxEM_helper.exe', 'nvcontainer_bg.exe'
    ],
    core_gen: [
        'ntoskrnl_shadow.exe', 'hal_hypervisor.exe', 'acpi_power_core.exe', 'kernel_hive_mgr.exe',
        'bootmgr_daemon.exe', 'wininit_cluster.exe', 'registry_hive_svc.exe', 'memory_comp_core.exe',
        'pci_bus_controller.exe', 'storport_engine.exe', 'ndis_packet_core.exe', 'tcpip_stack_host.exe',
        'directx_shader_hub.exe', 'gpu_compute_node.exe', 'hyperv_vm_worker.exe', 'tpm_attest_svc.exe',
        'defender_engine_x.exe', 'system_interrupts.exe', 'idle_thread_pool.exe', 'core_scheduler.exe'
    ]
};

function buildInitialProcesses() {
    const base = [
        { pid: 101, group: 'app', name: 'Denial OS Desktop', cpu: 2, memMb: 184, disk: 0.1, net: 0, isSystem: true, isBad: false, hidden: false, path: 'C:\\DenialOS\\explorer.exe', explorerPath: 'root/disk_c/c_win' },
        { pid: 102, group: 'app', name: 'Google Chrome (6)', cpu: 3, memMb: 412, disk: 0.2, net: 0.4, isSystem: false, isBad: false, hidden: false, path: 'C:\\Program Files\\Google\\Chrome\\chrome.exe', explorerPath: 'root/disk_c/c_pf/pf_google/pf_chrome' },
        { pid: 103, group: 'app', name: 'Abobe Studio', cpu: 2, memMb: 290, disk: 0.1, net: 0.1, isSystem: false, isBad: false, hidden: false, path: 'C:\\Program Files\\', explorerPath: 'root/disk_c/c_pf' },
        { pid: 201, group: 'bg', name: 'System', cpu: 1, memMb: 48, disk: 0.2, net: 0, isSystem: true, isBad: false, hidden: false, path: 'C:\\DenialOS\\System32\\ntoskrnl.exe', explorerPath: 'root/disk_c/c_win/win_sys32' },
        { pid: 202, group: 'bg', name: 'svchost.exe', cpu: 1, memMb: 64, disk: 0.0, net: 0.1, isSystem: true, isBad: false, hidden: false, path: 'C:\\DenialOS\\System32\\svchost.exe', explorerPath: 'root/disk_c/c_win/win_sys32' },
        { pid: 203, group: 'bg', name: 'dwm.exe', cpu: 2, memMb: 112, disk: 0.0, net: 0, isSystem: true, isBad: false, hidden: false, path: 'C:\\DenialOS\\System32\\dwm.exe', explorerPath: 'root/disk_c/c_win/win_sys32' },
        { pid: 204, group: 'bg', name: 'DenialGuardSvc.exe', cpu: 1, memMb: 96, disk: 0.1, net: 0, isSystem: true, isBad: false, hidden: false, path: 'C:\\Program Files\\Denial Guard\\DenialGuardSvc.exe', explorerPath: 'root/disk_c/c_pf/pf_guard' },
        { pid: 205, group: 'bg', name: 'Quattro VPN Service', cpu: 1, memMb: 54, disk: 0.0, net: 0.2, isSystem: false, isBad: false, hidden: false, path: 'C:\\Program Files\\Quattro VPN\\qvpn_client.exe', explorerPath: 'root/disk_c/c_pf/pf_qvpn' }
    ];
    return base.map(p => ({ ...p, liveCpu: p.cpu, liveMemMb: p.memMb, liveDisk: p.disk, liveNet: p.net }));
}

function spawnJunkProcess(kind = 'small', silent = false, targetFolderPath = null, targetExplorerPath = 'root/disk_c/c_win/win_temp', chosenName = null) {
    const pid = Math.floor(300 + Math.random() * 8900);
    const pool = PROCESS_NAME_POOLS[kind] || PROCESS_NAME_POOLS.small;
    const name = chosenName || pool[Math.floor(Math.random() * pool.length)];
    const smallBonus = Math.max(0, (skillLevels['v_small_junk'] || 1) - 1);
    const microBonus = Math.max(0, (skillLevels['v_microvirus'] || 1) - 1);
    let cpu = 1 + smallBonus;
    let memMb = 78;
    let disk = 0.4;
    let net = 0.2;

    if (kind === 'core_gen') {
        cpu = 6;
        memMb = 320;
        disk = 1.8;
        net = 1.2;
    } else if (kind === 'micro') {
        cpu = 3 + microBonus;
        memMb = 165;
    }
    const baseDir = targetFolderPath || 'C:\\DenialOS\\Temp';
    processes.push({
        pid,
        group: 'bg',
        kind,
        name,
        cpu,
        memMb,
        disk,
        net,
        liveCpu: cpu,
        liveMemMb: memMb,
        liveDisk: disk,
        liveNet: net,
        isSystem: false,
        isBad: true,
        hidden: false,
        folderDisplay: baseDir,
        explorerPath: targetExplorerPath,
        path: baseDir + '\\' + name
    });
    const newProc = processes[processes.length - 1];
    if (!silent) {
        sendDuoAction('proc_add', { proc: newProc });
        showToast(`Процесс ${name} внедрён в ${baseDir} (+${cpu}% ЦП)`);
    }
    recalcBaseCpu();
    if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
}

function updateTaskbarIcons() {
    const map = {
        'tray-icon-start': 'start',
        'pin-icon-folder': 'folder',
        'pin-icon-antivirus': 'antivirus',
        'pin-icon-taskmgr': 'taskmgr',
        'pin-icon-settings': 'settings',
        'pin-icon-browser': 'browser',
        'pin-icon-paint': 'paint',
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

function renderDesktopIcons() {
    const desktop = document.getElementById('desktop-icons');
    if (!desktop || !currentProfile) return;
    desktop.innerHTML = '';

    const allShortcuts = [
        ...currentProfile.shortcuts,
        ...desktopJunkApps.map(j => ({
            id: j.id,
            label: j.label,
            icon: j.icon || 'game',
            fallback: j.fallback || '⚠️',
            action: 'junk_app',
            isJunk: true,
            cpu: j.cpu || 2
        }))
    ];

    allShortcuts.forEach(item => {
        const el = document.createElement('div');
        el.className = `desktop-icon ${item.isJunk ? 'junk-app' : ''}`;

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

        if (item.isJunk) {
            el.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                showContextMenu(e.clientX, e.clientY, [
                    { label: `🗑️ Удалить «${item.label}»`, danger: true, onClick: () => removeJunkDesktopApp(item.id) }
                ]);
            });
        }
        desktop.appendChild(el);
    });
}

function renderDesktop(isFirstMission = true, forcedProfileId = null) {
    currentProfile = PROFILES.designer;

    fsRoot = currentProfile.buildFS();
    recycleBin = buildInitialRecycleBin(currentProfile.userDir);
    desktopJunkApps = [];
    deletedFolderIds = new Set();
    seenSabotageIds = new Set();
    paintStrokes = [];
    paintClearVer = 0;
    bsodTriggered = false;
    avSignature = 0;
    avQuarantineOpen = false;
    finalFailCounts = { virus: 0, antivirus: 0 };
    matchStartTs = Date.now();
    matchStats = { filesInfected: 0, filesCleaned: 0, procsKilled: 0, finalAttempts: 0, peakCpu: 14 };
    clearInterval(matchRedirectInterval);
    clearInterval(botQuarantineTimer);
    resetBotAI();
    points = 30;
    skillLevels = { v_small_junk: 1, v_false_sig: 1, v_popup: 1, v_leak: 1, av_ui_reset: 1 };
    skillCooldowns = {};
    processes = buildInitialProcesses();
    explorerPath = 'root';
    explorerHistory = ['root'];
    explorerSearch = '';
    selectedBinId = null;
    selectedProcPid = null;
    activeSkillTab = playerRole === 'virus' ? 'junk' : 'tm';

    document.body.classList.remove('theme-cozy', 'theme-pixel', 'theme-winxp', 'system-jammed', 'sabotage-crash');
    document.body.classList.add(`theme-${currentProfile.theme}`);
    document.getElementById('start-username').textContent = currentProfile.name;
    document.getElementById('windows-layer').innerHTML = '';
    document.getElementById('sabotage-layer').innerHTML = '';
    document.getElementById('glitch-overlay')?.classList.add('hidden');

    updateTaskbarIcons();
    recalcBaseCpu();
    startLiveCpuBreathing();
    renderDesktopIcons();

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
    win.style.left = `${95 + (zCounter % 5) * 24}px`;
    win.style.top = `${18 + (zCounter % 4) * 20}px`;
    win.style.zIndex = ++zCounter;

    win.innerHTML = `
        <div class="win-header">
            <span class="win-title-text">${title}</span>
            <div class="win-controls">
                <button class="win-ctrl-btn win-max" title="Развернуть">□</button>
                <button class="win-ctrl-btn win-close" title="Закрыть">×</button>
            </div>
        </div>
        <div class="win-body">${bodyHtml}</div>
    `;

    win.querySelector('.win-close').addEventListener('click', () => {
        win.remove();
        if (id === 'antivirus' && playerRole === 'antivirus') {
            avQuarantineOpen = false;
            sendDuoAction('quarantine_window', { open: false });
        }
    });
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

function buildExplorerSidebar(activeKey) {
    const items = [
        { label: 'Рабочий стол', icon: '🖥️', path: 'root/desktop' },
        { label: 'Загрузки', icon: '⬇️', path: 'root/downloads' },
        { label: 'Документы', icon: '📄', path: 'root/docs' },
        { label: 'Изображения', icon: '🖼️', path: 'root/images' },
        { label: 'Видео', icon: '🎬', path: 'root/video' },
        { label: 'Музыка', icon: '🎵', path: 'root/music' },
        { label: 'Этот компьютер', icon: '💻', path: 'root' },
        { label: 'Локальный диск (C:)', icon: '💽', path: 'root/disk_c' },
        { label: 'Пользователи', icon: '👤', path: 'root/disk_c/c_users/u_home' }
    ].filter(it => getNodeByPath(it.path));

    return `
        <div class="exp-side-group">Быстрый доступ</div>
        ${items.slice(0, 6).map(it => `
            <div class="exp-side-item ${activeKey === it.path ? 'active' : ''}" data-nav-path="${it.path}">
                <span>${it.icon}</span><span>${it.label}</span>
            </div>
        `).join('')}
        <div class="exp-side-group">Компьютер</div>
        ${items.slice(6).map(it => `
            <div class="exp-side-item ${activeKey === it.path ? 'active' : ''}" data-nav-path="${it.path}">
                <span>${it.icon}</span><span>${it.label}</span>
            </div>
        `).join('')}
    `;
}

function openExplorer(path = 'root') {
    explorerPath = path;
    if (explorerHistory[explorerHistory.length - 1] !== path) explorerHistory.push(path);
    explorerSearch = '';
    const node = getNodeByPath(path) || fsRoot;
    openWindow('explorer', node.name, '<div id="explorer-mount" style="display:flex;flex-direction:column;height:100%;"></div>');
    renderExplorerContent();
}

function navigateExplorer(path) {
    if (!getNodeByPath(path)) return;
    explorerPath = path;
    explorerHistory.push(path);
    botObservePlayerAction('visit_folder', { folderId: path.split('/').pop() });
    explorerSearch = '';
    renderExplorerContent();
}

function renderExplorerContent() {
    const mount = document.getElementById('explorer-mount');
    if (!mount) return;

    const currentNode = getNodeByPath(explorerPath) || fsRoot;
    const winTitle = document.querySelector('#win-explorer .win-title-text');
    if (winTitle) winTitle.textContent = currentNode.name;

    const crumbs = getBreadcrumbs(explorerPath);
    const crumbsHtml = crumbs.map((c, idx) =>
        `<span class="exp-crumb" data-nav-path="${c.path}">${c.label}</span>${idx < crumbs.length - 1 ? '<span>›</span>' : ''}`
    ).join('');

    let mainHtml = '';
    let visibleCount = 0;

    if (explorerPath === 'root' && !explorerSearch) {
        const folders = (currentNode.children || []).filter(c => c.id !== 'disk_c' && !deletedFolderIds.has(c.id));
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
                        <div class="drive-meta">Заблокировано до финальной фазы</div>
                    </div>
                </div>
            </div>
        `;
    } else {
        let items = (currentNode.children || []).filter(item => !item.quarantined && !item.deleted && !(item.kind === 'folder' && deletedFolderIds.has(item.id)));
        if (explorerSearch) {
            const q = explorerSearch.toLowerCase();
            items = items.filter(it => it.name.toLowerCase().includes(q));
        }
        visibleCount = items.length;

        const now = Date.now();
        const ghostActive = now < ghostProtocolUntil;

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

            let statusAndAction = '';
            const fileIcon = item.name.endsWith('.txt') || item.name.endsWith('.docx') || item.name.endsWith('.log') ? '📝' :
                             item.name.endsWith('.exe') || item.name.endsWith('.dll') || item.name.endsWith('.sys') ? '⚙️' : '📄';

            if (playerRole === 'virus') {
                if (now < item.immuneUntil) {
                    statusAndAction = `<span class="badge-tag badge-safe">Иммунитет</span>`;
                } else if (item.infected) {
                    statusAndAction = `<span class="badge-tag badge-infected">Заражён (+${item.cpuImpact}% ЦП)</span>`;
                } else {
                    const infCd = Math.max(0, Math.ceil((infectCooldownUntil - now) / 1000));
                    const btnTxt = infCd > 0 ? `Откат ${infCd}с` : `Заразить (+${item.infectReward}★)`;
                    statusAndAction = `<button class="os-btn danger" data-infect-id="${item.id}" data-reward="${item.infectReward}" ${infCd > 0 ? 'disabled' : ''}>${btnTxt}</button>`;
                }
            } else {
                const suspectBadge = (!ghostActive && item.infected && item.detected)
                    ? `<span class="badge-tag badge-suspect" style="margin-right:6px;">Подозрение</span>`
                    : '';
                const qBtn = isQuarantineUnlocked()
                    ? ` <button class="os-btn" data-quarantine-id="${item.id}">В карантин</button>`
                    : '';
                statusAndAction = `${suspectBadge}<button class="os-btn success" data-manual-clean-id="${item.id}">Очистить</button>${qBtn}`;
            }

            return `
                <tr class="exp-row" data-open-file="${item.id}">
                    <td class="exp-name-cell"><span>${fileIcon}</span><span>${item.name}</span></td>
                    <td>${item.date}</td>
                    <td>${item.type}</td>
                    <td>${formatSize(item.sizeKb)}</td>
                    <td style="white-space:nowrap;">${statusAndAction}</td>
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
            <aside class="exp-sidebar">${buildExplorerSidebar(explorerPath)}</aside>
            <section class="exp-content">${mainHtml}</section>
        </div>
        <div class="exp-statusbar">
            <span>Элементов: ${visibleCount}</span>
            <span>${playerRole === 'virus' ? 'Заражение через мини-игру приносит +2 / +6 / +16★ и растит ЦП' : 'Отправка чистого системного файла в Карантин даёт штраф!'}</span>
        </div>
    `;

    mount.querySelector('#exp-back')?.addEventListener('click', () => {
        if (explorerHistory.length > 1) {
            explorerHistory.pop();
            explorerPath = explorerHistory[explorerHistory.length - 1];
            renderExplorerContent();
        }
    });
    mount.querySelector('#exp-up')?.addEventListener('click', () => {
        const parts = explorerPath.split('/').filter(Boolean);
        if (parts.length > 1) {
            parts.pop();
            navigateExplorer(parts.join('/'));
        }
    });

    const searchInp = mount.querySelector('#exp-search-input');
    searchInp?.addEventListener('input', (e) => {
        explorerSearch = e.target.value;
        renderExplorerContent();
        const fresh = document.getElementById('exp-search-input');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(fresh.value.length, fresh.value.length); }
    });

    mount.querySelectorAll('[data-nav-path]').forEach(el => {
        el.addEventListener('click', () => navigateExplorer(el.dataset.navPath));
    });
    mount.querySelectorAll('[data-open-folder]').forEach(el => {
        const folderPath = el.dataset.openFolder;
        el.addEventListener('dblclick', () => navigateExplorer(folderPath));
        el.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const fId = folderPath.split('/').pop();
            const fNode = getNodeByPath(folderPath);
            if (!fNode) return;
            const menuItems = [
                { label: `📂 Открыть «${fNode.name}»`, onClick: () => navigateExplorer(folderPath) }
            ];
            if (fId !== 'disk_c') {
                menuItems.push({ sep: true });
                menuItems.push({
                    label: `🗑️ Удалить папку «${fNode.name}»`,
                    danger: true,
                    onClick: () => deleteExplorerFolder(fId, fNode.name)
                });
            }
            showContextMenu(e.clientX, e.clientY, menuItems);
        });
    });
    mount.querySelector('#exp-usb-drive')?.addEventListener('dblclick', () => {
        tryLaunchFinalFromUsb();
    });
    mount.querySelectorAll('[data-open-file]').forEach(el => {
        const fileId = el.dataset.openFile;
        el.addEventListener('dblclick', (e) => {
            if (e.target.closest('button')) return;
            const f = findFileById(fileId);
            if (f) openFileSmart(f);
        });
        el.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const f = findFileById(fileId);
            if (!f) return;
            const menuItems = [
                {
                    label: `📄 Открыть «${f.name}»`,
                    onClick: () => {
                        openFileSmart(f);
                    }
                }
            ];
            if (playerRole === 'antivirus') {
                menuItems.push({ label: '✨ Очистить файл вручную', onClick: () => cleanFileManually(f.id) });
                if (isQuarantineUnlocked()) {
                    menuItems.push({ label: '🛡️ Отправить в Карантин', onClick: () => quarantineFile(f.id) });
                }
            } else if (!f.infected) {
                menuItems.push({ label: `☣️ Заразить (+${f.infectReward}★)`, danger: true, onClick: () => infectFile(f.id) });
            }
            menuItems.push({ sep: true });
            menuItems.push({
                label: `🗑️ Удалить «${f.name}»`,
                danger: true,
                onClick: () => deleteExplorerFile(f.id)
            });
            showContextMenu(e.clientX, e.clientY, menuItems);
        });
    });
    mount.querySelectorAll('[data-infect-id]').forEach(btn => {
        btn.addEventListener('click', (e) => { e.stopPropagation(); infectFile(btn.dataset.infectId); });
    });
    mount.querySelectorAll('[data-manual-clean-id]').forEach(btn => {
        btn.addEventListener('click', (e) => { e.stopPropagation(); cleanFileManually(btn.dataset.manualCleanId); });
    });
    mount.querySelectorAll('[data-quarantine-id]').forEach(btn => {
        btn.addEventListener('click', (e) => { e.stopPropagation(); quarantineFile(btn.dataset.quarantineId); });
    });
}

function openRecycleBin() {
    openWindow('bin', 'Корзина', '<div id="bin-mount" style="display:flex;flex-direction:column;height:100%;"></div>');
    renderRecycleBinContent();
}

function renderRecycleBinContent() {
    const mount = document.getElementById('bin-mount');
    if (!mount) return;

    const totalKb = recycleBin.reduce((s, it) => s + it.sizeKb, 0);
    const rowsHtml = recycleBin.length ? recycleBin.map(it => `
        <tr class="exp-row ${selectedBinId === it.id ? 'selected' : ''}" data-bin-id="${it.id}">
            <td class="exp-name-cell"><span>📄</span><span>${it.name}</span></td>
            <td style="color:var(--win-muted);">${it.origin}</td>
            <td>${it.deletedAt}</td>
            <td>${formatSize(it.sizeKb)}</td>
            <td>${it.type}</td>
        </tr>
    `).join('') : `<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--win-muted);">Эта папка пуста.</td></tr>`;

    mount.innerHTML = `
        <div class="exp-ribbon">
            <button class="ribbon-btn danger-outline" id="btn-bin-empty" ${recycleBin.length ? '' : 'disabled'}>🗑️ Очистить корзину</button>
            <button class="ribbon-btn" id="btn-bin-restore-one" ${selectedBinId ? '' : 'disabled'}>↩️ Восстановить выделенный объект</button>
            <button class="ribbon-btn" id="btn-bin-restore-all" ${recycleBin.length ? '' : 'disabled'}>🔄 Восстановить все объекты</button>
        </div>
        <div class="exp-toolbar">
            <button class="exp-nav-btn" disabled>←</button>
            <button class="exp-nav-btn" disabled>↑</button>
            <div class="exp-breadcrumbs"><span>🗑️</span><span>›</span><span>Корзина</span></div>
        </div>
        <div class="exp-main">
            <aside class="exp-sidebar">${buildExplorerSidebar('bin')}</aside>
            <section class="exp-content">
                <table class="exp-table">
                    <thead>
                        <tr><th>Имя</th><th>Исходное расположение</th><th>Дата удаления</th><th>Размер</th><th>Тип элемента</th></tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </section>
        </div>
        <div class="exp-statusbar">
            <span>Элементов: ${recycleBin.length}</span>
            <span>${formatSize(totalKb)}</span>
        </div>
    `;

    mount.querySelectorAll('[data-nav-path]').forEach(el => {
        el.addEventListener('click', () => openExplorer(el.dataset.navPath));
    });
    mount.querySelectorAll('[data-bin-id]').forEach(row => {
        row.addEventListener('click', () => { selectedBinId = row.dataset.binId; renderRecycleBinContent(); });
    });
    mount.querySelector('#btn-bin-empty')?.addEventListener('click', () => {
        recycleBin = []; selectedBinId = null; showToast('Корзина очищена.'); renderRecycleBinContent();
    });
    mount.querySelector('#btn-bin-restore-one')?.addEventListener('click', () => {
        const idx = recycleBin.findIndex(x => x.id === selectedBinId);
        if (idx >= 0) {
            const [item] = recycleBin.splice(idx, 1);
            selectedBinId = null;
            showToast(`Файл «${item.name}» восстановлен в ${item.origin}`);
            renderRecycleBinContent();
        }
    });
    mount.querySelector('#btn-bin-restore-all')?.addEventListener('click', () => {
        const count = recycleBin.length;
        recycleBin = []; selectedBinId = null;
        showToast(`Восстановлено объектов: ${count}`);
        renderRecycleBinContent();
    });
}

function openTaskManager() {
    openWindow('taskmgr', 'Диспетчер задач', '<div id="tm-mount" style="display:flex;flex-direction:column;height:100%;"></div>');
    renderTaskManagerContent();
}

function heatClass(val, med, high) {
    if (val >= high) return 'heat-high';
    if (val >= med) return 'heat-med';
    return 'heat-low';
}

function getVisibleProcesses() {
    const deepTraceLvl = skillLevels['av_deep_trace'] || 0;
    return processes.filter(p => {
        if (playerRole === 'virus') return true;
        if (p.hidden && deepTraceLvl < 2) return false;
        return true;
    });
}

function updateTaskManagerLiveValues() {
    if (!document.getElementById('win-taskmgr')) return;
    const visibleProcs = getVisibleProcesses();
    const totalMemMb = visibleProcs.reduce((s, p) => s + (p.liveMemMb || p.memMb), 0);
    const memPct = Math.min(99, Math.round((totalMemMb / 4096) * 100));
    const totalDisk = Math.min(100, Math.round(visibleProcs.reduce((s, p) => s + (p.liveDisk || 0), 0) * 4));
    const totalNet = Math.min(100, Math.round(visibleProcs.reduce((s, p) => s + (p.liveNet || 0), 0) * 5));

    const elCpu = document.getElementById('tm-hdr-cpu');
    const elMem = document.getElementById('tm-hdr-mem');
    const elDisk = document.getElementById('tm-hdr-disk');
    const elNet = document.getElementById('tm-hdr-net');
    if (elCpu) elCpu.textContent = `${displayCpuLoad}%`;
    if (elMem) elMem.textContent = `${memPct}%`;
    if (elDisk) elDisk.textContent = `${totalDisk}%`;
    if (elNet) elNet.textContent = `${totalNet}%`;

    if (tmActiveTab === 'processes') {
        visibleProcs.forEach(p => {
            const cCell = document.getElementById(`tm-cpu-${p.pid}`);
            const mCell = document.getElementById(`tm-mem-${p.pid}`);
            const dCell = document.getElementById(`tm-disk-${p.pid}`);
            const nCell = document.getElementById(`tm-net-${p.pid}`);
            if (cCell) { cCell.textContent = `${p.liveCpu.toFixed(1)}%`; cCell.className = heatClass(p.liveCpu, 3, 6); }
            if (mCell) { mCell.textContent = `${p.liveMemMb} ${tr('МБ', 'MB')}`; mCell.className = heatClass(p.liveMemMb, 150, 300); }
            if (dCell) { dCell.textContent = `${p.liveDisk.toFixed(1)} ${tr('МБ/с', 'MB/s')}`; dCell.className = heatClass(p.liveDisk, 0.5, 1.5); }
            if (nCell) { nCell.textContent = `${p.liveNet.toFixed(1)} ${tr('Мбит/с', 'Mbps')}`; nCell.className = heatClass(p.liveNet, 0.5, 1.0); }
        });
    } else {
        const perfCpu = document.getElementById('tm-perf-cpu');
        const perfMem = document.getElementById('tm-perf-mem');
        const perfCnt = document.getElementById('tm-perf-cnt');
        if (perfCpu) perfCpu.textContent = `${displayCpuLoad}%`;
        if (perfMem) perfMem.textContent = `${(totalMemMb / 1024).toFixed(1)} / 4.0 ${tr('ГБ', 'GB')}`;
        if (perfCnt) perfCnt.textContent = `${visibleProcs.length}`;
        drawCpuGraph();
    }
}

function renderTaskManagerContent() {
    const mount = document.getElementById('tm-mount');
    if (!mount) return;

    const deepTraceLvl = skillLevels['av_deep_trace'] || 0;
    const visibleProcs = getVisibleProcesses();
    const apps = visibleProcs.filter(p => p.group === 'app');
    const bgs = visibleProcs.filter(p => p.group !== 'app');
    const totalMemMb = visibleProcs.reduce((s, p) => s + (p.liveMemMb || p.memMb), 0);
    const memPct = Math.min(99, Math.round((totalMemMb / 4096) * 100));
    const totalDisk = Math.min(100, Math.round(visibleProcs.reduce((s, p) => s + (p.liveDisk || 0), 0) * 4));
    const totalNet = Math.min(100, Math.round(visibleProcs.reduce((s, p) => s + (p.liveNet || 0), 0) * 5));

    let tabBody = '';
    if (tmActiveTab === 'processes') {
        const renderRow = (p) => {
            const showPath = (playerRole === 'antivirus' && deepTraceLvl >= 1) || playerRole === 'virus';
            const canJump = playerRole === 'antivirus' && deepTraceLvl >= 3 && p.explorerPath;
            const pathHint = showPath
                ? `<div><span class="trace-path-pill">📁 ${p.path}</span>${canJump ? `<button type="button" class="tm-trace-btn" data-jump-path="${p.explorerPath}" title="Открыть папку процесса">📂 Папка</button>` : ''}</div>`
                : '';
            const hiddenTag = p.hidden
                ? (playerRole === 'virus'
                    ? ' <span class="badge-tag badge-suspect">Скрыт</span>'
                    : ' <span class="badge-tag badge-infected">👁️ Раскрыт (След ур.2)</span>')
                : '';
            return `
                <tr class="tm-proc-row ${selectedProcPid === p.pid ? 'selected' : ''}" data-pid="${p.pid}">
                    <td><strong>${p.name}</strong>${hiddenTag}${pathHint}</td>
                    <td id="tm-cpu-${p.pid}" class="${heatClass(p.liveCpu, 3, 6)}">${p.liveCpu.toFixed(1)}%</td>
                    <td id="tm-mem-${p.pid}" class="${heatClass(p.liveMemMb, 150, 300)}">${p.liveMemMb} МБ</td>
                    <td id="tm-disk-${p.pid}" class="${heatClass(p.liveDisk, 0.5, 1.5)}">${p.liveDisk.toFixed(1)} МБ/с</td>
                    <td id="tm-net-${p.pid}" class="${heatClass(p.liveNet, 0.5, 1.0)}">${p.liveNet.toFixed(1)} Мбит/с</td>
                </tr>
            `;
        };

        tabBody = `
            <table class="tm-table">
                <thead>
                    <tr>
                        <th>Имя</th>
                        <th><span id="tm-hdr-cpu" class="tm-metric-big">${displayCpuLoad}%</span><span class="tm-metric-sub">ЦП</span></th>
                        <th><span id="tm-hdr-mem" class="tm-metric-big">${memPct}%</span><span class="tm-metric-sub">Память</span></th>
                        <th><span id="tm-hdr-disk" class="tm-metric-big">${totalDisk}%</span><span class="tm-metric-sub">Диск</span></th>
                        <th><span id="tm-hdr-net" class="tm-metric-big">${totalNet}%</span><span class="tm-metric-sub">Сеть</span></th>
                    </tr>
                </thead>
                <tbody>
                    <tr class="tm-group-row"><td colspan="5">Приложения (${apps.length})</td></tr>
                    ${apps.map(renderRow).join('')}
                    <tr class="tm-group-row"><td colspan="5">Фоновые процессы (${bgs.length})</td></tr>
                    ${bgs.map(renderRow).join('')}
                </tbody>
            </table>
        `;
    } else {
        tabBody = `
            <div class="tm-perf-wrap">
                <div class="tm-perf-stats">
                    <div class="tm-stat-box"><small>Загрузка ЦП</small><strong id="tm-perf-cpu">${displayCpuLoad}%</strong></div>
                    <div class="tm-stat-box"><small>Память</small><strong id="tm-perf-mem">${(totalMemMb / 1024).toFixed(1)} / 4,0 ГБ</strong></div>
                    <div class="tm-stat-box"><small>Процессы</small><strong id="tm-perf-cnt">${visibleProcs.length}</strong></div>
                    <div class="tm-stat-box"><small>Порог прорыва</small><strong style="color:#dc2626;">85% ЦП</strong></div>
                </div>
                <canvas id="tm-cpu-canvas" width="760" height="230" style="width:100%;height:230px;border:1px solid rgba(148,163,184,0.35);border-radius:6px;background:var(--win-sidebar);"></canvas>
            </div>
        `;
    }

    const killDisabled = !selectedProcPid || playerRole !== 'antivirus';
    mount.innerHTML = `
        <div class="tm-menubar"><span>Файл</span><span>Параметры</span><span>Вид</span></div>
        <div class="tm-tabs">
            <button class="tm-tab ${tmActiveTab === 'processes' ? 'active' : ''}" data-tm-tab="processes">Процессы</button>
            <button class="tm-tab ${tmActiveTab === 'perf' ? 'active' : ''}" data-tm-tab="perf">Производительность</button>
        </div>
        <div class="tm-body">${tabBody}</div>
        <div class="tm-footer">
            <span style="font-size:11px;color:var(--win-muted);">
                ${playerRole === 'antivirus'
                    ? 'Выберите процесс и нажмите «Снять задачу» (КД 1.5с). Системные процессы не снимайте!'
                    : 'Внедряйте процессы в выбранные папки через «⚡ Дерево навыков»'}
            </span>
            <button class="os-btn secondary" id="btn-tm-kill" ${killDisabled ? 'disabled' : ''}>Снять задачу</button>
        </div>
    `;

    mount.querySelectorAll('[data-tm-tab]').forEach(btn => {
        btn.addEventListener('click', () => { tmActiveTab = btn.dataset.tmTab; renderTaskManagerContent(); });
    });

    mount.querySelectorAll('[data-jump-path]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openExplorer(btn.dataset.jumpPath);
            showToast('Глубокий след: открыта директория процесса');
        });
    });

    mount.querySelectorAll('[data-pid]').forEach(row => {
        row.addEventListener('click', () => { selectedProcPid = Number(row.dataset.pid); renderTaskManagerContent(); });
        row.addEventListener('dblclick', () => {
            if (playerRole === 'antivirus' && (skillLevels['av_deep_trace'] || 0) >= 3) {
                const p = processes.find(x => x.pid === Number(row.dataset.pid));
                if (p && p.explorerPath) {
                    openExplorer(p.explorerPath);
                    showToast(`Глубокий след: открыта папка процесса ${p.name}`);
                }
            }
        });
    });

    mount.querySelector('#btn-tm-kill')?.addEventListener('click', () => {
        const now = Date.now();
        if (now < killCooldownUntil) {
            showToast('Подождите 1.5 сек перед следующим снятием задачи.');
            return;
        }
        const idx = processes.findIndex(p => p.pid === selectedProcPid);
        if (idx < 0) return;
        const proc = processes[idx];
        killCooldownUntil = now + 1500;

        if (proc.isSystem) {
            points = Math.max(0, points - 5);
            updateStatsUI();
            showToast(`Критическая ошибка! «${proc.name}» — системный процесс (-5 ★).`);
            return;
        }
        if (proc.isBad) {
            processes.splice(idx, 1);
            selectedProcPid = null;
            points += 2;
            sendDuoAction('proc_remove', { pid: proc.pid });
            recalcBaseCpu();
            matchStats.procsKilled++;
            addAvSignature(3, `Процесс ${proc.name} снят (+2 ★, +3% сигнатуры)`);
            botObservePlayerAction('kill_proc', { kind: proc.kind });
        } else {
            processes.splice(idx, 1);
            selectedProcPid = null;
            points = Math.max(0, points - 2);
            recalcBaseCpu();
            showToast(`Вы закрыли обычную программу ${proc.name} (-2 ★).`);
        }
        renderTaskManagerContent();
    });

    if (tmActiveTab === 'perf') drawCpuGraph();
}

function drawCpuGraph() {
    const canvas = document.getElementById('tm-cpu-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1;
    for (let y = 0; y <= h; y += h / 4) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x <= w; x += w / 10) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    const y85 = h - (85 / 100) * h;
    ctx.strokeStyle = 'rgba(220,38,38,0.65)';
    ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(0, y85); ctx.lineTo(w, y85); ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    cpuHistory.forEach((val, i) => {
        const x = (i / Math.max(1, cpuHistory.length - 1)) * w;
        const y = h - (val / 100) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(2, 132, 199, 0.38)');
    grad.addColorStop(1, 'rgba(2, 132, 199, 0.04)');
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    cpuHistory.forEach((val, i) => {
        const x = (i / Math.max(1, cpuHistory.length - 1)) * w;
        const y = h - (val / 100) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.stroke();
}

function openSkillsWindow() {
    const title = playerRole === 'virus' ? '🌳 Дерево прокачки Вируса' : '🌳 Дерево прокачки Антивируса';
    openWindow('skills', title, '<div id="skills-mount" style="display:flex;flex-direction:column;height:100%;"></div>', 'win-wide');
    renderSkillsContent();
}

function getAllSkillNodes() {
    return [...VIRUS_SKILL_TREE, ...AV_SKILL_TREE].flatMap(b => b.nodes);
}

function findSkillDef(id) {
    return getAllSkillNodes().find(s => s.id === id);
}

function renderSkillsContent() {
    const mount = document.getElementById('skills-mount');
    if (!mount) return;

    const tree = playerRole === 'virus' ? VIRUS_SKILL_TREE : AV_SKILL_TREE;
    const allNodes = tree.flatMap(b => b.nodes);
    if (!selectedSkillId || !allNodes.some(n => n.id === selectedSkillId)) {
        selectedSkillId = allNodes[0].id;
    }
    const now = Date.now();
    const isV = playerRole === 'virus';

    const colsHtml = tree.map(branch => {
        const nodesHtml = branch.nodes.map((sk, idx) => {
            const lvl = skillLevels[sk.id] || 0;
            const maxLvl = sk.levels ? sk.levels.length : 1;
            const reqMet = !sk.requires || (skillLevels[sk.requires] || 0) >= 1;
            const isUnlocked = lvl > 0;
            const isMaxed = lvl >= maxLvl;
            const isSel = selectedSkillId === sk.id;

            const linkHtml = idx > 0
                ? `<div class="st-v2-link ${reqMet ? (isV ? 'lit-virus' : 'lit') : ''}"></div>`
                : '';

            const pipsHtml = Array.from({ length: maxLvl }, (_, i) =>
                `<span class="skill-pip ${i < lvl ? 'filled' : ''}"></span>`
            ).join('');

            const qLockedNode = isV && (sk.id === 'v_leak' || sk.id === 'v_gate_lock') && !avQuarantineOpen;

            let cls = '';
            if (!reqMet || qLockedNode) cls = 'locked';
            else if (isMaxed) cls = 'maxed';
            else if (isUnlocked) cls = isV ? 'unlocked-virus' : 'unlocked';

            const cdLeft = Math.max(0, Math.ceil(((skillCooldowns[sk.id] || 0) - now) / 1000));
            const subTxt = qLockedNode
                ? '🔒 Карантин закрыт'
                : (!reqMet ? '🔒 Закрыто' : (cdLeft > 0 ? `⏳ ${cdLeft}с` : (isUnlocked ? (sk.passive ? 'Пассив' : `${sk.useCost}★`) : `Открыть: ${sk.levels[0]}★`)));

            return `
                ${linkHtml}
                <button type="button" class="st-v2-node ${cls} ${isSel ? 'selected' : ''}" data-select-skill="${sk.id}">
                    <span class="st-v2-ico">${sk.icon || '⚡'}</span>
                    <span class="st-v2-name">${sk.name}</span>
                    <div class="skill-pips">${pipsHtml}</div>
                    <span class="st-v2-sub">${subTxt}</span>
                </button>
            `;
        }).join('');

        return `
            <div class="st-v2-col">
                <div class="st-v2-col-title">${branch.label}</div>
                ${nodesHtml}
            </div>
        `;
    }).join('');

    const sel = findSkillDef(selectedSkillId) || allNodes[0];
    const sLvl = skillLevels[sel.id] || 0;
    const sMax = sel.levels ? sel.levels.length : 1;
    const sReqMet = !sel.requires || (skillLevels[sel.requires] || 0) >= 1;
    const sReqName = sel.requires ? (findSkillDef(sel.requires)?.name || sel.requires) : '';
    const sUnlocked = sLvl > 0;
    const sMaxed = sLvl >= sMax;
    const sNextCost = !sMaxed ? sel.levels[sLvl] : 0;
    const sCd = Math.max(0, Math.ceil(((skillCooldowns[sel.id] || 0) - now) / 1000));

    const quarantineBlocked = isV && (sel.id === 'v_leak' || sel.id === 'v_gate_lock') && !avQuarantineOpen;

    let inspBtns = '';
    if (quarantineBlocked) {
        inspBtns = `<span class="skill-req-tag">🔒 Недоступно: Антивирус ещё не открыл Карантин</span>`;
    } else if (!sReqMet) {
        inspBtns = `<span class="skill-req-tag">🔒 Сначала откройте: ${sReqName}</span>`;
    } else {
        if (!sMaxed) {
            inspBtns += `<button type="button" class="os-btn" data-unlock-skill="${sel.id}">${sUnlocked ? `Улучшить ур.${sLvl + 1}` : 'Открыть'} (${sNextCost}★)</button>`;
        }
        if (sUnlocked && !sel.passive) {
            const label = sCd > 0 ? `Откат ${sCd}с` : `Применить (${sel.useCost}★)`;
            inspBtns += `<button type="button" class="os-btn ${isV ? 'danger' : 'success'}" data-use-skill="${sel.id}" data-use-cost="${sel.useCost}" ${sCd > 0 ? 'disabled' : ''}>${label}</button>`;
        } else if (sUnlocked && sel.passive && sMaxed) {
            inspBtns += `<span class="badge-tag badge-safe">Макс. уровень</span>`;
        }
    }

    const previewBtn = '';

    mount.innerHTML = `
        <div class="st-v2-shell">
            <div class="st-v2-topbar">
                <span>Баланс: <strong id="skills-live-balance" style="color:#fbbf24;">★ ${points}</strong> &nbsp;|&nbsp; ЦП: <strong>${displayCpuLoad}%</strong> &nbsp;|&nbsp; Доход: <strong style="color:#4ade80;">+${getCurrentPassivePer10s() * 6}★/мин</strong></span>
                <div style="display:flex;gap:8px;align-items:center;">
                    <span style="color:#94a3b8;font-size:11px;">Нажмите на узел, чтобы прокачать или применить</span>
                    ${previewBtn}
                </div>
            </div>
            <div class="st-v2-canvas">${colsHtml}</div>
            <div class="st-v2-inspector">
                <div class="st-v2-insp-info">
                    <div class="st-v2-insp-title">${sel.icon || '⚡'} ${sel.name} <span style="font-size:11px;color:#38bdf8;font-weight:600;">(Ур. ${sLvl}/${sMax})</span></div>
                    <div class="st-v2-insp-desc">${sel.desc}</div>
                </div>
                <div class="st-v2-insp-actions">${inspBtns}</div>
            </div>
        </div>
    `;

    mount.querySelectorAll('[data-select-skill]').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedSkillId = btn.dataset.selectSkill;
            renderSkillsContent();
        });
    });
    mount.querySelectorAll('[data-unlock-skill]').forEach(btn => {
        btn.addEventListener('click', () => unlockSkill(btn.dataset.unlockSkill));
    });
    mount.querySelectorAll('[data-use-skill]').forEach(btn => {
        btn.addEventListener('click', () => useSkill(btn.dataset.useSkill));
    });
    mount.querySelector('#btn-preview-sabotage')?.addEventListener('click', () => {
        triggerCrashSabotageVisuals(true);
    });
}

function unlockSkill(id) {
    const sk = findSkillDef(id);
    if (!sk) return;
    if ((id === 'v_leak' || id === 'v_gate_lock') && !avQuarantineOpen) {
        showToast('🔒 Улучшения Карантина недоступны, пока Антивирус не откроет Denial Guard!');
        return;
    }
    if (sk.requires && !(skillLevels[sk.requires] > 0)) {
        showToast('Сначала откройте предыдущий навык в ветке!');
        return;
    }
    const lvl = skillLevels[id] || 0;
    const cost = sk.levels ? sk.levels[lvl] : 0;
    if (points < cost) {
        showToast(`Недостаточно баллов! Нужно ${cost} ★ (сейчас ${points} ★).`);
        return;
    }
    points -= cost;
    skillLevels[id] = lvl + 1;
    updateStatsUI();
    showToast(`Навык «${sk.name}» прокачан до ур. ${lvl + 1}!`);
    renderSkillsContent();
    if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
    if (document.getElementById('win-antivirus')) openAntivirus();
    if (document.getElementById('win-explorer')) renderExplorerContent();
}

function useSkill(id) {
    const sk = findSkillDef(id);
    if (!sk) return;
    const now = Date.now();
    if ((skillCooldowns[id] || 0) > now) return;
    if (points < (sk.useCost || 0)) {
        showToast(`Недостаточно баллов! Нужно ${sk.useCost} ★.`);
        return;
    }
    if ((id === 'v_leak' || id === 'v_gate_lock') && !avQuarantineOpen) {
        showToast('🔒 Карантин закрыт Антивирусом! Атаковать можно только пока Антивирус держит Denial Guard открытым.');
        return;
    }

    const executeEffect = (deployChoice = null) => {
        if (points < (sk.useCost || 0)) {
            showToast(`Недостаточно баллов! Нужно ${sk.useCost} ★.`);
            return;
        }
        points -= (sk.useCost || 0);
        if (sk.cdSec) skillCooldowns[id] = Date.now() + sk.cdSec * 1000;
        updateStatsUI();

        const ts = Date.now();
        const lvl = skillLevels[id] || 1;

        if (id === 'v_small_junk') spawnJunkProcess('small', false, deployChoice?.folder?.displayPath, deployChoice?.folder?.explorerPath, deployChoice?.name);
        else if (id === 'v_microvirus') spawnJunkProcess('micro', false, deployChoice?.folder?.displayPath, deployChoice?.folder?.explorerPath, deployChoice?.name);
        else if (id === 'v_core_gen') spawnJunkProcess('core_gen', false, deployChoice?.folder?.displayPath, deployChoice?.folder?.explorerPath, deployChoice?.name);
        else if (id === 'v_cpu_spike') {
            cpuTempOffset = 20;
            cpuTempOffsetUntil = ts + 25000;
            recalcBaseCpu();
            sendDuoAction('sabotage', { sabotageType: 'cpu_spike', durSec: 25 });
            showToast('🔥 Разгон ЦП: нагрузка выросла на +20% на 25 секунд!');
            setTimeout(() => { recalcBaseCpu(); }, 25500);
        } else if (id === 'av_cpu_flush') {
            cpuTempOffset = -20;
            cpuTempOffsetUntil = ts + 25000;
            let killed = 0;
            processes = processes.filter(p => {
                if (p.isBad && killed < 2) { killed++; sendDuoAction('proc_remove', { pid: p.pid }); return false; }
                return true;
            });
            recalcBaseCpu();
            showToast(`❄️ Экстренное охлаждение: ЦП снижен на −20% (25с) и снято процессов: ${killed}!`);
            setTimeout(() => { recalcBaseCpu(); }, 25500);
        }
        else if (id === 'v_hide_tm') {
            const target = processes.find(p => p.isBad && !p.hidden);
            if (target) { target.hidden = true; sendDuoAction('proc_hide', { pid: target.pid }); showToast(`Процесс ${target.name} скрыт в Диспетчере!`); }
            else showToast('Сначала запустите мусорный процесс, чтобы скрыть его.');
        } else if (id === 'v_ghost') {
            ghostProtocolUntil = ts + 30000;
            showToast('Призрачный протокол активен на 30 сек!');
        } else if (id === 'v_popup') {
            const count = lvl === 3 ? 7 : (lvl === 2 ? 5 : 3);
            sendDuoAction('sabotage', { sabotageType: 'popup', count });
            showToast(`Рекламный спам (Ур.${lvl}): отправлено ${count} баннеров Антивирусу (не исчезнут, пока не закроет)!`);
        } else if (id === 'v_dropper') {
            const count = lvl >= 2 ? 3 : 2;
            const dropped = dropJunkAppsOnDesktop(count, true);
            sendDuoAction('sabotage', { sabotageType: 'dropper', count, message: dropped.map(d => d.label).join(', ') });
            showToast(`Дроппер: на рабочий стол Антивируса установлено программ: ${dropped.length}`);
        } else if (id === 'v_jam') {
            const durSec = lvl === 3 ? 16 : (lvl === 2 ? 12 : 8);
            dropJunkAppsOnDesktop(1, true);
            sendDuoAction('sabotage', { sabotageType: 'jam', durSec });
            showToast(`Сбой системы (Ур.${lvl}): глитчи на ${durSec}с + установка мусора на стол Антивируса!`);
        } else if (id === 'v_crash') {
            if (ts < tmShieldUntil) {
                skillCooldowns[id] = ts + sk.cdSec * 2000;
                showToast('Тотальный сбой отражён щитом Диспетчера! Откат удвоен.');
            } else {
                dropJunkAppsOnDesktop(2, true);
                sendDuoAction('sabotage', { sabotageType: 'crash', count: 12, durSec: 10 });
                showToast('Тотальный сбой отправлен Антивирусу: тряска + 12 баннеров + 2 мусорные программы!');
            }
        } else if (id === 'v_leak') {
            const qFiles = getAllFiles().filter(f => f.quarantined);
            const releaseCount = Math.min(qFiles.length, lvl >= 2 ? 2 : 1);
            if (releaseCount > 0) {
                for (let i = 0; i < releaseCount; i++) {
                    qFiles[i].quarantined = false;
                    qFiles[i].qProgress = 0;
                }
                recalcBaseCpu();
                showToast(`Утечка! Из Карантина освобождено файлов: ${releaseCount}.`);
            } else showToast('В Карантине пока нет файлов.');
        } else if (id === 'v_gate_lock') {
            const dur = lvl >= 2 ? 22000 : 15000;
            gateLockedUntil = ts + dur;
            showToast(`Шлюз Карантина заблокирован на ${dur / 1000} сек!`);
        } else if (id === 'av_tm_shield') {
            tmShieldUntil = ts + (lvl >= 2 ? 15000 : 10000);
            showToast(`Щит Диспетчера задач активирован на ${lvl >= 2 ? 15 : 10} сек!`);
        } else if (id === 'av_radar') {
            if (ts < ghostProtocolUntil) showToast('Радар заглушён Призрачным протоколом Вируса!');
            else {
                const threats = getAllFiles().filter(f => f.infected && !f.quarantined);
                threats.forEach(f => { f.detected = true; });
                showToast(`Радар угроз выявил заражений: ${threats.length}`);
                if (document.getElementById('win-explorer')) renderExplorerContent();
            }
        } else if (id === 'av_ui_reset') {
            clearAllSabotageVisuals();
            botObservePlayerAction('ui_reset', {});
            showToast('Экстренная перезагрузка UI: все баннеры, тряска и глитчи сняты!');
        } else if (id === 'av_batch_clean') {
            const smallQ = getAllFiles().filter(f => f.quarantined && f.infected && f.sizeClass === 'small').slice(0, 2);
            smallQ.forEach(f => { f.infected = false; f.quarantined = false; f.detected = false; points += f.cleanReward; });
            recalcBaseCpu();
            showToast(`Пакетно очищено малых файлов: ${smallQ.length}`);
        } else if (id === 'av_q_scanner') {
            runAntivirusScan(0.9);
        }

        renderSkillsContent();
        if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
    };

    const deployKind = id === 'v_core_gen' ? 'core_gen' : (id === 'v_microvirus' ? 'micro' : (id === 'v_small_junk' ? 'small' : null));

    const runWithOptionalMiniGame = (deployChoice = null) => {
        if (sk.mgTier) {
            launchTierMiniGame({
                tier: sk.mgTier,
                title: `Активация: ${sk.name}`,
                onSuccess: () => executeEffect(deployChoice),
                onFail: () => {
                    skillCooldowns[id] = Date.now() + 4000;
                    showToast(`Активация «${sk.name}» сорвалась (откат 4с).`);
                }
            });
        } else {
            executeEffect(deployChoice);
        }
    };

    if (deployKind) {
        openFolderPicker(sk.name, deployKind, (deployChoice) => runWithOptionalMiniGame(deployChoice));
    } else {
        runWithOptionalMiniGame(null);
    }
}

let sabotageTimeouts = [];

function clearAllSabotageVisuals() {
    sabotageTimeouts.forEach(t => clearTimeout(t));
    sabotageTimeouts = [];
    document.body.classList.remove('system-jammed', 'sabotage-crash');
    document.getElementById('glitch-overlay')?.classList.add('hidden');
    const layer = document.getElementById('sabotage-layer');
    if (layer) layer.innerHTML = '';
}

function triggerSystemJamVisuals(durSec = 10) {
    document.body.classList.add('system-jammed');
    document.getElementById('glitch-overlay')?.classList.remove('hidden');
    sabotageTimeouts.push(setTimeout(() => {
        document.body.classList.remove('system-jammed');
        if (!document.body.classList.contains('sabotage-crash')) {
            document.getElementById('glitch-overlay')?.classList.add('hidden');
        }
    }, durSec * 1000));
}

function triggerCrashSabotageVisuals(isPreview = false) {
    if (!isPreview) {
        document.getElementById('win-taskmgr')?.remove();
    }
    document.body.classList.add('sabotage-crash');
    document.getElementById('glitch-overlay')?.classList.remove('hidden');
    spawnPopupWave(12, 210);
    showToast(isPreview ? 'Предпросмотр Тотального Crash (снимется через 9с или закройте баннеры)' : 'КРИТИЧЕСКИЙ СБОЙ UI! Используйте «Экстренную перезагрузку UI»!');

    sabotageTimeouts.push(setTimeout(() => {
        document.body.classList.remove('sabotage-crash');
        document.getElementById('glitch-overlay')?.classList.add('hidden');
    }, 9000));
}

const SPAM_AD_TEXTS = [
    { head: '⚠️ КРИТИЧЕСКАЯ ОШИБКА 0x404', body: 'Обнаружено 999 угроз! Нажмите сюда для срочной очистки!' },
    { head: '🎁 ВЫ ВЫИГРАЛИ ПРИЗ!', body: 'Поздравляем! Вы миллионный пользователь Denial OS!' },
    { head: '🔥 УСКОРИТЕЛЬ ЦП 300%', body: 'Скачайте бесплатный RAM Booster прямо сейчас!' },
    { head: '🚨 СИСТЕМА ПЕРЕГРЕТА', body: 'Срочно обновите драйвер кулера, иначе сгорит монитор!' },
    { head: '💸 БЕСПЛАТНАЯ ПЕНСИЯ', body: 'Вам начислена доплата! Введите пароль от системы!' },
    { head: '⚡ ОБНОВЛЕНИЕ FLASH PLAYER', body: 'Требуется немедленная установка плагина версии 99.4!' }
];

function spawnPopupWave(count = 4, delayMs = 240) {
    for (let i = 0; i < count; i++) {
        sabotageTimeouts.push(setTimeout(() => {
            spawnSinglePopupBanner();
        }, i * delayMs));
    }
}

function spawnSinglePopupBanner() {
    const layer = document.getElementById('sabotage-layer');
    if (!layer) return;
    const ad = SPAM_AD_TEXTS[Math.floor(Math.random() * SPAM_AD_TEXTS.length)];
    const maxW = Math.max(120, window.innerWidth - 340);
    const maxH = Math.max(100, window.innerHeight - 280);

    const b = document.createElement('div');
    b.className = 'popup-banner';
    b.style.left = `${20 + Math.floor(Math.random() * maxW)}px`;
    b.style.top = `${10 + Math.floor(Math.random() * maxH)}px`;
    b.innerHTML = `
        <div class="popup-banner-head">
            <span>${ad.head}</span>
            <button class="popup-fake-close" title="Закрыть">✕</button>
        </div>
        <div class="popup-banner-body">
            <strong>${ad.body}</strong><br><br>
            <button class="os-btn danger btn-real-close">Закрыть окно</button>
        </div>
    `;
    let dodged = false;
    b.querySelector('.popup-fake-close').addEventListener('click', () => {
        if (!dodged) {
            dodged = true;
            b.style.left = `${20 + Math.floor(Math.random() * maxW)}px`;
            b.style.top = `${10 + Math.floor(Math.random() * maxH)}px`;
        } else b.remove();
    });
    b.querySelector('.btn-real-close').addEventListener('click', () => b.remove());
    layer.appendChild(b);
}

function infectFile(fileId) {
    const now = Date.now();
    if (now < infectCooldownUntil) {
        showToast(`Перезарядка заражения: подождите ${Math.ceil((infectCooldownUntil - now) / 1000)}с`);
        return;
    }
    const f = findFileById(fileId);
    if (!f || f.infected) return;
    if (now < f.immuneUntil) {
        showToast('Файл защищён Иммунитетом!');
        return;
    }

    let tier = 1;
    let cdSec = 4;
    if (f.sizeClass === 'large') {
        tier = 2;
        cdSec = 11;
    } else if (f.sizeClass === 'medium') {
        tier = 1;
        cdSec = 7;
    }

    launchTierMiniGame({
        tier,
        title: `Заражение: ${f.name}`,
        onSuccess: () => {
            f.infected = true;
            f.detected = false;
            points += f.infectReward;
            sendDuoAction('file_update', { id: f.id, infected: true, detected: false });
            matchStats.filesInfected++;
            botObservePlayerAction('infect_file', { fileId: f.id });
            infectCooldownUntil = Date.now() + cdSec * 1000;
            recalcBaseCpu();
            pulsePointsUI();
            showToast(`Файл «${f.name}» заражён! (+${f.infectReward} ★, откат ${cdSec}с)`);
            renderExplorerContent();
            if (document.getElementById('win-skills')) renderSkillsContent();
        },
        onFail: () => {
            infectCooldownUntil = Date.now() + 3000;
            showToast(`Заражение «${f.name}» сорвалось (откат 3с).`);
            renderExplorerContent();
        }
    });
}

function cleanFileManually(fileId) {
    const f = findFileById(fileId);
    if (!f || f.deleted || f.quarantined) return;

    if (f.isSystem && !f.infected) {
        points = Math.max(0, points - 6);
        updateStatsUI();
        showToast(`ОШИБКА! «${f.name}» — чистый системный файл! (-6 ★)`);
        return;
    }

    if (!f.infected) {
        points = Math.max(0, points - 2);
        updateStatsUI();
        showToast(`Файл «${f.name}» чистый — угроз не найдено (-2 ★).`);
        return;
    }

    let tier = 1;
    if (f.sizeClass === 'large') {
        tier = 3;
    } else if (f.sizeClass === 'medium') {
        tier = 2;
    }
    launchTierMiniGame({
        tier,
        title: `Ручная очистка: ${f.name}`,
        extraTimeSec: skillLevels['av_code_opt'] ? 10 : 0,
        onSuccess: () => {
            f.infected = false;
            f.detected = false;
            points += f.cleanReward;
            sendDuoAction('file_update', { id: f.id, infected: false, detected: false });
            if (f.sizeClass === 'large' && skillLevels['av_safe_mode']) {
                f.immuneUntil = Date.now() + 60000;
            }
            recalcBaseCpu();
            pulsePointsUI();
            matchStats.filesCleaned++;
            let sigGain = 6;
            if (f.sizeClass === 'large') {
                sigGain = 15;
            } else if (f.sizeClass === 'medium') {
                sigGain = 10;
            }
            addAvSignature(sigGain, `Файл «${f.name}» очищен вручную (+${f.cleanReward} ★, +${sigGain}% сигнатуры)`);
            if (document.getElementById('win-explorer')) renderExplorerContent();
            if (document.getElementById('win-antivirus')) openAntivirus();
            if (document.getElementById('win-skills')) renderSkillsContent();
        },
        onFail: () => {
            showToast(`Очистка «${f.name}» сорвалась — вирус всё ещё в файле!`);
        }
    });
}

function quarantineFile(fileId) {
    if (!isQuarantineUnlocked()) {
        showToast('🔒 Карантин закрыт! Сначала купите «Открыть Карантин» (20★) в Дереве навыков (ветка Изолятор).');
        return;
    }
    const now = Date.now();
    if (now < gateLockedUntil) {
        showToast('Шлюз Карантина заблокирован Вирусом!');
        return;
    }
    const qCount = getAllFiles().filter(x => x.quarantined).length;
    if (qCount >= getQuarantineLimit()) {
        showToast(`Карантин переполнен (${qCount}/${getQuarantineLimit()}). Очистите файлы в Denial Guard!`);
        return;
    }

    const f = findFileById(fileId);
    if (!f || f.quarantined) return;

    if (f.isSystem && !f.infected) {
        points = Math.max(0, points - 6);
        updateStatsUI();
        showToast(`ОШИБКА! «${f.name}» — чистый системный файл! (-6 ★)`);
        return;
    }

    f.quarantined = true;
    f.qProgress = 0;
    sendDuoAction('file_update', { id: f.id, quarantined: true });
    botObservePlayerAction('quarantine_file', { fileId: f.id, infected: f.infected });
    if (f.infected) {
        points += 2;
        pulsePointsUI();
        addAvSignature(4, `Угроза «${f.name}» изолирована (+2 ★, +4% сигнатуры)`);
    } else {
        points = Math.max(0, points - 2);
        showToast(`«${f.name}» оказался чистым файлом (-2 ★).`);
    }
    recalcBaseCpu();
    renderExplorerContent();
    if (document.getElementById('win-antivirus')) openAntivirus();
}

function cleanQuarantinedFile(fileId) {
    const f = findFileById(fileId);
    if (!f || !f.quarantined) return;

    if (!f.infected) {
        f.quarantined = false;
        showToast(`Чистый файл «${f.name}» возвращён из Карантина.`);
        recalcBaseCpu();
        openAntivirus();
        if (document.getElementById('win-explorer')) renderExplorerContent();
        return;
    }

    let tier = 1;
    if (f.sizeClass === 'large') {
        tier = 3;
    } else if (f.sizeClass === 'medium') {
        tier = 2;
    }
    launchTierMiniGame({
        tier,
        title: `Очистка файла: ${f.name}`,
        extraTimeSec: skillLevels['av_code_opt'] ? 10 : 0,
        onSuccess: () => {
            f.quarantined = false;
            f.infected = false;
            f.detected = false;
            points += f.cleanReward;
            sendDuoAction('file_update', { id: f.id, quarantined: false, infected: false, detected: false });
            if (f.sizeClass === 'large' && skillLevels['av_safe_mode']) {
                f.immuneUntil = Date.now() + 60000;
            }
            recalcBaseCpu();
            pulsePointsUI();
            matchStats.filesCleaned++;
            let sigGain = 6;
            if (f.sizeClass === 'large') {
                sigGain = 15;
            } else if (f.sizeClass === 'medium') {
                sigGain = 10;
            }
            addAvSignature(sigGain, `Файл «${f.name}» вылечен (+${f.cleanReward} ★, +${sigGain}% сигнатуры)`);
            openAntivirus();
            if (document.getElementById('win-explorer')) renderExplorerContent();
            if (document.getElementById('win-skills')) renderSkillsContent();
        },
        onFail: () => {
            showToast(`Очистка «${f.name}» не завершена — файл остаётся в Карантине.`);
        }
    });
}

function runAntivirusScan(forcedChance = null) {
    if (Date.now() < ghostProtocolUntil) {
        showToast('Сканер не обнаружил угроз (возможны помехи).');
        return;
    }
    const heurLvl = skillLevels['av_heuristics'] || 0;
    const chance = forcedChance ?? Math.min(0.95, 0.55 + heurLvl * 0.1 - 0.15);
    const threats = getAllFiles().filter(f => f.infected && !f.quarantined);
    let found = 0;
    let newlyFound = 0;
    threats.forEach(f => {
        if (Math.random() < chance) {
            if (!f.detected) newlyFound++;
            f.detected = true;
            found++;
        }
    });
    if (newlyFound > 0) {
        addAvSignature(newlyFound * 2);
    }
    showToast(`Сканирование завершено. Найдено угроз: ${found}${newlyFound > 0 ? ` (+${newlyFound * 2}% сигнатуры)` : ''}`);
    openAntivirus();
    if (document.getElementById('win-explorer')) renderExplorerContent();
}

function openAntivirus() {
    if (playerRole === 'virus') {
        if (matchPhase === 'preparation') {
            openWindow('antivirus', 'Denial Guard', '<div class="win-pad"><div class="q-lock-box"><h3>🔒 Denial Guard отключён</h3><p style="margin-top:8px;color:var(--win-muted);font-size:12px;">Антивирус спит на время фазы подготовки.</p></div></div>', 'win-compact');
            return;
        }
        if (!avQuarantineOpen) {
            openWindow('antivirus', 'Denial Guard — Карантин закрыт', `
                <div class="win-pad">
                    <div class="q-lock-box">
                        <h3 style="color:#dc2626;margin-bottom:8px;">🔒 Карантин закрыт Антивирусом</h3>
                        <p style="font-size:12px;color:var(--win-muted);line-height:1.5;">
                            Вы можете заглянуть в Карантин и использовать атаки «Утечка» / «Блокировка шлюза» <strong>только после того, как Антивирус купит и откроет Карантин в Denial Guard</strong>.
                        </p>
                    </div>
                </div>
            `, 'win-compact');
            return;
        }
    } else {

        if (isQuarantineUnlocked() && !avQuarantineOpen) {
            avQuarantineOpen = true;
            sendDuoAction('quarantine_window', { open: true });
        }
    }

    const files = getAllFiles().filter(f => !f.deleted);
    const detected = files.filter(f => f.infected && f.detected && !f.quarantined);
    const qFiles = files.filter(f => f.quarantined);
    const qUnlocked = playerRole === 'virus' ? true : isQuarantineUnlocked();
    const limit = getQuarantineLimit();
    const deepTraceLvl = skillLevels['av_deep_trace'] || 0;

    const detectedHtml = detected.length ? detected.map(f => {
        const info = getFileFullPath(f.id);
        const pathBlock = (deepTraceLvl >= 1 && info)
            ? `<div><span class="trace-path-pill">📁 ${info.displayFolder}</span></div>
               <div style="font-size:10px;color:var(--win-muted);margin-top:2px;">${deepTraceLvl >= 3 ? 'Двойной клик или кнопка справа откроет эту папку' : 'Перейдите в эту папку в Проводнике и очистите/удалите файл вручную'}</div>`
            : `<div style="font-size:11px;color:var(--win-muted);">Прокачайте «Глубокий след ур.1» (20★), чтобы увидеть путь к заражённой папке</div>`;
        const jumpBtn = (deepTraceLvl >= 3 && info)
            ? `<button type="button" class="os-btn secondary" data-av-jump="${info.folderPath}">📂 Открыть папку</button>`
            : '';
        return `
            <div class="av-threat-row" data-av-dbl-jump="${deepTraceLvl >= 3 && info ? info.folderPath : ''}" title="${deepTraceLvl >= 3 ? 'Двойной клик откроет папку файла' : 'Быстрый переход в папку открывается на 3-м уровне Глубокого следа'}">
                <div>
                    <strong>⚠️ ${f.name}</strong> <span style="font-size:11px;color:var(--win-muted);">(${formatSize(f.sizeKb)})</span>
                    ${pathBlock}
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0;">
                    ${jumpBtn}
                </div>
            </div>
        `;
    }).join('') : '<p style="color:var(--win-muted);font-size:12px;">Обнаруженных угроз пока нет. Запустите сканирование.</p>';

    let qSectionHtml = '';
    if (!qUnlocked) {
        qSectionHtml = `
            <div class="q-lock-box" style="margin-top:8px;">
                <h4 style="color:#dc2626;margin-bottom:6px;">🔒 Карантин закрыт</h4>
                <p style="font-size:12px;color:var(--win-muted);margin-bottom:10px;">
                    Карантин изначально недоступен. Купите навык <strong>«Открыть Карантин» (20★)</strong> в ветке «Изолятор», либо очищайте заражённые файлы вручную прямо в их папках.
                </p>
                <button type="button" class="os-btn" id="btn-av-buy-q">🌳 Открыть Дерево навыков</button>
            </div>
        `;
    } else {
        const maxParallel = getQuarantineParallelLimit();
        const speedMult = getQuarantineSpeedMult();
        const qRows = qFiles.length ? qFiles.map((f, idx) => {
            const isProcessing = idx < maxParallel;
            const pct = Math.round(f.qProgress || 0);
            const totalSec = Math.max(4, getQuarantineHealDurationSec(f) / speedMult);
            const remSec = Math.max(1, Math.ceil(totalSec * (1 - (f.qProgress || 0) / 100)));
            const stHtml = isProcessing
                ? `<span class="q-status-txt" id="q-status-${f.id}">🔄 Проверка: ${pct}% (~${remSec}с)</span>`
                : `<span class="q-status-txt queued" id="q-status-${f.id}">⏳ В очереди</span>`;
            return `
            <div class="quarantine-row">
                <div class="q-item-info">
                    <div class="q-item-top">
                        <span><strong>${f.name}</strong> <span style="color:var(--win-muted);">(${formatSize(f.sizeKb)})</span></span>
                        ${playerRole === 'antivirus' ? stHtml : '<span class="badge-tag badge-suspect">Изолирован</span>'}
                    </div>
                    ${playerRole === 'antivirus' ? `<div class="q-prog-track"><div class="q-prog-fill" id="q-bar-${f.id}" style="width:${pct}%;"></div></div>` : ''}
                </div>
                ${playerRole === 'antivirus'
                    ? `<button class="os-btn success" data-clean-id="${f.id}" title="Ускорить очистку вручную через мини-игру">⚡ Вручную</button>`
                    : ''}
            </div>
            `;
        }).join('') : '<p style="color:var(--win-muted);font-size:12px;">Карантин пуст.</p>';
        qSectionHtml = `<h4 style="margin:14px 0 8px;">Карантин (${qFiles.length} / ${limit}) <span style="font-weight:500;font-size:11px;color:var(--win-muted);">• Потоков: ${maxParallel} • Скорость: ${speedMult.toFixed(2)}x</span></h4>${qRows}`;
    }

    const finalBtnHtml = (playerRole === 'antivirus' && avSignature >= 100)
        ? `<button class="os-btn danger" id="btn-av-launch-final" style="width:100%;padding:9px;margin-bottom:12px;font-size:13px;">🔥 СИГНАТУРА 100% — АТАКОВАТЬ ЯДРО ВИРУСА (USB_CORE)</button>`
        : '';

    const html = `
        <div class="win-pad">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <h3>Denial Guard — Центр безопасности</h3>
                <span class="badge-tag ${avSignature >= 100 ? 'badge-safe' : 'badge-suspect'}">Сигнатура: ${avSignature}% / 100%</span>
            </div>
            <div class="av-sig-bar-wrap">
                <div class="av-sig-bar-fill" style="width:${avSignature}%;"></div>
            </div>
            ${finalBtnHtml}
            ${playerRole === 'antivirus' ? `
                <p style="margin-bottom:10px;color:var(--win-muted);font-size:12px;">
                    Шанс сканера: ${55 + (skillLevels['av_heuristics'] || 0) * 10}% • Глубокий след: Ур.${deepTraceLvl}/3 ${deepTraceLvl >= 3 ? '(двойной клик открывает папку!)' : ''}
                </p>
                <div style="display:flex;gap:8px;margin-bottom:14px;">
                    <button class="os-btn" id="btn-run-scan">🔍 Сканировать систему</button>
                    <button class="os-btn secondary" id="btn-open-exp-av">📁 Открыть Проводник</button>
                </div>
            ` : '<p style="margin-bottom:12px;color:#16a34a;font-size:12px;font-weight:700;">🟢 Антивирус открыл Карантин — шлюз открыт для атак!</p>'}

            <h4 style="margin:8px 0 8px;">Обнаруженные угрозы (${detected.length})</h4>
            ${detectedHtml}

            ${qSectionHtml}
        </div>
    `;
    const win = openWindow('antivirus', 'Denial Guard — Антивирус', html);
    win.querySelector('#btn-run-scan')?.addEventListener('click', () => runAntivirusScan());
    win.querySelector('#btn-open-exp-av')?.addEventListener('click', () => openExplorer('root'));
    win.querySelector('#btn-av-launch-final')?.addEventListener('click', () => startPhase5Final('antivirus'));
    win.querySelector('#btn-av-buy-q')?.addEventListener('click', () => openSkillsWindow());

    win.querySelectorAll('[data-av-jump]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openExplorer(btn.dataset.avJump);
        });
    });
    win.querySelectorAll('[data-av-dbl-jump]').forEach(row => {
        const targetPath = row.dataset.avDblJump;
        if (!targetPath) return;
        row.addEventListener('dblclick', () => {
            openExplorer(targetPath);
            showToast('Глубокий след (Ур.3): открыта папка с угрозой!');
        });
    });
    win.querySelectorAll('[data-clean-id]').forEach(btn => {
        btn.addEventListener('click', () => cleanQuarantinedFile(btn.dataset.cleanId));
    });
}

function tryLaunchFinalFromUsb() {
    if (playerRole === 'virus') {
        if (baseCpuLoad >= 85) {
            startPhase5Final('virus');
        } else {
            showToast(`USB_CORE заблокирована: для прорыва Вирусу нужно ЦП ≥ 85% (сейчас ${baseCpuLoad}%).`);
        }
    } else {
        if (avSignature >= 100) {
            startPhase5Final('antivirus');
        } else {
            showToast(`USB_CORE заблокирована: Антивирусу нужна Сигнатура 100% (сейчас ${avSignature}%).`);
        }
    }
}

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
    activeNotepadFileId = fileObj ? fileObj.id : 'default_note';
    const area = win.querySelector('#notepad-editor');
    const pos = win.querySelector('#notepad-pos');
    const updateCaret = () => {
        const before = area.value.slice(0, area.selectionStart);
        const lines = before.split('\n');
        pos.textContent = `Стр ${lines.length}, стлб ${lines[lines.length - 1].length + 1}`;
        if (fileObj) fileObj.content = area.value;
    };
    area.addEventListener('input', () => {
        updateCaret();
        clearTimeout(noteSyncDebounce);
        noteSyncDebounce = setTimeout(() => {
            sendDuoAction('note_update', { fileId: activeNotepadFileId, text: area.value });
        }, 300);
    });
    area.addEventListener('keyup', updateCaret);
    area.addEventListener('click', updateCaret);
}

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
        <div class="settings-search-wrap"><input type="text" placeholder="Найти параметр"></div>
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
            if (tile.dataset.tile === 'Обновление и безопасность') openAntivirus();
            else showToast(`Раздел «${tile.dataset.tile}» — системные параметры в норме.`);
        });
    });
}

function startLiveCooldownTicker() {
    clearInterval(uiTickerInterval);
    const cdWord = tr('Откат', 'CD');
    const secUnit = tr('с', 's');
    const useWord = tr('Применить', 'Activate');
    const infWord = tr('Заразить', 'Infect');

    uiTickerInterval = setInterval(() => {
        const now = Date.now();

        const skillButtons = document.querySelectorAll('[data-use-skill]');
        for (let i = 0; i < skillButtons.length; i++) {
            const btn = skillButtons[i];
            const id = btn.dataset.useSkill;
            const cost = btn.dataset.useCost || '0';
            const left = Math.max(0, Math.ceil(((skillCooldowns[id] || 0) - now) / 1000));
            if (left > 0) {
                if (!btn.disabled) btn.disabled = true;
                const cdText = `${cdWord} ${left}${secUnit}`;
                if (btn.textContent !== cdText) btn.textContent = cdText;
            } else {
                if (btn.disabled) btn.disabled = false;
                const readyText = `${useWord} (${cost}★)`;
                if (btn.textContent !== readyText) btn.textContent = readyText;
            }
        }

        const infLeft = Math.max(0, Math.ceil((infectCooldownUntil - now) / 1000));
        const infectButtons = document.querySelectorAll('[data-infect-id]');
        for (let i = 0; i < infectButtons.length; i++) {
            const btn = infectButtons[i];
            const rew = btn.dataset.reward || '2';
            if (infLeft > 0) {
                if (!btn.disabled) btn.disabled = true;
                const cdText = `${cdWord} ${infLeft}${secUnit}`;
                if (btn.textContent !== cdText) btn.textContent = cdText;
            } else {
                if (btn.disabled) btn.disabled = false;
                const readyText = `${infWord} (+${rew}★)`;
                if (btn.textContent !== readyText) btn.textContent = readyText;
            }
        }
    }, 500);
}

function collectAllFolders(node = fsRoot, expPath = 'root', displayPrefix = '', out = []) {
    if (!node || node.kind !== 'folder') return out;
    if (expPath !== 'root') {
        const displayPath = displayPrefix ? `${displayPrefix}\\${node.name}` : node.name;
        out.push({ id: node.id, name: node.name, explorerPath: expPath, displayPath });
        (node.children || []).forEach(ch => {
            if (ch.kind === 'folder') collectAllFolders(ch, `${expPath}/${ch.id}`, displayPath, out);
        });
    } else {
        (node.children || []).forEach(ch => {
            if (ch.kind === 'folder') {
                const startPrefix = ch.id === 'disk_c' ? 'C:' : `C:\\Users\\${currentProfile.userDir}`;
                const nextDisplay = ch.id === 'disk_c' ? 'C:' : `${startPrefix}\\${ch.name}`;
                out.push({ id: ch.id, name: ch.name, explorerPath: `root/${ch.id}`, displayPath: nextDisplay });
                (ch.children || []).forEach(sub => {
                    if (sub.kind === 'folder') collectAllFolders(sub, `root/${ch.id}/${sub.id}`, nextDisplay, out);
                });
            }
        });
    }
    return out;
}

function openFolderPicker(skillName, processKind, onConfirm) {
    const modal = document.getElementById('folder-picker-modal');
    const titleEl = document.getElementById('fp-title');
    const namesGrid = document.getElementById('fp-names-grid');
    const rerollBtn = document.getElementById('fp-reroll-names');
    const listEl = document.getElementById('fp-list');
    const btnConfirm = document.getElementById('fp-confirm');
    const btnCancel = document.getElementById('fp-cancel');
    const btnClose = document.getElementById('fp-close');

    titleEl.textContent = `Внедрение: ${skillName}`;
    const pool = PROCESS_NAME_POOLS[processKind] || PROCESS_NAME_POOLS.small;
    const folders = collectAllFolders();

    let nameOptions = [];
    let selectedName = null;
    let selectedFolder = folders.find(f => f.explorerPath === explorerPath) || folders[0];

    const pickFiveNames = () => {
        nameOptions = [...pool].sort(() => 0.5 - Math.random()).slice(0, 5);
        selectedName = nameOptions[0];
        renderNames();
    };

    const renderNames = () => {
        namesGrid.innerHTML = nameOptions.map(n => `
            <button type="button" class="fp-name-chip ${selectedName === n ? 'selected' : ''}" data-pick-name="${n}">${n}</button>
        `).join('');
        namesGrid.querySelectorAll('[data-pick-name]').forEach(btn => {
            btn.addEventListener('click', () => {
                selectedName = btn.dataset.pickName;
                renderNames();
            });
        });
    };

    const renderList = () => {
        listEl.innerHTML = folders.map((f, idx) => `
            <div class="fp-item ${selectedFolder && selectedFolder.explorerPath === f.explorerPath ? 'selected' : ''}" data-fp-idx="${idx}">
                <span>📁 ${f.name}</span>
                <span class="fp-path">${f.displayPath}</span>
            </div>
        `).join('');
        btnConfirm.disabled = !(selectedFolder && selectedName);
        listEl.querySelectorAll('[data-fp-idx]').forEach(el => {
            el.addEventListener('click', () => {
                selectedFolder = folders[Number(el.dataset.fpIdx)];
                renderList();
            });
        });
    };

    const close = () => modal.classList.add('hidden');
    btnCancel.onclick = close;
    btnClose.onclick = close;
    rerollBtn.onclick = pickFiveNames;
    btnConfirm.onclick = () => {
        if (!selectedFolder || !selectedName) return;
        close();
        onConfirm({ folder: selectedFolder, name: selectedName });
    };

    pickFiveNames();
    renderList();
    modal.classList.remove('hidden');
}

let mgTimerInterval = null;
let mgCleanupFn = null;

function setMgFeedback(text, kind = '') {
    const fb = document.getElementById('mg-feedback');
    if (!fb) return;
    fb.textContent = IS_EN ? translateRuToEn(String(text)) : text;
    fb.className = `mg-feedback ${kind}`;
}

function launchTierMiniGame({ tier = 1, title, extraTimeSec = 0, onSuccess, onFail }) {
    if (minigameActive) return;
    minigameActive = true;

    const modal = document.getElementById('minigame-modal');
    const badgeEl = document.getElementById('mg-tier-badge');
    const titleEl = document.getElementById('mg-title');
    const subEl = document.getElementById('mg-subtitle');
    const stageEl = document.getElementById('mg-stage');
    const timerEl = document.getElementById('mg-timer');
    const fillEl = document.getElementById('mg-progress-fill');
    const closeBtn = document.getElementById('mg-close');

    const cleanupCurrent = () => {
        if (typeof mgCleanupFn === 'function') {
            mgCleanupFn();
            mgCleanupFn = null;
        }
    };

    const finish = (success) => {
        cleanupCurrent();
        clearInterval(mgTimerInterval);
        minigameActive = false;
        modal.classList.add('hidden');
        stageEl.innerHTML = '';
        setMgFeedback('');
        if (success) onSuccess?.();
        else onFail?.();
    };

    closeBtn.onclick = () => finish(false);

    const tierPools = {
        1: [
            (s, sub, win) => runMathMiniGame(s, sub, 1, win),
            (s, sub, win) => runWiresMiniGame(s, sub, 3, win),
            (s, sub, win) => runOddByteMiniGame(s, sub, 3, win)
        ],
        2: [
            (s, sub, win) => runTileRotateMiniGame(s, sub, win),
            (s, sub, win) => runTimingBarMiniGame(s, sub, 2, 24, win),
            (s, sub, win) => runMemorySequenceMiniGame(s, sub, 4, win),
            (s, sub, win) => runWiresMiniGame(s, sub, 4, win)
        ],
        3: [
            (s, sub, win) => runOrderGridMiniGame(s, sub, 9, win),
            (s, sub, win) => runTerminalMiniGame(s, sub, 1, win),
            (s, sub, win) => runMathMiniGame(s, sub, 2, win),
            (s, sub, win) => runWiresMiniGame(s, sub, 5, win),
            (s, sub, win) => runOddByteMiniGame(s, sub, 4, win),
            (s, sub, win) => runTimingBarMiniGame(s, sub, 3, 17, win)
        ]
    };

    const pickFrom = (lvl) => {
        const pool = tierPools[lvl] || tierPools[1];
        return pool[Math.floor(Math.random() * pool.length)];
    };

    const stages = tier >= 4 ? [pickFrom(2), pickFrom(3)] : [pickFrom(tier)];
    const totalSec = (tier >= 4 ? 42 : tier === 3 ? 28 : tier === 2 ? 25 : 22) + extraTimeSec;
    let timeLeft = totalSec;
    let stageIdx = 0;

    titleEl.textContent = title;
    timerEl.textContent = `${timeLeft}с`;
    fillEl.style.width = '100%';
    clearInterval(mgTimerInterval);
    mgTimerInterval = setInterval(() => {
        timeLeft -= 1;
        timerEl.textContent = `${Math.max(0, timeLeft)}с`;
        fillEl.style.width = `${Math.max(0, (timeLeft / totalSec) * 100)}%`;
        if (timeLeft <= 0) finish(false);
    }, 1000);

    function startStage(idx) {
        cleanupCurrent();
        stageEl.innerHTML = '';
        setMgFeedback('');
        badgeEl.textContent = stages.length > 1 ? `УР. 4 • ЭТАП ${idx + 1}/2` : `УР. ${tier}`;
        stages[idx](stageEl, subEl, () => {
            if (idx + 1 < stages.length) {
                setMgFeedback('Этап 1 пройден! Переход к этапу 2...', 'ok');
                setTimeout(() => startStage(idx + 1), 450);
            } else {
                setMgFeedback('Доступ подтверждён!', 'ok');
                setTimeout(() => finish(true), 320);
            }
        });
    }

    startStage(stageIdx);
    modal.classList.remove('hidden');
}

function runMathMiniGame(stageEl, subEl, rounds, onWin) {
    let cur = 1;
    let locked = false;

    function render() {
        locked = false;
        subEl.textContent = rounds > 1 ? `Решите уравнение (${cur}/${rounds})` : 'Решите пример и выберите верный ответ';
        let eq = '', ans = 0;
        if (rounds === 1) {
            const a = 12 + Math.floor(Math.random() * 28);
            const b = 6 + Math.floor(Math.random() * 22);
            if (Math.random() < 0.5) { eq = `${a} + ${b} = ?`; ans = a + b; }
            else { const big = Math.max(a, b) + 7, sm = Math.min(a, b); eq = `${big} − ${sm} = ?`; ans = big - sm; }
        } else {
            const a = 3 + Math.floor(Math.random() * 7);
            const b = 4 + Math.floor(Math.random() * 6);
            const c = 3 + Math.floor(Math.random() * 14);
            eq = `${a} × ${b} + ${c} = ?`;
            ans = a * b + c;
        }
        const opts = new Set([ans]);
        while (opts.size < 4) {
            const d = (Math.floor(Math.random() * 11) - 5) || 2;
            if (ans + d > 0) opts.add(ans + d);
        }
        const shuffled = [...opts].sort(() => 0.5 - Math.random());

        stageEl.innerHTML = `
            <div class="mg-eq-box">${eq}</div>
            <div class="mg-options-grid">
                ${shuffled.map(v => `<button type="button" class="mg-opt-btn" data-val="${v}">${v}</button>`).join('')}
            </div>
        `;
        stageEl.querySelectorAll('.mg-opt-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (locked) return;
                const val = Number(btn.dataset.val);
                if (val === ans) {
                    locked = true;
                    btn.classList.add('correct');
                    setMgFeedback('Верно!', 'ok');
                    if (cur < rounds) { cur++; setTimeout(() => { setMgFeedback(''); render(); }, 320); }
                    else setTimeout(onWin, 220);
                } else {
                    btn.classList.add('wrong');
                    setMgFeedback('Неверный ответ — попробуйте другой вариант', 'err');
                    setTimeout(() => btn.classList.remove('wrong'), 350);
                }
            });
        });
    }
    render();
}

function runWiresMiniGame(stageEl, subEl, count, onWin) {
    subEl.textContent = 'Соедините одинаковые цвета (можно нажимать с любой стороны)';
    const palette = [
        { id: 'red', label: 'КРАСНЫЙ', hex: '#ef4444' },
        { id: 'blue', label: 'СИНИЙ', hex: '#3b82f6' },
        { id: 'green', label: 'ЗЕЛЁНЫЙ', hex: '#22c55e' },
        { id: 'amber', label: 'ЖЁЛТЫЙ', hex: '#eab308' },
        { id: 'purple', label: 'ФИОЛЕТ.', hex: '#a855f7' }
    ];
    const leftList = palette.slice(0, count);
    const rightList = [...leftList].sort(() => 0.5 - Math.random());

    let selected = null;
    const matched = new Set();
    let solved = false;

    stageEl.innerHTML = `
        <div class="mg-wires-wrap" id="mg-wires-box">
            <svg class="mg-wires-svg" id="mg-wires-svg"></svg>
            <div class="mg-wire-col">
                ${leftList.map(c => `<button type="button" class="mg-wire-node" data-side="L" data-color="${c.id}" style="background:${c.hex}">${c.label}</button>`).join('')}
            </div>
            <div class="mg-wire-col">
                ${rightList.map(c => `<button type="button" class="mg-wire-node" data-side="R" data-color="${c.id}" style="background:${c.hex}">${c.label}</button>`).join('')}
            </div>
        </div>
    `;

    const box = stageEl.querySelector('#mg-wires-box');
    const svg = stageEl.querySelector('#mg-wires-svg');

    function redrawLines() {
        const boxRect = box.getBoundingClientRect();
        let lines = '';
        matched.forEach(colorId => {
            const lBtn = box.querySelector(`[data-side="L"][data-color="${colorId}"]`);
            const rBtn = box.querySelector(`[data-side="R"][data-color="${colorId}"]`);
            if (!lBtn || !rBtn) return;
            const lr = lBtn.getBoundingClientRect();
            const rr = rBtn.getBoundingClientRect();
            const x1 = lr.right - boxRect.left;
            const y1 = lr.top + lr.height / 2 - boxRect.top;
            const x2 = rr.left - boxRect.left;
            const y2 = rr.top + rr.height / 2 - boxRect.top;
            const col = palette.find(p => p.id === colorId)?.hex || '#fff';
            lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-linecap="round" />`;
        });
        svg.innerHTML = lines;
    }

    box.querySelectorAll('.mg-wire-node').forEach(btn => {
        btn.addEventListener('click', () => {
            if (solved) return;
            const side = btn.dataset.side;
            const color = btn.dataset.color;
            if (matched.has(color)) return;

            if (!selected || selected.side === side) {
                box.querySelectorAll('.mg-wire-node').forEach(b => b.classList.remove('selected'));
                selected = { side, color, btn };
                btn.classList.add('selected');
                setMgFeedback('Выберите такой же цвет на противоположной стороне');
            } else {
                if (selected.color === color) {
                    matched.add(color);
                    box.querySelectorAll(`[data-color="${color}"]`).forEach(b => {
                        b.classList.remove('selected');
                        b.classList.add('matched');
                    });
                    selected = null;
                    redrawLines();
                    setMgFeedback(`Соединено: ${matched.size}/${count}`, 'ok');
                    if (matched.size === count) {
                        solved = true;
                        setTimeout(onWin, 240);
                    }
                } else {
                    const prevBtn = selected.btn;
                    prevBtn.classList.remove('selected');
                    prevBtn.classList.add('wrong-flash');
                    btn.classList.add('wrong-flash');
                    selected = null;
                    setMgFeedback('Цвета не совпадают!', 'err');
                    setTimeout(() => {
                        prevBtn.classList.remove('wrong-flash');
                        btn.classList.remove('wrong-flash');
                    }, 300);
                }
            }
        });
    });
}

function runOddByteMiniGame(stageEl, subEl, gridSize, onWin) {
    subEl.textContent = 'Найдите один отличающийся байт в дампе памяти и нажмите на него';
    const basePairs = [
        ['0x4F', '0x4E'], ['0xA8', '0xA6'], ['0x7C', '0x7G'],
        ['0x9D', '0x9B'], ['0xE3', '0xE8'], ['0x5S', '0x55']
    ];
    const [common, odd] = basePairs[Math.floor(Math.random() * basePairs.length)];
    const total = gridSize * gridSize;
    const oddIdx = Math.floor(Math.random() * total);
    let solved = false;

    stageEl.innerHTML = `
        <div class="mg-byte-grid" style="grid-template-columns:repeat(${gridSize}, 76px);">
            ${Array.from({ length: total }, (_, i) => `
                <button type="button" class="mg-byte-cell" data-idx="${i}">${i === oddIdx ? odd : common}</button>
            `).join('')}
        </div>
    `;

    stageEl.querySelectorAll('.mg-byte-cell').forEach(btn => {
        btn.addEventListener('click', () => {
            if (solved) return;
            const i = Number(btn.dataset.idx);
            if (i === oddIdx) {
                solved = true;
                btn.classList.add('correct');
                setMgFeedback('Аномальный байт найден!', 'ok');
                setTimeout(onWin, 220);
            } else {
                btn.classList.add('wrong');
                setMgFeedback('Этот байт обычный — ищите отличающийся', 'err');
                setTimeout(() => btn.classList.remove('wrong'), 300);
            }
        });
    });
}

function runTileRotateMiniGame(stageEl, subEl, onWin) {
    subEl.textContent = 'Кликайте по плиткам, чтобы повернуть их: синяя рамка должна быть снаружи, а зелёное ядро — в центре';

    const tileSvgs = [
        `<svg viewBox="0 0 100 100">
            <rect width="100" height="100" fill="#0f172a"/>
            <path d="M 4 100 L 4 4 L 100 4" fill="none" stroke="#38bdf8" stroke-width="8"/>
            <path d="M 100 38 A 62 62 0 0 0 38 100" fill="none" stroke="#a855f7" stroke-width="9"/>
            <circle cx="100" cy="100" r="24" fill="#22c55e"/>
        </svg>`,
        `<svg viewBox="0 0 100 100">
            <rect width="100" height="100" fill="#0f172a"/>
            <path d="M 0 4 L 96 4 L 96 100" fill="none" stroke="#38bdf8" stroke-width="8"/>
            <path d="M 0 38 A 62 62 0 0 1 62 100" fill="none" stroke="#a855f7" stroke-width="9"/>
            <circle cx="0" cy="100" r="24" fill="#22c55e"/>
        </svg>`,
        `<svg viewBox="0 0 100 100">
            <rect width="100" height="100" fill="#0f172a"/>
            <path d="M 4 0 L 4 96 L 100 96" fill="none" stroke="#38bdf8" stroke-width="8"/>
            <path d="M 38 0 A 62 62 0 0 0 100 62" fill="none" stroke="#a855f7" stroke-width="9"/>
            <circle cx="100" cy="0" r="24" fill="#22c55e"/>
        </svg>`,
        `<svg viewBox="0 0 100 100">
            <rect width="100" height="100" fill="#0f172a"/>
            <path d="M 0 96 L 96 96 L 96 0" fill="none" stroke="#38bdf8" stroke-width="8"/>
            <path d="M 62 0 A 62 62 0 0 1 0 62" fill="none" stroke="#a855f7" stroke-width="9"/>
            <circle cx="0" cy="0" r="24" fill="#22c55e"/>
        </svg>`
    ];

    const rotations = [0, 1, 2, 3].map(() => (1 + Math.floor(Math.random() * 3)) * 90);
    let solved = false;

    stageEl.innerHTML = `
        <div class="mg-tiles-grid" id="mg-tiles-grid">
            ${tileSvgs.map((svg, i) => `
                <div class="mg-tile" data-tile-idx="${i}" style="transform: rotate(${rotations[i]}deg);">${svg}</div>
            `).join('')}
        </div>
    `;

    const grid = stageEl.querySelector('#mg-tiles-grid');
    grid.querySelectorAll('.mg-tile').forEach(tile => {
        tile.addEventListener('click', () => {
            if (solved) return;
            const i = Number(tile.dataset.tileIdx);
            rotations[i] += 90;
            tile.style.transform = `rotate(${rotations[i]}deg)`;

            const aligned = rotations.filter(d => (d % 360) === 0).length;
            if (aligned === 4) {
                solved = true;
                grid.classList.add('solved');
                setMgFeedback('Схема собрана!', 'ok');
                setTimeout(onWin, 260);
            } else {
                setMgFeedback(`На месте плиток: ${aligned} из 4`);
            }
        });
    });
}

function runTimingBarMiniGame(stageEl, subEl, targetHits, zoneWidthPct, onWin) {
    subEl.textContent = `Нажимайте «ЗАХВАТ» (или Пробел), когда белый маркер внутри зелёной зоны (${targetHits} раза)`;
    let hits = 0;
    let pos = 5;
    let dir = 1;
    let zoneLeft = 30 + Math.floor(Math.random() * (65 - zoneWidthPct));
    let solved = false;

    stageEl.innerHTML = `
        <div class="mg-timing-wrap">
            <div class="mg-timing-hits" id="mg-hits">
                ${Array.from({ length: targetHits }, () => '<div class="mg-hit-dot"></div>').join('')}
            </div>
            <div class="mg-timing-track">
                <div class="mg-timing-zone" id="mg-zone" style="left:${zoneLeft}%;width:${zoneWidthPct}%;"></div>
                <div class="mg-timing-cursor" id="mg-cursor" style="left:${pos}%;"></div>
            </div>
            <button type="button" class="os-btn" id="mg-catch-btn" style="padding:9px 28px;font-size:14px;">ЗАХВАТ СИГНАЛА</button>
        </div>
    `;

    const cursorEl = stageEl.querySelector('#mg-cursor');
    const zoneEl = stageEl.querySelector('#mg-zone');
    const dots = stageEl.querySelectorAll('.mg-hit-dot');
    const catchBtn = stageEl.querySelector('#mg-catch-btn');

    const speed = targetHits >= 3 ? 2.1 : 1.65;
    const animId = setInterval(() => {
        if (solved) return;
        pos += dir * speed;
        if (pos >= 97) { pos = 97; dir = -1; }
        if (pos <= 1) { pos = 1; dir = 1; }
        cursorEl.style.left = `${pos}%`;
    }, 16);

    const attemptCatch = () => {
        if (solved) return;
        if (pos >= zoneLeft - 1 && pos <= zoneLeft + zoneWidthPct + 1) {
            hits++;
            dots[hits - 1]?.classList.add('done');
            setMgFeedback(`Попадание! (${hits}/${targetHits})`, 'ok');
            if (hits >= targetHits) {
                solved = true;
                clearInterval(animId);
                setTimeout(onWin, 220);
            } else {
                zoneLeft = 10 + Math.floor(Math.random() * (85 - zoneWidthPct));
                zoneEl.style.left = `${zoneLeft}%`;
            }
        } else {
            setMgFeedback('Мимо! Попробуйте поймать зелёную зону', 'err');
        }
    };

    const onKey = (e) => {
        if (e.code === 'Space') { e.preventDefault(); attemptCatch(); }
    };
    catchBtn.addEventListener('click', attemptCatch);
    document.addEventListener('keydown', onKey);

    mgCleanupFn = () => {
        clearInterval(animId);
        document.removeEventListener('keydown', onKey);
    };
}

function runMemorySequenceMiniGame(stageEl, subEl, seqLen, onWin) {
    subEl.textContent = 'Запомните порядок загорания ячеек и повторите его';
    const seq = [];
    for (let i = 0; i < seqLen; i++) seq.push(Math.floor(Math.random() * 9));

    let showing = true;
    let userIdx = 0;
    let solved = false;
    const timers = [];

    stageEl.innerHTML = `
        <div class="mg-mem-grid">
            ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="mg-mem-cell" data-m="${i}"></button>`).join('')}
        </div>
    `;
    const cells = stageEl.querySelectorAll('.mg-mem-cell');

    function playSequence() {
        showing = true;
        userIdx = 0;
        setMgFeedback('Смотрите внимательно...');
        seq.forEach((cellIdx, step) => {
            timers.push(setTimeout(() => {
                cells[cellIdx]?.classList.add('lit');
                timers.push(setTimeout(() => cells[cellIdx]?.classList.remove('lit'), 380));
            }, 450 + step * 560));
        });
        timers.push(setTimeout(() => {
            showing = false;
            setMgFeedback('Теперь повторите последовательность!');
        }, 450 + seq.length * 560));
    }

    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            if (showing || solved) return;
            const idx = Number(cell.dataset.m);
            if (idx === seq[userIdx]) {
                cell.classList.add('ok-flash');
                setTimeout(() => cell.classList.remove('ok-flash'), 220);
                userIdx++;
                setMgFeedback(`Верно (${userIdx}/${seqLen})`, 'ok');
                if (userIdx >= seqLen) {
                    solved = true;
                    setTimeout(onWin, 220);
                }
            } else {
                cell.classList.add('err-flash');
                setTimeout(() => cell.classList.remove('err-flash'), 280);
                setMgFeedback('Ошибка! Показываю последовательность снова...', 'err');
                timers.push(setTimeout(playSequence, 650));
            }
        });
    });

    mgCleanupFn = () => timers.forEach(t => clearTimeout(t));
    playSequence();
}

function runOrderGridMiniGame(stageEl, subEl, maxNum, onWin) {
    subEl.textContent = `Нажмите пакеты по порядку от 1 до ${maxNum}`;
    const nums = Array.from({ length: maxNum }, (_, i) => i + 1).sort(() => 0.5 - Math.random());
    let nextExpected = 1;
    let solved = false;

    stageEl.innerHTML = `
        <div class="mg-order-grid" style="grid-template-columns:repeat(3, 68px);">
            ${nums.map(n => `<button type="button" class="mg-order-btn" data-num="${n}">${n}</button>`).join('')}
        </div>
    `;

    stageEl.querySelectorAll('.mg-order-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (solved) return;
            const n = Number(btn.dataset.num);
            if (n === nextExpected) {
                btn.classList.add('done');
                btn.disabled = true;
                nextExpected++;
                if (nextExpected > maxNum) {
                    solved = true;
                    setMgFeedback('Все пакеты собраны!', 'ok');
                    setTimeout(onWin, 220);
                } else {
                    setMgFeedback(`Отлично! Следующее число: ${nextExpected}`, 'ok');
                }
            } else {
                btn.classList.add('wrong');
                setMgFeedback(`Нужно нажать ${nextExpected}!`, 'err');
                setTimeout(() => btn.classList.remove('wrong'), 280);
            }
        });
    });
}

function runTerminalMiniGame(stageEl, subEl, rounds, onWin) {
    subEl.textContent = 'Введите ключ доступа точно как на экране (регистр не важен)';
    const tokens = ['SYS-404-OK', 'ROOT-77-GO', 'HEX-92-KEY', 'NET-51-RUN', 'BIN-88-FIX'];
    const target = tokens[Math.floor(Math.random() * tokens.length)];
    let solved = false;

    stageEl.innerHTML = `
        <div class="mg-term-box">
            <div class="mg-term-target" id="mg-term-target"></div>
            <input type="text" class="mg-term-input" id="mg-term-input" placeholder="Введите код..." autocomplete="off" spellcheck="false">
        </div>
    `;

    const targetEl = stageEl.querySelector('#mg-term-target');
    const inp = stageEl.querySelector('#mg-term-input');

    const renderTarget = (typed) => {
        const up = typed.toUpperCase();
        targetEl.innerHTML = [...target].map((ch, idx) => {
            if (idx >= up.length) return `<span class="ch-rest">${ch}</span>`;
            return up[idx] === ch ? `<span class="ch-ok">${ch}</span>` : `<span class="ch-err">${ch}</span>`;
        }).join('');
    };

    renderTarget('');
    setTimeout(() => inp.focus(), 50);

    inp.addEventListener('input', () => {
        if (solved) return;
        const val = inp.value.trim().toUpperCase();
        renderTarget(val);
        if (val === target) {
            solved = true;
            setMgFeedback('Ключ принят!', 'ok');
            setTimeout(onWin, 220);
        }
    });
}

function handleIconAction(item) {
    if (item.action === 'dummy') showToast(`«${item.label}» сейчас не нужен для задания.`);
    else if (item.action === 'explorer') openExplorer(item.path || 'root');
    else if (item.action === 'bin') openRecycleBin();
    else if (item.action === 'antivirus') openAntivirus();
    else if (item.action === 'taskmgr') openTaskManager();
    else if (item.action === 'skills') openSkillsWindow();
    else if (item.action === 'settings') openSettings();
    else if (item.action === 'browser') openBrowser();
    else if (item.action === 'paint') openPaint();
    else if (item.action === 'abobe') openAbobeStudio();
    else if (item.action === 'figma') openFigmaSim();
    else if (item.action === 'steam') openSteamSim();
    else if (item.action === 'whatsapp') openWhatsAppSim();
    else if (item.action === 'junk_app') openGameOrAppLauncher(item.label, true);
    else if (item.action === 'notepad' || item.action === 'notes') {
        const f = item.fileId ? findFileById(item.fileId) : getAllFiles().find(x => x.name.endsWith('.txt'));
        openNotepad(f);
    } else if (item.action === 'usb') {
        tryLaunchFinalFromUsb();
    }
}

function startClock() {
    const tick = () => {
        const now = new Date();
        const loc = IS_EN ? 'en-US' : 'ru-RU';
        document.getElementById('tray-time').textContent =
            now.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
        document.getElementById('tray-date').textContent =
            now.toLocaleDateString(loc);
    };
    tick();
    setInterval(tick, 10000);
}

document.addEventListener('DOMContentLoaded', () => {
    renderDesktop(true);
    startClock();
    startLiveCooldownTicker();
    if (isDuoOnline) {
        initDuoMultiplayerSync();
    }
    document.addEventListener('click', () => {
        document.getElementById('os-context-menu')?.classList.add('hidden');
    });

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

    document.getElementById('btn-open-skills').addEventListener('click', openSkillsWindow);
    document.getElementById('btn-test-final')?.addEventListener('click', startPhase5Final);

    document.getElementById('btn-regen-pc')?.addEventListener('click', () => {
        startMenu.classList.add('hidden');
        renderDesktop(true);
    });

    document.getElementById('btn-finish-prep').addEventListener('click', () => { sendDuoAction('finish_prep', {}); enterActivePhase(); });
    document.getElementById('btn-skip-bot-prep')?.addEventListener('click', enterActivePhase);
});

let p5AnimId = null;
let p5Keys = {};
let p5KeyDownHandler = null;
let p5KeyUpHandler = null;
let p5Active = false;
let p5State = null;

function stopPhase5Loops() {
    p5Active = false;
    if (p5AnimId) { cancelAnimationFrame(p5AnimId); p5AnimId = null; }
    if (p5KeyDownHandler) { document.removeEventListener('keydown', p5KeyDownHandler); p5KeyDownHandler = null; }
    if (p5KeyUpHandler) { document.removeEventListener('keyup', p5KeyUpHandler); p5KeyUpHandler = null; }
}

function startPhase5Final(initiatorRole = null) {
    stopPhase5Loops();
    clearAllSabotageVisuals();

    const overlay = document.getElementById('phase5-overlay');
    const canvas = document.getElementById('p5-canvas');
    const ctx = canvas.getContext('2d');
    const banner = document.getElementById('p5-stage-banner');
    const rtBar = document.getElementById('p5-rt-actions');
    const endPanel = document.getElementById('p5-end-panel');

    const btnStrike = document.getElementById('p5-act-strike');
    const btnBlue = document.getElementById('p5-act-blue');
    const btnUlt = document.getElementById('p5-act-ult');
    const cdStrikeEl = document.getElementById('p5-cd-strike');
    const cdBlueEl = document.getElementById('p5-cd-blue');
    const cdUltEl = document.getElementById('p5-cd-ult');

    const allFiles = getAllFiles();
    const uncleanedLarge = allFiles.filter(f => f.sizeClass === 'large' && f.infected && !f.quarantined && !f.deleted).length;
    const quarantinedCount = allFiles.filter(f => f.quarantined).length;
    const hpBonus = Math.floor(points / 10) * 50;
    const avPenaltyPct = Math.min(30, uncleanedLarge * 10);

    matchStats.finalAttempts += 1;
    const virusFailPen = (finalFailCounts.virus || 0) * 150;
    const avFailPen = (finalFailCounts.antivirus || 0) * 150;
    const virusMaxHp = Math.max(400, 1000 + (playerRole === 'virus' ? hpBonus : 0) - virusFailPen);
    const avMaxHp = Math.max(400, Math.round((1000 + (playerRole === 'antivirus' ? hpBonus : 0)) * (1 - avPenaltyPct / 100)) - avFailPen);

    const initiator = (typeof initiatorRole === 'string' && (initiatorRole === 'virus' || initiatorRole === 'antivirus'))
        ? initiatorRole
        : playerRole;

    const p5TitleEl = document.getElementById('p5-phase-title');
    if (p5TitleEl) {
        p5TitleEl.textContent = initiator === 'virus'
            ? 'ФАЗА 5 // ПРОРЫВ ВИРУСА К ЯДРУ'
            : 'ФАЗА 5 // ПРОТОКОЛ ИСТРЕБЛЕНИЯ АНТИВИРУСА';
    }

    p5Active = true;
    p5State = {
        initiator,
        virusMaxHp,
        avMaxHp,
        virusHp: virusMaxHp,
        avHp: avMaxHp,
        round: 1,
        fatigue: 1.0,
        ended: false,
        frame: 0,
        player: {
            x: canvas.width / 2,
            y: canvas.height / 2,
            prevX: canvas.width / 2,
            prevY: canvas.height / 2,
            moved: false,
            r: 9,
            speed: 4.5,
            invuln: 0
        },

        blueSoul: {
            active: false,
            wall: 'bottom',
            slamFrames: 0,
            totalFrames: 0,
            slammedHitWall: false
        },
        botBlueSoulUntil: 0,
        bullets: [],
        lasers: [],
        vines: [],
        bombs: [],
        sweeps: [],
        packets: [],
        cdStrike: 0,
        cdBlue: 0,
        cdUlt: 0,
        spiralAngle: 0
    };

    if (isDuoOnline) {
        sendDuoAction('final_start', { virusMaxHp, avMaxHp, initiator });
    }

    const penText = (virusFailPen || avFailPen)
        ? ` • Штраф за провал штурма: Вирус −${virusFailPen} HP / АВ −${avFailPen} HP`
        : '';
    document.getElementById('p5-macro-summary').textContent =
        `Бонус резервов: +${hpBonus} HP • Штраф Антивируса: -${avPenaltyPct}%${penText}`;
    rtBar.classList.remove('hidden');
    endPanel.classList.add('hidden');
    document.getElementById('p5-match-summary')?.classList.add('hidden');
    document.getElementById('p5-redirect-note')?.classList.add('hidden');
    document.getElementById('p5-btn-menu')?.classList.add('hidden');
    banner.textContent = 'УКЛОНЯЙТЕСЬ И ОТПРАВЛЯЙТЕ ВНЕЗАПНЫЕ АТАКИ (SPACE / E / Q)! ЛЕЧЕНИЕ — ТОЛЬКО ЗЕЛЁНЫЕ СФЕРЫ!';

    const updateHpUI = () => {
        if (!p5State) return;
        document.getElementById('p5-virus-hp-fill').style.width = `${Math.max(0, (p5State.virusHp / p5State.virusMaxHp) * 100)}%`;
        document.getElementById('p5-virus-hp-text').textContent = `${Math.max(0, Math.round(p5State.virusHp))} / ${p5State.virusMaxHp} HP`;
        document.getElementById('p5-av-hp-fill').style.width = `${Math.max(0, (p5State.avHp / p5State.avMaxHp) * 100)}%`;
        document.getElementById('p5-av-hp-text').textContent = `${Math.max(0, Math.round(p5State.avHp))} / ${p5State.avMaxHp} HP`;
        document.getElementById('p5-round-num').textContent = p5State.round;
        document.getElementById('p5-fatigue-mult').textContent = `${p5State.fatigue.toFixed(2)}x`;
    };
    p5State.updateHpUI = updateHpUI;

    const damageSelf = (rawDmg, invulnFrames = 24) => {
        const s = p5State;
        if (!s || s.ended || s.player.invuln > 0) return;
        const dmg = Math.round(rawDmg * s.fatigue);
        if (playerRole === 'virus') s.virusHp = Math.max(0, s.virusHp - dmg);
        else s.avHp = Math.max(0, s.avHp - dmg);
        s.player.invuln = invulnFrames;
        if (!isDuoOnline) {
            botRewardLastFinalAttack(dmg);
        }
        sendDuoAction('final_hit', { from: playerRole === 'virus' ? 'antivirus' : 'virus', target: playerRole, dmg });
        updateHpUI();
    };

    const endFinalBattle = (winner) => {
        if (p5State.ended) return;
        p5State.ended = true;
        stopPhase5Loops();
        rtBar.classList.add('hidden');
        endPanel.classList.remove('hidden');

        const titleEl = document.getElementById('p5-end-title');
        const descEl = document.getElementById('p5-end-desc');
        const summaryEl = document.getElementById('p5-match-summary');
        const redirNoteEl = document.getElementById('p5-redirect-note');
        const menuBtn = document.getElementById('p5-btn-menu');
        const rematchBtn = document.getElementById('p5-btn-rematch');
        const exitBtn = document.getElementById('p5-btn-exit');
        const initBy = p5State.initiator || 'virus';
        const initMaxHp = initBy === 'virus' ? p5State.virusMaxHp : p5State.avMaxHp;
        const isFatalAtMinHp = (winner !== initBy) && (initMaxHp <= 400);

        if (winner === initBy || isFatalAtMinHp) {

            clearInterval(prepInterval);
            clearInterval(economyInterval);
            clearInterval(generatorInterval);
            clearInterval(defragInterval);
            clearInterval(quarantineAutoHealInterval);
            clearInterval(liveCpuInterval);
            clearInterval(botMacroInterval);
            clearInterval(duoSyncInterval);

            if (rematchBtn) rematchBtn.classList.add('hidden');
            if (exitBtn) exitBtn.classList.add('hidden');
            if (menuBtn) menuBtn.classList.remove('hidden');

            if (isFatalAtMinHp) {
                endPanel.style.borderColor = winner === 'virus' ? '#ef4444' : '#22c55e';
                titleEl.textContent = winner === 'virus'
                    ? '💀 КРИТИЧЕСКИЙ КРАХ АНТИВИРУСА (400 HP) // ПОБЕДА ВИРУСА'
                    : '🛡️ ЯДРО ВИРУСА ИСТОЩЕНО (400 HP) // ПОБЕДА АНТИВИРУСА';
                descEl.textContent = `${initBy === 'virus' ? 'Вирус' : 'Антивирус'} проиграл финальную битву на минимальном пороге 400 HP. Матч завершён!`;
            } else if (winner === 'virus') {
                endPanel.style.borderColor = '#ef4444';
                titleEl.textContent = '💀 BSOD // ЯДРО DENIAL OS ЗАХВАЧЕНО ВИРУСОМ';
                descEl.textContent = `Победа Вируса на ${p5State.round}-й волне (Усталость Ядра ${p5State.fatigue.toFixed(2)}x). Матч завершён!`;
            } else {
                endPanel.style.borderColor = '#22c55e';
                titleEl.textContent = '🛡️ ПРОТОКОЛ ИСТРЕБЛЕНИЯ ЗАВЕРШЁН // АНТИВИРУС ПОБЕДИЛ';
                descEl.textContent = `Ядро Вируса полностью стерто на ${p5State.round}-й волне. Компьютер «${currentProfile?.name || 'Denial OS'}» спасён!`;
            }

            const elapsedSec = Math.max(1, Math.round((Date.now() - matchStartTs) / 1000));
            const allNow = getAllFiles();
            const currentlyInfected = allNow.filter(f => f.infected && !f.deleted).length;
            if (summaryEl) {
                summaryEl.classList.remove('hidden');
                summaryEl.innerHTML = `
                    <div class="p5-sum-card"><small>Победитель</small><strong>${winner === 'virus' ? '☣️ ВИРУС' : '🛡️ АНТИВИРУС'}</strong></div>
                    <div class="p5-sum-card"><small>Длительность</small><strong>${formatTime(elapsedSec)}</strong></div>
                    <div class="p5-sum-card"><small>Пик ЦП / Сигнатура</small><strong>${matchStats.peakCpu}% / ${avSignature}%</strong></div>
                    <div class="p5-sum-card"><small>Заражено / Вылечено</small><strong>${Math.max(matchStats.filesInfected, currentlyInfected)} / ${matchStats.filesCleaned}</strong></div>
                    <div class="p5-sum-card"><small>Снято процессов</small><strong>${matchStats.procsKilled}</strong></div>
                    <div class="p5-sum-card"><small>Штурмов Ядра / Очки</small><strong>${matchStats.finalAttempts} / ★${points}</strong></div>
                `;
            }

            const goToStartMenu = async () => {
                clearInterval(matchRedirectInterval);
                if (isDuoOnline) {
                    try { await fetch(`/api/rooms/${encodeURIComponent(roomCode)}/leave`, { method: 'POST' }); } catch {}
                }
                window.location.href = '/menu';
            };
            if (menuBtn) menuBtn.onclick = goToStartMenu;

            let secLeft = 9;
            if (redirNoteEl) {
                redirNoteEl.classList.remove('hidden');
                redirNoteEl.textContent = `Возврат в главное меню через ${secLeft} сек...`;
            }
            clearInterval(matchRedirectInterval);
            matchRedirectInterval = setInterval(() => {
                secLeft -= 1;
                if (secLeft <= 0) {
                    goToStartMenu();
                } else if (redirNoteEl) {
                    redirNoteEl.textContent = `Возврат в главное меню через ${secLeft} сек...`;
                }
            }, 1000);
        } else {

            finalFailCounts[initBy] = (finalFailCounts[initBy] || 0) + 1;
            const nextPen = finalFailCounts[initBy] * 150;

            if (summaryEl) summaryEl.classList.add('hidden');
            if (redirNoteEl) redirNoteEl.classList.add('hidden');
            if (menuBtn) menuBtn.classList.add('hidden');
            if (rematchBtn) rematchBtn.classList.add('hidden');
            if (exitBtn) {
                exitBtn.classList.remove('hidden');
                exitBtn.textContent = 'Вернуться на рабочий стол';
            }

            sendDuoAction('final_reset', { failedInitiator: initBy });

            if (initBy === 'antivirus') {
                endPanel.style.borderColor = '#f59e0b';
                titleEl.textContent = '⚠️ АТАКА АНТИВИРУСА ОТБИТА — СИГНАТУРА СНИЖЕНА!';
                descEl.textContent = `Антивирус не смог добить Ядро Вируса. Сигнатура откатилась на −35%, а в следующей финальной битве макс. HP Антивируса будет снижено на −${nextPen} HP!`;
                addAvSignature(-35);
            } else {
                endPanel.style.borderColor = '#38bdf8';
                titleEl.textContent = '🛡️ ПРОРЫВ ВИРУСА ОТБИТ — НАГРУЗКА ЦП СНИЖЕНА!';
                descEl.textContent = `Антивирус выстоял против штурма! ЦП резко снижен (−25% и сброс процессов), а в следующей финальной битве макс. HP Вируса будет снижено на −${nextPen} HP!`;
                cpuTempOffset = -25;
                cpuTempOffsetUntil = Date.now() + 30000;
                let purged = 0;
                processes = processes.filter(p => {
                    if (p.isBad && purged < 2) { purged++; sendDuoAction('proc_remove', { pid: p.pid }); return false; }
                    return true;
                });
                recalcBaseCpu();
                setTimeout(() => recalcBaseCpu(), 30500);
            }
        }
    };
    p5State.endFinalBattle = endFinalBattle;

    const applyBlueSoul = (forcedWall = null) => {
        const s = p5State;
        if (!s || s.ended) return;
        const walls = ['bottom', 'top', 'left', 'right'];
        const wall = forcedWall || walls[Math.floor(Math.random() * walls.length)];
        const wallNames = { bottom: 'НИЖНЕЙ', top: 'ВЕРХНЕЙ', left: 'ЛЕВОЙ', right: 'ПРАВОЙ' };
        s.blueSoul = {
            active: true,
            wall,
            slamFrames: 24,
            totalFrames: 300,
            slammedHitWall: false
        };
        canvas.classList.remove('p5-slam-shake');
        void canvas.offsetWidth;
        canvas.classList.add('p5-slam-shake');
        banner.textContent = `💙 СИНЯЯ ДУША! ВАС ШВЫРНУЛО К ${wallNames[wall]} СТЕНЕ — ДУША ТЯЖЁЛАЯ КАК СВИНЕЦ (5с)!`;
    };
    p5State.applyBlueSoul = applyBlueSoul;

    const PATTERN_NAMES = {
        flowey_ring: '🌼 Круг лепестков Флауи',
        toriel_fire: '🔥 Огненные волны Ториэль',
        asgore_trident: '🔱 Трезубец Азгора (Голубой=стой, Оранжевый=беги!)',
        omega_vines: '🌿 Лианы Омега Флауи',
        omega_bombs: '💣 Звёздные бомбы Омега Флауи',
        sans_bones: '🦴 Костяная волна Санса',
        sans_blaster: '⚡ Гастер-бластеры',
        fan: '🎯 Веерный залп',
        spiral: '🌀 Спираль ядра'
    };

    const spawnPattern = (patternName) => {
        const s = p5State;
        if (!s) return;
        const spd = 2.4 + s.round * 0.25;

        if (patternName === 'flowey_ring') {

            const cx = Math.max(105, Math.min(canvas.width - 105, s.player.x));
            const cy = Math.max(95, Math.min(canvas.height - 95, s.player.y));
            const ringR = 132;
            const gapIdx = Math.floor(Math.random() * 12);
            for (let i = 0; i < 12; i++) {
                if (i === gapIdx || i === (gapIdx + 1) % 12) continue;
                const ang = (i * Math.PI * 2) / 12;
                const px = cx + Math.cos(ang) * ringR;
                const py = cy + Math.sin(ang) * ringR;
                s.bullets.push({
                    x: px, y: py,
                    vx: -Math.cos(ang) * 1.65,
                    vy: -Math.sin(ang) * 1.65,
                    r: 7,
                    kind: 'pellet',
                    delayFrames: 26,
                    lifeFrames: 115
                });
            }
        } else if (patternName === 'toriel_fire') {

            for (let i = 0; i < 8; i++) {
                const startX = 45 + i * 70;
                s.bullets.push({
                    x: startX,
                    baseX: startX,
                    y: -14 - (i % 2) * 28,
                    vx: 0,
                    vy: spd * 0.85,
                    r: 8,
                    kind: 'fireball',
                    phase: i * 0.85,
                    amp: 26
                });
            }
        } else if (patternName === 'asgore_trident') {

            const firstCyan = Math.random() < 0.5;
            const fromLeft = Math.random() < 0.5;
            s.sweeps.push({
                x: fromLeft ? -45 : canvas.width + 45,
                vx: fromLeft ? 5.6 : -5.6,
                w: 32,
                colorType: firstCyan ? 'cyan' : 'orange',
                warnFrames: 36
            });
            s.sweeps.push({
                x: fromLeft ? -195 : canvas.width + 195,
                vx: fromLeft ? 5.6 : -5.6,
                w: 32,
                colorType: firstCyan ? 'orange' : 'cyan',
                warnFrames: 36
            });
            banner.textContent = '🔱 ВЗМАХ АЗГОРА: ГОЛУБОЙ = СТОЙ НА МЕСТЕ, ОРАНЖЕВЫЙ = ДВИГАЙСЯ!';
        } else if (patternName === 'omega_vines') {

            for (let i = 0; i < 3; i++) {
                const side = Math.floor(Math.random() * 4);
                let x1, y1;
                if (side === 0) { x1 = Math.random() * canvas.width; y1 = 0; }
                else if (side === 1) { x1 = Math.random() * canvas.width; y1 = canvas.height; }
                else if (side === 2) { x1 = 0; y1 = Math.random() * canvas.height; }
                else { x1 = canvas.width; y1 = Math.random() * canvas.height; }
                const tx = s.player.x + (Math.random() - 0.5) * 90;
                const ty = s.player.y + (Math.random() - 0.5) * 70;
                const ang = Math.atan2(ty - y1, tx - x1);
                s.vines.push({
                    x1, y1,
                    x2: x1 + Math.cos(ang) * 760,
                    y2: y1 + Math.sin(ang) * 760,
                    warnFrames: 42 + i * 10,
                    activeFrames: 20
                });
            }
        } else if (patternName === 'omega_bombs') {

            for (let i = 0; i < 3; i++) {
                s.bombs.push({
                    x: 90 + i * 200 + (Math.random() - 0.5) * 55,
                    y: -14 - i * 18,
                    vy: 2.1 + Math.random() * 0.7,
                    fuseFrames: 55 + i * 14,
                    maxFuse: 55 + i * 14
                });
            }
        } else if (patternName === 'sans_bones') {

            const fromLeft = Math.random() < 0.5;
            const vx = fromLeft ? (spd + 0.8) : -(spd + 0.8);
            const startX = fromLeft ? -20 : canvas.width + 20;
            for (let k = 0; k < 4; k++) {
                const offsetX = fromLeft ? -k * 64 : k * 64;
                const gapY = 75 + Math.random() * (canvas.height - 150);
                const gapH = 74;

                s.bullets.push({
                    x: startX + offsetX,
                    y: 0,
                    vx, vy: 0,
                    w: 12,
                    h: Math.max(24, gapY - gapH / 2),
                    kind: 'bone'
                });

                const botTop = gapY + gapH / 2;
                s.bullets.push({
                    x: startX + offsetX,
                    y: botTop,
                    vx, vy: 0,
                    w: 12,
                    h: Math.max(24, canvas.height - botTop),
                    kind: 'bone'
                });
            }
        } else if (patternName === 'sans_blaster') {

            for (let k = 0; k < 2; k++) {
                const isH = k === 0 ? (Math.random() < 0.5) : true;
                const pos = isH
                    ? Math.max(36, Math.min(canvas.height - 36, s.player.y + (Math.random() - 0.5) * 80))
                    : Math.max(45, Math.min(canvas.width - 45, s.player.x + (Math.random() - 0.5) * 90));
                s.lasers.push({ axis: isH ? 'h' : 'v', pos, warnFrames: 44 + k * 14, activeFrames: 22 });
            }
        } else if (patternName === 'fan') {
            const ox = Math.random() < 0.5 ? 20 : canvas.width - 20;
            const oy = Math.random() < 0.5 ? 20 : canvas.height - 20;
            const baseAng = Math.atan2(s.player.y - oy, s.player.x - ox);
            for (let k = -2; k <= 2; k++) {
                const a = baseAng + k * 0.22;
                s.bullets.push({ x: ox, y: oy, vx: Math.cos(a) * (spd + 0.5), vy: Math.sin(a) * (spd + 0.5), r: 7, kind: 'fan' });
            }
        } else if (patternName === 'spiral') {
            const cx = canvas.width / 2, cy = canvas.height / 2;
            for (let k = 0; k < 10; k++) {
                const a = s.spiralAngle + (k * Math.PI * 2) / 10;
                s.bullets.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 6, kind: 'spiral' });
            }
            s.spiralAngle += 0.35;
        }
    };
    p5State.spawnPattern = spawnPattern;

    const spawnRecoveryPacket = () => {
        const fromLeft = Math.random() < 0.5;
        p5State.packets.push({
            x: fromLeft ? -12 : canvas.width + 12,
            baseY: 55 + Math.random() * (canvas.height - 110),
            y: 120,
            vx: fromLeft ? 1.55 : -1.55,
            t: Math.random() * 6,
            r: 10
        });
    };

    const simulateBotDodgeCast = (patterns, isBlue = false) => {
        if (isDuoOnline || !p5State || p5State.ended) return;
        botEvaluateIncomingPlayerAttack(patterns, isBlue, banner, updateHpUI);
    };

    const singleAttackPool = ['flowey_ring', 'toriel_fire', 'asgore_trident', 'omega_vines', 'omega_bombs', 'sans_bones', 'fan'];
    const omegaCombos = [
        ['flowey_ring', 'sans_blaster'],
        ['omega_vines', 'omega_bombs'],
        ['asgore_trident', 'toriel_fire'],
        ['sans_bones', 'spiral']
    ];

    const doStrike = () => {
        const now = Date.now();
        if (!p5State || p5State.ended || now < p5State.cdStrike) return;
        p5State.cdStrike = now + 2800;
        const pat = singleAttackPool[Math.floor(Math.random() * singleAttackPool.length)];
        const label = PATTERN_NAMES[pat] || pat;
        sendDuoAction('final_cast', { from: playerRole, patterns: [pat], blueSoul: false, label });
        banner.textContent = `⚡ Отправлена внезапная атака: ${label}! (Соперник пытается увернуться)`;
        simulateBotDodgeCast([pat], false);
    };

    const doBlueSoul = () => {
        const now = Date.now();
        if (!p5State || p5State.ended || now < p5State.cdBlue) return;
        p5State.cdBlue = now + 8000;
        sendDuoAction('final_cast', {
            from: playerRole,
            patterns: ['sans_bones'],
            blueSoul: true,
            label: '💙 Синяя душа Санса + Костяная волна'
        });
        banner.textContent = '💙 СИНЯЯ ДУША отправлена врагу! Его швырнуло к стене + тяжесть на 5 сек!';
        simulateBotDodgeCast(['sans_bones'], true);
    };

    const doUlt = () => {
        const now = Date.now();
        if (!p5State || p5State.ended || now < p5State.cdUlt) return;
        p5State.cdUlt = now + 10000;
        const combo = omegaCombos[Math.floor(Math.random() * omegaCombos.length)];
        const label = combo.map(c => PATTERN_NAMES[c] || c).join(' + ');
        sendDuoAction('final_cast', { from: playerRole, patterns: combo, blueSoul: false, label });
        banner.textContent = `🔥 ОМЕГА-КОМБО отправлено: ${label}!`;
        simulateBotDodgeCast(combo, false);
    };

    btnStrike.onclick = doStrike;
    btnBlue.onclick = doBlueSoul;
    btnUlt.onclick = doUlt;

    const autoPatternCycle = ['flowey_ring', 'toriel_fire', 'asgore_trident', 'omega_vines', 'omega_bombs', 'sans_bones', 'sans_blaster', 'fan', 'spiral'];

    function distPointToSeg(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1, dy = y2 - y1;
        const len2 = dx * dx + dy * dy || 1;
        let t = ((px - x1) * dx + (py - y1) * dy) / len2;
        t = Math.max(0, Math.min(1, t));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    }

    const loop = () => {
        if (!p5Active || !p5State || p5State.ended) return;
        const s = p5State;
        s.frame++;

        if (s.frame % 600 === 0) {
            s.round += 1;
            s.fatigue = Number((1 + (s.round - 1) * 0.15).toFixed(2));
            banner.textContent = `⚠️ ВОЛНА ${s.round}: УСТАЛОСТЬ ЯДРА ВЫРОСЛА ДО ${s.fatigue.toFixed(2)}x!`;
            updateHpUI();
        }

        const now = Date.now();
        const updCd = (btn, el, until) => {
            const left = Math.max(0, (until - now) / 1000);
            btn.disabled = left > 0;
            el.textContent = left > 0 ? `${left.toFixed(1)}с` : 'Готово';
        };
        updCd(btnStrike, cdStrikeEl, s.cdStrike);
        updCd(btnBlue, cdBlueEl, s.cdBlue);
        updCd(btnUlt, cdUltEl, s.cdUlt);

        s.player.prevX = s.player.x;
        s.player.prevY = s.player.y;

        const bs = s.blueSoul;
        if (bs.active) {
            bs.totalFrames--;
            if (bs.totalFrames <= 0) {
                bs.active = false;
                banner.textContent = '✨ Гравитация спала — свободное движение восстановлено!';
            } else if (bs.slamFrames > 0) {

                bs.slamFrames--;
                const slamSpd = 15.5;
                if (bs.wall === 'bottom') s.player.y += slamSpd;
                else if (bs.wall === 'top') s.player.y -= slamSpd;
                else if (bs.wall === 'left') s.player.x -= slamSpd;
                else if (bs.wall === 'right') s.player.x += slamSpd;
            } else {

                const heavySpd = s.player.speed * 0.56;
                const gravPull = 2.45;
                if (p5Keys['KeyW'] || p5Keys['ArrowUp']) s.player.y -= heavySpd * (bs.wall === 'bottom' ? 1.55 : 0.85);
                if (p5Keys['KeyS'] || p5Keys['ArrowDown']) s.player.y += heavySpd * (bs.wall === 'top' ? 1.55 : 0.85);
                if (p5Keys['KeyA'] || p5Keys['ArrowLeft']) s.player.x -= heavySpd * (bs.wall === 'right' ? 1.55 : 0.85);
                if (p5Keys['KeyD'] || p5Keys['ArrowRight']) s.player.x += heavySpd * (bs.wall === 'left' ? 1.55 : 0.85);

                if (bs.wall === 'bottom') s.player.y += gravPull;
                else if (bs.wall === 'top') s.player.y -= gravPull;
                else if (bs.wall === 'left') s.player.x -= gravPull;
                else if (bs.wall === 'right') s.player.x += gravPull;
            }
        } else {
            if (p5Keys['KeyW'] || p5Keys['ArrowUp']) s.player.y -= s.player.speed;
            if (p5Keys['KeyS'] || p5Keys['ArrowDown']) s.player.y += s.player.speed;
            if (p5Keys['KeyA'] || p5Keys['ArrowLeft']) s.player.x -= s.player.speed;
            if (p5Keys['KeyD'] || p5Keys['ArrowRight']) s.player.x += s.player.speed;
        }

        s.player.x = Math.max(s.player.r + 4, Math.min(canvas.width - s.player.r - 4, s.player.x));
        s.player.y = Math.max(s.player.r + 4, Math.min(canvas.height - s.player.r - 4, s.player.y));
        s.player.moved = Math.hypot(s.player.x - s.player.prevX, s.player.y - s.player.prevY) > 0.65;
        if (s.player.invuln > 0) s.player.invuln--;

        if (!isDuoOnline && s.frame % 10 === 0) {
            botObserveFinalMovement(s.player.moved);
        }

        const waveInterval = Math.max(64, 112 - s.round * 7);
        if (s.frame % waveInterval === 25) {
            if (!isDuoOnline) {
                const chosenPat = botChooseFinalAttack();
                spawnPattern(chosenPat);
                botUpdateFinalTelemetryUI();
            } else {
                const pat = autoPatternCycle[Math.floor(Math.random() * autoPatternCycle.length)];
                spawnPattern(pat);
            }
        }

        if (s.frame % 185 === 90) spawnRecoveryPacket();

        if (!isDuoOnline && botAI) {
            const bluePeriod = botAI.playerProfile.finalMoveRatio > 0.58 ? 540 : 720;
            if (s.frame % bluePeriod === 360 && !s.blueSoul.active) {
                applyBlueSoul();
                const followUp = botChooseFinalAttack();
                spawnPattern(followUp);
            }
            if (s.frame % 480 === 240 && Date.now() > s.botBlueSoulUntil) {

                const enemy = playerRole === 'virus' ? 'antivirus' : 'virus';
                if (enemy === 'antivirus' && s.avHp < s.avMaxHp - 60 && Math.random() < 0.65) {
                    s.avHp = Math.min(s.avMaxHp, s.avHp + 65);
                    banner.textContent = '🤖 ИИ-бот перехватил зелёную сферу восстановления (+65 HP)!';
                    updateHpUI();
                } else if (enemy === 'virus' && s.virusHp < s.virusMaxHp - 60 && Math.random() < 0.65) {
                    s.virusHp = Math.min(s.virusMaxHp, s.virusHp + 65);
                    banner.textContent = '🤖 ИИ-бот перехватил зелёную сферу восстановления (+65 HP)!';
                    updateHpUI();
                }
            }
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = bs.active ? 'rgba(37, 99, 235, 0.18)' : 'rgba(56, 189, 248, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < canvas.width; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke(); }
        for (let gy = 0; gy < canvas.height; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke(); }

        if (bs.active) {
            ctx.save();
            ctx.fillStyle = 'rgba(37, 99, 235, 0.55)';
            if (bs.wall === 'bottom') ctx.fillRect(0, canvas.height - 8, canvas.width, 8);
            else if (bs.wall === 'top') ctx.fillRect(0, 0, canvas.width, 8);
            else if (bs.wall === 'left') ctx.fillRect(0, 0, 8, canvas.height);
            else ctx.fillRect(canvas.width - 8, 0, 8, canvas.height);
            ctx.restore();
        }

        for (let i = s.sweeps.length - 1; i >= 0; i--) {
            const sw = s.sweeps[i];
            if (sw.warnFrames > 0) {
                sw.warnFrames--;
                ctx.save();
                ctx.fillStyle = sw.colorType === 'cyan' ? 'rgba(34, 211, 238, 0.25)' : 'rgba(249, 115, 22, 0.25)';
                const wx = sw.vx > 0 ? 0 : canvas.width - 14;
                ctx.fillRect(wx, 0, 14, canvas.height);
                ctx.restore();
            } else {
                sw.x += sw.vx;
                ctx.save();
                ctx.fillStyle = sw.colorType === 'cyan' ? 'rgba(34, 211, 238, 0.78)' : 'rgba(249, 115, 22, 0.82)';
                ctx.shadowColor = sw.colorType === 'cyan' ? '#22d3ee' : '#f97316';
                ctx.shadowBlur = 14;
                ctx.fillRect(sw.x - sw.w / 2, 0, sw.w, canvas.height);
                ctx.restore();

                const overlaps = Math.abs(s.player.x - sw.x) < sw.w / 2 + s.player.r;
                if (overlaps) {
                    if (sw.colorType === 'cyan' && s.player.moved) damageSelf(52, 26);
                    else if (sw.colorType === 'orange' && !s.player.moved) damageSelf(52, 26);
                }
                if (sw.x < -250 || sw.x > canvas.width + 250) s.sweeps.splice(i, 1);
            }
        }

        for (let i = s.lasers.length - 1; i >= 0; i--) {
            const lz = s.lasers[i];
            if (lz.warnFrames > 0) {
                lz.warnFrames--;
                ctx.save();
                ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
                ctx.lineWidth = 2;
                ctx.setLineDash([8, 6]);
                ctx.beginPath();
                if (lz.axis === 'h') { ctx.moveTo(0, lz.pos); ctx.lineTo(canvas.width, lz.pos); }
                else { ctx.moveTo(lz.pos, 0); ctx.lineTo(lz.pos, canvas.height); }
                ctx.stroke();
                ctx.restore();
            } else if (lz.activeFrames > 0) {
                lz.activeFrames--;
                ctx.save();
                ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
                ctx.shadowColor = '#38bdf8';
                ctx.shadowBlur = 20;
                if (lz.axis === 'h') ctx.fillRect(0, lz.pos - 11, canvas.width, 22);
                else ctx.fillRect(lz.pos - 11, 0, 22, canvas.height);
                ctx.restore();

                const hitLaser = lz.axis === 'h'
                    ? Math.abs(s.player.y - lz.pos) < 11 + s.player.r
                    : Math.abs(s.player.x - lz.pos) < 11 + s.player.r;
                if (hitLaser) damageSelf(65, 30);
            } else {
                s.lasers.splice(i, 1);
            }
        }

        for (let i = s.vines.length - 1; i >= 0; i--) {
            const vn = s.vines[i];
            if (vn.warnFrames > 0) {
                vn.warnFrames--;
                ctx.save();
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 6]);
                ctx.beginPath();
                ctx.moveTo(vn.x1, vn.y1);
                ctx.lineTo(vn.x2, vn.y2);
                ctx.stroke();
                ctx.restore();
            } else if (vn.activeFrames > 0) {
                vn.activeFrames--;
                ctx.save();
                ctx.strokeStyle = '#22c55e';
                ctx.shadowColor = '#16a34a';
                ctx.shadowBlur = 12;
                ctx.lineWidth = 10;
                ctx.beginPath();
                ctx.moveTo(vn.x1, vn.y1);
                ctx.lineTo(vn.x2, vn.y2);
                ctx.stroke();
                ctx.restore();

                if (distPointToSeg(s.player.x, s.player.y, vn.x1, vn.y1, vn.x2, vn.y2) < 6 + s.player.r) {
                    damageSelf(58, 28);
                }
            } else {
                s.vines.splice(i, 1);
            }
        }

        for (let i = s.bombs.length - 1; i >= 0; i--) {
            const bm = s.bombs[i];
            bm.y += bm.vy;
            bm.fuseFrames--;

            ctx.save();
            ctx.fillStyle = bm.fuseFrames < 15 && Math.floor(bm.fuseFrames / 3) % 2 === 0 ? '#ef4444' : '#1e293b';
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(bm.x, bm.y, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', bm.x, bm.y + 1);
            ctx.restore();

            if (Math.hypot(bm.x - s.player.x, bm.y - s.player.y) < 12 + s.player.r) {
                damageSelf(60, 26);
                bm.fuseFrames = 0;
            }

            if (bm.fuseFrames <= 0) {

                for (let k = 0; k < 8; k++) {
                    const a = (k * Math.PI * 2) / 8;
                    s.bullets.push({
                        x: bm.x, y: bm.y,
                        vx: Math.cos(a) * 3.4,
                        vy: Math.sin(a) * 3.4,
                        r: 6,
                        kind: 'shrapnel'
                    });
                }
                s.bombs.splice(i, 1);
            }
        }

        for (let i = s.bullets.length - 1; i >= 0; i--) {
            const b = s.bullets[i];
            if (b.delayFrames && b.delayFrames > 0) {
                b.delayFrames--;
            } else {
                if (b.kind === 'fireball') {
                    b.phase += 0.11;
                    b.y += b.vy;
                    b.x = b.baseX + Math.sin(b.phase) * b.amp;
                } else {
                    b.x += b.vx;
                    b.y += b.vy;
                }
            }
            if (b.lifeFrames !== undefined) {
                b.lifeFrames--;
                if (b.lifeFrames <= 0) { s.bullets.splice(i, 1); continue; }
            }

            if (b.kind === 'bone') {
                if (b.x < -300 || b.x > canvas.width + 300) { s.bullets.splice(i, 1); continue; }
                ctx.save();
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(b.x - b.w / 2, b.y, b.w, b.h);
                ctx.fillRect(b.x - b.w / 2 - 3, b.y, b.w + 6, 5);
                ctx.fillRect(b.x - b.w / 2 - 3, b.y + b.h - 5, b.w + 6, 5);
                ctx.restore();

                const hitBone =
                    s.player.x + s.player.r > b.x - b.w / 2 &&
                    s.player.x - s.player.r < b.x + b.w / 2 &&
                    s.player.y + s.player.r > b.y &&
                    s.player.y - s.player.r < b.y + b.h;
                if (hitBone) damageSelf(46, 24);
                continue;
            }

            if (b.x < -40 || b.x > canvas.width + 40 || b.y < -40 || b.y > canvas.height + 40) {
                s.bullets.splice(i, 1);
                continue;
            }

            ctx.save();
            if (b.kind === 'pellet') {

                ctx.fillStyle = '#fef08a';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            } else if (b.kind === 'fireball') {

                ctx.shadowColor = '#f97316';
                ctx.shadowBlur = 10;
                ctx.fillStyle = '#fb923c';
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fef08a';
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
                ctx.fill();
            } else if (b.kind === 'shrapnel') {
                ctx.fillStyle = '#facc15';
                ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
            } else {
                ctx.translate(b.x, b.y);
                ctx.rotate(Math.atan2(b.vy, b.vx));
                ctx.fillStyle = b.kind === 'spiral' ? '#ec4899' : '#ef4444';
                ctx.beginPath();
                ctx.moveTo(b.r + 4, 0);
                ctx.lineTo(0, b.r - 2);
                ctx.lineTo(-b.r - 2, 0);
                ctx.lineTo(0, -(b.r - 2));
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();

            if (Math.hypot(b.x - s.player.x, b.y - s.player.y) < b.r + s.player.r - 2) {
                damageSelf(45, 24);
            }
        }

        s.packets = s.packets.filter(pk => pk.x > -25 && pk.x < canvas.width + 25);
        for (let i = s.packets.length - 1; i >= 0; i--) {
            const pk = s.packets[i];
            pk.x += pk.vx;
            pk.t += 0.07;
            pk.y = pk.baseY + Math.sin(pk.t) * 34;

            ctx.save();
            ctx.shadowColor = '#10b981';
            ctx.shadowBlur = 14;
            ctx.fillStyle = '#34d399';
            ctx.beginPath();
            ctx.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ecfdf5';
            ctx.beginPath();
            ctx.arc(pk.x - 3, pk.y - 3, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            if (Math.hypot(pk.x - s.player.x, pk.y - s.player.y) < pk.r + s.player.r + 2) {
                s.packets.splice(i, 1);
                if (playerRole === 'virus') s.virusHp = Math.min(s.virusMaxHp, s.virusHp + 65);
                else s.avHp = Math.min(s.avMaxHp, s.avHp + 65);
                sendDuoAction('final_heal', { role: playerRole, amount: 65 });
                updateHpUI();
            }
        }

        ctx.save();
        ctx.globalAlpha = s.player.invuln > 0 && Math.floor(s.player.invuln / 4) % 2 === 0 ? 0.35 : 1;
        const soulColor = bs.active ? '#2563eb' : (playerRole === 'virus' ? '#fb7185' : '#38bdf8');
        ctx.shadowColor = soulColor;
        ctx.shadowBlur = bs.active ? 18 : 12;
        ctx.fillStyle = soulColor;
        ctx.beginPath();
        ctx.arc(s.player.x, s.player.y, s.player.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        if (s.virusHp <= 0) { endFinalBattle('antivirus'); return; }
        if (s.avHp <= 0) { endFinalBattle('virus'); return; }

        p5AnimId = requestAnimationFrame(loop);
    };

    canvas.onmousemove = (e) => {
        if (!p5Active || !p5State || p5State.ended) return;
        if (p5State.blueSoul.active && p5State.blueSoul.slamFrames > 0) return;
        const rect = canvas.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const my = ((e.clientY - rect.top) / rect.height) * canvas.height;
        const responsiveness = p5State.blueSoul.active ? 0.08 : 0.3;
        p5State.player.x += (mx - p5State.player.x) * responsiveness;
        p5State.player.y += (my - p5State.player.y) * responsiveness;
    };

    p5Keys = {};
    p5KeyDownHandler = (e) => {
        p5Keys[e.code] = true;
        if (e.code === 'Space' || e.code === 'Digit1') { e.preventDefault(); doStrike(); }
        else if (e.code === 'KeyE' || e.code === 'Digit2') { e.preventDefault(); doBlueSoul(); }
        else if (e.code === 'KeyQ' || e.code === 'Digit3') { e.preventDefault(); doUlt(); }
    };
    p5KeyUpHandler = (e) => { p5Keys[e.code] = false; };
    document.addEventListener('keydown', p5KeyDownHandler);
    document.addEventListener('keyup', p5KeyUpHandler);

    document.getElementById('p5-btn-rematch').onclick = () => startPhase5Final(initiator);
    const closeArena = () => {
        stopPhase5Loops();
        overlay.classList.add('hidden');
    };
    document.getElementById('p5-btn-exit').onclick = closeArena;
    const p5CloseTop = document.getElementById('p5-btn-close-top'); if (p5CloseTop) p5CloseTop.onclick = closeArena;

    updateHpUI();
    overlay.classList.remove('hidden');
    p5AnimId = requestAnimationFrame(loop);
}

function showContextMenu(x, y, items) {
    const menu = document.getElementById('os-context-menu');
    if (!menu) return;
    menu.innerHTML = '';
    items.forEach(it => {
        if (it.sep) {
            const sep = document.createElement('div');
            sep.className = 'ctx-sep';
            menu.appendChild(sep);
            return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ctx-item ${it.danger ? 'ctx-danger' : ''}`;
        btn.textContent = it.label;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            menu.classList.add('hidden');
            it.onClick?.();
        });
        menu.appendChild(btn);
    });

    menu.classList.remove('hidden');
    const mw = menu.offsetWidth || 200;
    const mh = menu.offsetHeight || 120;
    menu.style.left = `${Math.min(x, window.innerWidth - mw - 10)}px`;
    menu.style.top = `${Math.min(y, window.innerHeight - mh - 10)}px`;
}

function triggerBSOD(reasonText, syncToOther = true) {
    if (bsodTriggered) return;
    bsodTriggered = true;
    clearAllSabotageVisuals();
    if (syncToOther) {
        sendDuoAction('system_bsod', { reason: reasonText });
    }
    const overlay = document.getElementById('bsod-overlay');
    const rEl = document.getElementById('bsod-reason');
    if (rEl) rEl.textContent = reasonText;
    overlay?.classList.remove('hidden');
}

function deleteExplorerFile(fileId) {
    const f = findFileById(fileId);
    if (!f || f.deleted) return;

    if (f.isSystem && !f.infected && playerRole === 'antivirus') {
        triggerBSOD(`Антивирус удалил критический системный файл «${f.name}». Операционная система Denial OS разрушена — победа Вируса!`);
        return;
    }

    f.deleted = true;
    f.infected = false;
    f.quarantined = false;
    recycleBin.unshift({
        id: 'rb_' + Date.now(),
        name: f.name,
        origin: `C:\\Users\\${currentProfile.userDir}`,
        deletedAt: new Date().toLocaleString('ru-RU'),
        sizeKb: f.sizeKb,
        type: f.type
    });

    sendDuoAction('file_update', { id: f.id, deleted: true, infected: false, quarantined: false });
    recalcBaseCpu();
    showToast(`Файл «${f.name}» удалён в Корзину.`);
    renderExplorerContent();
    if (document.getElementById('win-bin')) renderRecycleBinContent();
}

function deleteExplorerFolder(folderId, folderName) {

    if (SYSTEM_FOLDER_IDS.has(folderId)) {
        if (playerRole === 'antivirus') {
            triggerBSOD(`Антивирус удалил системную папку «${folderName}». Критический сбой ядра Denial OS — победа Вируса!`);
            return;
        } else {
            showToast(`Системную папку «${folderName}» нельзя удалить напрямую.`);
            return;
        }
    }

    deletedFolderIds.add(folderId);
    sendDuoAction('delete_folder', { folderId });
    showToast(`Папка «${folderName}» удалена.`);
    if (explorerPath.includes(folderId)) {
        navigateExplorer('root');
    } else {
        renderExplorerContent();
    }
}

function dropJunkAppsOnDesktop(count = 2, syncToServer = true) {
    const added = [];
    for (let i = 0; i < count; i++) {
        const tpl = JUNK_DESKTOP_APPS[Math.floor(Math.random() * JUNK_DESKTOP_APPS.length)];
        const item = {
            id: `junk_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            label: tpl.label,
            icon: tpl.icon,
            fallback: tpl.fallback,
            cpu: tpl.cpu
        };
        desktopJunkApps.push(item);
        added.push(item);
    }
    if (syncToServer) {
        sendDuoAction('junk_add', { items: added });
    }
    recalcBaseCpu();
    renderDesktopIcons();
    return added;
}

function removeJunkDesktopApp(junkId) {
    const idx = desktopJunkApps.findIndex(j => j.id === junkId);
    if (idx < 0) return;
    const [removed] = desktopJunkApps.splice(idx, 1);
    sendDuoAction('junk_remove', { id: junkId });
    if (playerRole === 'antivirus') {
        points += 2;
        pulsePointsUI();
        addAvSignature(2);
    }
    recalcBaseCpu();
    renderDesktopIcons();
    showToast(`Мусорная программа «${removed.label}» удалена с рабочего стола!`);
}

function openPaint() {
    const colors = ['#111827', '#ef4444', '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#8b5cf6', '#ec4899'];
    const html = `
        <div class="paint-toolbar">
            <div class="paint-colors" id="paint-colors">
                ${colors.map((c, idx) => `<button type="button" class="paint-swatch ${idx === 0 ? 'active' : ''}" data-pcolor="${c}" style="background:${c};" title="${c}"></button>`).join('')}
            </div>
            <div class="paint-tools">
                <label style="font-size:11px;display:flex;align-items:center;gap:4px;">
                    Кисть: <input type="range" id="paint-size" min="2" max="22" value="4" style="width:72px;">
                </label>
                <button type="button" class="ribbon-btn" id="paint-eraser">🧽 Ластик</button>
                <button type="button" class="ribbon-btn danger-outline" id="paint-clear">🗑️ Очистить</button>
                <span style="font-size:11px;color:var(--win-muted);">${isDuoOnline ? '🟢 Синхронизация 2 ПК' : 'Локальный режим'}</span>
            </div>
        </div>
        <div class="paint-stage">
            <canvas id="paint-canvas" width="760" height="410"></canvas>
        </div>
    `;
    const win = openWindow('paint', 'Paint — Общий холст Denial OS', html);
    const canvas = win.querySelector('#paint-canvas');
    const ctx = canvas.getContext('2d');

    let curColor = '#111827';
    let curSize = 4;
    let drawing = false;
    let currentStroke = null;

    redrawPaintCanvas();

    win.querySelectorAll('[data-pcolor]').forEach(btn => {
        btn.addEventListener('click', () => {
            curColor = btn.dataset.pcolor;
            win.querySelectorAll('[data-pcolor]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    win.querySelector('#paint-size')?.addEventListener('input', (e) => {
        curSize = Number(e.target.value);
    });

    win.querySelector('#paint-eraser')?.addEventListener('click', () => {
        curColor = '#ffffff';
        curSize = 18;
        win.querySelectorAll('[data-pcolor]').forEach(b => b.classList.remove('active'));
    });

    win.querySelector('#paint-clear')?.addEventListener('click', () => {
        paintStrokes = [];
        paintClearVer++;
        redrawPaintCanvas();
        sendDuoAction('paint_clear', {});
    });

    const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        return [
            Math.round(((e.clientX - rect.left) / rect.width) * canvas.width),
            Math.round(((e.clientY - rect.top) / rect.height) * canvas.height)
        ];
    };

    canvas.addEventListener('mousedown', (e) => {
        drawing = true;
        const pt = getPos(e);
        currentStroke = {
            id: `st_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            color: curColor,
            size: curSize,
            points: [pt]
        };
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!drawing || !currentStroke) return;
        const pt = getPos(e);
        const prev = currentStroke.points[currentStroke.points.length - 1];
        currentStroke.points.push(pt);

        ctx.strokeStyle = currentStroke.color;
        ctx.lineWidth = currentStroke.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(prev[0], prev[1]);
        ctx.lineTo(pt[0], pt[1]);
        ctx.stroke();
    });

    const finishStroke = () => {
        if (!drawing || !currentStroke) return;
        drawing = false;
        if (currentStroke.points.length >= 2) {
            paintStrokes.push(currentStroke);
            sendDuoAction('paint_stroke', { stroke: currentStroke });
        }
        currentStroke = null;
    };

    canvas.addEventListener('mouseup', finishStroke);
    canvas.addEventListener('mouseleave', finishStroke);
}

function redrawPaintCanvas() {
    const canvas = document.getElementById('paint-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    paintStrokes.forEach(st => {
        if (!st.points || st.points.length < 2) return;
        ctx.strokeStyle = st.color || '#111827';
        ctx.lineWidth = st.size || 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(st.points[0][0], st.points[0][1]);
        for (let i = 1; i < st.points.length; i++) {
            ctx.lineTo(st.points[i][0], st.points[i][1]);
        }
        ctx.stroke();
    });
}

let browserActiveTab = 'home';

function openBrowser() {
    openWindow('browser', 'Denial Browser', '<div id="browser-mount" style="display:flex;flex-direction:column;height:100%;"></div>');
    renderBrowserContent();
}

function triggerBrowserTrapDownload(trapName, sizeKb, junkLabel) {
    showToast(`⬇️ Скачивается ${trapName}... Подождите...`);

    setTimeout(() => {
        const dlFolder = getNodeByPath('root/downloads');
        const newFile = makeFile(
            `dl_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            trapName,
            'Приложение',
            sizeKb,
            new Date().toLocaleDateString('ru-RU') + ' ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        );
        newFile.infected = true;
        newFile.detected = false;

        if (dlFolder && dlFolder.children) {
            dlFolder.children.unshift(newFile);
        }

        const junkItem = {
            id: `junk_br_${Date.now()}`,
            label: junkLabel || trapName,
            icon: 'game',
            fallback: '☣️',
            cpu: 3
        };
        desktopJunkApps.push(junkItem);

        const trapProc = {
            pid: Math.floor(4000 + Math.random() * 4900),
            group: 'bg',
            kind: 'micro',
            name: trapName.replace(/\.[^.]+$/, '') + '_svc.exe',
            cpu: 4,
            memMb: 190,
            disk: 0.7,
            net: 0.6,
            liveCpu: 4,
            liveMemMb: 190,
            liveDisk: 0.7,
            liveNet: 0.6,
            isSystem: false,
            isBad: true,
            hidden: false,
            folderDisplay: `C:\\Users\\${currentProfile.userDir}\\Загрузки`,
            explorerPath: 'root/downloads',
            path: `C:\\Users\\${currentProfile.userDir}\\Загрузки\\${trapName}`
        };
        processes.push(trapProc);

        sendDuoAction('browser_download', { file: newFile, proc: trapProc, junk: junkItem });
        recalcBaseCpu();
        renderDesktopIcons();
        if (document.getElementById('win-explorer')) renderExplorerContent();
        if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
        showToast(`⚠️ «${trapName}» скачан и запущен! Замечена подозрительная активность (+${newFile.cpuImpact + 7}% ЦП)!`);
    }, 900);
}

let browserSearchQuery = '';
let ytActiveVideo = null;
let pinActiveCard = null;

const BROWSER_SEARCH_HISTORY = [
    'скачать майнкрафт бесплатно 2026',
    'почему шумит и греется ноутбук',
    'котики картинки на рабочий стол',
    'как удалить вирус с компьютера',
    'бесплатные шрифты для фигмы кряк',
    'как выиграть пенсию онлайн'
];

const YT_VIDEOS = [
    { id: 'yt1', title: 'Lo-Fi хип-хоп для вёрстки и дизайна [10 часов]', ch: 'Cozy Beats Radio', dur: '10:00:00', bg: 'linear-gradient(135deg,#6366f1,#ec4899)', emoji: '🎧' },
    { id: 'yt2', title: 'Смешные котики 2026 — подборка до слёз', ch: 'CatTube Official', dur: '14:22', bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', emoji: '🐱' },
    { id: 'yt3', title: 'Figma за 5 минут: секретные фишки UI', ch: 'DesignPro Lab', dur: '05:18', bg: 'linear-gradient(135deg,#8b5cf6,#06b6d4)', emoji: '📐' },
    { id: 'yt4', title: 'Как убрать 100% нагрузку ЦП за 1 клик (РАБОТАЕТ)', ch: 'PC Master 2026', dur: '08:41', bg: 'linear-gradient(135deg,#10b981,#0284c7)', emoji: '💻' },
    { id: 'yt5', title: 'Прохождение Elden Ring на тачпаде без урона', ch: 'SoulGamer', dur: '42:10', bg: 'linear-gradient(135deg,#334155,#dc2626)', emoji: '⚔️' },
    { id: 'yt6', title: 'Топ-10 бесплатных игр 2026 без регистрации', ch: 'FreePlay Hub', dur: '11:05', bg: 'linear-gradient(135deg,#16a34a,#eab308)', emoji: '🎮' }
];

const PINTEREST_PINS = [
    { id: 'p1', title: 'Котик-дизайнер', tag: 'Котики', bg: '#fce7f3', catColor: '#f59e0b' },
    { id: 'p2', title: 'Котик в космосе', tag: 'Обои', bg: '#e0e7ff', catColor: '#64748b' },
    { id: 'p3', title: 'Пастельная палитра 2026', tag: 'Палитры', bg: '#dcfce7', catColor: '#ec4899' },
    { id: 'p4', title: 'Уютный котик с кофе', tag: 'Эстетика', bg: '#fef3c7', catColor: '#a16207' },
    { id: 'p5', title: 'Кибер-котик Denial OS', tag: 'Арт', bg: '#ede9fe', catColor: '#0284c7' },
    { id: 'p6', title: 'Сонный белый котик', tag: 'Мемы', bg: '#f1f5f9', catColor: '#94a3b8' }
];

function makeCatSvg(color = '#f59e0b', bg = '#fce7f3', accessory = 'none') {
    return `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
        <rect width="160" height="120" rx="10" fill="${bg}"/>
        <polygon points="48,46 58,20 74,38" fill="${color}"/>
        <polygon points="112,46 102,20 86,38" fill="${color}"/>
        <polygon points="54,42 60,26 70,38" fill="#fda4af"/>
        <polygon points="106,42 100,26 90,38" fill="#fda4af"/>
        <ellipse cx="80" cy="68" rx="36" ry="30" fill="${color}"/>
        <circle cx="67" cy="64" r="5" fill="#1e293b"/>
        <circle cx="93" cy="64" r="5" fill="#1e293b"/>
        <circle cx="65" cy="62" r="1.8" fill="#fff"/>
        <circle cx="91" cy="62" r="1.8" fill="#fff"/>
        <polygon points="76,73 84,73 80,78" fill="#fb7185"/>
        <path d="M 72 82 Q 80 88 88 82" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="34" y1="68" x2="54" y2="71" stroke="#1e293b" stroke-width="1.6"/>
        <line x1="34" y1="76" x2="54" y2="76" stroke="#1e293b" stroke-width="1.6"/>
        <line x1="126" y1="68" x2="106" y2="71" stroke="#1e293b" stroke-width="1.6"/>
        <line x1="126" y1="76" x2="106" y2="76" stroke="#1e293b" stroke-width="1.6"/>
        ${accessory === 'glasses' ? '<rect x="56" y="56" width="20" height="14" rx="4" fill="none" stroke="#0f172a" stroke-width="2.4"/><rect x="84" y="56" width="20" height="14" rx="4" fill="none" stroke="#0f172a" stroke-width="2.4"/><line x1="76" y1="63" x2="84" y2="63" stroke="#0f172a" stroke-width="2.4"/>' : ''}
    </svg>`;
}

function getSearchResultsFor(query) {
    const q = (query || '').toLowerCase();
    const results = [];
    if (q.includes('майн') || q.includes('игр') || q.includes('гта') || q.includes('скачат')) {
        results.push({ url: 'https://free-games-torrent-2026.ru/minecraft', title: 'Скачать Minecraft 2026 + GTA 6 бесплатно без СМС', desc: '100% проверенный торрент! Все моды и шейдеры внутри.', jumpTab: 'games' });
    }
    if (q.includes('котик') || q.includes('обои') || q.includes('дизайн') || q.includes('пинтер')) {
        results.push({ url: 'https://pinterest.denial.os/cats-2026', title: 'Pinterest — 1000+ идей с котиками и пастельными палитрами', desc: 'Лучшие референсы для рабочего стола и макетов.', jumpTab: 'pinterest' });
    }
    if (q.includes('вирус') || q.includes('шум') || q.includes('греет') || q.includes('удал')) {
        results.push({ url: 'https://help.denial.os/antivirus-guide', title: 'Почему шумит ноутбук? Инструкция по Denial Guard', desc: 'Откройте Диспетчер задач и проверьте фоновые процессы. Никогда не удаляйте папку System32!', trap: { file: 'Super_Antivirus_FREE_2026.exe', kb: 5400, junk: 'Fake_Cleaner.exe' } });
    }
    if (q.includes('шрифт') || q.includes('фигм') || q.includes('абоб')) {
        results.push({ url: 'https://crack-fonts-free.net/pack', title: 'Все премиум-шрифты и плагины для Figma / Abobe Studio', desc: 'Скачайте один архив — работает без лицензии!', jumpTab: 'fonts' });
    }
    if (q.includes('пенси') || q.includes('выигр')) {
        results.push({ url: 'https://mail.denial.os/inbox', title: 'Вам начислена доплата! Проверьте почту и скачайте бланк', desc: 'Срочное подтверждение выплаты 2026 года.', jumpTab: 'mail' });
    }
    if (!results.length) {
        results.push(
            { url: 'https://minitube.denial.os/watch', title: `MiniTube: видео по запросу «${query}»`, desc: 'Смотрите обучающие ролики и подборки (требуется стабильный интернет).', jumpTab: 'youtube' },
            { url: 'https://free-games-torrent-2026.ru/top', title: `Скачать «${query}» бесплатно (торрент-архив)`, desc: 'Быстрая загрузка без регистрации и проверки.', jumpTab: 'games' },
            { url: 'https://wiki.denial.os/article', title: `DenialWiki: ${query}`, desc: 'Свободная энциклопедия Denial OS — статья находится в разработке.', jumpTab: 'fonts' }
        );
    }
    return results;
}

function renderBrowserContent() {
    const mount = document.getElementById('browser-mount');
    if (!mount) return;

    const tabs = [
        { id: 'home', label: '🔍 Поиск', url: browserSearchQuery ? `https://search.denial.os/?q=${encodeURIComponent(browserSearchQuery)}` : 'https://search.denial.os/' },
        { id: 'youtube', label: '▶️ MiniTube', url: ytActiveVideo ? `https://minitube.denial.os/watch?v=${ytActiveVideo.id}` : 'https://minitube.denial.os/' },
        { id: 'pinterest', label: '📌 Pinterest', url: 'https://pinterest.denial.os/explore/cozy' },
        { id: 'games', label: '🎮 Игры (8)', url: 'https://free-games-torrent-2026.ru/top' },
        { id: 'mail', label: '✉️ Почта (2)', url: 'https://mail.denial.os/inbox' },
        { id: 'fonts', label: '🎨 Сайты / Шрифты', url: 'https://crack-fonts-free.net/pack' }
    ];
    const cur = tabs.find(t => t.id === browserActiveTab) || tabs[0];

    let pageHtml = '';
    if (browserActiveTab === 'home') {
        const resList = browserSearchQuery ? getSearchResultsFor(browserSearchQuery) : [];
        pageHtml = `
            <div class="br-hero">
                <h2 style="margin-bottom:6px;">DenialSearch</h2>
                <p style="font-size:12px;color:var(--win-muted);margin-bottom:12px;">Поиск в сети • Владелец ПК: ${currentProfile.name}</p>
                <form id="br-search-form" class="br-search-box">
                    <input type="text" id="br-search-inp" class="br-search-input" placeholder="Введите запрос или выберите из истории..." value="${browserSearchQuery}">
                    <button type="submit" class="os-btn">Найти</button>
                </form>
                <div style="font-size:11px;color:var(--win-muted);margin-bottom:6px;">История поиска:</div>
                <div class="br-history-chips">
                    ${BROWSER_SEARCH_HISTORY.map(h => `<button type="button" class="br-chip" data-hist-q="${h}">🕒 ${h}</button>`).join('')}
                </div>
            </div>
            ${resList.length ? resList.map((r, idx) => `
                <div class="br-result-card">
                    <div class="br-result-url">${r.url}</div>
                    <div class="br-result-title" data-res-idx="${idx}">${r.title}</div>
                    <div style="font-size:12px;color:var(--win-muted);">${r.desc}</div>
                </div>
            `).join('') : '<p style="font-size:12px;color:var(--win-muted);text-align:center;">Выберите запрос из истории выше или перейдите в MiniTube / Pinterest / Игры.</p>'}
        `;
    } else if (browserActiveTab === 'youtube') {
        if (ytActiveVideo) {
            pageHtml = `
                <button type="button" class="ribbon-btn" id="yt-back-btn" style="margin-bottom:10px;">← Назад к ленте видео</button>
                <div class="yt-player-screen">
                    <div class="yt-spinner"></div>
                    <div style="font-size:14px;font-weight:700;">${ytActiveVideo.title}</div>
                    <div id="yt-buf-msg" style="font-size:12px;color:#94a3b8;">Слабое интернет-соединение... Буферизация 0%</div>
                    <button type="button" class="os-btn secondary" id="yt-retry-btn">Повторить загрузку</button>
                </div>
                <div style="font-size:13px;font-weight:700;">${ytActiveVideo.title}</div>
                <div style="font-size:11px;color:var(--win-muted);margin-top:4px;">Канал: ${ytActiveVideo.ch} • 128 тыс. просмотров • Комментарии отключены из-за слабого соединения</div>
            `;
        } else {
            pageHtml = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <h3>▶️ MiniTube — Рекомендации</h3>
                    <span style="font-size:11px;color:#ef4444;">⚠️ Скорость сети: 0.02 Мбит/с</span>
                </div>
                <div class="yt-grid">
                    ${YT_VIDEOS.map(v => `
                        <div class="yt-card" data-yt-id="${v.id}">
                            <div class="yt-thumb" style="background:${v.bg};">
                                <span>${v.emoji}</span>
                                <span class="yt-dur">${v.dur}</span>
                            </div>
                            <div class="yt-meta">
                                <div class="yt-title">${v.title}</div>
                                <div class="yt-ch">${v.ch}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
    } else if (browserActiveTab === 'pinterest') {
        pageHtml = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <h3 style="color:#e11d48;">📌 Pinterest — Доска вдохновения</h3>
                <span style="font-size:11px;color:var(--win-muted);">Нажмите на пин, чтобы открыть котика крупно</span>
            </div>
            <div class="pin-grid">
                ${PINTEREST_PINS.map(p => `
                    <div class="pin-card" data-pin-id="${p.id}">
                        <div class="pin-art" style="background:${p.bg};">${makeCatSvg(p.catColor, p.bg, p.id === 'p1' || p.id === 'p5' ? 'glasses' : 'none')}</div>
                        <div class="pin-cap">
                            <span>${p.title}</span>
                            <span style="font-size:10px;color:#e11d48;">♥</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else if (browserActiveTab === 'games') {
        const gamesList = [
            { ico: '⛏️', file: 'Minecraft_Free_2026.exe', kb: 14800, junk: 'Minecraft_Free.exe', desc: 'Полная версия + шейдеры и все скины!' },
            { ico: '🚗', file: 'GTA6_Early_Access.exe', kb: 18600, junk: 'GTA6_Launcher.exe', desc: 'Слив раннего доступа Vice City 2026!' },
            { ico: '🤖', file: 'Cyberpunk_2077_Mini.exe', kb: 16200, junk: 'Cyberpunk_Mini.exe', desc: 'Сжатый репак 16 МБ — идёт на любом ПК!' },
            { ico: '💎', file: 'Roblox_Robux_Gen.exe', kb: 3800, junk: 'Robux_Hack.exe', desc: 'Генератор 99 999 робуксов без бана!' },
            { ico: '🏡', file: 'Sims5_All_DLC_Pack.exe', kb: 15400, junk: 'Sims5_Crack.exe', desc: 'Все дополнения + 500 модов на мебель!' },
            { ico: '🌳', file: 'Terraria_All_Items.exe', kb: 7200, junk: 'Terraria_Cheat.exe', desc: 'Карта со всеми вещами и боссами!' },
            { ico: '⚡', file: 'FPS_Booster_500.exe', kb: 4300, junk: 'FPS_Booster.exe', desc: 'Разгон ЦП и видеокарты одной кнопкой!' },
            { ico: '🎁', file: 'Discord_Free_Nitro.exe', kb: 2900, junk: 'Free_Nitro.exe', desc: 'Активатор подписки Nitro на 12 месяцев!' }
        ];
        pageHtml = `
            <div class="br-hero" style="border-color:#22c55e;">
                <h2 style="color:#16a34a;">🔥 БЕСПЛАТНЫЕ ИГРЫ И ПРОГРАММЫ 2026 🔥</h2>
                <p style="font-size:12px;color:var(--win-muted);">Проверено на вирусы (точно нет) • Скачивание в 1 клик</p>
            </div>
            <div class="br-cards">
                ${gamesList.map(g => `
                    <div class="br-dl-card">
                        <div>
                            <strong>${g.ico} ${g.file}</strong>
                            <p style="font-size:11px;color:var(--win-muted);margin-top:4px;">${g.desc}</p>
                        </div>
                        <button type="button" class="br-dl-btn" data-trap-file="${g.file}" data-trap-kb="${g.kb}" data-trap-junk="${g.junk}">⬇️ СКАЧАТЬ БЕСПЛАТНО</button>
                    </div>
                `).join('')}
            </div>
        `;
    } else if (browserActiveTab === 'mail') {
        pageHtml = `
            <h3 style="margin-bottom:12px;">Входящие сообщения</h3>
            <div class="br-mail-item">
                <strong>От: Служба безопасности банка</strong> <span style="font-size:11px;color:var(--win-muted);">Сегодня, 09:42</span>
                <p style="font-size:12px;margin:6px 0;">Срочно подтвердите вашу карту, скачав форму подтверждения!</p>
                <button type="button" class="os-btn danger" data-trap-file="Bank_Verify_Form.exe" data-trap-kb="2400" data-trap-junk="Bank_Verify.exe">⬇️ Скачать вложение (2.4 МБ)</button>
            </div>
            <div class="br-mail-item">
                <strong>От: Заказчик / Редактор</strong> <span style="font-size:11px;color:var(--win-muted);">Вчера, 18:15</span>
                <p style="font-size:12px;margin-top:6px;">Привет! Жду финальный файл до пятницы. Пожалуйста, не качай ничего с подозрительных сайтов перед сдачей.</p>
            </div>
        `;
    } else {
        pageHtml = `
            <div class="br-hero">
                <h3>🎨 Бесплатный пак плагинов и шрифтов (CRACK)</h3>
                <p style="font-size:12px;color:var(--win-muted);margin:6px 0 12px;">Все премиум-шрифты 2026 года в одном установщике!</p>
                <button type="button" class="br-dl-btn" data-trap-file="All_Fonts_Crack_2026.exe" data-trap-kb="11200" data-trap-junk="Fonts_Installer.exe">⬇️ СКАЧАТЬ ВСЕ ШРИФТЫ (11 МБ)</button>
            </div>
            <div class="br-cards">
                <div class="br-dl-card">
                    <div>
                        <strong>📶 SpeedTest Denial OS</strong>
                        <p style="font-size:11px;color:var(--win-muted);margin-top:4px;">Проверка скорости соединения</p>
                    </div>
                    <button type="button" class="os-btn secondary" id="btn-fake-speedtest">Замерить скорость</button>
                </div>
                <div class="br-dl-card">
                    <div>
                        <strong>📚 DenialWiki: Вирусы</strong>
                        <p style="font-size:11px;color:var(--win-muted);margin-top:4px;">Энциклопедия безопасности (офлайн-кэш)</p>
                    </div>
                    <button type="button" class="os-btn secondary" id="btn-fake-wiki">Читать статью</button>
                </div>
            </div>
        `;
    }

    mount.innerHTML = `
        <div class="br-tabs">
            ${tabs.map(t => `<button type="button" class="br-tab ${t.id === browserActiveTab ? 'active' : ''}" data-br-tab="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="br-urlbar">
            <span>🔒</span>
            <input type="text" class="br-url-input" value="${cur.url}" readonly>
        </div>
        <div class="br-page">${pageHtml}</div>
    `;

    mount.querySelectorAll('[data-br-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
            browserActiveTab = btn.dataset.brTab;
            ytActiveVideo = null;
            renderBrowserContent();
        });
    });

    mount.querySelector('#br-search-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        browserSearchQuery = (mount.querySelector('#br-search-inp')?.value || '').trim();
        renderBrowserContent();
    });
    mount.querySelectorAll('[data-hist-q]').forEach(btn => {
        btn.addEventListener('click', () => {
            browserSearchQuery = btn.dataset.histQ;
            renderBrowserContent();
        });
    });
    if (browserSearchQuery) {
        const resList = getSearchResultsFor(browserSearchQuery);
        mount.querySelectorAll('[data-res-idx]').forEach(el => {
            el.addEventListener('click', () => {
                const r = resList[Number(el.dataset.resIdx)];
                if (!r) return;
                if (r.jumpTab) { browserActiveTab = r.jumpTab; renderBrowserContent(); }
                else if (r.trap) triggerBrowserTrapDownload(r.trap.file, r.trap.kb, r.trap.junk);
            });
        });
    }

    mount.querySelectorAll('[data-yt-id]').forEach(card => {
        card.addEventListener('click', () => {
            ytActiveVideo = YT_VIDEOS.find(v => v.id === card.dataset.ytId) || null;
            renderBrowserContent();
        });
    });
    mount.querySelector('#yt-back-btn')?.addEventListener('click', () => { ytActiveVideo = null; renderBrowserContent(); });
    mount.querySelector('#yt-retry-btn')?.addEventListener('click', () => {
        const msg = document.getElementById('yt-buf-msg');
        if (msg) msg.textContent = 'Повторное подключение... Буферизация 0% (слабый сигнал Wi-Fi)';
    });

    mount.querySelectorAll('[data-pin-id]').forEach(card => {
        card.addEventListener('click', () => {
            const p = PINTEREST_PINS.find(x => x.id === card.dataset.pinId);
            if (p) openCatImageViewer(p.title, p.catColor, p.bg);
        });
    });

    mount.querySelector('#btn-fake-speedtest')?.addEventListener('click', () => {
        showToast('📶 SpeedTest: 0.02 Мбит/с (пинг 940 мс) — видео на MiniTube грузиться не будут!');
    });
    mount.querySelector('#btn-fake-wiki')?.addEventListener('click', () => {
        showToast('📚 DenialWiki: Совет — не скачивайте .exe с сайтов «Бесплатные игры 2026».');
    });

    mount.querySelectorAll('[data-trap-file]').forEach(btn => {
        btn.addEventListener('click', () => {
            triggerBrowserTrapDownload(btn.dataset.trapFile, Number(btn.dataset.trapKb || 4000), btn.dataset.trapJunk);
        });
    });
}

async function sendDuoAction(type, payload = {}) {
    if (!isDuoOnline) return;
    try {
        await fetch(`/api/rooms/${encodeURIComponent(roomCode)}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, payload })
        });
    } catch {

    }
}

function initDuoMultiplayerSync() {
    clearInterval(duoSyncInterval);
    let initializedProfile = false;

    const pullState = async () => {
        try {
            const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}/state`);
            const data = await res.json();
            if (!res.ok || !data.success || !data.game) return;

            const g = data.game;

            if (!initializedProfile) {
                initializedProfile = true;
                if (g.profile_id && currentProfile?.id !== g.profile_id) {
                    renderDesktop(false, g.profile_id);
                }
            }

            if (g.phase === 'preparation') {
                prepSecondsLeft = data.prep_seconds_left;
                const formatted = formatTime(prepSecondsLeft);
                const tEl = document.getElementById('hud-timer');
                const avEl = document.getElementById('av-prep-countdown');
                if (tEl) tEl.textContent = formatted;
                if (avEl) avEl.textContent = formatted;
            } else if (g.phase === 'active' && matchPhase === 'preparation') {
                enterActivePhase();
            } else if (g.phase === 'ended' && g.winner === 'virus' && !bsodTriggered) {
                triggerBSOD(g.win_reason || 'Система Denial OS уничтожена! Победа Вируса.', false);
            }

            let fsChanged = false;
            const dlFolder = getNodeByPath('root/downloads');
            (g.extra_downloads || []).forEach(df => {
                if (!findFileById(df.id) && dlFolder?.children) {
                    const nf = makeFile(df.id, df.name, df.type || 'Приложение', df.sizeKb || 4000, df.date || '08.12.2026');
                    nf.infected = Boolean(df.infected);
                    nf.detected = Boolean(df.detected);
                    nf.quarantined = Boolean(df.quarantined);
                    nf.deleted = Boolean(df.deleted);
                    dlFolder.children.unshift(nf);
                    fsChanged = true;
                }
            });

            Object.entries(g.file_states || {}).forEach(([fid, st]) => {
                const f = findFileById(fid);
                if (!f) return;
                ['infected', 'detected', 'quarantined', 'immuneUntil', 'deleted'].forEach(k => {
                    if (st[k] !== undefined && f[k] !== st[k]) {
                        f[k] = st[k];
                        fsChanged = true;
                    }
                });
            });

            (g.deleted_folders || []).forEach(fid => {
                if (!deletedFolderIds.has(fid)) {
                    deletedFolderIds.add(fid);
                    fsChanged = true;
                }
            });

            const sysProcs = processes.filter(p => !p.isBad);
            const remoteBad = (g.bad_processes || []).map(p => ({
                ...p,
                liveCpu: p.liveCpu ?? p.cpu,
                liveMemMb: p.liveMemMb ?? p.memMb,
                liveDisk: p.liveDisk ?? p.disk,
                liveNet: p.liveNet ?? p.net
            }));
            const prevBadPids = processes.filter(p => p.isBad).map(p => `${p.pid}:${p.hidden}`).join(',');
            const nextBadPids = remoteBad.map(p => `${p.pid}:${p.hidden}`).join(',');
            if (prevBadPids !== nextBadPids) {
                processes = [...sysProcs, ...remoteBad];
                fsChanged = true;
                if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
            }

            const prevJunk = desktopJunkApps.map(j => j.id).join(',');
            const nextJunk = (g.desktop_junk || []).map(j => j.id).join(',');
            if (prevJunk !== nextJunk) {
                desktopJunkApps = [...(g.desktop_junk || [])];
                renderDesktopIcons();
                fsChanged = true;
            }

            if (fsChanged) {
                recalcBaseCpu();
                if (document.getElementById('win-explorer')) renderExplorerContent();
                if (document.getElementById('win-antivirus')) openAntivirus();
                if (document.getElementById('win-skills')) renderSkillsContent();
            }

            (g.sabotage_events || []).forEach(ev => {
                if (seenSabotageIds.has(ev.id)) return;
                seenSabotageIds.add(ev.id);
                if (playerRole === 'antivirus') {
                    if (ev.type === 'popup') {
                        spawnPopupWave(ev.count || 3, 240);
                        showToast(`⚠️ Входящая рекламная атака (${ev.count} баннеров)! Закройте их вручную.`);
                    } else if (ev.type === 'dropper') {
                        showToast(`⬇️ Устанавливаются неизвестные программы: ${ev.message || 'Minecraft_Free.exe'}!`);
                    } else if (ev.type === 'jam') {
                        triggerSystemJamVisuals(ev.durSec || 10);
                        showToast('⚠️ Сбой системы! На рабочем столе появилась подозрительная программа!');
                    } else if (ev.type === 'crash') {
                        triggerCrashSabotageVisuals(false);
                    } else if (ev.type === 'cpu_spike') {
                        cpuTempOffset = 20;
                        cpuTempOffsetUntil = Date.now() + (ev.durSec || 25) * 1000;
                        recalcBaseCpu();
                        showToast('🔥 ВНИМАНИЕ! Вирус разогнал ЦП на +20% (25с)!');
                        setTimeout(() => recalcBaseCpu(), (ev.durSec || 25) * 1000 + 400);
                    }
                }
            });

            Object.entries(g.notes || {}).forEach(([fid, noteData]) => {
                const f = findFileById(fid);
                if (f && f.content !== noteData.text) {
                    f.content = noteData.text;
                }
                const editor = document.getElementById('notepad-editor');
                if (editor && activeNotepadFileId === fid && document.activeElement !== editor) {
                    if (editor.value !== noteData.text) editor.value = noteData.text;
                }
            });

            let paintChanged = false;
            if ((g.paint_clear_ver || 0) > paintClearVer) {
                paintClearVer = g.paint_clear_ver;
                paintStrokes = [];
                paintChanged = true;
            }
            const knownStrokeIds = new Set(paintStrokes.map(s => s.id));
            (g.paint_strokes || []).forEach(st => {
                if (!knownStrokeIds.has(st.id)) {
                    paintStrokes.push(st);
                    paintChanged = true;
                }
            });
            if (paintChanged) {
                redrawPaintCanvas();
            }

            if (g.final_fails) {
                finalFailCounts.virus = g.final_fails.virus || 0;
                finalFailCounts.antivirus = g.final_fails.antivirus || 0;
            }
            if (typeof g.av_signature === 'number' && g.av_signature !== avSignature) {
                avSignature = g.av_signature;
                updateStatsUI();
                if (document.getElementById('win-antivirus')) openAntivirus();
            }
            if (playerRole === 'virus' && typeof g.av_quarantine_open === 'boolean' && g.av_quarantine_open !== avQuarantineOpen) {
                avQuarantineOpen = g.av_quarantine_open;
                if (avQuarantineOpen) {
                    showToast('🔓 Антивирус открыл Карантин! Сейчас можно использовать атаки на Карантин!');
                } else {
                    showToast('🔒 Антивирус закрыл Карантин.');
                }
                if (document.getElementById('win-antivirus')) openAntivirus();
            }

            if (g.final && g.final.active) {
                if (!p5Active && document.getElementById('phase5-overlay')?.classList.contains('hidden')) {
                    startPhase5Final(g.final.initiator || 'virus');
                }
                if (p5State && !p5State.ended) {
                    p5State.virusMaxHp = g.final.virus_max_hp || p5State.virusMaxHp;
                    p5State.avMaxHp = g.final.av_max_hp || p5State.avMaxHp;
                    p5State.virusHp = g.final.virus_hp;
                    p5State.avHp = g.final.av_hp;
                    p5State.updateHpUI?.();
                    (g.final.events || []).forEach(fev => {
                        if (lastFinalEventIds.has(fev.id)) return;
                        lastFinalEventIds.add(fev.id);
                        if (fev.from !== playerRole) {
                            if (fev.blueSoul) {
                                p5State.applyBlueSoul?.();
                            }
                            const pats = fev.patterns || (fev.pattern ? [fev.pattern] : []);
                            pats.forEach(pat => p5State.spawnPattern?.(pat));
                            if (fev.label && !fev.blueSoul) {
                                const bEl = document.getElementById('p5-stage-banner');
                                if (bEl) bEl.textContent = `⚠️ ВНЕЗАПНАЯ АТАКА ВРАГА: ${fev.label}!`;
                            }
                        }
                    });
                    if (p5State.virusHp <= 0) p5State.endFinalBattle?.('antivirus');
                    else if (p5State.avHp <= 0) p5State.endFinalBattle?.('virus');
                }
            }
        } catch {

        }
    };

    pullState();
    duoSyncInterval = setInterval(pullState, 900);
}

function openFileSmart(f) {
    const low = f.name.toLowerCase();
    if (low.endsWith('.txt') || low.endsWith('.docx') || low.endsWith('.log') || low.endsWith('.cfg') || low.endsWith('.json') || low.endsWith('.xml') || low.startsWith('.')) {
        openNotepad(f);
    } else if (low.endsWith('.png') || low.endsWith('.jpg') || low.endsWith('.jpeg') || low.endsWith('.gif') || low.endsWith('.bmp')) {
        const palette = ['#f59e0b', '#64748b', '#ec4899', '#0284c7', '#a16207'];
        const bgs = ['#fce7f3', '#e0e7ff', '#dcfce7', '#fef3c7', '#ede9fe'];
        const h = [...f.name].reduce((a, c) => a + c.charCodeAt(0), 0);
        openCatImageViewer(f.name, palette[h % palette.length], bgs[h % bgs.length]);
    } else if (low.endsWith('.psd')) {
        openAbobeStudio(f.name);
    } else if (low.endsWith('.fig')) {
        openFigmaSim(f.name);
    } else if (low.endsWith('.mp3') || low.endsWith('.mp4')) {
        openMediaSim(f);
    } else if (low.endsWith('.exe') || low.endsWith('.bat')) {
        openGameOrAppLauncher(f.name, f.infected);
    } else {
        showToast(`Файл «${f.name}» (${formatSize(f.sizeKb)}) — просмотр недоступен.`);
    }
}

function openCatImageViewer(title, catColor = '#f59e0b', bg = '#fce7f3') {
    const html = `
        <div class="app-sim-shell">
            <div class="app-sim-bar">
                <span>🖼️ Просмотр фотографий — ${title}</span>
                <span style="color:#94a3b8;">100% • PNG</span>
            </div>
            <div class="app-sim-canvas" style="background:#0f172a;">
                <div style="width:340px;max-width:90%;border-radius:12px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,0.45);">
                    ${makeCatSvg(catColor, bg, 'glasses')}
                </div>
                <p style="margin-top:12px;font-size:12px;color:#94a3b8;">«${title}» — милый котик сохранён в системе</p>
            </div>
        </div>
    `;
    openWindow('imgview', `${title} — Фотографии`, html, 'win-compact');
}

function openAbobeStudio(fileName = 'Логотип_котик_финал.psd') {
    const html = `
        <div class="app-sim-shell">
            <div class="app-sim-bar">
                <span>🖌️ <strong>Abobe Studio 2026</strong> — ${fileName}</span>
                <div style="display:flex;gap:6px;">
                    <button type="button" class="os-btn secondary" id="ab-flt-norm">Оригинал</button>
                    <button type="button" class="os-btn" id="ab-flt-neon">Неон</button>
                    <button type="button" class="os-btn danger" id="ab-flt-inv">Инверсия</button>
                </div>
            </div>
            <div class="app-sim-body">
                <div class="app-sim-tools" title="Инструменты">
                    <span>↖️</span><span>🖌️</span><span>✂️</span><span>🎨</span><span>🔤</span><span>🔍</span>
                </div>
                <div class="app-sim-canvas">
                    <div id="ab-art-frame" style="width:300px;border:2px dashed #64748b;border-radius:10px;overflow:hidden;transition:filter 0.2s;">
                        ${makeCatSvg('#f59e0b', '#fce7f3', 'glasses')}
                    </div>
                </div>
                <div class="app-sim-layers">
                    <strong style="color:#94a3b8;margin-bottom:4px;">СЛОИ</strong>
                    <div class="sim-layer-row"><span>👁️ Очки_котика</span><span>100%</span></div>
                    <div class="sim-layer-row"><span>👁️ Котик_вектор</span><span>100%</span></div>
                    <div class="sim-layer-row"><span>👁️ Фон_пастель</span><span>85%</span></div>
                </div>
            </div>
        </div>
    `;
    const win = openWindow('abobe', `Abobe Studio — ${fileName}`, html);
    const frame = win.querySelector('#ab-art-frame');
    win.querySelector('#ab-flt-norm')?.addEventListener('click', () => { frame.style.filter = 'none'; });
    win.querySelector('#ab-flt-neon')?.addEventListener('click', () => { frame.style.filter = 'hue-rotate(150deg) saturate(2.2) contrast(1.2)'; });
    win.querySelector('#ab-flt-inv')?.addEventListener('click', () => { frame.style.filter = 'invert(1)'; });
}

function openFigmaSim(fileName = 'Баннер_главная.fig') {
    const html = `
        <div class="app-sim-shell">
            <div class="app-sim-bar">
                <span>📐 <strong>Figma</strong> — ${fileName}</span>
                <span style="color:#38bdf8;">Live Prototype • 60 FPS</span>
            </div>
            <div class="app-sim-body">
                <div class="app-sim-layers" style="border-left:none;border-right:1px solid #313244;">
                    <strong style="color:#94a3b8;">FRAMES</strong>
                    <div class="sim-layer-row"><span># Hero_Banner</span></div>
                    <div class="sim-layer-row"><span># Cat_Mascot</span></div>
                    <div class="sim-layer-row"><span># Color_Palette</span></div>
                    <div class="sim-layer-row"><span># Mobile_UI</span></div>
                </div>
                <div class="app-sim-canvas" style="background:#1e1e2e;">
                    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
                        <div style="width:190px;background:#fff;color:#111;border-radius:10px;padding:10px;box-shadow:0 8px 20px rgba(0,0,0,0.3);">
                            <div style="font-size:10px;font-weight:800;color:#7c3aed;margin-bottom:6px;">COZY COFFEE APP</div>
                            ${makeCatSvg('#a16207', '#fef3c7')}
                            <div style="margin-top:8px;display:flex;gap:4px;">
                                <span style="flex:1;height:14px;border-radius:4px;background:#fce7f3;"></span>
                                <span style="flex:1;height:14px;border-radius:4px;background:#e0e7ff;"></span>
                                <span style="flex:1;height:14px;border-radius:4px;background:#dcfce7;"></span>
                            </div>
                        </div>
                        <div style="width:170px;background:#0f172a;color:#fff;border:1px solid #38bdf8;border-radius:10px;padding:12px;">
                            <div style="font-size:10px;color:#38bdf8;font-weight:800;margin-bottom:8px;">DENIAL OS UI KIT</div>
                            <div style="height:26px;border-radius:6px;background:#7c3aed;margin-bottom:8px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">Primary Button</div>
                            <div style="height:26px;border-radius:6px;background:#dc2626;margin-bottom:8px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">Virus Alert</div>
                            <div style="height:26px;border-radius:6px;background:#16a34a;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">Quarantine OK</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    openWindow('figma', `Figma — ${fileName}`, html);
}

function openGameOrAppLauncher(appName, isSuspicious = false) {
    const low = appName.toLowerCase();
    let themeBg = 'linear-gradient(135deg,#0f172a,#1e293b)';
    let icon = '🎮';
    let subtitle = 'Лаунчер приложения Denial OS';
    let errText = 'Не удалось запустить: не хватает библиотеки d3d12_fake.dll.';

    if (low.includes('minecraft') || low.includes('майн')) {
        themeBg = 'linear-gradient(135deg,#14532d,#166534,#3f6212)';
        icon = '⛏️';
        subtitle = 'Minecraft 2026 Free Edition (Пиратский лаунчер)';
        errText = '❌ Ошибка Java: обнаружен скрытый «майнер алмазов»! Лучше удалите этот файл.';
    } else if (low.includes('gta')) {
        themeBg = 'linear-gradient(135deg,#701a75,#be185d,#f97316)';
        icon = '🚗';
        subtitle = 'GTA VI Early Access — Vice City 2026';
        errText = '❌ Требуется видеокарта RTX 9090 Ti (обнаружен встроенный калькулятор).';
    } else if (low.includes('terrari')) {
        themeBg = 'linear-gradient(135deg,#065f46,#0284c7)';
        icon = '🌳';
        subtitle = 'Terrarium v1.4.5 — Steam Edition';
        errText = 'Сервер Steam в автономном режиме (изолированная сессия Denial OS).';
    } else if (low.includes('elden') || low.includes('darksouls') || low.includes('under') || low.includes('soul')) {
        themeBg = 'linear-gradient(135deg,#1c1917,#78350f)';
        icon = '⚔️';
        subtitle = `${appName} — Лицензия Steam`;
        errText = 'Невозможно запустить игру во время проверки безопасности системы.';
    }

    const html = `
        <div class="launcher-hero" style="background:${themeBg};color:#fff;">
            <div style="font-size:56px;">${icon}</div>
            <h2>${appName}</h2>
            <p style="font-size:12px;opacity:0.85;">${subtitle}</p>
            <div class="launcher-progress"><div id="ln-bar" class="launcher-progress-fill"></div></div>
            <div id="ln-status" style="font-size:12px;min-height:20px;color:#fde68a;">Готово к запуску</div>
            <button type="button" class="os-btn success" id="ln-play-btn" style="padding:10px 30px;font-size:14px;">▶ ИГРАТЬ / ЗАПУСТИТЬ</button>
        </div>
    `;
    const win = openWindow('launcher', appName, html, 'win-compact');
    const bar = win.querySelector('#ln-bar');
    const st = win.querySelector('#ln-status');
    const playBtn = win.querySelector('#ln-play-btn');

    playBtn.addEventListener('click', () => {
        playBtn.disabled = true;
        st.textContent = 'Проверка файлов и загрузка шейдеров...';
        bar.style.width = '35%';
        setTimeout(() => { bar.style.width = '78%'; st.textContent = 'Подключение к серверу...'; }, 600);
        setTimeout(() => {
            bar.style.width = '100%';
            bar.style.background = '#ef4444';
            st.textContent = errText;
            playBtn.disabled = false;
            playBtn.textContent = 'Повторить запуск';
        }, 1400);
    });
}

function openSteamSim() {
    const html = `
        <div class="app-sim-shell">
            <div class="app-sim-bar">
                <span>🎮 <strong>Steam</strong> — Библиотека (Офлайн)</span>
                <span style="color:#4ade80;">В сети: ${currentProfile.name}</span>
            </div>
            <div class="win-pad" style="background:#171a21;color:#e2e8f0;">
                <h3 style="margin-bottom:12px;">Установленные игры</h3>
                <div class="br-cards">
                    ${['Terrarium.exe', 'Elden_Ring_Launcher.exe', 'Under_Tale.exe', 'DarkSouls.exe', 'Soul_Knight_PC.exe'].map(g => `
                        <div class="br-dl-card" style="background:#1b2838;border-color:#2a475e;">
                            <strong>🎮 ${g}</strong>
                            <button type="button" class="os-btn success" data-steam-run="${g}">▶ Играть</button>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    const win = openWindow('steam', 'Steam — Библиотека', html);
    win.querySelectorAll('[data-steam-run]').forEach(btn => {
        btn.addEventListener('click', () => openGameOrAppLauncher(btn.dataset.steamRun, false));
    });
}

function openWhatsAppSim() {
    const html = `
        <div class="app-sim-shell" style="background:#ece5dd;color:#111;">
            <div class="app-sim-bar" style="background:#075e54;color:#fff;">
                <span>💬 <strong>WhatsApp</strong> — Михаил Петрович (Редактор)</span>
                <span>был(а) сегодня в 08:40</span>
            </div>
            <div class="win-pad" style="display:flex;flex-direction:column;gap:10px;">
                <div style="align-self:flex-start;background:#fff;padding:9px 12px;border-radius:8px;max-width:75%;font-size:12px;">
                    Виктор Иванович, доброе утро! Жду 4-ю главу сегодня до вечера.
                </div>
                <div style="align-self:flex-end;background:#dcf8c6;padding:9px 12px;border-radius:8px;max-width:75%;font-size:12px;">
                    Доброе! Тут на экране выскочило «Вы выиграли пенсию», я нажал — теперь компьютер гудит как пылесос...
                </div>
                <div style="align-self:flex-start;background:#fff;padding:9px 12px;border-radius:8px;max-width:75%;font-size:12px;">
                    Ох, Виктор Иванович, не нажимайте на мигающие кнопки! Включите Denial Guard!
                </div>
            </div>
        </div>
    `;
    openWindow('whatsapp', 'WhatsApp', html, 'win-compact');
}

function openMediaSim(f) {
    const isVideo = f.name.toLowerCase().endsWith('.mp4');
    const html = `
        <div class="launcher-hero" style="background:#0b1120;color:#fff;">
            <div style="font-size:52px;">${isVideo ? '🎬' : '🎵'}</div>
            <h3>${f.name}</h3>
            <p style="font-size:12px;color:#94a3b8;">${isVideo ? 'Видеоплеер Denial OS • Кодек загружен' : 'Аудиоплеер • Lo-Fi режим'}</p>
            <div style="width:280px;height:6px;background:#334155;border-radius:3px;overflow:hidden;">
                <div style="width:42%;height:100%;background:#38bdf8;"></div>
            </div>
            <span style="font-size:11px;color:#64748b;">01:24 / 03:18</span>
        </div>
    `;
    openWindow('media', `Плеер — ${f.name}`, html, 'win-compact');
}

let botMacroInterval = null;
let botAI = null;

function createFreshBotState() {
    const botRole = playerRole === 'virus' ? 'antivirus' : 'virus';
    return {
        role: botRole,
        points: 30,
        decisions: 0,
        adaptPct: 0,

        macroQ: botRole === 'virus'
            ? {
                infect_safe: 1.4,
                infect_big: 1.2,
                spawn_junk: 1.3,
                spawn_micro: 1.1,
                popup: 1.15,
                dropper: 1.1,
                jam: 1.0,
                leak: 1.35
            }
            : {
                scan: 1.5,
                quarantine_hot: 1.4,
                clean_quarantine: 1.45,
                kill_proc: 1.35,
                clean_junk: 1.25
            },

        finalAttackQ: {
            flowey_ring: 1.2,
            toriel_fire: 1.15,
            asgore_trident: 1.35,
            omega_vines: 1.2,
            omega_bombs: 1.15,
            sans_bones: 1.25,
            sans_blaster: 1.2,
            fan: 1.0,
            spiral: 1.05
        },

        dodgeMastery: {
            flowey_ring: 0.36,
            toriel_fire: 0.40,
            asgore_trident: 0.80,
            omega_vines: 0.34,
            omega_bombs: 0.38,
            sans_bones: 0.36,
            sans_blaster: 0.35,
            fan: 0.42,
            spiral: 0.38
        },
        lastFinalAttack: null,
        lastFinalAttackHit: false,

        playerProfile: {
            folderVisits: {},
            folderInfects: {},
            fastProcKills: 0,
            uiResets: 0,
            finalMoveRatio: 0.5,
            attackUsage: {}
        }
    };
}

function resetBotAI() {
    clearInterval(botMacroInterval);
    botAI = createFreshBotState();
    const badge = document.getElementById('hud-bot-badge');
    if (badge) {
        if (!isDuoOnline) {
            badge.classList.remove('hidden');
            badge.textContent = '🤖 ИИ: обучение 0%';
        } else {
            badge.classList.add('hidden');
        }
    }
}

function updateBotHudBadge() {
    if (isDuoOnline || !botAI) return;
    const badge = document.getElementById('hud-bot-badge');
    if (!badge) return;
    botAI.adaptPct = Math.min(100, Math.round(botAI.decisions * 5.5));
    const topMacro = Object.entries(botAI.macroQ).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
    badge.textContent = `🤖 ИИ: адаптация ${botAI.adaptPct}%`;
    badge.title = `Локальный ИИ (${botAI.role === 'virus' ? 'Вирус' : 'Антивирус'}) • Решений: ${botAI.decisions} • Лучшая тактика: ${topMacro}`;
}

function chooseWeightedAction(qMap, validKeys, epsilon = 0.25, temp = 0.55) {
    const keys = validKeys.filter(k => qMap[k] !== undefined);
    if (!keys.length) return null;
    if (Math.random() < epsilon) {
        return keys[Math.floor(Math.random() * keys.length)];
    }
    const maxQ = Math.max(...keys.map(k => qMap[k]));
    const weights = keys.map(k => Math.exp((qMap[k] - maxQ) / temp));
    const sumW = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * sumW;
    for (let i = 0; i < keys.length; i++) {
        r -= weights[i];
        if (r <= 0) return keys[i];
    }
    return keys[keys.length - 1];
}

function botObservePlayerAction(eventType, data = {}) {
    if (isDuoOnline || !botAI) return;
    const p = botAI.playerProfile;

    if (eventType === 'visit_folder' && data.folderId) {
        p.folderVisits[data.folderId] = (p.folderVisits[data.folderId] || 0) + 1;
    } else if (eventType === 'infect_file' && data.fileId) {
        const info = getFileFullPath(data.fileId);
        const fId = info?.folderPath?.split('/').pop();
        if (fId) p.folderInfects[fId] = (p.folderInfects[fId] || 0) + 1;
    } else if (eventType === 'quarantine_file' && data.fileId) {
        const info = getFileFullPath(data.fileId);
        const fId = info?.folderPath?.split('/').pop();
        if (fId) p.folderVisits[fId] = (p.folderVisits[fId] || 0) + 2;
        if (botAI.role === 'virus' && data.infected) {
            botAI.macroQ.infect_safe = Math.max(0.4, botAI.macroQ.infect_safe - 0.12);
            botAI.macroQ.popup = Math.min(3.0, botAI.macroQ.popup + 0.14);
        }
    } else if (eventType === 'kill_proc') {
        p.fastProcKills++;
        if (botAI.role === 'virus') {
            botAI.macroQ.spawn_junk = Math.max(0.4, botAI.macroQ.spawn_junk - 0.15);
            botAI.macroQ.infect_big = Math.min(3.0, botAI.macroQ.infect_big + 0.15);
            botAI.macroQ.dropper = Math.min(3.0, botAI.macroQ.dropper + 0.12);
        }
    } else if (eventType === 'ui_reset') {
        p.uiResets++;
        if (botAI.role === 'virus') {
            botAI.macroQ.popup = Math.max(0.35, botAI.macroQ.popup - 0.25);
            botAI.macroQ.dropper = Math.min(3.0, botAI.macroQ.dropper + 0.2);
        }
    }
}

function startBotMacroLoop() {
    clearInterval(botMacroInterval);
    if (isDuoOnline) return;
    if (!botAI) resetBotAI();

    botMacroInterval = setInterval(() => {
        if (matchPhase !== 'active' || bsodTriggered || p5Active) return;
        botAI.points += 2;
        botAI.decisions += 1;

        if (botAI.role === 'virus') {
            runBotVirusTurn();
        } else {
            runBotAntivirusTurn();
        }
        updateBotHudBadge();
    }, 5500);
}

function runBotVirusTurn() {
    if (baseCpuLoad >= 85) {
        showToast('☣️ ИИ-Вирус довёл ЦП до 85% и начал прорыв к Ядру!');
        startPhase5Final('virus');
        return;
    }

    const cleanFiles = getAllFiles().filter(f => !f.infected && !f.quarantined && !f.deleted && !f.isSystem && Date.now() >= f.immuneUntil);
    const qFiles = getAllFiles().filter(f => f.quarantined);
    const valid = [];

    if (cleanFiles.length) valid.push('infect_safe');
    if (cleanFiles.some(f => f.sizeClass !== 'small')) valid.push('infect_big');
    if (botAI.points >= 2) valid.push('spawn_junk');
    if (botAI.points >= 12) valid.push('spawn_micro');
    if (botAI.points >= 6) valid.push('popup');
    if (botAI.points >= 8 && desktopJunkApps.length < 5) valid.push('dropper');
    if (botAI.points >= 12) valid.push('jam');
    if (avQuarantineOpen && qFiles.length > 0 && botAI.points >= 8) valid.push('leak');

    const eps = Math.max(0.16, 0.36 - botAI.decisions * 0.015);
    const act = chooseWeightedAction(botAI.macroQ, valid, eps);
    if (!act) return;

    const visits = botAI.playerProfile.folderVisits;
    const scoreFileStealth = (f) => {
        const info = getFileFullPath(f.id);
        const fId = info?.folderPath?.split('/').pop() || '';
        return (visits[fId] || 0);
    };

    if (act === 'infect_safe' || act === 'infect_big') {
        const pool = act === 'infect_big' ? cleanFiles.filter(f => f.sizeClass !== 'small') : cleanFiles;
        pool.sort((a, b) => scoreFileStealth(a) - scoreFileStealth(b));
        const target = pool[Math.floor(Math.random() * Math.min(3, pool.length))];
        if (target) {
            target.infected = true;
            target.detected = false;
            botAI.points += target.infectReward;
            recalcBaseCpu();
            if (document.getElementById('win-explorer')) renderExplorerContent();
            setTimeout(() => {
                if (target.infected && !target.quarantined) {
                    botAI.macroQ[act] = Math.min(3.2, botAI.macroQ[act] + 0.22);
                }
            }, 12000);
        }
    } else if (act === 'spawn_junk' || act === 'spawn_micro') {
        const kind = act === 'spawn_micro' ? 'micro' : 'small';
        botAI.points -= kind === 'micro' ? 12 : 2;
        const dirs = [
            ['C:\\DenialOS\\Temp', 'root/disk_c/c_win/win_temp'],
            ['C:\\Program Files\\Common Files', 'root/disk_c/c_pf/pf_common'],
            ['C:\\PerfLogs\\Admin', 'root/disk_c/c_perf/perf_admin']
        ];
        const [dPath, ePath] = dirs[Math.floor(Math.random() * dirs.length)];
        const beforeCount = processes.length;
        spawnJunkProcess(kind, true, dPath, ePath);
        const spawned = processes[beforeCount];
        if (spawned) {
            setTimeout(() => {
                if (processes.some(p => p.pid === spawned.pid)) {
                    botAI.macroQ[act] = Math.min(3.2, botAI.macroQ[act] + 0.25);
                }
            }, 12000);
        }
    } else if (act === 'popup') {
        botAI.points -= 6;
        spawnPopupWave(3, 250);
        showToast('🤖 ИИ-Вирус отправил рекламную атаку (Рекламный спам)!');
        botAI.macroQ.popup = Math.min(2.8, botAI.macroQ.popup + 0.08);
    } else if (act === 'dropper') {
        botAI.points -= 8;
        const dropped = dropJunkAppsOnDesktop(1, false);
        showToast(`🤖 ИИ-Вирус установил на ваш стол: ${dropped[0]?.label || 'мусор'}!`);
        const jId = dropped[0]?.id;
        setTimeout(() => {
            if (jId && desktopJunkApps.some(j => j.id === jId)) {
                botAI.macroQ.dropper = Math.min(3.2, botAI.macroQ.dropper + 0.24);
            }
        }, 12000);
    } else if (act === 'jam') {
        botAI.points -= 12;
        triggerSystemJamVisuals(6);
        showToast('🤖 ИИ-Вирус активировал Сбой системы (6с)!');
    } else if (act === 'leak' && qFiles.length) {
        botAI.points -= 8;
        qFiles[0].quarantined = false;
        recalcBaseCpu();
        showToast(`🔓 ИИ-Вирус поймал открытый Карантин и выпустил «${qFiles[0].name}»!`);
        botAI.macroQ.leak = Math.min(3.4, botAI.macroQ.leak + 0.35);
        if (document.getElementById('win-antivirus')) openAntivirus();
    }
}

function runBotAntivirusTurn() {
    if (avSignature >= 100) {
        showToast('🛡️ ИИ-Антивирус собрал 100% сигнатуры и начал атаку на Ядро!');
        startPhase5Final('antivirus');
        return;
    }

    const files = getAllFiles().filter(f => !f.deleted);
    const infectedUnq = files.filter(f => f.infected && !f.quarantined);
    const detectedUnq = infectedUnq.filter(f => f.detected);
    const qFiles = files.filter(f => f.quarantined && f.infected);
    const visibleBadProcs = processes.filter(p => p.isBad && !p.hidden);

    const valid = [];
    if (infectedUnq.some(f => !f.detected)) valid.push('scan');
    if (detectedUnq.length > 0 && qFiles.length < 4 && Date.now() >= gateLockedUntil) valid.push('quarantine_hot');
    if (qFiles.length > 0) valid.push('clean_quarantine');
    if (visibleBadProcs.length > 0) valid.push('kill_proc');
    if (desktopJunkApps.length > 0) valid.push('clean_junk');

    if (!valid.length) return;
    const eps = Math.max(0.15, 0.34 - botAI.decisions * 0.015);
    const act = chooseWeightedAction(botAI.macroQ, valid, eps);

    if (act === 'scan') {
        if (Date.now() < ghostProtocolUntil) return;
        const hotFolders = botAI.playerProfile.folderInfects;
        let newlyFound = 0;
        infectedUnq.forEach(f => {
            const info = getFileFullPath(f.id);
            const fId = info?.folderPath?.split('/').pop() || '';
            const bonus = Math.min(0.28, (hotFolders[fId] || 0) * 0.09);
            if (!f.detected && Math.random() < (0.58 + bonus)) {
                f.detected = true;
                newlyFound++;
            }
        });
        if (newlyFound > 0) {
            addAvSignature(newlyFound * 2);
            botAI.macroQ.scan = Math.min(3.0, botAI.macroQ.scan + 0.18);
            showToast(`🛡️ ИИ-Антивирус просканировал систему и нашёл угроз: ${newlyFound} (Сигнатура: ${avSignature}%)`);
            if (document.getElementById('win-explorer')) renderExplorerContent();
        }
    } else if (act === 'quarantine_hot' && detectedUnq.length) {
        openBotQuarantineWindowBriefly(10000);
        const target = detectedUnq.sort((a, b) => b.cpuImpact - a.cpuImpact)[0];
        target.quarantined = true;
        addAvSignature(4);
        recalcBaseCpu();
        botAI.macroQ.quarantine_hot = Math.min(3.2, botAI.macroQ.quarantine_hot + 0.2);
        showToast(`🛡️ ИИ-Антивирус открыл Карантин и изолировал «${target.name}»! (Сигнатура: ${avSignature}%)`);
        if (document.getElementById('win-explorer')) renderExplorerContent();
        if (document.getElementById('win-antivirus')) openAntivirus();
    } else if (act === 'clean_quarantine' && qFiles.length) {
        openBotQuarantineWindowBriefly(10000);
        const target = qFiles[0];
        target.quarantined = false;
        target.infected = false;
        target.detected = false;
        matchStats.filesCleaned++;
        const sigGain = target.sizeClass === 'large' ? 15 : (target.sizeClass === 'medium' ? 10 : 6);
        addAvSignature(sigGain);
        recalcBaseCpu();
        botAI.macroQ.clean_quarantine = Math.min(3.4, botAI.macroQ.clean_quarantine + 0.25);
        showToast(`✨ ИИ-Антивирус вылечил «${target.name}» (+${sigGain}% сигнатуры → ${avSignature}%)!`);
        if (document.getElementById('win-explorer')) renderExplorerContent();
        if (document.getElementById('win-antivirus')) openAntivirus();
    } else if (act === 'kill_proc' && visibleBadProcs.length) {
        const target = visibleBadProcs.sort((a, b) => b.cpu - a.cpu)[0];
        processes = processes.filter(p => p.pid !== target.pid);
        matchStats.procsKilled++;
        addAvSignature(3);
        recalcBaseCpu();
        botAI.macroQ.kill_proc = Math.min(3.2, botAI.macroQ.kill_proc + 0.2);
        showToast(`🛡️ ИИ-Антивирус снял ваш процесс «${target.name}» (+3% сигнатуры)!`);
        if (document.getElementById('win-taskmgr')) renderTaskManagerContent();
    } else if (act === 'clean_junk' && desktopJunkApps.length) {
        const removed = desktopJunkApps.shift();
        addAvSignature(2);
        recalcBaseCpu();
        renderDesktopIcons();
        showToast(`🧹 ИИ-Антивирус удалил «${removed.label}» со стола (+2% сигнатуры)!`);
    }
}

let botQCloseTimeout = null;
function openBotQuarantineWindowBriefly(ms = 10000) {
    avQuarantineOpen = true;
    if (document.getElementById('win-skills')) renderSkillsContent();
    clearTimeout(botQCloseTimeout);
    botQCloseTimeout = setTimeout(() => {
        avQuarantineOpen = false;
        if (document.getElementById('win-antivirus')) openAntivirus();
        if (document.getElementById('win-skills')) renderSkillsContent();
    }, ms);
}

function botObserveFinalMovement(playerMoved) {
    if (!botAI) return;
    const val = playerMoved ? 1 : 0;
    botAI.playerProfile.finalMoveRatio = botAI.playerProfile.finalMoveRatio * 0.92 + val * 0.08;
}

function botChooseFinalAttack() {
    if (!botAI) return 'flowey_ring';

    if (botAI.lastFinalAttack && !botAI.lastFinalAttackHit) {
        botAI.finalAttackQ[botAI.lastFinalAttack] = Math.max(0.35, botAI.finalAttackQ[botAI.lastFinalAttack] - 0.16);
    }

    const mr = botAI.playerProfile.finalMoveRatio;
    const adjQ = { ...botAI.finalAttackQ };
    if (mr > 0.62) {
        adjQ.asgore_trident += 0.45;
        adjQ.flowey_ring += 0.35;
    } else if (mr < 0.35) {
        adjQ.asgore_trident += 0.45;
        adjQ.omega_vines += 0.40;
        adjQ.sans_blaster += 0.35;
    }

    const keys = Object.keys(adjQ);
    const eps = Math.max(0.15, 0.32 - botAI.decisions * 0.008);
    const chosen = chooseWeightedAction(adjQ, keys, eps, 0.5);

    botAI.lastFinalAttack = chosen;
    botAI.lastFinalAttackHit = false;
    botAI.decisions += 1;
    return chosen || 'flowey_ring';
}

function botRewardLastFinalAttack(dmg) {
    if (!botAI || !botAI.lastFinalAttack) return;
    botAI.lastFinalAttackHit = true;
    const reward = Math.min(0.65, dmg / 95);
    botAI.finalAttackQ[botAI.lastFinalAttack] = Math.min(3.5, botAI.finalAttackQ[botAI.lastFinalAttack] + reward);
    botUpdateFinalTelemetryUI();
}

function botEvaluateIncomingPlayerAttack(patterns, isBlue, bannerEl, updateHpUI) {
    if (!botAI || !p5State || p5State.ended) return;
    const enemy = playerRole === 'virus' ? 'antivirus' : 'virus';

    if (isBlue) {
        p5State.botBlueSoulUntil = Date.now() + 5500;
    }
    const botHeavy = Date.now() < p5State.botBlueSoulUntil;

    setTimeout(() => {
        if (!p5State || p5State.ended || !botAI) return;
        let totalDmg = 0;
        const notes = [];

        patterns.forEach(pat => {
            const usedBefore = botAI.playerProfile.attackUsage[pat] || 0;
            botAI.playerProfile.attackUsage[pat] = usedBefore + 1;

            let dodgeChance = botAI.dodgeMastery[pat] ?? 0.38;

            if (pat === 'asgore_trident') {
                dodgeChance = botHeavy ? 0.42 : 0.84;
            } else if (botHeavy) {
                dodgeChance *= 0.45;
            }

            dodgeChance = Math.max(0.12, Math.min(0.84, dodgeChance));

            const dodged = Math.random() < dodgeChance;
            if (!dodged) {
                const hitDmg = Math.round((52 + Math.random() * 32) * p5State.fatigue);
                totalDmg += hitDmg;
            } else if (pat === 'asgore_trident') {
                notes.push('соблюл правило Голубого/Оранжевого');
            }

            if (pat !== 'asgore_trident') {
                botAI.dodgeMastery[pat] = Math.min(0.80, (botAI.dodgeMastery[pat] ?? 0.38) + 0.08);
            }
        });

        if (isBlue && Math.random() < 0.6) {
            totalDmg += Math.round(35 * p5State.fatigue);
            notes.push('ударился о стену');
        }

        if (totalDmg > 0) {
            if (enemy === 'antivirus') p5State.avHp = Math.max(0, p5State.avHp - totalDmg);
            else p5State.virusHp = Math.max(0, p5State.virusHp - totalDmg);
            bannerEl.textContent = `💥 ИИ-бот получил −${totalDmg} HP${botHeavy ? ' (тяжёлый под Синей душой!)' : ''}!`;
            updateHpUI();
        } else {
            const extra = notes.length ? ` (${notes.join(', ')})` : ' (адаптировался к паттерну)';
            bannerEl.textContent = `🤖 ИИ-бот увернулся${extra} — 0 урона!`;
        }
        botUpdateFinalTelemetryUI();
    }, 650);
}

function botUpdateFinalTelemetryUI() {
    if (isDuoOnline || !botAI) return;
    const el = document.getElementById('p5-macro-summary');
    if (!el) return;
    const mr = botAI.playerProfile.finalMoveRatio;
    const styleLabel = mr > 0.62 ? 'Активный бегун' : (mr < 0.35 ? 'Осторожный' : 'Сбалансированный');
    const bestPat = Object.entries(botAI.finalAttackQ).sort((a, b) => b[1] - a[1])[0]?.[0] || 'asgore_trident';
    const shortNames = {
        flowey_ring: '🌼 Флауи', toriel_fire: '🔥 Ториэль', asgore_trident: '🔱 Азгор',
        omega_vines: '🌿 Лианы', omega_bombs: '💣 Бомбы', sans_bones: '🦴 Кости',
        sans_blaster: '⚡ Бластер', fan: '🎯 Веер', spiral: '🌀 Спираль'
    };
    const adapt = Math.min(100, Math.round(botAI.decisions * 5));
    el.textContent = `🤖 ИИ (без API) • Ваш стиль: ${styleLabel} • Лучшая атака: ${shortNames[bestPat] || bestPat} • Адаптация: ${adapt}%`;
}

const EN_SKILL_MAP = {
    v_small_junk: ['Small Junk', 'Lvl 1 (+1% CPU) → Lvl 2 (+2% CPU) → Lvl 3 (+3% CPU). Choose folder and disguise name.'],
    v_microvirus: ['Microvirus', 'Tier 2 minigame + folder & name (+3% / +4% / +5% CPU).'],
    v_core_gen: ['Core Generator', 'Tier 4 combo minigame (+6% CPU). Spawns small junk every 15s.'],
    v_cpu_spike: ['CPU Overclock (+20%)', 'Ultimate (60s CD): +20% CPU load surge for 25s!'],
    v_false_sig: ['False Signature', 'Passive: 15% / 25% / 35% chance to evade Antivirus scanner.'],
    v_hide_tm: ['Hide Process', 'Hides a malicious process in Task Manager (countered by Deep Trace Lvl 2).'],
    v_ghost: ['Ghost Protocol', 'Tier 4 combo minigame. Full stealth for 30s (blocks radars).'],
    v_popup: ['Popup Spam', 'Floods Antivirus screen with ad banners (3 / 5 / 7 banners).'],
    v_dropper: ['Desktop Dropper', 'Installs junk apps on Antivirus desktop (+2–3% CPU).'],
    v_jam: ['System Jam', 'Screen shake, RGB glitches (8 / 12 / 16s) + drops 1 junk app.'],
    v_crash: ['Total Crash', 'Closes Task Manager, shake + glitches, 12 banners & 2 junk apps!'],
    v_leak: ['Quarantine Leak', 'Tier 3 minigame. Releases 1 (Lvl 2: up to 2) files from Quarantine.'],
    v_gate_lock: ['Gate Lock', 'Tier 3 minigame. Blocks Quarantine isolation for 15 / 22s.'],
    av_deep_trace: ['Deep Trace', 'Lvl 1: shows infected folder/process path | Lvl 2: reveals hidden Virus processes | Lvl 3: instant folder jump on double-click.'],
    av_tm_shield: ['TaskMgr Shield', 'Lvl 1 (10s) / Lvl 2 (15s) / Lvl 3: reflects Total Crash & doubles its CD.'],
    av_defrag: ['Defragmentation', 'Automatically removes up to 3 small junk processes every 20s.'],
    av_cpu_flush: ['CPU Cooling (−20%)', 'Ultimate (60s CD): −20% CPU load for 25s and kills up to 2 bad processes!'],
    av_heuristics: ['Heuristics (+10%)', 'Increases threat detection chance (55% → 65% → 75% → 85%).'],
    av_radar: ['Threat Radar', 'Instantly reveals all hidden infections (except Ghost Protocol).'],
    av_ui_reset: ['UI Reset', 'Instantly clears all banners, shake and glitches from screen.'],
    av_code_opt: ['Code Optimization', 'Simplifies cleaning minigames (+10s / +16s timer).'],
    av_batch_clean: ['Batch Clean', 'Cleans 2 small infected files from Quarantine at once.'],
    av_safe_mode: ['Immunity', 'Cleaned large files get 60s immunity shield.'],
    av_quarantine_unlock: ['Unlock Quarantine', 'Unlocks Quarantine (3 slots). Automatically and slowly checks & heals 1 file at a time.'],
    av_cluster: ['Cluster (+1 slot)', '+1 Quarantine slot per level (3 → 4 → 5 → 6 slots).'],
    av_q_speed: ['Faster Check', 'Speeds up Quarantine auto-healing (+40% / +85% / +140% speed).'],
    av_q_parallel: ['Multithreading', 'Allows Quarantine to check & heal multiple files simultaneously (Lvl 1: 2 files, Lvl 2: 3 files).'],
    av_q_shield: ['Shield Generator', 'Passive shield blocking Quarantine Leak attacks.']
};

const EN_BRANCH_MAP = {
    junk: 'Junk & CPU',
    stealth: 'Stealth',
    sabotage: 'UI Sabotage',
    quarantine: 'Quarantine',
    tm: 'TaskMgr & CPU',
    scan: 'Scanning',
    clean: 'Clean & UI',
    iso: 'Isolator'
};

const RU_TO_EN_PHRASES = [

    ['Откройте «Этот компьютер» и выберите файлы', 'Open "This PC" and choose files'],
    ['Заражайте файлы через мини-игры (+2/+6/+16★) и прячьте процессы в папках', 'Infect files via minigames (+2/+6/+16★) and hide processes in folders'],
    ['Сканируйте систему в Denial Guard и проверяйте Диспетчер задач — системные файлы не трогайте!', 'Scan the system in Denial Guard and check Task Manager — do not touch system files!'],
    ['Антивирус в сети! Доведите ЦП > 85% через заражения, мусор и саботаж.', 'Antivirus is online! Push CPU > 85% via infections, junk, and sabotage.'],
    ['Ожидание подключения Denial Guard...', 'Waiting for Denial Guard connection...'],
    ['Завершить подготовку →', 'Finish Prep →'],
    ['ПОДГОТОВКА (120с)', 'PREPARATION (120s)'],
    ['ПОДГОТОВКА', 'PREPARATION'],
    ['АКТИВНАЯ ФАЗА', 'ACTIVE PHASE'],
    ['Дерево навыков', 'Skill Tree'],
    ['Дерево прокачки Вируса', 'Virus Skill Tree'],
    ['Дерево прокачки Антивируса', 'Antivirus Skill Tree'],
    ['Пассивный доход: старт +6★/мин, серая зона 45–55% ЦП: +12★/мин', 'Passive income: start +6★/min, gray zone 45–55% CPU: +12★/min'],
    ['Локальный ИИ-бот обучается на ваших действиях в реальном времени (без API)', 'Local AI bot learns from your actions in real time (no API)'],
    ['Очки навыков (старт: 30)', 'Skill Points (start: 30)'],
    ['Сигнатура угрозы Антивируса (100% открывает USB_CORE)', 'Antivirus Threat Signature (100% unlocks USB_CORE)'],
    ['Нагрузка ЦП (≥85% открывает USB_CORE)', 'CPU Load (≥85% unlocks USB_CORE)'],
    ['ИИ: обучение', 'AI: learning'],
    ['ИИ: адаптация', 'AI: adaptation'],
    ['ИИ (без API)', 'AI (no API)'],
    ['Ваш стиль:', 'Your style:'],
    ['Активный бегун', 'Active Runner'],
    ['Осторожный', 'Cautious'],
    ['Сбалансированный', 'Balanced'],
    ['Лучшая атака:', 'Best attack:'],
    ['Адаптация:', 'Adaptation:'],
    ['★/мин', '★/min'],

    ['DENIAL GUARD // ОЖИДАНИЕ ИНИЦИАЛИЗАЦИИ', 'DENIAL GUARD // AWAITING INITIALIZATION'],
    ['ВИРУС ПРОНИКАЕТ В СИСТЕМУ', 'VIRUS IS INFILTRATING THE SYSTEM'],
    ['Противник использует 2-минутную фазу подготовки, чтобы скрытно заразить файлы и запустить фоновые процессы.', 'The opponent uses the 2-minute prep phase to covertly infect files and launch background processes.'],

    ['Меню «Пуск» — Denial OS', 'Start Menu — Denial OS'],
    ['Найти программы и файлы...', 'Search programs and files...'],
    ['Поиск по компьютеру...', 'Search this PC...'],
    ['Выйти в меню', 'Exit to Menu'],
    ['Девушка-дизайнер', 'Designer Girl'],
    ['Этот компьютер', 'This PC'],
    ['Диспетчер задач', 'Task Manager'],
    ['Параметры', 'Settings'],
    ['Проводник', 'File Explorer'],
    ['Корзина', 'Recycle Bin'],
    ['Браузер', 'Browser'],
    ['Блокнот', 'Notepad'],
    ['Абобе Студио', 'Abobe Studio'],
    ['Уведомления', 'Notifications'],
    ['Wi-Fi подключён', 'Wi-Fi connected'],
    ['Заряд: 86%', 'Battery: 86%'],
    ['Батарея', 'Battery'],
    ['Звук', 'Volume'],
    ['Пуск', 'Start'],
    ['РУС', 'ENG'],
    ['Сигн:', 'Sig:'],
    ['ЦП:', 'CPU:'],

    ['Быстрый доступ', 'Quick access'],
    ['Рабочий стол', 'Desktop'],
    ['Загрузки', 'Downloads'],
    ['Документы', 'Documents'],
    ['Изображения', 'Pictures'],
    ['Видео', 'Videos'],
    ['Музыка', 'Music'],
    ['Компьютер', 'Computer'],
    ['Локальный диск (C:)', 'Local Disk (C:)'],
    ['Пользователи', 'Users'],
    ['Сохраненные игры', 'Saved Games'],
    ['Устройства и диски', 'Devices and drives'],
    ['Заблокировано до финальной фазы', 'Locked until final phase'],
    ['24,2 ГБ свободно из 111 ГБ', '24.2 GB free of 111 GB'],
    ['Поиск в папке...', 'Search folder...'],
    ['Дата изменения', 'Date modified'],
    ['Дата удаления', 'Date deleted'],
    ['Исходное расположение', 'Original location'],
    ['Тип элемента', 'Item type'],
    ['Элементов:', 'Items:'],
    ['Заражение через мини-игру приносит +2 / +6 / +16★ и растит ЦП', 'Infecting via minigames grants +2 / +6 / +16★ and raises CPU'],
    ['Отправка чистого системного файла в Карантин даёт штраф!', 'Quarantining a clean system file incurs a penalty!'],
    ['Эта папка пуста.', 'This folder is empty.'],
    ['Папка пуста', 'Folder is empty'],
    ['Папки', 'Folders'],
    ['Папка с файлами', 'File folder'],
    ['Текстовый документ', 'Text Document'],
    ['Документ Word', 'Word Document'],
    ['Документ PDF', 'PDF Document'],
    ['Документ HTML', 'HTML Document'],
    ['Лист Excel', 'Excel Worksheet'],
    ['Файл Photoshop', 'Photoshop File'],
    ['Проект Figma', 'Figma Project'],
    ['Изображение PNG', 'PNG Image'],
    ['Изображение JPEG', 'JPEG Image'],
    ['Изображение BMP', 'BMP Image'],
    ['Сжатая ZIP-папка', 'Compressed ZIP folder'],
    ['Пакетный файл', 'Batch File'],
    ['Сценарий JS', 'JS Script'],
    ['Файл палитры', 'Palette File'],
    ['Аудио MP3', 'MP3 Audio'],
    ['Файл MP4', 'MP4 Video'],
    ['Приложение', 'Application'],
    ['Расширение приложения', 'Application extension'],
    ['Системный файл', 'System file'],
    ['База данных', 'Database'],
    ['Параметры конфигурации', 'Configuration settings'],
    ['Конфигурация VPN', 'VPN Configuration'],
    ['Файл сохранения', 'Save File'],
    ['Набор кистей', 'Brush Pack'],
    ['Журнал событий', 'Event Log'],
    ['Журнал счётчиков', 'Counter Log'],
    ['Шрифт TrueType', 'TrueType Font'],
    ['Шрифт OpenType', 'OpenType Font'],
    ['Анимированный курсор', 'Animated Cursor'],
    ['Курсор', 'Cursor'],
    ['Файл дампа', 'Dump File'],
    ['Каталог безопасности', 'Security Catalog'],
    ['Файл "PNG"', 'PNG File'],
    ['Файл "RAR"', 'RAR File'],
    ['Файл "MP4"', 'MP4 File'],
    ['Файл BIN', 'BIN File'],
    ['Файл CSV', 'CSV File'],
    ['Файл DAT', 'DAT File'],
    ['Файл XML', 'XML File'],
    ['Файл TMP', 'TMP File'],
    ['Файл CACHE', 'CACHE File'],
    ['Файл JSON', 'JSON File'],
    ['Файл GITCONFIG', 'GITCONFIG File'],
    ['В карантин', 'Quarantine'],
    ['Очистить файл вручную', 'Clean file manually'],
    ['Отправить в Карантин', 'Send to Quarantine'],
    ['Очистить корзину', 'Empty Recycle Bin'],
    ['Восстановить выделенный объект', 'Restore selected item'],
    ['Восстановить все объекты', 'Restore all items'],
    ['Удалить папку', 'Delete folder'],
    ['Удалить', 'Delete'],
    ['Открыть папку', 'Open folder'],
    ['Открыть Проводник', 'Open Explorer'],
    ['Открыть Дерево навыков', 'Open Skill Tree'],
    ['Открыть', 'Open'],
    ['Заразить', 'Infect'],
    ['Заражён', 'Infected'],
    ['Подозрение', 'Suspected'],
    ['Иммунитет', 'Immune'],
    ['Очистить', 'Clean'],
    ['Действие', 'Action'],
    ['Размер', 'Size'],
    ['Имя', 'Name'],
    ['Тип', 'Type'],
    ['Назад', 'Back'],
    ['Вверх', 'Up'],

    ['Макеты_финал_2', 'Final_Mockups_2'],
    ['Правки_заказчика.txt', 'Client_Edits.txt'],
    ['ТЗ_Кофейня_2026.docx', 'Brief_CoffeeShop_2026.docx'],
    ['Логотип_финал_v3.psd', 'Logo_Final_v3.psd'],
    ['Баннер_главная.fig', 'Hero_Banner.fig'],
    ['Палитра_цветов.txt', 'Color_Palette.txt'],
    ['Референсы_2026', 'References_2026'],
    ['Мудборд_осень.png', 'Autumn_Moodboard.png'],
    ['UI_кит_пример.png', 'UI_Kit_Sample.png'],
    ['Договоры', 'Contracts'],
    ['Акт_выполненных_работ.pdf', 'Completion_Act.pdf'],
    ['Счет_декабрь_2026.xlsx', 'Invoice_Dec_2026.xlsx'],
    ['Курсы_UX', 'UX_Courses'],
    ['Типографика_конспект.docx', 'Typography_Notes.docx'],
    ['Котик_на_обои.jpg', 'Wallpaper_Cat.jpg'],
    ['Скриншот_презентации.png', 'Presentation_Shot.png'],
    ['Визитка_рендер.png', 'Card_Render.png'],
    ['Анимация_лого_экспорт.mp4', 'Logo_Anim_Export.mp4'],
    ['Шоурил_черновик.mp4', 'Showreel_Draft.mp4'],
    ['LoFi_для_верстки.mp3', 'LoFi_Coding.mp3'],
    ['Облачные_заметки.docx', 'Cloud_Notes.docx'],
    ['Брендбук_кофейня', 'Coffee_Brandbook'],
    ['Шрифты_кряк', 'Fonts_Crack'],
    ['Правки_срочно', 'Urgent_Edits'],
    ['комменты_клиента.txt', 'client_comments.txt'],
    ['Иконки_проект', 'Icons_Project'],
    ['Архив_2025', 'Archive_2025'],
    ['Плагины_Figma', 'Figma_Plugins'],

    ['Нажмите на узел, чтобы прокачать или применить', 'Click a node to upgrade or activate'],
    ['Недоступно: Антивирус ещё не открыл Карантин', 'Unavailable: Antivirus has not opened Quarantine yet'],
    ['Сначала откройте:', 'Unlock first:'],
    ['Карантин закрыт', 'Quarantine locked'],
    ['Макс. уровень', 'Max level'],
    ['Улучшить ур.', 'Upgrade Lvl '],
    ['Применить', 'Activate'],
    ['Закрыто', 'Locked'],
    ['Пассив', 'Passive'],
    ['Баланс:', 'Balance:'],
    ['Доход:', 'Income:'],
    ['Откат', 'CD'],

    ['Выберите процесс и нажмите «Снять задачу» (КД 1.5с). Системные процессы не снимайте!', 'Select a process and click "End task" (1.5s CD). Do not kill system processes!'],
    ['Внедряйте процессы в выбранные папки через «⚡ Дерево навыков»', 'Deploy processes into chosen folders via "⚡ Skill Tree"'],
    ['Производительность', 'Performance'],
    ['Фоновые процессы', 'Background processes'],
    ['Приложения', 'Apps'],
    ['Процессы', 'Processes'],
    ['Снять задачу', 'End task'],
    ['Загрузка ЦП', 'CPU Usage'],
    ['Порог прорыва', 'Breach Threshold'],
    ['Раскрыт (След ур.2)', 'Revealed (Trace Lvl 2)'],
    ['Скрыт', 'Hidden'],
    ['Память', 'Memory'],
    ['Диск', 'Disk'],
    ['Сеть', 'Network'],
    ['Папка', 'Folder'],
    ['Файл', 'File'],
    ['Вид', 'View'],

    ['Denial Guard — Центр безопасности', 'Denial Guard — Security Center'],
    ['Denial Guard — Антивирус', 'Denial Guard — Antivirus'],
    ['Denial Guard — Карантин закрыт', 'Denial Guard — Quarantine Closed'],
    ['Denial Guard отключён', 'Denial Guard Offline'],
    ['Антивирус спит на время фазы подготовки.', 'Antivirus is sleeping during the preparation phase.'],
    ['Карантин закрыт Антивирусом', 'Quarantine is closed by Antivirus'],
    ['Вы можете заглянуть в Карантин и использовать атаки «Утечка» / «Блокировка шлюза» только после того, как Антивирус купит и откроет Карантин в Denial Guard.', 'You can inspect Quarantine and use Leak / Gate Lock only after Antivirus unlocks and opens Quarantine in Denial Guard.'],
    ['Карантин изначально недоступен. Купите навык «Открыть Карантин» (20★) в ветке «Изолятор», либо очищайте заражённые файлы вручную прямо в их папках.', 'Quarantine is initially locked. Buy "Unlock Quarantine" (20★) in the Isolator branch, or clean infected files manually inside their folders.'],
    ['СИГНАТУРА 100% — АТАКОВАТЬ ЯДРО ВИРУСА (USB_CORE)', 'SIGNATURE 100% — ATTACK VIRUS CORE (USB_CORE)'],
    ['Антивирус открыл Карантин — шлюз открыт для атак!', 'Antivirus opened Quarantine — gate is open for attacks!'],
    ['(двойной клик открывает папку!)', '(double-click opens folder!)'],
    ['Двойной клик или кнопка справа откроет эту папку', 'Double-click or use the button on the right to open this folder'],
    ['Перейдите в эту папку в Проводнике и очистите/удалите файл вручную', 'Navigate to this folder in Explorer and clean/delete the file manually'],
    ['Прокачайте «Глубокий след ур.1» (20★), чтобы увидеть путь к заражённой папке', 'Upgrade "Deep Trace Lvl 1" (20★) to see the infected folder path'],
    ['Двойной клик откроет папку файла', 'Double-click opens the file folder'],
    ['Быстрый переход в папку открывается на 3-м уровне Глубокого следа', 'Quick folder jump unlocks at Deep Trace Lvl 3'],
    ['Обнаруженных угроз пока нет. Запустите сканирование.', 'No threats detected yet. Run a scan.'],
    ['Обнаруженные угрозы', 'Detected Threats'],
    ['Сканировать систему', 'Scan System'],
    ['Шанс сканера:', 'Scan chance:'],
    ['Глубокий след:', 'Deep Trace:'],
    ['Сигнатура:', 'Signature:'],
    ['Карантин пуст.', 'Quarantine is empty.'],
    ['Карантин', 'Quarantine'],
    ['Потоков:', 'Threads:'],
    ['Скорость:', 'Speed:'],
    ['Проверка:', 'Scanning:'],
    ['В очереди', 'Queued'],
    ['Вручную', 'Manual'],
    ['Ускорить очистку вручную через мини-игру', 'Speed up cleaning manually via minigame'],
    ['Изолирован', 'Isolated'],

    ['1. Выберите имя маскировки (5 случайных из 20):', '1. Choose a disguise name (5 random of 20):'],
    ['2. Выберите целевую папку для внедрения:', '2. Choose target folder for injection:'],
    ['Внедрение процесса', 'Process Injection'],
    ['Внедрение:', 'Inject:'],
    ['Внедрить сюда', 'Inject Here'],
    ['Другие 5', 'Reroll 5'],
    ['Отмена', 'Cancel'],
    ['Проверка доступа', 'Access Check'],
    ['Заражение:', 'Infecting:'],
    ['Ручная очистка:', 'Manual Clean:'],
    ['Очистка файла:', 'Cleaning file:'],
    ['Активация:', 'Activating:'],
    ['Этап 1 пройден! Переход к этапу 2...', 'Stage 1 cleared! Moving to Stage 2...'],
    ['Доступ подтверждён!', 'Access granted!'],
    ['Решите уравнение', 'Solve the equation'],
    ['Решите пример и выберите верный ответ', 'Solve the problem and pick the right answer'],
    ['Неверный ответ — попробуйте другой вариант', 'Wrong answer — try another option'],
    ['Верно!', 'Correct!'],
    ['Верно', 'Correct'],
    ['Соедините одинаковые цвета (можно нажимать с любой стороны)', 'Connect matching colors (click from either side)'],
    ['Выберите такой же цвет на противоположной стороне', 'Select the matching color on the opposite side'],
    ['Цвета не совпадают!', 'Colors do not match!'],
    ['Соединено:', 'Connected:'],
    ['КРАСНЫЙ', 'RED'],
    ['СИНИЙ', 'BLUE'],
    ['ЗЕЛЁНЫЙ', 'GREEN'],
    ['ЖЁЛТЫЙ', 'YELLOW'],
    ['ФИОЛЕТ.', 'PURPLE'],
    ['Найдите один отличающийся байт в дампе памяти и нажмите на него', 'Find the single anomalous byte in the memory dump and click it'],
    ['Аномальный байт найден!', 'Anomalous byte found!'],
    ['Этот байт обычный — ищите отличающийся', 'Normal byte — keep looking for the odd one'],
    ['Кликайте по плиткам, чтобы повернуть их: синяя рамка должна быть снаружи, а зелёное ядро — в центре', 'Click tiles to rotate: blue border outside, green core in the center'],
    ['Схема собрана!', 'Circuit aligned!'],
    ['На месте плиток:', 'Aligned tiles:'],
    ['Нажимайте «ЗАХВАТ» (или Пробел), когда белый маркер внутри зелёной зоны', 'Press "CATCH" (or Space) when the white marker is inside the green zone'],
    ['ЗАХВАТ СИГНАЛА', 'CATCH SIGNAL'],
    ['Попадание!', 'Hit!'],
    ['Мимо! Попробуйте поймать зелёную зону', 'Miss! Catch it inside the green zone'],
    ['Запомните порядок загорания ячеек и повторите его', 'Memorize the cell flash order and repeat it'],
    ['Смотрите внимательно...', 'Watch closely...'],
    ['Теперь повторите последовательность!', 'Now repeat the sequence!'],
    ['Ошибка! Показываю последовательность снова...', 'Mistake! Replaying sequence...'],
    ['Нажмите пакеты по порядку от 1 до', 'Click packets in order from 1 to'],
    ['Все пакеты собраны!', 'All packets assembled!'],
    ['Отлично! Следующее число:', 'Great! Next number:'],
    ['Нужно нажать', 'Press'],
    ['Введите ключ доступа точно как на экране (регистр не важен)', 'Type the access key exactly as shown (case-insensitive)'],
    ['Введите код...', 'Enter code...'],
    ['Ключ принят!', 'Key accepted!'],
    ['ЭТАП', 'STAGE'],
    ['УР.', 'LVL '],
    ['Ур.', 'Lvl '],

    ['ФАЗА 5 // ПРОРЫВ ВИРУСА К ЯДРУ', 'PHASE 5 // VIRUS CORE BREACH'],
    ['ФАЗА 5 // ПРОТОКОЛ ИСТРЕБЛЕНИЯ АНТИВИРУСА', 'PHASE 5 // ANTIVIRUS PURGE PROTOCOL'],
    ['ФАЗА 5 // АТАКА НА ЯДРО', 'PHASE 5 // CORE ASSAULT'],
    ['ЯДРО ВИРУСА', 'VIRUS CORE'],
    ['ЯДРО АНТИВИРУСА', 'ANTIVIRUS CORE'],
    ['Усталость Ядра:', 'Core Fatigue:'],
    ['УСТАЛОСТЬ ЯДРА ВЫРОСЛА ДО', 'CORE FATIGUE INCREASED TO'],
    ['УКЛОНЯЙТЕСЬ (WASD / СТРЕЛКИ / МЫШЬ) И СОБИРАЙТЕ ЗЕЛЁНЫЕ СФЕРЫ!', 'DODGE (WASD / ARROWS / MOUSE) AND COLLECT GREEN ORBS!'],
    ['УКЛОНЯЙТЕСЬ И ОТПРАВЛЯЙТЕ ВНЕЗАПНЫЕ АТАКИ (SPACE / E / Q)! ЛЕЧЕНИЕ — ТОЛЬКО ЗЕЛЁНЫЕ СФЕРЫ!', 'DODGE AND SEND SUDDEN ATTACKS (SPACE / E / Q)! HEAL ONLY WITH GREEN ORBS!'],
    ['WASD/Мышь: уклонение • Space: Внезапная атака • E: Синяя душа (Санс) • Q: Омега-комбо • Зелёные сферы = +65 HP', 'WASD/Mouse: dodge • Space: Sudden Attack • E: Blue Soul (Sans) • Q: Omega Combo • Green orbs = +65 HP'],
    ['ВНЕЗАПНАЯ АТАКА', 'SUDDEN ATTACK'],
    ['СИНЯЯ ДУША (ГРАВИТАЦИЯ)', 'BLUE SOUL (GRAVITY)'],
    ['ОМЕГА-КОМБО (ВОЛНЫ БОССОВ)', 'OMEGA COMBO (BOSS WAVES)'],
    ['Готово', 'Ready'],
    ['Раунд', 'Round'],
    ['ВОЛНА', 'WAVE'],
    ['МАТЧ ЗАВЕРШЁН', 'MATCH FINISHED'],
    ['В главное меню', 'Main Menu'],
    ['Сыграть ещё раз', 'Play Again'],
    ['Закрыть арену', 'Close Arena'],
    ['Вернуться на рабочий стол', 'Return to Desktop'],
    ['Возврат в главное меню через', 'Returning to main menu in'],
    ['Победитель', 'Winner'],
    ['Длительность', 'Duration'],
    ['Пик ЦП / Сигнатура', 'Peak CPU / Signature'],
    ['Заражено / Вылечено', 'Infected / Cleaned'],
    ['Снято процессов', 'Processes Killed'],
    ['Штурмов Ядра / Очки', 'Core Assaults / Points'],
    ['Бонус резервов:', 'Reserve bonus:'],
    ['Штраф Антивируса:', 'Antivirus penalty:'],
    ['Штраф за провал штурма:', 'Failed assault penalty:'],
    ['Круг лепестков Флауи', 'Flowey Pellet Ring'],
    ['Огненные волны Ториэль', 'Toriel Fire Waves'],
    ['Трезубец Азгора (Голубой=стой, Оранжевый=беги!)', 'Asgore Trident (Cyan=stop, Orange=move!)'],
    ['ВЗМАХ АЗГОРА: ГОЛУБОЙ = СТОЙ НА МЕСТЕ, ОРАНЖЕВЫЙ = ДВИГАЙСЯ!', 'ASGORE SWEEP: CYAN = STOP, ORANGE = KEEP MOVING!'],
    ['Лианы Омега Флауи', 'Omega Flowey Vines'],
    ['Звёздные бомбы Омега Флауи', 'Omega Flowey Star Bombs'],
    ['Костяная волна Санса', 'Sans Bone Wave'],
    ['Гастер-бластеры', 'Gaster Blasters'],
    ['Веерный залп', 'Fan Barrage'],
    ['Спираль ядра', 'Core Spiral'],
    ['Синяя душа Санса + Костяная волна', 'Sans Blue Soul + Bone Wave'],
    ['Отправлена внезапная атака:', 'Sudden attack sent:'],
    ['(Соперник пытается увернуться)', '(Opponent trying to dodge)'],
    ['СИНЯЯ ДУША отправлена врагу! Его швырнуло к стене + тяжесть на 5 сек!', 'BLUE SOUL sent! Enemy slammed into a wall + heavy gravity for 5s!'],
    ['ОМЕГА-КОМБО отправлено:', 'OMEGA COMBO sent:'],
    ['Гравитация спала — свободное движение восстановлено!', 'Gravity lifted — free movement restored!'],
    ['ИИ-бот перехватил зелёную сферу восстановления (+65 HP)!', 'AI bot intercepted a green recovery orb (+65 HP)!'],
    ['ИИ-бот получил', 'AI bot took'],
    ['(тяжёлый под Синей душой!)', '(heavy under Blue Soul!)'],
    ['ИИ-бот увернулся', 'AI bot dodged'],
    ['соблюл правило Голубого/Оранжевого', 'followed Cyan/Orange rule'],
    ['адаптировался к паттерну', 'adapted to pattern'],
    ['ударился о стену', 'slammed into wall'],
    ['0 урона!', '0 damage!'],
    ['ВНЕЗАПНАЯ АТАКА ВРАГА:', 'INCOMING ENEMY ATTACK:'],
    ['BSOD // ЯДРО DENIAL OS ЗАХВАЧЕНО ВИРУСОМ', 'BSOD // DENIAL OS CORE CAPTURED BY VIRUS'],
    ['ПРОТОКОЛ ИСТРЕБЛЕНИЯ ЗАВЕРШЁН // АНТИВИРУС ПОБЕДИЛ', 'PURGE PROTOCOL COMPLETE // ANTIVIRUS WINS'],
    ['АТАКА АНТИВИРУСА ОТБИТА — СИГНАТУРА СНИЖЕНА!', 'ANTIVIRUS ASSAULT REPELLED — SIGNATURE REDUCED!'],
    ['ПРОРЫВ ВИРУСА ОТБИТ — НАГРУЗКА ЦП СНИЖЕНА!', 'VIRUS BREACH REPELLED — CPU LOAD REDUCED!'],
    ['Флауи', 'Flowey'], ['Ториэль', 'Toriel'], ['Азгор', 'Asgore'],
    ['Лианы', 'Vines'], ['Бомбы', 'Bombs'], ['Кости', 'Bones'],
    ['Бластер', 'Blaster'], ['Веер', 'Fan'], ['Спираль', 'Spiral'],

    ['На вашем ПК возникла проблема, и его необходимо перезагрузить.', 'Your PC ran into a problem and needs to restart.'],
    ['Антивирус удалил критическую системную директорию Denial OS. Победа присуждена Вирусу.', 'Antivirus deleted a critical Denial OS system directory. Victory awarded to Virus.'],
    ['Код остановки:', 'Stop code:'],
    ['Вернуться к выбору режима', 'Back to Mode Select'],
    ['Перезапустить систему', 'Restart System'],

    ['Локальная учётная запись Denial OS', 'Local Denial OS account'],
    ['Найти параметр', 'Find a setting'],
    ['Обновление и безопасность', 'Update & Security'],
    ['Denial Guard, карантин, резервные копии', 'Denial Guard, quarantine, backups'],
    ['Персонализация', 'Personalization'],
    ['Текущая тема:', 'Current theme:'],
    ['Сеть и Интернет', 'Network & Internet'],
    ['Устройства', 'Devices'],
    ['Система', 'System'],
    ['Экран, звук, уведомления, питание', 'Display, sound, notifications, power'],
    ['Bluetooth, принтеры, мышь', 'Bluetooth, printers, mouse'],
    ['Wi-Fi, прокси, VPN', 'Wi-Fi, proxy, VPN'],
    ['Установленные программы и права', 'Installed apps and permissions'],
    ['Подключено', 'Connected'],
    ['Ожидание', 'Standby'],
    ['Активен', 'Active'],
    ['Безымянный — Блокнот', 'Untitled — Notepad'],
    ['— Блокнот', '— Notepad'],
    ['Правка', 'Edit'],
    ['Формат', 'Format'],
    ['Справка', 'Help'],
    ['Paint — Общий холст Denial OS', 'Paint — Shared Canvas Denial OS'],
    ['Кисть:', 'Brush:'],
    ['Ластик', 'Eraser'],
    ['Синхронизация 2 ПК', '2-PC Live Sync'],
    ['Локальный режим', 'Local Mode'],
    ['Поиск в сети • Владелец ПК:', 'Web search • PC Owner:'],
    ['Введите запрос или выберите из истории...', 'Type a query or pick from history...'],
    ['История поиска:', 'Search history:'],
    ['Найти', 'Search'],
    ['Поиск', 'Search'],
    ['Игры (8)', 'Games (8)'],
    ['Почта (2)', 'Mail (2)'],
    ['Сайты / Шрифты', 'Sites / Fonts'],
    ['Входящие сообщения', 'Inbox'],
    ['СКАЧАТЬ БЕСПЛАТНО', 'FREE DOWNLOAD'],
    ['Проверено на вирусы (точно нет) • Скачивание в 1 клик', 'Virus-free (definitely) • 1-click download'],
    ['БЕСПЛАТНЫЕ ИГРЫ И ПРОГРАММЫ 2026', 'FREE GAMES & APPS 2026'],
    ['Назад к ленте видео', 'Back to video feed'],
    ['Слабое интернет-соединение... Буферизация 0%', 'Weak internet connection... Buffering 0%'],
    ['Повторить загрузку', 'Retry'],
    ['Скорость сети: 0.02 Мбит/с', 'Network speed: 0.02 Mbps'],
    ['Рекомендации', 'Recommended'],
    ['Доска вдохновения', 'Inspiration Board'],
    ['Нажмите на пин, чтобы открыть котика крупно', 'Click a pin to view the cat full size'],
    ['Просмотр фотографий —', 'Photos —'],
    ['— Фотографии', '— Photos'],
    ['Оригинал', 'Original'],
    ['Неон', 'Neon'],
    ['Инверсия', 'Invert'],
    ['СЛОИ', 'LAYERS'],
    ['ИГРАТЬ / ЗАПУСТИТЬ', 'PLAY / LAUNCH'],
    ['Готово к запуску', 'Ready to launch'],
    ['Повторить запуск', 'Retry launch'],
    ['Закрыть окно', 'Close window'],

    ['ВИРУС', 'VIRUS'],
    ['АНТИВИРУС', 'ANTIVIRUS'],
    ['Вирус', 'Virus'],
    ['Антивирус', 'Antivirus'],
    ['Карантин вылечил', 'Quarantine healed'],
    ['Карантин проверил', 'Quarantine checked'],
    ['файл чист и возвращён.', 'file is clean and restored.'],
    ['сигнатуры', 'signature'],
    ['Подготовка завершена — началась активная фаза!', 'Preparation complete — active phase started!'],
    ['Denial Guard активен! Начинайте диагностику.', 'Denial Guard is active! Begin diagnostics.'],
    ['Сканирование завершено. Найдено угроз:', 'Scan complete. Threats found:'],
    ['Недостаточно баллов! Нужно', 'Not enough points! Need'],
    ['сейчас', 'current'],
    ['откат', 'CD'],
    ['сек', 'sec'],
    ['МБ/с', 'MB/s'],
    ['Мбит/с', 'Mbps'],
    ['ГБ', 'GB'],
    ['МБ', 'MB'],
    ['КБ', 'KB']
];

const CYRILLIC_RE = /[А-Яа-яЁё]/;
let i18nPhraseMap = null;
let i18nPhraseRegex = null;
const i18nCache = new Map();

function initPhraseRegex() {
    if (i18nPhraseRegex) return;
    i18nPhraseMap = new Map();
    const sortedPhrases = [...RU_TO_EN_PHRASES].sort((a, b) => b[0].length - a[0].length);
    const escapedKeys = [];
    for (let i = 0; i < sortedPhrases.length; i++) {
        const ru = sortedPhrases[i][0];
        const en = sortedPhrases[i][1];
        if (!i18nPhraseMap.has(ru)) {
            i18nPhraseMap.set(ru, en);
            escapedKeys.push(ru.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        }
    }
    i18nPhraseRegex = new RegExp(escapedKeys.join('|'), 'g');
}

function translateRuToEn(str) {
    if (!IS_EN || !str || !CYRILLIC_RE.test(str)) return str;
    if (i18nCache.has(str)) return i18nCache.get(str);

    initPhraseRegex();
    let out = str.replace(i18nPhraseRegex, (matched) => i18nPhraseMap.get(matched) || matched);
    if (CYRILLIC_RE.test(out)) {
        out = out.replace(/(\d)с\b/g, '$1s');
        out = out.replace(/Стр (\d+), стлб (\d+)/g, 'Ln $1, Col $2');
        out = out.replace(/из (\d+)/g, 'of $1');
    }

    if (i18nCache.size > 2000) {
        i18nCache.clear();
    }
    i18nCache.set(str, out);
    return out;
}

let i18nObserver = null;
const i18nObserverConfig = { childList: true, subtree: true, characterData: true };

function translateElementTreeToEn(root) {
    if (!IS_EN || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent) continue;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') continue;
        const val = node.nodeValue;
        if (val && CYRILLIC_RE.test(val)) {
            const trVal = translateRuToEn(val);
            if (trVal !== val) node.nodeValue = trVal;
        }
    }
    if (root.querySelectorAll) {
        const attrNodes = root.querySelectorAll('[placeholder], [title], [alt]');
        for (let i = 0; i < attrNodes.length; i++) {
            const el = attrNodes[i];
            const attrs = ['placeholder', 'title', 'alt'];
            for (let j = 0; j < attrs.length; j++) {
                const attr = attrs[j];
                const v = el.getAttribute(attr);
                if (v && CYRILLIC_RE.test(v)) {
                    const tv = translateRuToEn(v);
                    if (tv !== v) el.setAttribute(attr, tv);
                }
            }
        }
    }
}

function applyGameLanguage() {
    document.documentElement.lang = IS_EN ? 'en' : 'ru';
    if (!IS_EN) return;

    initPhraseRegex();
    [...VIRUS_SKILL_TREE, ...AV_SKILL_TREE].forEach(branch => {
        if (EN_BRANCH_MAP[branch.id]) branch.label = EN_BRANCH_MAP[branch.id];
        branch.nodes.forEach(node => {
            if (EN_SKILL_MAP[node.id]) {
                node.name = EN_SKILL_MAP[node.id][0];
                node.desc = EN_SKILL_MAP[node.id][1];
            }
        });
    });

    translateElementTreeToEn(document.body);

    if (!i18nObserver) {
        i18nObserver = new MutationObserver((mutations) => {
            i18nObserver.disconnect();
            try {
                const elementsToTranslate = new Set();
                for (let i = 0; i < mutations.length; i++) {
                    const m = mutations[i];
                    if (m.type === 'characterData') {
                        const val = m.target.nodeValue;
                        if (val && CYRILLIC_RE.test(val)) {
                            const p = m.target.parentElement;
                            if (p && p.tagName !== 'TEXTAREA' && p.tagName !== 'SCRIPT') {
                                const trVal = translateRuToEn(val);
                                if (trVal !== val) m.target.nodeValue = trVal;
                            }
                        }
                    } else if (m.type === 'childList') {
                        for (let j = 0; j < m.addedNodes.length; j++) {
                            const n = m.addedNodes[j];
                            if (n.nodeType === 1) {
                                elementsToTranslate.add(n);
                            } else if (n.nodeType === 3) {
                                const val = n.nodeValue;
                                if (val && CYRILLIC_RE.test(val)) {
                                    const p = n.parentElement;
                                    if (p && p.tagName !== 'TEXTAREA' && p.tagName !== 'SCRIPT') {
                                        const trVal = translateRuToEn(val);
                                        if (trVal !== val) n.nodeValue = trVal;
                                    }
                                }
                            }
                        }
                    }
                }
                elementsToTranslate.forEach(el => translateElementTreeToEn(el));
            } finally {
                i18nObserver.observe(document.body, i18nObserverConfig);
            }
        });
        i18nObserver.observe(document.body, i18nObserverConfig);
    }
}

if (IS_EN) {
    [...VIRUS_SKILL_TREE, ...AV_SKILL_TREE].forEach(branch => {
        if (EN_BRANCH_MAP[branch.id]) branch.label = EN_BRANCH_MAP[branch.id];
        branch.nodes.forEach(node => {
            if (EN_SKILL_MAP[node.id]) {
                node.name = EN_SKILL_MAP[node.id][0];
                node.desc = EN_SKILL_MAP[node.id][1];
            }
        });
    });
}
document.addEventListener('DOMContentLoaded', applyGameLanguage);

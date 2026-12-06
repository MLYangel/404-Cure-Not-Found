document.addEventListener("DOMContentLoaded", () => {
    const currentLang = localStorage.getItem("denial_lang") || "en";

    const translations = {
        en: {
            pageTitle: "DENIAL OS — SELECT MODE",
            pathTail: "MODES",
            title: "SELECT PROTOCOL",
            subtitle: "Choose an execution directory to initialize the session.",

            badgeBot: "AVAILABLE",
            titleBot: "MISSIONS // VS BOT",
            descBot: "Training protocol against system AI. Choose your side and learn the mechanics of Denial OS.",
            metaBot: "1 PLAYER // SOLO",

            badgeOnline: "AVAILABLE",
            titleOnline: "ONLINE MATCH",
            descOnline: "Create a private room or join via code. Face another operator in real-time asymmetric warfare.",
            metaOnline: "2 PLAYERS // PVP",

            badgeChaos: "IN DEVELOPMENT",
            titleChaos: "CHAOS MODE",
            descChaos: "Corrupted kernel rules. Accelerated CPU overload, random system glitches, and unpredictable anomalies.",
            metaChaos: "UNSTABLE // ???",

            lockedTag: "LOCKED",
            backBtn: "← BACK TO MENU",
            toastChaos: "[ ACCESS DENIED ] CHAOS KERNEL IS CORRUPTED // IN DEVELOPMENT"
        },
        ru: {
            pageTitle: "DENIAL OS — ВЫБОР РЕЖИМА",
            pathTail: "РЕЖИМЫ",
            title: "ВЫБОР ПРОТОКОЛА",
            subtitle: "Выберите директорию запуска для инициализации сессии.",

            badgeBot: "ДОСТУПНО",
            titleBot: "МИССИИ // ПРОТИВ БОТА",
            descBot: "Ознакомительный протокол против ИИ. Выберите сторону и изучите механики Denial OS.",
            metaBot: "1 ИГРОК // СОЛО",

            badgeOnline: "ДОСТУПНО",
            titleOnline: "ОНЛАЙН РЕЖИМ",
            descOnline: "Создайте комнату или подключитесь по коду. Асимметричная дуэль против другого игрока в реальном времени.",
            metaOnline: "2 ИГРОКА // PVP",

            badgeChaos: "В РАЗРАБОТКЕ",
            titleChaos: "ХАОС МОД",
            descChaos: "Повреждённые правила ядра. Ускоренная перегрузка ЦП, случайные системные сбои и непредсказуемые аномалии.",
            metaChaos: "НЕСТАБИЛЬНО // ???",

            lockedTag: "ЗАКРЫТО",
            backBtn: "← НАЗАД В МЕНЮ",
            toastChaos: "[ ДОСТУП ЗАПРЕЩЁН ] ЯДРО ХАОСА ПОВРЕЖДЕНО // В РАЗРАБОТКЕ"
        }
    };

    const t = translations[currentLang] || translations.en;

    document.title = t.pageTitle;
    document.getElementById("path-tail").textContent = t.pathTail;
    document.getElementById("modes-title").textContent = t.title;
    document.getElementById("modes-subtitle").textContent = t.subtitle;

    document.getElementById("badge-bot").textContent = t.badgeBot;
    document.getElementById("title-bot").textContent = t.titleBot;
    document.getElementById("desc-bot").textContent = t.descBot;
    document.getElementById("meta-bot").textContent = t.metaBot;

    document.getElementById("badge-online").textContent = t.badgeOnline;
    document.getElementById("title-online").textContent = t.titleOnline;
    document.getElementById("desc-online").textContent = t.descOnline;
    document.getElementById("meta-online").textContent = t.metaOnline;

    document.getElementById("badge-chaos").textContent = t.badgeChaos;
    document.getElementById("title-chaos").textContent = t.titleChaos;
    document.getElementById("desc-chaos").textContent = t.descChaos;
    document.getElementById("meta-chaos").textContent = t.metaChaos;

    document.querySelectorAll(".folder-lock-tag").forEach(el => {
        el.textContent = t.lockedTag;
    });

    document.getElementById("btn-back-menu").textContent = t.backBtn;

    const toast = document.getElementById("status-toast");
    let toastTimer = null;

    function triggerLocked(folderEl, message) {
        folderEl.classList.remove("shake");
        void folderEl.offsetWidth;
        folderEl.classList.add("shake");

        toast.textContent = message;
        toast.classList.add("visible");

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("visible");
        }, 2500);
    }

    function navigateWithGlitch(url) {
        document.body.classList.add("glitch-exit");
        setTimeout(() => {
            window.location.assign(url);
        }, 320);
    }

    document.getElementById("folder-bot").addEventListener("click", () => {
        navigateWithGlitch("/role-select?mode=bot");
    });

    document.getElementById("folder-online").addEventListener("click", () => {
        navigateWithGlitch("/room");
    });

    const folderChaos = document.getElementById("folder-chaos");
    folderChaos.addEventListener("click", () => triggerLocked(folderChaos, t.toastChaos));

    document.getElementById("btn-back-menu").addEventListener("click", () => {
        window.location.assign("/menu");
    });
});
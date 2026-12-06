document.addEventListener("DOMContentLoaded", () => {
    const scene = document.getElementById("scene");
    const sceneBg = document.getElementById("scene-bg");
    const pillsBoth = document.getElementById("pills-both");
    const pillSingleLayer = document.getElementById("pill-single-layer");
    const pillSingle = document.getElementById("pill-single");
    const singleIconSvg = document.getElementById("single-icon-svg");
    const topPrompt = document.getElementById("top-prompt");
    const promptTitle = document.getElementById("prompt-title") || document.querySelector(".prompt-title");
    const promptSub = document.getElementById("prompt-sub") || document.querySelector(".prompt-sub");
    const roleInfo = document.getElementById("role-info");
    const roleTitle = document.getElementById("role-title");
    const roleDesc = document.getElementById("role-desc");
    const btnConfirm = document.getElementById("btn-confirm");
    const btnCancel = document.getElementById("btn-cancel");
    const pillAv = document.getElementById("pill-antivirus");
    const pillVirus = document.getElementById("pill-virus");

    const transitionOverlay = document.getElementById("transition-overlay");
    const transitionStatus = document.getElementById("transition-status");
    const transitionBar = document.getElementById("transition-bar");
    const transitionSub = document.getElementById("transition-sub");
    const floodOverlay = document.getElementById("flood-overlay");

    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get("mode") || "bot";
    const roomCode = (urlParams.get("room") || "").trim().toUpperCase();

    const imgBoth = scene?.dataset.imgBoth || "";
    const imgSingle = scene?.dataset.imgSingle || "";

    if (sceneBg && imgBoth) {
        sceneBg.style.backgroundImage = `url('${imgBoth}')`;
    }
    if (imgSingle) {
        const preloadImg = new Image();
        preloadImg.src = imgSingle;
    }

    const currentLang = localStorage.getItem("denial_lang") || "en";

    const i18n = {
        en: {
            pageTitle: "DENIAL OS — SELECT SIDE",
            promptTitle: "CHOOSE YOUR SIDE",
            promptSub: "[ PROTOCOL_INIT // SELECT SIDE ]",
            confirm: "ACCEPT FATE",
            cancel: "DECLINE",
            transitionSub: mode === "bot" ? "INITIALIZING DENIAL OS..." : "WAITING FOR SECOND OPERATOR...",
            roleTaken: "THIS SIDE IS ALREADY TAKEN BY THE OTHER OPERATOR!",
            takenHint: "TAKEN BY OPPONENT",
            antivirus: {
                title: "ANTIVIRUS",
                desc: "Protect the Denial OS core. Track hidden processes, isolate infected files in Quarantine, and collect 100% threat signature to launch the Purge Protocol.",
                status: "DEFENSE PROTOCOL ACTIVE"
            },
            virus: {
                title: "VIRUS",
                desc: "Plunge the system into chaos. You get a 2-minute preparation phase to infect files across the OS before Antivirus connects.",
                status: "INFECTION PROTOCOL ACTIVE"
            }
        },
        ru: {
            pageTitle: "DENIAL OS — ВЫБОР СТОРОНЫ",
            promptTitle: "СДЕЛАЙ СВОЙ ВЫБОР",
            promptSub: "[ PROTOCOL_INIT // ВЫБОР СТОРОНЫ ]",
            confirm: "ПРИНЯТЬ СУДЬБУ",
            cancel: "ОТКАЗАТЬСЯ",
            transitionSub: mode === "bot" ? "ЗАПУСК DENIAL OS..." : "ОЖИДАНИЕ ВЫБОРА ВТОРОГО ОПЕРАТОРА...",
            roleTaken: "ЭТА СТОРОНА УЖЕ ЗАНЯТА ВТОРЫМ ОПЕРАТОРОМ!",
            takenHint: "ЗАНЯТО СОПЕРНИКОМ",
            antivirus: {
                title: "АНТИВИРУС",
                desc: "Защитите ядро Denial OS. Вычисляйте скрытые процессы, отправляйте заражённые файлы в Карантин и соберите 100% сигнатуры, чтобы запустить Протокол Истребления.",
                status: "ПРОТОКОЛ ЗАЩИТЫ АКТИВИРОВАН"
            },
            virus: {
                title: "ВИРУС",
                desc: "Погрузите систему в хаос. У вас есть 2 минуты подготовки до запуска Антивируса, чтобы вручную заразить файлы в системе.",
                status: "ПРОТОКОЛ ЗАРАЖЕНИЯ АКТИВИРОВАН"
            }
        }
    };

    const t = i18n[currentLang] || i18n.en;

    document.title = t.pageTitle;
    if (promptTitle) promptTitle.textContent = t.promptTitle;
    if (promptSub) promptSub.textContent = t.promptSub;
    if (btnConfirm) btnConfirm.textContent = t.confirm;
    if (btnCancel) btnCancel.textContent = t.cancel;
    if (transitionSub) transitionSub.textContent = t.transitionSub;

    let selectedRole = null;
    let isTransitioning = false;
    let roleConfirmed = false;
    let takenRoles = new Set();
    let duoPollTimer = null;

    const roleMeta = {
        antivirus: {
            panelClass: "theme-antivirus",
            pillClass: "is-antivirus",
            svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`
        },
        virus: {
            panelClass: "theme-virus",
            pillClass: "is-virus",
            svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M4.93 4.93l3.54 3.54M15.54 15.54l3.54 3.54M19.07 4.93l-3.54 3.54M8.46 15.54l-3.54 3.54"/><circle cx="12" cy="2" r="1" fill="currentColor"/><circle cx="12" cy="22" r="1" fill="currentColor"/><circle cx="2" cy="12" r="1" fill="currentColor"/><circle cx="22" cy="12" r="1" fill="currentColor"/></svg>`
        }
    };

    function applyTakenState() {
        const updateBtn = (btn, role) => {
            if (!btn) return;
            const isTaken = takenRoles.has(role);
            btn.disabled = isTaken;
            btn.style.opacity = isTaken ? "0.25" : "";
            btn.style.filter = isTaken ? "grayscale(1)" : "";
            btn.style.cursor = isTaken ? "not-allowed" : "";
            btn.title = isTaken ? t.takenHint : "";
        };
        updateBtn(pillAv, "antivirus");
        updateBtn(pillVirus, "virus");
    }

    async function syncDuoRoom() {
        if (mode !== "duo" || !roomCode) return;
        try {
            const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}`);
            const data = await res.json();
            if (!res.ok || !data.success) return;

            const meId = data.current_user_id;
            const newTaken = new Set();
            (data.room.players || []).forEach(p => {
                if (p.user_id !== meId && p.role) {
                    newTaken.add(p.role);
                }
            });
            takenRoles = newTaken;
            applyTakenState();

            // Если соперник успел занять роль, которую мы сейчас рассматриваем (до подтверждения)
            if (!roleConfirmed && selectedRole && takenRoles.has(selectedRole)) {
                alert(t.roleTaken);
                cancelRole();
            }

            // Если мы уже подтвердили и оба игрока выбрали стороны -> стартуем!
            if (roleConfirmed && data.room.phase === "preparation") {
                clearInterval(duoPollTimer);
                window.location.assign(`/game?mode=duo&room=${encodeURIComponent(roomCode)}&role=${selectedRole}`);
            }
        } catch {
            // повторим на следующем тике
        }
    }

    if (mode === "duo" && roomCode) {
        syncDuoRoom();
        duoPollTimer = setInterval(syncDuoRoom, 1000);
    }

    function runGlitchSwap(onMidpoint) {
        if (isTransitioning) return;
        isTransitioning = true;

        if (scene) scene.classList.add("glitch-transition");
        setTimeout(() => onMidpoint(), 200);
        setTimeout(() => {
            if (scene) scene.classList.remove("glitch-transition");
            isTransitioning = false;
        }, 430);
    }

    function selectRole(role) {
        if (isTransitioning || roleConfirmed) return;
        if (takenRoles.has(role)) {
            alert(t.roleTaken);
            return;
        }
        selectedRole = role;
        const meta = roleMeta[role];
        const text = t[role];

        runGlitchSwap(() => {
            if (scene) scene.classList.add("mode-single");
            if (sceneBg && imgSingle) sceneBg.style.backgroundImage = `url('${imgSingle}')`;
            if (pillsBoth) pillsBoth.classList.add("hidden");
            if (topPrompt) topPrompt.classList.add("hidden");

            if (pillSingle) pillSingle.className = `holo-icon single-icon ${meta.pillClass}`;
            if (singleIconSvg) singleIconSvg.innerHTML = meta.svg;
            if (pillSingleLayer) pillSingleLayer.classList.remove("hidden");

            if (roleTitle) roleTitle.textContent = text.title;
            if (roleDesc) roleDesc.textContent = text.desc;
            if (roleInfo) roleInfo.className = `role-info ${meta.panelClass}`;
        });
    }

    function cancelRole() {
        if (isTransitioning || roleConfirmed) return;
        selectedRole = null;

        runGlitchSwap(() => {
            if (scene) scene.classList.remove("mode-single");
            if (sceneBg && imgBoth) sceneBg.style.backgroundImage = `url('${imgBoth}')`;
            if (pillSingleLayer) pillSingleLayer.classList.add("hidden");
            if (roleInfo) roleInfo.classList.add("hidden");

            if (pillsBoth) pillsBoth.classList.remove("hidden");
            if (topPrompt) topPrompt.classList.remove("hidden");
        });
    }

    pillAv?.addEventListener("click", () => selectRole("antivirus"));
    pillVirus?.addEventListener("click", () => selectRole("virus"));
    btnCancel?.addEventListener("click", cancelRole);

    btnConfirm?.addEventListener("click", async () => {
        if (!selectedRole || isTransitioning || roleConfirmed) return;

        // В дуо сначала резервируем сторону на сервере
        if (mode === "duo" && roomCode) {
            try {
                const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}/role`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ role: selectedRole })
                });
                const data = await res.json();
                if (!res.ok || !data.success) {
                    if (data.message === "ROLE_TAKEN") {
                        takenRoles.add(selectedRole);
                        applyTakenState();
                        alert(t.roleTaken);
                        cancelRole();
                    }
                    return;
                }

                roleConfirmed = true;
                isTransitioning = true;
                if (roleInfo) roleInfo.classList.add("hidden");
                if (scene) scene.classList.add("glitch-transition");

                if (transitionOverlay) {
                    if (transitionStatus) transitionStatus.textContent = t[selectedRole].status;
                    transitionOverlay.className = `transition-overlay ${roleMeta[selectedRole].panelClass} active`;
                    setTimeout(() => {
                        if (transitionBar) transitionBar.style.width = data.room.phase === "preparation" ? "100%" : "55%";
                    }, 80);
                }

                if (data.room.phase === "preparation") {
                    clearInterval(duoPollTimer);
                    setTimeout(() => {
                        window.location.assign(`/game?mode=duo&room=${encodeURIComponent(roomCode)}&role=${selectedRole}`);
                    }, 900);
                }
                return;
            } catch {
                return;
            }
        }

        // Режим против бота — сразу переходим в /game
        roleConfirmed = true;
        isTransitioning = true;
        if (roleInfo) roleInfo.classList.add("hidden");
        if (scene) scene.classList.add("glitch-transition");

        if (transitionOverlay) {
            if (transitionStatus) transitionStatus.textContent = t[selectedRole].status;
            transitionOverlay.className = `transition-overlay ${roleMeta[selectedRole].panelClass} active`;
            setTimeout(() => {
                if (transitionBar) transitionBar.style.width = "100%";
            }, 80);
        } else if (floodOverlay) {
            document.body.classList.add("fatal-glitch");
            floodOverlay.classList.add(selectedRole === "antivirus" ? "active-antivirus" : "active-virus");
        }

        setTimeout(() => {
            window.location.assign(`/game?mode=bot&role=${selectedRole}`);
        }, 1050);
    });
});

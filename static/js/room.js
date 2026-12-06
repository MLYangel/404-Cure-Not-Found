document.addEventListener("DOMContentLoaded", () => {
    const currentLang = localStorage.getItem("denial_lang") || "en";

    const i18n = {
        en: {
            pageTitle: "DENIAL OS — DUO LOBBY",
            pathTail: "DUO_LOBBY",
            lobbyTitle: "ONLINE LOBBY",
            labelOperator: "OPERATOR:",
            createTitle: "CREATE ROOM",
            createDesc: "Generate an encrypted 5-character room code and invite a second operator to connect.",
            btnCreate: "INITIALIZE ROOM",
            joinTitle: "JOIN BY CODE",
            joinDesc: "Enter the 5-character access code provided by the host operator.",
            btnJoin: "CONNECT",
            labelRoomCode: "ROOM ACCESS CODE",
            btnCopy: "COPY CODE",
            copied: "CODE COPIED TO CLIPBOARD",
            btnChooseSide: "SELECT SIDE",
            btnLeave: "LEAVE ROOM",
            btnBack: "← BACK TO MODES",
            waitingBadge: "WAITING",
            hostBadge: "HOST",
            guestBadge: "GUEST",
            connectedStatus: "CONNECTED // ONLINE",
            waitingStatus: "WAITING FOR OPERATOR...",
            statusWaiting: "WAITING FOR SECOND OPERATOR (1/2)...",
            statusReady: "BOTH OPERATORS CONNECTED (2/2) — READY TO SELECT SIDE",
            errCodeRequired: "ENTER A 5-CHARACTER ROOM CODE",
            errNotFound: "ROOM NOT FOUND // CHECK CODE",
            errFull: "ROOM IS FULL (2/2)",
            errGeneric: "CONNECTION ERROR // TRY AGAIN"
        },
        ru: {
            pageTitle: "DENIAL OS — ДУО ЛОББИ",
            pathTail: "ДУО_ЛОББИ",
            lobbyTitle: "ОНЛАЙН ЛОББИ",
            labelOperator: "ОПЕРАТОР:",
            createTitle: "СОЗДАТЬ КОМНАТУ",
            createDesc: "Сгенерируйте 5-значный код доступа и пригласите второго оператора.",
            btnCreate: "СОЗДАТЬ КОМНАТУ",
            joinTitle: "ВОЙТИ ПО КОДУ",
            joinDesc: "Введите 5-значный код доступа, полученный от создателя комнаты.",
            btnJoin: "ПОДКЛЮЧИТЬСЯ",
            labelRoomCode: "КОД ДОСТУПА КОМНАТЫ",
            btnCopy: "КОПИРОВАТЬ",
            copied: "КОД СКОПИРОВАН В БУФЕР",
            btnChooseSide: "ВЫБРАТЬ СТОРОНУ",
            btnLeave: "ПОКИНУТЬ КОМНАТУ",
            btnBack: "← К ВЫБОРУ РЕЖИМА",
            waitingBadge: "ОЖИДАНИЕ",
            hostBadge: "ХОСТ",
            guestBadge: "ГОСТЬ",
            connectedStatus: "ПОДКЛЮЧЁН // В СЕТИ",
            waitingStatus: "ОЖИДАНИЕ ОПЕРАТОРА...",
            statusWaiting: "ОЖИДАНИЕ ВТОРОГО ОПЕРАТОРА (1/2)...",
            statusReady: "ОБА ОПЕРАТОРА ПОДКЛЮЧЕНЫ (2/2) — МОЖНО ВЫБИРАТЬ СТОРОНУ",
            errCodeRequired: "ВВЕДИТЕ 5-ЗНАЧНЫЙ КОД КОМНАТЫ",
            errNotFound: "КОМНАТА НЕ НАЙДЕНА // ПРОВЕРЬТЕ КОД",
            errFull: "КОМНАТА ПЕРЕПОЛНЕНА (2/2)",
            errGeneric: "ОШИБКА ПОДКЛЮЧЕНИЯ // ПОПРОБУЙТЕ СНОВА"
        }
    };

    const t = i18n[currentLang] || i18n.en;

    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    document.title = t.pageTitle;
    setText("path-tail", t.pathTail);
    setText("lobby-title", t.lobbyTitle);
    setText("label-operator", t.labelOperator);
    setText("create-title", t.createTitle);
    setText("create-desc", t.createDesc);
    setText("btn-create-room", t.btnCreate);
    setText("join-title", t.joinTitle);
    setText("join-desc", t.joinDesc);
    setText("btn-join-room", t.btnJoin);
    setText("label-room-code", t.labelRoomCode);
    setText("btn-copy-code", t.btnCopy);
    setText("btn-choose-side", t.btnChooseSide);
    setText("btn-leave-room", t.btnLeave);
    setText("btn-back-modes", t.btnBack);

    const viewEntry = document.getElementById("view-entry");
    const viewRoom = document.getElementById("view-room");
    const btnCreate = document.getElementById("btn-create-room");
    const joinForm = document.getElementById("join-form");
    const inputCode = document.getElementById("input-room-code");
    const displayCode = document.getElementById("display-room-code");
    const btnCopy = document.getElementById("btn-copy-code");
    const btnChooseSide = document.getElementById("btn-choose-side");
    const btnLeave = document.getElementById("btn-leave-room");
    const btnBackModes = document.getElementById("btn-back-modes");
    const roomStatusLine = document.getElementById("room-status-line");
    const toast = document.getElementById("room-toast");

    let currentRoomCode = null;
    let pollTimer = null;
    let toastTimer = null;

    function showToast(message, isInfo = false) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.toggle("is-info", isInfo);
        toast.classList.add("visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("visible");
        }, 2600);
    }

    function translateError(code) {
        if (code === "ROOM_CODE_REQUIRED") return t.errCodeRequired;
        if (code === "ROOM_NOT_FOUND") return t.errNotFound;
        if (code === "ROOM_FULL") return t.errFull;
        return code || t.errGeneric;
    }

    function renderSlot(slotNum, player) {
        const slotEl = document.getElementById(`slot-${slotNum}`);
        const badgeEl = document.getElementById(`slot-${slotNum}-badge`);
        const nameEl = document.getElementById(`slot-${slotNum}-name`);
        const statusEl = document.getElementById(`slot-${slotNum}-status`);

        if (!slotEl) return;

        if (player) {
            slotEl.classList.remove("slot-empty");
            slotEl.classList.add("slot-filled");
            if (badgeEl) badgeEl.textContent = player.is_host ? t.hostBadge : t.guestBadge;
            if (nameEl) nameEl.textContent = player.username;
            if (statusEl) statusEl.textContent = t.connectedStatus;
        } else {
            slotEl.classList.remove("slot-filled");
            slotEl.classList.add("slot-empty");
            if (badgeEl) badgeEl.textContent = t.waitingBadge;
            if (nameEl) nameEl.textContent = "---";
            if (statusEl) statusEl.textContent = t.waitingStatus;
        }
    }

    function renderRoomState(room) {
        currentRoomCode = room.code;
        if (displayCode) displayCode.textContent = room.code;

        viewEntry?.classList.add("hidden");
        viewRoom?.classList.remove("hidden");

        const players = room.players || [];
        renderSlot(1, players[0] || null);
        renderSlot(2, players[1] || null);

        const isReady = players.length >= (room.max_players || 2);
        if (btnChooseSide) {
            btnChooseSide.disabled = !isReady;
        }
        if (roomStatusLine) {
            roomStatusLine.textContent = isReady ? t.statusReady : t.statusWaiting;
            roomStatusLine.classList.toggle("is-ready", isReady);
        }
    }

    function startPolling() {
        stopPolling();
        pollTimer = setInterval(async () => {
            if (!currentRoomCode) return;
            try {
                const res = await fetch(`/api/rooms/${encodeURIComponent(currentRoomCode)}`);
                const data = await res.json();
                if (!res.ok || !data.success) {
                    stopPolling();
                    currentRoomCode = null;
                    viewRoom?.classList.add("hidden");
                    viewEntry?.classList.remove("hidden");
                    showToast(translateError(data.message));
                    return;
                }
                renderRoomState(data.room);
            } catch {
                // временная ошибка сети — повторим на следующем тике
            }
        }, 1500);
    }

    function stopPolling() {
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    }

    btnCreate?.addEventListener("click", async () => {
        try {
            const res = await fetch("/api/rooms/create", { method: "POST" });
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(translateError(data.message));
                return;
            }
            renderRoomState(data.room);
            startPolling();
        } catch {
            showToast(t.errGeneric);
        }
    });

    joinForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const code = (inputCode?.value || "").trim().toUpperCase();
        if (!code) {
            showToast(t.errCodeRequired);
            return;
        }
        try {
            const res = await fetch("/api/rooms/join", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                showToast(translateError(data.message));
                return;
            }
            renderRoomState(data.room);
            startPolling();
        } catch {
            showToast(t.errGeneric);
        }
    });

    btnCopy?.addEventListener("click", async () => {
        if (!currentRoomCode) return;
        try {
            await navigator.clipboard.writeText(currentRoomCode);
            showToast(t.copied, true);
        } catch {
            showToast(currentRoomCode, true);
        }
    });

    // Переход на экран выбора стороны из дуо-лобби
    btnChooseSide?.addEventListener("click", () => {
        if (!currentRoomCode) return;
        stopPolling();
        window.location.assign(`/role-select?mode=duo&room=${encodeURIComponent(currentRoomCode)}`);
    });

    btnLeave?.addEventListener("click", async () => {
        const codeToLeave = currentRoomCode;
        stopPolling();
        currentRoomCode = null;
        if (codeToLeave) {
            try {
                await fetch(`/api/rooms/${encodeURIComponent(codeToLeave)}/leave`, { method: "POST" });
            } catch {
                // ignore
            }
        }
        viewRoom?.classList.add("hidden");
        viewEntry?.classList.remove("hidden");
    });

    btnBackModes?.addEventListener("click", () => {
        stopPolling();
        window.location.assign("/modes");
    });
});

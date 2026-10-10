
"use strict";

// ==========================================
// 404: CURE NOT FOUND — GAME CLIENT
// ==========================================

const socket = typeof io !== "undefined" ? io() : null;

const playerName = sessionStorage.getItem("playerName") || "";
const roomCode = (
    new URLSearchParams(window.location.search).get("room") ||
    sessionStorage.getItem("roomCode") ||
    ""
).toUpperCase();

let playerId = sessionStorage.getItem("playerId") || "";
let myRole = sessionStorage.getItem("playerRole") || null;
let gameState = null;
let selectedFileId = null;
let connected = false;
let rejoinRequested = false;

const $ = (id) => document.getElementById(id);

// ==========================================
// ЭЛЕМЕНТЫ ИНТЕРФЕЙСА
// ==========================================

const roomCodeElement = $("room-code");
const systemStatus = $("system-status");
const infectedCount = $("infected-count");
const playerPoints = $("player-points");
const gameTimer = $("game-timer");

const roleSelection = $("role-selection");
const roleMessage = $("role-message");
const gameInterface = $("game-interface");
const waitingPanel = $("waiting-panel");
const waitingMessage = $("waiting-message");
const resultPanel = $("result-panel");

const fileList = $("file-list");
const gameMessage = $("game-message");

const virusActions = $("virus-actions");
const antivirusActions = $("antivirus-actions");

const taskManagerPanel = $("task-manager-panel");
const quarantinePanel = $("quarantine-panel");
const operationPanel = $("operation-panel");

// ==========================================
// СООБЩЕНИЯ
// ==========================================

function showMessage(message, type = "") {
    if (!gameMessage) return;

    gameMessage.textContent = message;
    gameMessage.className = "menu-message";

    if (type) gameMessage.classList.add(type);
}

function showRoleMessage(message, type = "") {
    if (!roleMessage) return;

    roleMessage.textContent = message;
    roleMessage.className = "menu-message";

    if (type) roleMessage.classList.add(type);
}

// ==========================================
// ОТПРАВКА ДЕЙСТВИЙ
// ==========================================

function emitAction(eventName, data = {}) {
    if (!socket || !connected) {
        showMessage("Нет соединения с сервером.", "error");
        return;
    }

    socket.emit(eventName, {
        room: roomCode,
        player_id: playerId,
        ...data
    });
}

function formatTime(seconds) {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );
}

function getSelectedFile() {
    if (!gameState || !selectedFileId) {
        showMessage("Сначала выбери файл.", "error");
        return null;
    }

    const file = (gameState.files || []).find(
        (item) => item.id === selectedFileId
    );

    if (!file) {
        showMessage("Файл больше недоступен.", "error");
        return null;
    }

    return file;
}

function hideExtraPanels() {
    if (taskManagerPanel) taskManagerPanel.hidden = true;
    if (quarantinePanel) quarantinePanel.hidden = true;
    if (operationPanel) operationPanel.hidden = true;
}

// ==========================================
// ПОДКЛЮЧЕНИЕ К СЕРВЕРУ
// ==========================================

if (roomCodeElement) {
    roomCodeElement.textContent = roomCode || "-----";
}

if (!playerName || !roomCode) {
    showRoleMessage(
        "Не удалось определить игрока или комнату. Вернись в меню и создай комнату заново.",
        "error"
    );
}

if (!socket) {
    showRoleMessage(
        "Socket.IO не загрузился. Проверь подключение библиотеки в game.html.",
        "error"
    );

    if (waitingMessage) {
        waitingMessage.textContent = "Нет подключения к Socket.IO.";
    }
} else {
    socket.on("connect", () => {
        connected = true;
        rejoinRequested = true;

        showRoleMessage(
            "Соединение установлено. Восстанавливаем комнату..."
        );

        socket.emit("rejoin_room", {
            room: roomCode,
            name: playerName,
            player_id: playerId
        });
    });

    socket.on("disconnect", () => {
        connected = false;
        rejoinRequested = false;

        if (systemStatus) {
            systemStatus.textContent = "СОЕДИНЕНИЕ ПОТЕРЯНО";
        }

        showMessage(
            "Связь с сервером потеряна. Пытаемся подключиться снова...",
            "error"
        );
    });

    socket.on("connect_error", () => {
        connected = false;

        showRoleMessage(
            "Не удалось подключиться к серверу. Проверь, запущен ли app.py.",
            "error"
        );
    });

    socket.on("room_rejoined", (data) => {
        if (data.room) {
            sessionStorage.setItem("roomCode", data.room);
        }

        if (data.player_id) {
            playerId = data.player_id;
            sessionStorage.setItem("playerId", playerId);
        }

        showRoleMessage(
            "Комната восстановлена. Синхронизируем состояние игры.",
            "success"
        );
    });

    socket.on("room_created", (data) => {
        if (data.room) {
            sessionStorage.setItem("roomCode", data.room);
        }

        if (data.player_id) {
            playerId = data.player_id;
            sessionStorage.setItem("playerId", playerId);
        }
    });

    socket.on("joined_room", (data) => {
        if (data.room) {
            sessionStorage.setItem("roomCode", data.room);
        }

        if (data.player_id) {
            playerId = data.player_id;
            sessionStorage.setItem("playerId", playerId);
        }
    });

    socket.on("error_message", (data) => {
        const message = data?.message || "Произошла ошибка.";

        showMessage(message, "error");
        showRoleMessage(message, "error");

        // Сервер не смог восстановить игрока.
        if (rejoinRequested && /комнат/i.test(message)) {
            showRoleMessage(
                "Сервер не нашёл эту комнату. Вернись в меню, создай новую и проверь подключение.",
                "error"
            );
        }
    });

    socket.on("game_state", (state) => {
        gameState = state;
        renderGame(state);
    });

    socket.on("role_assigned", (data) => {
        myRole = data.role;
        sessionStorage.setItem("playerRole", myRole);

        showRoleMessage(
            myRole === "virus"
                ? "Твоя сторона: VIRUS."
                : "Твоя сторона: ANTIVIRUS.",
            "success"
        );
    });

    socket.on("popup_effect", (data) => {
        showMessage(
            `Вирус атакует! Помехи действуют ${data.duration} секунд.`,
            "error"
        );
    });

    socket.on("jam_effect", (data) => {
        showMessage(
            `Системные помехи! Длительность: ${data.duration} секунд.`,
            "error"
        );
    });
}

// ==========================================
// ОТОБРАЖЕНИЕ СОСТОЯНИЯ ИГРЫ
// ==========================================

function renderGame(state) {
    const players = state.players || [];

    // В первую очередь определяем себя по ID.
    // Если старый сервер не передаёт ID в game_state,
    // используем имя как запасной вариант.
    let me = players.find(
        (player) => player.player_id && player.player_id === playerId
    );

    if (!me) {
        me = players.find(
            (player) => player.name === playerName
        );
    }

    if (me && me.player_id) {
        playerId = me.player_id;
        sessionStorage.setItem("playerId", playerId);
    }

    if (me && me.role) {
        myRole = me.role;
        sessionStorage.setItem("playerRole", myRole);
    }

    if (infectedCount) {
        infectedCount.textContent = state.infected ?? 0;
    }

    if (playerPoints) {
        playerPoints.textContent = me ? me.points : 0;
    }

    if (state.phase === "waiting") {
        if (systemStatus) {
            systemStatus.textContent = "ОЖИДАНИЕ ИГРОКОВ";
        }

        if (gameTimer) gameTimer.textContent = "--:--";

        if (roleSelection) roleSelection.hidden = false;
        if (waitingPanel) waitingPanel.hidden = false;
        if (gameInterface) gameInterface.hidden = true;
        if (resultPanel) resultPanel.hidden = true;

        if (waitingMessage) {
            waitingMessage.textContent =
                players.length < 2
                    ? "Ожидаем второго игрока..."
                    : "Оба игрока подключены. Выберите роли.";
        }

        updateRoleButtons(state);
        return;
    }

    if (state.phase === "preparation") {
        if (systemStatus) systemStatus.textContent = "ПОДГОТОВКА";

        if (gameTimer) {
            gameTimer.textContent = formatTime(
                state.preparation_remaining || 0
            );
        }
    } else if (state.phase === "defense") {
        if (systemStatus) {
            systemStatus.textContent = "СИСТЕМА ПОД УГРОЗОЙ";
        }

        if (gameTimer) gameTimer.textContent = "АКТИВНА";
    } else if (state.phase === "finished") {
        if (systemStatus) systemStatus.textContent = "МАТЧ ЗАВЕРШЁН";
        if (gameTimer) gameTimer.textContent = "00:00";
    }

    if (roleSelection) roleSelection.hidden = true;
    if (waitingPanel) waitingPanel.hidden = true;
    if (gameInterface) gameInterface.hidden = false;

    if (virusActions) virusActions.hidden = myRole !== "virus";
    if (antivirusActions) antivirusActions.hidden = myRole !== "antivirus";

    renderFiles(state.files || []);
    renderQuarantine(state.quarantine || []);
    renderProcesses(state.processes || []);

    if (state.phase === "finished") {
        if (resultPanel) resultPanel.hidden = false;

        const resultMessage = $("result-message");
        const resultTitle = $("result-title");

        if (resultMessage) {
            resultMessage.textContent = state.result_message || "";
        }

        if (resultTitle) {
            resultTitle.textContent =
                state.winner === myRole ? "ПОБЕДА!" : "ПОРАЖЕНИЕ";
        }

        hideExtraPanels();
    } else if (resultPanel) {
        resultPanel.hidden = true;
    }
}

function updateRoleButtons(state) {
    const players = state.players || [];

    let me = players.find(
        (player) => player.player_id && player.player_id === playerId
    );

    if (!me) {
        me = players.find(
            (player) => player.name === playerName
        );
    }

    const virusTaken = players.some(
        (player) => player.role === "virus"
    );

    const antivirusTaken = players.some(
        (player) => player.role === "antivirus"
    );

    const chooseVirus = $("choose-virus");
    const chooseAntivirus = $("choose-antivirus");

    if (chooseVirus) {
        chooseVirus.disabled =
            players.length < 2 || Boolean(me && me.role) || virusTaken;
    }

    if (chooseAntivirus) {
        chooseAntivirus.disabled =
            players.length < 2 || Boolean(me && me.role) || antivirusTaken;
    }

    if (players.length < 2) {
        showRoleMessage("Ожидаем второго игрока...");
    } else if (me && me.role) {
        showRoleMessage(`Ты выбрал роль: ${me.role.toUpperCase()}.`);
    } else {
        showRoleMessage("Выбери свободную роль.");
    }
}

// ==========================================
// СПИСОК ФАЙЛОВ
// ==========================================

function renderFiles(files) {
    if (!fileList) return;

    fileList.replaceChildren();

    if (!files.length) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = "Файлы не найдены.";
        fileList.appendChild(empty);
        return;
    }

    if (!files.some((file) => file.id === selectedFileId)) {
        selectedFileId = null;
    }

    for (const file of files) {
        const row = document.createElement("button");

        row.type = "button";
        row.className = "file-row menu-button";

        if (file.id === selectedFileId) {
            row.classList.add("selected");
        }

        const name = document.createElement("span");
        name.textContent = file.name;

        const size = document.createElement("span");
        size.textContent = file.size;

        const status = document.createElement("span");

        if (file.quarantined) {
            status.textContent = "КАРАНТИН";
        } else if (file.infected) {
            status.textContent = file.scanned
                ? "УГРОЗА НАЙДЕНА"
                : "ПОДОЗРИТЕЛЬНЫЙ";
        } else {
            status.textContent = "ЧИСТ";
        }

        row.append(name, size, status);

        row.addEventListener("click", () => {
            selectedFileId = file.id;
            renderFiles(files);
            showMessage(`Выбран файл: ${file.name}`);
        });

        fileList.appendChild(row);
    }
}

function renderQuarantine(fileIds) {
    const list = $("quarantine-list");
    if (!list) return;

    list.replaceChildren();

    const files = (gameState?.files || []).filter(
        (file) => fileIds.includes(file.id)
    );

    if (!files.length) {
        const empty = document.createElement("p");
        empty.textContent = "Карантин пуст.";
        list.appendChild(empty);
        return;
    }

    for (const file of files) {
        const item = document.createElement("p");
        item.textContent = file.name;
        list.appendChild(item);
    }
}

function renderProcesses(processes) {
    const list = $("process-list");
    if (!list) return;

    list.replaceChildren();

    const cpuLoad = $("cpu-load");
    const ramLoad = $("ram-load");

    if (cpuLoad) {
        cpuLoad.textContent = processes.length
            ? `${Math.min(99, 20 + processes.length * 15)}%`
            : "12%";
    }

    if (ramLoad) {
        ramLoad.textContent =
            `${Math.min(95, 30 + processes.length * 8)}%`;
    }

    for (const process of processes) {
        const item = document.createElement("div");
        item.className = "process-row";

        const name = document.createElement("span");
        name.textContent = process.name || `Процесс ${process.id}`;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "menu-button";
        button.textContent = "ЗАВЕРШИТЬ";

        button.addEventListener("click", () => {
            emitAction("kill_process", {
                process_id: process.id
            });
        });

        item.append(name, button);
        list.appendChild(item);
    }
}

// ==========================================
// ВЫБОР РОЛИ
// ==========================================

$("choose-virus")?.addEventListener("click", () => {
    emitAction("choose_role", { role: "virus" });
});

$("choose-antivirus")?.addEventListener("click", () => {
    emitAction("choose_role", { role: "antivirus" });
});

// ==========================================
// ДЕЙСТВИЯ ВИРУСА
// ==========================================

$("infect-file")?.addEventListener("click", () => {
    const file = getSelectedFile();
    if (!file) return;

    emitAction("infect_file", { file_id: file.id });
});

$("popup-attack")?.addEventListener("click", () => {
    emitAction("popup_attack");
});

$("jam-attack")?.addEventListener("click", () => {
    emitAction("jam_attack");
});

$("quarantine-attack")?.addEventListener("click", () => {
    emitAction("quarantine_attack");
});

// ==========================================
// ДЕЙСТВИЯ АНТИВИРУСА
// ==========================================

$("scan-system")?.addEventListener("click", () => {
    emitAction("scan_system");
});

$("clean-file")?.addEventListener("click", () => {
    const file = getSelectedFile();
    if (!file) return;

    emitAction("clean_file", { file_id: file.id });
});

$("quarantine-file")?.addEventListener("click", () => {
    const file = getSelectedFile();
    if (!file) return;

    emitAction("quarantine_file", { file_id: file.id });
});

$("upgrade-scan")?.addEventListener("click", () => {
    emitAction("upgrade", { upgrade: "scan_speed" });
});

$("upgrade-clean")?.addEventListener("click", () => {
    emitAction("upgrade", { upgrade: "clean_speed" });
});

// ==========================================
// ДОПОЛНИТЕЛЬНЫЕ ПАНЕЛИ
// ==========================================

$("open-task-manager")?.addEventListener("click", () => {
    if (taskManagerPanel) taskManagerPanel.hidden = false;
    if (quarantinePanel) quarantinePanel.hidden = true;
    if (operationPanel) operationPanel.hidden = true;
});

$("close-task-manager")?.addEventListener("click", () => {
    if (taskManagerPanel) taskManagerPanel.hidden = true;
});

$("open-quarantine")?.addEventListener("click", () => {
    if (quarantinePanel) quarantinePanel.hidden = false;
    if (taskManagerPanel) taskManagerPanel.hidden = true;
    if (operationPanel) operationPanel.hidden = true;
});

$("close-quarantine")?.addEventListener("click", () => {
    if (quarantinePanel) quarantinePanel.hidden = true;
});

$("cancel-operation")?.addEventListener("click", () => {
    if (operationPanel) operationPanel.hidden = true;
});

// ==========================================
// ВЫХОД ИЗ ИГРЫ
// ==========================================

$("leave-game")?.addEventListener("click", () => {
    window.location.href = "/";
});

$("return-menu")?.addEventListener("click", () => {
    window.location.href = "/";
});
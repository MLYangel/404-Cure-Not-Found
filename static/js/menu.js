
"use strict";

const nameInput = document.getElementById("player-name");
const roomInput = document.getElementById("room-code");
const createButton = document.getElementById("create-room");
const joinButton = document.getElementById("join-room");
const messageBox = document.getElementById("menu-message");

function showMessage(message, type = "") {
    messageBox.textContent = message;
    messageBox.className = "menu-message";
    if (type) messageBox.classList.add(type);
}

function getPlayerName() {
    const name = nameInput.value.trim();

    if (!name) {
        showMessage("Сначала введи имя оператора.", "error");
        nameInput.focus();
        return null;
    }

    return name;
}

function savePlayer(data) {
    sessionStorage.setItem("demoMode", "false");
    sessionStorage.setItem("playerName", data.name);
    sessionStorage.setItem("roomCode", data.room);

    if (data.player_id) {
        sessionStorage.setItem("playerId", data.player_id);
    }

    sessionStorage.removeItem("playerRole");
}

function setButtonsDisabled(disabled) {
    createButton.disabled = disabled;
    joinButton.disabled = disabled;
}

function connectAndSend(eventName, payload, successEvent, successMessage) {
    if (typeof io === "undefined") {
        showMessage(
            "Socket.IO не загрузился. Обнови страницу и проверь подключение библиотеки.",
            "error"
        );
        return;
    }

    setButtonsDisabled(true);
    showMessage("Подключение к серверу...");

    const socket = io();

    let finished = false;

    function fail(message) {
        if (finished) return;
        finished = true;

        showMessage(message, "error");
        setButtonsDisabled(false);
        socket.disconnect();
    }

    socket.on("connect", () => {
        showMessage("Отправляем запрос серверу...");
        socket.emit(eventName, payload);
    });

    socket.on(successEvent, (data) => {
        if (finished) return;
        finished = true;

        savePlayer(data);
        showMessage(successMessage, "success");

        // Сначала отключаем временное соединение меню.
        socket.disconnect();

        window.location.href =
            `/game?room=${encodeURIComponent(data.room)}`;
    });

    socket.on("error_message", (data) => {
        fail(data.message || "Сервер отклонил запрос.");
    });

    socket.on("connect_error", () => {
        fail("Не удалось подключиться к серверу. Проверь, запущен ли app.py.");
    });

    socket.on("disconnect", (reason) => {
        if (!finished && reason !== "io client disconnect") {
            fail("Соединение с сервером потеряно.");
        }
    });
}

createButton.addEventListener("click", () => {
    const name = getPlayerName();
    if (!name) return;

    connectAndSend(
        "create_room",
        { name },
        "room_created",
        "Комната создана!"
    );
});

joinButton.addEventListener("click", () => {
    const name = getPlayerName();
    if (!name) return;

    const room = roomInput.value.trim().toUpperCase();

    if (room.length !== 5) {
        showMessage("Код комнаты должен содержать 5 символов.", "error");
        roomInput.focus();
        return;
    }

    connectAndSend(
        "join_room",
        { room, name },
        "joined_room",
        "Подключение к комнате выполнено!"
    );
});

roomInput.addEventListener("input", () => {
    roomInput.value = roomInput.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 5);
});

nameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") createButton.click();
});

roomInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") joinButton.click();
});
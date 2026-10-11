document.addEventListener("DOMContentLoaded", () => {
    const startScreen = document.querySelector(".start-screen");
    const startButton = document.getElementById("start-button");
    const startVideo = document.getElementById("start-video");
    const startAudio = document.getElementById("start-audio");

    if (!startScreen || !startButton) {
        console.error("START: не найдены экран или кнопка.");
        return;
    }

    let isStarting = false;

    startButton.addEventListener("click", () => {
        if (isStarting) return;

        isStarting = true;
        startButton.disabled = true;

        // Запускаем музыку, но не ждём её загрузки.
        if (startAudio) {
            startAudio.volume = 0.7;

            const audioPromise = startAudio.play();

            if (audioPromise) {
                audioPromise.catch((error) => {
                    console.warn("Не удалось запустить аудио:", error);
                });
            }
        }

        // Фоновое видео остаётся без звука.
        if (startVideo) {
            startVideo.muted = true;
        }

        startScreen.classList.add("is-transitioning");

        // Временно проверяем сам переход.
        window.setTimeout(() => {
            window.location.href = "/auth";
        }, 950);
    });

    console.log("START: обработчик кнопки подключён.");
});
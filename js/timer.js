
/* =====================================
   timer.js
   CLOCKS V2.0
   複数タイマー管理・修正版
===================================== */

(() => {
    "use strict";

    const STORAGE_KEY = "clocks_v2_timers";

    // HTML要素
    const nameInput = document.getElementById("timer-name");
    const hoursInput = document.getElementById("timer-hours");
    const minutesInput = document.getElementById("timer-minutes");
    const secondsInput = document.getElementById("timer-seconds");
    const createButton = document.getElementById("timer-create");
    const timerList = document.getElementById("timer-list");
    const presets = document.getElementById("timer-presets");

    if (
        !nameInput ||
        !hoursInput ||
        !minutesInput ||
        !secondsInput ||
        !createButton ||
        !timerList
    ) {
        console.error("タイマーのHTML要素が見つかりません。");
        return;
    }

    const timers = new Map();
    const elements = new Map();

    let timerCounter = 0;

    // =================================
    // 時間選択欄の初期化
    // =================================

    function populateTimeSelect(select, max) {
        select.replaceChildren();

        for (let i = 0; i <= max; i++) {
            const option = document.createElement("option");

            option.value = String(i);
            option.textContent = String(i).padStart(2, "0");

            select.appendChild(option);
        }

        select.value = "0";
    }

    populateTimeSelect(hoursInput, 99);
    populateTimeSelect(minutesInput, 59);
    populateTimeSelect(secondsInput, 59);

    // =================================
    // 共通処理
    // =================================

    function createId() {
        timerCounter++;

        return "timer-" + Date.now() + "-" + timerCounter;
    }

    function formatTime(totalSeconds) {
        const seconds = Math.max(0, Math.ceil(totalSeconds));

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;

        return [
            String(hours).padStart(2, "0"),
            String(minutes).padStart(2, "0"),
            String(remainingSeconds).padStart(2, "0")
        ].join(":");
    }

    function getRemaining(timer) {
        if (timer.completed) {
            return 0;
        }

        if (timer.running) {
            return Math.max(
                0,
                Math.ceil((timer.endAt - Date.now()) / 1000)
            );
        }

        return Math.max(0, timer.remainingSeconds);
    }

    // =================================
    // 保存
    // =================================

    function saveTimers() {
        try {
            const data = Array.from(timers.values()).map(timer => ({
                id: timer.id,
                name: timer.name,
                durationSeconds: timer.durationSeconds,
                remainingSeconds: getRemaining(timer),
                running: timer.running,
                endAt: timer.endAt,
                completed: timer.completed
            }));

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );
        } catch (error) {
            console.error("タイマーを保存できませんでした:", error);
        }
    }

    // =================================
    // 音声
    // =================================

    function playTimerSound(timer) {
        if (typeof window.playSysSound === "function") {
            window.playSysSound(timer.id);
        }
    }

    function stopTimerSound(timer) {
        if (typeof window.stopSysSound === "function") {
            window.stopSysSound(timer.id);
        }
    }

    // =================================
    // 通知
    // =================================

    function requestNotificationPermission() {
        if (
            "Notification" in window &&
            Notification.permission === "default"
        ) {
            Notification.requestPermission().catch(error => {
                console.warn("通知許可を取得できませんでした:", error);
            });
        }
    }

    function showTimerNotification(timer) {
        if (
            "Notification" in window &&
            Notification.permission === "granted"
        ) {
            try {
                new Notification("タイマー終了", {
                    body: timer.name + " が終了しました！"
                });
            } catch (error) {
                console.warn("通知を表示できませんでした:", error);
            }
        }
    }

    // =================================
    // ボタン作成
    // =================================

    function createButton(label, action) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.dataset.action = action;

        return button;
    }

    // =================================
    // タイマーカード作成
    // =================================

    function createTimerCard(timer) {
        const card = document.createElement("article");

        card.className = "timer-card";
        card.dataset.timerId = timer.id;

        const title = document.createElement("h3");
        title.textContent = timer.name;

        const nameLabel = document.createElement("label");
        nameLabel.textContent = "名前";

        const nameField = document.createElement("input");
        nameField.type = "text";
        nameField.value = timer.name;
        nameField.maxLength = 50;
        nameField.setAttribute("aria-label", "タイマー名");

        nameLabel.appendChild(nameField);

        const display = document.createElement("div");
        display.className = "timer-card-display";

        const status = document.createElement("p");
        status.className = "timer-card-status";

        const controls = document.createElement("div");
        controls.className = "timer-card-controls";

        const startButton = createButton("スタート", "start");
        const pauseButton = createButton("一時停止", "pause");
        const resetButton = createButton("リセット", "reset");
        const soundButton = createButton("音を停止", "stop-sound");
        const deleteButton = createButton("削除", "delete");

        controls.append(
            startButton,
            pauseButton,
            resetButton,
            soundButton,
            deleteButton
        );

        card.append(
            title,
            nameLabel,
            display,
            status,
            controls
        );

        // 名前変更
        nameField.addEventListener("input", () => {
            timer.name = nameField.value;

            updateTimerDisplay(timer);
            saveTimers();
        });

        // ボタン操作
        card.addEventListener("click", event => {
            const button = event.target.closest("button");

            if (!button || !card.contains(button)) {
                return;
            }

            handleAction(
                timer.id,
                button.dataset.action
            );
        });

        elements.set(timer.id, {
            card,
            title,
            nameField,
            display,
            status,
            startButton,
            pauseButton,
            resetButton,
            soundButton
        });

        timerList.appendChild(card);

        updateTimerDisplay(timer);
    }

    // =================================
    // 表示更新
    // =================================

    function updateTimerDisplay(timer) {
        const ui = elements.get(timer.id);

        if (!ui) return;

        const remaining = getRemaining(timer);

        ui.title.textContent = timer.name || "タイマー";
        ui.display.textContent = formatTime(remaining);

        ui.card.classList.toggle(
            "completed",
            timer.completed
        );

        if (timer.completed) {
            ui.status.textContent = "終了しました！";
            ui.startButton.disabled = true;
            ui.pauseButton.disabled = true;
        } else if (timer.running) {
            ui.status.textContent = "実行中";
            ui.startButton.disabled = true;
            ui.pauseButton.disabled = false;
        } else {
            ui.status.textContent = "停止中";
            ui.startButton.disabled = false;
            ui.pauseButton.disabled = true;
        }
    }

    // =================================
    // タイマー操作
    // =================================

    function startTimer(timer) {
        if (timer.completed || timer.running) return;

        if (timer.remainingSeconds <= 0) return;

        timer.endAt = Date.now() +
            timer.remainingSeconds * 1000;

        timer.running = true;

        saveTimers();
        updateTimerDisplay(timer);
    }

    function pauseTimer(timer) {
        if (!timer.running) return;

        timer.remainingSeconds = getRemaining(timer);
        timer.running = false;
        timer.endAt = null;

        saveTimers();
        updateTimerDisplay(timer);
    }

    function resetTimer(timer) {
        stopTimerSound(timer);

        timer.running = false;
        timer.completed = false;
        timer.endAt = null;
        timer.remainingSeconds = timer.durationSeconds;

        saveTimers();
        updateTimerDisplay(timer);
    }

    function completeTimer(timer) {
        if (timer.completed) return;

        timer.running = false;
        timer.completed = true;
        timer.remainingSeconds = 0;
        timer.endAt = null;

        playTimerSound(timer);
        showTimerNotification(timer);

        saveTimers();
        updateTimerDisplay(timer);
    }

    function deleteTimer(timer) {
        stopTimerSound(timer);

        timers.delete(timer.id);

        const ui = elements.get(timer.id);

        if (ui) {
            ui.card.remove();
        }

        elements.delete(timer.id);

        saveTimers();
    }

    function handleAction(id, action) {
        const timer = timers.get(id);

        if (!timer) return;

        switch (action) {
            case "start":
                startTimer(timer);
                break;

            case "pause":
                pauseTimer(timer);
                break;

            case "reset":
                resetTimer(timer);
                break;

            case "stop-sound":
                stopTimerSound(timer);
                break;

            case "delete":
                deleteTimer(timer);
                break;
        }
    }

    // =================================
    // 新規タイマー作成
    // =================================

    function createTimer() {
        const hours = Number(hoursInput.value);
        const minutes = Number(minutesInput.value);
        const seconds = Number(secondsInput.value);

        if (
            !Number.isInteger(hours) ||
            hours < 0 || hours > 99 ||
            !Number.isInteger(minutes) ||
            minutes < 0 || minutes > 59 ||
            !Number.isInteger(seconds) ||
            seconds < 0 || seconds > 59
        ) {
            alert("時間を正しく設定してください。");
            return;
        }

        const durationSeconds =
            hours * 3600 +
            minutes * 60 +
            seconds;

        if (durationSeconds <= 0) {
            alert("1秒以上の時間を設定してください。");
            return;
        }

        const timer = {
            id: createId(),
            name: nameInput.value.trim() || "タイマー",
            durationSeconds,
            remainingSeconds: durationSeconds,
            running: false,
            endAt: null,
            completed: false
        };

        timers.set(timer.id, timer);

        createTimerCard(timer);
        saveTimers();

        nameInput.value = "";
        hoursInput.value = "0";
        minutesInput.value = "0";
        secondsInput.value = "0";

        requestNotificationPermission();
    }

    createButton.addEventListener("click", event => {
        event.preventDefault();
        createTimer();
    });

    // =================================
    // プリセット
    // =================================

    if (presets) {
        presets.addEventListener("click", event => {
            const button = event.target.closest("[data-timer-preset]");

            if (!button) return;

            const totalSeconds = Number(
                button.dataset.timerPreset
            );

            if (
                !Number.isFinite(totalSeconds) ||
                totalSeconds <= 0
            ) {
                return;
            }

            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor(
                (totalSeconds % 3600) / 60
            );
            const seconds = totalSeconds % 60;

            hoursInput.value = String(hours);
            minutesInput.value = String(minutes);
            secondsInput.value = String(seconds);
        });
    }

    // =================================
    // 保存データ復元
    // =================================

    function loadTimers() {
        let savedData = [];

        try {
            savedData = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
        } catch (error) {
            console.error(
                "タイマーの保存データを読み込めません:",
                error
            );
        }

        if (!Array.isArray(savedData)) return;

        savedData.forEach(data => {
            if (!data || typeof data.id !== "string") {
                return;
            }

            const duration = Number(data.durationSeconds);

            if (
                !Number.isFinite(duration) ||
                duration <= 0
            ) {
                return;
            }

            const timer = {
                id: data.id,
                name: typeof data.name === "string"
                    ? data.name
                    : "タイマー",

                durationSeconds: duration,

                remainingSeconds: Math.max(
                    0,
                    Number(data.remainingSeconds) || 0
                ),

                running: Boolean(data.running),
                endAt: Number(data.endAt) || null,
                completed: Boolean(data.completed)
            };

            if (timer.running && timer.endAt) {
                if (timer.endAt <= Date.now()) {
                    timer.running = false;
                    timer.completed = true;
                    timer.remainingSeconds = 0;
                    timer.endAt = null;

                    playTimerSound(timer);
                } else {
                    timer.remainingSeconds = Math.ceil(
                        (timer.endAt - Date.now()) / 1000
                    );
                }
            } else {
                timer.running = false;
                timer.endAt = null;
            }

            timers.set(timer.id, timer);
            createTimerCard(timer);
        });

        saveTimers();
    }

    // =================================
    // 全タイマー更新
    // =================================

    function updateAllTimers() {
        timers.forEach(timer => {
            if (!timer.running) return;

            if (getRemaining(timer) <= 0) {
                completeTimer(timer);
            } else {
                updateTimerDisplay(timer);
            }
        });
    }

    // =================================
    // 起動
    // =================================

    loadTimers();

    setInterval(updateAllTimers, 250);

    window.addEventListener("pagehide", saveTimers);

    console.log("CLOCKS V2.0 タイマーを起動しました。");

})();

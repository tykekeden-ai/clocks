
/* =====================================
   stopwatch.js
   CLOCKS V2.0
   無制限・複数ストップウォッチ管理
===================================== */

(() => {
    "use strict";

    const STORAGE_KEY = "clocks_v2_stopwatches";

    const nameInput = document.getElementById("stopwatch-name");
    const createButton = document.getElementById("stopwatch-create");
    const stopwatchList = document.getElementById("stopwatch-list");

    if (!nameInput || !createButton || !stopwatchList) {
        console.error("ストップウォッチのHTML要素が見つかりません。");
        return;
    }

    const stopwatches = new Map();
    const elements = new Map();

    let counter = 0;
    let animationFrame = null;

    // =================================
    // 共通処理
    // =================================

    function createId() {
        counter++;
        return "stopwatch-" + Date.now() + "-" + counter;
    }

    function formatTime(milliseconds) {
        const totalCentiseconds = Math.floor(milliseconds / 10);

        const hours = Math.floor(totalCentiseconds / 360000);
        const minutes = Math.floor(
            (totalCentiseconds % 360000) / 6000
        );
        const seconds = Math.floor(
            (totalCentiseconds % 6000) / 100
        );
        const centiseconds = totalCentiseconds % 100;

        return (
            String(hours).padStart(2, "0") + ":" +
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0") + "." +
            String(centiseconds).padStart(2, "0")
        );
    }

    function getElapsed(stopwatch) {
        if (!stopwatch.running) {
            return stopwatch.elapsed;
        }

        return stopwatch.elapsed +
            (Date.now() - stopwatch.startedAt);
    }

    // =================================
    // 保存
    // =================================

    function saveStopwatches() {
        try {
            const data = Array.from(stopwatches.values()).map(item => ({
                id: item.id,
                name: item.name,
                elapsed: getElapsed(item),
                running: item.running,
                laps: item.laps
            }));

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );
        } catch (error) {
            console.error(
                "ストップウォッチを保存できませんでした:",
                error
            );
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
    // ラップ表示
    // =================================

    function updateLapDisplay(stopwatch) {
        const ui = elements.get(stopwatch.id);

        if (!ui) return;

        ui.lapList.replaceChildren();

        stopwatch.laps.forEach((lap, index) => {
            const item = document.createElement("li");

            const label = document.createElement("span");
            label.textContent = `Lap ${index + 1}`;

            const time = document.createElement("span");
            time.textContent = formatTime(lap);

            item.append(label, time);
            ui.lapList.appendChild(item);
        });

        ui.lapCount.textContent =
            `ラップ数：${stopwatch.laps.length}`;
    }

    // =================================
    // 表示更新
    // =================================

    function updateDisplay(stopwatch) {
        const ui = elements.get(stopwatch.id);

        if (!ui) return;

        ui.title.textContent = stopwatch.name || "ストップウォッチ";

        ui.time.textContent = formatTime(
            getElapsed(stopwatch)
        );

        ui.startButton.textContent = stopwatch.running
            ? "ストップ"
            : "スタート";

        ui.lapButton.disabled = !stopwatch.running;

        ui.status.textContent = stopwatch.running
            ? "計測中"
            : "停止中";

        ui.card.classList.toggle(
            "running",
            stopwatch.running
        );
    }

    // =================================
    // ストップウォッチ作成
    // =================================

    function createStopwatchCard(stopwatch) {
        const card = document.createElement("article");
        card.className = "stopwatch-card";
        card.dataset.stopwatchId = stopwatch.id;

        const title = document.createElement("h3");
        title.textContent = stopwatch.name;

        // 名前
        const nameLabel = document.createElement("label");
        nameLabel.textContent = "名前";

        const nameField = document.createElement("input");
        nameField.type = "text";
        nameField.maxLength = 50;
        nameField.value = stopwatch.name;

        nameLabel.appendChild(nameField);

        // 時間
        const time = document.createElement("div");
        time.className = "stopwatch-card-time";

        // 状態
        const status = document.createElement("p");
        status.className = "stopwatch-card-status";

        // 操作ボタン
        const controls = document.createElement("div");
        controls.className = "stopwatch-card-controls";

        const startButton = createButton(
            stopwatch.running ? "ストップ" : "スタート",
            "toggle"
        );

        const lapButton = createButton("ラップ", "lap");

        const resetButton = createButton("リセット", "reset");

        const deleteButton = createButton("削除", "delete");

        controls.append(
            startButton,
            lapButton,
            resetButton,
            deleteButton
        );

        // ラップ
        const lapHeading = document.createElement("h4");
        lapHeading.textContent = "ラップタイム";

        const lapCount = document.createElement("p");
        lapCount.className = "stopwatch-lap-count";

        const lapList = document.createElement("ol");
        lapList.className = "stopwatch-lap-list";

        card.append(
            title,
            nameLabel,
            time,
            status,
            controls,
            lapHeading,
            lapCount,
            lapList
        );

        elements.set(stopwatch.id, {
            card,
            title,
            nameField,
            time,
            status,
            startButton,
            lapButton,
            lapCount,
            lapList
        });

        // 名前変更
        nameField.addEventListener("input", () => {
            stopwatch.name = nameField.value;

            updateDisplay(stopwatch);
            saveStopwatches();
        });

        // ボタン操作
        card.addEventListener("click", event => {
            const button = event.target.closest("button");

            if (!button || !card.contains(button)) {
                return;
            }

            handleAction(
                stopwatch.id,
                button.dataset.action
            );
        });

        stopwatchList.appendChild(card);

        updateDisplay(stopwatch);
        updateLapDisplay(stopwatch);
    }

    // =================================
    // 操作
    // =================================

    function startStopwatch(stopwatch) {
        if (stopwatch.running) {
            stopwatch.elapsed +=
                Date.now() - stopwatch.startedAt;

            stopwatch.running = false;
            stopwatch.startedAt = null;
        } else {
            stopwatch.startedAt = Date.now();
            stopwatch.running = true;
        }

        updateDisplay(stopwatch);
        saveStopwatches();
    }

    function addLap(stopwatch) {
        if (!stopwatch.running) return;

        stopwatch.laps.push(getElapsed(stopwatch));

        updateLapDisplay(stopwatch);
        saveStopwatches();
    }

    function resetStopwatch(stopwatch) {
        stopwatch.running = false;
        stopwatch.startedAt = null;
        stopwatch.elapsed = 0;
        stopwatch.laps = [];

        updateDisplay(stopwatch);
        updateLapDisplay(stopwatch);

        saveStopwatches();
    }

    function deleteStopwatch(stopwatch) {
        stopwatch.running = false;

        stopwatches.delete(stopwatch.id);

        const ui = elements.get(stopwatch.id);

        if (ui) {
            ui.card.remove();
        }

        elements.delete(stopwatch.id);

        saveStopwatches();
    }

    function handleAction(id, action) {
        const stopwatch = stopwatches.get(id);

        if (!stopwatch) return;

        switch (action) {
            case "toggle":
                startStopwatch(stopwatch);
                break;

            case "lap":
                addLap(stopwatch);
                break;

            case "reset":
                resetStopwatch(stopwatch);
                break;

            case "delete":
                deleteStopwatch(stopwatch);
                break;
        }
    }

    // =================================
    // 新規作成
    // =================================

    function createStopwatch() {
        const stopwatch = {
            id: createId(),
            name: nameInput.value.trim() || "ストップウォッチ",
            elapsed: 0,
            running: false,
            startedAt: null,
            laps: []
        };

        stopwatches.set(stopwatch.id, stopwatch);

        createStopwatchCard(stopwatch);

        nameInput.value = "";

        saveStopwatches();
    }

    createButton.addEventListener(
        "click",
        createStopwatch
    );

    // =================================
    // 保存データ復元
    // =================================

    function loadStopwatches() {
        let savedData = [];

        try {
            savedData = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
        } catch (error) {
            console.error(
                "ストップウォッチの読み込みに失敗:",
                error
            );
        }

        if (!Array.isArray(savedData)) return;

        savedData.forEach(data => {
            if (!data || typeof data.id !== "string") {
                return;
            }

            const elapsed = Number(data.elapsed);

            const stopwatch = {
                id: data.id,
                name: typeof data.name === "string"
                    ? data.name
                    : "ストップウォッチ",
                elapsed: Number.isFinite(elapsed)
                    ? Math.max(0, elapsed)
                    : 0,

                // ページを閉じていた時間は計測しない
                running: false,
                startedAt: null,

                laps: Array.isArray(data.laps)
                    ? data.laps.filter(
                        lap =>
                            typeof lap === "number" &&
                            Number.isFinite(lap) &&
                            lap >= 0
                    )
                    : []
            };

            stopwatches.set(stopwatch.id, stopwatch);
            createStopwatchCard(stopwatch);
        });

        saveStopwatches();
    }

    // =================================
    // 定期表示更新
    // =================================

    function updateAllStopwatches() {
        stopwatches.forEach(stopwatch => {
            if (stopwatch.running) {
                updateDisplay(stopwatch);
            }
        });

        animationFrame = requestAnimationFrame(
            updateAllStopwatches
        );
    }

    // =================================
    // 起動
    // =================================

    loadStopwatches();

    animationFrame = requestAnimationFrame(
        updateAllStopwatches
    );

    window.addEventListener("pagehide", saveStopwatches);

    console.log(
        "CLOCKS V2.0 ストップウォッチを起動しました。"
    );

})();

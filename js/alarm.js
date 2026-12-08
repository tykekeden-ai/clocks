
/* =====================================
   alarm.js
   CLOCKS V2.0
   無制限・複数アラーム管理
===================================== */

(() => {
    "use strict";

    const STORAGE_KEY = "clocks_v2_alarms";

    const nameInput = document.getElementById("alarm-name");
    const hoursInput = document.getElementById("alarm-hours");
    const minutesInput = document.getElementById("alarm-minutes");
    const createButton = document.getElementById("alarm-create");
    const alarmList = document.getElementById("alarm-list");
    const creator = document.getElementById("alarm-creator");

    if (
        !nameInput ||
        !hoursInput ||
        !minutesInput ||
        !createButton ||
        !alarmList ||
        !creator
    ) {
        console.error("アラームのHTML要素が見つかりません。");
        return;
    }

    const alarms = new Map();
    const elements = new Map();

    let counter = 0;

    const WEEKDAYS = [
        "日曜日",
        "月曜日",
        "火曜日",
        "水曜日",
        "木曜日",
        "金曜日",
        "土曜日"
    ];

    // =================================
    // 作成画面の追加項目
    // =================================

    const repeatLabel = document.createElement("label");
    repeatLabel.textContent = "繰り返し方式";

    const repeatSelect = document.createElement("select");
    repeatSelect.id = "alarm-repeat-mode";

    const modes = [
        ["daily", "毎日"],
        ["weekly", "曜日指定"],
        ["next", "次回1回だけ"],
        ["datetime", "日時指定（1回だけ）"]
    ];

    modes.forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        repeatSelect.appendChild(option);
    });

    const dateLabel = document.createElement("label");
    dateLabel.textContent = "日付";
    dateLabel.hidden = true;

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.id = "alarm-date";
    dateInput.hidden = true;
    dateInput.setAttribute("aria-label", "アラームの日付");

    const weekdayLabel = document.createElement("label");
    weekdayLabel.textContent = "鳴らす曜日";
    weekdayLabel.hidden = true;

    const weekdayContainer = document.createElement("div");
    weekdayContainer.id = "alarm-weekdays";
    weekdayContainer.hidden = true;

    const weekdayInputs = [];

    WEEKDAYS.forEach((day, index) => {
        const label = document.createElement("label");
        label.style.display = "inline-flex";
        label.style.alignItems = "center";
        label.style.gap = "4px";
        label.style.margin = "4px";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = String(index);

        label.append(checkbox, document.createTextNode(day));

        weekdayContainer.appendChild(label);
        weekdayInputs.push(checkbox);
    });

    creator.insertBefore(repeatLabel, createButton);
    creator.insertBefore(repeatSelect, createButton);
    creator.insertBefore(dateLabel, createButton);
    creator.insertBefore(dateInput, createButton);
    creator.insertBefore(weekdayLabel, createButton);
    creator.insertBefore(weekdayContainer, createButton);

    function updateCreatorFields() {
        const mode = repeatSelect.value;

        const showDate = mode === "datetime";
        const showWeekdays = mode === "weekly";

        dateLabel.hidden = !showDate;
        dateInput.hidden = !showDate;

        weekdayLabel.hidden = !showWeekdays;
        weekdayContainer.hidden = !showWeekdays;
    }

    repeatSelect.addEventListener("change", updateCreatorFields);
    updateCreatorFields();

    // =================================
    // 共通処理
    // =================================

    function createId() {
        counter++;
        return "alarm-" + Date.now() + "-" + counter;
    }

    function formatTime(hour, minute) {
        return (
            String(hour).padStart(2, "0") +
            ":" +
            String(minute).padStart(2, "0")
        );
    }

    function localDateString(date = new Date()) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function getNextOccurrence(hour, minute) {
        const now = new Date();

        const next = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            hour,
            minute,
            0,
            0
        );

        if (next.getTime() <= now.getTime()) {
            next.setDate(next.getDate() + 1);
        }

        return next.getTime();
    }

    function getNextWeeklyOccurrence(alarm) {
        const now = new Date();
        const selectedDays = alarm.weekdays || [];

        for (let offset = 0; offset <= 7; offset++) {
            const candidate = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() + offset,
                alarm.hour,
                alarm.minute,
                0,
                0
            );

            if (
                selectedDays.includes(candidate.getDay()) &&
                candidate.getTime() > now.getTime()
            ) {
                return candidate.getTime();
            }
        }

        return null;
    }

    function getDateTimeTimestamp(dateString, hour, minute) {
        const parts = dateString.split("-").map(Number);

        if (
            parts.length !== 3 ||
            parts.some(value => !Number.isInteger(value))
        ) {
            return null;
        }

        const [year, month, day] = parts;

        const date = new Date(
            year,
            month - 1,
            day,
            hour,
            minute,
            0,
            0
        );

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date.getTime();
    }

    function calculateNextAlarm(alarm) {
        if (alarm.repeat === "daily") {
            alarm.nextAt = getNextOccurrence(
                alarm.hour,
                alarm.minute
            );
        } else if (alarm.repeat === "weekly") {
            alarm.nextAt = getNextWeeklyOccurrence(alarm);
        } else if (alarm.repeat === "next") {
            alarm.nextAt = getNextOccurrence(
                alarm.hour,
                alarm.minute
            );
        } else if (alarm.repeat === "datetime") {
            alarm.nextAt = getDateTimeTimestamp(
                alarm.date,
                alarm.hour,
                alarm.minute
            );
        }
    }

    // =================================
    // 保存
    // =================================

    function saveAlarms() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(Array.from(alarms.values()))
            );
        } catch (error) {
            console.error("アラームを保存できませんでした:", error);
        }
    }

    // =================================
    // 音声・通知
    // =================================

    function playAlarmSound(alarm) {
        if (typeof window.playSysSound === "function") {
            window.playSysSound(alarm.id);
        }
    }

    function stopAlarmSound(alarm) {
        if (typeof window.stopSysSound === "function") {
            window.stopSysSound(alarm.id);
        }
    }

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

    function showNotification(alarm) {
        if (
            "Notification" in window &&
            Notification.permission === "granted"
        ) {
            try {
                new Notification("アラーム", {
                    body: alarm.name + " の時刻です！"
                });
            } catch (error) {
                console.warn("通知を表示できませんでした:", error);
            }
        }
    }

    // =================================
    // 表示部品
    // =================================

    function createButton(label, action) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.dataset.action = action;
        return button;
    }

    function createAlarmCard(alarm) {
        const card = document.createElement("article");
        card.className = "alarm-card";
        card.dataset.alarmId = alarm.id;

        const title = document.createElement("h3");
        title.textContent = alarm.name;

        const nameLabel = document.createElement("label");
        nameLabel.textContent = "アラーム名";

        const nameField = document.createElement("input");
        nameField.type = "text";
        nameField.maxLength = 50;
        nameField.value = alarm.name;

        nameLabel.appendChild(nameField);

        const timeLabel = document.createElement("label");
        timeLabel.textContent = "時刻";

        const timeField = document.createElement("input");
        timeField.type = "time";
        timeField.value = formatTime(alarm.hour, alarm.minute);

        timeLabel.appendChild(timeField);

        const repeatLabel = document.createElement("label");
        repeatLabel.textContent = "繰り返し方式";

        const repeatField = document.createElement("select");

        modes.forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            repeatField.appendChild(option);
        });

        repeatField.value = alarm.repeat;

        repeatLabel.appendChild(repeatField);

        const cardDateLabel = document.createElement("label");
        cardDateLabel.textContent = "日付";

        const cardDateField = document.createElement("input");
        cardDateField.type = "date";
        cardDateField.value = alarm.date || "";

        cardDateLabel.appendChild(cardDateField);

        const cardWeekdayLabel = document.createElement("label");
        cardWeekdayLabel.textContent = "曜日";

        const cardWeekdayContainer = document.createElement("div");

        const cardWeekdayInputs = [];

        WEEKDAYS.forEach((day, index) => {
            const label = document.createElement("label");
            label.style.display = "inline-flex";
            label.style.alignItems = "center";
            label.style.gap = "4px";
            label.style.margin = "4px";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = String(index);
            checkbox.checked = (alarm.weekdays || []).includes(index);

            label.append(checkbox, document.createTextNode(day));
            cardWeekdayContainer.appendChild(label);
            cardWeekdayInputs.push(checkbox);
        });

        const timeDisplay = document.createElement("div");
        timeDisplay.className = "alarm-card-time";

        const status = document.createElement("p");
        status.className = "alarm-card-status";

        const controls = document.createElement("div");
        controls.className = "alarm-card-controls";

        const toggleButton = createButton(
            alarm.enabled ? "OFFにする" : "ONにする",
            "toggle"
        );

        const stopButton = createButton("音を停止", "stop-sound");
        const deleteButton = createButton("削除", "delete");

        controls.append(toggleButton, stopButton, deleteButton);

        card.append(
            title,
            nameLabel,
            timeLabel,
            repeatLabel,
            cardDateLabel,
            cardDateField,
            cardWeekdayLabel,
            cardWeekdayContainer,
            timeDisplay,
            status,
            controls
        );

        // 名前変更
        nameField.addEventListener("input", () => {
            alarm.name = nameField.value;
            updateAlarmDisplay(alarm);
            saveAlarms();
        });

        // 時刻変更
        timeField.addEventListener("change", () => {
            const parts = timeField.value.split(":").map(Number);

            if (
                parts.length !== 2 ||
                !Number.isInteger(parts[0]) ||
                !Number.isInteger(parts[1])
            ) {
                timeField.value = formatTime(alarm.hour, alarm.minute);
                return;
            }

            alarm.hour = parts[0];
            alarm.minute = parts[1];
            alarm.triggered = false;

            updateAlarmSchedule(alarm);
        });

        // 繰り返し方式変更
        repeatField.addEventListener("change", () => {
            alarm.repeat = repeatField.value;
            alarm.triggered = false;

            updateAlarmFieldVisibility(alarm);
            updateAlarmSchedule(alarm);
        });

        // 日付変更
        cardDateField.addEventListener("change", () => {
            alarm.date = cardDateField.value;
            alarm.triggered = false;
            updateAlarmSchedule(alarm);
        });

        // 曜日変更
        cardWeekdayInputs.forEach(checkbox => {
            checkbox.addEventListener("change", () => {
                alarm.weekdays = cardWeekdayInputs
                    .filter(input => input.checked)
                    .map(input => Number(input.value));

                alarm.triggered = false;
                updateAlarmSchedule(alarm);
            });
        });

        card.addEventListener("click", event => {
            const button = event.target.closest("button");

            if (!button || !card.contains(button)) {
                return;
            }

            handleAction(alarm.id, button.dataset.action);
        });

        elements.set(alarm.id, {
            card,
            title,
            nameField,
            timeField,
            repeatField,
            dateLabel: cardDateLabel,
            dateField: cardDateField,
            weekdayLabel: cardWeekdayLabel,
            weekdayContainer: cardWeekdayContainer,
            timeDisplay,
            status,
            toggleButton,
            cardWeekdayInputs
        });

        alarmList.appendChild(card);

        updateAlarmFieldVisibility(alarm);
        updateAlarmDisplay(alarm);
    }

    // =================================
    // 表示更新
    // =================================

    function updateAlarmFieldVisibility(alarm) {
        const ui = elements.get(alarm.id);

        if (!ui) return;

        ui.dateLabel.hidden = alarm.repeat !== "datetime";
        ui.dateField.hidden = alarm.repeat !== "datetime";

        ui.weekdayLabel.hidden = alarm.repeat !== "weekly";
        ui.weekdayContainer.hidden = alarm.repeat !== "weekly";
    }

    function updateAlarmDisplay(alarm) {
        const ui = elements.get(alarm.id);

        if (!ui) return;

        ui.title.textContent = alarm.name || "アラーム";
        ui.timeDisplay.textContent = formatTime(
            alarm.hour,
            alarm.minute
        );

        ui.toggleButton.textContent = alarm.enabled
            ? "OFFにする"
            : "ONにする";

        ui.card.classList.toggle("triggered", alarm.triggered);

        if (!alarm.enabled) {
            ui.status.textContent = "OFF";
        } else if (alarm.triggered) {
            ui.status.textContent = "鳴動中・停止待ち";
        } else if (alarm.repeat === "daily") {
            ui.status.textContent = "毎日";
        } else if (alarm.repeat === "weekly") {
            ui.status.textContent =
                alarm.weekdays.length
                    ? alarm.weekdays.map(day => WEEKDAYS[day]).join("・")
                    : "曜日未選択";
        } else if (alarm.repeat === "next") {
            ui.status.textContent = "次回1回だけ";
        } else {
            ui.status.textContent =
                alarm.date + " の " +
                formatTime(alarm.hour, alarm.minute);
        }
    }

    // =================================
    // スケジュール変更
    // =================================

    function updateAlarmSchedule(alarm) {
        stopAlarmSound(alarm);

        alarm.triggered = false;
        alarm.triggeredAt = null;

        calculateNextAlarm(alarm);

        saveAlarms();
        updateAlarmDisplay(alarm);
    }

    // =================================
    // アラーム操作
    // =================================

    function toggleAlarm(alarm) {
        if (alarm.enabled) {
            alarm.enabled = false;
            stopAlarmSound(alarm);
        } else {
            if (
                alarm.repeat === "weekly" &&
                (!alarm.weekdays || alarm.weekdays.length === 0)
            ) {
                alert("曜日を1つ以上選択してください。");
                return;
            }

            if (alarm.repeat === "datetime") {
                const timestamp = getDateTimeTimestamp(
                    alarm.date,
                    alarm.hour,
                    alarm.minute
                );

                if (timestamp === null || timestamp <= Date.now()) {
                    alert("未来の日付と時刻を指定してください。");
                    return;
                }
            }

            if (alarm.repeat === "weekly") {
                calculateNextAlarm(alarm);
                if (alarm.nextAt === null) {
                    alert("曜日を1つ以上選択してください。");
                    return;
                }
            } else if (alarm.repeat !== "datetime") {
                calculateNextAlarm(alarm);
            }

            alarm.enabled = true;
            alarm.triggered = false;
        }

        saveAlarms();
        updateAlarmDisplay(alarm);
    }

    function deleteAlarm(alarm) {
        stopAlarmSound(alarm);

        alarms.delete(alarm.id);

        const ui = elements.get(alarm.id);

        if (ui) {
            ui.card.remove();
        }

        elements.delete(alarm.id);
        saveAlarms();
    }

    function handleAction(id, action) {
        const alarm = alarms.get(id);

        if (!alarm) return;

        switch (action) {
            case "toggle":
                toggleAlarm(alarm);
                break;

            case "stop-sound":
                stopAlarmSound(alarm);
                break;

            case "delete":
                deleteAlarm(alarm);
                break;
        }
    }

    // =================================
    // 新規作成
    // =================================

    function createAlarm() {
        const hour = Number(hoursInput.value);
        const minute = Number(minutesInput.value);

        if (
            !Number.isInteger(hour) ||
            hour < 0 ||
            hour > 23 ||
            !Number.isInteger(minute) ||
            minute < 0 ||
            minute > 59
        ) {
            alert("時刻を正しく設定してください。");
            return;
        }

        const repeat = repeatSelect.value;

        const weekdays = weekdayInputs
            .filter(input => input.checked)
            .map(input => Number(input.value));

        if (repeat === "weekly" && weekdays.length === 0) {
            alert("曜日を1つ以上選択してください。");
            return;
        }

        const date = dateInput.value;

        if (repeat === "datetime") {
            const timestamp = getDateTimeTimestamp(
                date,
                hour,
                minute
            );

            if (timestamp === null || timestamp <= Date.now()) {
                alert("未来の日付と時刻を指定してください。");
                return;
            }
        }

        const alarm = {
            id: createId(),
            name: nameInput.value.trim() || "アラーム",
            hour,
            minute,
            repeat,
            date: repeat === "datetime" ? date : "",
            weekdays,
            enabled: true,
            triggered: false,
            triggeredAt: null,
            nextAt: null
        };

        calculateNextAlarm(alarm);

        if (alarm.nextAt === null) {
            alert("次回のアラーム日時を設定できませんでした。");
            return;
        }

        alarms.set(alarm.id, alarm);

        createAlarmCard(alarm);
        saveAlarms();

        nameInput.value = "";
        hoursInput.value = "0";
        minutesInput.value = "0";
        dateInput.value = "";

        weekdayInputs.forEach(input => {
            input.checked = false;
        });

        requestNotificationPermission();
    }

    createButton.addEventListener("click", createAlarm);

    // =================================
    // アラーム鳴動
    // =================================

    function triggerAlarm(alarm) {
        if (alarm.triggered) return;

        alarm.triggered = true;
        alarm.triggeredAt = Date.now();

        playAlarmSound(alarm);
        showNotification(alarm);

        // 1回だけのアラームは自動OFF
        if (
            alarm.repeat === "next" ||
            alarm.repeat === "datetime"
        ) {
            alarm.enabled = false;
        } else {
            // 毎日・曜日指定は次回の日時を計算
            calculateNextAlarm(alarm);
        }

        saveAlarms();
        updateAlarmDisplay(alarm);
    }

    // =================================
    // 定期確認
    // =================================

    function checkAlarms() {
        const now = Date.now();

        alarms.forEach(alarm => {
            if (!alarm.enabled || alarm.triggered) {
                return;
            }

            if (
                alarm.repeat === "weekly" &&
                (!alarm.weekdays || alarm.weekdays.length === 0)
            ) {
                return;
            }

            if (
                alarm.repeat === "datetime" &&
                !alarm.date
            ) {
                return;
            }

            if (
                alarm.nextAt !== null &&
                alarm.nextAt <= now
            ) {
                triggerAlarm(alarm);
            }
        });
    }

    // =================================
    // 保存データ復元
    // =================================

    function loadAlarms() {
        let savedData = [];

        try {
            savedData = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
        } catch (error) {
            console.error("アラームの読み込みに失敗:", error);
        }

        if (!Array.isArray(savedData)) return;

        savedData.forEach(data => {
            if (!data || typeof data.id !== "string") return;

            const hour = Number(data.hour);
            const minute = Number(data.minute);

            if (
                !Number.isInteger(hour) ||
                hour < 0 || hour > 23 ||
                !Number.isInteger(minute) ||
                minute < 0 || minute > 59
            ) {
                return;
            }

            const repeat = modes.some(
                mode => mode[0] === data.repeat
            ) ? data.repeat : "daily";

            const alarm = {
                id: data.id,
                name: typeof data.name === "string"
                    ? data.name
                    : "アラーム",
                hour,
                minute,
                repeat,
                date: typeof data.date === "string"
                    ? data.date
                    : "",
                weekdays: Array.isArray(data.weekdays)
                    ? data.weekdays.filter(
                        day => Number.isInteger(day) &&
                            day >= 0 && day <= 6
                    )
                    : [],
                enabled: Boolean(data.enabled),
                triggered: Boolean(data.triggered),
                triggeredAt: Number(data.triggeredAt) || null,
                nextAt: Number(data.nextAt) || null
            };

            // 鳴動中だったアラームは復元後も停止操作可能にする
            if (alarm.triggered) {
                alarm.enabled = false;
            }

            if (alarm.enabled && !alarm.triggered) {
                calculateNextAlarm(alarm);

                // ページを閉じている間に日時指定が過ぎた場合
                if (
                    alarm.repeat === "datetime" &&
                    alarm.nextAt !== null &&
                    alarm.nextAt <= Date.now()
                ) {
                    alarm.enabled = false;
                    alarm.triggered = true;
                    alarm.triggeredAt = alarm.nextAt;
                    playAlarmSound(alarm);
                }
            }

            alarms.set(alarm.id, alarm);
            createAlarmCard(alarm);
        });

        saveAlarms();
    }

    // =================================
    // 起動
    // =================================

    loadAlarms();

    setInterval(checkAlarms, 500);

    window.addEventListener("pagehide", saveAlarms);

    console.log("CLOCKS V2.0 アラームを起動しました。");

})();

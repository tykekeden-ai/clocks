
// ==========================================
// CLOCKS V2.0
// メイン時計・表示設定・ソラリー式反転板時計
// 修正版：二重実行・日付重複・数字位置ずれ対策
// ==========================================

(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const analogClock = $("analog-clock");
    const digitalClock = $("clock");
    const clockDisplay = $("clock-display");
    const settingsPanel = $("settings-panel");

    const hourHand = $("hour-hand");
    const minuteHand = $("minute-hand");
    const secondHand = $("second-hand");

    if (
        !analogClock || !digitalClock || !clockDisplay ||
        !hourHand || !minuteHand || !secondHand
    ) {
        console.error("CLOCKS：時計のHTML要素が見つかりません。");
        return;
    }

    const STORAGE_KEY = "clocks_v2_clock_settings";

    const defaultSettings = {
        design: "hybrid",
        timeFormat: "24",
        showSeconds: true,
        dateFormat: "jp",
        solariSeconds: true,
        flipAnimation: true
    };

    let settings = { ...defaultSettings };
    let previousFlipText = "";
    let updateInterval = null;

    // --------------------------------------
    // 設定の読み込み・保存
    // --------------------------------------

    function loadSettings() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "{}"
            );

            settings = {
                ...defaultSettings,
                ...saved
            };
        } catch (error) {
            console.warn("時計設定を読み込めませんでした。");
            settings = { ...defaultSettings };
        }

        const validDesigns = [
            "classic",
            "modern",
            "digital",
            "solari",
            "hybrid"
        ];

        if (!validDesigns.includes(settings.design)) {
            settings.design = defaultSettings.design;
        }

        if (!["12", "24"].includes(settings.timeFormat)) {
            settings.timeFormat = "24";
        }
    }

    function saveSettings() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(settings)
            );
        } catch (error) {
            console.warn("時計設定を保存できませんでした。", error);
        }
    }

    // --------------------------------------
    // 日付表示
    // --------------------------------------

    let dateDisplay = $("date-display");

    if (!dateDisplay) {
        dateDisplay = document.createElement("div");
        dateDisplay.id = "date-display";
        clockDisplay.insertBefore(dateDisplay, digitalClock);
    }

    // --------------------------------------
    // ソラリー時計
    // --------------------------------------

    let solariClock = $("solari-clock");

    if (!solariClock) {
        solariClock = document.createElement("div");
        solariClock.id = "solari-clock";
        clockDisplay.appendChild(solariClock);
    }

    solariClock.setAttribute("aria-label", "ソラリー式時計");
    solariClock.setAttribute("role", "timer");

    function createFlipDigit(character) {
        const digit = document.createElement("div");
        digit.className = "flip-digit";
        digit.dataset.value = character;

        for (const className of [
            "flip-top",
            "flip-bottom",
            "flip-next-top",
            "flip-next-bottom"
        ]) {
            const part = document.createElement("div");
            part.className = className;
            part.textContent = character;
            digit.appendChild(part);
        }

        return digit;
    }

    function createSolariDisplay(text) {
        solariClock.replaceChildren();

        for (const character of text) {
            if (character === ":") {
                const colon = document.createElement("span");
                colon.className = "flip-colon";
                colon.textContent = ":";
                solariClock.appendChild(colon);
            } else {
                solariClock.appendChild(
                    createFlipDigit(character)
                );
            }
        }

        previousFlipText = text;
    }

    function renderSolari(text) {
        if (text === previousFlipText) return;

        if (solariClock.children.length !== text.length) {
            createSolariDisplay(text);
            return;
        }

        // 数字だけを取得する。コロンは含めない。
        const digitElements = [
            ...solariClock.querySelectorAll(".flip-digit")
        ];

        let digitIndex = 0;

        for (let i = 0; i < text.length; i++) {
            const character = text[i];

            if (character === ":") continue;

            const digit = digitElements[digitIndex];
            digitIndex++;

            if (!digit || digit.dataset.value === character) {
                continue;
            }

            const top = digit.querySelector(".flip-top");
            const bottom = digit.querySelector(".flip-bottom");
            const nextTop = digit.querySelector(".flip-next-top");
            const nextBottom = digit.querySelector(".flip-next-bottom");

            if (!top || !bottom || !nextTop || !nextBottom) {
                continue;
            }

            nextTop.textContent = character;
            nextBottom.textContent = character;

            if (settings.flipAnimation) {
                digit.classList.remove("flipping");
                void digit.offsetWidth;
                digit.classList.add("flipping");

                digit.dataset.value = character;

                window.setTimeout(() => {
                    top.textContent = character;
                    bottom.textContent = character;
                    nextTop.textContent = character;
                    nextBottom.textContent = character;

                    digit.classList.remove("flipping");
                }, 350);
            } else {
                top.textContent = character;
                bottom.textContent = character;
                nextTop.textContent = character;
                nextBottom.textContent = character;

                digit.dataset.value = character;
            }
        }

        previousFlipText = text;
    }

    // --------------------------------------
    // 時計設定画面
    // --------------------------------------

    function createClockSettings() {
        if (!settingsPanel || $("clock-v2-settings")) return;

        const area = document.createElement("div");
        area.id = "clock-v2-settings";

        area.innerHTML = `
            <hr>
            <h3>🕰️ CLOCKS V2.0 時計設定</h3>

            <label for="clock-design">時計デザイン：</label>
            <select id="clock-design">
                <option value="classic">クラシック（アナログ）</option>
                <option value="modern">モダン（アナログ）</option>
                <option value="digital">デジタル</option>
                <option value="solari">ソラリー式反転板時計</option>
                <option value="hybrid">アナログ＋デジタル</option>
            </select>

            <br>

            <label for="clock-time-format">時刻形式：</label>
            <select id="clock-time-format">
                <option value="24">24時間表記</option>
                <option value="12">12時間表記</option>
            </select>

            <br>

            <label for="clock-seconds">
                <input type="checkbox" id="clock-seconds">
                秒を表示する
            </label>

            <br>

            <label for="clock-date-format">日付形式：</label>
            <select id="clock-date-format">
                <option value="jp">日本式</option>
                <option value="slash">スラッシュ式</option>
                <option value="iso">ISO式</option>
                <option value="us">英語式</option>
            </select>

            <div id="solari-settings">
                <hr>
                <h4>🔢 ソラリー式反転板時計</h4>

                <label for="solari-seconds">
                    <input type="checkbox" id="solari-seconds">
                    秒を表示する
                </label>

                <br>

                <label for="solari-animation">
                    <input type="checkbox" id="solari-animation">
                    反転板アニメーションを有効にする
                </label>
            </div>
        `;

        settingsPanel.appendChild(area);

        $("clock-design").addEventListener("change", event => {
            settings.design = event.target.value;
            saveSettings();
            applySettings();
            updateClock();
        });

        $("clock-time-format").addEventListener("change", event => {
            settings.timeFormat = event.target.value;
            saveSettings();
            updateClock();
        });

        $("clock-seconds").addEventListener("change", event => {
            settings.showSeconds = event.target.checked;
            saveSettings();
            updateClock();
        });

        $("clock-date-format").addEventListener("change", event => {
            settings.dateFormat = event.target.value;
            saveSettings();
            updateClock();
        });

        $("solari-seconds").addEventListener("change", event => {
            settings.solariSeconds = event.target.checked;
            previousFlipText = "";
            saveSettings();
            updateClock();
        });

        $("solari-animation").addEventListener("change", event => {
            settings.flipAnimation = event.target.checked;
            saveSettings();
        });
    }

    // --------------------------------------
    // 日付の書式
    // --------------------------------------

    function formatDate(now) {
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();

        const weekday = new Intl.DateTimeFormat(
            "ja-JP",
            { weekday: "short" }
        ).format(now);

        switch (settings.dateFormat) {
            case "slash":
                return (
                    `${year}/` +
                    `${String(month).padStart(2, "0")}/` +
                    `${String(day).padStart(2, "0")}`
                );

            case "iso":
                return (
                    `${year}-` +
                    `${String(month).padStart(2, "0")}-` +
                    `${String(day).padStart(2, "0")}`
                );

            case "us":
                return new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                }).format(now);

            default:
                return `${year}年${month}月${day}日（${weekday}）`;
        }
    }

    // --------------------------------------
    // 時刻の書式
    // --------------------------------------

    function getTimeParts(now) {
        let hours = now.getHours();

        const minutes = now.getMinutes();
        const seconds = now.getSeconds();

        let suffix = "";

        if (settings.timeFormat === "12") {
            suffix = hours >= 12 ? " PM" : " AM";
            hours = hours % 12 || 12;
        }

        return {
            hours: String(hours).padStart(2, "0"),
            minutes: String(minutes).padStart(2, "0"),
            seconds: String(seconds).padStart(2, "0"),
            suffix
        };
    }

    function makeTimeText(parts, showSeconds) {
        return (
            `${parts.hours}:${parts.minutes}` +
            (showSeconds ? `:${parts.seconds}` : "") +
            parts.suffix
        );
    }

    // --------------------------------------
    // 表示設定の反映
    // --------------------------------------

    function applySettings() {
        const design = settings.design;

        const showAnalog = [
            "classic",
            "modern",
            "hybrid"
        ].includes(design);

        const showDigital = [
            "digital",
            "hybrid"
        ].includes(design);

        analogClock.style.display = showAnalog ? "block" : "none";
        digitalClock.style.display = showDigital ? "block" : "none";
        solariClock.style.display = design === "solari" ? "flex" : "none";

        analogClock.classList.toggle(
            "clock-design-classic",
            design === "classic"
        );

        analogClock.classList.toggle(
            "clock-design-modern",
            design === "modern"
        );

        $("clock-design").value = design;
        $("clock-time-format").value = settings.timeFormat;
        $("clock-seconds").checked = settings.showSeconds;
        $("clock-date-format").value = settings.dateFormat;
        $("solari-seconds").checked = settings.solariSeconds;
        $("solari-animation").checked = settings.flipAnimation;

        $("solari-settings").hidden = design !== "solari";

        dateDisplay.style.display = "block";
    }

    // --------------------------------------
    // 時計更新
    // --------------------------------------

    function updateClock() {
        const now = new Date();
        const parts = getTimeParts(now);

        dateDisplay.textContent = formatDate(now);

        digitalClock.textContent = makeTimeText(
            parts,
            settings.showSeconds
        );

        renderSolari(
            makeTimeText(parts, settings.solariSeconds)
        );

        // アナログ時計の針
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        const milliseconds = now.getMilliseconds();

        const smoothSeconds = seconds + milliseconds / 1000;

        const secondAngle = smoothSeconds * 6;
        const minuteAngle = (minutes + smoothSeconds / 60) * 6;
        const hourAngle = (
            (hours % 12) +
            minutes / 60 +
            seconds / 3600
        ) * 30;

        hourHand.style.transform =
            `translateX(-50%) rotate(${hourAngle}deg)`;

        minuteHand.style.transform =
            `translateX(-50%) rotate(${minuteAngle}deg)`;

        secondHand.style.display =
            settings.showSeconds ? "block" : "none";

        secondHand.style.transform =
            `translateX(-50%) rotate(${secondAngle}deg)`;
    }

    // --------------------------------------
    // 起動
    // --------------------------------------

    loadSettings();
    createClockSettings();
    applySettings();
    updateClock();

    if (updateInterval !== null) {
        window.clearInterval(updateInterval);
    }

    updateInterval = window.setInterval(updateClock, 50);

})();

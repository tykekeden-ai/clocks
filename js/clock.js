
// ==========================================
// CLOCKS V2.0
// メイン時計・表示設定・ソラリー式反転板時計
// ==========================================

(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const clockMode = $("clock-mode");
    const analogClock = $("analog-clock");
    const digitalClock = $("clock");

    const hourHand = $("hour-hand");
    const minuteHand = $("minute-hand");
    const secondHand = $("second-hand");

    const clockDisplay = $("clock-display");
    const settingsPanel = $("settings-panel");

    if (
        !clockMode || !analogClock || !digitalClock ||
        !clockDisplay || !hourHand || !minuteHand ||
        !secondHand
    ) {
        console.error("時計のHTML要素が見つかりません。");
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
            settings = { ...defaultSettings };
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
    // 設定画面に時計設定を追加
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
                <option value="classic">クラシック</option>
                <option value="modern">モダン</option>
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
                <option value="jp">2026年12月9日（水）</option>
                <option value="slash">2026/12/09 Wed.</option>
                <option value="iso">2026-12-09</option>
                <option value="us">Dec 9, 2026</option>
            </select>

            <div id="solari-settings">
                <hr>
                <h4>🔢 ソラリー式反転板時計</h4>

                <label for="solari-seconds">
                    <input type="checkbox" id="solari-seconds">
                    秒を表示する（HH:MM:SS）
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
            updateClock();
        });
    }

    // --------------------------------------
    // ソラリー式表示エリア
    // --------------------------------------

    const solariClock = document.createElement("div");
    solariClock.id = "solari-clock";
    solariClock.setAttribute("aria-label", "ソラリー式時計");
    solariClock.setAttribute("role", "timer");

    clockDisplay.appendChild(solariClock);

    function createFlipDigit(character) {
        const digit = document.createElement("div");
        digit.className = "flip-digit";
        digit.dataset.value = character;

        const top = document.createElement("div");
        top.className = "flip-top";
        top.textContent = character;

        const bottom = document.createElement("div");
        bottom.className = "flip-bottom";
        bottom.textContent = character;

        const nextTop = document.createElement("div");
        nextTop.className = "flip-next-top";
        nextTop.textContent = character;

        const nextBottom = document.createElement("div");
        nextBottom.className = "flip-next-bottom";
        nextBottom.textContent = character;

        digit.append(
            top,
            bottom,
            nextTop,
            nextBottom
        );

        return digit;
    }

    function renderSolari(text) {
        if (text === previousFlipText) return;

        const oldCharacters = [...previousFlipText];
        const newCharacters = [...text];

        if (oldCharacters.length !== newCharacters.length) {
            solariClock.replaceChildren();

            newCharacters.forEach(character => {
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
            });

            previousFlipText = text;
            return;
        }

        const digits = [...solariClock.children];

        newCharacters.forEach((character, index) => {
            if (character === ":") return;

            const digit = digits[index];
            if (!digit || digit.dataset.value === character) return;

            const top = digit.querySelector(".flip-top");
            const bottom = digit.querySelector(".flip-bottom");
            const nextTop = digit.querySelector(".flip-next-top");
            const nextBottom = digit.querySelector(".flip-next-bottom");

            nextTop.textContent = character;
            nextBottom.textContent = character;

            if (settings.flipAnimation) {
                digit.classList.remove("flipping");

                // アニメーションを再スタート
                void digit.offsetWidth;

                digit.classList.add("flipping");

                window.setTimeout(() => {
                    top.textContent = character;
                    bottom.textContent = character;
                    nextTop.textContent = character;
                    nextBottom.textContent = character;

                    digit.dataset.value = character;
                    digit.classList.remove("flipping");
                }, 320);
            } else {
                top.textContent = character;
                bottom.textContent = character;
                nextTop.textContent = character;
                nextBottom.textContent = character;
                digit.dataset.value = character;
            }
        });

        previousFlipText = text;
    }

    // --------------------------------------
    // 日付表示
    // --------------------------------------

    const dateDisplay = document.createElement("div");
    dateDisplay.id = "date-display";

    clockDisplay.insertBefore(dateDisplay, digitalClock);

    function formatDate(now) {
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();

        const weekday = new Intl.DateTimeFormat("en-US", {
            weekday: "short"
        }).format(now);

        switch (settings.dateFormat) {
            case "slash":
                return `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")} ${weekday}.`;

            case "iso":
                return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            case "us":
                return new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                }).format(now);

            default:
                const japaneseWeekday = new Intl.DateTimeFormat(
                    "ja-JP",
                    { weekday: "short" }
                ).format(now);

                return `${year}年${month}月${day}日（${japaneseWeekday}）`;
        }
    }

    // --------------------------------------
    // 時刻文字列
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
            parts.hours + ":" +
            parts.minutes +
            (showSeconds ? ":" + parts.seconds : "") +
            parts.suffix
        );
    }

    // --------------------------------------
    // 表示方式
    // --------------------------------------

    function applySettings() {
        const design = settings.design;

        analogClock.style.display =
            ["classic", "modern", "hybrid"].includes(design)
                ? "block"
                : "none";

        digitalClock.style.display =
            ["digital", "hybrid"].includes(design)
                ? "block"
                : "none";

        solariClock.style.display =
            design === "solari"
                ? "flex"
                : "none";

        analogClock.classList.toggle(
            "clock-modern",
            design === "modern"
        );

        $("clock-design").value = design;
        $("clock-time-format").value = settings.timeFormat;
        $("clock-seconds").checked = settings.showSeconds;
        $("clock-date-format").value = settings.dateFormat;
        $("solari-seconds").checked = settings.solariSeconds;
        $("solari-animation").checked = settings.flipAnimation;

        $("solari-settings").hidden = design !== "solari";

        // 旧設定欄との互換性
        if (design === "classic" || design === "modern") {
            clockMode.value = "analog";
        } else if (design === "digital" || design === "solari") {
            clockMode.value = "digital";
        } else {
            clockMode.value = "hybrid";
        }

        dateDisplay.style.display = "block";
    }

    clockMode.addEventListener("change", () => {
        const mode = clockMode.value;

        if (mode === "analog") {
            settings.design = "classic";
        } else if (mode === "digital") {
            settings.design = "digital";
        } else {
            settings.design = "hybrid";
        }

        saveSettings();
        applySettings();
        updateClock();
    });

    // --------------------------------------
    // 時計の更新
    // --------------------------------------

    function updateClock() {
        const now = new Date();

        const parts = getTimeParts(now);

        dateDisplay.textContent = formatDate(now);

        // 通常デジタル時計
        digitalClock.textContent = makeTimeText(
            parts,
            settings.showSeconds
        );

        // ソラリー式時計
        renderSolari(
            makeTimeText(parts, settings.solariSeconds)
        );

        // アナログ時計
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        const milliseconds = now.getMilliseconds();

        const smoothSeconds = seconds + milliseconds / 1000;

        const secondAngle = smoothSeconds * 6;
        const minuteAngle = (minutes + smoothSeconds / 60) * 6;
        const hourAngle = (
            (hours % 12) + minutes / 60 + seconds / 3600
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

    // 滑らかな針の動き
    window.setInterval(updateClock, 50);

})();

// ==========================================
// CLOCKS V2.0
// メイン時計・表示設定・ソラリー式反転板時計
// ==========================================

(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const clockMode = $("clock-mode");
    const analogClock = $("analog-clock");
    const digitalClock = $("clock");

    const hourHand = $("hour-hand");
    const minuteHand = $("minute-hand");
    const secondHand = $("second-hand");

    const clockDisplay = $("clock-display");
    const settingsPanel = $("settings-panel");

    if (
        !clockMode || !analogClock || !digitalClock ||
        !clockDisplay || !hourHand || !minuteHand ||
        !secondHand
    ) {
        console.error("時計のHTML要素が見つかりません。");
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
            settings = { ...defaultSettings };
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
    // 設定画面に時計設定を追加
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
                <option value="classic">クラシック</option>
                <option value="modern">モダン</option>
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
                <option value="jp">2026年12月9日（水）</option>
                <option value="slash">2026/12/09 Wed.</option>
                <option value="iso">2026-12-09</option>
                <option value="us">Dec 9, 2026</option>
            </select>

            <div id="solari-settings">
                <hr>
                <h4>🔢 ソラリー式反転板時計</h4>

                <label for="solari-seconds">
                    <input type="checkbox" id="solari-seconds">
                    秒を表示する（HH:MM:SS）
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
            updateClock();
        });
    }

    // --------------------------------------
    // ソラリー式表示エリア
    // --------------------------------------

    const solariClock = document.createElement("div");
    solariClock.id = "solari-clock";
    solariClock.setAttribute("aria-label", "ソラリー式時計");
    solariClock.setAttribute("role", "timer");

    clockDisplay.appendChild(solariClock);

    function createFlipDigit(character) {
        const digit = document.createElement("div");
        digit.className = "flip-digit";
        digit.dataset.value = character;

        const top = document.createElement("div");
        top.className = "flip-top";
        top.textContent = character;

        const bottom = document.createElement("div");
        bottom.className = "flip-bottom";
        bottom.textContent = character;

        const nextTop = document.createElement("div");
        nextTop.className = "flip-next-top";
        nextTop.textContent = character;

        const nextBottom = document.createElement("div");
        nextBottom.className = "flip-next-bottom";
        nextBottom.textContent = character;

        digit.append(
            top,
            bottom,
            nextTop,
            nextBottom
        );

        return digit;
    }

    function renderSolari(text) {
        if (text === previousFlipText) return;

        const oldCharacters = [...previousFlipText];
        const newCharacters = [...text];

        if (oldCharacters.length !== newCharacters.length) {
            solariClock.replaceChildren();

            newCharacters.forEach(character => {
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
            });

            previousFlipText = text;
            return;
        }

        const digits = [...solariClock.children];

        newCharacters.forEach((character, index) => {
            if (character === ":") return;

            const digit = digits[index];
            if (!digit || digit.dataset.value === character) return;

            const top = digit.querySelector(".flip-top");
            const bottom = digit.querySelector(".flip-bottom");
            const nextTop = digit.querySelector(".flip-next-top");
            const nextBottom = digit.querySelector(".flip-next-bottom");

            nextTop.textContent = character;
            nextBottom.textContent = character;

            if (settings.flipAnimation) {
                digit.classList.remove("flipping");

                // アニメーションを再スタート
                void digit.offsetWidth;

                digit.classList.add("flipping");

                window.setTimeout(() => {
                    top.textContent = character;
                    bottom.textContent = character;
                    nextTop.textContent = character;
                    nextBottom.textContent = character;

                    digit.dataset.value = character;
                    digit.classList.remove("flipping");
                }, 320);
            } else {
                top.textContent = character;
                bottom.textContent = character;
                nextTop.textContent = character;
                nextBottom.textContent = character;
                digit.dataset.value = character;
            }
        });

        previousFlipText = text;
    }

    // --------------------------------------
    // 日付表示
    // --------------------------------------

    const dateDisplay = document.createElement("div");
    dateDisplay.id = "date-display";

    clockDisplay.insertBefore(dateDisplay, digitalClock);

    function formatDate(now) {
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();

        const weekday = new Intl.DateTimeFormat("en-US", {
            weekday: "short"
        }).format(now);

        switch (settings.dateFormat) {
            case "slash":
                return `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")} ${weekday}.`;

            case "iso":
                return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

            case "us":
                return new Intl.DateTimeFormat("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                }).format(now);

            default:
                const japaneseWeekday = new Intl.DateTimeFormat(
                    "ja-JP",
                    { weekday: "short" }
                ).format(now);

                return `${year}年${month}月${day}日（${japaneseWeekday}）`;
        }
    }

    // --------------------------------------
    // 時刻文字列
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
            parts.hours + ":" +
            parts.minutes +
            (showSeconds ? ":" + parts.seconds : "") +
            parts.suffix
        );
    }

    // --------------------------------------
    // 表示方式
    // --------------------------------------

    function applySettings() {
        const design = settings.design;

        analogClock.style.display =
            ["classic", "modern", "hybrid"].includes(design)
                ? "block"
                : "none";

        digitalClock.style.display =
            ["digital", "hybrid"].includes(design)
                ? "block"
                : "none";

        solariClock.style.display =
            design === "solari"
                ? "flex"
                : "none";

        analogClock.classList.toggle(
            "clock-modern",
            design === "modern"
        );

        $("clock-design").value = design;
        $("clock-time-format").value = settings.timeFormat;
        $("clock-seconds").checked = settings.showSeconds;
        $("clock-date-format").value = settings.dateFormat;
        $("solari-seconds").checked = settings.solariSeconds;
        $("solari-animation").checked = settings.flipAnimation;

        $("solari-settings").hidden = design !== "solari";

        // 旧設定欄との互換性
        if (design === "classic" || design === "modern") {
            clockMode.value = "analog";
        } else if (design === "digital" || design === "solari") {
            clockMode.value = "digital";
        } else {
            clockMode.value = "hybrid";
        }

        dateDisplay.style.display = "block";
    }

    clockMode.addEventListener("change", () => {
        const mode = clockMode.value;

        if (mode === "analog") {
            settings.design = "classic";
        } else if (mode === "digital") {
            settings.design = "digital";
        } else {
            settings.design = "hybrid";
        }

        saveSettings();
        applySettings();
        updateClock();
    });

    // --------------------------------------
    // 時計の更新
    // --------------------------------------

    function updateClock() {
        const now = new Date();

        const parts = getTimeParts(now);

        dateDisplay.textContent = formatDate(now);

        // 通常デジタル時計
        digitalClock.textContent = makeTimeText(
            parts,
            settings.showSeconds
        );

        // ソラリー式時計
        renderSolari(
            makeTimeText(parts, settings.solariSeconds)
        );

        // アナログ時計
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const seconds = now.getSeconds();
        const milliseconds = now.getMilliseconds();

        const smoothSeconds = seconds + milliseconds / 1000;

        const secondAngle = smoothSeconds * 6;
        const minuteAngle = (minutes + smoothSeconds / 60) * 6;
        const hourAngle = (
            (hours % 12) + minutes / 60 + seconds / 3600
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

    // 滑らかな針の動き
    window.setInterval(updateClock, 50);

})();

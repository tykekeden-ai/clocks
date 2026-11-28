
// ==================================
// ⚙️ 設定欄・色変更
// ==================================

function initializeSettings() {

    // 設定欄の要素
    const settingsButton = document.getElementById("settings-items");
    const settingsPanel = document.getElementById("settings-panel");

    // 設定欄を開閉
    if (settingsButton && settingsPanel) {
        settingsButton.addEventListener("click", () => {
            settingsPanel.hidden = !settingsPanel.hidden;

            settingsButton.setAttribute(
                "aria-expanded",
                String(!settingsPanel.hidden)
            );
        });
    } else {
        console.error("設定欄のボタンまたはパネルが見つかりません。");
    }

    // ==================================
    // 🎨 色変更
    // ==================================

    const colorTarget = document.getElementById("color-target");
    const colorPicker = document.getElementById("color-picker");
    const colorApply = document.getElementById("color-apply");

    // 色を適用する対象
    function getColorElements(target) {
        switch (target) {
            case "background":
                return [document.body];

            case "text":
                return [
                    document.querySelector("h1"),
                    ...document.querySelectorAll("h2, h3, p, label"),
                    ...document.querySelectorAll("section")
                ];

            case "clock":
                return [
                    document.getElementById("clock"),
                    document.getElementById("analog-clock")
                ];

            case "timer":
                return [document.getElementById("timer")];

            case "alarm":
                return [document.getElementById("alarm")];

            case "button":
                return [...document.querySelectorAll("button")];

            default:
                return [];
        }
    }

    // 選択した色を適用
    function applyColor(target, color) {
        const elements = getColorElements(target);

        elements.forEach(element => {
            if (!element) return;

            if (
                target === "background" ||
                target === "clock" ||
                target === "timer" ||
                target === "alarm"
            ) {
                element.style.background = color;

            } else if (target === "text") {
                element.style.color = color;

            } else if (target === "button") {
                element.style.background = color;
            }
        });
    }

    // 色変更ボタン
    if (colorApply && colorTarget && colorPicker) {

        colorApply.addEventListener("click", () => {
            const target = colorTarget.value;
            const color = colorPicker.value;

            applyColor(target, color);

            localStorage.setItem(
                "clock-color-" + target,
                color
            );
        });

        // 保存済みの色を読み込む
        const colorTargets = [
            "background",
            "text",
            "clock",
            "timer",
            "alarm",
            "button"
        ];

        colorTargets.forEach(target => {
            const savedColor = localStorage.getItem(
                "clock-color-" + target
            );

            if (savedColor) {
                applyColor(target, savedColor);
            }
        });

        // 項目を選んだとき保存済みの色を表示
        colorTarget.addEventListener("change", () => {
            const savedColor = localStorage.getItem(
                "clock-color-" + colorTarget.value
            );

            colorPicker.value = savedColor || "#000000";
        });

    } else {
        console.error("色変更に必要なHTML要素が見つかりません。");
    }
}

// HTMLの読み込み状態に応じて初期化
if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeSettings
    );
} else {
    initializeSettings();
}

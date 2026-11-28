
// ==================================
// ⚙️ 設定欄・色変更
// ==================================

function initializeSettings() {
    const settingsButton = document.getElementById("settings-items");
    const settingsPanel = document.getElementById("settings-panel");

    // ==================================
    // 設定欄の開閉
    // ==================================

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

    if (!colorTarget || !colorPicker || !colorApply) {
        console.error("色変更に必要なHTML要素が見つかりません。");
        return;
    }

    const colorDefaults = {
        background: "#ffffff",
        text: "#000000",
        application: "#ffffff"
    };

    // 色を適用する
    function applyColor(target, color) {
        if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
            return;
        }

        switch (target) {
            case "background":
                document.documentElement.style.setProperty(
                    "--page-bg",
                    color
                );
                break;

            case "text":
                document.documentElement.style.setProperty(
                    "--text-color",
                    color
                );

                document.documentElement.style.setProperty(
                    "--input-text",
                    color
                );
                break;

            case "application": {
                const appAreas = [
                    document.getElementById("clock-section"),
                    document.getElementById("applications")
                ];

                appAreas.forEach(area => {
                    if (!area) return;

                    area.style.setProperty("--app-bg", color);
                    area.style.setProperty("--app-border", color);
                    area.style.setProperty("--button-bg", color);
                    area.style.setProperty("--input-bg", color);
                    area.style.setProperty("--input-border", color);
                });

                break;
            }
        }
    }

    // ==================================
    // 💾 保存済みの色を復元
    // ==================================

    const targets = [
        "background",
        "text",
        "application"
    ];

    targets.forEach(target => {
        const savedColor = localStorage.getItem(
            "clock-color-" + target
        );

        if (savedColor) {
            applyColor(target, savedColor);
        }
    });

    // ==================================
    // 🎨 色を適用するボタン
    // ==================================

    colorApply.addEventListener("click", () => {
        const target = colorTarget.value;
        const color = colorPicker.value;

        applyColor(target, color);

        localStorage.setItem(
            "clock-color-" + target,
            color
        );
    });

    // ==================================
    // 項目を選んだときの色表示
    // ==================================

    colorTarget.addEventListener("change", () => {
        const target = colorTarget.value;

        const savedColor = localStorage.getItem(
            "clock-color-" + target
        );

        colorPicker.value =
            savedColor || colorDefaults[target] || "#000000";
    });

    // 初期表示の色を設定
    colorPicker.value =
        localStorage.getItem(
            "clock-color-" + colorTarget.value
        ) ||
        colorDefaults[colorTarget.value] ||
        "#000000";
}

// ==================================
// HTML読み込み後に初期化
// ==================================

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeSettings
    );
} else {
    initializeSettings();
}

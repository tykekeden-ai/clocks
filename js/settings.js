
// ==========================================
// ⚙️ 時計アプリ 設定・テーマ管理
// ==========================================

function initializeSettings() {
    const settingsButton = document.getElementById("settings-items");
    const settingsPanel = document.getElementById("settings-panel");

    const themeSelect = document.getElementById("theme-select");
    const themeApply = document.getElementById("theme-apply");
    const themeStatus = document.getElementById("theme-status");
    const imageFit = document.getElementById("theme-image-fit");

    const photoUpload = document.getElementById("theme-photo-upload");
    const photoClear = document.getElementById("theme-photo-clear");

    const colorTarget = document.getElementById("color-target");
    const colorPicker = document.getElementById("color-picker");
    const colorApply = document.getElementById("color-apply");

    const root = document.documentElement;

    // ------------------------------------------
    // 設定欄の開閉
    // ------------------------------------------

    if (settingsButton && settingsPanel) {
        settingsButton.addEventListener("click", () => {
            settingsPanel.hidden = !settingsPanel.hidden;

            settingsButton.setAttribute(
                "aria-expanded",
                String(!settingsPanel.hidden)
            );
        });
    }

    // ------------------------------------------
    // テーマ画像
    // ------------------------------------------

    const woodImages = {
        "wood-oak":
            "https://images.unsplash.com/photo-1523413651479-597eb2da0ad6?auto=format&fit=crop&w=1800&q=80",

        "wood-walnut":
            "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1800&q=80",

        "wood-maple":
            "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1800&q=80",

        "wood-cherry":
            "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1800&q=80",

        "wood-mahogany":
            "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1800&q=80",

        "wood-birch":
            "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1800&q=80",

        "wood-teak":
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1800&q=80",

        "wood-ebony":
            "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1800&q=80",

        "wood-pine":
            "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1800&q=80",

        "wood-antique":
            "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1800&q=80"
    };

    const photoImages = {
        "photo-forest":
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=85",

        "photo-sea":
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85",

        "photo-mountain":
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85",

        "photo-night":
            "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1800&q=85",

        "photo-cherry":
            "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1800&q=85",

        "photo-snow":
            "https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=1800&q=85"
    };

    // ------------------------------------------
    // カラーテーマ
    // ------------------------------------------

    const colorThemes = {
        default: {
            name: "標準テーマ",
            page: "#ffffff",
            text: "#000000",
            app: "rgba(255,255,255,0.94)",
            border: "#333333",
            button: "#333333",
            buttonText: "#ffffff",
            input: "#ffffff"
        },

        red: {
            name: "赤系",
            page: "#f8e4e4",
            text: "#5b1717",
            app: "rgba(255,245,245,0.94)",
            border: "#a52a2a",
            button: "#a52a2a",
            buttonText: "#ffffff",
            input: "#ffffff"
        },

        blue: {
            name: "青系",
            page: "#e2edff",
            text: "#142f59",
            app: "rgba(245,249,255,0.94)",
            border: "#2456a6",
            button: "#2456a6",
            buttonText: "#ffffff",
            input: "#ffffff"
        },

        green: {
            name: "緑系",
            page: "#e2f1e3",
            text: "#194d29",
            app: "rgba(245,255,246,0.94)",
            border: "#28723b",
            button: "#28723b",
            buttonText: "#ffffff",
            input: "#ffffff"
        },

        yellow: {
            name: "黄色系",
            page: "#fff3ce",
            text: "#604400",
            app: "rgba(255,252,239,0.95)",
            border: "#946500",
            button: "#946500",
            buttonText: "#ffffff",
            input: "#ffffff"
        },

        purple: {
            name: "紫系",
            page: "#eee4fa",
            text: "#40235e",
            app: "rgba(250,246,255,0.94)",
            border: "#7041a0",
            button: "#7041a0",
            buttonText: "#ffffff",
            input: "#ffffff"
        },

        dark: {
            name: "ダークモード",
            page: "#171717",
            text: "#f3f3f3",
            app: "rgba(38,38,38,0.96)",
            border: "#aaaaaa",
            button: "#555555",
            buttonText: "#ffffff",
            input: "#303030",
            inputText: "#ffffff"
        }
    };

    // ------------------------------------------
    // テーマを適用する共通処理
    // ------------------------------------------

    function setThemeVariables(theme) {
        root.style.setProperty("--page-bg", theme.page);
        root.style.setProperty("--text-color", theme.text);

        root.style.setProperty("--app-bg", theme.app);
        root.style.setProperty("--app-border", theme.border);

        root.style.setProperty("--button-bg", theme.button);
        root.style.setProperty("--button-text", theme.buttonText);

        root.style.setProperty("--input-bg", theme.input);
        root.style.setProperty(
            "--input-text",
            theme.inputText || theme.text
        );

        root.style.setProperty(
            "--input-border",
            theme.border
        );
    }

    function setBackgroundImage(url) {
        if (url) {
            document.body.style.backgroundImage =
                'url("' + url + '")';
        } else {
            document.body.style.backgroundImage = "none";
        }

        document.body.style.backgroundSize =
            imageFit ? imageFit.value : "cover";

        document.body.style.backgroundPosition = "center center";
        document.body.style.backgroundRepeat = "no-repeat";
    }

    function updateThemeStatus(name) {
        if (themeStatus) {
            themeStatus.textContent = "現在のテーマ：" + name;
        }
    }

    // ------------------------------------------
    // テーマの適用
    // ------------------------------------------

    function applyTheme(themeId, save = true) {
        let theme;

        if (colorThemes[themeId]) {
            theme = colorThemes[themeId];

            setThemeVariables(theme);
            setBackgroundImage(null);
        } else if (woodImages[themeId]) {
            theme = {
                name: themeSelect.options[
                    themeSelect.selectedIndex
                ].text,
                page: "#d8c2a3",
                text: "#241b14",
                app: "rgba(255,250,240,0.92)",
                border: "#795b3b",
                button: "#795b3b",
                buttonText: "#ffffff",
                input: "#ffffff"
            };

            setThemeVariables(theme);
            setBackgroundImage(woodImages[themeId]);
        } else if (photoImages[themeId]) {
            theme = {
                name: themeSelect.options[
                    themeSelect.selectedIndex
                ].text,
                page: "#dce6ed",
                text: "#182b3b",
                app: "rgba(250,252,255,0.91)",
                border: "#526b80",
                button: "#405c73",
                buttonText: "#ffffff",
                input: "#ffffff"
            };

            setThemeVariables(theme);
            setBackgroundImage(photoImages[themeId]);
        } else if (themeId === "photo-custom") {
            const customPhoto = localStorage.getItem(
                "clock-custom-photo"
            );

            if (!customPhoto) {
                alert("先に背景に使う写真をアップロードしてね。");
                return false;
            }

            theme = {
                name: "アップロードした写真",
                page: "#dce6ed",
                text: "#182b3b",
                app: "rgba(250,252,255,0.91)",
                border: "#526b80",
                button: "#405c73",
                buttonText: "#ffffff",
                input: "#ffffff"
            };

            setThemeVariables(theme);
            setBackgroundImage(customPhoto);
        } else {
            return false;
        }

        // テーマ変更時は個別色設定を解除
        [
            "background",
            "text",
            "application"
        ].forEach(target => {
            localStorage.removeItem("clock-color-" + target);
        });

        updateThemeStatus(theme.name);

        if (save) {
            localStorage.setItem("clock-theme", themeId);
        }

        return true;
    }

    // ------------------------------------------
    // テーマ適用ボタン
    // ------------------------------------------

    if (themeApply && themeSelect) {
        themeApply.addEventListener("click", () => {
            applyTheme(themeSelect.value);
        });
    }

    // ------------------------------------------
    // 背景画像の表示方法
    // ------------------------------------------

    if (imageFit) {
        imageFit.addEventListener("change", () => {
            localStorage.setItem(
                "clock-theme-image-fit",
                imageFit.value
            );

            const selectedTheme = localStorage.getItem("clock-theme");

            if (selectedTheme) {
                applyTheme(selectedTheme, false);
            }
        });
    }

    // ------------------------------------------
    // 写真アップロード
    // ------------------------------------------

    if (photoUpload) {
        photoUpload.addEventListener("change", () => {
            const file = photoUpload.files[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
                alert("画像ファイルを選択してね。");
                photoUpload.value = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = () => {
                const image = new Image();

                image.onload = () => {
                    const maxWidth = 1400;
                    const scale = Math.min(
                        1,
                        maxWidth / image.width
                    );

                    const canvas = document.createElement("canvas");

                    canvas.width = Math.round(image.width * scale);
                    canvas.height = Math.round(image.height * scale);

                    const context = canvas.getContext("2d");

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    const compressedImage = canvas.toDataURL(
                        "image/jpeg",
                        0.78
                    );

                    try {
                        localStorage.setItem(
                            "clock-custom-photo",
                            compressedImage
                        );

                        themeSelect.value = "photo-custom";

                        const applied = applyTheme("photo-custom");

                        if (applied) {
                            updateThemeStatus(
                                "アップロードした写真"
                            );
                        }
                    } catch (error) {
                        alert(
                            "写真を保存できなかったよ。別の画像を試してね。"
                        );
                    }
                };

                image.onerror = () => {
                    alert("この画像を読み込めなかったよ。");
                };

                image.src = reader.result;
            };

            reader.readAsDataURL(file);
        });
    }

    // ------------------------------------------
    // アップロード写真の削除
    // ------------------------------------------

    if (photoClear) {
        photoClear.addEventListener("click", () => {
            const confirmed = confirm(
                "保存した写真を削除する？"
            );

            if (!confirmed) return;

            localStorage.removeItem("clock-custom-photo");

            if (themeSelect.value === "photo-custom") {
                themeSelect.value = "default";
                applyTheme("default");
            }

            if (themeStatus) {
                updateThemeStatus(
                    themeSelect.options[
                        themeSelect.selectedIndex
                    ].text
                );
            }

            if (photoUpload) {
                photoUpload.value = "";
            }
        });
    }

    // ------------------------------------------
    // 手動の色変更
    // ------------------------------------------

    function hexToRgb(hex) {
        const value = hex.replace("#", "");

        return {
            r: parseInt(value.substring(0, 2), 16),
            g: parseInt(value.substring(2, 4), 16),
            b: parseInt(value.substring(4, 6), 16)
        };
    }

    function rgbToHex(rgb) {
        return "#" + [rgb.r, rgb.g, rgb.b]
            .map(value =>
                Math.round(value).toString(16).padStart(2, "0")
            )
            .join("");
    }

    function lighten(hex, amount) {
        const rgb = hexToRgb(hex);

        return rgbToHex({
            r: rgb.r + (255 - rgb.r) * amount,
            g: rgb.g + (255 - rgb.g) * amount,
            b: rgb.b + (255 - rgb.b) * amount
        });
    }

    function darken(hex, amount) {
        const rgb = hexToRgb(hex);

        return rgbToHex({
            r: rgb.r * (1 - amount),
            g: rgb.g * (1 - amount),
            b: rgb.b * (1 - amount)
        });
    }

    function getContrastColor(hex) {
        const rgb = hexToRgb(hex);

        const brightness =
            (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;

        return brightness >= 145 ? "#000000" : "#ffffff";
    }

    function applyColor(target, color) {
        if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
            return;
        }

        if (target === "background") {
            root.style.setProperty("--page-bg", color);
        }

        if (target === "text") {
            root.style.setProperty("--text-color", color);
            root.style.setProperty("--input-text", color);
        }

        if (target === "application") {
            const borderColor = darken(color, 0.35);
            const buttonText = getContrastColor(color);

            root.style.setProperty(
                "--app-bg",
                lighten(color, 0.90)
            );

            root.style.setProperty(
                "--app-border",
                borderColor
            );

            root.style.setProperty("--button-bg", color);
            root.style.setProperty("--button-text", buttonText);

            root.style.setProperty(
                "--input-bg",
                lighten(color, 0.96)
            );

            root.style.setProperty(
                "--input-border",
                borderColor
            );
        }
    }

    // ------------------------------------------
    // 色変更ボタン
    // ------------------------------------------

    if (colorTarget && colorPicker && colorApply) {
        const colorDefaults = {
            background: "#ffffff",
            text: "#000000",
            application: "#ffffff"
        };

        colorApply.addEventListener("click", () => {
            const target = colorTarget.value;
            const color = colorPicker.value;

            applyColor(target, color);

            localStorage.setItem(
                "clock-color-" + target,
                color
            );

            localStorage.setItem("clock-theme", "custom");
            updateThemeStatus("個別設定");
        });

        colorTarget.addEventListener("change", () => {
            const target = colorTarget.value;

            colorPicker.value =
                localStorage.getItem("clock-color-" + target) ||
                colorDefaults[target];
        });

        colorPicker.value =
            localStorage.getItem(
                "clock-color-" + colorTarget.value
            ) ||
            colorDefaults[colorTarget.value];
    }

    // ------------------------------------------
    // 保存された設定を復元
    // ------------------------------------------

    if (imageFit) {
        imageFit.value =
            localStorage.getItem("clock-theme-image-fit") ||
            "cover";
    }

    const savedTheme =
        localStorage.getItem("clock-theme") || "default";

    if (savedTheme === "custom") {
        applyTheme("default", false);

        [
            "background",
            "text",
            "application"
        ].forEach(target => {
            const savedColor = localStorage.getItem(
                "clock-color-" + target
            );

            if (savedColor) {
                applyColor(target, savedColor);
            }
        });

        updateThemeStatus("個別設定");
        if (themeSelect) themeSelect.value = "default";
    } else {
        if (themeSelect) {
            themeSelect.value = savedTheme;
        }

        const restored = applyTheme(savedTheme, false);

        if (!restored) {
            applyTheme("default", false);

            if (themeSelect) {
                themeSelect.value = "default";
            }
        }
    }
}

// ------------------------------------------
// HTML読み込み後に初期化
// ------------------------------------------

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeSettings
    );
} else {
    initializeSettings();
}

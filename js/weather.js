
(function () {
    const display = document.getElementById("weather-display");

    if (!display) {
        console.error("weather-display が見つかりません。");
        return;
    }

    // ==================================
    // 🌏 日本の地名 → 英語名
    // ==================================

    const cityAliases = {
        "北海道": ["Sapporo", "札幌市"],
        "札幌": ["Sapporo", "札幌市"],
        "青森": ["Aomori", "青森市"],
        "青森県": ["Aomori", "青森市"],
        "岩手": ["Morioka", "盛岡市"],
        "岩手県": ["Morioka", "盛岡市"],
        "盛岡": ["Morioka", "盛岡市"],
        "宮城": ["Sendai", "仙台市"],
        "宮城県": ["Sendai", "仙台市"],
        "仙台": ["Sendai", "仙台市"],
        "秋田": ["Akita", "秋田市"],
        "秋田県": ["Akita", "秋田市"],
        "山形": ["Yamagata", "山形市"],
        "山形県": ["Yamagata", "山形市"],
        "福島": ["Fukushima", "福島市"],
        "福島県": ["Fukushima", "福島市"],
        "茨城": ["Mito", "水戸市"],
        "茨城県": ["Mito", "水戸市"],
        "水戸": ["Mito", "水戸市"],
        "栃木": ["Utsunomiya", "宇都宮市"],
        "栃木県": ["Utsunomiya", "宇都宮市"],
        "宇都宮": ["Utsunomiya", "宇都宮市"],
        "群馬": ["Maebashi", "前橋市"],
        "群馬県": ["Maebashi", "前橋市"],
        "埼玉": ["Saitama", "さいたま市"],
        "埼玉県": ["Saitama", "さいたま市"],
        "千葉": ["Chiba", "千葉市"],
        "千葉県": ["Chiba", "千葉市"],
        "東京": ["Tokyo", "東京都"],
        "東京都": ["Tokyo", "東京都"],
        "新宿": ["Shinjuku", "新宿区"],
        "神奈川": ["Yokohama", "横浜市"],
        "神奈川県": ["Yokohama", "横浜市"],
        "横浜": ["Yokohama", "横浜市"],
        "新潟": ["Niigata", "新潟市"],
        "新潟県": ["Niigata", "新潟市"],
        "富山": ["Toyama", "富山市"],
        "富山県": ["Toyama", "富山市"],
        "石川": ["Kanazawa", "金沢市"],
        "石川県": ["Kanazawa", "金沢市"],
        "金沢": ["Kanazawa", "金沢市"],
        "福井": ["Fukui", "福井市"],
        "福井県": ["Fukui", "福井市"],
        "山梨": ["Kofu", "甲府市"],
        "山梨県": ["Kofu", "甲府市"],
        "長野": ["Nagano", "長野市"],
        "長野県": ["Nagano", "長野市"],
        "岐阜": ["Gifu", "岐阜市"],
        "岐阜県": ["Gifu", "岐阜市"],
        "静岡": ["Shizuoka", "静岡市"],
        "静岡県": ["Shizuoka", "静岡市"],
        "愛知": ["Nagoya", "名古屋市"],
        "愛知県": ["Nagoya", "名古屋市"],
        "名古屋": ["Nagoya", "名古屋市"],
        "三重": ["Tsu", "津市"],
        "三重県": ["Tsu", "津市"],
        "滋賀": ["Otsu", "大津市"],
        "滋賀県": ["Otsu", "大津市"],
        "京都": ["Kyoto", "京都市"],
        "京都府": ["Kyoto", "京都市"],
        "大阪": ["Osaka", "大阪市"],
        "大阪府": ["Osaka", "大阪市"],
        "神戸": ["Kobe", "神戸市"],
        "兵庫": ["Kobe", "神戸市"],
        "兵庫県": ["Kobe", "神戸市"],
        "奈良": ["Nara", "奈良市"],
        "奈良県": ["Nara", "奈良市"],
        "和歌山": ["Wakayama", "和歌山市"],
        "和歌山県": ["Wakayama", "和歌山市"],
        "鳥取": ["Tottori", "鳥取市"],
        "鳥取県": ["Tottori", "鳥取市"],
        "島根": ["Matsue", "松江市"],
        "島根県": ["Matsue", "松江市"],
        "岡山": ["Okayama", "岡山市"],
        "岡山県": ["Okayama", "岡山市"],
        "広島": ["Hiroshima", "広島市"],
        "広島県": ["Hiroshima", "広島市"],
        "山口": ["Yamaguchi", "山口市"],
        "山口県": ["Yamaguchi", "山口市"],
        "徳島": ["Tokushima", "徳島市"],
        "徳島県": ["Tokushima", "徳島市"],
        "香川": ["Takamatsu", "高松市"],
        "香川県": ["Takamatsu", "高松市"],
        "愛媛": ["Matsuyama", "松山市"],
        "愛媛県": ["Matsuyama", "松山市"],
        "高知": ["Kochi", "高知市"],
        "高知県": ["Kochi", "高知市"],
        "福岡": ["Fukuoka", "福岡市"],
        "福岡県": ["Fukuoka", "福岡市"],
        "佐賀": ["Saga", "佐賀市"],
        "佐賀県": ["Saga", "佐賀市"],
        "長崎": ["Nagasaki", "長崎市"],
        "長崎県": ["Nagasaki", "長崎市"],
        "熊本": ["Kumamoto", "熊本市"],
        "熊本県": ["Kumamoto", "熊本市"],
        "大分": ["Oita", "大分市"],
        "大分県": ["Oita", "大分市"],
        "宮崎": ["Miyazaki", "宮崎市"],
        "宮崎県": ["Miyazaki", "宮崎市"],
        "鹿児島": ["Kagoshima", "鹿児島市"],
        "鹿児島県": ["Kagoshima", "鹿児島市"],
        "沖縄": ["Naha", "那覇市"],
        "沖縄県": ["Naha", "那覇市"],
        "那覇": ["Naha", "那覇市"]
    };

    // ==================================
    // 🖥️ 表示エリア
    // ==================================

    display.innerHTML = `
        <div class="weather-search">
            <input
                type="text"
                id="weather-city"
                placeholder="都市名（例：東京、大阪、London）"
                value="東京"
            >
            <button id="weather-search-btn">検索</button>
        </div>

        <div id="weather-location" aria-live="polite">
            読み込み中...
        </div>

        <!-- 現在の天気：常時表示 -->
        <section class="weather-current">
            <h3>🌤️ 現在の天気</h3>
            <div id="weather-current"></div>
        </section>

        <!-- 12時間予報：折りたたみ -->
        <details class="weather-details">
            <summary>🕒 12時間予報を表示</summary>
            <div id="weather-hourly"></div>
        </details>

        <!-- 7日間予報：折りたたみ -->
        <details class="weather-details">
            <summary>📅 7日間予報を表示</summary>
            <div id="weather-daily"></div>
        </details>
    `;

    const cityInput = display.querySelector("#weather-city");
    const searchButton = display.querySelector("#weather-search-btn");
    const locationElement = display.querySelector("#weather-location");
    const currentElement = display.querySelector("#weather-current");
    const hourlyElement = display.querySelector("#weather-hourly");
    const dailyElement = display.querySelector("#weather-daily");

    // 折りたたみ部分の見た目
    display.querySelectorAll(".weather-details").forEach(details => {
        details.style.border = "1px solid var(--app-border)";
        details.style.borderRadius = "8px";
        details.style.padding = "10px";
        details.style.margin = "10px 0";
        details.style.background = "var(--app-bg)";
        details.style.color = "var(--text-color)";

        const summary = details.querySelector("summary");
        summary.style.cursor = "pointer";
        summary.style.fontWeight = "bold";
        summary.style.padding = "5px";
    });

    // ==================================
    // 🌦️ 天気コード
    // ==================================

    function getWeatherText(code) {
        if (code === 0) return "快晴 ☀️";
        if (code === 1) return "おおむね晴れ 🌤️";
        if (code === 2) return "一部くもり ⛅";
        if (code === 3) return "くもり ☁️";
        if (code >= 45 && code <= 48) return "霧 🌫️";
        if (code >= 51 && code <= 57) return "霧雨 🌦️";
        if (code >= 61 && code <= 67) return "雨 🌧️";
        if (code >= 71 && code <= 77) return "雪 ❄️";
        if (code >= 80 && code <= 82) return "にわか雨 🌧️";
        if (code >= 85 && code <= 86) return "にわか雪 🌨️";
        if (code >= 95) return "雷雨 ⚡";
        return "不明";
    }

    function getWeatherEmoji(code) {
        return getWeatherText(code).split(" ").pop();
    }

    function valueOrDash(value, unit = "") {
        return value === null || value === undefined
            ? "—"
            : `${value}${unit}`;
    }

    function getWindDirection(degrees) {
        if (degrees === null || degrees === undefined) {
            return "—";
        }

        const directions = [
            "北", "北北東", "北東", "東北東",
            "東", "東南東", "南東", "南南東",
            "南", "南南西", "南西", "西南西",
            "西", "西北西", "北西", "北北西"
        ];

        return directions[
            Math.round(degrees / 22.5) % 16
        ];
    }

    function formatDate(dateString) {
        const date = new Date(dateString + "T12:00:00");

        return date.toLocaleDateString("ja-JP", {
            month: "numeric",
            day: "numeric",
            weekday: "short"
        });
    }

    // ==================================
    // 🌍 都市検索・天気取得
    // ==================================

    async function searchWeather() {
        const cityName = cityInput.value.trim();

        if (!cityName) {
            locationElement.textContent =
                "都市名を入力してください。";
            return;
        }

        locationElement.textContent = "検索中...";
        currentElement.innerHTML = "";
        hourlyElement.innerHTML = "";
        dailyElement.innerHTML = "";
        searchButton.disabled = true;

        try {
            // 日本語の入力を英語名に変換
            const alias = cityAliases[cityName];

            const searchName = alias ? alias[0] : cityName;
            const japaneseName = alias ? alias[1] : cityName;

            // 位置情報API
            const geoParams = new URLSearchParams({
                name: searchName,
                count: "10",
                language: "en",
                format: "json"
            });

            if (alias) {
                geoParams.set("countryCode", "JP");
            }

            const geoUrl =
                "https://geocoding-api.open-meteo.com/v1/search?" +
                geoParams.toString();

            const geoResponse = await fetch(geoUrl);

            if (!geoResponse.ok) {
                throw new Error(
                    "位置情報APIとの通信に失敗しました。"
                );
            }

            const geoData = await geoResponse.json();

            if (!geoData.results || geoData.results.length === 0) {
                locationElement.textContent =
                    "都市が見つかりませんでした。英語名でもお試しください。";
                return;
            }

            // 日本の対応表を使った場合は日本の結果を選択
            let location = geoData.results[0];

            if (alias) {
                location =
                    geoData.results.find(
                        item => item.country_code === "JP"
                    ) || location;
            }

            // ==================================
            // 🌤️ 天気API
            // ==================================

            const weatherParams = new URLSearchParams({
                latitude: location.latitude,
                longitude: location.longitude,

                current: [
                    "temperature_2m",
                    "apparent_temperature",
                    "relative_humidity_2m",
                    "is_day",
                    "precipitation",
                    "rain",
                    "showers",
                    "snowfall",
                    "weather_code",
                    "cloud_cover",
                    "pressure_msl",
                    "wind_speed_10m",
                    "wind_direction_10m",
                    "wind_gusts_10m"
                ].join(","),

                hourly: [
                    "temperature_2m",
                    "apparent_temperature",
                    "precipitation_probability",
                    "precipitation",
                    "weather_code",
                    "wind_speed_10m",
                    "wind_direction_10m",
                    "relative_humidity_2m",
                    "uv_index"
                ].join(","),

                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "precipitation_probability_max",
                    "precipitation_sum",
                    "wind_speed_10m_max",
                    "sunrise",
                    "sunset",
                    "uv_index_max"
                ].join(","),

                timezone: "auto",
                forecast_days: "7",
                wind_speed_unit: "ms"
            });

            const weatherUrl =
                "https://api.open-meteo.com/v1/forecast?" +
                weatherParams.toString();

            const weatherResponse = await fetch(weatherUrl);

            if (!weatherResponse.ok) {
                throw new Error(
                    "天気情報APIとの通信に失敗しました。"
                );
            }

            const weatherData = await weatherResponse.json();

            const current = weatherData.current;
            const hourly = weatherData.hourly;
            const daily = weatherData.daily;

            if (!current || !hourly || !daily) {
                throw new Error(
                    "天気データの形式が正しくありません。"
                );
            }

            // ==================================
            // 📍 都市名
            // ==================================

            locationElement.textContent =
                `${japaneseName}（${location.name} / ${location.country || ""}）`;

            // ==================================
            // 🌡️ 現在の天気
            // ==================================

            const currentTimeIndex = hourly.time.findIndex(
                time => time >= current.time.slice(0, 16)
            );

            const uvIndex =
                currentTimeIndex >= 0
                    ? hourly.uv_index[currentTimeIndex]
                    : null;

            const details = [
                ["🌡️ 気温", valueOrDash(current.temperature_2m, "℃")],
                ["🤔 体感温度", valueOrDash(current.apparent_temperature, "℃")],
                ["💧 湿度", valueOrDash(current.relative_humidity_2m, "%")],
                ["🌧️ 降水量", valueOrDash(current.precipitation, " mm")],
                ["☔ 雨量", valueOrDash(current.rain, " mm")],
                ["❄️ 降雪量", valueOrDash(current.snowfall, " cm")],
                ["☁️ 雲量", valueOrDash(current.cloud_cover, "%")],
                ["🧭 気圧", valueOrDash(current.pressure_msl, " hPa")],
                ["💨 風速", valueOrDash(current.wind_speed_10m, " m/s")],
                ["🧭 風向", getWindDirection(current.wind_direction_10m)],
                ["🌬️ 最大瞬間風速", valueOrDash(current.wind_gusts_10m, " m/s")],
                ["🔆 UV指数", valueOrDash(uvIndex)]
            ];

            currentElement.innerHTML = `
                <div style="
                    font-size: 22px;
                    font-weight: bold;
                    margin: 8px 0;
                ">
                    ${getWeatherText(current.weather_code)}
                </div>

                <div style="
                    font-size: 30px;
                    font-weight: bold;
                    margin: 8px 0 14px;
                ">
                    ${valueOrDash(current.temperature_2m, "℃")}
                </div>

                <details class="weather-current-details"
                    style="
                        border: 1px solid var(--app-border);
                        border-radius: 8px;
                        padding: 10px;
                    "
                >
                    <summary style="
                        cursor: pointer;
                        font-weight: bold;
                    ">
                        詳しい気象データを表示
                    </summary>

                    <div style="
                        display: grid;
                        grid-template-columns: repeat(
                            auto-fit,
                            minmax(135px, 1fr)
                        );
                        gap: 8px;
                        margin-top: 12px;
                    ">
                        ${details.map(item => `
                            <div style="
                                border: 1px solid var(--app-border);
                                border-radius: 8px;
                                padding: 10px;
                            ">
                                <div style="font-size: 13px;">
                                    ${item[0]}
                                </div>
                                <strong>${item[1]}</strong>
                            </div>
                        `).join("")}
                    </div>
                </details>
            `;

            // ==================================
            // 🕒 12時間予報
            // ==================================

            const startIndex = hourly.time.findIndex(
                time => time >= current.time.slice(0, 16)
            );

            const firstHour = startIndex >= 0 ? startIndex : 0;
            const hourlyCards = [];

            for (
                let i = firstHour;
                i < firstHour + 12 && i < hourly.time.length;
                i++
            ) {
                const timeText = hourly.time[i].slice(11, 16);

                hourlyCards.push(`
                    <div style="
                        display: inline-block;
                        min-width: 105px;
                        padding: 10px;
                        margin: 4px;
                        text-align: center;
                        border: 1px solid var(--app-border);
                        border-radius: 8px;
                    ">
                        <strong>${timeText}</strong>

                        <div style="font-size: 25px;">
                            ${getWeatherEmoji(hourly.weather_code[i])}
                        </div>

                        <div>
                            ${hourly.temperature_2m[i]}℃
                        </div>

                        <div style="font-size: 13px;">
                            降水確率
                            ${valueOrDash(
                                hourly.precipitation_probability[i],
                                "%"
                            )}
                        </div>
                    </div>
                `);
            }

            hourlyElement.innerHTML = hourlyCards.join("");

            // ==================================
            // 📅 7日間予報
            // ==================================

            const dailyCards = [];

            for (let i = 0; i < daily.time.length; i++) {
                dailyCards.push(`
                    <div style="
                        border: 1px solid var(--app-border);
                        border-radius: 10px;
                        padding: 12px;
                        margin: 8px 0;
                    ">
                        <strong>${formatDate(daily.time[i])}</strong>

                        <div style="
                            font-size: 25px;
                            margin: 6px 0;
                        ">
                            ${getWeatherEmoji(daily.weather_code[i])}
                            ${getWeatherText(daily.weather_code[i])}
                        </div>

                        <div>
                            最高気温：
                            <strong>
                                ${valueOrDash(
                                    daily.temperature_2m_max[i],
                                    "℃"
                                )}
                            </strong>
                        </div>

                        <div>
                            最低気温：
                            <strong>
                                ${valueOrDash(
                                    daily.temperature_2m_min[i],
                                    "℃"
                                )}
                            </strong>
                        </div>

                        <div>
                            降水確率：
                            ${valueOrDash(
                                daily.precipitation_probability_max[i],
                                "%"
                            )}
                        </div>

                        <div>
                            降水量：
                            ${valueOrDash(
                                daily.precipitation_sum[i],
                                " mm"
                            )}
                        </div>

                        <div>
                            最大風速：
                            ${valueOrDash(
                                daily.wind_speed_10m_max[i],
                                " m/s"
                            )}
                        </div>

                        <div>
                            UV指数：
                            ${valueOrDash(daily.uv_index_max[i])}
                        </div>

                        <div style="
                            font-size: 13px;
                            margin-top: 6px;
                        ">
                            🌅 日の出：
                            ${daily.sunrise[i].slice(11, 16)}
                            <br>
                            🌇 日の入り：
                            ${daily.sunset[i].slice(11, 16)}
                        </div>
                    </div>
                `);
            }

            dailyElement.innerHTML = dailyCards.join("");

        } catch (error) {
            console.error("天気取得エラー:", error);

            locationElement.textContent =
                "天気情報を取得できませんでした。";

            currentElement.textContent =
                "通信状態を確認して、もう一度お試しください。";

        } finally {
            searchButton.disabled = false;
        }
    }

    // ==================================
    // 🔍 検索イベント
    // ==================================

    searchButton.addEventListener("click", searchWeather);

    cityInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            searchWeather();
        }
    });

    // 初期表示
    searchWeather();

})();


(function() {
  // 既存の天気表示エリアを取得
  const display = document.getElementById('weather-display');

  if (!display) {
    console.error('weather-display が見つかりません。');
    return;
  }

  // 既存の天気欄の中に情報を表示
  display.innerHTML = `
    <div class="weather-search">
      <input
        type="text"
        id="weather-city"
        placeholder="都市名を入力（例：東京、大阪、London）"
        value="東京"
      >
      <button id="weather-search-btn">検索</button>
    </div>

    <div id="weather-location">読み込み中...</div>
    <div id="weather-current"></div>

    <h3>12時間の天気予報</h3>
    <div id="weather-hourly"></div>
  `;

  const cityInput = display.querySelector('#weather-city');
  const searchButton = display.querySelector('#weather-search-btn');
  const locationElement = display.querySelector('#weather-location');
  const currentElement = display.querySelector('#weather-current');
  const hourlyElement = display.querySelector('#weather-hourly');

  // 天気コードを日本語に変換
  function getWeatherText(code) {
    if (code === 0) return '晴れ ☀️';
    if (code === 1) return 'おおむね晴れ 🌤️';
    if (code === 2) return '一部くもり ⛅';
    if (code === 3) return 'くもり ☁️';
    if (code >= 45 && code <= 48) return '霧 🌫️';
    if (code >= 51 && code <= 57) return '霧雨 🌦️';
    if (code >= 61 && code <= 67) return '雨 🌧️';
    if (code >= 71 && code <= 77) return '雪 ❄️';
    if (code >= 80 && code <= 82) return 'にわか雨 🌧️';
    if (code >= 85 && code <= 86) return 'にわか雪 🌨️';
    if (code >= 95) return '雷雨 ⚡';
    return '不明';
  }

  // 天気検索
  async function searchWeather() {
    const cityName = cityInput.value.trim();
    if (!cityName) return;

    locationElement.textContent = '検索中...';
    currentElement.textContent = '';
    hourlyElement.innerHTML = '';

    searchButton.disabled = true;

    try {
      const cityAliases = {
        '東京': '東京都',
        '大阪': '大阪市',
        '名古屋': '名古屋市',
        '京都': '京都市',
        '札幌': '札幌市',
        '福岡': '福岡市'
      };

      const searchName = cityAliases[cityName] || cityName;

      // 都市の位置情報を取得
      const geoUrl =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchName)}&count=1&language=ja`;

      const geoResponse = await fetch(geoUrl);

      if (!geoResponse.ok) {
        throw new Error('位置情報を取得できませんでした。');
      }

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        locationElement.textContent = '都市が見つかりませんでした。';
        return;
      }

      const location = geoData.results[0];

      // 天気情報を取得
      const weatherUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&timezone=auto`;

      const weatherResponse = await fetch(weatherUrl);

      if (!weatherResponse.ok) {
        throw new Error('天気情報を取得できませんでした。');
      }

      const weatherData = await weatherResponse.json();
      const current = weatherData.current;

      locationElement.textContent =
        `${location.name} (${location.country || ''})`;

      // 現在の天気
      currentElement.innerHTML = `
        <p><strong>${getWeatherText(current.weather_code)}</strong></p>
        <p>気温：${current.temperature_2m}℃</p>
        <p>体感温度：${current.apparent_temperature}℃</p>
        <p>風速：${current.wind_speed_10m} m/s</p>
      `;

      // 12時間予報
      const times = weatherData.hourly.time;
      const temperatures = weatherData.hourly.temperature_2m;
      const codes = weatherData.hourly.weather_code;

      const now = new Date();
      const localNow = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
      ).toISOString().slice(0, 16);

      let startIndex = times.findIndex(time => time >= localNow);

      if (startIndex === -1) {
        startIndex = 0;
      }

      for (
        let i = startIndex;
        i < startIndex + 12 && i < times.length;
        i++
      ) {
        const card = document.createElement('div');

        card.style.display = 'inline-block';
        card.style.padding = '10px';
        card.style.margin = '5px';
        card.style.textAlign = 'center';
        card.style.border = '1px solid #ccc';
        card.style.borderRadius = '8px';

        const timeText = times[i].slice(11, 16);

        card.innerHTML = `
          <div>${timeText}</div>
          <div style="font-size:22px;">
            ${getWeatherText(codes[i]).split(' ').pop()}
          </div>
          <div>${temperatures[i]}℃</div>
        `;

        hourlyElement.appendChild(card);
      }

    } catch (error) {
      console.error(error);
      locationElement.textContent = '天気情報を取得できませんでした。';
      currentElement.textContent =
        '通信状態を確認して、もう一度お試しください。';

    } finally {
      searchButton.disabled = false;
    }
  }

  // 検索ボタン
  searchButton.addEventListener('click', searchWeather);

  // Enterキーでも検索
  cityInput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter') {
      searchWeather();
    }
  });

  // 初期表示
  searchWeather();
})();

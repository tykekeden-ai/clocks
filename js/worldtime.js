
/* =====================================
   worldtime.js
   CLOCKS V2.0
   世界時計・現地日時表示
===================================== */

"use strict";

const worldCities = [
    {
        name: "ロンドン",
        zone: "Europe/London",
        flag: "🇬🇧"
    },
    {
        name: "東京",
        zone: "Asia/Tokyo",
        flag: "🇯🇵"
    },
    {
        name: "ニューヨーク",
        zone: "America/New_York",
        flag: "🇺🇸"
    }
];

const worldClocks = document.getElementById("world-clocks");
const citySelector = document.getElementById("city-selector");
const citySelect = document.getElementById("city-select");

const dateFormatters = new Map();
const timeFormatters = new Map();

function getDateFormatter(zone) {
    if (!dateFormatters.has(zone)) {
        dateFormatters.set(
            zone,
            new Intl.DateTimeFormat("en-CA", {
                timeZone: zone,
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            })
        );
    }

    return dateFormatters.get(zone);
}

function getTimeFormatter(zone) {
    if (!timeFormatters.has(zone)) {
        timeFormatters.set(
            zone,
            new Intl.DateTimeFormat("en-GB", {
                timeZone: zone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hourCycle: "h23"
            })
        );
    }

    return timeFormatters.get(zone);
}

// =====================================
// 現地日時
// =====================================

function getLocalDateTime(zone, now) {
    const dateParts = getDateFormatter(zone).formatToParts(now);
    const timeParts = getTimeFormatter(zone).formatToParts(now);

    const getPart = (parts, type) => {
        return parts.find(part => part.type === type)?.value || "00";
    };

    const year = getPart(dateParts, "year");
    const month = getPart(dateParts, "month");
    const day = getPart(dateParts, "day");

    const hour = getPart(timeParts, "hour");
    const minute = getPart(timeParts, "minute");
    const second = getPart(timeParts, "second");

    const weekday = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        weekday: "short"
    }).format(now);

    return {
        date: `${year}/${month}/${day}`,
        weekday: `${weekday}.`,
        time: `${hour}:${minute}:${second}`
    };
}

// =====================================
// UTCオフセット計算
// 夏時間にも対応
// =====================================

function getUTCOffset(zone, now) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23"
    }).formatToParts(now);

    const getPart = type => {
        return Number(
            parts.find(part => part.type === type)?.value || 0
        );
    };

    const localAsUTC = Date.UTC(
        getPart("year"),
        getPart("month") - 1,
        getPart("day"),
        getPart("hour"),
        getPart("minute"),
        getPart("second")
    );

    const utcTimestamp = Math.floor(now.getTime() / 1000) * 1000;

    const offsetMinutes = Math.round(
        (localAsUTC - utcTimestamp) / 60000
    );

    const sign = offsetMinutes >= 0 ? "+" : "-";
    const absolute = Math.abs(offsetMinutes);

    const hours = String(
        Math.floor(absolute / 60)
    ).padStart(2, "0");

    const minutes = String(
        absolute % 60
    ).padStart(2, "0");

    return `UTC${sign}${hours}:${minutes}`;
}

// =====================================
// 世界時計表示
// =====================================

function displayWorldTimes() {
    if (!worldClocks) return;

    const now = new Date();

    worldClocks.replaceChildren();

    worldCities.forEach(city => {
        const card = document.createElement("div");
        card.className = "world-clock-card";

        const cityName = document.createElement("h3");
        cityName.className = "world-clock-city";
        cityName.textContent = `${city.flag} ${city.name}`;

        const local = getLocalDateTime(city.zone, now);

        const dateTime = document.createElement("p");
        dateTime.className = "world-clock-datetime";
        dateTime.textContent =
            `${local.date} ${local.weekday} ${local.time}`;

        const offset = document.createElement("p");
        offset.className = "world-clock-offset";
        offset.textContent = getUTCOffset(city.zone, now);

        card.append(cityName, dateTime, offset);

        worldClocks.appendChild(card);
    });
}

// =====================================
// 都市追加画面
// =====================================

const moreWorldTimeButton =
    document.getElementById("more-world-time");

if (moreWorldTimeButton && citySelector) {
    moreWorldTimeButton.addEventListener("click", () => {
        citySelector.hidden = !citySelector.hidden;
    });
}

// =====================================
// 都市追加
// =====================================

const addCityButton = document.getElementById("add-city");

if (addCityButton && citySelect) {
    addCityButton.addEventListener("click", () => {
        const zone = citySelect.value;

        if (!zone) return;

        const selectedOption =
            citySelect.options[citySelect.selectedIndex];

        const name = selectedOption.text;

        const exists = worldCities.some(
            city => city.zone === zone
        );

        if (exists) {
            alert("その都市はすでに表示されています。");
            return;
        }

        worldCities.push({
            name,
            zone,
            flag: "🌐"
        });

        displayWorldTimes();

        citySelect.value = "";
    });
}

// =====================================
// 更新
// =====================================

function updateWorldTimes() {
    displayWorldTimes();
}

displayWorldTimes();

setInterval(updateWorldTimes, 1000);

console.log("CLOCKS V2.0 世界時計を起動しました。");


/* =====================================
   SYSsound.js
   CLOCKS V2.0 共通音声管理
===================================== */

(() => {
    "use strict";

    const SOUND_FILE = "alarm.mp3";

    // 現在、音を鳴らす必要がある項目
    const activeSources = new Set();

    // 共通オーディオ
    let audio = null;

    // 音声が利用可能か
    let soundReady = false;

    // 音声初期化
    function initializeSound() {
        if (audio) {
            return audio;
        }

        audio = new Audio(SOUND_FILE);
        audio.loop = true;
        audio.preload = "auto";

        audio.addEventListener("error", () => {
            console.error("音声ファイルを読み込めませんでした:", SOUND_FILE);
            soundReady = false;
        });

        return audio;
    }

    // ユーザー操作後に音声を準備する
    async function prepareSysSound() {
        const player = initializeSound();

        try {
            player.muted = true;
            await player.play();

            player.pause();
            player.currentTime = 0;
            player.muted = false;

            soundReady = true;
            return true;
        } catch (error) {
            player.muted = false;
            soundReady = false;

            console.warn("音声の準備に失敗しました:", error);
            return false;
        }
    }

    // 音声再生
    async function playSysSound(sourceId = "default") {
        const id = String(sourceId);
        const player = initializeSound();

        // 再生要求を登録
        activeSources.add(id);

        if (!soundReady) {
            try {
                await player.play();
                soundReady = true;
            } catch (error) {
                console.warn("音声を再生できませんでした:", error);
                return false;
            }
        } else {
            try {
                await player.play();
            } catch (error) {
                console.warn("音声を再生できませんでした:", error);
                return false;
            }
        }

        return true;
    }

    // 指定された項目だけ音声停止
    function stopSysSound(sourceId = "default") {
        const id = String(sourceId);

        activeSources.delete(id);

        // ほかに再生要求が残っていれば鳴らし続ける
        if (activeSources.size > 0) {
            return;
        }

        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }

    // すべての音声を停止
    function stopAllSysSounds() {
        activeSources.clear();

        if (audio) {
            audio.pause();
            audio.currentTime = 0;
        }
    }

    // 再生中の項目を取得
    function getActiveSoundSources() {
        return Array.from(activeSources);
    }

    // 外部スクリプトから利用可能にする
    window.prepareSysSound = prepareSysSound;
    window.playSysSound = playSysSound;
    window.stopSysSound = stopSysSound;
    window.stopAllSysSounds = stopAllSysSounds;
    window.getActiveSoundSources = getActiveSoundSources;

    // 初期化
    initializeSound();

})();

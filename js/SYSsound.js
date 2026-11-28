
// =========================
// 🔊 SYS Sound
// Web Audio API オリジナル電子音
// =========================

let sysAudioContext = null;
let sysSoundTimer = null;
let sysSoundPlaying = false;

function getSysAudioContext() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
        throw new Error("Web Audio APIに非対応です");
    }

    if (!sysAudioContext) {
        sysAudioContext = new AudioContextClass();
    }

    return sysAudioContext;
}

// 電子音を1回鳴らす
function playDigitalBeep() {
    const context = getSysAudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(
        880,
        context.currentTime
    );

    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.12,
        context.currentTime + 0.01
    );
    gain.gain.setValueAtTime(
        0.12,
        context.currentTime + 0.12
    );
    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + 0.14
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 0.15);
}

// システムサウンド再生
async function playSysSound() {
    const context = getSysAudioContext();

    if (context.state === "suspended") {
        await context.resume();
    }

    if (sysSoundPlaying) return;

    sysSoundPlaying = true;
    let beepCount = 0;

    const playLoop = () => {
        if (!sysSoundPlaying) return;

        if (beepCount < 3) {
            playDigitalBeep();
            beepCount++;
            sysSoundTimer = setTimeout(playLoop, 260);
        } else {
            beepCount = 0;
            sysSoundTimer = setTimeout(playLoop, 650);
        }
    };

    playLoop();
}

// システムサウンド停止
function stopSysSound() {
    sysSoundPlaying = false;

    if (sysSoundTimer !== null) {
        clearTimeout(sysSoundTimer);
        sysSoundTimer = null;
    }
}

// システムサウンド準備
async function prepareSysSound() {
    try {
        const context = getSysAudioContext();

        if (context.state === "suspended") {
            await context.resume();
        }

        console.log("電子音の準備完了");
    } catch (error) {
        console.error("電子音の準備失敗:", error);
    }
}
async function prepareSysSound() {
    try {
        const context = getSysAudioContext();

        console.log("AudioContext state:", context.state);

        await context.resume();

        console.log("AudioContext resumed:", context.state);

        playDigitalBeep();

    } catch (error) {
        console.error("音声準備エラー:", error);
    }
}

'use strict';

(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});
  let audioContext = null;
  let masterGain = null;
  let isMuted = false;
  let volume = 1;
  let noiseBuffer = null;
  let lastWrapTime = 0;

  function ensureContext() {
    if (isMuted) return null;
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      try { audioContext = new AudioCtor(); } catch (error) { return null; }
    }
    if (!masterGain) {
      masterGain = audioContext.createGain();
      masterGain.gain.value = volume;
      masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }

  function playTone(frequency, start, duration, options) {
    const settings = Object.assign({ type: 'sine', volume: 0.12, attack: 0.01 }, options);
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = settings.type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(settings.volume, start + settings.attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(masterGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function getNoiseBuffer() {
    if (!noiseBuffer) {
      const length = Math.floor(audioContext.sampleRate * 0.1);
      noiseBuffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
  }

  function playWrap(isExcited) {
    const now = performance.now();
    if (now - lastWrapTime < 40 || !ensureContext()) return;
    lastWrapTime = now;
    const start = audioContext.currentTime;
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    source.buffer = getNoiseBuffer();
    filter.type = 'bandpass';
    const pitch = (0.94 + Math.random() * 0.12) * (isExcited ? 1.12 : 1);
    filter.frequency.value = 3200 * pitch * (isExcited ? 1.15 : 1);
    filter.Q.value = 1.2;
    gain.gain.setValueAtTime(0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);
    source.connect(filter).connect(gain).connect(masterGain);
    source.start(start);
    playTone(760 * pitch, start, 0.06, { type: 'triangle', volume: 0.05 });
  }

  function playBuy(isPermanent) {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    (isPermanent ? [523.25, 2093, 3136] : [2093]).forEach(function (frequency, index) {
      playTone(frequency, start + 0.16 + index * 0.05, isPermanent ? 1.1 : 0.45, { volume: 0.03, attack: 0.02 });
    });
    [1046.5, 1318.5, 1568].forEach(function (frequency, index) {
      const time = start + index * 0.08;
      const length = index === 2 ? 0.6 : 0.3;
      playTone(frequency, time, length, { volume: 0.11 });
      playTone(frequency * 2.76, time, length * 0.5, { volume: 0.025 });
    });
  }

  function playMilestone() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [523.25, 659.25, 783.99, 987.77].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.05, 1.6, { type: 'triangle', volume: 0.07, attack: 0.06 });
    });
  }

  function playPrestige() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (frequency, index) {
      const time = start + index * 0.12;
      playTone(frequency, time, 1.4, { type: 'triangle', volume: 0.07, attack: 0.04 });
      playTone(frequency * 2.01, time, 0.7, { volume: 0.02 });
    });
  }

  function playTab() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    playTone(520, start, 0.08, { type: 'triangle', volume: 0.045, attack: 0.008 });
    playTone(680, start + 0.025, 0.07, { type: 'triangle', volume: 0.035, attack: 0.008 });
  }

  function playToggle(isOn) {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    const notes = isOn ? [587.33, 880] : [880, 587.33];
    notes.forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.07, 0.14, { type: 'triangle', volume: 0.06, attack: 0.01 });
    });
  }

  function playUnlock() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [659.25, 783.99, 1046.5].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.09, 0.24, { type: 'triangle', volume: 0.08, attack: 0.02 });
    });
  }

  function playCombo() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.07, 0.28, { type: 'triangle', volume: 0.065, attack: 0.018 });
    });
  }

  function playSleighAlert() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [783.99, 987.77, 1174.66].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.12, 0.3, { type: 'sine', volume: 0.075, attack: 0.02 });
    });
  }

  function playSleighClaim() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [659.25, 783.99, 1046.5, 1318.5].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.08, 0.38, { type: 'triangle', volume: 0.075, attack: 0.025 });
    });
  }

  function playSnowstormStart() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [392, 523.25, 783.99].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.1, 0.42, { type: 'triangle', volume: 0.075, attack: 0.025 });
    });
    playTone(1568, start + 0.22, 0.28, { type: 'sine', volume: 0.025, attack: 0.015 });
  }

  function playSnowstormEnd() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [783.99, 659.25, 523.25].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.1, 0.34, { type: 'sine', volume: 0.065, attack: 0.02 });
    });
  }

  function playChestOpen(isRare) {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    const duration = 0.28;
    const length = Math.floor(audioContext.sampleRate * duration);
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;

    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(1100, start);
    filter.frequency.exponentialRampToValueAtTime(2600, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(gain).connect(masterGain);
    source.start(start);

    const notes = isRare ? [659.25, 830.61, 1046.5] : [659.25, 783.99];
    notes.forEach(function (frequency, index) {
      playTone(frequency, start + 0.18 + index * 0.08, 0.24, {
        type: 'triangle', volume: isRare ? 0.08 : 0.06, attack: 0.02
      });
    if (isRare) {
      [1318.5, 1661.22, 2093].forEach(function (frequency, index) {
        playTone(frequency, start + 0.42 + index * 0.09, 1.3, { volume: 0.035, attack: 0.04 });
      });
    }
    });
  }

  function playAchievement() {
    if (!ensureContext()) return;
    const start = audioContext.currentTime;
    [783.99, 1046.5, 1318.5, 1568, 2093].forEach(function (frequency, index) {
      playTone(frequency, start + index * 0.07, index === 4 ? 0.8 : 0.22, { type: 'triangle', volume: 0.065, attack: 0.015 });
    });
  }

  TF.audio = {
    playAchievement: playAchievement,
    setMuted: function (value) { isMuted = Boolean(value); },
    setVolume: function (value) {
      volume = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 1));
      if (masterGain) masterGain.gain.setTargetAtTime(volume, audioContext.currentTime, 0.01);
    },
    isMuted: function () { return isMuted; },
    playWrap: playWrap,
    playBuy: playBuy,
    playMilestone: playMilestone,
    playPrestige: playPrestige,
    playTab: playTab,
    playToggle: playToggle,
    playUnlock: playUnlock,
    playCombo: playCombo,
    playSnowstormStart: playSnowstormStart,
    playSnowstormEnd: playSnowstormEnd,
    playChestOpen: playChestOpen,
    playSleighAlert: playSleighAlert,
    playSleighClaim: playSleighClaim
  };
})();

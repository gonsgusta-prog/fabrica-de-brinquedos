'use strict';

/* Música de fundo em forma de caixinha de música, gerada com Web Audio API.
   Melodias em domínio público ("Noite Feliz", "O Tannenbaum", "We Wish You a Merry Christmas")
   e três temas originais, em ordem sorteada. Compasso 3/4. */
(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});
  const BEAT = 60 / 72;
  const LOOK_AHEAD = 1.5;

  const CHORDS = {
    C: [48, 55, 60, 64], G: [43, 55, 59, 65], F: [41, 53, 57, 60],
    Am: [45, 52, 57, 60], Dm: [38, 53, 57, 62], Em: [40, 52, 55, 59]
  };

  // Cada compasso: notas MIDI e duração em tempos. 0 é pausa.
  const SILENT_NIGHT = [
    '67:1.5 69:.5 67:1', '64:3', '67:1.5 69:.5 67:1', '64:3',
    '74:2 74:1', '71:3', '72:2 72:1', '67:3',
    '69:2 69:1', '72:1.5 71:.5 69:1', '67:1.5 69:.5 67:1', '64:3',
    '69:2 69:1', '72:1.5 71:.5 69:1', '67:1.5 69:.5 67:1', '64:3',
    '74:2 74:1', '77:1.5 74:.5 71:1', '72:3', '76:3',
    '72:1 67:1 64:1', '67:1.5 65:.5 62:1', '60:3', '0:3'
  ];
  const SILENT_NIGHT_CHORDS = 'C C C C G G C C F F C C F F C C G G C Am C G C C';

  const WORKSHOP = [
    '76:1 79:1 84:1', '83:2 79:1', '81:1 77:1 72:1', '79:3',
    '74:1 77:1 81:1', '79:2 76:1', '74:1.5 76:.5 71:1', '72:3',
    '69:1 72:1 76:1', '76:2 74:1', '77:1 76:1 74:1', '76:3',
    '72:1 74:1 76:1', '81:2 77:1', '74:2 71:1', '72:3'
  ];
  const WORKSHOP_CHORDS = 'C Em F C Dm C G C Am Am Dm C Am F G C';

  const SNOWFALL = [
    '0:1 81:1 84:1', '83:3', '0:1 79:1 83:1', '81:3',
    '0:1 77:1 81:1', '79:3', '74:1 76:1 77:1', '76:3',
    '0:1 76:1 81:1', '79:2 76:1', '0:1 74:1 77:1', '76:2 72:1',
    '69:1 72:1 77:1', '76:1.5 74:.5 72:1', '74:3', '0:3'
  ];
  const SNOWFALL_CHORDS = 'F Em Em F Dm C G C Am C Dm Am F C G G';

  const TREE = [
    '0:2 67:1', '72:.75 72:.25 72:1 74:1', '76:.75 76:.25 76:1.5 76:.5', '74:.5 76:.5 77:1 71:1',
    '74:1 72:1 79:.5 79:.5', '76:.5 81:1.5 79:1', '79:.75 77:.25 77:1.5 77:.5', '77:.5 74:.5 79:1.5 77:.5',
    '77:.75 76:.25 76:1 67:1', '72:.75 72:.25 72:1 74:1', '76:.75 76:.25 76:1.5 76:.5', '74:.5 76:.5 77:1 71:1',
    '74:1 72:2'
  ];
  const TREE_CHORDS = 'G C C G C C F G C C C G C';

  const WISH = [
    '0:2 67:1', '72:1 72:.5 74:.5 72:.5 71:.5', '69:1 69:1 69:1', '74:1 74:.5 76:.5 74:.5 72:.5',
    '71:1 67:1 67:1', '76:1 76:.5 77:.5 76:.5 74:.5', '72:1 69:1 67:.5 67:.5', '69:1 74:1 71:1', '72:3'
  ];
  const WISH_CHORDS = 'G C F Dm G C F G C';

  const FIREPLACE = [
    '64:1.5 67:.5 72:1', '71:2 67:1', '69:1.5 72:.5 76:1', '74:3',
    '65:1.5 69:.5 74:1', '72:2 69:1', '71:1 72:1 74:1', '76:3',
    '79:1.5 76:.5 72:1', '74:2 71:1', '72:1.5 69:.5 65:1', '67:3',
    '69:1 71:1 72:1', '74:1.5 76:.5 77:1', '76:1 74:2', '72:3'
  ];
  const FIREPLACE_CHORDS = 'C Em Am G Dm F G C C G F C F Dm G C';

  function section(bars, chords, style) {
    const names = chords.split(' ');
    return bars.map(function (bar, index) {
      return { notes: bar, chord: CHORDS[names[index]], style: style, index: index };
    });
  }

  const INTRO = section(['0:3', '0:3', '0:3', '0:3'], 'C F C G', 'calm');
  // "soft" indica se o trecho também pode ser tocado uma oitava abaixo.
  const PIECES = [
    { bars: SILENT_NIGHT, chords: SILENT_NIGHT_CHORDS, soft: true },
    { bars: WORKSHOP, chords: WORKSHOP_CHORDS, soft: true },
    { bars: SNOWFALL, chords: SNOWFALL_CHORDS, style: 'snow' },
    { bars: TREE, chords: TREE_CHORDS, soft: true },
    { bars: WISH, chords: WISH_CHORDS, soft: true },
    { bars: FIREPLACE, chords: FIREPLACE_CHORDS }
  ];

  let queue = INTRO.concat(section(SILENT_NIGHT, SILENT_NIGHT_CHORDS, 'box'));
  let bag = [];
  let lastPiece = PIECES[0];

  // Toca todas as peças em ordem sorteada antes de repetir, sem repetir duas seguidas.
  function nextPiece() {
    if (!bag.length) bag = PIECES.slice();
    const options = bag.filter(function (piece) { return piece !== lastPiece; });
    const piece = options[Math.floor(Math.random() * options.length)] || bag[0];
    bag.splice(bag.indexOf(piece), 1);
    lastPiece = piece;
    const style = piece.style || (piece.soft && Math.random() < 0.4 ? 'calm' : 'box');
    return section(piece.bars, piece.chords, style);
  }

  let context = null;
  let output = null;
  let timer = null;
  let nextBarTime = 0;
  let enabled = true;
  let muted = false;
  let level = 30;
  let unlocked = false;

  function frequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function tone(midi, start, duration, peak, attack, type) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.value = frequency(midi);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(output);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function bell(midi, start, peak) {
    tone(midi, start, 2.2, peak, 0.012);
    tone(midi + 12, start, 0.9, peak * 0.18, 0.008);
    tone(midi + 19, start, 0.35, peak * 0.05, 0.005);
  }

  function scheduleBar(bar, start) {
    let beat = 0;
    // A segunda "Noite Feliz" vem uma oitava abaixo, mais aconchegante.
    const shift = bar.style === 'calm' ? -12 : 0;
    bar.notes.split(' ').forEach(function (item) {
      const parts = item.split(':');
      const midi = Number(parts[0]);
      if (midi) bell(midi + shift, start + beat * BEAT, 0.03);
      beat += Number(parts[1]);
    });

    const chord = bar.chord;
    tone(chord[0], start, BEAT * 3.2, 0.016, 0.15);
    [chord[1], chord[2], chord[3]].forEach(function (midi) {
      tone(midi, start, BEAT * 3.4, 0.004, 0.7, 'triangle');
    });
    if (bar.style !== 'snow') {
      tone(chord[2] + 12, start + BEAT, 0.9, 0.006, 0.02);
      tone(chord[3] + 12, start + BEAT * 2, 0.9, 0.006, 0.02);
    }
    // Um brilho distante de vez em quando, para a volta não soar sempre igual.
    if (bar.index % 4 === 3 && Math.random() < 0.6) {
      bell(chord[2 + Math.floor(Math.random() * 2)] + 24, start + BEAT * 2.5, 0.007);
    }
  }

  function tick() {
    if (nextBarTime < context.currentTime) nextBarTime = context.currentTime + 0.1;
    while (nextBarTime < context.currentTime + LOOK_AHEAD) {
      if (!queue.length) queue = nextPiece();
      scheduleBar(queue.shift(), nextBarTime);
      nextBarTime += BEAT * 3;
    }
  }

  function gainValue() {
    return level / 30;
  }

  function shouldPlay() {
    return unlocked && enabled && !muted && level > 0 && !document.hidden;
  }

  function stop() {
    if (timer === null) return;
    window.clearInterval(timer);
    timer = null;
    // Descarta o nó de saída para silenciar as notas já agendadas.
    const old = output;
    output = null;
    old.gain.setTargetAtTime(0, context.currentTime, 0.08);
    window.setTimeout(function () { old.disconnect(); }, 600);
  }

  function update() {
    if (!shouldPlay()) {
      stop();
      return;
    }
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      try { context = new AudioCtor(); } catch (error) { return; }
    }
    if (context.state === 'suspended') context.resume();
    if (timer !== null) {
      output.gain.setTargetAtTime(gainValue(), context.currentTime, 0.05);
      return;
    }
    output = context.createGain();
    output.gain.setValueAtTime(0, context.currentTime);
    output.gain.linearRampToValueAtTime(gainValue(), context.currentTime + 2);
    output.connect(context.destination);
    nextBarTime = context.currentTime + 0.1;
    timer = window.setInterval(tick, 250);
    tick();
  }

  // Navegadores só liberam áudio depois de uma interação.
  function unlock() {
    unlocked = true;
    update();
  }
  ['pointerup', 'keydown', 'click'].forEach(function (name) {
    document.addEventListener(name, unlock, true);
  });
  document.addEventListener('visibilitychange', update);

  TF.music = {
    PIECES: PIECES,
    setLevel: function (value) { level = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 30)); update(); },
    setEnabled: function (value) { enabled = Boolean(value); update(); },
    setMuted: function (value) { muted = Boolean(value); update(); }
  };
})();

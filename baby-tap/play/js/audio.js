/**
 * Baby Tap Web Playable — Soothing C-Major Pentatonic Xylophone Engine
 * Uses real MP3 samples extracted from app/src/main/res/raw/xyl_*.wav
 * via HTML5 Audio pool (100% file:// compatible, zero CORS issues),
 * with a warm Web Audio API wooden marimba synthesizer fallback.
 */
window.BabySoundManager = (function () {
  var NOTES = [
    { name: "c5", freq: 523.25 },
    { name: "d5", freq: 587.33 },
    { name: "e5", freq: 659.25 },
    { name: "g5", freq: 783.99 },
    { name: "a5", freq: 880.00 },
    { name: "c6", freq: 1046.50 },
    { name: "d6", freq: 1174.66 },
    { name: "e6", freq: 1318.51 },
    { name: "g6", freq: 1567.98 },
    { name: "a6", freq: 1760.00 }
  ];

  var enabled = true;
  var lastIndex = -1;
  var audioCtx = null;
  var pools = [];
  var poolInitialized = false;
  var useSynthFallback = false;

  function initPools() {
    if (poolInitialized) return;
    poolInitialized = true;
    try {
      for (var i = 0; i < NOTES.length; i++) {
        var src = "assets/audio/xyl_" + NOTES[i].name + ".mp3";
        var voices = [];
        for (var v = 0; v < 2; v++) {
          var a = new Audio();
          a.preload = "auto";
          a.src = src;
          voices.push(a);
        }
        pools.push({ voices: voices, cursor: 0 });
      }
    } catch (_) {
      useSynthFallback = true;
    }
  }

  function ensureAudioContext() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        try {
          audioCtx = new Ctx();
        } catch (_) {}
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  /**
   * Call inside a user click/touch handler (e.g. Start Play) to unlock
   * audio playback on iOS Safari & mobile WebViews.
   */
  function unlock() {
    initPools();
    ensureAudioContext();
    // Play an inaudible 1-sample silent tick on Web Audio to wake iOS audio session
    if (audioCtx) {
      try {
        var buf = audioCtx.createBuffer(1, 1, 22050);
        var src = audioCtx.createBufferSource();
        src.buffer = buf;
        src.connect(audioCtx.destination);
        src.start(0);
      } catch (_) {}
    }
  }

  function playSynthNote(freq, volume) {
    var ctx = ensureAudioContext();
    if (!ctx) return;
    var now = ctx.currentTime;

    // Warm wooden xylophone / music box harmonic pair
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var gain = ctx.createGain();
    var overtoneGain = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2.98, now);

    var peak = (volume || 0.85) * 0.24;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(peak * 0.22, now + 0.004);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(ctx.destination);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.76);
    osc2.stop(now + 0.16);
  }

  function playNoteByIndex(idx, customVolume) {
    if (!enabled) return;
    initPools();

    var safeIdx = ((idx % NOTES.length) + NOTES.length) % NOTES.length;
    var vol = customVolume !== undefined ? customVolume : 0.78 + Math.random() * 0.16;

    if (!useSynthFallback && pools[safeIdx]) {
      var entry = pools[safeIdx];
      var voice = entry.voices[entry.cursor];
      entry.cursor = (entry.cursor + 1) % entry.voices.length;
      try {
        voice.currentTime = 0;
        voice.volume = Math.min(1, Math.max(0.1, vol));
        if (typeof voice.playbackRate === "number") {
          // Subtle organic pitch variation (0.98 - 1.02) matching BabySoundManager.kt
          voice.playbackRate = 0.98 + Math.random() * 0.04;
        }
        var playPromise = voice.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {
            playSynthNote(NOTES[safeIdx].freq, vol);
          });
        }
        return;
      } catch (_) {
        // Fallback below
      }
    }
    playSynthNote(NOTES[safeIdx].freq, vol);
  }

  /**
   * Plays a random C-Major pentatonic note without consecutive repeats.
   */
  function playRandom() {
    if (!enabled) return;
    var nextIndex = Math.floor(Math.random() * NOTES.length);
    if (NOTES.length > 1 && nextIndex === lastIndex) {
      nextIndex = (nextIndex + 1) % NOTES.length;
    }
    lastIndex = nextIndex;
    playNoteByIndex(nextIndex);
  }

  /**
   * Soft soothing ascending arpeggio chime when 15s preview completes.
   */
  function playGentleEndChime() {
    if (!enabled) return;
    var chord = [0, 2, 3, 5]; // C5, E5, G5, C6
    chord.forEach(function (noteIdx, step) {
      setTimeout(function () {
        playNoteByIndex(noteIdx, 0.52);
      }, step * 115);
    });
  }

  function setEnabled(val) {
    enabled = Boolean(val);
  }

  function isEnabled() {
    return enabled;
  }

  return {
    unlock: unlock,
    playRandom: playRandom,
    playNoteByIndex: playNoteByIndex,
    playGentleEndChime: playGentleEndChime,
    setEnabled: setEnabled,
    isEnabled: isEnabled
  };
})();

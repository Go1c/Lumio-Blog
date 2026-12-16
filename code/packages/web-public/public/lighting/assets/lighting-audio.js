/*
 * LUMIO · LIGHTING — Sea Breeze Teahouse
 * The factory only remembers the selected plate. The first opt-in creates
 * the audio graph and, if supplied, requests the recording.
 */
(function () {
  'use strict';

  const MOODS = {
    'first-light':     { air: 'coast',  level: 0.052, tone: 4600, note: 62 },
    'high-noon':       { air: 'warm',   level: 0.072, tone: 5600, note: 67 },
    'golden-dusk':     { air: 'coast',  level: 0.047, tone: 3200, note: 58 },
    'blue-hour':       { air: 'warm',   level: 0.064, tone: 2800, note: 60 },
    'neon-rain':       { air: 'rain',   level: 0.024, tone: 3700, note: 55 },
    'winter-overcast': { air: 'winter', level: 0.025, tone: 3900, note: 65 },
    'desert-sun':      { air: 'warm',   level: 0.078, tone: 4900, note: 62 },
    'sea-mist':        { air: 'coast',  level: 0.057, tone: 3000, note: 60 },
    'hong-kong-gold':  { air: 'warm',   level: 0.069, tone: 3400, note: 53 },
    'moonlit-blue':    { air: 'coast',  level: 0.039, tone: 2500, note: 58 },
  };

  // Pad voicings and felt notes in MIDI pitches. The melody and switch cues
  // share the recording's B-flat major pentatonic colours (Bb, C, D, F, G).
  const PHRASES = [
    [[46, 53, 60], [62, 65, 60]],
    [[43, 50, 58], [58, 55, 62]],
    [[51, 55, 58], [65, 62, 58]],
    [[41, 48, 58], [60, 65]],
    [[48, 55, 62], [67, 65, 62]],
    [[43, 50, 58], [60, 58, 55]],
    [[51, 58, 65], [58, 62, 65]],
    [[41, 50, 58], [60, 58]],
  ];
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  const MOOD_FADE = 2.6;

  // Merge the head into the tail once, in place. At the loop point the next
  // sample is the continuation of the head, even with MP3 encoder padding.
  function stitchLoop(buffer) {
    // About four cycles of the F2 shared by the recording's opening and tail.
    const frames = Math.min(Math.floor(buffer.length / 4), Math.round(0.046 * buffer.sampleRate));
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < frames; i++) {
        const mix = 0.5 - 0.5 * Math.cos(Math.PI * (i + 1) / frames);
        const end = data.length - frames + i;
        data[end] += (data[i] - data[end]) * mix;
      }
    }
    return frames / buffer.sampleRate;
  }

  window.createLumioLightingAudio = function (opts = {}) {
    let ctx, master, tone, air, keys;
    let enabled = false;
    let disposed = false;
    let mood = MOODS['golden-dusk'];
    let request, requestTimer, suspendTimer, phraseTimer;
    let procedural = false;
    let phrase = 0;
    let nextPhrase = 0;
    let lastCue = -Infinity;
    let unlockArmed = false;
    const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'keydown', 'click'];

    function detachUnlock() {
      if (!unlockArmed || typeof window.removeEventListener !== 'function') return;
      unlockArmed = false;
      for (const name of UNLOCK_EVENTS) {
        window.removeEventListener(name, handleUnlock, true);
      }
    }

    function handleUnlock(ev) {
      if (disposed || !enabled || !ctx) {
        detachUnlock();
        return;
      }
      if (opts.toggleSelector && ev?.target?.closest?.(opts.toggleSelector)) {
        detachUnlock();
        return;
      }
      Promise.resolve(ctx.resume()).then(() => {
        if (disposed || !enabled || !ctx) return;
        if (ctx.state === 'running') {
          detachUnlock();
          mixMood(master.gain.value ? MOOD_FADE : 0);
          fade(master.gain, 0.95, 1);
          if (procedural && !phraseTimer) schedulePhrase();
        }
      }).catch(() => {});
    }

    function attachUnlock() {
      if (unlockArmed || disposed || typeof window.addEventListener !== 'function') return;
      unlockArmed = true;
      for (const name of UNLOCK_EVENTS) {
        window.addEventListener(name, handleUnlock, { capture: true, passive: true });
      }
    }

    function gain(output, value) {
      const node = ctx.createGain();
      node.gain.value = value;
      node.connect(output);
      return node;
    }

    function filter(output, type, frequency, q) {
      const node = ctx.createBiquadFilter();
      node.type = type;
      node.frequency.value = frequency;
      node.Q.value = q;
      node.connect(output);
      return node;
    }

    // Anchor at the current level when reversing an unfinished fade.
    function fade(param, value, seconds) {
      const now = ctx.currentTime;
      const current = param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(seconds ? current : value, now);
      if (seconds) param.linearRampToValueAtTime(value, now + seconds);
    }

    function makeAtmosphere() {
      // One shared stereo noise source, with sub-bass and hard hiss removed.
      const buffer = ctx.createBuffer(2, 8 * 24000, 24000);
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const ceiling = filter(master, 'lowpass', 4600, -3);
      const wind = ctx.createBiquadFilter();
      wind.type = 'highpass';
      wind.frequency.value = 100;
      wind.Q.value = -4;
      noise.connect(wind);
      noise.start();

      function layer(type, frequency, q, rate, depth) {
        const level = gain(ceiling, 0);
        const swell = gain(level, 1);
        const colour = filter(swell, type, frequency, q);
        wind.connect(colour);
        // As the swell crests, let a little more high air through.
        const tide = ctx.createOscillator();
        tide.frequency.value = rate;
        tide.connect(gain(swell.gain, depth));
        tide.connect(gain(colour.frequency, frequency * depth * 0.55));
        tide.start();
        return { level: level.gain, frequency: colour.frequency };
      }

      return {
        coast: layer('lowpass', 590, -3, 0.087, 0.44),
        rain: layer('bandpass', 1850, 0.65, 0.19, 0.09),
        winter: layer('bandpass', 1220, 1.1, 0.051, 0.24),
        warm: layer('bandpass', hz(62), 1.7, 0.043, 0.14),
      };
    }

    function mixMood(seconds) {
      for (const [name, layer] of Object.entries(air)) {
        fade(layer.level, name === mood.air ? mood.level : 0, seconds);
      }
      // Tune the broad air resonance to the plate's cue, from low F to high G.
      if (mood.air === 'warm') fade(air.warm.frequency, hz(mood.note), seconds);
      fade(tone.frequency, mood.tone, seconds);
    }

    function setMood(slug) {
      const next = MOODS[slug];
      if (!next?.air || next === mood || disposed) return;
      mood = next;
      if (enabled) mixMood(MOOD_FADE);
    }

    function voice(output, frequency, start, length, attack, peak, sustained) {
      const env = gain(output, 0);
      const end = start + length;
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(peak, start + attack);
      if (sustained) {
        env.gain.linearRampToValueAtTime(peak * 0.82, end - 4);
      } else {
        env.gain.exponentialRampToValueAtTime(0.00001, end - 0.04);
      }
      env.gain.linearRampToValueAtTime(0, end);
      const osc = ctx.createOscillator();
      osc.frequency.value = frequency;
      osc.connect(env);
      osc.start(start);
      osc.stop(end);
    }

    function stereo(output, pan) {
      if (!ctx.createStereoPanner) return output;
      const node = ctx.createStereoPanner();
      node.pan.value = pan;
      node.connect(output);
      return node;
    }

    function felt(note, at, level, length, pan) {
      const out = stereo(keys, pan);
      const f = hz(note);
      // A rounded fundamental remains after the soft tine has died away.
      voice(out, f, at, length, 0.045, level);
      voice(out, f * 2.002, at, length * 0.49, 0.029, level * 0.19);
      voice(out, f * 3.006, at, length * 0.32, 0.021, level * 0.055);
    }

    function playSwitchCue(slug) {
      if (!enabled || ctx.currentTime - lastCue < 0.18) return;
      lastCue = ctx.currentTime;
      felt(MOODS[slug]?.note ?? mood.note, lastCue, 0.036, 2.2, 0);
    }

    function schedulePhrase() {
      const now = ctx.currentTime;
      if (nextPhrase < now + 2) {
        const start = Math.max(now + 0.02, nextPhrase);
        const [chord, notes] = PHRASES[phrase % PHRASES.length];
        chord.forEach((note, i) => {
          const out = stereo(tone, [0, -0.24, 0.24][i]);
          const f = hz(note);
          const attack = phrase ? 4 : 1.6;
          voice(out, f, start, 16, attack, 0.042 - i * 0.005, true);
          voice(out, f * 1.002, start, 16, attack, 0.0135, true);
        });
        const times = phrase % 2 ? [1.3, 5.5, 8.1] : [0.65, 3.15, 7.4];
        notes.forEach((note, i) => {
          felt(note, start + times[i] + Math.random() * 0.16, [0.128, 0.086, 0.100][i], 8, (i - 1) * 0.21);
        });
        phrase++;
        nextPhrase = start + 12;
      }
      // Schedule against the audio clock so UI work cannot jitter the notes.
      phraseTimer = setTimeout(schedulePhrase, Math.max(100, (nextPhrase - now - 1.8) * 1000));
    }

    async function loadTrack(url) {
      try {
        request = new AbortController();
        requestTimer = setTimeout(() => request.abort(), 12000);
        const response = await fetch(url, { signal: request.signal });
        if (!response.ok) throw new Error('Ambient track unavailable');
        const bytes = await response.arrayBuffer();
        if (disposed) return;
        const buffer = await ctx.decodeAudioData(bytes);
        if (disposed) return;
        const source = ctx.createBufferSource();
        const loopStart = stitchLoop(buffer);
        source.buffer = buffer;
        source.loopStart = loopStart;
        source.loop = true;
        const volume = gain(tone, 0);
        source.connect(volume);
        source.start();
        fade(volume.gain, 0.44, 1);
      } catch {
        if (disposed) return;
        procedural = true;
        if (enabled) schedulePhrase();
      } finally {
        clearTimeout(requestTimer);
        request = null;
      }
    }

    function init() {
      master = gain(ctx.destination, 0);
      tone = filter(master, 'lowpass', mood.tone, -3);
      keys = gain(tone, 1);
      // One quiet, dark reflection gives the keys a little space.
      const echo = ctx.createDelay();
      echo.delayTime.value = 0.41;
      keys.connect(echo);
      echo.connect(filter(gain(tone, 0.12), 'lowpass', 1250, -3));
      air = makeAtmosphere();
      if (opts.trackUrl) loadTrack(opts.trackUrl);
      else procedural = true;
    }

    function setEnabled(value) {
      if (disposed || enabled === Boolean(value)) return enabled;
      if (value) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return false;
        try {
          if (!ctx) ctx = new AudioContext();
          if (!master) init();
          clearTimeout(suspendTimer);
          mixMood(master.gain.value ? MOOD_FADE : 0);
          fade(master.gain, 0.95, 1);
          if (procedural) schedulePhrase();
          // Keep resume in the current call stack; if browser autoplay blocks initial playback,
          // stay armed and resume smoothly on the visitor's first interaction anywhere on the page.
          Promise.resolve(ctx.resume()).then(() => {
            if (disposed || !enabled || !ctx) return;
            if (ctx.state === 'running') detachUnlock();
            else attachUnlock();
          }).catch(() => {
            if (!disposed && enabled) attachUnlock();
          });
          if (ctx.state !== 'running') attachUnlock();
        } catch {
          dispose();
          return false;
        }
      } else {
        detachUnlock();
        clearTimeout(phraseTimer);
        fade(master.gain, 0, 0.5);
        suspendTimer = setTimeout(() => {
          if (!enabled && !disposed) ctx.suspend().catch(() => {});
        }, 550);
      }
      enabled = Boolean(value);
      opts.onChange?.(enabled);
      return enabled;
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      enabled = false;
      detachUnlock();
      clearTimeout(phraseTimer);
      clearTimeout(suspendTimer);
      clearTimeout(requestTimer);
      request?.abort();
      if (ctx) ctx.close().catch(() => {});
      ctx = master = tone = air = keys = null;
    }

    return {
      toggle: () => setEnabled(!enabled),
      setEnabled,
      isEnabled: () => enabled,
      setMood,
      playSwitchCue,
      dispose,
    };
  };
})();

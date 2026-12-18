import { assetUrl } from './asset.js';

const scores = {
  home: {
    bpm: 91, wave: 'triangle', bass: 'sine', rhythm: [0, 1.5, 2.5],
    chords: [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 65]],
    melodies: [
      [[0, 2], [1, 3], [2, 4], [3.5, 2]],
      [[.5, 1], [1.5, 2], [2.5, 3]],
      [[0, 4], [1.5, 3], [2.5, 2], [3.5, 1]],
      [[.5, 1], [1, 2], [2, 0], [3, 2]],
    ],
  },
  room: {
    bpm: 66, wave: 'sine', bass: 'sine', rhythm: [0, 2],
    chords: [[55, 59, 62, 66], [52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 60]],
    melodies: [
      [[0, 2], [1.5, 1], [3, 0]],
      [[0, 1], [2, 2]],
      [[.5, 2], [2, 4], [3, 3]],
      [[0, 2], [1.5, 1], [2.5, 0]],
    ],
  },
  job: {
    bpm: 96, wave: 'triangle', bass: 'triangle', rhythm: [0, 1, 2, 3],
    chords: [[60, 64, 67, 69], [57, 60, 64, 67], [53, 57, 60, 64], [55, 57, 62, 67]],
    melodies: [
      [[0, 0], [.75, 1], [1.5, 2], [2.5, 3], [3.25, 2]],
      [[0, 0], [1, 2], [1.75, 3], [2.5, 4]],
      [[.5, 2], [1, 3], [2.5, 1], [3, 3]],
      [[0, 4], [1, 3], [2, 2], [3.25, 0]],
    ],
  },
  business: {
    bpm: 105, wave: 'triangle', bass: 'sine', rhythm: [0, 1.75, 2.5, 3.5],
    chords: [[53, 57, 60, 62], [55, 58, 62, 65], [57, 60, 64, 67], [48, 52, 55, 58]],
    melodies: [
      [[0, 1], [.5, 2], [1.5, 3], [2, 4], [3, 3]],
      [[.5, 2], [1.25, 1], [2, 3], [3.5, 2]],
      [[0, 0], [.5, 2], [1.25, 3], [2.5, 4], [3.5, 3]],
      [[0, 2], [1.5, 3], [2, 1], [3.25, 2]],
    ],
  },
  hospital: {
    bpm: 59, wave: 'sine', bass: 'sine', rhythm: [0],
    chords: [[50, 54, 57, 61], [47, 50, 54, 57], [43, 47, 50, 54], [45, 49, 52, 57]],
    melodies: [
      [[0, 2], [2, 1]],
      [[1, 3], [2.5, 2]],
      [[0, 1], [2, 2]],
      [[.5, 3], [2.5, 2]],
    ],
  },
};

const mediaVolume = { title: .17, street: .085 };

const soundscapes = {
  room: { frequency: 190, width: .7, volume: .022 },
  job: { frequency: 720, width: .55, volume: .018 },
  business: { frequency: 395, width: .65, volume: .034 },
  hospital: { frequency: 115, width: .65, volume: .014 },
};

const cues = {
  success: ['sine', [[0, 74, .16, .08], [.085, 79, .20, .09]]],
  promotion: ['triangle', [[0, 67, .16, .08], [.09, 72, .16, .085], [.18, 76, .23, .09], [.31, 79, .38, .08]]],
  hire: ['triangle', [[0, 65, .15, .06], [.13, 69, .18, .07], [.27, 74, .29, .09]]],
  achievement: ['triangle', [[0, 72, .18, .10], [.12, 76, .2, .10], [.24, 79, .24, .11], [.40, 84, .48, .11],
    [.40, 76, .43, .055], [.40, 79, .43, .05]]],
  month: ['sine', [[0, 76, .24, .08], [.15, 74, .24, .06], [.31, 72, .4, .07]]],
};

function makeLoop(path) {
  const audio = new Audio(assetUrl(path));
  audio.loop = true;
  audio.preload = 'none';
  return audio;
}

function target(parameter, value, context, fade = .18) {
  parameter.cancelScheduledValues(context.currentTime);
  parameter.setTargetAtTime(value, context.currentTime, fade);
}

function tone(context, output, at, note, length, volume, wave, attack = .018) {
  const source = context.createOscillator();
  const envelope = context.createGain();
  source.type = wave;
  source.frequency.value = 440 * 2 ** ((note - 69) / 12);
  envelope.gain.setValueAtTime(.0001, at);
  envelope.gain.linearRampToValueAtTime(volume, at + attack);
  envelope.gain.exponentialRampToValueAtTime(.0001, at + length);
  source.connect(envelope).connect(output);
  source.start(at);
  source.stop(at + length + .015);
  source.onended = () => {
    source.disconnect();
    envelope.disconnect();
  };
}

function noiseLoop(context) {
  const frames = Math.round(context.sampleRate * 2.8);
  const buffer = context.createBuffer(1, frames, context.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 12345;
  let smoothed = 0;
  for (let i = 0; i < frames; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    smoothed = smoothed * .64 + (seed / 0x80000000 - 1) * .36;
    data[i] = smoothed * Math.min(1, i / 400, (frames - i - 1) / 400);
  }
  return buffer;
}

export class SceneAudio {
  constructor() {
    this.media = { title: makeLoop('sfx/theme.m4a'), street: makeLoop('sfx/street.m4a') };
    if (!this.media.title.canPlayType('audio/mp4; codecs="mp4a.40.2"')) {
      this.media.title.src = assetUrl('sfx/theme.ogg');
    }
    for (const [name, media] of Object.entries(this.media)) media.volume = mediaVolume[name];
    this.mediaEnabled = {};
  }

  unlock() {
    const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContext) return;
    if (!this.context) {
      try {
        this.context = new AudioContext();
        for (const [name, media] of Object.entries(this.media)) {
          const node = this.context.createMediaElementSource(media);
          const gain = this.context.createGain();
          media.volume = 1;
          gain.gain.value = mediaVolume[name];
          node.connect(gain).connect(this.context.destination);
        }
      } catch {
        // HTML audio remains available on versions without media element nodes.
      }
    }
    if (this.context?.state !== 'running') this.context?.resume().catch(() => {});
  }

  sync(scene, { music, sound, visible, blackout }, retryMedia = false) {
    const musicScene = visible && music ? scene : '';
    const ambience = visible && sound ? scene : '';
    if (!this.context) return;
    this.setScore(musicScene in scores ? musicScene : '');
    this.setSoundscape(ambience in soundscapes && !(ambience === 'room' && blackout) ? ambience : '');
    this.setMedia('title', musicScene === 'title', retryMedia);
    this.setMedia('street', ambience === 'home', retryMedia);
  }

  setMedia(name, enabled, retry) {
    const audio = this.media[name];
    if (!retry && this.mediaEnabled[name] === enabled) return;
    this.mediaEnabled[name] = enabled;
    if (enabled && audio.paused) audio.play().catch(() => {});
    if (!enabled && !audio.paused) audio.pause();
  }

  play(kind) {
    const recipe = cues[kind];
    const context = this.context;
    if (!recipe || !context || context.state !== 'running') return false;
    const now = context.currentTime;
    if (kind !== 'achievement' && now < this.achievementUntil) return true;
    if (kind === 'achievement') this.achievementUntil = now + .9;
    const [wave, notes] = recipe;
    for (const [offset, pitch, length, volume] of notes) {
      tone(context, context.destination, now + offset, pitch, length, volume, wave);
    }
    return true;
  }

  setScore(scene) {
    if (scene === this.activeScore) return;
    this.activeScore = scene;
    const context = this.context;
    clearInterval(this.timer);
    if (this.scoreBus) {
      const previous = this.scoreBus;
      target(previous.gain, 0, context, .1);
      setTimeout(() => previous.disconnect(), 450);
      this.scoreBus = null;
    }
    const score = scores[scene];
    if (!score) return;
    const output = context.createGain();
    output.gain.value = .0001;
    output.connect(context.destination);
    target(output.gain, 1, context, .3);
    this.scoreBus = output;

    let bar = 0;
    let at = context.currentTime + .03;
    const beat = 60 / score.bpm;
    const schedule = () => {
      if (context.state !== 'running') return;
      const now = context.currentTime;
      if (at > now + .22) return;
      at = Math.max(at, now + .02);
      this.scoreBar(scene, score, output, bar++, at, beat);
      at += beat * 4;
    };
    schedule();
    this.timer = setInterval(schedule, 125);
  }

  scoreBar(scene, score, output, bar, at, beat) {
    const context = this.context;
    const verse = Math.floor(bar / 4) % 4;
    const index = bar % score.chords.length;
    const chord = score.chords[index];
    const calm = scene === 'room' || scene === 'hospital';
    const glide = calm ? .10 : .018;

    for (const point of score.rhythm) {
      const low = chord[point ? 1 : 0] - 12;
      tone(context, output, at + point * beat, low, beat * (calm ? 1.9 : .92), calm ? .030 : .043, score.bass, glide);
    }
    for (const [offset, degree] of score.melodies[(index + verse) % score.melodies.length]) {
      if (verse === 2 && offset >= 3) continue;
      const pitch = chord[degree % chord.length] + 12 + 12 * Math.floor(degree / chord.length);
      tone(context, output, at + offset * beat, pitch, beat * (calm ? 1.13 : .56), calm ? .055 : .047, score.wave, glide);
    }
    for (const pitch of chord.slice(1, calm ? 4 : 3)) {
      tone(context, output, at + beat * .06, pitch, beat * 3.45, calm ? .016 : .010, 'sine', .20);
    }
    if (scene === 'business' || (scene === 'job' && verse % 2 === 0)) {
      for (const offset of [1, 3]) {
        tone(context, output, at + offset * beat, 35, .12, .017, 'triangle', .007);
      }
    }
  }

  setSoundscape(scene) {
    if (scene === this.activeSoundscape) return;
    this.activeSoundscape = scene;
    const context = this.context;
    if (this.soundscape) {
      const { source, gate, filter } = this.soundscape;
      target(gate.gain, 0, context, .08);
      source.stop(context.currentTime + .35);
      source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gate.disconnect();
      };
      this.soundscape = null;
    }
    const profile = soundscapes[scene];
    if (!profile) return;
    this.noise ??= noiseLoop(context);
    const source = context.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = profile.frequency;
    filter.Q.value = profile.width;
    const gate = context.createGain();
    gate.gain.value = 0;
    source.connect(filter).connect(gate).connect(context.destination);
    source.start();
    target(gate.gain, profile.volume, context);
    this.soundscape = { source, gate, filter };
  }
}

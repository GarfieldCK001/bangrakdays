function fadeAudio(param, value, context) {
  const now = context.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(value, now, .19);
}

export class WeatherAudio {
  start(sharedContext) {
    if (!this.context) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try {
        this.context = sharedContext ?? new Context();
        const context = this.context;
        const noise = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        this.noise = noise;
        this.level = context.createGain();
        this.level.gain.value = 0;
        this.level.connect(context.destination);
        const filter = context.createBiquadFilter();
        this.filter = filter;
        filter.type = 'bandpass';
        filter.frequency.value = 1550;
        filter.Q.value = .62;
        const rain = context.createBufferSource();
        rain.buffer = noise;
        rain.loop = true;
        rain.connect(filter).connect(this.level);
        rain.start();
      } catch {
        this.context = null;
        return;
      }
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
  }

  update(weather, blackout, audible, indoors = false) {
    const context = this.context;
    if (!context || !this.level) return;
    const key = weather + String(blackout) + String(audible) + String(indoors);
    if (key === this.previous) return;
    const lastWeather = this.weather;
    const lastBlackout = this.blackout;
    this.previous = key;
    this.weather = weather;
    this.blackout = blackout;
    const intensity = weather === 'storm' ? .14 : weather === 'rain' ? .095 : 0;
    fadeAudio(this.level.gain, audible ? intensity * (indoors ? .4 : 1) : 0, context);
    fadeAudio(this.filter.frequency, indoors ? 500 : 1550, context);
    if (!audible || context.state !== 'running') return;
    if (weather === 'storm' && lastWeather !== 'storm') this.pulse('thunder');
    if (blackout && !lastBlackout) this.pulse('outage');
    if (!blackout && lastBlackout) this.pulse('restore');
  }

  pulse(kind) {
    const context = this.context;
    const now = context.currentTime;
    const duration = kind === 'thunder' ? 1.8 : .26;
    const gain = context.createGain();
    gain.gain.setValueAtTime(.001, now);
    gain.gain.linearRampToValueAtTime(kind === 'thunder' ? .26 : .10, now + .035);
    gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    gain.connect(context.destination);
    let source;
    if (kind === 'thunder') {
      source = context.createBufferSource();
      source.buffer = this.noise;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 155;
      source.connect(filter).connect(gain);
    } else {
      source = context.createOscillator();
      source.type = 'triangle';
      source.frequency.setValueAtTime(kind === 'restore' ? 160 : 120, now);
      source.frequency.exponentialRampToValueAtTime(kind === 'restore' ? 330 : 45, now + .21);
      source.connect(gain);
    }
    source.start();
    source.stop(now + duration);
    source.onended = () => gain.disconnect();
  }
}

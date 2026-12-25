/** Every noise the telly makes, synthesised. Silent until it's turned up. */
class Sound {
  on = false;
  private context?: AudioContext;
  private out?: GainNode;

  /** Browsers only allow sound after a click, so this is called from one. */
  turn(on: boolean) {
    this.on = on;
    if (on && !this.context && typeof AudioContext !== "undefined") {
      this.context = new AudioContext();
      this.out = this.context.createGain();
      this.out.connect(this.context.destination);
    }
    if (this.out) this.out.gain.value = on ? 0.35 : 0;
    if (on) this.context?.resume();
  }

  private voice(
    type: OscillatorType,
    from: number,
    to: number,
    length: number,
    volume: number,
    filter?: number,
  ) {
    const { context, out } = this;
    if (!this.on || !context || !out) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    if (filter) {
      // A narrow band around the nose is what makes it a goose.
      const band = context.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = filter;
      band.Q.value = 2.5;
      oscillator.connect(band).connect(gain);
    } else oscillator.connect(gain);
    gain.connect(out);
    oscillator.start(now);
    oscillator.stop(now + length + 0.05);
  }

  honk() {
    this.voice("sawtooth", 330, 210, 0.32, 1, 950);
    this.voice("square", 165, 120, 0.3, 0.4, 700);
  }
  mutter() {
    this.voice("sawtooth", 210 + Math.random() * 90, 180, 0.11, 0.5, 850);
  }
  sing(frequency: number, length: number) {
    this.voice("sawtooth", frequency, frequency * 0.995, length, 0.9, 900);
    this.voice("triangle", frequency, frequency, length, 0.35);
  }
  bleep() {
    this.voice("sine", 1000, 1000, 0.7, 0.4);
  }
  ding() {
    this.voice("sine", 880, 880, 0.35, 0.5);
    this.voice("sine", 1320, 1320, 0.5, 0.3);
  }
  buzz() {
    this.voice("square", 110, 95, 0.4, 0.3);
  }
  thud() {
    this.voice("sine", 130, 40, 0.22, 1);
  }
  static() {
    const { context, out } = this;
    if (!this.on || !context || !out) return;
    const buffer = context.createBuffer(
      1,
      context.sampleRate * 0.3,
      context.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * 0.25 * (1 - i / data.length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(out);
    source.start();
  }
}

export { Sound };

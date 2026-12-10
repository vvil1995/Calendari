// Original soundtrack in 6/8. A celesta melody over alternating bass and arpeggios.
const melody = [
  [76,79,81,79,76,74], [72,76,79,0,77,76], [74,77,81,84,81,77], [79,77,74,0,72,74],
  [76,79,84,83,81,79], [77,81,84,0,86,84], [83,79,77,74,71,74], [72,76,79,84,0,0],
  [81,84,88,84,81,79], [77,81,86,84,81,77], [76,79,84,79,76,72], [74,77,81,77,74,71],
  [72,76,79,84,79,76], [77,81,84,81,77,74], [71,74,77,79,83,86], [84,79,76,72,0,0],
];
const bass = [48,48,50,43,48,53,43,48,45,53,48,50,48,53,43,48];
const motifs = {
  ball: [[86,.06]],
  hulk: [[67,.1],[72,.1],[76,.1],[84,.28]],
  caught: [[65,.12],[59,.12],[53,.28]],
  lost: [[65,.15],[62,.15],[59,.15],[52,.34]],
  level: [[72,.12],[76,.12],[79,.12],[84,.31]],
  win: [[72,.13],[76,.13],[79,.13],[84,.21],[88,.19],[91,.42]],
  tick: [[64,.08]],
  go: [[79,.19]],
};

export class AudioGame {
  constructor(enabled) {
    this.enabled = enabled;
    this.notes = 0;
  }
  async unlock() {
    if (!this.enabled) return;
    try {
      if (!this.context) {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        if (!AudioContext) return;
        this.context = new AudioContext();
        this.music = this.context.createGain();
        this.music.gain.value = 0;
        this.music.connect(this.context.destination);
      }
      await this.context.resume();
    } catch {
      // The game can continue if the browser blocks audio.
    }
  }
  tone(note, at, duration, volume, target, type = 'sine') {
    if (!note) return;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(target);
    oscillator.start(at);
    oscillator.stop(at + duration);
  }
  effect(kind) {
    if (!this.enabled || this.context?.state !== 'running') return;
    let at = this.context.currentTime;
    for (const [note, duration] of motifs[kind] ?? []) {
      this.tone(note, at, duration, kind === 'ball' ? .035 : .105, this.context.destination, 'triangle');
      at += duration * .85;
    }
  }
  update(playing) {
    if (this.context?.state !== 'running') return;
    const now = this.context.currentTime;
    const active = this.enabled && playing;
    if (active !== this.active) {
      this.active = active;
      this.music.gain.setTargetAtTime(active ? 1 : 0, now, .025);
      this.next = now;
    }
    if (!active) return;
    while (this.next < now + .13) {
      const phrase = Math.floor(this.notes / 6) % melody.length;
      const beat = this.notes++ % 6;
      this.tone(melody[phrase][beat], this.next, .32, .048, this.music, 'triangle');
      if (beat % 3 === 0) this.tone(bass[phrase]+(beat ? 7 : 0), this.next, .41, .033, this.music);
      if (beat % 3 === 2) this.tone(bass[phrase]+19, this.next, .29, .017, this.music);
      this.next += .245;
    }
  }
}

class AmbientMusic {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private isPlaying = false;

  start() {
    if (this.isPlaying) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.osc = this.ctx.createOscillator();
      this.gain = this.ctx.createGain();

      this.osc.type = "sine";
      this.osc.frequency.setValueAtTime(100, this.ctx.currentTime); // low soothing hum
      // Add subtle frequency wobble
      this.osc.frequency.linearRampToValueAtTime(105, this.ctx.currentTime + 4);
      this.osc.frequency.linearRampToValueAtTime(95, this.ctx.currentTime + 8);
      
      this.gain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 3); // Very soft
      
      this.osc.connect(this.gain);
      this.gain.connect(this.ctx.destination);
      
      this.osc.start();
      this.isPlaying = true;
    } catch (e) {
      console.warn("AudioContext not supported or failed to start", e);
    }
  }

  stop() {
    if (!this.isPlaying) return;
    if (this.gain && this.ctx) {
      this.gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2);
      setTimeout(() => {
        this.osc?.stop();
        this.ctx?.close();
        this.isPlaying = false;
      }, 2000);
    }
  }
}

export const ambientMusic = new AmbientMusic();

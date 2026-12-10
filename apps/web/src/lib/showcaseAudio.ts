/**
 * Lightweight Web Audio API tactile sound synthesizer for Nestara 3D experiences.
 * Never loads external audio files; gracefully no-ops when muted or unavailable.
 */

class ShowcaseAudioEngine {
  private ctx: AudioContext | null = null
  private enabled = false

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !this.enabled) return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next
    if (next) {
      this.ensureContext()
      this.playToggle(true)
    }
    return this.enabled
  }

  public playToggle(active = true): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(active ? 520 : 380, now)
    osc.frequency.exponentialRampToValueAtTime(active ? 840 : 240, now + 0.06)
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.075)
  }

  public playHoverTick(pitchOffset = 0): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    const base = 440 + pitchOffset * 28
    osc.frequency.setValueAtTime(base, now)
    osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.035)
    gain.gain.setValueAtTime(0.045, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.045)
  }

  public playSelectWhoosh(): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Soft filtered noise sweep
    const bufferSize = Math.floor(ctx.sampleRate * 0.22)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(240, now)
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.18)
    filter.Q.value = 1.4

    const noiseGain = ctx.createGain()
    noiseGain.gain.setValueAtTime(0.06, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21)

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ctx.destination)
    noise.start(now)

    // Subtle harmonic chime
    const osc = ctx.createOscillator()
    const oscGain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(523.25, now + 0.04)
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.19)
    oscGain.gain.setValueAtTime(0.001, now)
    oscGain.gain.linearRampToValueAtTime(0.055, now + 0.06)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
    osc.connect(oscGain)
    oscGain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.26)
  }

  public playBuildStage(stageIndex: number): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Warm architectural sub-thud
    const sub = ctx.createOscillator()
    const subGain = ctx.createGain()
    sub.type = 'sine'
    sub.frequency.setValueAtTime(115 + stageIndex * 18, now)
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.16)
    subGain.gain.setValueAtTime(0.11, now)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
    sub.connect(subGain)
    subGain.connect(ctx.destination)
    sub.start(now)
    sub.stop(now + 0.19)

    // Crisp glass/steel lock-in harmonic
    const notes = [330, 392, 493.88, 659.25]
    const chime = ctx.createOscillator()
    const chimeGain = ctx.createGain()
    chime.type = 'triangle'
    chime.frequency.setValueAtTime(notes[stageIndex % notes.length], now + 0.02)
    chimeGain.gain.setValueAtTime(0.05, now + 0.02)
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
    chime.connect(chimeGain)
    chimeGain.connect(ctx.destination)
    chime.start(now + 0.02)
    chime.stop(now + 0.17)
  }
}

export const showcaseAudio = new ShowcaseAudioEngine()

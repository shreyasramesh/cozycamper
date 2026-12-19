// Small procedural soundscape. All nodes are created after a user gesture.
export class Soundscape {
  ctx?: AudioContext
  out?: GainNode
  layers: GainNode[] = []
  motor?: OscillatorNode
  next = 0
  set(on: boolean) {
    if (!window.AudioContext) return
    if (on && !this.ctx) {
      const ac = (this.ctx = new AudioContext())
      const out = (this.out = ac.createGain())
      out.gain.value = 0
      out.connect(ac.destination)
      const buffer = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      for (const f of [485, 130, 5700, 1780]) {
        const src = ac.createBufferSource()
        src.buffer = buffer
        src.loop = true
        const filter = ac.createBiquadFilter()
        filter.type = 'bandpass'
        filter.frequency.value = f
        filter.Q.value = 0.78
        const g = ac.createGain()
        g.gain.value = 0
        src.connect(filter).connect(g).connect(out)
        src.start(0, Math.random())
        this.layers.push(g)
      }
      this.motor = ac.createOscillator()
      this.motor.type = 'triangle'
      const v = ac.createGain()
      v.gain.value = 0
      this.motor.connect(v).connect(out)
      this.motor.start()
      this.layers.push(v)
    }
    if (this.ctx) {
      if (on) void this.ctx.resume()
      this.out!.gain.setTargetAtTime(on ? 0.48 : 0, this.ctx.currentTime, 0.08)
    }
  }
  tone(freq: number, end: number, len = 0.12, vol = 0.16) {
    const c = this.ctx
    if (!c) return
    const o = c.createOscillator(),
      g = c.createGain()
    o.connect(g).connect(this.out!)
    o.frequency.value = freq
    o.frequency.exponentialRampToValueAtTime(end, c.currentTime + len)
    g.gain.setValueAtTime(vol, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + len)
    o.start()
    o.stop(c.currentTime + len)
  }
  update(speed: number, stage: string, fire: boolean, active: boolean, walk: boolean) {
    if (!this.ctx) return
    const t = this.ctx.currentTime,
      v = Math.abs(speed)
    const cooking = stage === 'fry' || stage === 'brewed'
    const n = [
      0.083 + Math.sin(t * 0.78) * 0.029,
      v * 0.026,
      cooking ? 0.074 : fire ? 0.025 : 0,
      fire ? 0.043 : 0.002,
      stage === 'drive' && !walk ? 0.034 + v * 0.008 : 0,
    ]
    this.layers.forEach((g, i) => g.gain.setTargetAtTime(active ? n[i] : 0, t, 0.13))
    this.motor!.frequency.setTargetAtTime(44 + v * 5.3 + Math.sin(27 * t) * 1.5, t, 0.1)
    if (active && t > this.next) {
      if (fire || cooking) {
        this.tone(620 + Math.random() * 880, 142, 0.045, 0.065)
        this.next = t + 0.037 + Math.random() * 0.27
      } else if (walk && v) {
        this.tone(125, 44, 0.145, 0.136)
        this.next = t + 0.387
      } else if (stage === 'stars' || stage === 'bed') {
        this.tone(3210, 3490, 0.212, 0.016)
        this.next = t + 0.27
      } else {
        this.tone(2182 + Math.random() * 420, 1566, 0.31, 0.027)
        this.next = t + 4 + Math.random() * 9
      }
    }
  }
}

import { MusicTrack } from '../music/playlistData';
import { SceneId } from '../game/types';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterMusicGain: GainNode | null = null;
  private masterAmbientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private localAudioEl: HTMLAudioElement | null = null;
  private ambientNodes: AudioNode[] = [];
  private isMusicPlaying = false;
  private currentTrack: MusicTrack | null = null;
  private musicVolume = 0.65;
  private ambientVolume = 0.45;
  private musicEnabled = true;
  private ambientEnabled = true;
  private duckFactor = 1.0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterMusicGain = this.ctx.createGain();
      this.masterAmbientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterMusicGain.gain.value = this.musicEnabled ? this.musicVolume * this.duckFactor : 0;
      this.masterAmbientGain.gain.value = this.ambientEnabled ? this.ambientVolume * 0.28 : 0;
      this.sfxGain.gain.value = 0.55;

      this.masterMusicGain.connect(this.ctx.destination);
      this.masterAmbientGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setSettings(opts: {
    musicEnabled: boolean;
    ambientEnabled: boolean;
    musicVolume: number;
    ambientVolume: number;
    duckFactor?: number;
  }) {
    this.musicEnabled = opts.musicEnabled;
    this.ambientEnabled = opts.ambientEnabled;
    this.musicVolume = opts.musicVolume;
    this.ambientVolume = opts.ambientVolume;
    if (typeof opts.duckFactor === 'number') {
      this.duckFactor = opts.duckFactor;
    }

    const targetMusic = this.musicEnabled ? this.musicVolume * this.duckFactor : 0;
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(targetMusic, this.ctx.currentTime, 0.18);
    }
    if (this.masterAmbientGain && this.ctx) {
      const targetAmb = this.ambientEnabled ? this.ambientVolume * 0.25 : 0;
      this.masterAmbientGain.gain.setTargetAtTime(targetAmb, this.ctx.currentTime, 0.25);
    }
    if (this.localAudioEl) {
      this.localAudioEl.volume = Math.max(0, Math.min(1, targetMusic));
    }
  }

  public startTrack(track: MusicTrack, seekSec = 0) {
    this.stopTrackInternal();
    this.currentTrack = track;
    this.isMusicPlaying = true;
    const ctx = this.ensureContext();

    if (track.isLocalUpload && track.localObjectUrl) {
      const el = new Audio(track.localObjectUrl);
      el.currentTime = seekSec;
      el.volume = this.musicEnabled ? this.musicVolume * this.duckFactor : 0;
      void el.play().catch(() => {});
      this.localAudioEl = el;
      return;
    }

    if (!ctx || !this.masterMusicGain) return;
    const { tempoBpm, keyNotes, style } = track.synthProfile;
    const stepMs = Math.max(240, Math.round((60 / tempoBpm / 2) * 1000));
    this.stepIndex = 0;

    const triggerNote = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.masterMusicGain) return;
      const now = this.ctx.currentTime;
      const rootIdx = this.stepIndex % keyNotes.length;
      const note = keyNotes[rootIdx] + (this.stepIndex % 8 === 7 ? 12 : 0);
      const freq = midiToFreq(note);

      if (style === 'acoustic-guitar') {
        // Warm plucked acoustic guitar harmonic
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        osc.type = 'triangle';
        sub.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        sub.frequency.setValueAtTime(freq * 0.5, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(420, now + 0.9);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterMusicGain);
        osc.start(now);
        sub.start(now);
        osc.stop(now + 1.2);
        sub.stop(now + 1.2);
      } else if (style === 'ambient-pad') {
        if (this.stepIndex % 2 === 0) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.11, now + 0.45);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
          osc.connect(gain);
          gain.connect(this.masterMusicGain);
          osc.start(now);
          osc.stop(now + 2.45);
        }
      } else if (style === 'upbeat-groove') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = this.stepIndex % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(this.masterMusicGain);
        osc.start(now);
        osc.stop(now + 0.6);
      } else {
        // Soft romantic piano
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.16, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        osc.connect(gain);
        gain.connect(this.masterMusicGain);
        osc.start(now);
        osc.stop(now + 1.45);
      }

      this.stepIndex += 1;
    };

    triggerNote();
    this.stepTimer = window.setInterval(triggerNote, stepMs);
  }

  public pauseTrack() {
    this.isMusicPlaying = false;
    if (this.stepTimer !== null) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.localAudioEl) {
      this.localAudioEl.pause();
    }
  }

  private stopTrackInternal() {
    this.pauseTrack();
    if (this.localAudioEl) {
      this.localAudioEl.src = '';
      this.localAudioEl = null;
    }
  }

  public setSceneAmbience(sceneId: SceneId) {
    for (const n of this.ambientNodes) {
      try {
        (n as OscillatorNode).stop?.();
        n.disconnect();
      } catch {
        // ignore already stopped
      }
    }
    this.ambientNodes = [];

    if (!this.ctx || !this.masterAmbientGain) return;
    // Soft warm drone / breeze texture depending on scene
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const baseFreq =
      sceneId === 'bengaluru-drive' || sceneId === 'heart-game'
        ? 98
        : sceneId === 'aurora' || sceneId === 'viewpoint'
        ? 130.81
        : 110;
    osc.frequency.value = baseFreq;
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    gain.gain.value = 0.08;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterAmbientGain);
    osc.start();
    this.ambientNodes.push(osc, filter, gain);
  }

  public playHeartCollect(isGolden: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = isGolden ? [659.25, 880, 1174.66] : [587.33, 880];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.001, now + idx * 0.055);
      gain.gain.linearRampToValueAtTime(0.22, now + idx * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.38);
    });
  }

  public playShootingStarChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.07);
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.16, now + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.85);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.9);
    });
  }

  public playPhoneRing() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [698.46, 880].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.26);
    });
  }

  public dispose() {
    this.stopTrackInternal();
    for (const n of this.ambientNodes) {
      try {
        (n as OscillatorNode).stop?.();
        n.disconnect();
      } catch {
        // ignore
      }
    }
    this.ambientNodes = [];
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

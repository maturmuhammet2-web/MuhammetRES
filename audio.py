"""audio.py — Procedural sound effects & ambient bed for the 20s stick-figure penalty animation.
Generates audio.wav (48 kHz stereo PCM16) using numpy + wave.
"""
import os
import wave
import numpy as np

SR = 48000
DUR = 20.0
N = int(SR * DUR)
t = np.arange(N, dtype=np.float32) / SR
rng = np.random.default_rng(42)


def add_stereo(mix, start_s, sig_l, sig_r=None, gain=1.0):
    if sig_r is None:
        sig_r = sig_l
    i0 = int(start_s * SR)
    if i0 >= N:
        return
    length = min(len(sig_l), N - i0)
    if length <= 0:
        return
    if i0 < 0:
        off = -i0
        if off >= len(sig_l):
            return
        sig_l = sig_l[off:]
        sig_r = sig_r[off:]
        i0 = 0
        length = min(len(sig_l), N)
    mix[i0:i0 + length, 0] += sig_l[:length] * gain
    mix[i0:i0 + length, 1] += sig_r[:length] * gain


def moving_avg(x, k):
    if k <= 1:
        return x
    return np.convolve(x, np.ones(k, dtype=np.float32) / k, mode="same")


def band_noise(dur, low_cut_k=4, high_cut_k=60):
    n = int(dur * SR)
    x = rng.standard_normal(n).astype(np.float32)
    lp = moving_avg(x, low_cut_k)
    hp = lp - moving_avg(lp, high_cut_k)
    mx = np.max(np.abs(hp)) + 1e-6
    return hp / mx


def thump(f0, f1, dur, decay=18.0):
    n = int(dur * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    freq = f0 * (f1 / max(f0, 1e-3)) ** (lt / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-lt * decay)


def heartbeat(gain=0.9):
    # lub-dub
    lub = thump(105, 42, 0.16, decay=20.0)
    dub = thump(88, 38, 0.13, decay=24.0) * 0.72
    gap = np.zeros(int(0.14 * SR), dtype=np.float32)
    return np.concatenate([lub, gap, dub]) * gain


def footstep(gain=0.28):
    n = int(0.08 * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    nz = band_noise(0.08, 6, 40) * np.exp(-lt * 45.0)
    bd = thump(140, 55, 0.08, decay=40.0) * 0.5
    return (nz + bd) * gain


def whistle_short(f=2900, dur=0.18, gain=0.16):
    n = int(dur * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    trill = 1.0 + 0.045 * np.sin(2 * np.pi * 28 * lt)
    phase = 2 * np.pi * np.cumsum(f * trill) / SR
    env = np.minimum(1.0, lt / 0.015) * np.minimum(1.0, (dur - lt) / 0.04)
    return np.sin(phase) * env * gain


def slide_whistle(f0, f1, dur, gain=0.24):
    n = int(dur * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    freq = f0 + (f1 - f0) * (lt / dur) ** 0.85
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * lt / dur) ** 0.35
    return np.sin(phase) * env * gain


def build_audio(out_path):
    mix = np.zeros((N, 2), dtype=np.float32)

    # 1) Subtle stadium crowd murmur throughout (warm background)
    murmur_l = band_noise(DUR, 18, 120) * 0.055
    murmur_r = band_noise(DUR, 18, 120) * 0.055
    swell = 0.75 + 0.25 * np.sin(2 * np.pi * 0.22 * t)
    # Quiet down slightly during slow-mo (11-14)
    slow_dip = np.ones(N, dtype=np.float32)
    m_sl = (t >= 11.2) & (t < 13.8)
    slow_dip[m_sl] = 0.35
    mix[:, 0] += murmur_l * swell * slow_dip
    mix[:, 1] += murmur_r * swell * slow_dip

    # 2) Scene 0-3s: ball placement thump at 1.45s + soft tension pulse
    add_stereo(mix, 1.45, thump(150, 48, 0.22, decay=18.0), gain=0.55)
    add_stereo(mix, 0.15, whistle_short(2800, 0.16, gain=0.10))

    # 3) Scene 3-7s: goalkeeper playful dance boings/claps
    dance_beats = [3.2, 3.65, 4.1, 4.55, 5.0, 5.45, 5.9]
    for i, bt in enumerate(dance_beats):
        f0 = 260 if i % 2 == 0 else 330
        f1 = 420 if i % 2 == 0 else 220
        boing = thump(f0, f1, 0.18, decay=14.0) * 0.18
        clap = band_noise(0.06, 2, 18) * np.exp(-np.arange(int(0.06 * SR)) / SR * 55.0) * 0.12
        add_stereo(mix, bt, boing + np.pad(clap, (0, len(boing) - len(clap))))
    # Narrow-eyes tension drone at 6.0-7.0s
    d_n = int(1.2 * SR)
    dt = np.arange(d_n, dtype=np.float32) / SR
    drone = (np.sin(2 * np.pi * 65 * dt) + 0.5 * np.sin(2 * np.pi * 97.5 * dt)) * np.sin(np.pi * dt / 1.2)
    add_stereo(mix, 5.9, drone, gain=0.14)

    # 4) Scene 7-11s: accelerating heartbeat + running footsteps
    hb_times = [7.1, 7.95, 8.68, 9.30, 9.82, 10.25, 10.62, 10.95]
    for i, ht in enumerate(hb_times):
        g = 0.42 + 0.065 * i
        add_stereo(mix, ht, heartbeat(g))
    # Footsteps during run-up (8.2 -> 11.2)
    step_t = 8.2
    dt_step = 0.34
    while step_t < 11.15:
        add_stereo(mix, step_t, footstep(0.24 + 0.02 * (step_t - 8.2)))
        dt_step = max(0.16, dt_step * 0.90)
        step_t += dt_step

    # 5) Scene 11-14s: slow-motion windup, HUGE kick impact at 12.25s, echoing boom
    # Rising whoosh before kick
    rw_n = int(0.95 * SR)
    rwt = np.arange(rw_n, dtype=np.float32) / SR
    rw_env = (rwt / 0.95) ** 2.2
    rw_l = band_noise(0.95, 3, 28) * rw_env * 0.35
    rw_r = band_noise(0.95, 3, 28) * rw_env * 0.35
    add_stereo(mix, 11.30, rw_l, rw_r)

    # Kick impact!
    kick_sub = thump(130, 34, 0.65, decay=6.5) * 1.15
    kick_slap = band_noise(0.14, 1, 14) * np.exp(-np.arange(int(0.14 * SR)) / SR * 38.0) * 0.85
    kick_crack = thump(520, 120, 0.09, decay=35.0) * 0.45
    kick = kick_sub.copy()
    kick[:len(kick_slap)] += kick_slap
    kick[:len(kick_crack)] += kick_crack
    add_stereo(mix, 12.25, kick, gain=0.92)

    # Slow-mo tail echo
    add_stereo(mix, 12.60, thump(95, 36, 0.9, decay=4.5), gain=0.30)

    # 6) Scene 14-17s: FIREBALL roar + net impact + MASSIVE crowd cheer ("GOL!")
    fb_n = int(2.2 * SR)
    fbt = np.arange(fb_n, dtype=np.float32) / SR
    fb_env = np.minimum(1.0, fbt / 0.12) * np.exp(-np.maximum(0.0, fbt - 0.5) * 1.8)
    fb_l = band_noise(2.2, 4, 42) * fb_env * 0.48
    fb_r = band_noise(2.2, 4, 42) * fb_env * 0.48
    add_stereo(mix, 13.75, fb_l, fb_r)

    # Net slam + goal post thud at 14.35s
    add_stereo(mix, 14.35, thump(120, 40, 0.35, decay=10.0), gain=0.65)
    net_swish = band_noise(0.45, 2, 16) * np.exp(-np.arange(int(0.45 * SR)) / SR * 7.0)
    add_stereo(mix, 14.38, net_swish, gain=0.45)

    # Crowd cheer swell (14.4 -> 18.0s)
    ch_dur = 3.8
    ch_n = int(ch_dur * SR)
    cht = np.arange(ch_n, dtype=np.float32) / SR
    ch_env = np.minimum(1.0, cht / 0.28) * np.exp(-np.maximum(0.0, cht - 1.6) * 0.95)
    ch_l = (band_noise(ch_dur, 3, 24) * 0.6 + band_noise(ch_dur, 10, 60) * 0.4) * ch_env
    ch_r = (band_noise(ch_dur, 3, 24) * 0.6 + band_noise(ch_dur, 10, 60) * 0.4) * ch_env
    # Uplifting major chord horn/synth pad behind cheer
    chord = (
        np.sin(2 * np.pi * 261.63 * cht) * 0.4 +
        np.sin(2 * np.pi * 329.63 * cht) * 0.3 +
        np.sin(2 * np.pi * 392.00 * cht) * 0.3 +
        np.sin(2 * np.pi * 523.25 * cht) * 0.22
    ) * ch_env * 0.16
    add_stereo(mix, 14.42, ch_l * 0.42 + chord, ch_r * 0.42 + chord)
    # Referee goal whistle
    add_stereo(mix, 14.48, whistle_short(2950, 0.38, gain=0.14))

    # 7) Scene 17-20s: knee slide hiss, trip whistle, comical bonk & roll
    sl_n = int(1.1 * SR)
    slt = np.arange(sl_n, dtype=np.float32) / SR
    sl_env = np.minimum(1.0, slt / 0.08) * np.exp(-slt * 1.4)
    add_stereo(mix, 17.05, band_noise(1.1, 2, 18) * sl_env, gain=0.28)

    # Trip!
    add_stereo(mix, 18.18, slide_whistle(920, 260, 0.42, gain=0.26))
    add_stereo(mix, 18.55, thump(210, 68, 0.18, decay=18.0), gain=0.58)  # bonk!
    add_stereo(mix, 18.92, thump(150, 58, 0.16, decay=20.0), gain=0.40)  # roll 1
    add_stereo(mix, 19.28, thump(120, 48, 0.15, decay=22.0), gain=0.32)  # roll 2

    # Soft crowd "awww" dip
    aw_dur = 0.9
    awt = np.arange(int(aw_dur * SR), dtype=np.float32) / SR
    aw_env = np.sin(np.pi * awt / aw_dur)
    add_stereo(mix, 18.70, band_noise(aw_dur, 12, 70) * aw_env, gain=0.24)

    # Final soft fade-out in last 0.25s
    fade_n = int(0.25 * SR)
    mix[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)[:, None]

    # Peak normalize to -1.5 dBFS
    peak = np.max(np.abs(mix)) + 1e-6
    mix = mix / peak * 0.84

    pcm = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"OK audio saved: {out_path} ({DUR:.1f}s, {SR}Hz stereo)")


if __name__ == "__main__":
    os.makedirs(os.path.dirname(os.path.abspath(__file__)), exist_ok=True)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "audio.wav")
    build_audio(out)

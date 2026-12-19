#!/usr/bin/env python3
"""SIEGE 전투·보스 음악 (오리지널 작곡) → MIDI → FluidSynth(FluidR3_GM, MIT) → 반복용 OGG.

python3 compose.py OUTDIR
  OUTDIR/march.ogg  : 전투 (150 BPM, D단조, 팀파니·금관·현 오스티나토)
  OUTDIR/siege.ogg  : 보스 (140 BPM, C단조/프리지안, 저음 금관·합창·타이코)
타이틀 음악(opening)은 건드리지 않는다.
"""
import os, random, subprocess, sys, wave
import numpy as np
import mido

SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SR = 32000
PPQ = 480

# 채널: (프로그램, 볼륨CC7, 팬CC10, 리버브CC91)
INSTR = {
    'cello':    (42, 104, 84, 56),
    'bass':     (43, 112, 92, 50),
    'trem':     (44, 84, 40, 80),
    'strings':  (48, 92, 52, 84),
    'horns':    (60, 112, 50, 74),
    'trumpet':  (56, 100, 76, 66),
    'trombone': (57, 104, 82, 60),
    'tuba':     (58, 100, 88, 54),
    'timp':     (47, 118, 60, 62),
    'drums':    (0, 100, 66, 46),   # 채널 10 (GM 타악기)
    'taiko':    (116, 120, 64, 52),
    'choir':    (52, 92, 64, 96),
}
CH = {'cello': 0, 'bass': 1, 'trem': 2, 'strings': 3, 'horns': 4, 'trumpet': 5, 'trombone': 6, 'tuba': 7,
      'timp': 8, 'drums': 9, 'taiko': 10, 'choir': 11}
NOTE = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}


def n(name):
    """'D4' → 62, 'Bb2' → 46"""
    p, o = (name[:2], name[2:]) if len(name) > 2 and name[1] == 'b' else (name[:1], name[1:])
    return 12 * (int(o) + 1) + NOTE[p]


class Score:
    def __init__(self, bpm, bars, seed):
        self.bpm, self.bars, self.ev = bpm, bars, []
        self.rnd = random.Random(seed)

    def note(self, inst, beat, dur, pitch, vel, human=True):
        if isinstance(pitch, str):
            pitch = n(pitch)
        j = self.rnd.uniform(-.018, .018) if human else 0
        v = max(1, min(127, int(vel + (self.rnd.randint(-5, 5) if human else 0))))
        self.ev.append((inst, max(0, beat + j), max(.05, dur), pitch, v))

    def chord(self, inst, beat, dur, pitches, vel, human=True):
        for p in pitches:
            self.note(inst, beat, dur, p, vel, human)

    def midi(self, path, loops=2):
        mid = mido.MidiFile(ticks_per_beat=PPQ)
        loop_beats = self.bars * 4
        meta = mido.MidiTrack(); mid.tracks.append(meta)
        meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm), time=0))
        for inst, ch in CH.items():
            prog, vol, pan, rev = INSTR[inst]
            tr = mido.MidiTrack(); mid.tracks.append(tr)
            msgs = [(0, 0, mido.Message('control_change', channel=ch, control=c, value=v)) for c, v in ((7, vol), (10, pan), (91, rev), (93, 0))]
            if ch == 9:
                msgs.append((0, 1, mido.Message('program_change', channel=ch, program=0)))
            else:
                msgs.append((0, 1, mido.Message('program_change', channel=ch, program=prog)))
            for k in range(loops):
                for (i, b, d, p, v) in self.ev:
                    if i != inst:
                        continue
                    on = int(round((b + k * loop_beats) * PPQ)); off = int(round((b + d + k * loop_beats) * PPQ))
                    msgs.append((on, 3, mido.Message('note_on', channel=ch, note=p, velocity=v)))
                    msgs.append((off, 2, mido.Message('note_off', channel=ch, note=p, velocity=0)))
            msgs.sort(key=lambda x: (x[0], x[1]))
            t = 0
            for (at, _, msg) in msgs:
                msg.time = at - t; t = at; tr.append(msg)
        mid.save(path)
        return loop_beats * 60.0 / self.bpm


def triad(root, kind, octave):
    r = n(root + str(octave))
    third = 3 if kind == 'm' else 4
    return [r, r + third, r + 7]


# ----------------------------------------------------------------------------------
def battle():
    """전투: 150 BPM D단조. A 오스티나토 → B 호른 선율 → C 트럼펫 절정 → D 저음 금관·스네어 고조 → 처음으로."""
    s = Score(150, 32, 11)
    prog = (['D:m', 'D:m', 'Bb:M', 'C:M', 'D:m', 'D:m', 'Bb:M', 'A:M'] +
            ['D:m', 'Bb:M', 'F:M', 'C:M', 'D:m', 'Bb:M', 'G:m', 'A:M'] +
            ['Bb:M', 'C:M', 'D:m', 'D:m', 'Bb:M', 'C:M', 'A:M', 'A:M'] +
            ['G:m', 'G:m', 'D:m', 'D:m', 'Eb:M', 'Eb:M', 'A:M', 'A:M'])
    low = {'D': 'D3', 'Bb': 'Bb2', 'C': 'C3', 'A': 'A2', 'F': 'F3', 'G': 'G2', 'Eb': 'Eb3'}
    acc = [112, 66, 72, 108, 66, 72, 106, 78]             # 3+3+2
    for bar, ch in enumerate(prog):
        root, kind = ch.split(':'); b0 = bar * 4; sec = bar // 8
        r = n(low[root])
        # 첼로 오스티나토 (8분음표, 3+3+2 강세)
        pat = [0, 0, 12, 0, 0, 12, 7, 12]
        for i, iv in enumerate(pat):
            v = acc[i] - (14 if sec == 1 else 0) + (8 if sec == 2 else 0) + (bar - 28) * 3 * (bar >= 28)
            s.note('cello', b0 + i * .5, .42, r + iv, v)
        # 콘트라베이스: 3+3+2 묶음 따라
        for (bt, d) in ((0, 1.45), (1.5, 1.45), (3, .95)):
            s.note('bass', b0 + bt, d, r - 12, 104 if bt == 0 else 88)
        # 지속 현 (B~D, A 후반)
        if bar >= 4:
            tri = triad(root, kind, 4)
            s.chord('strings', b0, 3.95, tri, 70 if sec == 0 else 82 if sec < 3 else 76)
        # 트레몰로 바이올린 (C, D 후반)
        if sec == 2 or bar >= 28:
            s.chord('trem', b0, 3.95, [p + 12 for p in triad(root, kind, 4)], 84 if sec == 2 else 70 + (bar - 28) * 10)
        # 저음 금관 찌르기 (A, C) / 길게 (D)
        tb = [p for p in triad(root, kind, 3)]
        if sec in (0, 2):
            for (bt, d, v) in ((0, .7, 108), (1.5, .45, 92), (3, .45, 98)):
                s.chord('trombone', b0 + bt, d, tb, v); s.note('tuba', b0 + bt, d, r - 12 if r - 12 >= 33 else r, v)
        elif sec == 3:
            s.chord('trombone', b0, 3.9, tb, 84 + (bar - 24) * 5); s.note('tuba', b0, 3.9, r - 12 if r - 12 >= 33 else r, 92)
        # 팀파니: 마디 첫 박 + 짝수 마디 끝 당김
        tr_ = n('D2') if root in ('D', 'Bb', 'G', 'Eb') else n('A1')
        s.note('timp', b0, 1.0, tr_, 112)
        if bar % 2 == 1:
            s.note('timp', b0 + 3, .5, tr_, 92); s.note('timp', b0 + 3.5, .5, tr_, 104)
        # 타이코 3+3+2
        if not (24 <= bar < 28):
            for (bt, v) in ((0, 118), (1.5, 96), (3, 108)):
                s.note('taiko', b0 + bt, .5, 60, v - (16 if sec == 1 else 0))
            if sec == 2:
                for bt in (2.5, 2.75, 3.5, 3.75):
                    s.note('taiko', b0 + bt, .25, 60, 84)
        else:
            s.note('taiko', b0, .5, 60, 110)
        # 합창 (C 구간 + 마지막 4마디)
        if sec == 2 or bar >= 28:
            s.chord('choir', b0, 3.95, triad(root, kind, 4), 76)
    # B: 호른 선율 (9~16마디)
    mel_b = [(8, 0, 1.5, 'D4'), (8, 1.5, .5, 'E4'), (8, 2, 2, 'F4'),
             (9, 0, 1, 'G4'), (9, 1, 1, 'F4'), (9, 2, 1, 'E4'), (9, 3, 1, 'D4'),
             (10, 0, 3, 'C4'), (10, 3, 1, 'F4'), (11, 0, 4, 'E4'),
             (12, 0, 1.5, 'D4'), (12, 1.5, .5, 'E4'), (12, 2, 1, 'F4'), (12, 3, 1, 'A4'),
             (13, 0, 2, 'Bb4'), (13, 2, 1, 'A4'), (13, 3, 1, 'G4'),
             (14, 0, 1, 'G4'), (14, 1, 1, 'Bb4'), (14, 2, 1, 'A4'), (14, 3, 1, 'G4'), (15, 0, 4, 'A4')]
    for (bar, bt, d, p) in mel_b:
        s.note('horns', bar * 4 + bt, d * .96, p, 104)
    # C: 트럼펫 절정 + 호른 아래 옥타브 (17~24마디)
    mel_c = [(16, 0, 2, 'F5'), (16, 2, 1, 'D5'), (16, 3, 1, 'F5'),
             (17, 0, 2, 'G5'), (17, 2, 1, 'E5'), (17, 3, 1, 'C5'),
             (18, 0, 3, 'A5'), (18, 3, 1, 'F5'), (19, 0, 2, 'D5'), (19, 2, 1, 'E5'), (19, 3, 1, 'F5'),
             (20, 0, 2, 'F5'), (20, 2, 1, 'D5'), (20, 3, 1, 'Bb4'),
             (21, 0, 1, 'C5'), (21, 1, 1, 'E5'), (21, 2, 2, 'G5'),
             (22, 0, 2, 'A5'), (22, 2, 1, 'G5'), (22, 3, 1, 'E5'), (23, 0, 2, 'Db5'), (23, 2, 2, 'E5')]
    for (bar, bt, d, p) in mel_c:
        s.note('trumpet', bar * 4 + bt, d * .94, p, 108)
        s.note('horns', bar * 4 + bt, d * .94, n(p) - 12, 100)
    # D: 호른 긴 음 (25~32)
    for (bar, p) in ((24, 'D4'), (26, 'F4'), (28, 'G4'), (30, 'E4')):
        s.note('horns', bar * 4, 7.8, p, 92 + (bar - 24) * 3)
    # 타악기: 심벌 (구간 시작), 스네어 채움·롤
    for bar in (0, 8, 16, 24, 28):
        s.note('drums', bar * 4, 2, 49, 104); s.note('drums', bar * 4, 1, 35, 100)
    for bar in (7, 15, 23):
        for i in range(8):
            s.note('drums', bar * 4 + 2 + i * .25, .2, 38, 60 + i * 7)
    for i in range(32):                                   # 31~32마디 스네어 롤 크레셴도
        s.note('drums', 30 * 4 + i * .25, .2, 38, int(40 + i * 2.4))
    for i in range(16):                                   # 팀파니 롤
        s.note('timp', 31 * 4 + i * .25, .25, n('A1'), int(70 + i * 3))
    s.note('drums', 31 * 4 + 2, 2, 57, 92)
    return s


def boss():
    """보스: 140 BPM C단조/프리지안. 저음 금관 오스티나토, 합창, 호른 '쿵' 화음, 절정에 트럼펫."""
    s = Score(140, 32, 23)
    prog = (['C:m', 'C:m', 'Db:M', 'C:m', 'C:m', 'C:m', 'Ab:M', 'G:M'] +
            ['C:m', 'Ab:M', 'Bb:M', 'G:M', 'C:m', 'Ab:M', 'Db:M', 'G:M'] +
            ['Ab:M', 'Bb:M', 'C:m', 'C:m', 'Ab:M', 'Bb:M', 'G:M', 'G:M'] +
            ['C:m', 'C:m', 'Db:M', 'Db:M', 'Ab:M', 'Bb:M', 'G:M', 'G:M'])
    low = {'C': 'C3', 'Db': 'Db3', 'Ab': 'Ab2', 'G': 'G2', 'Bb': 'Bb2'}
    for bar, ch in enumerate(prog):
        root, kind = ch.split(':'); b0 = bar * 4; sec = bar // 8
        r = n(low[root])
        # 저음 오스티나토 (첼로·트롬본): 근음-근음-근음-반음 위 (프리지안 위협)
        pat = [0, 0, 0, 1, 0, 0, 3, 1]
        acc = [116, 70, 80, 96, 110, 70, 92, 88]
        for i, iv in enumerate(pat):
            s.note('cello', b0 + i * .5, .4, r + iv, acc[i] + (6 if sec == 2 else 0))
            if sec != 3 or bar >= 28:
                s.note('trombone', b0 + i * .5, .38, r + iv, acc[i] - 18)
        s.note('bass', b0, 1.9, r - 12, 112); s.note('bass', b0 + 2, 1.9, r - 12, 96)
        s.note('tuba', b0, 1.9, r - 12 if r - 12 >= 33 else r, 104)
        # 팀파니 8분음표 맥박
        tp = n('C2') if root in ('C', 'Ab') else n('G1')
        for i in range(8):
            s.note('timp', b0 + i * .5, .5, tp, 108 if i in (0, 4) else 74)
        # 타이코: 1, 3박 무겁게 + 끝 16분
        for (bt, v) in ((0, 124), (2, 112)):
            s.note('taiko', b0 + bt, .6, 60, v)
        if bar % 2 == 1:
            for bt in (3, 3.25, 3.5, 3.75):
                s.note('taiko', b0 + bt, .25, 60, 92)
        # 합창 (5마디부터)
        if bar >= 4:
            s.chord('choir', b0, 3.95, triad(root, kind, 4), 82 if sec < 2 else 96)
        # 현 지속 + 트레몰로
        if bar >= 8:
            s.chord('strings', b0, 3.95, triad(root, kind, 4), 80)
        if sec == 2 or bar >= 28:
            s.chord('trem', b0, 3.95, [p + 12 for p in triad(root, kind, 4)], 86)
        # 호른 '쿵' 화음 (4마디마다)
        if bar % 4 == 0:
            s.chord('horns', b0, 3.6, [p - 12 for p in triad(root, kind, 4)] + [n(root + '3') + 12], 118)
    # B: 호른 선율 (9~16)
    mel = [(8, 0, 2, 'G4'), (8, 2, 1, 'Ab4'), (8, 3, 1, 'G4'), (9, 0, 2, 'F4'), (9, 2, 2, 'Eb4'),
           (10, 0, 1.5, 'D4'), (10, 1.5, .5, 'Eb4'), (10, 2, 2, 'F4'), (11, 0, 4, 'D4'),
           (12, 0, 2, 'G4'), (12, 2, 1, 'Ab4'), (12, 3, 1, 'Bb4'), (13, 0, 2, 'C5'), (13, 2, 2, 'Ab4'),
           (14, 0, 2, 'Db5'), (14, 2, 1, 'C5'), (14, 3, 1, 'Ab4'), (15, 0, 4, 'B4')]
    for (bar, bt, d, p) in mel:
        s.note('horns', bar * 4 + bt, d * .95, p, 106)
    # C: 트럼펫 절정 (17~24) — 같은 선율 한 옥타브 위 + 호른
    for (bar, bt, d, p) in mel:
        b = bar + 8
        s.note('trumpet', b * 4 + bt, d * .93, n(p) + 12 if n(p) + 12 <= n('C6') else n(p), 104)
        s.note('horns', b * 4 + bt, d * .93, p, 100)
    # 심벌·큰북
    for bar in (0, 8, 16, 24, 28):
        s.note('drums', bar * 4, 2, 49, 108); s.note('drums', bar * 4, 1, 35, 108)
    for bar in (3, 11, 19):
        s.note('drums', bar * 4 + 3, .5, 57, 80)
    for i in range(32):
        s.note('drums', 30 * 4 + i * .25, .2, 38, int(44 + i * 2.3))
    return s


# ----------------------------------------------------------------------------------
def render(score, name, out):
    mid = os.path.join(out, name + '.mid'); wav = os.path.join(out, name + '.wav')
    L = score.midi(mid, loops=3)                          # 가운데 바퀴를 잘라 쓴다(앞뒤 잔향·당김음 포함)
    subprocess.run(['fluidsynth', '-ni', '-q', '-F', wav, '-r', str(SR), '-g', '0.55', '-R', '1', '-C', '0',
                    '-o', 'synth.reverb.room-size=0.78', '-o', 'synth.reverb.damp=0.32', '-o', 'synth.reverb.width=0.95',
                    '-o', 'synth.reverb.level=0.62', '-o', 'synth.polyphony=256', SF2, mid], check=True)
    with wave.open(wav) as w:
        ch, sr, nfr = w.getnchannels(), w.getframerate(), w.getnframes()
        x = np.frombuffer(w.readframes(nfr), dtype=np.int16).reshape(-1, ch).astype(np.float32) / 32768
    a = int(round(L * sr)); b = int(round(2 * L * sr))
    if x.shape[0] < b:
        x = np.vstack([x, np.zeros((b - x.shape[0], ch), np.float32)])
    y = x[a:b].copy()                                     # 두 번째 바퀴 = 앞 바퀴 잔향 + 다음 바퀴 당김음이 들어 있어 이음새 없음
    # 부드러운 압축 + 정규화 (원래 트랙과 비슷한 크기)
    env = np.sqrt(np.convolve((y ** 2).mean(1), np.ones(1600) / 1600, mode='same')) + 1e-6
    g = np.minimum(1, (0.22 / env) ** 0.35)
    y *= g[:, None]
    y = np.tanh(y * 1.25) / np.tanh(1.25)
    y *= 0.93 / np.abs(y).max()
    mono = y.mean(1); y *= min(1.0, 0.19 / float(np.sqrt((mono ** 2).mean())))   # 원래 트랙 크기에 맞춤
    pcm = (y * 32767).astype(np.int16)
    loopwav = os.path.join(out, name + '-loop.wav')
    with wave.open(loopwav, 'wb') as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
    ogg = os.path.join(out, name + '.ogg')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', loopwav, '-c:a', 'libvorbis', '-q:a', '2.2', ogg], check=True)
    rms = float(np.sqrt((y ** 2).mean()))
    print(name, 'loop %.2fs' % L, 'rms %.3f' % rms, 'ogg %dKB' % (os.path.getsize(ogg) // 1024))


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(out, exist_ok=True)
    render(battle(), 'march', out)
    render(boss(), 'siege', out)

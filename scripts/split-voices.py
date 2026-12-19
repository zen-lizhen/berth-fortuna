#!/usr/bin/env python3
"""Cut recorded voice takes into one clip per script line.

Each take in scripts/voices/takes.json is one speaker reading several script
lines, one paragraph per line. The speech model does not reliably leave a
longer pause between paragraphs than between sentences, so the cuts are found
by alignment: every sentence end in the text is matched to a pause in the
audio, choosing the matching whose sentence lengths best fit the text
(syllables x the take's speaking rate). Line ends are the cuts. Writes:

  public/voices/<key>.m4a     one AAC clip per line (key "s4-a1@short" -> "s4-a1.short.m4a")

A line marked "superseded" in takes.json was re-recorded in a later take: it
stays in its old take so the alignment still matches that recording, but its
clip is not written.
  src/film/voiceClips.ts      each key's file and length, read by the film's timeline

Usage (macOS; needs afconvert):

  python3 -I scripts/split-voices.py devon-1=/path/devon.wav maya-1=/path/maya.wav ...
  python3 -I scripts/split-voices.py --check devon-1=/path/devon.wav     # report only

Takes not named keep their existing clips. It stops without writing anything
if a cut is not clearly better than the next-best alignment, unless the line
before that cut is named in --accept=KEY,... after checking it by hand (for
example in the loudness around the cut, or by ear).
"""
import array
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAKES = os.path.join(ROOT, 'scripts', 'voices', 'takes.json')
OUT_AUDIO = os.path.join(ROOT, 'public', 'voices')
OUT_TS = os.path.join(ROOT, 'src', 'film', 'voiceClips.ts')

FRAME_MS = 10          # energy window
PAD_MS = 80            # quiet kept before and after each line, where the gap allows
FADE_MS = 12           # fade at each clip edge, against clicks
SPEECH_DB = -36        # below the take's loud level: no speech
GAP_DB = -30           # below this, a frame can hold a cut
MIN_MARGIN = 4.0       # a cut must beat the best alignment without it by this much
AAC_BITRATE = 64000


def read_wav(path):
    with wave.open(path, 'rb') as w:
        if w.getsampwidth() != 2 or w.getnchannels() != 1:
            sys.exit(f'{path}: expected 16-bit mono WAV')
        rate = w.getframerate()
        samples = array.array('h', w.readframes(w.getnframes()))
    if sys.byteorder == 'big':
        samples.byteswap()
    return rate, samples


def frame_levels(samples, rate):
    n = rate * FRAME_MS // 1000
    levels = []
    for i in range(0, len(samples), n):
        chunk = samples[i:i + n]
        levels.append(math.sqrt(sum(s * s for s in chunk) / len(chunk)) if len(chunk) else 0.0)
    return levels, n


def silent_runs(levels, threshold):
    """(start, end) frame ranges below the threshold."""
    runs, start = [], None
    for i, level in enumerate(levels + [threshold + 1]):
        if level < threshold and start is None:
            start = i
        elif level >= threshold and start is not None:
            runs.append((start, i))
            start = None
    return runs


# --- How long a piece of text takes to say --------------------------------

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def number_words(n):
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if n < 1000:
        return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + number_words(n % 100))
    if n < 1_000_000:
        return number_words(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + number_words(n % 1000))
    return number_words(n // 1_000_000) + ' million' + ('' if n % 1_000_000 == 0 else ' ' + number_words(n % 1_000_000))


def spoken(text):
    """The text roughly as said aloud: numbers, money, percents, initials."""
    t = text.replace('401(k)', 'four oh one k')
    t = re.sub(r'\b(20\d\d)\b', lambda m: 'twenty ' + number_words(int(m.group(1)) - 2000), t)
    t = re.sub(r'\$([\d,]+)', lambda m: number_words(int(m.group(1).replace(',', ''))) + ' dollars', t)
    t = re.sub(r'(\d+)\.(\d+)', lambda m: number_words(int(m.group(1))) + ' point ' + ' '.join(ONES[int(d)] for d in m.group(2)), t)
    t = re.sub(r'\d+', lambda m: number_words(int(m.group(0))), t)
    t = t.replace('%', ' percent')
    t = re.sub(r'\b([A-Z])-(?=[A-Z])', r'\1 ', t)
    t = re.sub(r'\bNVIDIA\b', 'en vidia', t)
    t = re.sub(r'\b(IRA|CPA|FSA|IRS)\b', lambda m: ' '.join(m.group(1)), t)
    return re.sub(r'\bOK\b', 'oh kay', t)


def syllables(text):
    count = 0
    for word in re.findall(r"[A-Za-z']+", spoken(text)):
        w = word.lower()
        if len(w) == 1:
            count += 3 if w == 'w' else 1
            continue
        groups = len(re.findall(r'[aeiouy]+', w))
        if w.endswith('e') and not w.endswith(('le', 'ee')) and groups > 1:
            groups -= 1
        count += max(1, groups)
    return count


def sentences(text):
    """Pieces a reader pauses after: sentences, and clauses ending in : or ;."""
    return [p for p in re.split(r'(?<=[.?!:;])\s+', text.strip()) if p]


# --- Alignment --------------------------------------------------------------

def align(take, levels):
    """Frame ranges (start, end) of speech for each line, and a margin per cut."""
    lines = [line['text'] for line in take['lines']]
    loud = sorted(levels)[int(len(levels) * 0.95)]
    speech_floor = loud * 10 ** (SPEECH_DB / 20)
    speaking = [i for i, level in enumerate(levels) if level >= speech_floor]
    if not speaking:
        sys.exit(f'{take["take"]}: no speech found')
    first, last = speaking[0], speaking[-1] + 1

    # Units are sentences; ends[u] says whether unit u ends its line.
    units, ends = [], []
    for text in lines:
        parts = sentences(text)
        units += parts
        ends += [False] * (len(parts) - 1) + [True]
    syl = [syllables(u) for u in units]
    commas = [u.count(',') for u in units]
    gaps = [(a, b) for a, b in silent_runs(levels, loud * 10 ** (GAP_DB / 20)) if a > first and b < last]
    U, G = len(units), len(gaps)

    def unit_cost(u, start, end, per_syl):
        expected = syl[u] * per_syl + commas[u] * 0.15
        actual = max(0.05, (end - start) * FRAME_MS / 1000)
        sigma = 0.15 + 0.25 / expected
        return (math.log(actual / expected) / sigma) ** 2

    def gap_reward(g, line_end):
        length = (gaps[g][1] - gaps[g][0]) * FRAME_MS / 1000
        return -(2.5 if line_end else 1.5) * math.log(min(length, 1.2 if line_end else 0.8) / 0.12)

    def solve(per_syl, banned=frozenset()):
        INF = float('inf')
        best = [[INF] * G for _ in range(U)]
        back = [[-1] * G for _ in range(U)]
        for g in range(G):
            if g not in banned:
                best[0][g] = unit_cost(0, first, gaps[g][0], per_syl) + gap_reward(g, ends[0])
        for u in range(1, U - 1):
            for g in range(G):
                if g in banned:
                    continue
                reward = gap_reward(g, ends[u])
                for k in range(g):
                    if best[u - 1][k] < INF:
                        v = best[u - 1][k] + unit_cost(u, gaps[k][1], gaps[g][0], per_syl) + reward
                        if v < best[u][g]:
                            best[u][g], back[u][g] = v, k
        if U == 1:
            return unit_cost(0, first, last, per_syl), []
        cost, end = INF, -1
        for k in range(G):
            if best[U - 2][k] < INF:
                v = best[U - 2][k] + unit_cost(U - 1, gaps[k][1], last, per_syl)
                if v < cost:
                    cost, end = v, k
        if end < 0:
            return INF, []
        path = [end]
        for u in range(U - 2, 0, -1):
            path.append(back[u][path[-1]])
        return cost, path[::-1]

    # Start from the overall rate, then refit it to the aligned speech twice.
    per_syl = ((last - first) * FRAME_MS / 1000 - 0.4 * (U - 1)) / sum(syl)
    for _ in range(3):
        cost, path = solve(per_syl)
        if not path and U > 1:
            sys.exit(f'{take["take"]}: could not align its {U} sentences to the audio')
        bounds = [first] + [x for g in path for x in gaps[g]] + [last]
        spoken_time = sum(bounds[2 * u + 1] - bounds[2 * u] for u in range(U)) * FRAME_MS / 1000
        per_syl = (spoken_time - 0.15 * sum(commas)) / sum(syl)

    line_cuts = [g for g, is_end in zip(path, ends) if is_end]
    margins = [solve(per_syl, frozenset([g]))[0] - cost for g in line_cuts]
    return first, last, [gaps[g] for g in line_cuts], margins, per_syl


def split_take(take, wav_path, check_only=False, accepted=()):
    keys = [line['key'] for line in take['lines']]
    rate, samples = read_wav(wav_path)
    levels, per_frame = frame_levels(samples, rate)
    first, last, cut_gaps, margins, per_syl = align(take, levels)

    # Each cut sits at the quietest frame of its gap; a clip keeps up to PAD_MS
    # of the gap on either side of its speech, never past the cut.
    pad = PAD_MS // FRAME_MS
    cut_at = [min(range(a, b), key=lambda i: levels[i]) for a, b in cut_gaps]
    starts = [first] + [b for _a, b in cut_gaps]
    ends = [a for a, _b in cut_gaps] + [last]
    lo = [0] + cut_at
    hi = cut_at + [len(levels)]
    print(f'{take["take"]}: {len(keys)} lines, {per_syl:.3f}s per syllable')
    clips, weak = [], []
    fade = rate * FADE_MS // 1000
    for i, key in enumerate(keys):
        s = max(lo[i], starts[i] - pad) * per_frame
        e = min(hi[i], ends[i] + pad) * per_frame
        clip = samples[s:e]
        for j in range(min(fade, len(clip) // 2)):
            clip[j] = int(clip[j] * j / fade)
            clip[-1 - j] = int(clip[-1 - j] * j / fade)
        expected = syllables(take['lines'][i]['text']) * per_syl
        gap = (cut_gaps[i][1] - cut_gaps[i][0]) * FRAME_MS / 1000 if i < len(cut_gaps) else None
        note = '' if gap is None else f'  then a {gap:.2f}s gap, margin {margins[i]:.1f}'
        print(f'  {key:13} {starts[i] / 100:6.2f}s {len(clip) / rate:5.2f}s (text suggests {expected:4.1f}s){note}  "{take["lines"][i]["text"][:36]}"')
        if gap is not None and margins[i] < MIN_MARGIN and key not in accepted:
            weak.append(key)
        if take['lines'][i].get('superseded'):
            print(f'  {key:13} superseded: not written')
            continue
        clips.append((key, clip))
    if weak and not check_only:
        sys.exit(f'{take["take"]}: the cut after {", ".join(weak)} is not clearly placed; record those lines again on their own')
    return rate, clips


def file_name(key):
    return re.sub(r'[^a-z0-9-]', '.', key.replace('@', '.')) + '.m4a'


def load_existing():
    if not os.path.exists(OUT_TS):
        return {}
    found = re.findall(r"'([^']+)': \{ file: '([^']+)', seconds: ([0-9.]+) \}", open(OUT_TS).read())
    return {k: (f, float(s)) for k, f, s in found}


def main(args):
    takes = {t['take']: t for t in json.load(open(TAKES))['takes']}
    check_only = '--check' in args
    accepted = [k for a in args if a.startswith('--accept=') for k in a[len('--accept='):].split(',')]
    pairs = [a.split('=', 1) for a in args if not a.startswith('--')]
    if not pairs or any(len(p) != 2 or p[0] not in takes for p in pairs):
        sys.exit(f'usage: split-voices.py TAKE=WAV ... (takes: {", ".join(takes)})')

    results = [(take_id, *split_take(takes[take_id], path, check_only, accepted)) for take_id, path in pairs]
    if check_only:
        return

    clips = load_existing()
    os.makedirs(OUT_AUDIO, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for take_id, rate, take_clips in results:
            for key, samples in take_clips:
                wav_path = os.path.join(tmp, 'clip.wav')
                with wave.open(wav_path, 'wb') as w:
                    w.setnchannels(1)
                    w.setsampwidth(2)
                    w.setframerate(rate)
                    w.writeframes(samples.tobytes())
                name = file_name(key)
                subprocess.run(
                    ['afconvert', '-f', 'm4af', '-d', 'aac', '-b', str(AAC_BITRATE), wav_path, os.path.join(OUT_AUDIO, name)],
                    check=True,
                )
                clips[key] = (name, round(len(samples) / rate, 2))
                print(f'  {key:14} {len(samples) / rate:5.1f}s  {name}')

    body = '\n'.join(f"  '{k}': {{ file: '{f}', seconds: {s} }}," for k, (f, s) in sorted(clips.items()))
    with open(OUT_TS, 'w') as out:
        out.write(
            '/**\n'
            ' * Recorded voice clips, one per script line, written by scripts/split-voices.py\n'
            ' * from the takes in scripts/voices/takes.json. Do not edit by hand.\n'
            ' * A key ending in @short or @demo is that cut\'s own wording of the line.\n'
            ' */\n'
            'export interface VoiceClip {\n  /** File in public/voices/. */\n  file: string;\n  seconds: number;\n}\n\n'
            f'export const VOICE_CLIPS: Record<string, VoiceClip> = {{\n{body}\n}};\n'
        )
    print(f'{len(clips)} clips listed in {os.path.relpath(OUT_TS, ROOT)}')


if __name__ == '__main__':
    main(sys.argv[1:])

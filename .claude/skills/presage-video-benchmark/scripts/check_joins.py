#!/usr/bin/env python3
"""Join check for a cut voice track: transcribe the 1.6 s before and after every join and flag doubled words.

A doubled "and" or "so" at a join is a leftover word from the previous take sitting next to the first word of the
next one. A whole-file transcript often hides it, so each side of each join is transcribed on its own.

usage: check_joins.py cut_voice.wav edl.json --model /path/to/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8
edl.json: list of pieces, each with "out_in" (the piece's start time in the cut file, seconds) and "label".
Exit code 1 if any join is flagged. Flags are a prompt to listen or look at the level plot, not a verdict.
"""
import argparse, json, re, sys
import numpy as np, soundfile as sf, librosa, sherpa_onnx

ap = argparse.ArgumentParser(); ap.add_argument('wav'); ap.add_argument('edl'); ap.add_argument('--model', required=True)
ap.add_argument('--win', type=float, default=1.6); a = ap.parse_args()
M = a.model.rstrip('/') + '/'
rec = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=M + 'encoder.int8.onnx', decoder=M + 'decoder.int8.onnx',
        joiner=M + 'joiner.int8.onnx', tokens=M + 'tokens.txt', model_type='nemo_transducer', num_threads=4)
x, sr = sf.read(a.wav); x = x if x.ndim == 1 else x.mean(1)

def text(t0, t1):
    seg = librosa.resample(x[int(max(0, t0) * sr):int(t1 * sr)].astype(np.float32), orig_sr=sr, target_sr=16000)
    st = rec.create_stream(); st.accept_waveform(16000, seg); rec.decode_stream(st); return st.result.text.strip()

def burst(j):
    """A short loud burst (under 0.2 s) in the 0.25 s before the join = a stray word tail."""
    h = int(.02 * sr); lv = [20 * np.log10(np.sqrt(np.mean(x[i:i + h] ** 2)) + 1e-9) for i in range(int((j - .25) * sr), int(j * sr), h)]
    loud = [v > -25 for v in lv]; return any(loud) and not all(loud) and not loud[0]

CONJ = {'and', 'so', 'but', 'then', 'because', 'or'}
bad = 0
for p in json.load(open(a.edl))[1:]:
    j = p['out_in']; before, after = text(j - a.win, j), text(j, j + a.win)
    wb = re.findall(r"[a-z']+", before.lower()); wa = re.findall(r"[a-z']+", after.lower())
    flag = bool(wb and wa and (wb[-1] == wa[0] or (wb[-1] in CONJ and wa[0] in CONJ))) or (bool(wa) and wa[0] in CONJ and burst(j))
    bad += flag
    print(f"{'FLAG' if flag else 'ok  '} {j:7.2f}s  {p.get('label', '')[:22]:22s} | {before}  ||  {after}")
print(f"\n{bad} join(s) flagged" if bad else "\nNo doubled words at joins")
sys.exit(1 if bad else 0)

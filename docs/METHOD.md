# Method & calibration

## Why absolute precision is impossible
Generation and detection are an arms race with overlapping distributions: edited AI text, humanised text, formulaic human writing (legal, academic abstracts, non-native English) and short samples all sit in the overlap. Independent studies consistently find the best commercial text detectors near-perfect on long, plain, unedited AI text — and far weaker on short, edited, paraphrased or style-imitating text, with false positives concentrated in specific genres and writer groups. Image detectors degrade on new generators, recompression and crops. Code attribution works in controlled benchmarks and weakens with editing, formatting and mixed authorship.

So this tool outputs a **calibrated probability with an interval**, shrunk toward 50% for small samples, capped at 1–99%.

## Signal tiers
- **Strong**: C2PA markers/`trainedAlgorithmicMedia`, watermark references, explicit generator signatures. Still verify: metadata can be forged; validate C2PA signatures and watermarks with official verifiers.
- **Medium**: generation parameters in PNG text chunks, assistant-prose residue.
- **Weak**: stylometry (burstiness, TTR, phrase clusters, transitions), code fingerprints (comment ratio, docstrings, boilerplate, generic naming), pixel statistics (noise residual, gradient smoothness, saturation, colour diversity), video temporal coherence (flicker, morphing spikes, centre-region instability proxy, corner emblem proxy), audio statistics (pitch stability, dynamics, spectral cutoff, stereo HF correlation, beat regularity).
- **Human-leaning**: camera EXIF, strong sensor noise, high burstiness, episodic personal detail. All fakeable; all useful in aggregate.

## Ensemble
Weighted logit average across signals and any external detector scores you add. Interval widens when signals disagree. Micro-segments (paragraphs / code blocks / files / video timeline / audio timeline) expose mixed authorship instead of hiding it in one number.

## Attribution
Explicit signatures dominate. Style priors are capped and labelled weak. "Unknown" is a valid, common answer — most content carries no generator fingerprint.

## Building a real benchmark
1. Collect labelled samples per generator, genre, language and edit level (raw / lightly edited / paraphrased / humanised), plus pre-2022 human controls.
2. Report false-positive and false-negative rates separately, per subgroup — never one accuracy number.
3. Fix thresholds before testing; re-test on each new generator release.
4. Publish failures. A detector without a failure gallery is marketing.

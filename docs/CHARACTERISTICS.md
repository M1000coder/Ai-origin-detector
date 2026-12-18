# AI characteristics database (v3)

The app ships a searchable characteristics database (`MODEL_PROFILES` +
`MUSIC_PROFILES` in `core.js`, “AI characteristics” tab): typical output
dimensions / durations / fps, metadata habits, watermark routes and artefact
tendencies for the major image, video, audio/music, text and code generators.

## What is actually checked locally

- **Signatures** — 60+ generator names/aliases scanned in printable metadata
  strings only (compressed media bytes cannot fake a hit; short keys need word
  boundaries).
- **Generation parameters** — A1111 parameter blocks (`Steps/Sampler/CFG/Seed/
  Model`), ComfyUI workflow node graphs (`KSampler`, `CheckpointLoaderSimple`,
  `CLIPTextEncode`…), InvokeAI/Fooocus fingerprints, Midjourney `--ar/--v/--s/
  --chaos/--seed` syntax, prompt/negative-prompt/LoRA fields.
- **Dimensions** — PNG/JPEG/WebP/GIF header parsing; preset matching (DALL·E 3
  fixed sizes, gpt-image sizes, SD 1.5 512², SDXL buckets, Midjourney SD/HD
  classes) and latent-grid divisibility (8/16/32/64px). Weak priors: cameras,
  crops and exports land on the same numbers.
- **Video profile** — duration buckets (Veo 4/6/8s, Kling/Wan 5s, Runway/Luma
  10s…), generator resolutions, 24fps class, silent short clips.
- **Pixels** — sensor-noise residual, gradient smoothness, saturation, colour
  diversity, histogram combing, JPEG 8×8 block ratio, repeated 16×16 texture
  patches, colour clipping, uniform finish across frame cells.
- **Text** — burstiness, lexical diversity, EN+FR model-phrase clusters, formal
  transitions, list/triad structure, markdown heading+bold scaffolding,
  paragraph-length uniformity, sentence-opening repetition, contraction rate,
  hedging density; concrete numbers and lively punctuation lean human.
- **Code** — comment ratio, docstrings, defensive boilerplate, generic naming,
  identifier length, line/function-length uniformity, type-hint density, sorted
  imports, placeholder residue, assistant prose, AI co-author trailers and
  agent branch prefixes (`copilot/`, `cursor/`, `devin/`…).
- **Music** — see [MUSIC.md](MUSIC.md).
- **Ensemble** — evidence is deduplicated, weak-signal stacking is capped
  (weak signals are correlated polish, not independent proof), strong-vs-human
  conflicts widen the interval instead of being averaged away.

## Visual artefact checklist (human inspection)

Generators now handle simple hands/faces; failures moved to rule-bound
details. Inspect at 100%: hands in complex grips, teeth/ears, small/background
text and logos, reflections that disagree with the scene, shadows pointing
against the light, melted joins (glasses/nose, hand/object, jewellery),
backgrounds dissolving into nonsense, airbrushed skin, texture repeating at
the wrong scale. Two independent anomalies in different categories is strong
evidence; one soft anomaly is inconclusive; none means unverified, not human.
Heavy recompression and screenshots mimic generation artefacts.

## Honest limits

- No characteristic is exclusive to one generator, and none survives every
  crop/upscale/re-encode/humanise pass. Attribution without an explicit
  signature or validated provenance is a labelled weak prior; “Unknown” is
  common and correct.
- Code fingerprints are strong in controlled benchmarks (same tasks, raw
  outputs) and weaken sharply with editing, formatting, mixed authorship and
  real projects.
- Dimensions/durations change with model versions and plans; the database is
  dated and must be rechecked against vendor docs.

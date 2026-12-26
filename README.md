# 🔎 AI Origin Detector

![hero](assets/hero.svg)

**Detect AI-generated images, video, audio/music, text, code, whole projects and websites — from a file or a pasted link. Provenance first, a searchable AI-characteristics database, calibrated probabilities, micro-segment scores, likely-generator attribution. Free, MIT, local-first.**

> **No detector has absolute precision.** Anyone promising 100% is selling something. This tool separates **strong evidence** (C2PA Content Credentials, watermarks, generator signatures) from **weak signals** (style, smoothness, phrases), shows an uncertainty interval, and never outputs certainty.

## Try it

Open `index.html` in a browser (or enable GitHub Pages: Settings → Pages → `main` / root). Nothing uploads by default.

## Two questions, in order

1. **AI or not?** — calibrated probability + interval + signal agreement, from provenance markers, signatures, pixels/temporal/audio statistics, stylometry and code fingerprints. Weak signals are capped, conflicts widen the interval, certainty is never output.
2. **Provenance** — likely generator with reasons, model/version, date, prompt, negative prompt, seed, parameters, software/encoder, dimensions/duration/fps, edit chain, C2PA and watermark status, confidence — each field reported only when present in the file/evidence, **Unknown** honestly otherwise. See [docs/PROVENANCE.md](docs/PROVENANCE.md).

## What it analyses

- **🔗 Link** — paste a direct image/video/audio/text/code/ZIP/GitHub-repo/website URL: type auto-detected, fetched in your browser (CORS permitting), analysed locally. TikTok/YouTube/Instagram/X links get the lawful original-file route — no scraping, no download circumvention, blockages stated honestly.
- **🧬 AI characteristics** — searchable database of 60+ generator signatures and per-model fingerprints (dimensions/durations/fps, metadata, watermarks, artefacts) for image/video/music/text/code majors, plus generation-parameter parsing (A1111/ComfyUI/Midjourney), dimension-preset and latent-grid checks, video duration/resolution buckets.

- **🖼️ Image** — EXIF/XMP/C2PA marker scan, generator signatures (OpenAI, Gemini/SynthID, Midjourney, Stable Diffusion, FLUX, Firefly…), PNG generation metadata, pixel noise/gradients/saturation/colour diversity.
- **🎬 Video** — MP4/MOV/WebM container forensics (C2PA uuid box, encoder, camera/GPS tags, fps), generator signatures, sampled frames with temporal-coherence analysis (flicker/morphing proxies, centre-region instability, corner watermark emblem), timeline micro-segments, audio-track analysis.
- **🎵 Audio / music** — Suno/Udio/Lyria/Stable Audio/ElevenLabs Music/Mureka/Riffusion/MusicGen/ACE-Step… signatures, WAV/MP3/FLAC/Ogg tags + decoded signal: pitch stability, dynamics, breath/room noise, spectral cutoff, stereo HF correlation, beat regularity, **song structure** (section repetition, key centre, loop seams, crest/loudness), **lyrics** ([Verse]/[Chorus] tags, repetition, rhyme, syllable regularity), timeline segments.
- **💧 Watermark verifiers** — catalogue of official routes (Google SynthID Detector, OpenAI Verify, Claude Content Checker, Content Credentials Verify, Adobe TrustMark, Meta Content Seal, Stable Signature, ElevenLabs, Deezer…) with access limits. Only the maker/partners can read an invisible watermark; nobody finds them all.
- **📝 Text** — stylometry: burstiness, lexical diversity, model-typical phrase clusters, transitions, list structure; **micro-segment score per paragraph**.
- **💻 Code** — comment ratio, docstrings, defensive boilerplate, generic naming, chat residue; **micro-segment score per block of lines**.
- **🗂️ Project ZIP / website** — every file scored and ranked, aggregate ensemble, per-file evidence.
- **🔌 Detector APIs** — catalogue with free/paid routes; optional Sightengine free-tier connector (your keys, memory only); paste Pangram/GPTZero/SynthID/C2PA results into the ensemble.
- **🧪 Benchmark** — labelled sanity cases + how to build a real evaluation.
- **Reports** — JSON + Markdown export with evidence tiers and attribution reasons.

## Evidence hierarchy

1. **Strong** — validated C2PA manifest declaring `trainedAlgorithmicMedia`; detected watermark (SynthID etc.); explicit generator signature in metadata.
2. **Medium** — generation parameters (prompt/seed/sampler), assistant prose residue in code.
3. **Weak** — stylometry, pixel smoothness, saturation, phrase clusters. Useful in aggregate, meaningless alone.
4. **Neutral** — missing metadata. Platforms strip it constantly; absence proves nothing.

## Honest limits

- Browser scan finds C2PA *markers*; cryptographic signature/trust-list validation needs a C2PA validator (linked in-app).
- SynthID's invisible watermark needs Google/partner detectors; metadata mentions are not detection.
- Attribution without a signature is a weak prior, labelled as such. Research shows code fingerprints exist under controlled conditions; real-world edited/mixed code is far harder.
- Short, edited, paraphrased or humanised content is where every detector fails most. False positives hit non-native writers and formulaic genres hardest.
- **Never accuse a person from a score.** See [docs/ETHICS.md](docs/ETHICS.md).

## Docs

[Provenance](docs/PROVENANCE.md) · [Links](docs/LINKS.md) · [AI characteristics](docs/CHARACTERISTICS.md) · [Music](docs/MUSIC.md) · [Video & audio](docs/VIDEO_AUDIO.md) · [Watermarks](docs/WATERMARKS.md) · [Method & calibration](docs/METHOD.md) · [Detector APIs](docs/APIS.md) · [Ethics & safe use](docs/ETHICS.md) · [Sources](docs/SOURCES.md)

## Tests

```bash
node tests/core.test.js
```

The video and audio fixture tests require `ffmpeg`; the GitHub Actions workflow installs it automatically.

No personal data, no tracking, no uploads by default.

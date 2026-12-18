# Video & audio detection (v2)

Everything runs locally in the browser. Nothing uploads.

## Video tab
1. **Container forensics** — MP4/MOV box walk (ftyp brand, mvhd/mdhd duration,
   tkhd resolution, hdlr track types, stsz sample count → fps estimate),
   C2PA `uuid` box detection, encoder tags (Lavf/HandBrake = re-encoded,
   provenance often stripped), QuickTime camera make/model, creation time,
   GPS presence (value never shown). WebM/MKV, WAV, MP3 ID3, FLAC and Ogg
   containers are recognised too.
2. **Generator signatures** — printable-string scan of head+tail metadata
   (Sora, Veo, Runway, Kling, Pika, Luma, Hailuo, Seedance, Wan, Hunyuan…)
   with word boundaries on short keys, so compressed frame bytes cannot
   fake a signature.
3. **Sampled frames** — up to 24 frames seek-sampled evenly, analysed at
   ≤256 px: per-frame pixel statistics plus temporal coherence:
   - too-clean, too-consistent sensor noise;
   - morphing-like frame jumps (spikes vs median change);
   - brightness flicker / texture boiling;
   - near-duplicate/frozen frames;
   - suspiciously uniform motion;
   - **centre-region instability proxy** — grid-cell variance where faces,
     hands and on-screen text usually sit. This is *not* face/hand landmark
     detection and is labelled as a proxy in the UI.
4. **Corner emblem proxy** — visible AI logos (Gemini sparkle, Sora/Runway/
   Kling marks) sit in corners; a high-contrast near-monochrome corner patch
   vs a saturated centre is a weak signal. Always inspect the frame strip.
5. **Timeline micro-segments** — the clip is split into segments, each with
   its own calibrated probability, so a mostly-real clip with one synthetic
   insert does not hide in a single number.
6. **Audio track** — decoded with Web Audio when the browser supports the
   codec (MP4/M4A usually; some WebM/Opus may fail), then analysed as below.
   On failure the UI says so and suggests extracting the audio.

## Audio / music tab
Container tags first (WAV LIST INFO, MP3 ID3 TENC/TSSE, FLAC/Ogg comments,
generator signatures: Suno, Udio, ElevenLabs, Lyria, Stable Audio…), then
decoded-signal statistics:

- **Voice**: pitch stability (autocorrelation), dynamic range, pause/breath
  noise floor, spectral-centroid stability. TTS/cloned voices tend to be
  even-pitched, flat and ultra-clean; studio recordings share some of that.
- **Music**: sharp spectral cutoff above ~16 kHz while high band is present,
  machine-regular beat grid (onset autocorrelation), abnormal stereo
  high-frequency correlation (a published AI-music forensic metric),
  spectral flatness. Lossy MP3 and quantised human production mimic parts.
- **Timeline micro-segments** every 3 s by default.

## Honest limits
- These are **weak statistical signals**, capped and calibrated. Provenance
  (C2PA, watermarks — see [WATERMARKS.md](WATERMARKS.md)) is the strong layer.
- Re-encoding, screen recording, platform uploads (TikTok/YouTube/X) strip
  metadata and degrade watermarks; absence proves nothing.
- Deepfake face-swap detection proper needs trained models (see xdfdet /
  Deepfake Detector in [APIS.md](APIS.md)); cross-dataset accuracy drops
  hard (FaceForensics++ AUC ~0.87–0.90 → unseen DFDC 0.60–0.66 for xdfdet).
- Short clips, static shots, tripod footage, animation and heavy filters
  all sit in the overlap zone. Never accuse a person from a score.

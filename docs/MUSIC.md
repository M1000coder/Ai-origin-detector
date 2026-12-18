# AI music detection (v3)

Covers Suno, Udio, Google Lyria, Stable Audio, ElevenLabs Music, Mureka,
Riffusion, Loudly, Beatoven, AIVA, SOUNDRAW, Boomy, MusicGen/AudioCraft,
ACE-Step, YuE and Splash signatures, plus signal/structure analysis that does
not depend on tags surviving.

## Layers, strongest first

1. **Watermark / provenance** — Lyria carries SynthID (official SynthID
   Detector); ElevenLabs audio carries its watermark (ElevenLabs Audio
   Detector, own audio only). Suno/Udio/Mureka have no public watermark
   verifier; Deezer (free playlist scan), ACRCloud and SubmitHub detectors
   can be checked manually and their scores pasted into the ensemble.
2. **Metadata** — ID3/WAV/FLAC/Ogg tags and credits (“Made with Suno/Udio/
   Mureka…”), encoder strings. Platform uploads strip these constantly.
3. **Signal** (`analyzeAudio`, music mode) — sharp spectral cutoff above
   ~16 kHz while the high band is present, machine-regular beat grid (onset
   autocorrelation), abnormal stereo high-frequency correlation, spectral
   flatness, stable centroid. Lossy MP3 and quantised human production mimic
   parts of this.
4. **Structure** (`analyzeMusicStructure`) — section energy contrast,
   chroma-based section repetition / near-identical chorus, dominant key
   centre, loop-ready fades with matching head/tail harmony, crest factor /
   approximate loudness, radio-song duration. Pop writing repeats too; these
   are weak, capped signals.
5. **Lyrics** (`analyzeLyrics`) — `[Verse]/[Chorus]/[Bridge]` structure tags
   and style/vocal prompt tags (Suno/Udio/Mureka format), repeated-line ratio,
   mechanical rhyme endings, uniform syllable counts, cliché density.
6. **Timeline micro-segments** — per-3s scores expose a synthetic insert or
   generated chorus inside an otherwise human track.

## Generator tendencies (weak priors)

- **Suno** — full radio-pop songs, structure tags, polished production,
  occasional lyric slurring.
- **Udio** — hi-fi sheen, genre-faithful vocals, extend/remix sections.
- **Lyria** — clean loops/songs inside Google surfaces, SynthID marked.
- **Stable Audio** — instrumental beds/loops, loop seams, flat dynamics.
- **ElevenLabs Music** — studio-clean songs, embedded watermark.
- **Mureka** — full songs from style/lyric prompts, pop regularity.
- **MusicGen/AudioCraft** — open weights, short instrumentals, lower
  sample-rate ceiling than commercial models.
- **ACE-Step / YuE** — open full-song generation, variable polish, no default
  metadata.

## Honest limits

No local statistic proves a song is AI-made: mastering chains, sample packs,
quantisation and loudness-war production share these fingerprints, and a
re-recorded or heavily produced AI song sheds most of them. Use official
watermark verifiers where they exist, third-party detectors as one ensemble
input, and never accuse an artist from a score.

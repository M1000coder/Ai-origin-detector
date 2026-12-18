# Watermarks & official verifiers — who can find what

Checked December 2026. Access and pricing change; recheck official pages.

**The one-sentence truth:** every major AI company marks its output
differently, and an invisible watermark can only be read by its maker (or
partners holding the key). There is no universal watermark finder — anyone
claiming to find "all watermarks" locally is overselling. What exists:

## The three layers
1. **Signed provenance (C2PA Content Credentials)** — metadata in the file:
   who made it, AI or camera, edit history. Anyone can verify the signature
   with free tools. Fragile: stripped by re-encoding, screenshots, most
   platform uploads.
2. **Invisible watermark** — signal inside pixels/audio/token choices
   (SynthID, TrustMark, Content Seal, Stable Signature, ElevenLabs…).
   Survives some edits/compression. Needs the maker's detector or key.
3. **Visible mark** — logo burned into frames (Gemini sparkle, Sora/Runway/
   Kling free-plan marks). Anyone can see it; cropping/blur removes it, and
   paid plans often export without it.

Plus **IPTC `DigitalSourceType = trainedAlgorithmicMedia`** in XMP — a plain
metadata declaration several companies write (Meta, Google…). This app scans
it locally, along with C2PA markers, generator signatures and a corner-emblem
proxy for visible marks.

## Official verifiers (free routes first)
| Verifier | Media | Mark | Access |
|---|---|---|---|
| Google SynthID Detector (synthid.com) | image/video/audio | SynthID + C2PA | Free public portal, sign-in; Google + partners (OpenAI, NVIDIA, Kakao, Apple, HeyGen). No text. |
| OpenAI Verify (openai.com/verify) | image/audio/PDF | C2PA + SynthID | Free web tool. API needs paid key; text detection approved orgs only. |
| Claude Content Checker (claude.com/check-content) | image/video/audio files | Claude C2PA | Free, in-browser, no upload. Claude text watermark detection is private preview. |
| Content Credentials Verify | image/video/audio/PDF | Signed C2PA | Free. `c2patool` CLI works offline too. |
| Adobe TrustMark decoder | image | TrustMark (C2PA soft-binding) | Free, MIT code+models, self-host `pip install trustmark`. Anyone can decode. |
| Meta Content Seal research models | image/video/audio/text | Video/Audio/Pixel Seal | Free MIT research weights — but production Meta keys are unpublished, so they do **not** detect Imagine/Muse outputs. |
| Stable Signature extractor | image | 48-bit in-model signature | Free research code; forensic only with the right key. |
| SDXL/FLUX imwatermark DWT-DCT | image | 48-bit watermark | Free open decoder; positive-only, carrier-fragile, misses are inconclusive. |
| ElevenLabs Audio Detector | speech audio/video | Watermark + classifier | Free incl. free plan (sign-in). ElevenLabs audio only; v3 unreliable. |
| Deezer AI Music Detector | music playlists | Trained detector (Suno/Udio…) | Free; connect streaming account. Vendor accuracy claim. |
| Microsoft Designer/Bing | image | C2PA + invisible mark | No public standalone verifier found; use C2PA/SynthID routes. |
| SynthID Text (open source) | text, own model | Token-choice watermark | Free with your own key. Gemini/Claude/OpenAI text marks need their private detectors. |

## How to use this with the app
1. Analyse locally first (metadata, container, frames, audio, segments).
2. If a source is suspected, run its official verifier above.
3. Paste the verdict/score into the **APIs tab** ensemble — a detected
   watermark or validated C2PA manifest outweighs every statistical signal.
4. Treat `not_detected` correctly: it means *that* mark was not found.
   Stripped metadata, degraded watermarks, legacy models and other
   companies' generators all produce clean results on AI content.

# Sources

Research checked 2026-12-18. Official/primary where possible; vendor pricing via vendor pages and dated secondary reads.

- C2PA / Content Credentials: signed provenance manifests, `trainedAlgorithmicMedia`, hash binding, trust lists; absence proves nothing; manifests are removable. https://alan-turing-institute.github.io/tea-techniques/techniques/c2pa-content-credentials/
- Google SynthID: invisible watermark in pixels/audio/text token choices; public detector portal; "not detected" is weak evidence. https://socialhuman.dev/what-is-synthid
- Detector accuracy studies: best tools strong on long plain AI text, weak on short/edited/humanised; false positives by genre/writer group. https://bfi.uchicago.edu/wp-content/uploads/2025/10/Artificial-Writing-and-Automated-Detection.pdf · https://edcitation.com/newsletter/what-studies-say-about-ai-detector-accuracy
- Sightengine pricing/free tier: https://sightengine.com/pricing
- Hive/Deploy pricing (paid, credits need payment method): secondary dated reads of vendor pricing.
- Pangram/GPTZero pricing and free plans: dated reads of vendor pricing pages.
- Open image detectors & licences (UnivFD MIT, Community Forensics MIT, TruFor noncommercial): https://www.koncile.ai/en/ressources/detect-ai-generated-images-open-source
- Code fingerprints / LLM code attribution research: https://arxiv.org/abs/2603.04212 · https://arxiv.org/html/2506.17323v1
- Video/audio detector pricing & free tiers (Sightengine video not on free tier, Deepfake Detector free 50/month web-only, Reality Defender free image-only): vendor pricing pages via dated secondary reads, Dec 2026. https://sightengine.com/pricing
- ElevenLabs Audio Detector / AI Speech Classifier (free, own audio only, v3 unreliable): https://elevenlabs.io/ai-speech-classifier
- Deezer AI Music Detector (free playlist scan, Suno/Udio): https://newsroom-deezer.com/2026/06/check-ai-generated-music-in-playlists-with-deezer-detector/
- ACRCloud / SubmitHub AI music checkers (free checks, per-segment scores): vendor pages via dated reads, Dec 2026.
- xdfdet open deepfake detector (MIT code, CC BY-NC weights, FF++ vs DFDC AUC drop): https://github.com/mertkayacs/xdfdet
- Google SynthID Detector public portal (image/video/audio, partners, no text): https://synthid.com
- OpenAI Verify + Content Provenance API (C2PA + SynthID, text by approval): https://developers.openai.com/api/docs/guides/content-provenance
- Claude Content Checker + text watermark private preview: https://claude.com/check-content
- Adobe TrustMark (MIT code+models, C2PA soft-binding): https://github.com/adobe/trustmark
- Meta Content Seal / Video Seal / Audio Seal (MIT research, production keys unpublished): https://github.com/facebookresearch/videoseal
- Stable Signature (Meta, ICCV 2023): https://ai.meta.com/research/publications/the-stable-signature-rooting-watermarks-in-latent-diffusion-models/
- SDXL/FLUX imwatermark DWT-DCT (positive-only, carrier-fragile): https://github.com/ShieldMnt/invisible-watermark
- AI video watermark landscape (visible/invisible/C2PA by generator and plan): https://aivideodetector.io/ai-video-generator-watermarks

- AI video output specs (durations/resolutions/fps by model, vendor docs checked Dec 2026): https://flask.do/ai-video · https://prompt-architects.com/blog/234-video-duration-parameters-by-model
- AI image dimensions/presets/grids (DALL·E 3 fixed sizes, SDXL buckets, FLUX grid, Midjourney SD/HD): https://induwara.lk/tools/ai-image-size-calculator · https://prompt-architects.com/blog/386-image-size-and-megapixel-settings-by-model
- Visual artefact tells and detector limits (hands/text/light/reflections, benchmark drops on modern generators): https://checkifimageisai.com/how-to-tell-if-an-image-is-ai-generated · https://www.spotdle.com/articles/spot-ai-images
- Code-agent fingerprinting (co-author trailers, branch prefixes, comment/naming/function-size signals): https://github.com/agent-sh/agent-knowledge/blob/HEAD/ai-commit-detection-forensics.md · https://arxiv.org/html/2603.04212v1

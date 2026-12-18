# Detector APIs & verifiers

Checked December 2026; prices/quotas change — always recheck official pages. Free-only rule: paid-only services are guide-only here.

| Detector | Type | Free route | Notes |
|---|---|---|---|
| Sightengine `genai` + deepfake | image free; video/voice/music paid tiers | Free tier 2,000 ops/month (max 500/day) covers AI **image** detection; AI video starts at Starter, speech/music at Pro | Optional image connector in-app; your keys stay in memory; video/audio guide only |
| Hive / Deploy | image/video/audio | No genuinely free tier found (credits need payment method) | Paid per use; excluded from default flow |
| Pangram | text/image/video | Free daily credits at check time | Strong independent-study results on plain text; API paid per word |
| GPTZero | text | Free web plan at check time | API is a separate paid plan |
| SynthID Detector (Google) | watermark image/video/audio | Public portal | Only detects SynthID-enabled generators; "not detected" proves nothing |
| Content Credentials Verify | C2PA provenance | Free | Cryptographic validation this browser scan cannot do |
| UnivFD / Community Forensics | image, open weights | MIT code/weights (check dataset terms) | Self-host; research-grade, calibrate yourself |
| TruFor | forgery localisation | Noncommercial licence | Localises edits; not bundled, research guide only |

## Blending external scores
Run any verifier manually, then add its AI % in the APIs tab. The ensemble weights it alongside local evidence and widens the interval when signals disagree. Record which tool/version produced each score in your report notes.

| Deepfake Detector | video/audio/image | Free plan 50 detections/month, video ≤2 min, web only (API from Starter) | Manual check + paste score |
| Reality Defender | image/audio/video | Free tier image-only; audio/video paid | Guide only for video/audio |
| ACRCloud AI Music Detector | music | Free checks/day, no sign-up at check time | Per-segment voice/backing + likely generator; paste score |
| SubmitHub AI Song Checker | music | Free checker at check time | Covers Suno/Udio/ElevenLabs/Lyria; paste score |
| xdfdet | face video, open | MIT code, weights CC BY-NC 4.0 | Self-host; FF++ AUC ~0.87–0.90, unseen DFDC 0.60–0.66 |

Official watermark/provenance verifiers (SynthID, OpenAI Verify, Claude
Content Checker, TrustMark, Content Seal…) are catalogued in
[WATERMARKS.md](WATERMARKS.md) and in the app's Watermarks tab.

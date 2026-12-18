# Provenance report (v3) — question 2, after the verdict

Priority order everywhere (UI, JSON, Markdown):

1. **AI or not?** — calibrated probability, uncertainty interval, signal
   agreement, evidence tiers. This is the headline answer.
2. **Provenance** — where it likely came from, field by field.

## Provenance fields

| Field | Source when present | Otherwise |
|---|---|---|
| Likely generator + share + reasons | Explicit signatures, C2PA declaration, generation artefacts, capped style priors | `Unknown — no generator fingerprint` |
| Model / version | Version strings near generator names, model/checkpoint fields, Midjourney `--v` | Unknown |
| Date | Container creation tag, EXIF/XMP `DateTimeOriginal`/`CreateDate`, ISO timestamps | Unknown |
| Prompt / negative prompt | PNG text chunks, A1111/ComfyUI parameters, `prompt:` fields | Unknown |
| Seed | `Seed:` parameter | Unknown |
| Parameters | Steps, sampler, CFG/guidance, scheduler, model, LoRA, Midjourney `--ar/--s/--chaos` | Unknown |
| Software / encoder | `Software`/`CreatorTool`/`claim_generator`, container encoder tag | Unknown |
| Dimensions / duration / fps | Image header (PNG/JPEG/WebP/GIF), MP4 tkhd/mvhd/stsz | Unknown |
| Edit chain | XMP history/actions, Photoshop/Lightroom/Premiere/CapCut/HandBrake/FFmpeg/Topaz/Magnific/ComfyUI/A1111 fingerprints, re-encode tags | Unknown — absence proves nothing |
| C2PA | Manifest markers, `trainedAlgorithmicMedia` vs camera-capture declaration, MP4 `uuid` box | No markers found — absence proves nothing |
| Watermark | SynthID/TrustMark/Content Seal/Stable Signature references in metadata | Needs maker/partner detector (catalogue in-app) |
| Confidence | High only with explicit signature/declaration; medium with generation artefacts; low for style/statistical signals alone | — |

## Rules

- **Unknown means unknown.** Fields are never filled by guessing, and a
  plausible prompt/seed/date is never invented.
- Metadata can be stripped (platforms, re-encoders, screenshots) or forged;
  C2PA signatures and invisible watermarks must be validated with the
  official verifiers linked in the app before being treated as proof.
- Version/date are reported *as stated in the file*, not as verified facts.
- Attribution share is a relative ranking among candidates, not a probability
  that the named generator made it — read it with the confidence line.

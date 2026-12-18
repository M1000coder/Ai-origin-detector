# Analyse from a link (v3)

Paste a link in the **Link** tab. The type is detected (`classifyUrl` in
`core.js`), the file is fetched **in your browser** and analysed locally with
the same pipeline as a dropped file. Nothing is uploaded to any server of
ours; the only network request is your browser fetching the link you pasted.

## What works directly

- **Direct file links** — image (`.png/.jpg/.webp/.gif/.avif…`), video
  (`.mp4/.mov/.webm…`), audio/music (`.mp3/.wav/.flac/.ogg/.m4a…`), text,
  code and project `.zip` URLs. Routed automatically to the matching tab.
- **GitHub repository links** — `github.com/user/repo` fetches the public
  `main`-branch ZIP archive (codeload) when CORS allows and scores every
  text/code file. If blocked: GitHub → Code → Download ZIP → Project ZIP tab.
- **Website links** — page HTML fetched (CORS permitting); visible text and
  markup are scored separately with micro-segments.

## Honest blockages

- **CORS** — most sites refuse cross-origin reads from a web page. The tool
  says “Fetch blocked” with the reason instead of pretending. Lawful route:
  open the link, save/download the file yourself, drop it in the matching tab.
- **Login/paywall/hotlink protection** — same handling; no circumvention.
- **TikTok / YouTube / Instagram / X / Facebook links** — detected and
  answered with the lawful route, never scraped:
  - TikTok: Share → Save video when the creator allows it, or the creator's
    original file. Screen recordings lose metadata/watermarks.
  - YouTube: your own videos via YouTube Studio → Download; otherwise the
    creator's original. YouTube re-encodes everything.
  - Instagram: your data download via Accounts Centre, or the creator's
    original file.
  - X/Facebook: original file from the poster when possible; platforms strip
    most provenance, so metadata absence stays neutral.
- **Re-encoded platform copies** — even a lawful download from a platform is
  usually stripped of C2PA/watermarks. The report must say so; absence of
  provenance never proves human origin.

Only analyse content you have the right to inspect, and never accuse a person
from a detector score (see [ETHICS.md](ETHICS.md)).

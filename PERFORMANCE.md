# How the portfolio loads

The [homepage](https://babicean.com/) starts as a complete HTML document. Astro writes it when the site builds. That lets a browser show the heading and follow links while JavaScript adds the theme switch, carousel, email button and clock. The public text, addresses, share metadata and Person structured data stayed the same in this update.

## What changed on 26 December 2026

| Where to look | What it does | Why it helps |
| --- | --- | --- |
| [ProjectShowcase.astro](src/components/ProjectShowcase.astro) | Requests the first project's front screenshot immediately. The rest get native lazy loading and low priority. | The browser can put text and the main screenshot ahead of decorative work. A nearby lazy image may still download immediately. |
| [ScreenCarousel.astro](src/components/ScreenCarousel.astro) | Uses the real 240–248 pixel image slots and keeps the first slide eager. Calculates an absolute position for each arrow press. | Avoids excess pixels. Fixes a WebKit case where a relative scroll skipped screen 2. Swiping and keyboard scrolling still use CSS snap. |
| [global.css](src/styles/global.css) | Adds `content-visibility: auto` to the phone stage. Each layout already sets its height. | The browser can skip offscreen layout and paint without moving the page when the phones appear. |
| [Footer.astro](src/components/Footer.astro) | An `IntersectionObserver` watches the footer. The clock ticks within 240 pixels of the screen and stops in a hidden tab. | A visitor reading the top of the page no longer pays for a clock update every second. It reads Brisbane time again when it resumes. |
| [Base.astro](src/layouts/Base.astro) | Uses visitor intent to prepare at most one Tally navigation. | A small amount of work can overlap the time between choosing and opening a project. |
| [Cloudflare headers](public/_headers) | Reuses the small theme script for an hour. Fingerprinted assets keep the existing year-long cache policy. | Returning visitors can reuse the script before the first paint, reducing a round trip while keeping the selected theme. |

### How to choose an image size

On a 390 pixel phone, the homepage phone frame is 120 CSS pixels wide. Subtract the two 4 pixel borders and the image gets 112 pixels. A high-density screen with three physical pixels per CSS pixel needs **112 × 3 = 336 pixels**. The old browser choice in the test was 420 pixels.

`widths` tells Astro which WebP copies to make. `sizes` tells the browser how wide the image will appear. A visitor downloads the chosen copy. Keeping the high-resolution originals means a larger monitor can still get a sharp image. If you change a frame width in CSS, update both attributes together.

### How prediction works

A prefetch asks for a document early. A prerender lets a supporting browser build a whole page in the background. Both are optional. A normal click always works.

- Only links to [Tally](https://babicean.com/projects/tally/) qualify. Work, Reading and Contact already live on this page. External links do not trigger requests.
- Keyboard focus or a primary press can request the document. A mouse must stay on a project link for 300 ms. The browser must have finished loading the current page.
- A fine pointer, browser support and at least 6 Mbps reported speed allow a prerender hint. Other eligible visits get a low-priority prefetch. Data Saver, a reported network class below 4G or less than 3 Mbps suppresses both. An unreported connection can only receive a prefetch.
- A SHA-256 hash in the content security policy allows that exact speculation rule. It keeps arbitrary inline JavaScript blocked. If the JSON changes, recompute the hash from the built script text, including whitespace.

A font preload competed with the first screen in an early trial. It was left out. The existing self-hosted fonts, colours, shadows, screenshots and theme behaviour stay in place.

## What the tests showed

Local HTTPS, Chromium, 390 × 844, 3× pixel density, 1.6 Mbps down, 150 ms latency and 4× CPU slowdown. Each pair used the same device settings and alternated run order. The baseline was [84d5d37](https://github.com/Babicean/babicean.com/commit/84d5d37068882add51a7bb271716eef1b27b6992). Its built home HTML matched production. The two runs of the Tally test straddled the small carousel arrow fix.

| Median | Before | After |
| --- | ---: | ---: |
| Home, new visit, encoded data | 119 kB | 109 kB |
| Home, screenshot data | 49 kB | 38 kB |
| Home, first visible content | 1.09 s | 0.97 s |
| Home, repeat visit, first visible content | 0.51 s | 0.30 s |
| Tally, new visit, encoded data | 178 kB | 163 kB |
| Tally, first visible content | 0.85 s | 0.85 s |
| Tally, repeat visit, first visible content | 0.47 s | 0.29 s |

These are medians of eight home and six Tally tests per version. Timings varied in both directions between batches. The smaller downloads are the clearest result. Data is the sum of browser-reported encoded bodies with nonzero transfer size, rounded to decimal kB. The test includes a short settling period and excludes Cloudflare's optional analytics. It measures page loads, separate from any speculative navigation. No ranking or real-world speed is guaranteed.

## Check the next change yourself

1. Run `npm ci`, `npm run build` and `node check-performance.mjs`. The [check](check-performance.mjs) catches mismatched rule hashes, missing Person markup and missing image sizes.
2. Open Chrome DevTools → Network. Choose a phone viewport and a slower connection, enable Disable cache and reload. Filter to Img. Pick a screenshot and check its dimensions and transferred bytes.
3. Select that image in Elements. In the Console, `$0.currentSrc` shows the copy the browser picked. Compare `$0.clientWidth * devicePixelRatio` with the file's pixel width.
4. Turn caching back on and open the page again. Inspect theme.js and the files under /_astro/. Look for cached responses. Use Application → Speculative loads to inspect the Tally hint after hovering with a mouse when supported.
5. Check both themes, the footer time, the Contact jump and Tally's arrows. The expected order is 1 → 2 → 3 → 2 → 1. Use the Performance panel to look for layout jumps and long tasks. Repeat on a physical phone when possible.

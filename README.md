# HULUL — Premium Frontend

Frontend-only redesign of https://hululeg.com: a premium look in the style of modern marketing agencies.
The live Laravel site stays in `C:\laragon\www\Hulul-eg`.

Plain HTML + CSS + vanilla JS with no dependencies and self-hosted brand fonts. The output pages open directly in a browser and move cleanly into Laravel Blade.

## Run it
Laragon already serves the folder: **http://localhost/hulul-premium/**

| Page | File (English, at the root; the Arabic copy has the same name under `ar/`) |
|---|---|
| Home (logo preloader on every visit) | `index.html` |
| About | `about.html` |
| Services overview | `services.html` |
| The 6 service pages | `services/strategy-branding.html` · `digital-marketing.html` · `creative-content.html` · `production.html` · `web-apps.html` · `ai-tech.html` |
| Portfolio (filter + lightbox, 40 real projects) | `portfolio.html` |
| Blog | `blog.html` |
| Article (template) | `blog/how-to-choose-agency.html` |
| Careers (filter + apply form) | `careers.html` |
| FAQ (9 real questions from the site, filter by group, FAQPage JSON-LD) | `faq.html` |
| Contact / request a service | `contact.html` (a service can be preselected: `contact.html?service=web-apps`) |
| 404 | `404.html` |
| Design board (all pages, Figma-style) | `design/index.html` |
| Design system | `design/frames/design-system.html` |

## Languages
- **English is the default**: English (LTR) is at the site root, so `http://localhost/hulul-premium/` opens in English. Arabic (RTL) is under `/ar/`. Each language has the same 16 pages.
- The language button in the nav (`EN` / `عربي`) opens **the same page** in the other language. `tools/build.py` works out the link, and both versions get `hreflang` tags.
- The CSS is written with logical properties, so one stylesheet serves both directions. The few direction-specific fixes (arrows, hero overlay, WhatsApp button side, menu animation) are at the end of `main.css` under "ENGLISH / LTR".
- Responsive check: all 32 pages pass with no horizontal overflow at 320, 375, 414, 768, 1024, 1280, 1440 and 1920 px.

## Mohsen (محسن), the Hulul mascot
7 poses in `assets/img/mohsen/` (transparent WebP, 32–48 KB each, cropped from the brand renders):

| Pose | File | Where |
|---|---|---|
| Pointing | `point.webp` | End-of-page CTA on Home, Services and the 6 service pages (mirrored in English) |
| Thumbs up | `thumbs.webp` | Contact form success, Portfolio CTA |
| Jumping | `jump.webp` | Job application success, careers "didn't find a role?" |
| Thinking | `think.webp` | FAQ help card, empty filter results |
| Walking | `walk.webp` | 404 page |
| Waving | `wave.webp` | WhatsApp button greeting, Contact quick-chat card, About and Blog CTA |
| Standing | `stand.webp` | About → "Meet Mohsen" |

Each pose has its own animation, picked by the image file, so a pose moves the same wherever it's placed:
pointing nudges toward the buttons, thumbs up pumps the thumb, jumping crouches/springs/lands, thinking tilts his head side to side, walking strolls back and forth across the 404 and turns around, waving waves three times, and standing breathes (he hops when you hover the About band). The WhatsApp one has its own greeting cycle every 16 seconds.
He appears at most once per screen and is hidden or resized on small screens so he never covers text. Reduced-motion users see him still. The styles are at the end of `main.css` under "MOHSEN".

## Editing pages — important
The HTML files in the root, `services/`, `blog/` and `ar/` are **generated**. Edit the source instead:

```
src/pages/            Arabic pages, built to ar/
src/partials/         layout.html, nav.html, footer.html, sprite.html (icons), preloader.html
src/en/pages/         English pages, built to the site root (default language)
src/en/partials/      English nav, footer, preloader (layout and icons are shared)
tools/build.py        assembles both languages (Python 3.8+, no packages)
```

After any change in `src/`:
```
python tools/build.py
```
- Each page starts with a small header (title, description, which nav item is current).
- `{{base}}` is the path back to the site root (for assets), `{{home}}` is the path to the current language's pages, and `{{alt}}` is the same page in the other language. Every link is relative, so it works on `file://`, on localhost, and in any sub-folder.
- When you add or change a page, update its counterpart in the other language too. If an English page is missing, the switch falls back to the English home page.
- Blade mapping: `layout.html` → `layouts/app.blade.php`, the partials → `@include(...)`, `{{base}}` → `url('/')`.

CSS and JS are **not** generated. Edit `assets/css/main.css`, `assets/css/tokens.css` and `assets/js/main.js` directly.

## Behaviour (assets/js/main.js)
- **Preloader (home page only):** the logo symbol spins in a mint ring while the page loads (at least 1.1s, at most 5s). Then the symbol slides into place, the wordmark wipes in with a shine, and the curtains lift. It is skipped for reduced motion and inside the design board.
- **Nav:** fixed glass pill that gets compact on scroll and hides while scrolling down. Services dropdown on desktop, full-screen mobile menu.
- **Scroll reveal** on sections and cards.
- **Portfolio:** category filter with counts, and a lightbox with keyboard arrows and Esc.
- **Careers:** department filter, and an apply form that opens with the job title filled in.
- **Contact:** service preselect from the URL, timeline chips, file upload.
- **Article:** auto table of contents with the current section highlighted, and a reading progress bar.
- **Forms:** front-end validation and a success message only. Connect them to Laravel endpoints when integrating.

## Brand
- Colors: `#14056B` indigo · `#54E0C5` mint · `#F2BF04` sun (CTA only) · `#F8FAFC` snow
- Fonts: Hacen Tunisia Bold (Arabic) · Myriad Pro (English and numbers)

### Fonts
Self-hosted in `assets/fonts/` (WOFF2, converted from the brand files):
- **Hacen Tunisia**: Light (300), Regular (400, body text), Bold (600–900, headings). It covers Arabic characters only, so English words and Latin digits automatically use Myriad Pro.
- **Myriad Pro**: Light, Regular, Semibold, Bold, subset to Latin (about 23 KB each).
- The two Hacen files used above the fold are preloaded. Google Fonts is no longer loaded.
- `assets/css/fonts-file.css` holds the same fonts inlined. It's only used when a page is opened as `file:///` (Chrome blocks font files there) and is regenerated by `python tools/build.py`.

## Content notes
- Text, numbers, services, portfolio items, client logos, jobs, offices and blog posts come from the live site. Their images load directly from hululeg.com.
- Hero and section photos are Unsplash placeholders. Replace them with Hulul's own team, office and shoot photos.
- Testimonials on the home page are placeholders. Fill them from the reviews in the dashboard.
- Only one article has a local page (the template). The other 5 blog cards link to the live articles until the blog runs from the CMS.
- The FAQs come from the live site (`/faq-questions`). Each service page shows 4 of them and links to the full FAQ page.
- One FAQ answer was updated to match the new structure: "What services does Hulul offer?" now lists the 6 new services. The training courses question was removed, since courses aren't part of the new structure.
- The sub-service lists on the service pages are proposed copy. Review them before launch.

## Next
Blade integration (layouts, partials, forms → Laravel controllers, blog/portfolio/jobs from the database).

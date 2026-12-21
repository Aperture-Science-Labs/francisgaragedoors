# Francis Garage Doors — template site

A fast, dependency-free marketing site for **francisgaragedoors.com** with dedicated
**`/nashville/`** and **`/marietta/`** landing pages. Plain HTML, CSS, and a little
JavaScript — no build step, no framework, no server runtime required.

## Preview it

Windows PowerShell is already installed, so you can run the included zero-dependency
preview server:

```powershell
cd C:\Users\kfran\francisgaragedoors
powershell -ExecutionPolicy Bypass -File .\preview.ps1
```

It opens **http://localhost:4173/** and serves `/nashville/` and `/marietta/` the same way
a real host will. Use `-Port 8080` if 4173 is busy, or `-NoBrowser` to skip opening a window.

You can also just double-click `index.html`, but a local server is better: it tests the
clean city routes and avoids browser restrictions on file paths.

## What's included

```
francisgaragedoors/
├─ index.html              Home page (services, process, FAQ, quote form)
├─ nashville/
│  └─ index.html           /nashville/ landing page (local copy, local FAQ, local schema)
├─ marietta/
│  └─ index.html           /marietta/ landing page (local copy, local FAQ, local schema)
├─ 404.html                Custom not-found page
├─ assets/
│  ├─ css/styles.css       All styling, responsive + reduced-motion support
│  ├─ js/main.js           Nav, FAQ accordion, scroll reveals, form fallback
│  ├─ favicon.svg          Browser icon (amber garage door)
│  └─ img/                 hero-door.jpg (temporary stock hero photo)
├─ robots.txt
├─ sitemap.xml
├─ CNAME                   GitHub Pages custom domain (francisgaragedoors.com)
├─ netlify.toml            Optional Netlify config (publish root, security headers)
├─ .nojekyll               Keeps GitHub Pages from running Jekyll
├─ .gitignore / .gitattributes
├─ preview.ps1             Local preview server
└─ README.md               This file
```

The home hero uses a real photo card. It currently shows a free Unsplash stock photo
(placeholder, not Francis work). Replace it with a photo of your own installed door, or an
approved C.H.I. dealer photo, when you have one (see below).

## City pages

Each route is a real folder with an `index.html`:

```
/nashville/  →  nashville/index.html
/marietta/   →  marietta/index.html
```

Every common static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel, Apache,
nginx) resolves that automatically. Most hosts redirect `/nashville` to `/nashville/`
with a 301, which is the canonical form used in each page's `<link rel="canonical">`
and in `sitemap.xml`. The same applies to `/marietta`.

If you specifically need a city route with **no** trailing slash, set
`trailingSlash: false` on Vercel or enable "Pretty URLs" on Netlify. Either form works
for visitors and search.

### Adding another city later

1. Duplicate the closest city folder (for example `marietta`) and rename it.
2. In the copy, update:
   - `<title>` and `<meta name="description">`
   - `<link rel="canonical">` and `og:url`
   - the hero copy, neighborhood list, local FAQ, and both JSON-LD blocks
   - the visible breadcrumb and the city dropdown in the quote form
3. Add the city to the home page service-area cards/chips and the footer.
4. Add its URL to `sitemap.xml` and cross-link it from the other city pages.

Only create city pages with genuinely local content. Ten thin, near-duplicate pages
compete with each other; a small number of strong ones do not.

## Before you go live — replace these placeholders

| Placeholder | Where | Notes |
|---|---|---|
| **Nashville phone** | Home, Nashville page, 404, JSON-LD, `tel:` links | Set to **(615) 549-7098**. |
| **Marietta phone** | `marietta/index.html` only | Set to **(678) 631-9295**. |
| **Email addresses** | Home + Nashville: `nashville@`; Marietta: `marietta@` | Shown on the pages, in `mailto:` links, JSON-LD, and `llms.txt`. Forwarding is set up at the registrar; the real destination inbox is deliberately not stored in this public repo. See *Contact email* below. |
| **License details** | Footer legal line on all pages | Deliberately left neutral: no license number and no claim of Georgia coverage. Add real, current details only when confirmed. |
| **Hours** | Quote panels, footer | Currently Mon–Fri 7–6, Sat 8–2, Sun closed. |
| **Warranty language** | Home value list, hero | "Workmanship guaranteed" is a claim — make sure your terms back it up. |
| **Service list & cities** | Home + both city pages | Keep only what you actually offer and cover. |
| **Form endpoint** | All three quote forms | Connected to FormSubmit. Marietta uses its coded endpoint; Nashville uses its alias endpoint until its coded endpoint is issued. See below. |

**Both phone numbers are live:** `(615) 549-7098` for Nashville (home page, Nashville
page, 404, JSON-LD, `tel:` links) and `(678) 631-9295` for Marietta (Marietta page,
JSON-LD, `tel:` links).

## Quote forms (FormSubmit)

| Page | Delivered to | Form endpoint |
|---|---|---|
| Marietta | `marietta@` alias (email #1) | `https://formsubmit.co/ajax/2edfa13f54bd678fbd7c80ec1d13d36c` |
| Home, Georgia city picked | same `marietta@` alias | home form `data-alt-action` |
| Home, any other city | `nashville@` alias (email #2) | home form `action` |
| Nashville | `nashville@` alias (email #2) | `https://formsubmit.co/ajax/nashville@francisgaragedoors.com` |

`main.js` posts each form in the background to FormSubmit's AJAX endpoint and shows the
inline success or error paragraph. Forms still pointing at `REPLACE_ME` show the honest
"nothing was sent" message instead.

### How the FormSubmit setup works

- **Recipients are aliases, never the real inboxes.** Each endpoint goes to a
  `@francisgaragedoors.com` alias, which the registrar forwards to the real inbox. The real
  destination addresses must never be committed to this public repo.
- **Home-page routing.** The home form has `data-alt-action` (Marietta endpoint) and
  `data-alt-cities`. If the visitor picks Marietta, East Cobb, Kennesaw, Smyrna, or Roswell,
  `main.js` sends that lead to the Marietta endpoint; everything else goes to Nashville.
- **Activation is required once per address.** The first submission to a new endpoint
  triggers an activation email to that alias. While it is unactivated FormSubmit answers
  with HTTP 200 and `success: "false"` ("This form needs Activation"), so the page shows the
  error paragraph. Click the activation link in the forwarded inbox, then submit again.
- **Coded endpoints.** After activation FormSubmit sends a random string that hides the
  address. Marietta's code is `2edfa13f54bd678fbd7c80ec1d13d36c`; it is used on the Marietta
  page and as the home form's Marietta alternative. Nashville still uses its plain alias
  endpoint. When its code arrives, replace
  `https://formsubmit.co/ajax/nashville@francisgaragedoors.com` in both `index.html` and
  `nashville/index.html`.
- **Hidden fields.** `_subject` sets the email subject, `_template=table` formats the email,
  `_captcha=false` is needed for background sending, and `_honey` is a hidden spam trap. The
  visitor's `email` field becomes the Reply-To automatically; `page` records which page the
  lead came from.
- **Free service limits.** FormSubmit has no account or published paid plan and advertises
  unlimited forms and submissions, rate-limited. Submissions are kept for 30 days for
  recovery and there is no dashboard. A privacy policy page should be linked in the footer.

### Contact email

The site publishes two addresses:

- `nashville@francisgaragedoors.com` on the home and Nashville pages.
- `marietta@francisgaragedoors.com` on the Marietta page.

Each address appears in the visible contact block, the `mailto:` link, the business
JSON-LD (including the matching `contactPoint`), and `llms.txt`.

**How forwarding works.** The addresses are only aliases; the real inbox they forward to
lives outside this repository and must never be committed here, because the site repo is
public. At the time of writing the domain's nameservers are Squarespace Domains
(`ns-cloud-b*.googledomains.com`) and its MX records point at Mailgun
(`mxa`/`mxb.mailgun.org`). Email forwarding is configured in the registrar's domain
settings, not in Mailgun routes. If Squarespace forwarding asks to replace the MX records,
that is expected; leave the GitHub Pages `A` and `www CNAME` records alone.

To verify forwarding after a change, check the MX records and send a test message to each
address from an outside inbox. Only publish an address once its forward has been tested.

There is no DMARC record yet. A starter record such as
`_dmarc` TXT `v=DMARC1; p=none; rua=mailto:nashville@francisgaragedoors.com` can be added
later to watch reports before tightening the policy.

## Deploy from Git (GitHub Pages)

The live site is published from this repository with GitHub Pages. Every push to `main`
rebuilds it in about a minute — no build step and no Netlify account.

**Repository:** <https://github.com/Aperture-Science-Labs/francisgaragedoors>  
**Pages preview:** <https://aperture-science-labs.github.io/francisgaragedoors/>  
**Production:** <https://francisgaragedoors.com/>

### Current Pages setup

- Source: `main` branch, `/` (repository root)
- `.nojekyll` stops Jekyll from processing the static files
- `404.html` is the custom not-found page
- `CNAME` sets the custom domain to `francisgaragedoors.com`
- The repository is public, which is what makes Pages free on GitHub Free for
  organizations

If Pages is ever disabled, re-enable it at **Settings → Pages → Deploy from a branch →
`main` / `/ (root)`**. Organization owners must also allow public Pages under
**Organization Settings → Member privileges → Pages creation → Public**.

To clone the repo on another machine:

```powershell
git clone https://github.com/Aperture-Science-Labs/francisgaragedoors.git
```

### Point the Squarespace domain at GitHub Pages

DNS stays at Squarespace. Change only the web records; keep the nameservers and every
Mailgun record.

Current values (for rollback):

```
Apex A:     198.49.23.145
www CNAME:  ext-sq.squarespace.com
MX:         mxa.mailgun.org / mxb.mailgun.org
TXT:        v=spf1 include:mailgun.org ~all
```

At **Squarespace → Domains → francisgaragedoors.com → DNS Settings**:

1. Remove the apex `A` record pointing to `198.49.23.145`.
2. Add four apex `A` records:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
3. Change the `www` `CNAME` from `ext-sq.squarespace.com` to
   `aperture-science-labs.github.io`.
4. Leave every `MX`, `TXT`, DKIM, and Mailgun record untouched.
5. Wait for DNS to propagate, then open **GitHub → Settings → Pages** and enable
   **Enforce HTTPS** once the certificate is issued.

If the web records are locked as Squarespace site presets, disconnect the domain from the
Squarespace site first so they become editable.

### Day-to-day workflow

```powershell
git add .
git commit -m "Update Nashville FAQ"
git push
```

That is the whole loop. GitHub Pages deploys in about a minute.

### Alternative hosts

- **Netlify:** public repos deploy free; organization-owned private repos require Pro
  ($20/month). Build command blank, publish directory `.`.
- **Cloudflare Pages:** free with private repos, but an apex custom domain requires moving
  the domain to Cloudflare DNS. Recreate the Mailgun records first.
- **Traditional hosting / cPanel:** upload the repo contents to `public_html`, or clone
  the repo there and pull on each change.

### Deploying without Git (traditional hosting)

Upload the **contents** of `francisgaragedoors` into `public_html` (not the folder itself).
Keep the `nashville`, `marietta`, and `assets` folders intact. Ensure directory indexes are
on (they are by default on Apache and most shared hosts).

After launch:

- Add the domain to [Google Search Console](https://search.google.com/search-console) and
  submit `https://francisgaragedoors.com/sitemap.xml`.
- Check that `/nashville/` and `/marietta/` return 200 and their canonical tags are right.
- Run [PageSpeed Insights](https://pagespeed.web.dev/) on the home page and both city pages.
- Update `lastmod` dates in `sitemap.xml` when content changes.

## Content, claims, and photos

A few deliberate choices in this template:

- **Manufacturer.** New door installations use **C.H.I. Overhead Doors**, linked to
  <https://www.chiohd.com/> from the "New door installation" card on all three pages and
  noted in `llms.txt`.
- **No invented reviews.** There is no testimonial section with fake names or star ratings.
  Add real Google reviews when you have them (and keep the source honest).
- **No fake "24/7" or "same-day guaranteed" claims.** Copy says "when schedule allows."
- **Permit language is general, not legal advice.** The FAQ copy reflects the common
  Metro Nashville and City of Marietta rule for like-for-like replacements on 1–2 family
  homes. Rules change and exceptions exist — verify with the local code office, and have
  your own contracts/claims reviewed.
- **Licensing.** Tennessee and Georgia rules differ by state, county, and project size.
  Add your real license and insurance details only when they are current for the state and
  scope of work. The site deliberately avoids a blanket "licensed in both states" claim.
- **Georgia coverage.** Marietta and Cobb County are described as a service area, not a
  second office. Don't imply a local Marietta address or response times you can't meet.
- **Photos.** `assets/img/hero-door.jpg` is a temporary free Unsplash placeholder
  (<https://unsplash.com/photos/modern-garage-doors-on-a-white-house-3qRx6B4cT6g>),
  used for the home hero card and `og:image`. Real before/after photos of your own work
  will do more for conversion than any stock image, so swap it out when you can.
  Recommended sizes:
  - Hero/job photo: 1600×1200 or larger, compressed WebP/JPEG (the current file is 900×600)
  - Service thumbnails: 800×600
  - Use descriptive `alt` text ("New insulated steel garage door, Hendersonville TN")
- **Logo.** The mark is inline SVG; there is no image file to replace unless you want one.
  Keep the amber square or swap the SVG paths for your own mark.

## Small customizations

**Colors** live at the top of `assets/css/styles.css`:

```css
--ink: #15181a;      /* near-black */
--paper: #faf7f1;    /* page background */
--cream: #f3ece1;    /* alternating sections */
--amber: #f0a83c;    /* accent + buttons */
```

Change those five values and the whole site re-themes. Keep the contrast between text and
background strong.

**Fonts** are Barlow Condensed (headings) and Inter (body), loaded from Google Fonts with
system fallbacks. To self-host them later, download the WOFF2 files, put them in
`assets/fonts/`, and replace the `<link>` tags with `@font-face` rules.

**Analytics / call tracking** can go just before `</body>` on each page. If you add a
tracking script that also affects the form, retest the form afterward.

## Accessibility & browser support

- Keyboard-navigable nav and FAQ, visible focus rings, skip link.
- `prefers-reduced-motion` disables animation and smooth scrolling.
- Semantic headings, labeled form fields, and status messages with `role="status"`.
- Tested layout breakpoints at 1080, 900, and 640 px.
- JavaScript is progressive enhancement: content and links work without it.

## SEO and AI-search setup

Structured data lives inline in each page's `<head>` and is kept in sync with the
visible copy. If you change an FAQ question or answer on the page, change it in the
`FAQPage` block too — mismatched markup is worse than none.

| Signal | Where | Notes |
|---|---|---|
| `HomeAndConstructionBusiness` | All pages | Shared `@id` so search engines treat it as one entity. Includes `contactPoint` per city and a `hasOfferCatalog` of the six services. |
| `FAQPage` | All pages | Mirrors the visible FAQ word for word. Do not add questions the page does not show. |
| `BreadcrumbList` | City pages | Home → city. |
| `openingHoursSpecification` | All pages | Mon–Fri 07:00–18:00, Sat 08:00–14:00. Must match the hours printed in the footer. |
| `llms.txt` | Site root | Plain-language facts for AI answer engines. Update it when hours, numbers, or service areas change. |

Deliberately absent, because the facts are not confirmed yet: `aggregateRating`,
`review`, `sameAs` (no real social/GBP URLs to point at), a public `streetAddress`,
and any licence number. Add them only with real values.

Still worth doing when you have the assets:

- **Replace the temporary stock hero photo** with a real job photo of your own work;
  `og:image` and `twitter:card` are already wired to the hero image on the home page.
- **A Google Business Profile** per real service area, linked back with `sameAs`.
- **A privacy policy**, linked in the footer, before the quote form is connected.

## QA checklist before launch

- [x] Nashville phone number replaced on home, Nashville, 404, and JSON-LD
- [x] Marietta phone number replaced on `marietta/index.html`
- [x] Licensing wording deliberately neutral — no license number, no GA coverage claim
- [x] HTTPS enforced on the apex and `www`, certificate issued by GitHub
- [x] `FAQPage`, service catalog, contact points, and corrected hours in structured data
- [x] `llms.txt` published for AI answer engines
- [ ] `nashville@` and `marietta@` forwarding tested from an outside inbox
- [ ] `/nashville/` and `/marietta/` load directly over HTTPS; home ↔ city links work
- [ ] Nashville ↔ Marietta cross-links work
- [ ] All `mailto:` and `tel:` links work on a phone
- [x] Hero photo added with `og:image` and `twitter:card` (temporary stock placeholder)
- [ ] Replace temporary stock hero photo with a real Francis job photo
- [ ] Privacy policy added and linked in the footer
- [ ] FormSubmit activation for `marietta@` and `nashville@` completed and a live test lead received in each inbox
- [ ] Google Search Console + sitemap submitted
- [ ] Address and claims reviewed for accuracy in both TN and GA

# Francis Garage Doors — template site

A fast, dependency-free marketing site for **francisgaragedoors.com** with a dedicated
**`/nashville/`** landing page. Plain HTML, CSS, and a little JavaScript — no build step,
no framework, no server runtime required.

## Preview it

Windows PowerShell is already installed, so you can run the included zero-dependency
preview server:

```powershell
cd C:\Users\kfran\francisgaragedoors
powershell -ExecutionPolicy Bypass -File .\preview.ps1
```

It opens **http://localhost:4173/** and serves `/nashville/` the same way a real host will.
Use `-Port 8080` if 4173 is busy, or `-NoBrowser` to skip opening a window.

You can also just double-click `index.html`, but a local server is better: it tests the
clean `/nashville/` route and avoids browser restrictions on file paths.

## What's included

```
francisgaragedoors/
├─ index.html              Home page (services, process, FAQ, quote form)
├─ nashville/
│  └─ index.html           /nashville/ landing page (local copy, local FAQ, local schema)
├─ 404.html                Custom not-found page
├─ assets/
│  ├─ css/styles.css       All styling, responsive + reduced-motion support
│  ├─ js/main.js           Nav, FAQ accordion, scroll reveals, form fallback
│  ├─ favicon.svg          Browser icon (amber garage door)
│  └─ img/                 Empty — add real photos here
├─ robots.txt
├─ sitemap.xml
├─ netlify.toml            Netlify config (publish root, security headers)
├─ .nojekyll               Keeps GitHub Pages from running Jekyll
├─ .gitignore / .gitattributes
├─ preview.ps1             Local preview server
└─ README.md               This file
```

The hero "door" is drawn with CSS, so the site looks complete before you have photos.
Swap in real job photos when you have them (see below).

## The `/nashville` endpoint

The route is a real folder with an `index.html`:

```
/nashville/  →  nashville/index.html
```

Every common static host (Netlify, Cloudflare Pages, Vercel, GitHub Pages, Apache,
nginx) resolves that automatically. Most hosts redirect `/nashville` to `/nashville/`
with a 301, which is the canonical form used in the page's `<link rel="canonical">`
and in `sitemap.xml`.

If you specifically need `/nashville` with **no** trailing slash, set `trailingSlash: false`
on Vercel or enable "Pretty URLs" on Netlify. Either form works for visitors and search.

### Adding another city later

1. Duplicate the `nashville` folder and rename it (e.g. `hendersonville`).
2. In the copy, update:
   - `<title>` and `<meta name="description">`
   - `<link rel="canonical">` and `og:url`
   - the hero copy, neighborhood list, local FAQ, and both JSON-LD blocks
   - the visible breadcrumb
3. Add the city to the home page service-area section and footer.
4. Add its URL to `sitemap.xml`.

Only create city pages with genuinely local content. Ten thin, near-duplicate pages
compete with each other; two strong ones do not.

## Before you go live — replace these placeholders

| Placeholder | Where | Notes |
|---|---|---|
| **(615) 555-0142** | Both pages, 404, JSON-LD, `tel:` links | Replace every `+16155550142` too. Use your real business line. |
| **hello@francisgaragedoors.com** | Both pages, JSON-LD | Create the mailbox or change it. |
| **License number** | Footer text | Add your actual TN license/registration number where it says "available on request". |
| **Hours** | Quote panels, footer | Currently Mon–Fri 7–6, Sat 8–2, Sun emergency only. |
| **Warranty language** | Home value list, hero | "Workmanship guaranteed" is a claim — make sure your terms back it up. |
| **Service list & cities** | Home + Nashville | Keep only what you actually offer and cover. |
| **Form endpoint** | Both quote forms | See below. Until wired, the form shows a confirmation saying nothing was sent. |

**Phone number is a 555 placeholder.** It will not ring. Replace it before sharing the site.
The phone appears in both HTML pages, the 404 page, the JSON-LD, and every `tel:` link.

## Wire up the quote form

The forms are plain HTML with `action="https://formspree.io/f/REPLACE_ME"`. Pick one:

### Option A — Formspree (works on any host)

1. Create a free form at [formspree.io](https://formspree.io) using your email.
2. Copy the form ID from the endpoint (the part after `/f/`).
3. In **both** `index.html` and `nashville/index.html`, replace `REPLACE_ME` with that ID.

When the placeholder is gone, `main.js` stops intercepting and lets the browser submit
normally. Formspree emails you each request.

### Option B — Netlify Forms (only if hosting on Netlify)

1. Add `netlify` (or `data-netlify="true"`) to each `<form>`.
2. Remove the `action` attribute, or set `action="/thanks.html"` and add a thank-you page.
3. Add `<input type="hidden" name="form-name" value="quote">` so Netlify recognizes it.
4. Submissions appear under **Forms** in the Netlify dashboard.

Either way, test a real submission before pointing the domain at the site.

## Deploy from Git (recommended)

Deploying from a repository means the live site always matches the latest commit: edit,
commit, push, and the host rebuilds automatically. No manual re-uploading.

**This repository:** <https://github.com/Aperture-Science-Labs/francisgaragedoors>
(branch `main`, private).

### 1. Repository status

The repo and first commit are already in place. To clone it on another machine:

```powershell
git clone https://github.com/Aperture-Science-Labs/francisgaragedoors.git
```

If you ever need to create it from scratch again:

**With GitHub CLI** (after `gh auth login`):

```powershell
gh repo create Aperture-Science-Labs/francisgaragedoors --private --source=. --remote=origin --push
```

**Or in the browser:**

1. Open `https://github.com/organizations/Aperture-Science-Labs/repositories/new`.
2. Name it `francisgaragedoors`, choose **Private**, and do **not** initialize it with a
   README, license, or `.gitignore` (this folder already has one).
3. Connect and push the local commit:

```powershell
git remote add origin https://github.com/Aperture-Science-Labs/francisgaragedoors.git
git push -u origin main
```

### 2. Connect Netlify to the repository

1. Netlify → **Add new site** → **Import an existing project** → **GitHub**.
2. Install/authorize the **Netlify GitHub App** for `Aperture-Science-Labs`, granting
   access to `francisgaragedoors` only. The repo is private, so this step is required.
   Installing an app on an organization normally needs an **organization owner**. The
   owner of `Aperture-Science-Labs` is `kyle-francis`; sign in to Netlify with that GitHub
   account for this step. The `aperture-labs-glados` account is a member with admin rights
   on the repo, which is enough to push but not to install an org-wide app.
3. Build command: leave **blank**. Publish directory: `.` (already set in `netlify.toml`).
4. Click **Deploy**. The site gets a `*.netlify.app` URL first.
5. Test the home page, `/nashville/`, and the form on that URL. Leave the custom domain
   for the next step.

Every push to `main` triggers a new deploy. Pull requests get deploy previews, and the
**Deploys** tab can roll back to any earlier commit.

### 3. Point the Squarespace domain at Netlify

The domain and DNS stay at Squarespace; Netlify only needs two web records changed.
**Do not change the nameservers.** As of 7 Dec 2026 this domain also has Mailgun MX and
SPF records — moving all DNS to Netlify would break email unless those records are
recreated first.

Current DNS (for rollback):

```
Nameservers:  ns-cloud-b1..b4.googledomains.com  (Squarespace-managed)
Apex A:       198.49.23.145
www CNAME:    ext-sq.squarespace.com
MX:           mxa.mailgun.org / mxb.mailgun.org
TXT:          v=spf1 include:mailgun.org ~all
```

1. In Netlify: **Domain management** → **Add a domain** → `francisgaragedoors.com`.
   Choose **external DNS** (not Netlify DNS). Netlify displays the exact records; do not
   copy values from a blog post, because they can change. Typically:
   - `A` record for `@` → `75.2.60.5`
   - `CNAME` for `www` → `<your-site>.netlify.app`
   - Sometimes a `TXT` record named `NETLIFY` for domain verification — add it if shown.
2. In Squarespace: **Domains** → `francisgaragedoors.com` → **DNS Settings**.
3. Delete or disable **only** the apex `A` record and the `www` `CNAME` above. If they
   are locked as Squarespace site presets, disconnect the domain from the Squarespace
   site first so the records become editable.
4. Add the Netlify records exactly as shown. Leave every `MX`, `TXT`, DKIM, and Mailgun
   record untouched.
5. Wait for DNS propagation (often minutes, up to 24–48 hours).
6. Netlify → **Domain management** → **HTTPS** → **Verify DNS configuration**, then
   provision the certificate. Turn on **Force HTTPS**.
7. Pick one primary host (`www` or the apex) and let Netlify redirect the other.

If Squarespace currently hosts a live site on this domain, changing these records takes
it offline. Do the switch only after the Netlify URL is tested.

If you ever move to Netlify DNS, first recreate the Mailgun `MX`, SPF, and DKIM records
inside Netlify — otherwise mail to the domain can stop.

### 4. Day-to-day workflow

```powershell
git add .
git commit -m "Update Nashville FAQ"
git push
```

That is the whole loop. Netlify deploys in about a minute.

### Netlify Drop (quick preview, no Git)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag the whole `francisgaragedoors` folder onto the page.
3. Confirm `/nashville/` loads and the form works on the temporary URL.

Good for a quick look, but it does not update when the repo changes.

### Other hosts from the same repository

- **Cloudflare Pages:** connect the GitHub repo, framework **None**, build command blank,
  output directory `/`. HTTPS and custom domains are handled in the dashboard.
- **Vercel:** import the repo, framework **Other**, build command blank, output `.`.
- **GitHub Pages:** works from the repo root. Pages on a **private** repo requires a paid
  GitHub plan; otherwise the repo must be public. Settings → Pages → *Deploy from a
  branch* → `main` / `/ (root)`. `.nojekyll` is included. A custom apex domain needs
  GitHub's A records plus a `www` CNAME.
- **Traditional hosting / cPanel:** upload the repo contents to `public_html`, or clone
  the repo there and pull on each change.

### Deploying without Git (traditional hosting)

Upload the **contents** of `francisgaragedoors` into `public_html` (not the folder itself).
Keep the `nashville` and `assets` folders intact. Ensure directory indexes are on (they are
by default on Apache and most shared hosts).

After launch:

- Add the domain to [Google Search Console](https://search.google.com/search-console) and
  submit `https://francisgaragedoors.com/sitemap.xml`.
- Check `https://francisgaragedoors.com/nashville/` returns 200 and its canonical tag is right.
- Run [PageSpeed Insights](https://pagespeed.web.dev/) on both pages.
- Update `lastmod` dates in `sitemap.xml` when content changes.

## Content, claims, and photos

A few deliberate choices in this template:

- **No invented reviews.** There is no testimonial section with fake names or star ratings.
  Add real Google reviews when you have them (and keep the source honest).
- **No fake "24/7" or "same-day guaranteed" claims.** Copy says "when schedule allows."
- **Permit language is general, not legal advice.** The Nashville FAQ reflects the common
  Metro Nashville rule for like-for-like replacements on 1–2 family homes. Rules change and
  exceptions exist — verify with Metro Codes, and have your own contracts/claims reviewed.
- **Licensing.** Tennessee rules vary by county and project size (including the Home
  Improvement license in Davidson County). Add your real license details only when current.
- **Photos.** The `assets/img/` folder is empty. Real before/after photos of your own work
  will do more for conversion than any stock image. Recommended sizes:
  - Hero/job photo: 1600×1200 or larger, compressed WebP/JPEG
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

## QA checklist before launch

- [ ] Real phone number replaced everywhere (search for `555-0142` and `+16155550142`)
- [ ] Real email and license number in place
- [ ] Form endpoint replaced and a live test submission received
- [ ] `/nashville/` loads directly, home ↔ Nashville links work
- [ ] All `mailto:` and `tel:` links work on a phone
- [ ] Photos added and compressed (if using any)
- [ ] Privacy policy linked in the footer before collecting form submissions
- [ ] Google Search Console + sitemap submitted
- [ ] Address/claims reviewed for accuracy

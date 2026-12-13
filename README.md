# kianahaghighat.cv

Personal architectural, BIM, and academic portfolio website for **Kiana Haghighatnejad Chobari** — Architect, BIM Designer, and interdisciplinary researcher in building energy performance, climate-responsive design, Life Cycle Assessment (LCA/EPD), urban microclimate, and computational building analysis.

## Structure

Zero-build, fast-loading static site ready for **GitHub Pages** or **Cloudflare Pages**:

- `index.html` — Semantic HTML5, SEO meta tags, `hreflang` alternates, Open Graph cards, and JSON-LD `Person` schema
- `styles.css` — Vanilla CSS architectural editorial design system (*Alabaster, Venetian Rosewood & Olive Sage* light theme; *Velvet Espresso & Dusty Blush-Clay* dark theme), arched monograph hero frame, Persian `Vazirmatn` typography, full RTL mirroring, and print monograph stylesheet
- `data.js` — Canonical CV links, Q1 DOIs, conference papers, books, Politecnico di Torino thesis archive, One Click LCA verified credentials, and categorized technical skills
- `i18n.js` — Complete 5-language localization (`en`, `it`, `de`, `fr`, `fa`) with direct link support (`?lang=en|it|de|fr|fa`)
- `app.js` — Language & theme switchers, interactive publication tabs/filters/search, one-click APA & BibTeX citation copy, experience track filter, skills domain filter, toast notifications, and scroll spy
- `assets/` — Downloadable CV PDF (`Kiana_Haghighatnejad_Chobari_CV.pdf`) and optimized hero visuals (`arch-daylight-study.webp` / `.jpg`)
- `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `favicon.svg` — Static hosting & SEO configuration

## Local Preview

```bash
python3 -m http.server 8080
```

## Deploying to `kianahaghighat.cv` (from ola.cv)

> **Note on `ola.cv` status:** Newly registered `.cv` domains on `ola.cv` typically take **2–5 hours** to change from `inactive` to `active`. Once active, configure DNS records or custom nameservers — do **not** use the *Redirects* tab for hosting (Redirects only forward visitors to another URL).

### Option A: GitHub Pages (Direct from this repository)

1. Merge the site changes into `main` on `github.com/kiana01993/kianahaghighat.cv`.
2. In GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `/ (root)`**.
3. The included `CNAME` file automatically sets the custom domain to `kianahaghighat.cv`.
4. In `ola.cv` → **DNS Management** for `kianahaghighat.cv`, add these records:
   - **A** records for `@` (root):
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **CNAME** record for `www` → `kiana01993.github.io`
5. Once DNS propagates, enable **Enforce HTTPS** in GitHub Pages settings.

### Option B: Cloudflare Pages (Recommended for global edge CDN & automatic SSL)

1. Add `kianahaghighat.cv` to a free Cloudflare account and copy the two assigned Cloudflare nameservers.
2. In `ola.cv`, disable DNSSEC (if enabled) and replace the domain's **Nameservers** with Cloudflare's two nameservers.
3. In Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git** → select `kiana01993/kianahaghighat.cv`:
   - **Framework preset**: `None`
   - **Build command**: *(leave blank)*
   - **Build output directory**: `/`
4. Under the Pages project's **Custom domains**, add `kianahaghighat.cv` and `www.kianahaghighat.cv`.
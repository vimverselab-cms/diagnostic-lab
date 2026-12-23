# Niriksha Diagnostics

A diagnostic laboratory theme for Dhaka in a calm "Niriksha" look: instant test search with keyboard suggestions, categories and filtered test cards, health-check packages with honest savings and a compare sheet, plain-language test pages with preparation and turnaround, and a home sample collection booking with a 7-day slot picker that hands off to WhatsApp. A visible medical disclaimer is built in; the site never diagnoses or interprets results.

**Live preview:** https://vimverselab-cms.github.io/diagnostic-lab/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/booking`, `/policy`, `/test`.

# Niriksha Diagnostics — diagnostic lab theme

A calm, trustworthy theme for a diagnostic laboratory with home sample collection in Dhaka.

## Pages

| Route | What it does |
|---|---|
| `/` | Instant test search with keyboard suggestions, categories, filterable test cards, health-check packages with savings and a compare sheet, profiles, how home collection works, reviews, areas and fees, FAQ, contact |
| `/test?id=cbc` | One test in plain language: what it measures, sample and container, preparation and fasting, turnaround, sample price, packages that include it, related tests; linkable tabs |
| `/booking` | Selected tests, quick-add packages, area fee, 7-day × 3-window slot picker, patient details with inline errors, fasting confirmation, WhatsApp hand-off, success screen, saved patient (this browser only) |
| `/policy#disclaimer` | Privacy, terms, refund & reschedule, medical disclaimer (tabs, linkable by hash) |

## Owner settings

- `public/assets/js/config.js` — brand, WhatsApp number, contact, collection fees, free-collection threshold, booking days, same-day lead time, storage keys.
- `public/assets/js/data.js` — categories, sample types, tests, packages and profiles (savings are calculated), slot windows, areas, reviews, FAQs.

No payment is taken anywhere. Every request is a WhatsApp message that the lab confirms by reply. The site never diagnoses or interprets results; keep the medical disclaimer visible.

## 1. Fork

Open https://github.com/vimverselab-cms/diagnostic-lab and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Tests, packages and profiles, prices, sample types, areas, collection windows and fees, FAQs and the WhatsApp number | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).

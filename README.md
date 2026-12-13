# AIO

Official product, Privacy Policy and Support website for AIO.

- Website: https://aiofinanceapp.github.io/
- Privacy: https://aiofinanceapp.github.io/privacy/
- Support: https://aiofinanceapp.github.io/support/
- Contact: aiofinancesupport@gmail.com

## Local preview
Requires Node.js; no package installation is needed.

    node scripts/build.mjs
    node scripts/preview.mjs

Open http://127.0.0.1:4173/. Ctrl+C stops the preview.
On Windows, Preview.cmd runs the same local preview.

## Maintain
src/index.html owns the shared shell. src/home.html owns the homepage, and src/features.html links to the four focused feature pages under src/feature-*.html. src/privacy.html and src/support.html own the policy and support content. src/product.css supplies shared styling. Edit these sources and rebuild; never edit dist by hand.
Product imagery comes from AIO app renders. Sample PDFs use AIO report output with fictional data. Keep development evidence and browser captures outside the website source.
There is no backend, analytics integration, external font, tracking cookie or contact form. GitHub Pages supplies static hosting; its own data practices are described in the policy.

## Validate
Run node scripts/build.mjs and node scripts/check.mjs.
For strict browser JavaScript checking with an existing TypeScript installation, set TYPESCRIPT_PATH to its typescript/lib/typescript.js file and run node scripts/typecheck.mjs.
With ESLint 9 available on PATH, run `npm run lint` to lint the public JavaScript and website scripts. Preview, build and hosting do not require ESLint.

For browser verification, set BROWSER_PATH to the local Edge executable and run `node scripts/browser-review.mjs`. This starts a local preview on port 4173. Use REVIEW_DIR to direct the 16 full-page renders and validation results to a separate review folder.

## Publication
site.config.json owns the policy effective date. It records the real publication date; keep that date unless the policy is revised. New policy dates must reflect actual approved publication, not a placeholder or invented historical date.
The manual Publish approved website GitHub Actions workflow runs the production build and checks, then uploads only dist to GitHub Pages. It does not run on every push. Pages uses the GitHub Actions source. Publication and future site changes require owner authorization.

site.config.json also controls the two store listings, owner-confirmed storefront pricing, and supported-build notes for optional cloud features. Set a platform to `live` only after its official public listing is confirmed. Add that platform's official badge at the path named in scripts/storefront.mjs. Each store has an independent status, optional launchMonth (YYYY-MM) and optional live priceLabel. Leave unconfirmed values null. Dates never activate purchase links. A live listing supersedes its planned month. Test each platform alone and together with node scripts/check.mjs. The build checks listing format and badge presence. Verify that the listing belongs to AIO and that the privacy policy describes the approved release before publication. Never add private beta links, financial profiles, application source, private audit documents, browser profiles, backups or credentials to this repository.

The shared storefront helper in scripts/storefront.mjs supplies the navigation action, launch message, offer, pricing FAQ and platform notes. Configure each listing in site.config.json. The footer year advances at the first site rebuild after January 1 in Chicago. Rebuild and publish with approval to roll over the static footer. Keep the policy effective date independent.

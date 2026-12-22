

## Automatic tests

Every push runs the tests on GitHub (`.github/workflows/ci.yml`, about 4 minutes, free for a public repository). When `main` fails, GitHub opens an issue for the repository owner. Do not merge a branch with a red cross.

What is tested:
- **Access.** Every API route is found in the source and tried without a login, as an ordinary customer and as another customer. A new route that takes an id fails until it is added to `test/app/access.test.js`.
- **Payments.** Prices, forged and repeated Razorpay messages, renewals, plan changes, cancelling, refunds. A local stand-in plays Razorpay.
- **Sites.** Subdomains, unpublished and expired sites, sign-up, contact form, the daily trial job.
- **Templates.** Every folder in `src/components/templates` against the template rules, then opened in a browser on a computer and a phone.
- **The main journey** in a browser: build a site, sign up, see it live, sign in again.

What is not tested: Google sign-in, real Razorpay, real email delivery, AI resume reading, logo lookups, analytics counting, most dashboard screens, a page whose outside files do not load (some 3D templates load lighting or a font from another website), fully animated 3D scenes (they run with reduced motion), and whether a page looks good.

Faults that existed before the tests are listed in `test/known-issues.json` (templates), in `eslint-suppressions.json` (lint), and in the test marked "known fault" (custom domains do not open yet). They do not turn the tests red, but new ones do. Never add to these lists to get a green run. `verify/` records which small rule checks were proven to notice planted mistakes.

On your own computer:

```bash
npm ci && npm ci --prefix test
npm test                 # rules and templates, needs nothing running

# The rest needs MongoDB on port 27017. It uses only the database portfolify_test.
npm run test:build && npm run test:start   # leave running. This puts a test build in .next: run `npm run build` again before `npm start`
npm run test:app
npx --prefix test playwright install chromium && npm run test:browser
```

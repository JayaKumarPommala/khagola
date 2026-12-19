# Astro-Kalachakra on GitHub Pages

[Live application](https://vedicastronomy.github.io/) · [Project mirror](https://jayakumarpommala.github.io/khagola/) · [Published source revision](https://jayakumarpommala.github.io/khagola/revision.txt) · [Workflow](../.github/workflows/astro-pages.yml) · [Actions runs](https://github.com/JayaKumarPommala/khagola/actions?query=branch%3Aengine%2Fastro-kalachakra)

The [Linux executable](server.md) also serves its own UI and dynamic API on the same origin. The Docker job runs that service temporarily for testing. Only the static Pages bundle is published to GitHub Pages.

## Release process

Push changes to `engine/astro-kalachakra`. The workflow runs on every push to this branch, including documentation changes. GitHub Pages serves the root of `gh-pages`. Keep that branch dedicated to generated site files. Manual changes there bypass the validation workflow and can be overwritten on the next release.

1. The [Linux service](server.md) is built and compared with the CLI via `make server-test`. An independent job builds and tests the unprivileged Docker image. The read-only validation job checks out the pushed revision. On Ubuntu x86-64 it runs `make test`, `make client-test`, `make sanitize` and `make verify-native`. See [coverage and tolerances](verification.md).
2. `make pages` assembles the web assets, WebAssembly engine and JS adapter under `build/khagola/`. It rewrites the two loader paths for the project URL, rejects unexpected files and checks the packaged module with both JSON and XML.
3. Chrome checks the Linux option using a temporary loopback server. The [browser test](../tests/pages.cjs) serves the staged files under `/khagola/` on loopback. It checks the Personal and Research views, chart rendering, city lookup, time zone and horizontal overflow in Chrome at 1440, 390 and 320 CSS pixels. The narrow runs emulate mobile screens. Benchmarks do not determine release eligibility.
4. Only a successful validation job uploads the site. Publication requires both validation and container checks to pass. The publisher downloads the artifact from that run, checks its revision and skips an outdated branch head. It pushes the tested files to `gh-pages` without force and allows the branch-triggered Pages build to finish. If no matching build is visible after one minute, the workflow requests one explicitly.
5. The last step checks the public revision and compares the served HTML, WebAssembly, adapter and loader bytes with the artifact. Allow a few minutes for publication and cache propagation.

The publish job alone gets repository contents and Pages write permissions. It uses the short-lived Actions token. No personal access token or deploy key is required. Release runs are serialized. During rapid pushes GitHub may replace an older pending run with the latest one.

## Local checks

Run the following commands from a clean checkout on Linux. The Playwright driver is a test dependency. Set CHROMIUM to the installed Chrome or Chromium executable.

```sh
sudo apt-get install libmicrohttpd-dev
make server-test
make test
make client-test
make sanitize
make verify-native
make pages REVISION="$(git rev-parse HEAD)"
npm install --prefix build/qa --ignore-scripts --no-save playwright-core@1.62.1
NODE_PATH="$PWD/build/qa/node_modules" CHROMIUM="$(command -v google-chrome)" node tests/pages.cjs
```

## When a run fails

- A validation failure prevents the publisher from starting. Fix the first failing check and push again.
- For a publication failure, compare the public revision with the source SHA in the run. A deployment can already be visible when a verification request fails. Inspect the Pages build and deployment run before retrying.
- Rerun failed jobs for a transient build failure. For a regression, revert the offending source change on the engine branch and push the revert through the same checks. Avoid editing generated files to roll back.

## VedicAstronomy

[The organization site](https://vedicastronomy.github.io/) uses the same tested release as the project site. On every navigation the organization page reads the public revision from the project, loads the matching `vedic.js` module, and confirms that the revision embedded in the module agrees. This module bundles the chart UI, CSS, icons, adapter and WebAssembly. The city database is loaded on demand. The new address stays in the browser throughout. Look for the commit link in the footer.

A push to `engine/astro-kalachakra` updates the shared release after validation. No cross-repository write token is used. The [organization workflow](https://github.com/VedicAstronomy/vedicastronomy.github.io/actions) publishes the loader and a standby copy of the app from the public `gh-pages` branch. Re-run it when changing the loader or refreshing that backup. When the project release is unavailable, inconsistent or takes over eight seconds, the page uses the bundled copy and labels its commit “Backup version”. Already open charts keep their version until reloaded.

The organization site trusts the project site's published code. Protect write access to both repositories. No birth data is included in the revision or module requests. The default engine runs on the device. The browser tests simulate both remote release delivery and failure on all three screen sizes.

A separate read-only [live check](../tests/live-organization.cjs) opens the public organization URL in Chrome after publication. It requires an HTTP 200 response, the original URL, the exact pushed SHA from the primary release, a rendered chart and a layout that fits each viewport. If this check fails, inspect the deployment and the footer version. A failure reports the problem after publication and does not roll the site back.

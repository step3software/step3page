# Step3Software

Website for custom microsoftware and fractional CTO services at step3software.com, with Basic, Moderate and Complex app levels and two working browser-local examples. [Product scope](docs/product-offer.md) defines the levels and request flow.

The [adaptive business assessment](docs/assessment.md) previews opportunities locally. An email address is required for the server-generated report. Local previews use a fictional address and never send mail.

## Run locally

Use Node.js 24; no package installation or runtime dependencies are required.

```powershell
npm test
npm run build
npm run preview
```

Open http://127.0.0.1:4173. The build resolves common page navigation and writes dist/ with a per-file SHA-256 release manifest. npm run build:release performs the release build. dist/ is generated and not committed.

## Find the behavior

| Responsibility | Owner | Focused check |
| --- | --- | --- |
| Site copy and layout | site/index.html, site/styles.css, site/products.css | Render desktop and narrow views |
| Original brand assets | site/assets/logo.svg, site/assets/mark.svg; shared markup in scripts/build.mjs | SVG validation and production asset links |
| CSV intake, exact amounts and matching | site/lib/reconciliation.mjs | npm test |
| Reconciliation UI and CSV download | site/demos/reconciliation/app.mjs | Edit, reconcile, error, reset, download |
| Form mappings and validation | site/lib/automation.mjs | npm test |
| Simulated portal state | site/demos/form-automation/app.mjs | Preview, fill, stale edit, invalid, reset |
| App requirements and email draft | site/contact/index.html, site/contact/app.mjs; destination in site/site-config.json | node --test tests/contact.test.mjs; browser validation and keyboard request |
| Assessment and delivery | site/discovery.mjs, api/, scripts/serve.mjs | node --test tests/discovery.test.mjs |
| Static output and local preview | scripts/build.mjs, scripts/serve.mjs | npm test; npm run build:release |

The business demos use wholly fictional records and run in the browser. No sample inputs leave the browser; there are no third-party runtime scripts, analytics, accounts, paid APIs or database. The contact helper opens the visitor's email app and does not send a message itself.

Hosting target is Azure Static Web Apps Free. Keep the domain at its existing registrar and preserve mail DNS. [Project documentation](docs/README.md) owns release and verification instructions. Pushes run checks only; they do not deploy. Work lands through an unmerged feature PR against master.

Birding is deferred until after the business website is live.

# Initial release evidence

## Source and scope

Repository: step3software/step3page. Base: master at 5955eda78df8b2235d2c7c307882433c163079ba. Owned branch: feat/business-launch. The first implementation commit 8f5b58cc07bd535765bcd6a6e05df9907262143f was pushed and its [GitHub CI run](https://github.com/step3software/step3page/actions/runs/47588916029) passed. Later verification applies only to the follow-up source described below, not an assumed deployment.

Owner scope: business website, two working business demos, contact@step3software.com and Azure Free preparation. Birding is deferred until after the business release. No private Wisteria records, private screenshots, named case-study claims or financial totals are published.

## Executed local checks

Windows, Node.js 24.22.1:
- npm test: 12 tests passed, zero failures or skips.
- npm run build:release: passed, 15 public source assets plus a per-file SHA-256 release manifest; approximately 49 KB of source assets before transfer encoding.
- Tests independently verify sample totals, adding an invoice, exact cents, malformed CSV/identifiers, duplicate invoices, formula-safe CSV export, six-field mapping, date/email validation, complete local asset links, Azure Free-only template scope, manual/master-only deployment boundary and removal of stale generated assets.
- git diff --check: checked before the first commit; final follow-up check recorded with its publication.

## Rendered synthetic browser checks

The local built preview was exercised through the browser tool:
- Homepage: 1440x1000 desktop render inspected; contact page at the native narrow viewport inspected.
- Reconciliation: sample starts at six jobs, five review items and $560 not invoiced. Adding the J-102 invoice produces four review items and $240 not invoiced. Invalid money retains edited input and the preceding complete result; export is disabled until successful reconciliation. Reset restores the sample; Show matched jobs includes matched rows. CSV download completed.
- Form automation: Enter activates Preview mapping and Fill mock form, populating all six mock fields. Blank first name blocks filling, exposes an error and focuses the invalid field. Reset clears the mock destination and restores sample input.
- Error feedback: desktop form Preview mapping bounds stayed unchanged through validation (document y=889.20 before and after). Narrow feedback reserves were subsequently increased and narrow form columns simplified for stable error layout; final verification follows below.
- Reflow: 320 CSS-pixel form/contact views had document width no greater than the viewport. Contact at 390 CSS pixels had no overflowing headings, paragraphs, navigation, links or form controls. The viewport override was reset afterward.
- Contact: recipient is mailto:contact@step3software.com and demo topic preselection works. No email was sent and the external mail client was not exercised.

## Limits and pending checks

Actual 200% browser zoom, assistive-technology/screen-reader coverage, multiple browser engines, native email-client launch and real mailbox delivery are not verified. This is not a comprehensive accessibility certification.

Azure account-aware template validation, provisioning, hosted security headers, custom-domain TLS/DNS, deployment workflow and rollback execution remain pending an owner-created Azure subscription and release authorization. Local JSON/structural validation does not establish Azure acceptance.

## Applicable standards mapping

Current Orcha main was freshly observed at efb03acc586c291ae57226ec7806fccfa9239fb2 and the instruction snapshot was unchanged from the planning work. Shared catalog hashes verified against exact loaded text:
- Intent routing: c4ff18bc2384906226de0221efeeb738eb7328ff288e8e87e1bb79ac0728ebc0
- Planning: 18ecc20ef89c50ae94c224ef137bb4ff286b8955dd0ab5ab467fe3e3d19049ec
- Readable code: fdd9cb4cf7af821d5a3ab5267020b7ce2b8ee93e76cc419ecc436e478655e58e
- Compact interfaces: 7c5f172c947a6d1fd8f7e27627c6f4d96623f6727c7cb10089d1c5984739e31a
- Review: 379555aac41b4e83472f3fc188904e77769c3497bc93585b3b5e50b101f8539d
- Static hosting reference: 35ff5e9c53dafb75aa577f3d660ea8c099552836727eb52e8ba77e454531da6d. Its AWS-specific deployment choices are not applicable after the owner's Azure selection.

Local instructions and docs index were added to this previously empty project. RC-01/03/07: README routes to domain owners and focused checks; decisions stay separate from DOM adapters. ID-01/02: demo labels identify input/output and source status; instructions are limited to CSV format, state and recovery; marketing prose is a reading surface. ID-05: feedback has reserved space, with the concrete desktop measurement above; final narrow-state evidence is recorded separately. Credentials/data boundary: no runtime provider calls or production inputs; synthetic samples only. Production and merge authority remain separate.

This evidence records direct-session preparation, not a fabricated native milestone acceptance or lifecycle receipt.

## Final follow-up browser verification

After rebuilding and restarting the local preview with the same response headers as the Azure configuration:
- Both demo modules load and execute with the Content Security Policy applied. Captured browser error logs were empty.
- At 390 CSS pixels, the reconciliation button and summary retain their document coordinates through invalid-money feedback: button y=1141.57 and summary y=1361.53 before/after (subpixel differences only). Page width 375 does not exceed viewport 390.
- At 390 CSS pixels, form Preview mapping retains y=1344.51 through the longer invalid-email error. The entered value remains and focus moves to Email.
- Reset, preview and fill succeed again on the final mobile build. Temporary viewport override reset afterward.

Azure account setup, hosted verification and native email delivery remain pending.

## Original branding follow-up

Owner approved replacing the temporary logo with the supplied original SVG and adapting the palette. Source before change: 08cee71baff92fba43d9633552992cc2d3ce6a44 on feat/business-launch.

The full wordmark is site/assets/logo.svg; its 19 original paths and gradients are retained inside a standalone SVG wrapper. site/assets/mark.svg uses the original stepped symbol (six paths) as the favicon. Source attachment SHA-256: f14b67975a73e0b7d6fa2ab4a6fa7ec274285d31d98e4290cd402e48bedbb20f. The shared build owner uses the full wordmark in header/footer with accessible home-link names and explicit image dimensions. Existing responsive selectors scale the wordmark without stretching it.

Palette: dark green #1e5e52, burgundy #8c1b53, hover #6d153f and pale berry #f1e3eb. Warning/success colors retain their semantic roles. No text row or new control was added. No demo, contact, hosting or release behavior changed.

Executed: SVG XML parsing (19 full-logo paths / six favicon paths), source safety check rejecting executable/external SVG content, existing npm test (12 pass, zero fail/skip), npm run build:release (16 source assets, 57,042 bytes plus manifest), generated local asset-link checks and git diff --check.

Calculated sRGB contrast: white on burgundy 8.76:1; dark green on paper 7.33:1; burgundy on paper 8.49:1; pale berry on dark green 6.09:1. These are calculated palette checks, not rendered measurements. The two-tone focus treatment retains a light separator on dark backgrounds.

Current Orcha main was re-observed unchanged at efb03acc586c291ae57226ec7806fccfa9239fb2. This small enhancement follows feature.md, verified SHA-256 52279cc4869aa56c9a40efe7c2e136177feb807053783039c3c4e7dfa95170b3; current readable-code and interface-density hashes remain as recorded above. Entry/routing/registry/topic-index/catalog files were reread from the same revision; document blob SHAs: AGENTS 716ef81802d285fe66253ed98119f05500aed5c9, intent-routing fb468718024f73a1668d51438d64d36d6187135b, registry 8d45206dcb487a0025239e98661d5c57f64b75b4, README 81fc817794d4609c66805074df64f28d4f24566c, catalog 5a0e3fb416bcc48be526fa9e05957683e97bed24.

Branding-specific rendered/keyboard checks are not run while the browser remains handed to the owner for account setup. Previous rendered checks describe the prior branding only. Visual placement and 200% zoom remain unverified for this follow-up; no clean rendered-compliance claim is made. No merge, deployment, cloud provisioning or DNS change.

## Azure Free hosting provisioned: 2026-12-05

The owner completed Azure CLI device-code sign-in, then explicitly said "do it" in response to preparing Free hosting. This authorizes the hosting provisioning recorded here; the source PR remains unmerged and content release/DNS cutover remain separate.

Source: feat/business-launch at 8789d89c3367702a8ed4789ed8377c1172c402f5; actual master remained 5955eda78df8b2235d2c7c307882433c163079ba. Template infra/azure-static-web-app.json SHA-256: 8c14f3fe75b6f9ffeb5fe642f7f860bfce6afa09a4d3bab1f1669d86d99c5c70. Azure CLI version: 2.94.0.

Verified the selected subscription was Enabled and initially had no resource groups/static sites. Microsoft.Web reports East US 2 support and the template API 2022-09-01. Registered Microsoft.Web and created step3software-prod. Account-aware validation succeeded with no error. What-if succeeded and reported exactly one Create: Microsoft.Web/staticSites/step3software, SKU Free, enterprise CDN Disabled, staging Enabled, automatic GitHub workflow generation skipped. ARM deployment initial-static-site succeeded.

Post-provision checks: resource group contains exactly one Microsoft.Web/staticSites resource; app reports Free in East US 2, no repository/branch connection, no custom domains and enterprise CDN Disabled. Generated hostname https://agreeable-rock-06f53610f.5.azurestaticapps.net returned HTTP 200, text/html and the Azure default placeholder over HTTPS. This proves the empty hosting endpoint, not deployment of Step3Software assets or the site's response policy. No deployment token was retrieved or printed. No source merge, content upload, DNS change, paid tier or database/API creation occurred.

Current Orcha main was re-observed at efb03acc586c291ae57226ec7806fccfa9239fb2; entry/routing/registry/topic-index/catalog, static-hosting workflow and local project instructions/release contracts were read. The registry has no Step3Software entry; the verified existing repository/PR context resolves step3software/step3page, master and feat/business-launch. Unchanged shared instruction hashes and blob SHAs are recorded in the preceding standards evidence; static-hosting blob bc65f475670c5df2e789c1f37cb13c0cb223f5ab and SHA-256 35ff5e9c53dafb75aa577f3d660ea8c099552836727eb52e8ba77e454531da6d. The owner's Azure choice supersedes its AWS-specific deployment examples. Existing exclusive worktree/feature branch was retained; remote heads matched before documentation edits. No default-off coordination was activated.

Only release/status documentation changed after provisioning; no application tests were rerun for this documentation update. Remaining: source review/merge authority, secure GitHub production environment credential setup, manual content deployment and hosted demo/header verification, verified mailbox delivery, custom-domain DNS/TLS cutover and the previously recorded accessibility/browser coverage.

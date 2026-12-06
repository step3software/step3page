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

## PR #1 release review: 2026-12-05

Authority: owner explicitly requested review of PR #1, fixing anything needed, merge and Azure deployment. DNS cutover is outside this release. Reviewed head afb9f584dafbf3f49f40e4552886dcca87b9648e against actual master 5955eda78df8b2235d2c7c307882433c163079ba; no reviews, unresolved threads, conflicts or active competing worktree writer were found. Existing isolated feat/business-launch worktree retained. The registry still has no Step3Software entry; verified current repository/PR identity governs.

Expected outcomes derived from launch-plan.json before comparison:
- E1: fictional browser-local reconciliation reports 6 jobs, 5 review items and exactly $560 missing invoices; adding J-102's $320 invoice leaves 4 items/$240. Invalid inputs retain drafts/results and disable stale export; reset restores samples.
- E2: explicit preview validates six new-hire fields before fill; malformed fields block filling and focus the invalid input; source edits invalidate preview; reset clears the destination.
- E3: homepage states only owner-provided experience; contact links address contact@step3software.com and topics carry from demos; birding/private data/provider calls remain absent.
- E4: complete hash-manifest static build, Free Azure target, master-only manual deployment, no push deployment, secret outside source/output, artifact retained for rollback.

Coverage: all 32 changed paths accounted for. Source-inspected domain/DOM adapters (site/lib/*.mjs, both demo app.mjs, site/contact/app.mjs); scripts/build.mjs and scripts/serve.mjs; all four page HTML files, styles.css, site/staticwebapp.config.json, site/site-config.json, robots.txt/sitemap.xml; infra template, package.json, both workflow YAMLs; root/project documentation, plan/preparation and verification; .gitignore/.gitattributes. SVG paths/XML and executable/external-content exclusions mechanically checked (19 full-logo paths, 6 favicon paths); focused test assertions inspected. No deletions/renames, backend, authentication, asynchronous provider writes, migration or billing calculation are introduced, so their concurrency/denial/restart cases are not applicable.

Checks on reviewed application source: Node 24.22.1; npm test passed 12/12 with no skip/fail; npm run build:release produced 16 assets/57,042 bytes plus manifest. Current CI runs 47598722096 and 47598730532 passed. No blocking application defect confirmed. Stale release/plan statements about provisioning/authority were corrected, and the preparation plan hash refreshed. These documentation corrections do not change app assets.

Fresh rendered Chromium/IAB checks on localhost with production CSP: original logo/palette and mobile navigation inspected; 1440x1000 desktop, 390x844 and 320x844 narrow views used. E1 sample, edit, malformed-money, reset, show-matched and CSV download passed; action-list download completed. E2 keyboard Enter preview/fill, all six populated fields, blank-first-name and invalid-email errors, preserved drafts/focus and reset passed. Desktop form fill button remained x=1151.49/y=1013.99 across success; mobile form fields/fill retained coordinates through invalid email (fill x=32.67/y=2359.96). At 320px reconciliation button remained x=32.67/y=1220.69 and metrics x=32.67/y=1440.65 across invalid money; desktop metrics y=901.02 before/after. Document width was 305 at viewport 320, and 375 at viewport 390. Temporary viewport override reset. Captured console errors were empty. Contact recipient and topic selection verified through rendered DOM; no live email sent.

Standards mapping: RC-01/08 README -> domain owner -> DOM adapter -> focused test/build trace succeeded without private chat assumptions; RC-03/04 state ownership, exact integer cents, runtime validation, stale preview/export and bounded build deletion traced; RC-05/07 no new abstraction/cache/dependency and focused behavior checks. ID-01/02/04: marketing content is a reading surface. Operational rows are field labels/group headings (orientation), one CSV format note (editable format), summary/result labels and exception actions (the task output), one reconciliation amount caveat (prevents treating duplicates as revenue), mapping state/field errors (recovery), synthetic/privacy labels (identifies mock destination) and contact draft/privacy mechanics (informed action). These facts cannot be omitted or hidden in optional help without losing task/decision information; common status slots are reused rather than new rows. Demo business follow-up is marketing below the workspace. No separate tooltip system required. At desktop the reconciliation action document y=782.23 and form preview y=889.20 are reachable in the 1000px viewport; mobile intentionally stacks readable inputs, with reconciliation action y=1220.69 and form preview y=1383.70 at 390px. Narrow scroll is required for the data-entry task; controls are not clipped and tables scroll horizontally. ID-05 measured permanent-element coordinates are stable across selected validation/success/recovery paths. E3/E4 confidentiality and release controls source-verified; hosted checks follow actual deployment.

Current Orcha main efb03acc586c291ae57226ec7806fccfa9239fb2 was observed afresh. SHA-256 values computed from exact loaded GitHub text matched current catalog: review 379555aac41b4e83472f3fc188904e77769c3497bc93585b3b5e50b101f8539d; fix 5ccd0b047ab4f7afc906e3ab6a77c03eeda76b2f771ceb47322b4386e26c61c6; PR readiness 1fa2406bee3b8a39cfb9a0bed81ab08b56b0672b856fa1324710151d34084b0f; readable-code fdd9cb4cf7af821d5a3ab5267020b7ce2b8ee93e76cc419ecc436e478655e58e; interface-density 7c5f172c947a6d1fd8f7e27627c6f4d96623f6727c7cb10089d1c5984739e31a; intent routing c4ff18bc2384906226de0221efeeb738eb7328ff288e8e87e1bb79ac0728ebc0. Entry hash 5ef1430ad42630c2168de888130d9b79c52de6238266d24a65567f6932fd927c; registry 0b4072673f5de829c2d40336e4bae46c36bf11e9840fb47fca37a2c50dc19d82; README c0dee1151e0b9cdbd261d50a8bcfe7e1cba01051617bb99a0eaccc9c60930648; catalog 074b938595538af07e7d0e2f09f78c30719e924202ffea3433c37ce9006b03cd. No project version pin/adoption gate introduced.

Readiness: ready for the explicitly authorized merge/deployment with disclosed limitations. No material source candidate remains unresolved. Actual 200% browser zoom, screen reader/multiple engines, native email-client invocation and mailbox delivery remain not run; these are not newly claimed acceptance gates. Custom-domain DNS/TLS remains a later operation. Azure hosted behavior is unverified until the deployment checks below. GitHub production environment was newly created, restricted to master only; the app's token was transferred directly from Azure CLI into its environment secret without printing or committing it.

## Hosted route correction after initial release

PR #1 merged as 8d4c55c1b111abef8d31b62438f214a881d187de. Manual run 47599568556 succeeded in 52 seconds: https://github.com/step3software/step3page/actions/runs/47599568556. It retained step3software-release-8d4c55c1b111abef8d31b62438f214a881d187de for 30 days. The hosted manifest SHA-256 matched the tested artifact: 9afacce53308c0b38c964dc2d2072fc6a4ef3cd486c36cf4b1a2182317203c4a. All 15 served public assets matched their manifest hashes (staticwebapp.config.json is consumed by Azure rather than served). All four pages returned 200; .mjs returned text/javascript; CSP, nosniff, referrer, permissions and revalidation cache headers were present. Missing URL returned 404.

Confirmed finding F1 (P2): slashless directory URLs such as /contact returned 200 without redirect, so src="./app.mjs" resolved to /app.mjs (404); /demos/reconciliation similarly resolved to /demos/app.mjs (404). The custom folder route entries did not establish the intended normalization. This violated E1/E2/E3 for a directly entered URL and E4 hosted route verification. Official Microsoft configuration docs specify trailingSlash: always for folder/index normalization: https://learn.microsoft.com/azure/static-web-apps/configuration#trailing-slash.

Correction on fix/azure-route-normalization from the merged master: use root-relative module URLs on all three interactive pages and trailingSlash: always in the Azure config, replacing the ineffective custom folder redirects. A focused public-URL regression failed first on /app.mjs vs /contact/app.mjs, then passed for all three routes with and without a slash. All 13 tests pass, release build produces 16 assets/56,762 bytes plus manifest, and git diff --check passes. No demo decisions, UI rows, data handling, credentials, mail or DNS changed. Removed skip_api_build/production_branch from the action invocation because the actual initial run reported them unsupported; empty api_location remains and both the job and production environment still enforce master-only deployment. Existing Node 20 action-runtime deprecation notices are nonblocking: the runner executes those actions under Node 24; the application build explicitly uses Node 24.

The bounded release correction is covered by the owner's review/fix/merge/deploy request and the existing recovery procedure. Current Orcha revision/hashes remain as recorded in the release review. Re-reviewed all changed HTML script references, Azure routing config, action inputs, regression assertions and release/status docs against merged master. No source defect remains after the correction; successful Azure normalization and demo journeys still require the follow-up hosted verification. The source-only check is not a clean hosted-release claim.

## Azure file normalization correction

Follow-up run 47599979728 succeeded for merge ca848ab55650eedb6cf1145af02b696fb5ab5c77, but hosted browser verification rejected it: trailingSlash: always redirected .mjs and .json file URLs as well as directories. Although /demos/reconciliation redirected correctly, its metrics stayed uninitialized. HTTP inspection showed /demos/reconciliation/app.mjs -> /demos/reconciliation/app.mjs/ and /lib/reconciliation.mjs -> /lib/reconciliation.mjs/, changing relative-import bases. This is confirmed F2 (P1), introduced by the preceding release correction; no successful demo-release claim is made for that run.

Set trailingSlash: auto instead, following the same official Microsoft configuration reference: directory URLs normalize to a trailing slash, while file URLs retain their file form. Keep root-relative page scripts. The failed/old artifacts remain retained for provenance, not as recommended healthy rollbacks. A complete release is verified only after actual module responses, all manifest hashes, both browser demo journeys and directory redirects pass together. No further UI, business logic, workflow permission, paid-tier, mail or DNS changes. Source review is bounded to the one config value and corresponding release evidence; previous focused tests remain applicable, with a fresh build/test run and actual hosted checks required.

## Healthcare CTO copy correction

Owner requested "Healthcare CTO" instead of "Clinic CTO" and comparison with "Boutique Healthcare CTO". Source master 6bb58d277f7fe0136c4291b0ee7a2235c328d670. Updated the existing homepage hero descriptor and search description; the specific ABA-clinic bio remains factual context. No new UI row, control or business/service claim was added. "Healthcare CTO" is the selected wording; "boutique" was discussed as a narrower, less explicit positioning option, not adopted.

Validation: release build passed, and generated homepage checks confirm both old title variants are absent and the requested descriptor is present. No application tests added/rerun for this reversible copy-only change; browser reflow not rechecked. An initial shell edit failed from a reserved-variable collision; the homepage was restored from verified HEAD before the bounded replacement, and no failed intermediate artifact was published. Current Orcha main was re-observed unchanged at efb03acc586c291ae57226ec7806fccfa9239fb2; current entry/routing/registry/index/catalog/fix/density document blobs match the preceding loaded, hash-verified standards snapshot. Fix SHA-256 5ccd0b047ab4f7afc906e3ab6a77c03eeda76b2f771ceb47322b4386e26c61c6 and interface-density SHA-256 7c5f172c947a6d1fd8f7e27627c6f4d96623f6727c7cb10089d1c5984739e31a. The registry has no project entry; verified existing repository master and local release contracts govern. Existing isolated worktree retained; new fix/healthcare-cto-wording branch from current master. Deliver as an unmerged PR; this copy request supplies no new merge/deployment authority.

## Design findings D-01 through D-06 corrected

Owner requested fixing all review issues. Work continues on the existing fix/healthcare-cto-wording branch and PR #4 from source 9e05109bac02a8ac5d6d555355b33435fce28532. Actual master remains 6bb58d277f7fe0136c4291b0ee7a2235c328d670. The owner's choice to keep PR #4 unmerged remains binding; no merge/deployment/DNS operation is included. Existing isolated worktree was verified clean and remote heads matched before edits. No coordination service was activated.

The source review report is retained as a local artifact under the chat workspace .design/review-report.md (historical SHA-256 93b7cac1a454a95317e8df397138c79f79e97426fd39ec753bf5cc0b4a9d3545). Its six finding IDs define this correction scope; this section owns executed project verification.

| Finding | Correction | Fresh evidence |
| --- | --- | --- |
| D-01 | Shared editable-control border token #6d8478; existing focus and error styles retained | Computed #6d8478 on white measures 4.021:1 (previously 2.359:1). Read-only mock controls retain their distinct style. |
| D-02 | Source, feedback/mapping/fill, then destination in narrow DOM order; desktop source/destination comparison retained; simpler demo heading; redundant mapping column removed | At 390x844 Preview y=1229.08, Fill y=1457.11: gap 228.03px instead of 976.26px. At 768px Preview y=758.60 instead of 1262.79; Fill y=944.40. At 1440px Preview y=758.60 / Fill y=901.40. |
| D-03 | Compact target-state copy and reserved three-line status slot | At 320px the slot remains 65.27px tall; Fill y=1517.95 before/after success, and Preview y=1289.92 before/after. Invalid-email feedback also keeps Fill x=32.67 / y=1517.95. Reset restores the sample. |
| D-04 | Sample summary/results before editing; explicit Add $320 sample invoice scenario; CSV editing in native details; mobile cards expose all record/status/amount/action fields | At 320px summary starts y=516.69 (previously 1440.65), sample action y=643.48. One click changes 5 items/$560 to 4 items/$240; repeat is disabled and reset restores defaults. Five initial cards / seven with matched jobs. All-matched empty state and recovery pass. |
| D-05 | Structured ReconciliationInputError identifies dataset and original physical CSV row; only failing editor marked/focused, with associated inline error; drafts/results preserved and stale export disabled | Invoice amount failure focuses Invoices only and reports row 3; jobs failure focuses Completed jobs only and reports row 2. Three focused regressions failed before correction, then passed including schema/duplicates, blank lines and quoted multiline records. |
| D-06 | Heading type scale/gap/breakpoint changes; no universal nowrap | At widths 320/390/768/1024/1280/1440, emphasized work flow. occupies one rendered rectangle. H1 height at 1440 is 140.75px instead of 249.59px; no page overflow. |

Strategic recommendations addressed within existing content: visible lead explicitly names small businesses; first-project wording clarifies the initial engagement without inventing price, scope guarantees or call length; system font stack replaces the unprovided Inter preference. Owner explicitly approved the exact anonymized payroll project description before it was added to the public preview/source. The story contains only that high-level description, no organization names, records, metrics or additional implementation details. No private code or data was copied. The approval did not authorize other disclosures, merging or deployment.

Executed: npm test passed 16/16 (13 existing plus three meaningful dataset/row regressions), npm run build:release produced 16 assets / 65,216 bytes plus manifest, and git diff --check passed. Domain regression expectations preserve exact cents, duplicate review, orphan invoices, CSV quoting/formula safety, and public parseCsv behavior; source-row metadata is private to the reconciliation boundary. The parser tracks original CSV line starts, including blank/multiline records. The README working map routes to that owner and its focused tests.

Rendered synthetic browser checks with production CSP: all four page layouts inspected. Homepage tested at 320/390/768/1024/1280/1440 widths; contact and both demos at 320/390/768/1440. Narrow height 844; wider fixtures height 1000. No whole-page horizontal overflow, clipped sampled heading/button/label, missing control label or duplicate IDs. At 320, an 80-character role wraps within the 238px mapping surface without horizontal scrolling; valid $9,999,999.99 stays within the metric. Native details keyboard/control behavior, all-matched state, scenario/reset, both CSV error directions, form error/focus, all six populated target fields and long content were exercised. A continuous Tab/Enter path from skip navigation through source inputs (including native date segments), Preview and Fill succeeded. CSV download completed. Contact empty-description validation/focus remains correct. Final captured console errors were empty. Temporary viewport override reset and synthetic state restored.

ID-01/02/04: shortened operational headings replace the larger intro; source/mapping labels, scenario action, mobile record fields and editor-specific errors carry necessary task/output/recovery information. Native details groups optional CSV mechanics; no new tooltip system. Error rows are associated with their editor and reserve enough space for supported messages. Redundant destination-field column and repeated simulation text removed. The approved real-project paragraph replaces existing generic copy rather than adding a new marketing section. ID-05: measured controls are stable in the supported success/error states. RC-03/04/07: dataset errors and physical row ownership remain in the domain; DOM adaptation focuses/renderers only; focused regressions establish failing/passing behavior.

Current Orcha main re-observed unchanged at efb03acc586c291ae57226ec7806fccfa9239fb2. Entry/routing/registry/topic index/catalog, bounded fix, readable code and interface-density documents were loaded from that exact revision and matched the preceding verified blob/hash snapshot. Applicable SHA-256: bounded fix 5ccd0b047ab4f7afc906e3ab6a77c03eeda76b2f771ceb47322b4386e26c61c6; readable code fdd9cb4cf7af821d5a3ab5267020b7ce2b8ee93e76cc419ecc436e478655e58e; interface density 7c5f172c947a6d1fd8f7e27627c6f4d96623f6727c7cb10089d1c5984739e31a. The project is absent from the shared registry; verified existing repository/PR context selects this source. Project AGENTS/index/release and the accepted scope were read. Design Partner accessibility, interaction, responsive layout and verification contracts were applied.

Limitations retained: actual 200% browser zoom, screen reader/forced-color coverage, alternate browser engines, real-device/iOS/software keyboard, native email-client launch and mailbox delivery are not verified. Earlier Ctrl-plus attempts did not change browser zoom, so viewport checks are not claimed as actual zoom coverage. These are verification gaps, not newly asserted passes. No birding, provider/backend, paid service, credential, infrastructure or mail/DNS change.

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

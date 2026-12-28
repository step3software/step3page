# Microsoftware product offer

The headline “All the efficiency. None of the slop.” introduces AI-assisted development. The primary action now opens a local opportunity finder. The invoice example remains in the demo section.

## Opportunity discovery

Visitors choose one or more tasks and may estimate monthly staff hours per task. Rank by current effort with unknowns last, keeping the same order for ties. Show time at current volume for twelve comparable months, with no savings projection. Each recommendation offers a first check, an editable brief, and a demo where available. Only the catalog key and Help me choose topic pass to the request page. Do not store, transmit or add hours to the draft. A request still requires the visitor to send their own email.

The task catalog and effort rules live in site/lib/discovery.mjs, the finder in site/discovery.mjs, and the editable handoff in site/contact/discovery.mjs. Tests live in tests/discovery.test.mjs and tests/demos.test.mjs. The original implementation boundaries below describe the earlier product release.

## Product paths

 Explain where exact rules work and where AI suggestions merit staff review. Keep all three product levels, the working demos and the Help me choose path.

Custom micro apps lead the homepage and navigation. After the app request, a standalone Fractional CTO section offers hands-on administrative automation. Phillip identifies opportunities and implements them personally for equity or another negotiated arrangement. His consulting and clinic experience and payroll workflow illustrate the work. The inquiry link uses the configured email with a prefilled subject, independent of the app requirements form.

The initial product release followed a pivot from consulting to custom-built micro applications.
This is a bounded website feature, authorized by “Make that change” on 2026-12-08;
the initial launch plan and preparation remain historical release evidence.

- **Basic App:** requirements can be completely specified in a standard form.
  Includes prebuilt reporting and other apps with well-defined requirements.
  “Fits a form” describes the requirements, not a limit to form-based interfaces.
- **Moderate App:** needs direct discussion, scoping and tailoring by Phillip.
- **Complex App:** needs more direct discovery, design and development time.

Higher levels cost more because they require more of Phillip's time. No dollar
prices, delivery deadlines, subscriptions, free calls or guarantees were supplied;
the website confirms scope and price before building without inventing them.

## Visitor outcome and implementation scope

A visitor starts on the homepage, understands the offer and compares three levels.
They can try the existing fictional demos or choose a level and describe an app.
The requirements page captures level, app type, name, job, inputs and output/rules.
Inputs are optional so a less-defined request can start a conversation. A valid
request opens an addressed email draft containing all supplied requirements.
Invalid or whitespace-only required fields retain the draft and receive focus.
If the mail app does not open, the form retains all values and the direct email
address remains available. Nothing is sent or saved by the website.

Owners: site/index.html (offer/examples); site/products.css (comparison and request
layout); site/contact/index.html and app.mjs (requirements and email composition);
scripts/build.mjs (shared navigation/footer); site/demos/*/index.html (app request
links); tests/contact.test.mjs (email encoding, query selection and recovery).
README and docs/README.md route to these owners; docs/verification.md records
exact tests and rendered evidence.

Preparation: edit only those paths and these documentation owners. Preserve
site/lib, demo logic, brand assets, contact configuration, hosting and release
controls. Check npm test, npm run build:release, desktop/narrow rendering,
keyboard completion, link preselection, invalid/long content, email encoding and
feedback stability. Primary homepage action must be visible at 1440×1000 and
390×844; all pages must reflow at 320 CSS px. Compare matched before/after header
and action positions. Keep explanatory text with the existing decision region.

Source: master 6bb58d277f7fe0136c4291b0ee7a2235c328d670. Owned isolated branch:
feat/microsoftware-product. Other worktrees and PR #4 are independent and preserved;
this branch does not include that PR's unmerged demo/accessibility corrections.
No installed custom writer protocol is declared by this project. The dedicated
branch/worktree and native Git checks protect this writer; no shared target is
reserved or changed. Deliver an unmerged PR against master. No merge, deployment,
DNS change or service activation is authorized by the product edit.

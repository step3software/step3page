# Business automation assessment

The homepage assessment uses the visitor's operating practices to suggest checks before commissioning a micro app. The CTO engagement remains separate.

## Flow and data handling

- Six question groups and a report preview. The industry choices cover field services, healthcare, accounting, distribution, professional services and other operations. Team size, billing model, timekeeping and AI use determine follow-up questions.
- The build copies api/questions.mjs and generates the public signal index from api/rules.mjs. Preview titles and counts require no network submission. Recommendations use 40 explicit rules. No external inference or visitor uploads.
- The visitor chooses whether to model one scenario. Annual capacity equals the difference between current and projected monthly staff hours times twelve. Optional hourly cost values the capacity before implementation and ongoing expenses. Estimates do not establish actual cash savings.
- POST /api/assessment revalidates email syntax, active answers, opt-in and optional estimates. The server recomputes suggestions, prioritizes the selected scenario and goal, then preserves catalog order. It makes no independent estimate of ROI. The API does not authenticate ownership of a mailbox.
- Local npm run preview always uses a no-mail adapter. Use a fictional email. No assessment database or marketing enrollment. The separate application request link passes a catalog title only and still requires manual sending.
- Production submits only at the gate. Microsoft 365 receives the recipient and generated text report with follow-up preference. The sending mailbox keeps a Sent Items copy. Review it for explicit follow-up requests. Apply a reviewed retention policy and restrict mailbox access. The rate limiter holds address keys in process memory for the rolling window and purges expired entries on subsequent requests. No request body logging. Never enter patient, employee or client records.

## Release prerequisites

The manual master workflow pairs the static dist artifact with the matching api directory from the same revision. A static-only upload cannot serve the full report. Roll back both together. Do not activate delivery or change credentials, permissions, DNS or hosting without release authorization.

Before public release configure the server-only Static Web Apps application settings STEP3_TENANT, STEP3_APP_ID, STEP3_APP_SECRET and STEP3_MAILBOX for the approved Microsoft 365 sender. Use an administrator-approved Graph application with send rights scoped to that mailbox. Keep values out of Git, build artifacts and browser code. See [Graph sendMail](https://learn.microsoft.com/en-us/graph/api/user-sendmail?view=graph-rest-1.0) and [Azure API runtimes](https://learn.microsoft.com/azure/static-web-apps/languages-runtimes).

Verify sender authorization and reply routing. Configure an ingress abuse control with a shared quota before enabling public mail. The per-instance backstop limits 100 attempts and 50 recipient keys per hour, with one accepted request per normalized address per hour, but cannot enforce a shared limit across restarts or scaling. Verify mailbox retention and privacy wording before public collection.

On an authorized test release, verify a missing address fails, the preview and server agree, the test recipient receives the report, Sent Items captures the follow-up choice, and the onsite report can print. No automatic retry on ambiguous delivery. A Graph 202 indicates acceptance, not confirmed delivery. Missing settings and provider failures return 503 without report content.

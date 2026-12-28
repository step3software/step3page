# Business automation assessment

The homepage assessment uses the visitor's operating practices to suggest checks before commissioning a micro app. The CTO engagement remains separate.

## Flow and data handling

- Five screens. Start with the business profile and two sector-specific questions, then select tasks and problems independently. At least one selection overall is required. Solo owners skip payroll options. Only the final screen asks for hours, a time reduction scenario, optional hourly cost and required email.
- The build copies api/questions.mjs and generates a signal index from api/rules.mjs. Related signals are grouped before ranking. Each contributes five points for matching the stated priority, plus two for an explicit selection or one for an industry answer. Ties retain catalog order. Show up to five recommendations. With fewer than three distinct findings, add concrete pilot checks instead of inventing other needs.
- Potential savings appear first in the web and email reports. Apply a visitor-selected 10%, 25% (initial selection) or 50% reduction once to the total monthly staff hours. Multiply by twelve and optionally by the supplied rate for annual capacity. These are what-if scenarios, not predictions of realizable savings. No external inference or uploads.
- POST /api/assessment revalidates email syntax, active answers, opt-in and optional estimates. The server recomputes suggestions, applies the savings scenario and prioritizes grouped recommendations. It makes no independent estimate of ROI. The API does not authenticate ownership of a mailbox.
- Local npm run preview always uses a no-mail adapter. Use a fictional email. No assessment database or marketing enrollment. The separate application request link passes a catalog title only and still requires manual sending.
- Production submits only at the gate. Microsoft 365 receives the recipient and generated text report with follow-up preference. The sending mailbox keeps a Sent Items copy. Review it for explicit follow-up requests. Apply a reviewed retention policy and restrict mailbox access. The rate limiter holds address keys in process memory for the rolling window and purges expired entries on subsequent requests. No request body logging. Never enter patient, employee or client records.

## Release prerequisites

The manual master workflow pairs the static dist artifact with the matching api directory from the same revision. A static-only upload cannot serve the full report. Roll back both together. Do not activate delivery or change credentials, permissions, DNS or hosting without release authorization.

Before public release configure the server-only Static Web Apps application settings STEP3_TENANT, STEP3_APP_ID, STEP3_APP_SECRET and STEP3_MAILBOX for the approved Microsoft 365 sender. Use an administrator-approved Graph application with send rights scoped to that mailbox. Keep values out of Git, build artifacts and browser code. See [Graph sendMail](https://learn.microsoft.com/en-us/graph/api/user-sendmail?view=graph-rest-1.0) and [Azure API runtimes](https://learn.microsoft.com/azure/static-web-apps/languages-runtimes).

Verify sender authorization and reply routing. Configure an ingress abuse control with a shared quota before enabling public mail. The per-instance backstop limits 100 attempts and 50 recipient keys per hour, with one accepted request per normalized address per hour, but cannot enforce a shared limit across restarts or scaling. Verify mailbox retention and privacy wording before public collection.

On an authorized test release, verify a missing address fails, the preview and server agree, the test recipient receives the report, Sent Items captures the follow-up choice, and the onsite report can print. No automatic retry on ambiguous delivery. A Graph 202 indicates acceptance, not confirmed delivery. Missing settings and provider failures return 503 without report content.

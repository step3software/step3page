# Initial release

Target: Azure Static Web Apps Free, with step3software.com and www.step3software.com subject to actual domain validation. Domain remains at the owner's registrar. Email is a separate service; contact@step3software.com must receive a test message before launch. No mailbox subscription has been purchased.

## Candidate

1. Run npm test and npm run build:release from the reviewed commit.
2. Retain the exact source SHA, dist/release-manifest.json and complete dist/ artifact.
3. Exercise both demos and the contact journey in the preview; inspect phone and desktop layouts.
4. Resolve the source PR and exact release authorization. A push alone never releases.
5. Deploy the same built artifact to the intended Azure Static Web App and verify its generated Azure hostname before changing DNS.
6. Add and validate the custom domains using the actual Azure-provided records. Preserve MX, SPF, DKIM, DMARC and unrelated TXT records. Do not transfer nameservers just to host the website.
7. Verify final public DNS, HTTPS, canonical/redirect behavior, every page, both demos and the contact recipient.

The Free plan includes custom domains and managed TLS but has no uptime SLA. No upgrade or other paid service is implied. Azure subscription identity, existing resources and domain records must be inspected before cloud writes.

## Recovery

Keep the preceding verified artifact and source SHA. Redeploy that known artifact to roll back code. If DNS changes fail, restore only the exact web records captured before cutover; preserve mail and domain-validation records. Reconcile uncertain deployment outcomes before retrying.

No production resources, custom-domain changes, credentials or deployment run are recorded yet. Provider configuration is a release dependency rather than evidence of an already-live site.

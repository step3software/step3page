# Azure Free launch and recovery

The owner selected Azure Static Web Apps Free to learn Azure. Hosting was provisioned on 2026-12-05 after the owner explicitly requested it. Domain registration stays with Squarespace. Public Microsoft 365 MX/SPF records are present; the owner is configuring contact@step3software.com. Mailbox delivery is not yet verified.

## Current hosting and remaining setup

Azure CLI 2.94.0 is connected to the enabled Azure subscription 1. Resource group step3software-prod contains the single Free-tier Static Web App step3software in East US 2. Deployment initial-static-site succeeded. Its generated HTTPS address is https://agreeable-rock-06f53610f.5.azurestaticapps.net. PR #1 was merged and initial content deployment run 47599568556 succeeded; exact deployment identity and subsequent hosted corrections are recorded in verification.md and GitHub run/PR records. No Azure-managed repository connection or custom domain is configured. The production GitHub environment is configured for master only, with the app deployment token stored as an environment secret and the generated HTTPS URL as its environment variable. Subsequent releases use the same master-only manual workflow.

Finish Microsoft 365 mailbox setup and verify receiving and replying before announcing the custom domain. The owner explicitly authorized deploying the website to its Azure hostname; actual mail delivery remains an owner check. Website hosting does not provide a mailbox. Never send deployment credentials through chat or commit them.

## Assessment release

The current candidate adds a managed Node 22 API to the manual release. Review [mailbox, privacy, quota and paired rollback prerequisites](assessment.md) before release. Earlier static-only release evidence does not verify this endpoint.

## Infrastructure

infra/azure-static-web-app.json declares one Microsoft.Web/staticSites resource on the Free SKU. It adds no database, API, paid edge service, domain registration or DNS zone. site/staticwebapp.config.json uses trailingSlash: auto for directory URL normalization; each interactive page also uses a root-relative module URL so its script does not depend on the visitor typing a trailing slash. No GitHub workflow is auto-generated. The supported resource API version is 2022-09-01, verified against the official reference.

After account setup, verify the selected subscription and resource group before writes. These commands are a release procedure, not evidence of execution:

```powershell
az account show --query "{subscription:id,name:name,tenant:tenantId}" --output table
az group create --name step3software-prod --location eastus2
az deployment group validate --resource-group step3software-prod --template-file infra/azure-static-web-app.json
az deployment group what-if --resource-group step3software-prod --template-file infra/azure-static-web-app.json
```

Inspect the actual change set, name availability, region support and existing resources. Following authorization for the concrete release, apply the reviewed template:

```powershell
az deployment group create --resource-group step3software-prod --name initial-static-site --template-file infra/azure-static-web-app.json
```

Executed on 2026-12-05: Microsoft.Web registration, resource-group creation, account-aware template validation, what-if and ARM deployment. Validation succeeded; what-if showed one Create for the Free Static Web App; deployment succeeded. The observed app remains Free with enterprise CDN disabled and no custom domains. See verification.md for the source/template identity and checks. Do not rerun the initial provisioning procedure merely to deploy site content.

## Configure delivery

In GitHub, create the production environment and retain protection appropriate to the repository. Store the Static Web App deployment token directly in its environment secret named AZURE_STATIC_WEB_APPS_API_TOKEN. Set the environment variable AZURE_STATIC_WEB_APP_URL to the actual generated Azure hostname. The token is a deployment credential, not a language-model API key. Never print it in logs or paste it into chat.

.github/workflows/deploy-azure.yml is manual only, runs only from master, checks out the exact triggering SHA, runs the focused tests, builds production assets, retains the artifact and uploads the prebuilt dist/. Feature pushes and PRs run checks only. The owner explicitly authorized review, bounded fixes, merging PR #1 and deploying to Azure on 2026-12-05. This authority does not include custom-domain DNS changes. Deployment results belong in verification.md and the GitHub run record.

## Review and release

1. Run npm test and npm run build:release on the reviewed commit.
2. Verify the demos, contact destination, mobile layout and keyboard paths. Keep the source SHA, full dist/ artifact and dist/release-manifest.json together.
3. Resolve the source PR and exact release authorization. No automatic merge.
4. Dispatch Deploy Azure production on master only. Record the run, deployed source SHA and artifact checksum.
5. Verify the generated Azure hostname before changing website DNS. Check the pages, scripts, .mjs MIME type, response headers, 404 behavior, both demos and email draft destination.
6. Inspect and save the existing DNS records. Add only the actual records Azure requests for validated custom domains. Preserve MX, SPF, DKIM, DMARC and unrelated TXT records.
7. Verify whether the existing DNS provider supports the apex configuration. Do not guess an IP, transfer nameservers or promise an apex alias before inspection. Confirm the canonical hostname and redirect strategy using that evidence.
8. Verify final public DNS, HTTPS, canonical/redirect behavior and the entire visitor journey.

Free supports custom domains and managed TLS but has no uptime SLA and stops serving if quotas are exceeded. Do not silently upgrade to Standard. The owner asked about Standard pricing but selected Free.

## Rollback

Retain every successful complete release artifact. For content rollback, an authorized operator can use Azure Static Web Apps deployment tooling with the previous artifact; do not rebuild an old artifact from unpinned dependencies. For a repeatable workflow rollback, make a reviewed revert PR, merge only with authority, then dispatch the manual workflow and verify the result.

If DNS cutover fails, restore only the exact previous web records recorded before cutover. Preserve mail and validation records. Reconcile uncertain remote outcomes before retrying. Do not delete the app as a rollback shortcut.

## References

- [Azure hosting plans](https://learn.microsoft.com/azure/static-web-apps/plans)
- [StaticSites ARM reference](https://learn.microsoft.com/azure/templates/microsoft.web/2022-09-01/staticsites)
- [Build and prebuilt deployment configuration](https://learn.microsoft.com/azure/static-web-apps/build-configuration)
- [Response configuration](https://learn.microsoft.com/azure/static-web-apps/configuration)
- [Deployment token management](https://learn.microsoft.com/azure/static-web-apps/deployment-token-management)

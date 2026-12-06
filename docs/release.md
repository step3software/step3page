# Azure Free launch and recovery

The owner selected Azure Static Web Apps Free to learn Azure. Domain registration stays with the current Square/Squarespace provider; the exact account and DNS capabilities have not been inspected. Email uses contact@step3software.com, with the mailbox service still to be selected and configured.

## Owner setup still needed

Create an Azure account/subscription under the intended business identity. Account creation may require personal identity, a payment method and agreement to terms; the owner completes those steps. No subscription or cloud resource has been created in this run.

Decide the mail provider separately, configure the domain and verify receiving and replying before launch. Website hosting does not provide a mailbox. Never send deployment credentials through chat or commit them.

## Infrastructure

infra/azure-static-web-app.json declares one Microsoft.Web/staticSites resource on the Free SKU. It adds no database, API, paid edge service, domain registration or DNS zone. No GitHub workflow is auto-generated. The supported resource API version is 2022-09-01, verified against the official reference.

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

Azure CLI was not available and no Azure subscription exists yet, so account-aware validation, what-if and deployment are pending. The template's local structural checks are not equivalent to those Azure checks.

## Configure delivery

In GitHub, create the production environment and retain protection appropriate to the repository. Store the Static Web App deployment token directly in its environment secret named AZURE_STATIC_WEB_APPS_API_TOKEN. Set the environment variable AZURE_STATIC_WEB_APP_URL to the actual generated Azure hostname. The token is a deployment credential, not a language-model API key. Never print it in logs or paste it into chat.

.github/workflows/deploy-azure.yml is manual only, runs only from master, checks out the exact triggering SHA, runs the focused tests, builds production assets, retains the artifact and uploads the prebuilt dist/. Feature pushes and PRs run checks only. No deployment workflow has run.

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

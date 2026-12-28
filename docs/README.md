# Documentation

- [Assessment](assessment.md) covers branching, report generation, email and deployment prerequisites.

- [Product offer](product-offer.md): current microsoftware levels, requirements flow and change scope.
- [Launch scope](launch-plan.json): historical initial website and business demos; birding is deferred.
- [Preparation](preparation.json): exact implementation files, source and checks.
- [Release](release.md): artifact validation, deployment, DNS and rollback boundaries.
- [Verification](verification.md): executed checks and outstanding evidence.

Domain ownership: site/lib/reconciliation.mjs owns CSV intake and reconciliation; site/lib/automation.mjs owns form mappings and validation. Their app.mjs consumers only manage DOM state. Contact settings live in site/site-config.json. scripts/build.mjs owns public configuration and release output.

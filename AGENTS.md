# Step3Software website

Use current published Orcha main for shared instructions and task routing. Read README.md and docs/README.md, then the owning contract for the task. Preserve the owner's scope and source branch.

This is a buildless HTML/CSS/JavaScript website with browser-local demos. Domain rules live in site/lib; DOM adapters live beside each demo. No production records, credentials, third-party trackers or paid API calls belong in this release. Birding is deferred until after the business site is live.

Develop on an isolated feature worktree. Base is master; publish commits to GitHub and deliver an unmerged PR. No deployment on push. Merge, deployment and DNS changes require release authority. Keep contact address in site/site-config.json; never publish a missing/placeholder contact destination.

Use npm test for focused domain/build checks, npm run build for preview, npm run build:release for contact-validated release assets, and npm run preview for localhost. Browser checks cover each demo's success, invalid input, reset, keyboard and narrow view. Record exactly what ran in docs/verification.md. Keep generated dist, dependencies and private runtime data out of Git.

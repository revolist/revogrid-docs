---
title: Security and deployment review for RevoGrid Pro
description: Review package delivery, private registries, browser network activity and offline acceptance tests before deployment.
---

# Security and deployment review

Separate the connections needed to obtain packages from those made by the application running in a browser. Evaluate both against your own network policy.

## Package delivery

The [public trial](/trial) and [licensed installation](https://pro.rv-grid.com/guides/installation/) use different distribution paths. Pin package versions and retain the lockfile. Check transitive dependencies, install scripts, CSS, fonts, workers and dynamically loaded files.

If you use Artifactory or another internal registry, confirm mirroring rights and authorized users in writing. Decide whether your registry will proxy an upstream source or import approved artifacts. Test a clean install in CI with only approved endpoints available. Keep registry credentials out of browser bundles and source control.

Ask for the package inventory, software bill of materials and verification evidence for the exact release under review. Match the files to the artifacts you install.

## Browser operation and data flows

Test local data separately from remote adapters, application callbacks and integrations. A component rendering in the browser does not establish that the entire application works offline or sends no data outside your network.

| Test | Evidence to retain |
| --- | --- |
| Load a production build on a fresh browser profile | Requested origins, redirects, blocked attempts and missing assets |
| Edit, scroll, filter and navigate each enabled module | Functional results and requests with representative local data |
| Import and export, including fonts and images | Resource origins, worker activity and output accuracy |
| Repeat with external connections denied | Application errors, network logs and results after reload |

Check background traffic and any diagnostics separately. Include a cold start and an idle period. Record attempted connections even when blocked. Remove sensitive content from traces before sharing.

## What to confirm before approval

Define whether your requirement covers build time, runtime or both. List allowed internal services, prohibited destinations, required features and supported browsers. Request a version-specific review for offline use, telemetry restrictions or zero external traffic.

See the [security policy](/pro/policies/security) for vulnerability reporting and the [Trust Center](/trust-center) for public policies, package provenance and procurement resources. For purchasing questions, return to the [enterprise evaluation guide](/enterprise).

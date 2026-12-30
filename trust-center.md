---
title: Trust Center
description: Find RevoGrid security and privacy policies, package provenance, deployment guidance, licensing, and the evidence to request for enterprise procurement.
sidebar: false
footer: true
---

# RevoGrid Trust Center

Review the security, software supply chain and commercial documentation for RevoGrid and RevoGrid Pro in one place. This page is for engineering, security and procurement teams evaluating a browser-based JavaScript library and the applications they build with it.

## Security and vulnerability reporting

- [Security policy](/pro/policies/security): scope, documented development practices, vulnerability handling and response targets.
- [Core security documentation](/guide/security): security testing and browser Content Security Policy (CSP) references.
- [Public Core security advisories](https://github.com/revolist/revogrid/security/advisories): advisory history for the public repository.

Report a suspected vulnerability through the contact and responsible-disclosure process in the <a href="/pro/policies/security#_4-2-Reporting-a-Vulnerability">security policy</a>. Include the affected product, exact version, impact and reproducible steps. Do not send access tokens, confidential data or payment credentials.

The policy documents practices and response targets. Standards mappings in that policy are not certification or audit reports. Request the evidence required by your own procurement process rather than treating this page as a compliance attestation.

## Software supply chain and package delivery

Core is distributed under the MIT license; Pro products are distributed under their [commercial license](/pro/policies/license). Consult the [Core release history](https://github.com/revolist/revogrid/releases) and [licensed GitHub installation guide](https://pro.rv-grid.com/guides/installation-github/) for the respective delivery paths.

The [Pro security and supply-chain documentation](https://pro.rv-grid.com/legal/security/) describes release tarballs, software bills of materials (SBOMs) and Sigstore bundles.

For the exact licensed release you plan to deploy:

1. Confirm the package name and version exist in your authorized registry; a source tag alone does not establish package availability.
2. Request the matching package tarball, dependency inventory and available SBOM and signature files for that version. Verify the actual installed bytes and the trusted signer identity (repository, workflow, intended release ref and issuer), not just any valid signature. Establish the expected repository, workflow and release ref independently of the supplied bundle; reject wildcard identity checks that accept other repositories or arbitrary refs.
3. Review the [third-party libraries](/pro/policies/3rdparty) and your application's complete dependency lockfile, including framework adapters and optional integrations.

The package evidence is version-specific. The complete application dependency inventory and security approval remain part of your team's own acceptance process.

## Privacy and application data

The [privacy policy](/pro/policies/privacy) covers RevoGrid's website and related privacy practices. Distinguish those services from a library integrated into your own application.

Your application controls which data is supplied to the grid, backend requests, authorization and persistence. Browser rendering alone does not establish offline operation or the absence of external network requests. Review [server-side data ownership](/guide/server-side-data) and, when enabling the optional AI assistant, its [data privacy and backend authorization guide](https://pro.rv-grid.com/guides/ai-assistant/data-privacy/).

## Deployment acceptance

Use the [security and deployment checklist](/enterprise-deployment) to verify restricted-network, private-registry and offline requirements. Define the allowed endpoints and enabled features, test clean installation and production browser operation separately, and retain network traces and functional results. Repeat with your licensed artifacts before approval.

A trial or a local test is not certification of a specific licensed package, customer environment or production deployment.

## Licensing and procurement

- [License agreement](/pro/policies/license), [terms of service](/pro/policies/terms) and [licensing examples](/guide/licensing).
- [Enterprise evaluation and quotation checklist](/enterprise), including private registry and security review requirements.
- [Pricing and plan details](/pricing).

For a supplier questionnaire, version-specific evidence or a written deployment-scope review, use the [enterprise review process](/enterprise#Request-a-quotation). This reference page does not add terms, support commitments or guarantees beyond the applicable agreement and published policies.

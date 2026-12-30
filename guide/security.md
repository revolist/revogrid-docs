# Security

RevoGrid is a browser UI library. The host application remains responsible for authorization, validation, credentials, data handling, dependency management and meeting its deployment requirements. A readonly cell or client-side filter is not an authorization boundary.

## Content Security Policy (CSP)

Start with [MDN's Content Security Policy documentation](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP). Test the production build under the actual HTTP policy, not only a report-only policy.

If your policy blocks inline styles, the RevoGrid loader supports a CSP nonce. Generate a fresh unpredictable nonce on the server for each response, include it in the style policy as a nonce source, and expose that same value in the document head using `<meta name="csp-nonce" content="…">` before registering the loader. The loader also exports `setNonce` for explicitly supplying the value. Do not use a fixed nonce or relax script restrictions just to make the grid render.

A controlled Vite production check of published Core 4.35.0 and public Trial 4.13.4 used a fresh matching CSS nonce and no `unsafe-inline` or `unsafe-eval` in Chromium and WebKit. Sorting, editing, formula recalculation and PDF export passed the tested cases; deliberately attempted inline scripts and dynamic code evaluation were blocked. With `style-src 'self'` alone, runtime style elements were blocked in the tested setup. This is a version-specific result, not a claim about all plugins, themes, Trial variants or licensed packages.

Also verify network activity, assets (including fonts), required offline operation and dependency provenance for your own configuration. Do not infer zero egress or a security certification from local rendering or a dependency scanner.

## Security Vulnerability Testing

[![SonarCloud](https://sonarcloud.io/images/project_badges/sonarcloud-white.svg)](https://sonarcloud.io/summary/new_code?id=revolist_revogrid)

Applications using RevoGrid may need to pass security tests before production deployment. RevoGrid is tested for a variety of security vulnerabilities using the SonarQube automatic security testing tool. SonarQube evaluates security using well-established standards such as CWE, SANS Top 25, and OWASP Top 10.

### SonarQube Results

The automated results are available for inspection. Static analysis is one source of evidence, not proof that an application or every dependency is free of vulnerabilities.

[![Quality gate](https://sonarcloud.io/api/project_badges/quality_gate?project=revolist_revogrid)](https://sonarcloud.io/summary/new_code?id=revolist_revogrid)

# Double Subtitles Netflix Extension --- Repository Review

**Date:** 2026-12-21\
**Repository:** https://github.com/AlexMor2910/Double-Subtitles-Netflix-Extension\
**Status:** Preliminary review; stable release and security assurance pending.

## 1. Scope and objectives

Prepare a stable personal-use release and achieve moderate cybersecurity assurance. Dictionary redistribution, Netflix distribution and browser-store submission are outside scope. GNU GPL is the intended licensing direction; the exact GPL version remains to be selected.

## 2. Repository overview

The preceding review reported that the repository was publicly accessible, with six commits on `master` and the source tree successfully pushed.

  Component                Technology
  ------------------------ ----------------------
  Extension architecture   Chromium Manifest V3
  Framework                WXT
  Frontend                 Vue 3
  Language                 TypeScript
  Build system             Vite
  Tests                    Vitest
  Spaced repetition        TS-FSRS 5.4.2
  Database testing         Fake IndexedDB
  Target browsers          Chrome and Edge
  Package version          0.0.0

Reported structure: `.vscode/`, `docs/`, `entrypoints/`, `public/`, `src/`, `tests/`, `README.md`, `package.json`, `package-lock.json`, `wxt.config.ts`, `wxt.netflix.config.ts`, `vitest.config.ts`, `netflix-test.html`, and `overlay-test.html`.

The separation of source code, tests, configurations and documentation is favorable for maintainability.

## 3. Findings

  -------------------------------------------------------------------------------------------------------------------------------------------------------
  ID                      Finding                                                                                                 Priority
  ----------------------- ------------------------------------------------------------------------------------------------------- -----------------------
  F01                     README states no extension API permissions are required, but both configurations request `storage`.     Medium

  F02                     README describes origin-wide Netflix access, while the experimental configuration targets `/watch/*`.   Medium

  F03                     README omits the Netflix-specific build command.                                                        Medium

  F04                     Package version remains `0.0.0`.                                                                        Medium

  F05                     No LICENSE file was visible in the root.                                                                Medium

  F06                     No GitHub Actions workflow directory was visible.                                                       Low

  F07                     Repository description and topics were missing.                                                         Low
  -------------------------------------------------------------------------------------------------------------------------------------------------------

F02 requires functional testing: Netflix uses single-page navigation, so transitioning into a watch page without a full reload may affect content-script initialization. This is a potential issue, not a reproduced defect.

## 4. Preliminary cybersecurity assessment

Positive indicators include Manifest V3, restricted Netflix URL matching, a separate experimental build, a dependency lockfile and limited explicitly declared API permissions. These do not establish the security of the generated extension.

  Security domain                 Assessment
  ------------------------------- -----------------------------
  Declared permissions            Favorable, preliminary
  Host access restrictions        Favorable, preliminary
  Dependency vulnerabilities      Unverified
  Cross-site scripting (XSS)      Unverified
  Message validation              Unverified
  Sensitive data exposure         Unverified
  Local database security         Unverified
  Malicious subtitle inputs       Unverified
  Generated manifests             Unverified
  Embedded secrets and API keys   Unverified; mandatory audit

No critical vulnerability was identified in the limited files inspected. This is not evidence that no vulnerabilities exist.

## 5. Milestone A --- Stable release assurance

-   [ ] Correct README discrepancies and document build commands and permissions.
-   [ ] Reproduce and, if necessary, resolve Netflix single-page navigation issues.
-   [ ] Run automated tests and TypeScript checks.
-   [ ] Build and validate Chrome and Edge variants.
-   [ ] Perform real-world playback regression testing, including navigation and subtitle synchronization.
-   [ ] Add the selected GNU GPL license and confirm compatibility with included dependencies and assets.
-   [ ] After acceptance, set the proposed version to `1.0.0` and create a corresponding Git tag.

## 6. Milestone B --- Moderate cybersecurity assurance

-   [ ] Audit direct and transitive dependencies; triage findings for actual exploitability.
-   [ ] Scan the source code, configuration, assets, generated bundles and complete Git history for API keys and other secrets (see section 7).
-   [ ] Review generated manifests, permissions, host access and content security policy.
-   [ ] Audit input sanitization, DOM insertion and extension message validation.
-   [ ] Test malformed, oversized and adversarial subtitle files.
-   [ ] Inspect outgoing network requests and verify their necessity and destinations.
-   [ ] Review local data storage, isolation and sensitive information handling.
-   [ ] Document residual security risks, mitigations and verification evidence.

## 7. Mandatory API key and secret audit

Treat this as a required release gate, not an optional documentation task. Check for **any API key present in the code**, whether active, expired, test-only, hardcoded, obfuscated or accidentally committed. No API key has been confirmed present or absent by the preliminary review.

### Audit coverage

-   Current source tree, including TypeScript, JavaScript, Vue, HTML, JSON, configuration, documentation, tests and fixtures.
-   Hidden files, `.env*`, ignored and untracked local files, build scripts, source maps and generated extension bundles.
-   All available Git branches, tags and commit history, including deleted or renamed files.
-   API keys, bearer tokens, OAuth client secrets, personal access tokens, private keys, passwords, connection strings and credential-bearing URLs.

### Suggested procedure

Run locally from the repository root with trusted tools. The following examples are proposed commands, not commands executed during this review. Install Gitleaks separately if needed and check the installed version's CLI syntax.

``` bash
gitleaks git --redact .
gitleaks dir --redact .
git status --short --ignored
npm audit
```

Scan generated output separately if excluded by scanner rules. Supplement automated scanning with manual review of credential-like variable names, authorization headers, URL query parameters and dynamically assembled strings. Check scanner exclusions and distinguish public identifiers or dummy fixtures from actual secrets. Avoid printing raw secret values in terminal logs, reports, chat or CI artifacts.

### Remediation if a secret is found

1.  Treat any genuine secret committed to this public repository as potentially compromised, even if subsequently deleted.
2.  Revoke or rotate it immediately through its provider and review relevant usage logs.
3.  Remove it from source, configuration and generated artifacts. Where appropriate, coordinate history cleanup and re-scan; history rewriting cannot guarantee removal from existing clones or forks.
4.  Never embed confidential credentials in a browser extension bundle. Environment variables substituted at build time do not make embedded secrets confidential. Use a suitable server-side design or avoid the credential-dependent feature where feasible.
5.  Add appropriate ignore rules, secret-scanning checks and sanitized example configuration files.
6.  Record only redacted identifiers, file paths, commit references, severity, remediation and verification results.

**Acceptance criterion:** No unresolved genuine exposed credentials in the reviewed scope; any previously exposed credentials must be revoked or rotated, and remediation and re-scanning documented. Report scanner coverage and limitations; a clean scan is not proof of absence.

## 8. Overall assessment

  Area                               Preliminary assessment
  ---------------------------------- -------------------------
  Repository accessibility           Reported confirmed
  Technology selection               Good
  Project organization               Good
  Maintainability                    Promising
  Documentation accuracy             Needs updating
  Automated testing infrastructure   Present
  Functional stability               Pending verification
  Cybersecurity assurance            Pending audit
  Stable release readiness           Candidate, not approved

## 9. Instructions for the next reviewer

Obtain a complete repository checkout or ZIP. Record the commit hash and review date. Inspect the implementation and generated artifacts, run the test suite and build checks, perform the mandatory API key and secret audit, and produce a findings register with severity, evidence, remediation and retest status. A ZIP is sufficient for current-tree inspection but does not normally contain Git history; obtain a full clone for history scanning and inspect ignored local files separately with the owner's permission. Do not declare the release stable or security-assured until acceptance criteria are met and remaining risks are explicitly documented.

## 10. References and limitations

-   Repository: https://github.com/AlexMor2910/Double-Subtitles-Netflix-Extension
-   Source tree archive: https://github.com/AlexMor2910/Double-Subtitles-Netflix-Extension/archive/refs/heads/master.zip
-   Review targets: `README.md`, `package.json`, `package-lock.json`, `wxt.config.ts`, `wxt.netflix.config.ts`, and the implementation and tests.

This document consolidates the preceding conversation's reported findings; no new repository inspection or test execution was performed when generating it. The preceding review reported inaccessible subdirectories and network restrictions preventing cloning. The reviewed commit hash was not recorded. Findings must therefore be revalidated against the actual checkout. The proposed release number, audit procedure and acceptance criteria are recommendations, not completed work or formal certification.

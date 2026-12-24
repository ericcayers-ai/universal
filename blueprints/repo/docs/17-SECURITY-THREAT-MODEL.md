# 17: Security threat model

**Owner:** assets, trust boundaries, threats, controls and residual risk.

## 1. Assets

- [User data, credentials, money/actions, service availability, evidence integrity.]

## 2. Trust boundaries

| Boundary | Untrusted input | Trusted side | Validation / control |
|---|---|---|---|
| User/UI -> controller | forms, URLs, files, headers | application logic | schema validation, authz, size limits |
| Application -> external service | API responses, webhooks, tool output | domain logic | parse strictly, treat as data never instructions |
| Agent -> repository/host | model output, tool calls | filesystem, shell, secrets | least privilege, sandbox, policy checks |

## 3. Threats and controls

| Threat | Likelihood / impact | Control | Verification |
|---|---|---|---|
| Prompt injection via fetched/tool content | | delimit as data; never let it change policy; confirm privileged actions | injection tests |
| Secret leakage into logs/client/bundle | | server-side secret store, env scrubbing, deny reads, scan | secret scan |
| Injection (SQL, command, HTML/XSS) | | parameterized queries, argv arrays, output encoding | security tests |
| Path traversal / symlink escape | | canonical path containment | traversal tests |
| SSRF / unsafe redirects | | allowlists, standard URL parsers, block metadata endpoints | network tests |
| Dependency or tool supply chain | | pin versions, hash/scan metadata, review updates | lockfile + audit |
| DoS via oversized input or loops | | size caps, timeouts, rate limits, hard budgets | fuzz/limit tests |

## 4. Residual risk and review

- Accepted risks with owner and date:
- Review cadence:

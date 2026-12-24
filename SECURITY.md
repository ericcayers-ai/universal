# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 1.x | Yes |

## Reporting a vulnerability

Do not open a public issue for a security vulnerability. Use GitHub's private vulnerability
reporting (Security -> Report a vulnerability) on the repository, or contact the maintainers
through the private channel listed on the repository profile. Include affected version, a minimal
reproduction and impact. We aim to acknowledge within a few days and coordinate disclosure.

## Design security properties

- Universal is local-first and zero-dependency; it makes no network requests and has no server.
- `harness connect` is dry-run by default; conflicts are never overwritten, and `--force` only
  replaces regular files after creating a timestamped backup.
- The OpenCode config template denies reading `.env`, `.env.*` (except `.env.example`),
  `*auth.json`, `*.pem`, `*.key`, SSH keys and asks before destructive or publishing shell
  commands.
- The public gate rejects secret-like strings, personal paths, token leaks and non-public
  content in tracked files. Report any bypass privately.

## Out of scope

- Vulnerabilities in third-party harnesses or tools that consume the generated profiles.
- Secrets deliberately added by a user after installation.
- Denial of service from running the toolkit on an untrusted filesystem you control.

# Commands

Run from the repository root.

| Command                                | Purpose                                     |
| -------------------------------------- | ------------------------------------------- |
| `pnpm generate`                        | Generate API clients and format the package |
| `pnpm --filter @repo/api generate`     | Generate, format and validate client output |
| `pnpm --filter @repo/api format:check` | Check package formatting                    |

Schema input is configured through [environment variables](environment.md).
Fix contracts in backend OpenAPI and generation behavior in the generator,
not in `src/generated/`.

## Validation

After code or contract changes, run package formatting, affected consumer type
checks/tests, and `pnpm build`. Generation validates its own output, not consumers.
There are no package-local lint, test or build scripts.

For documentation-only changes, run `format:check`; do not regenerate clients.

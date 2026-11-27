# Architecture

| Path                         | Responsibility                                                 |
| ---------------------------- | -------------------------------------------------------------- |
| `src/api/`                   | HTTP, authentication, `ApiResponse<T>` and error normalization |
| `src/orval/mutator.ts`       | Request/response key conversion for generated endpoints        |
| `src/generated/`             | Generated endpoints and models; never edit manually            |
| `src/types/`, `src/utils/`   | Shared contracts and conversion helpers                        |
| `src/sdk/post-with-files.ts` | Unused legacy upload helper; read its warning before reuse     |

## Contracts

- Generated DTOs use camelCase; HTTP payloads use backend field names.
- OpenAPI `x-preserve-keys: true` marks an opaque value: its entire subtree keeps
  original keys. The containing DTO field still changes case.
- `additionalProperties` identifies dictionaries: their keys stay unchanged,
  while typed values can still be converted.
- Each generated function passes fixed conversion rules to the Orval mutator.
  Direct `API.request()` calls do not convert keys.

## Generation and exports

One Orval configuration generates all tags. TypeScript AST processing adds
`Raw*` wire types, camelCase aliases and opaque markers. Output is formatted and
type-checked in a temporary directory before replacing `src/generated`.
Removed endpoints disappear; consumers must adapt to the current contract.

Public imports are defined in [`package.json#exports`](../package.json).
Use endpoint subpaths, `@repo/api/model` for generated types, and
`@repo/api/types` for handwritten types. Exports resolve to source; no build is needed.

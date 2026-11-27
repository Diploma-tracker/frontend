# Development

Complete the [repository setup](../../../docs/development.md). Consuming the
checked-in client does not require generation or a package-local `.env`.

## Runtime usage

Configure the shared client once in the consuming application's integration
layer. Authentication code owns token updates:

```ts
import { API } from '@repo/api';

API.setBaseURL('http://localhost:8000');
API.setToken(token);
// On logout:
API.removeToken();
```

Generated endpoints return `ApiResponse<T>`; check `response.ok` before reading
`data`. Use generated endpoints for camelCase conversion; direct `API.request()`
uses wire data unchanged.

## Regeneration

From the repository root:

```bash
cp packages/api/.env.example packages/api/.env
```

Configure the schema URL using the [environment variable reference](environment.md),
then generate:

```bash
pnpm generate
```

Generation accepts a schema URL or local OpenAPI file. It generates, formats and
validates temporary output before replacing the client. On failure, existing files
remain unchanged. Review the diff and run [consumer checks](commands.md#validation).

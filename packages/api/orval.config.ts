import { defineConfig } from 'orval';
import { readFileSync } from 'node:fs';
import { operationOverrides } from './schema-mapping.mjs';

export function createConfig(schema: Record<string, unknown>, output: string) {
  return defineConfig({
    api: {
      input: {
        target: schema,
      },
      output: {
        mode: 'tags',
        target: `${output}/api.ts`,
        schemas: `${output}/model`,
        client: 'axios-functions',
        namingConvention: 'kebab-case',
        override: {
          // Keep generated mapping rules fixed, without exposing public options.
          transformer: (operation) => ({
            ...operation,
            mutator: operation.mutator
              ? { ...operation.mutator, hasSecondArg: false }
              : undefined,
          }),
          operations: operationOverrides(schema),
          mutator: {
            path: 'src/orval/mutator.ts',
            name: 'orvalCustomInstance',
          },
        },
      },
    },
  });
}

export default () =>
  createConfig(
    JSON.parse(readFileSync(new URL('./schema.json', import.meta.url), 'utf8')),
    'src/generated',
  );

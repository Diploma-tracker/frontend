#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generate } from 'orval';
import { createConfig } from './orval.config.ts';
import { loadSchema, replaceOutput, validateOutput } from './generation.mjs';
import { transformModels } from './transform-models.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const current = path.join(root, 'src/generated');
const output = await fs.mkdtemp(path.join(root, 'src/.generated-'));

try {
  const schema = await loadSchema();
  await generate(createConfig(schema, output).api);
  await transformModels(path.join(output, 'model'), schema);
  execFileSync('pnpm', ['exec', 'prettier', '--write', output], {
    cwd: root,
    stdio: 'inherit',
  });
  await validateOutput(output);
  await replaceOutput(output, current);
  console.log('API generation completed.');
} finally {
  await fs.rm(output, { recursive: true, force: true });
}

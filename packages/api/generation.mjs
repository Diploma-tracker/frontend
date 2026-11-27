import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

export async function loadSchema() {
  let schema;
  if (process.env.OPENAPI_SCHEMA_FILE) {
    schema = JSON.parse(
      await fs.readFile(process.env.OPENAPI_SCHEMA_FILE, 'utf8'),
    );
  } else {
    const url =
      process.env.OPENAPI_SCHEMA_URL ??
      'http://localhost:8000/schema/openapi.json';
    const response = await fetch(url);
    if (!response.ok)
      throw new Error(`OpenAPI fetch failed: ${response.status}`);
    schema = await response.json();
  }
  if (!schema.paths || !schema.components?.schemas) {
    throw new Error('Expected OpenAPI paths and component schemas');
  }
  if (schema.components.securitySchemes?.IAMTokenAuth) {
    schema.components.securitySchemes.IAMTokenAuth = {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    };
  }
  return schema;
}

async function sourceFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) return sourceFiles(filename);
      return entry.name.endsWith('.ts') ? [filename] : [];
    }),
  );
  return files.flat();
}

/** Type-check the newly generated client independently of previous output. */
export async function validateOutput(output) {
  const files = await sourceFiles(output);
  if (files.length === 0)
    throw new Error('Orval generated no TypeScript files');
  const program = ts.createProgram(files, {
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowSyntheticDefaultImports: true,
  });
  const diagnostics = ts.getPreEmitDiagnostics(program);
  if (diagnostics.length > 0) {
    throw new Error(
      ts.formatDiagnosticsWithColorAndContext(diagnostics, {
        getCanonicalFileName: (name) => name,
        getCurrentDirectory: () => output,
        getNewLine: () => '\n',
      }),
    );
  }
}

/** Both directories share a filesystem; restore the original if installation fails. */
export async function replaceOutput(output, current) {
  const backup = `${output}-previous`;
  const exists = await fs.stat(current).then(
    () => true,
    (error) => {
      if (error.code === 'ENOENT') return false;
      throw error;
    },
  );
  if (exists) await fs.rename(current, backup);
  try {
    await fs.rename(output, current);
  } catch (error) {
    if (exists) await fs.rename(backup, current);
    throw error;
  }
  if (exists) await fs.rm(backup, { recursive: true });
}

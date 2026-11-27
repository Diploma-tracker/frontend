/** Resolve the schema once during generation; runtime receives only exception paths. */
function mappingPaths(schema, definitions) {
  const opaque = [];
  const dictionaries = [];
  const visit = (node, path = [], seen = new Set()) => {
    if (!node || typeof node !== 'object') return;
    if (node['x-preserve-keys']) {
      opaque.push(path);
      return;
    }
    if (node.$ref && !seen.has(node.$ref)) {
      visit(
        definitions[node.$ref.split('/').at(-1)],
        path,
        new Set(seen).add(node.$ref),
      );
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      visit(value, [...path, key], seen);
    }
    if (node.items) visit(node.items, [...path, '*'], seen);
    if (node.additionalProperties) {
      dictionaries.push(path);
      visit(node.additionalProperties, [...path, '*'], seen);
    }
    for (const key of ['allOf', 'anyOf', 'oneOf']) {
      for (const part of node[key] ?? []) visit(part, path, seen);
    }
  };
  visit(schema);
  return {
    ...(opaque.length > 0 && { opaque }),
    ...(dictionaries.length > 0 && { dictionaries }),
  };
}

export function operationOverrides(schema) {
  const rules = (value) =>
    mappingPaths(value, schema.components?.schemas ?? {});
  const resolve = (value) =>
    value?.$ref
      ? value.$ref
          .split('/')
          .slice(1)
          .reduce((node, key) => node?.[key], schema)
      : value;
  const contentSchema = (value) =>
    Object.values(resolve(value)?.content ?? {}).find(
      (content) => content.schema,
    )?.schema;
  const operations = Object.values(schema.paths).flatMap((pathItem) =>
    Object.entries(pathItem)
      .filter(([method]) =>
        ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(
          method,
        ),
      )
      .map(([, operation]) => {
        const body = rules(contentSchema(operation.requestBody));
        const query = rules({
          type: 'object',
          properties: Object.fromEntries(
            [...(pathItem.parameters ?? []), ...(operation.parameters ?? [])]
              .map(resolve)
              .filter((parameter) => parameter.in === 'query')
              .map((parameter) => [parameter.name, parameter.schema]),
          ),
        });
        const responses = Object.fromEntries(
          Object.entries(operation.responses ?? {})
            .filter(
              ([status]) => status.startsWith('2') || status === 'default',
            )
            .map(([status, response]) => [
              status,
              rules(contentSchema(response)),
            ])
            .filter(([, value]) => Object.keys(value).length > 0),
        );
        return [
          operation.operationId,
          {
            requestOptions: {
              ...(Object.keys(body).length > 0 && { body }),
              ...(Object.keys(query).length > 0 && { query }),
              ...(Object.keys(responses).length > 0 && { responses }),
            },
          },
        ];
      }),
  );
  return Object.fromEntries(
    operations.filter(
      ([, { requestOptions }]) => Object.keys(requestOptions).length > 0,
    ),
  );
}

export function preservedProperties(schema, definitions, seen = new Set()) {
  if (!schema || typeof schema !== 'object') return [];
  if (schema['x-preserve-keys']) return ['*'];
  if (schema.$ref) {
    const name = schema.$ref.split('/').at(-1);
    if (seen.has(name)) return [];
    return preservedProperties(
      definitions[name],
      definitions,
      new Set(seen).add(name),
    );
  }
  return [
    ...Object.entries(schema.properties ?? {})
      .filter(([, property]) =>
        preservedProperties(property, definitions).includes('*'),
      )
      .map(([name]) => name),
    ...['allOf', 'anyOf', 'oneOf'].flatMap((key) =>
      (schema[key] ?? []).flatMap((part) =>
        preservedProperties(part, definitions, seen),
      ),
    ),
  ];
}

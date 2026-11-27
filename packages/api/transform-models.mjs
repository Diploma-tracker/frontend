import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import { preservedProperties } from './schema-mapping.mjs';

const factory = ts.factory;
const exported = [factory.createModifier(ts.SyntaxKind.ExportKeyword)];
const reference = (name, arguments_ = []) =>
  factory.createTypeReferenceNode(name, arguments_);
const alias = (name, type) =>
  factory.createTypeAliasDeclaration(exported, name, undefined, type);

function isModel(node) {
  return (
    node.modifiers?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
    ) &&
    (ts.isInterfaceDeclaration(node) ||
      (ts.isTypeAliasDeclaration(node) && hasObjectShape(node.type)))
  );
}

function hasObjectShape(type) {
  if (ts.isTypeLiteralNode(type)) return true;
  if (ts.isParenthesizedTypeNode(type)) return hasObjectShape(type.type);
  return (
    (ts.isUnionTypeNode(type) || ts.isIntersectionTypeNode(type)) &&
    type.types.some(hasObjectShape)
  );
}

function typeImport(names, module) {
  return factory.createImportDeclaration(
    undefined,
    factory.createImportClause(
      true,
      undefined,
      factory.createNamedImports(
        names.map((name) =>
          factory.createImportSpecifier(
            false,
            undefined,
            factory.createIdentifier(name),
          ),
        ),
      ),
    ),
    factory.createStringLiteral(module),
  );
}

/** Preserve wire references, mark opaque values, then expose camelCase aliases. */
export async function transformModels(directory, schema) {
  const filenames = (await fs.readdir(directory)).filter(
    (name) => name.endsWith('.ts') && name !== 'index.ts',
  );
  const sources = await Promise.all(
    filenames.map(async (name) => {
      const filename = path.join(directory, name);
      return ts.createSourceFile(
        filename,
        await fs.readFile(filename, 'utf8'),
        ts.ScriptTarget.Latest,
        true,
      );
    }),
  );
  const modelsByFile = new Map(
    sources.map((source) => [
      path.resolve(source.fileName),
      new Set(source.statements.filter(isModel).map((node) => node.name.text)),
    ]),
  );
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });

  for (const source of sources) {
    const models = source.statements.filter(isModel);
    if (models.length === 0) continue;

    const helpers = new Set();
    const statements = [];
    for (const node of source.statements) {
      if (
        ts.isImportDeclaration(node) &&
        node.importClause?.namedBindings &&
        ts.isNamedImports(node.importClause.namedBindings) &&
        ts.isStringLiteral(node.moduleSpecifier)
      ) {
        const importedModels = modelsByFile.get(
          path.resolve(
            path.dirname(source.fileName),
            `${node.moduleSpecifier.text}.ts`,
          ),
        );
        const bindings = factory.updateNamedImports(
          node.importClause.namedBindings,
          node.importClause.namedBindings.elements.map((item) => {
            const name = item.propertyName?.text ?? item.name.text;
            return importedModels?.has(name)
              ? factory.updateImportSpecifier(
                  item,
                  item.isTypeOnly,
                  factory.createIdentifier(`Raw${name}`),
                  item.name,
                )
              : item;
          }),
        );
        statements.push(
          factory.updateImportDeclaration(
            node,
            node.modifiers,
            factory.updateImportClause(
              node.importClause,
              node.importClause.isTypeOnly,
              node.importClause.name,
              bindings,
            ),
            node.moduleSpecifier,
            node.attributes,
          ),
        );
        continue;
      }

      if (!isModel(node)) {
        statements.push(node);
        continue;
      }

      const name = node.name.text;
      const rawName = `Raw${name}`;
      const keys = [
        ...new Set(
          preservedProperties(
            schema.components?.schemas?.[name],
            schema.components?.schemas ?? {},
          ),
        ),
      ];
      const shapeName = keys.length > 0 ? `${rawName}Shape` : rawName;
      const modifiers =
        keys.length > 0
          ? node.modifiers.filter(
              (modifier) => modifier.kind !== ts.SyntaxKind.ExportKeyword,
            )
          : node.modifiers;
      statements.push(
        ts.isInterfaceDeclaration(node)
          ? factory.updateInterfaceDeclaration(
              node,
              modifiers,
              factory.createIdentifier(shapeName),
              node.typeParameters,
              node.heritageClauses,
              node.members,
            )
          : factory.updateTypeAliasDeclaration(
              node,
              modifiers,
              factory.createIdentifier(shapeName),
              node.typeParameters,
              node.type,
            ),
      );

      if (keys.length > 0) {
        const helper = keys.includes('*') ? 'Opaque' : 'PreserveProperties';
        helpers.add(helper);
        const arguments_ = [reference(shapeName)];
        if (helper === 'PreserveProperties') {
          arguments_.push(
            factory.createUnionTypeNode(
              keys.map((key) =>
                factory.createLiteralTypeNode(factory.createStringLiteral(key)),
              ),
            ),
          );
        }
        statements.push(alias(rawName, reference(helper, arguments_)));
      }
      statements.push(
        alias(name, reference('CamelCaseKeys', [reference(rawName)])),
      );
    }
    const imports = [typeImport(['CamelCaseKeys'], '../../utils/camel-case')];
    if (helpers.size > 0)
      imports.push(typeImport([...helpers], '../../types/opaque'));
    const output = factory.updateSourceFile(source, [
      ...imports,
      ...statements,
    ]);
    await fs.writeFile(source.fileName, printer.printFile(output));
  }
}

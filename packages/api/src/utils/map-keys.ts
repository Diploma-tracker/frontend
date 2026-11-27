import _ from 'lodash';

export interface KeyMapping {
  opaque?: string[][];
  dictionaries?: string[][];
}

export interface RequestMapping {
  body?: KeyMapping;
  query?: KeyMapping;
  responses?: Record<string, KeyMapping>;
}

/** Recursively map keys, stopping at opaque values identified by generated paths. */
export function mapKeys(
  value: unknown,
  map: (name: string) => string,
  rules: KeyMapping = {},
): unknown {
  if (rules.opaque?.some((path) => path.length === 0)) return value;

  const childRules = (key: string): KeyMapping => {
    const descend = (paths: string[][] = []) =>
      paths
        .filter(
          ([head]) =>
            head === '*' || (head !== undefined && map(head) === map(key)),
        )
        .map((path) => path.slice(1));
    return {
      opaque: descend(rules.opaque),
      dictionaries: descend(rules.dictionaries),
    };
  };

  if (Array.isArray(value)) {
    return value.map((item) => mapKeys(item, map, childRules('*')));
  }
  if (!_.isPlainObject(value)) return value;

  const dictionary = rules.dictionaries?.some((path) => path.length === 0);
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, item]) => [
      dictionary ? key : map(key),
      mapKeys(item, map, childRules(key)),
    ]),
  );
}

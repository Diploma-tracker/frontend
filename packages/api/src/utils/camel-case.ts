import type { IsOpaque } from '../types/opaque';

type SnakeToCamelCase<S extends string> =
  S extends `${infer Head}_${infer Tail}`
    ? `${Head}${Capitalize<SnakeToCamelCase<Tail>>}`
    : S;

/** Convert DTO properties recursively, stopping at opaque JSON values. */
export type CamelCaseKeys<T> = T extends object
  ? IsOpaque<T> extends true
    ? T
    : T extends (infer U)[]
      ? CamelCaseKeys<U>[]
      : {
          [K in keyof T as SnakeToCamelCase<K & string>]: CamelCaseKeys<T[K]>;
        }
  : T;

declare const preserveKeys: unique symbol;

export interface OpaqueMarker {
  readonly [preserveKeys]?: true;
}

/** A JSON value whose entire subtree retains its original property names. */
export type Opaque<T> = T extends object ? T & OpaqueMarker : T;

export type IsOpaque<T> = typeof preserveKeys extends keyof T ? true : false;

export type PreserveProperties<T, Keys extends PropertyKey> = {
  [Key in keyof T]: Key extends Keys ? Opaque<T[Key]> : T[Key];
};

export interface NamedValuesOptions {
  /**
   * Numbers allowed without a name.
   * @default [0, 1, -1]
   */
  ignore?: number[];
}

export function magicNumberOptions({ ignore = [0, 1, -1] }: NamedValuesOptions = {}) {
  return { ignore, enforceConst: true, ignoreNumericLiteralTypes: true, ignoreTypeIndexes: true };
}

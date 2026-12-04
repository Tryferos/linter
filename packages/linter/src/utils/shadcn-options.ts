/** `@shadcn/lint` exports no option types, so they follow its rule schemas. */
interface ClassSources {
  componentImports?: string[];
  ignoreImports?: string[];
  mergeFunctions?: string[];
  variantFunctions?: string[];
}

interface Contract<Message> {
  /** Regular expression for the component name. */
  pattern: string;
  allow?: string[];
  deny?: string[];
  message?: Message;
}

interface Contracts<Message> {
  allow?: string[];
  deny?: string[];
  message?: Message;
  /** Different limits for the components that match a pattern. */
  contracts?: Contract<Message>[];
}

interface RestyleMessages {
  default?: string;
  layout?: string;
  color?: string;
  typography?: string;
  spacing?: string;
  shape?: string;
  effects?: string;
  motion?: string;
}

export interface NoRestyleOptions extends ClassSources, Contracts<string | RestyleMessages> {}

export interface NoRawColorsOptions extends ClassSources, Contracts<string> {
  scanAllStrings?: boolean;
}

export interface NoArbitraryValuesOptions extends ClassSources, Contracts<string> {
  scanAllStrings?: boolean;
}

export interface NoInlineStylesOptions extends Contracts<string> {
  allowDynamicIdentifiers?: string[];
}

export interface NoUnknownClassesOptions extends ClassSources, Contracts<string> {}

export interface RequireStaticClassesOptions extends ClassSources {
  message?: string;
}

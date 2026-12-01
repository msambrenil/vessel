import type { ES_TRANSLATIONS } from "./locales/es";

export type DeepString<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]>;
};

export type TranslationType = DeepString<typeof ES_TRANSLATIONS>;
export type TranslationSchema = TranslationType;

export type LocaleTag = "es-AR" | "en-US" | "pt-BR";
export type TranslationParams = Record<string, string | number>;

type Join<K, P> = K extends string | number
  ? P extends string | number
    ? P extends ""
      ? `${K}`
      : `${K}.${P}`
    : never
  : never;

type PrevDepth = [never, 0, 1, 2, 3, 4];

type DotPath<T, D extends number = 4> = [D] extends [never]
  ? never
  : T extends string
    ? ""
    : {
        [K in keyof T & string]: T[K] extends string
          ? K
          : Join<K, DotPath<T[K], PrevDepth[D]>>;
      }[keyof T & string];

export type TranslationKey = DotPath<TranslationType>;

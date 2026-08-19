import { KEYS, type MessageKey } from "./keys";
import en from "./en-IN";
import hi from "./hi-IN";
import bn from "./bn-IN";
import ta from "./ta-IN";
import te from "./te-IN";
import mr from "./mr-IN";
import kn from "./kn-IN";
import gu from "./gu-IN";
import ml from "./ml-IN";
import pa from "./pa-IN";
import or_ from "./or-IN";
import ur from "./ur-IN";
import as_ from "./as-IN";

export { KEYS, type MessageKey };

export const MESSAGES: Record<string, Record<MessageKey, string>> = {
  "en-IN": en,
  "hi-IN": hi,
  "bn-IN": bn,
  "ta-IN": ta,
  "te-IN": te,
  "mr-IN": mr,
  "kn-IN": kn,
  "gu-IN": gu,
  "ml-IN": ml,
  "pa-IN": pa,
  "or-IN": or_,
  "ur-IN": ur,
  "as-IN": as_,
};

export function t(langCode: string, key: MessageKey): string {
  return MESSAGES[langCode]?.[key] ?? MESSAGES["en-IN"][key];
}

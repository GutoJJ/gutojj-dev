import { createContext } from 'react';
import type { Lang } from './lang';
import type { Dictionary } from './pt';

export interface I18nValue {
    /** Current language: 'pt' | 'en'. */
    lang: Lang;
    /** BCP 47 tag for Intl / localeCompare / <html lang>. */
    locale: string;
    /** Dictionary for the current language. */
    t: Dictionary;
    /** Switches language and remembers the choice. */
    setLang: (lang: Lang) => void;
}

export const I18nContext = createContext<I18nValue | null>(null);

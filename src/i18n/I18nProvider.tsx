import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext, type I18nValue } from './context';
import { detectLanguage, LOCALES, persistLanguage, type Lang } from './lang';
import { en } from './en';
import { pt, type Dictionary } from './pt';
import { localizeFileSystem, notifyFsChange } from '../fileSystemStore';

const DICTIONARIES: Record<Lang, Dictionary> = { pt, en };

export function I18nProvider({ children }: { children: ReactNode }) {
    const [lang, setLangState] = useState<Lang>(detectLanguage);

    const setLang = useCallback((next: Lang) => {
        persistLanguage(next);
        setLangState(next);
    }, []);

    useEffect(() => {
        document.documentElement.lang = LOCALES[lang];

        // Pristine seed files in the virtual file system follow the language.
        localizeFileSystem(lang);
        notifyFsChange();
    }, [lang]);

    const value = useMemo<I18nValue>(
        () => ({ lang, locale: LOCALES[lang], t: DICTIONARIES[lang], setLang }),
        [lang, setLang],
    );

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// Language helpers that do not depend on React (safe to import from anywhere).

export type Lang = 'pt' | 'en';

export const LANGS: readonly Lang[] = ['pt', 'en'];

export const LOCALES: Record<Lang, string> = {
    pt: 'pt-BR',
    en: 'en-US',
};

export const LANG_STORAGE_KEY = 'gutojj_lang';

export function isLang(value: unknown): value is Lang {
    return value === 'pt' || value === 'en';
}

/**
 * Picks the language to start with:
 * 1. what the visitor chose before (localStorage);
 * 2. the first browser language that is Portuguese or English;
 * 3. English as the fallback for everything else.
 */
export function detectLanguage(): Lang {
    if (typeof window === 'undefined') return 'pt';

    try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (isLang(saved)) return saved;
    } catch {
        // storage unavailable (private mode, blocked cookies...) — keep going
    }

    const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const tag of preferred) {
        const code = tag?.toLowerCase() ?? '';
        if (code.startsWith('pt')) return 'pt';
        if (code.startsWith('en')) return 'en';
    }

    return 'en';
}

export function persistLanguage(lang: Lang) {
    try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
        // ignore quota / availability errors
    }
}

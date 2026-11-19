// ---------------------------------------------------------------------------
// Shared in-memory file system — used by Terminal and Nautilus
// ---------------------------------------------------------------------------

import type { Lang } from './i18n/lang';

export interface FileNode {
    type: 'file';
    content: string;
}

export interface DirNode {
    type: 'dir';
    children: Record<string, FileNode | DirNode>;
}

export type FsNode = FileNode | DirNode;

const USER = 'gutojj';
export { USER };

const STORAGE_KEY = 'gutojj_terminal_fs_v1';

// ── Language handling ─────────────────────────────────────────────────────
//
// The keys stored in the tree are the original Portuguese ones. They are what
// is already persisted in visitors' localStorage, so they never change: no
// migration, no broken paths when the language is switched, no lost files.
//
// On top of them there are two layers:
//   1. Names: a few entries in the home folder have an English counterpart.
//      The English name works as an alias when resolving a path and the
//      localized name is what the UI shows (see `displayName`).
//   2. Content: seed files that the visitor has not edited are rewritten in the
//      current language (see `localizeFileSystem`). Edited files are left alone.

const LOCALIZED_NAMES: Array<Record<Lang, string>> = [
    { pt: 'sobre.txt', en: 'about.txt' },
    { pt: 'contato.txt', en: 'contact.txt' },
    { pt: 'curriculo.pdf', en: 'resume.pdf' },
    { pt: 'projetos', en: 'projects' },
    { pt: 'Documentos', en: 'Documents' },
    { pt: 'Músicas', en: 'Music' },
    { pt: 'Imagens', en: 'Pictures' },
    { pt: 'Vídeos', en: 'Videos' },
];

const SEED_ABOUT: Record<Lang, string> = {
    pt: 'Desenvolvedor Back-end especializado no ecossistema Node.js, TypeScript e AWS (ECS, EC2, RDS, S3). Foco em APIs RESTful de alta performance, microsserviços e integração entre sistemas corporativos.',
    en: 'Back-end Developer specialized in the Node.js, TypeScript and AWS ecosystem (ECS, EC2, RDS, S3). Focused on high-performance RESTful APIs, microservices and enterprise system integration.',
};

const SEED_RESUME: Record<Lang, string> = {
    pt: '[binário] use o comando "cv" ou "brave" para abrir o currículo.',
    en: '[binary] use the "cv" or "brave" command to open the resume.',
};

const SEED_FILMES: Record<Lang, string> = {
    pt: 'Recomendador de filmes em forma de terminal. Digite "goold" para abrir.',
    en: 'Movie recommender in terminal form. Type "goold" to open.',
};

const SEED_CORTEX: Record<Lang, string> = {
    pt: 'Cortex — Assistente experimental de chat, leitura e análise de documentos. Digite "cortex" para abrir dentro deste portfolio.',
    en: 'Cortex — Experimental assistant for chat, reading and analyzing documents. Type "cortex" to open it inside this portfolio.',
};

// contato.txt is language-neutral (e-mail, phone, links).
const SEED_FILES: Array<{ path: string[]; text: Record<Lang, string> }> = [
    { path: ['home', USER, 'sobre.txt'], text: SEED_ABOUT },
    { path: ['home', USER, 'curriculo.pdf'], text: SEED_RESUME },
    { path: ['home', USER, 'projetos', 'filmes-diego.txt'], text: SEED_FILMES },
    { path: ['home', USER, 'projetos', 'cortex.txt'], text: SEED_CORTEX },
];

const isHomeDir = (parts: string[]) => parts.length === 2 && parts[0] === 'home' && parts[1] === USER;

const INITIAL_FS: DirNode = {
    type: 'dir',
    children: {
        home: {
            type: 'dir',
            children: {
                [USER]: {
                    type: 'dir',
                    children: {
                        'sobre.txt': {
                            type: 'file',
                            content: SEED_ABOUT.pt,
                        },
                        'curriculo.pdf': {
                            type: 'file',
                            content: SEED_RESUME.pt,
                        },
                        'contato.txt': {
                            type: 'file',
                            content:
                                'gutojung12@hotmail.com · (51) 99275-3047 · github.com/gutojj · linkedin.com/in/gutojj',
                        },
                        projetos: {
                            type: 'dir',
                            children: {
                                'filmes-diego.txt': {
                                    type: 'file',
                                    content: SEED_FILMES.pt,
                                },
                                'cortex.txt': {
                                    type: 'file',
                                    content: SEED_CORTEX.pt,
                                },
                            },
                        },
                        Documentos: { type: 'dir', children: {} },
                        Músicas: { type: 'dir', children: {} },
                        Imagens: { type: 'dir', children: {} },
                        Vídeos: { type: 'dir', children: {} },
                        Downloads: { type: 'dir', children: {} },
                    },
                },
            },
        },
    },
};

function loadFileSystem(): DirNode {
    if (typeof window === 'undefined') return INITIAL_FS;
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved) as DirNode;
            // Ensure the standard GNOME folders exist
            const homeNode = parsed?.children?.home;
            const userDir = (homeNode?.type === 'dir' ? homeNode.children[USER] : undefined) as DirNode | undefined;
            if (userDir?.type === 'dir') {
                for (const folder of ['Documentos', 'Músicas', 'Imagens', 'Vídeos', 'Downloads']) {
                    if (!userDir.children[folder]) {
                        userDir.children[folder] = { type: 'dir', children: {} };
                    }
                }
            }
            return parsed;
        }
    } catch {
        // fall through
    }
    return INITIAL_FS;
}

export let fileSystem: DirNode = loadFileSystem();

export function saveFileSystem() {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fileSystem));
    } catch {
        // ignore quota errors
    }
}

// ── Path helpers ──────────────────────────────────────────────────────────

export function parseAbsolutePath(pathStr: string): string[] {
    if (pathStr === '~') return ['home', USER];
    if (pathStr.startsWith('~/')) return ['home', USER, ...pathStr.slice(2).split('/').filter(Boolean)];
    return pathStr.split('/').filter(Boolean);
}

export function normalizePath(cwd: string, targetPath: string): string[] {
    let raw = (targetPath ?? '').trim();
    if (!raw || raw === '.') return parseAbsolutePath(cwd);

    let absoluteStr = '';
    if (raw.startsWith('~')) {
        absoluteStr = `/home/${USER}` + raw.slice(1);
    } else if (raw.startsWith('/')) {
        absoluteStr = raw;
    } else {
        const cwdAbsoluteStr =
            cwd === '~'
                ? `/home/${USER}`
                : cwd.startsWith('~/')
                ? `/home/${USER}` + cwd.slice(1)
                : cwd;
        absoluteStr = cwdAbsoluteStr + '/' + raw;
    }

    const parts = absoluteStr.split('/').filter(Boolean);
    const stack: string[] = [];
    for (const part of parts) {
        if (part === '.') continue;
        if (part === '..') { if (stack.length > 0) stack.pop(); }
        else stack.push(part);
    }
    return canonicalizePath(stack);
}

/**
 * Resolves `name` inside `dir` (located at `parentParts`) to the key that is
 * really stored in the tree. An exact match always wins; otherwise the English
 * alias of a home-folder entry is mapped to its stored Portuguese key.
 */
function resolveChildKey(parentParts: string[], dir: DirNode, name: string): string | null {
    if (dir.children[name]) return name;
    if (!isHomeDir(parentParts)) return null;

    const group = LOCALIZED_NAMES.find((names) => names.en === name);
    return group && dir.children[group.pt] ? group.pt : null;
}

/** Replaces aliased segments by the keys stored in the tree. Unknown segments are kept as typed. */
export function canonicalizePath(parts: string[]): string[] {
    const result: string[] = [];
    let current: FsNode | null = fileSystem;

    for (const part of parts) {
        const key: string | null = current?.type === 'dir' ? resolveChildKey(result, current, part) : null;
        current = key && current?.type === 'dir' ? current.children[key] : null;
        result.push(key ?? part);
    }

    return result;
}

export function getNodeAtPath(pathParts: string[]): FsNode | null {
    let current: FsNode = fileSystem;
    const walked: string[] = [];
    for (const part of pathParts) {
        if (current.type !== 'dir') return null;
        const key = resolveChildKey(walked, current, part);
        if (!key) return null;
        current = current.children[key];
        walked.push(key);
    }
    return current;
}

export function pathToString(parts: string[]): string {
    const full = '/' + parts.join('/');
    const homePrefix = `/home/${USER}`;
    if (full === homePrefix) return '~';
    if (full.startsWith(homePrefix + '/')) return '~' + full.slice(homePrefix.length);
    return full;
}

// ── Localized names / content ─────────────────────────────────────────────

/** Name to show for the entry `name` that lives inside the folder `parentParts`. */
export function displayName(parentParts: string[], name: string, lang: Lang): string {
    if (!isHomeDir(parentParts)) return name;
    const group = LOCALIZED_NAMES.find((names) => names.pt === name);
    return group ? group[lang] : name;
}

/** Like `pathToString`, but with the names of the given language (for prompts and titles). */
export function pathToDisplayString(parts: string[], lang: Lang): string {
    return pathToString(parts.map((part, i) => displayName(parts.slice(0, i), part, lang)));
}

/**
 * Rewrites seed files the visitor has not edited in the given language.
 * A file counts as untouched when its content equals one of the seed texts.
 */
export function localizeFileSystem(lang: Lang): void {
    for (const { path, text } of SEED_FILES) {
        const node = getNodeAtPath(path);
        if (node?.type === 'file' && Object.values(text).includes(node.content)) {
            node.content = text[lang];
        }
    }
}

// ── Mutation helpers (also save to localStorage) ──────────────────────────

export function mkdirFs(pathStr: string, cwd: string): string | null {
    const targetParts = normalizePath(cwd, pathStr);
    const parentParts = targetParts.slice(0, -1);
    const dirName = targetParts[targetParts.length - 1];
    const parentNode = getNodeAtPath(parentParts);
    if (!parentNode || parentNode.type !== 'dir') return `mkdir: pai não encontrado`;
    if (parentNode.children[dirName]) return `mkdir: já existe`;
    parentNode.children[dirName] = { type: 'dir', children: {} };
    saveFileSystem();
    return null;
}

export function touchFs(pathStr: string, cwd: string, content = ''): string | null {
    const targetParts = normalizePath(cwd, pathStr);
    const parentParts = targetParts.slice(0, -1);
    const fileName = targetParts[targetParts.length - 1];
    const parentNode = getNodeAtPath(parentParts);
    if (!parentNode || parentNode.type !== 'dir') return `touch: diretório pai não encontrado`;
    if (!parentNode.children[fileName]) {
        parentNode.children[fileName] = { type: 'file', content };
    } else {
        const node = parentNode.children[fileName];
        if (node.type === 'file') node.content = content;
    }
    saveFileSystem();
    return null;
}

export function writeFileFs(pathParts: string[], content: string): void {
    const parentParts = pathParts.slice(0, -1);
    const fileName = pathParts[pathParts.length - 1];
    const parentNode = getNodeAtPath(parentParts);
    if (!parentNode || parentNode.type !== 'dir') return;
    parentNode.children[fileName] = { type: 'file', content };
    saveFileSystem();
}

export function rmFs(pathStr: string, cwd: string, recursive = false): string | null {
    const targetParts = normalizePath(cwd, pathStr);
    const parentParts = targetParts.slice(0, -1);
    const name = targetParts[targetParts.length - 1];
    const parentNode = getNodeAtPath(parentParts);
    const node = getNodeAtPath(targetParts);
    if (!node || !parentNode || parentNode.type !== 'dir') return `rm: não encontrado`;
    if (node.type === 'dir' && !recursive) return `rm: é um diretório (use -r)`;
    delete parentNode.children[name];
    saveFileSystem();
    return null;
}

// Listeners so Nautilus can react when the terminal mutates the FS
type FsListener = () => void;
const listeners = new Set<FsListener>();

export function subscribeFsChanges(fn: FsListener): () => void {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
}

export function notifyFsChange() {
    for (const fn of listeners) fn();
}

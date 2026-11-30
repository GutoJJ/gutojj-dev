import { useState, useRef, useCallback, useEffect } from 'react';
import { SquarePlus, LayoutGrid, Menu, X } from 'lucide-react';
import type { AppId } from '../dock/dock';
import { useWindowFrame } from '../generic_window/useWindowFrame';
import './terminal.css';
import {
    USER,
    normalizePath,
    getNodeAtPath,
    parseAbsolutePath,
    pathToString,
    pathToDisplayString,
    displayName,
    commitFsChange,
} from '../../fileSystemStore';
import { useI18n } from '../../i18n/useI18n';
import type { Lang } from '../../i18n/lang';
import type { Dictionary } from '../../i18n/pt';

// ---------------------------------------------------------------------------
// Dados usados pelo neofetch / comandos de info
// ---------------------------------------------------------------------------
const HOST = 'fedora';

const getNeofetchInfo = (t: Dictionary): Array<[string, string]> => [
    ['OS', 'GutoJJ OS 46 x86_64'],
    ['Host', 'Portfolio Desktop'],
    ['Kernel', 'Node.js + TypeScript'],
    ['Uptime', t.terminal.uptime],
    ['Packages', '18 (skills)'],
    ['Shell', 'bash 5.3.9'],
    ['Resolution', 'Back End & Cloud'],
    ['DE', 'GNOME 50.4'],
    ['WM', 'Mutter (Wayland)'],
    ['Terminal', 'gutojj'],
    ['CPU', 'AWS (ECS / EC2 / RDS / S3)'],
    ['GPU', 'Gemini API'],
    ['Memory', 'Back-end · Cloud · REST APIs'],
];

const ASCII_LOGO = [
    'ㅤㅤㅤㅤㅤㅤ██╗',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤㅤㅤㅤㅤㅤ██║',
    'ㅤ██ㅤㅤㅤ██║',
    'ㅤ╚██████╔╝',
    'ㅤㅤ╚═════╝',
];

interface Line {
    id: number;
    kind: 'input' | 'output' | 'error';
    content: string | React.ReactNode;
}

let lineId = 0;
const nextId = () => ++lineId;

function Neofetch() {
    const { t } = useI18n();

    return (
        <div className="neofetch-block">
            <pre className="neofetch-ascii">{ASCII_LOGO.join('\n')}</pre>
            <div className="neofetch-info">
                <p className="neofetch-user">{USER}@{HOST}</p>
                <p className="neofetch-rule">{'-'.repeat(USER.length + HOST.length + 1)}</p>
                {getNeofetchInfo(t).map(([label, value]) => (
                    <p key={label}>
                        <span className="neofetch-label">{label}:</span> {value}
                    </p>
                ))}
                <p className="neofetch-swatches">
                    {['#e05252', '#54d68a', '#ffb454', '#5ac8fa', '#b48ead', '#8a93a0'].map((c) => (
                        <span key={c} style={{ background: c }} className="neofetch-swatch" />
                    ))}
                </p>
            </div>
        </div>
    );
}

function runCommand(
    raw: string,
    cwd: string,
    setCwd: (newCwd: string) => void,
    helpers: {
        t: Dictionary;
        lang: Lang;
        print: (c: React.ReactNode, kind?: Line['kind']) => void;
        clear: () => void;
        history: string[];
        onOpenApp: (app: AppId) => void;
        onOpenTextEditor: (filePath: string[], fileName: string, content: string) => void;
        onClose?: () => void;
    },
) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const [cmd, ...rest] = trimmed.split(/\s+/);
    const arg = rest.join(' ');
    const { t: dict, lang } = helpers;
    const t = dict.terminal;

    const openLink = (url: string) => {
        window.open(url, '_blank', 'noopener,noreferrer');
    };

    switch (cmd) {
        case 'help':
            t.help.forEach((l) =>
                helpers.print(
                    <pre className="nfterm-help-line">
                        {l}
                    </pre>,
                ),
            );
            return;
        case 'neofetch':
        case 'fastfetch':
            helpers.print(<Neofetch />);
            return;
        case 'banner':
            helpers.print(<pre className="neofetch-ascii">{ASCII_LOGO.join('\n')}</pre>);
            return;
        case 'whoami':
            helpers.print(t.whoami);
            return;
        case 'pwd':
            helpers.print(pathToDisplayString(normalizePath(cwd, '.'), lang));
            return;
        case 'uname':
            helpers.print('AugustoJungOS 44.0-node #1 SMP x86_64 GNU/Linux');
            return;
        case 'history':
            if (helpers.history.length === 0) {
                helpers.print(t.historyEmpty);
            } else {
                helpers.history.forEach((h, i) => helpers.print(`  ${i + 1}  ${h}`));
            }
            return;
        case 'cd': {
            const target = arg || '~';
            const targetParts = normalizePath(cwd, target);
            const node = getNodeAtPath(targetParts);
            if (!node) {
                helpers.print(t.cd.notFound(arg), 'error');
                return;
            }
            if (node.type !== 'dir') {
                helpers.print(t.cd.notDir(arg), 'error');
                return;
            }
            setCwd(pathToString(targetParts));
            return;
        }
        case 'ls': {
            const targetParts = arg ? normalizePath(cwd, arg) : normalizePath(cwd, '.');
            const node = getNodeAtPath(targetParts);
            if (!node) {
                helpers.print(t.ls.notFound(arg), 'error');
                return;
            }
            const parentParts = targetParts.slice(0, -1);
            if (node.type === 'file') {
                const fileName = targetParts[targetParts.length - 1];
                helpers.print(displayName(parentParts, fileName, lang));
                return;
            }
            const entries = Object.keys(node.children).map((name) => {
                const isDir = node.children[name].type === 'dir';
                const shown = displayName(targetParts, name, lang);
                return isDir ? `${shown}/` : shown;
            });
            helpers.print(entries.join('   ') || t.emptyDir);
            return;
        }
        case 'cat': {
            if (!arg) {
                helpers.print(t.usage.cat, 'error');
                return;
            }
            const targetParts = normalizePath(cwd, arg);
            const node = getNodeAtPath(targetParts);
            if (!node) {
                helpers.print(t.cat.notFound(arg), 'error');
                return;
            }
            if (node.type === 'dir') {
                helpers.print(t.cat.isDir(arg), 'error');
                return;
            }
            helpers.print(node.content);
            return;
        }
        case 'gedit':
        case 'nano': {
            if (!arg) {
                helpers.print(t.usage.editor(cmd), 'error');
                return;
            }
            const targetParts = normalizePath(cwd, arg);
            const node = getNodeAtPath(targetParts);
            
            if (node && node.type === 'dir') {
                helpers.print(t.editor.isDir(cmd, arg), 'error');
                return;
            }
            
            // Se o arquivo não existe, cria um novo vazio
            if (!node) {
                const parentParts = targetParts.slice(0, -1);
                const fileName = targetParts[targetParts.length - 1];
                const parentNode = getNodeAtPath(parentParts);
                
                if (!parentNode || parentNode.type !== 'dir') {
                    helpers.print(t.editor.parentNotFound(cmd, arg), 'error');
                    return;
                }
                
                // Cria o arquivo no sistema
                parentNode.children[fileName] = { type: 'file', content: '' };
                commitFsChange();
            }
            
            // Abre o editor
            const fileNode = getNodeAtPath(targetParts);
            if (fileNode && fileNode.type === 'file') {
                helpers.print(t.editor.opening(arg));
                const realName = targetParts[targetParts.length - 1];
                helpers.onOpenTextEditor(
                    targetParts,
                    displayName(targetParts.slice(0, -1), realName, lang),
                    fileNode.content,
                );
            }
            return;
        }
        case 'mkdir': {
            if (!arg) {
                helpers.print(t.usage.mkdir, 'error');
                return;
            }
            const targetParts = normalizePath(cwd, arg);
            const parentParts = targetParts.slice(0, -1);
            const dirName = targetParts[targetParts.length - 1];
            const parentNode = getNodeAtPath(parentParts);
            if (!parentNode || parentNode.type !== 'dir') {
                helpers.print(t.mkdir.parentNotFound(arg), 'error');
                return;
            }
            if (parentNode.children[dirName]) {
                helpers.print(t.mkdir.exists(arg), 'error');
                return;
            }
            parentNode.children[dirName] = { type: 'dir', children: {} };
            commitFsChange();
            helpers.print(t.mkdir.created(arg));
            return;
        }
        case 'rmdir': {
            if (!arg) {
                helpers.print(t.usage.rmdir, 'error');
                return;
            }
            const targetParts = normalizePath(cwd, arg);
            const parentParts = targetParts.slice(0, -1);
            const dirName = targetParts[targetParts.length - 1];
            const parentNode = getNodeAtPath(parentParts);
            const node = getNodeAtPath(targetParts);
            if (!node || !parentNode || parentNode.type !== 'dir') {
                helpers.print(t.rmdir.notFound(arg), 'error');
                return;
            }
            if (node.type !== 'dir') {
                helpers.print(t.rmdir.notDir(arg), 'error');
                return;
            }
            if (Object.keys(node.children).length > 0) {
                helpers.print(t.rmdir.notEmpty(arg), 'error');
                return;
            }
            delete parentNode.children[dirName];
            commitFsChange();
            helpers.print(t.rmdir.removed(arg));
            return;
        }
        case 'touch': {
            if (!arg) {
                helpers.print(t.usage.touch, 'error');
                return;
            }
            const targetParts = normalizePath(cwd, arg);
            const parentParts = targetParts.slice(0, -1);
            const fileName = targetParts[targetParts.length - 1];
            const parentNode = getNodeAtPath(parentParts);
            if (!parentNode || parentNode.type !== 'dir') {
                helpers.print(t.touch.parentNotFound(arg), 'error');
                return;
            }
            if (!parentNode.children[fileName]) {
                parentNode.children[fileName] = { type: 'file', content: '' };
                commitFsChange();
                helpers.print(t.touch.created(arg));
            } else {
                helpers.print(t.touch.updated(arg));
            }
            return;
        }
        case 'rm': {
            if (!arg) {
                helpers.print(t.usage.rm, 'error');
                return;
            }
            const isRecursive = rest.includes('-r') || rest.includes('-rf') || rest.includes('-fr');
            const pathArg = rest.filter((r) => !r.startsWith('-')).join(' ');
            if (!pathArg) {
                helpers.print(t.usage.rm, 'error');
                return;
            }
            const targetParts = normalizePath(cwd, pathArg);
            const parentParts = targetParts.slice(0, -1);
            const name = targetParts[targetParts.length - 1];
            const parentNode = getNodeAtPath(parentParts);
            const node = getNodeAtPath(targetParts);
            if (!node || !parentNode || parentNode.type !== 'dir') {
                helpers.print(t.rm.notFound(pathArg), 'error');
                return;
            }
            if (node.type === 'dir' && !isRecursive) {
                helpers.print(t.rm.isDir(pathArg), 'error');
                return;
            }
            delete parentNode.children[name];
            commitFsChange();
            helpers.print(t.rm.removed(pathArg));
            return;
        }
        case 'about':
            helpers.print(t.about);
            return;
        case 'skills':
            t.skills.forEach((line) => helpers.print(line));
            return;
        case 'experience':
            t.experience.forEach((line) => helpers.print(line));
            return;
        case 'projects':
            t.projects.forEach((line) => helpers.print(line));
            return;
        case 'contact':
            t.contact.forEach((line) => helpers.print(line));
            return;
        case 'cv':
        case 'brave':
            helpers.print(t.openingResume);
            helpers.onOpenApp('brave');
            return;
        case 'discord':
            helpers.print(t.opening('Discord'));
            helpers.onOpenApp('discord');
            return;
        case 'cortex':
            helpers.print(t.opening('Cortex'));
            helpers.onOpenApp('cortex');
            return;
        case 'nautilus':
        case 'files':
            helpers.print(t.opening(dict.dock.files));
            helpers.onOpenApp('nautilus');
            return;
        case 'github':
            helpers.print(t.opening('github.com/gutojj'));
            openLink('https://github.com/gutojj');
            return;
        case 'linkedin':
            helpers.print(t.opening('linkedin.com/in/gutojj'));
            openLink('https://linkedin.com/in/gutojj');
            return;
        case 'goold':
            helpers.print(t.opening('https://gutojj.github.io/FilmesDiego/'));
            openLink('https://gutojj.github.io/FilmesDiego/');
            return;
        case 'date':
            helpers.print(new Date().toString());
            return;
        case 'echo':
            helpers.print(arg);
            return;
        case 'sudo':
            helpers.print(t.sudo(USER), 'error');
            return;
        case 'clear':
            helpers.clear();
            return;
        case 'exit':
            helpers.onClose?.();
            return;
        default:
            helpers.print(t.commandNotFound(cmd), 'error');
    }
}

interface TerminalProps {
    onOpenApp: (app: AppId) => void;
    onOpenTextEditor: (filePath: string[], fileName: string, content: string) => void;
    onClose?: () => void;
}

function Terminal({ onOpenApp, onOpenTextEditor, onClose }: TerminalProps) {
    const { t, lang } = useI18n();
    // `cwd` always holds the real path; `displayCwd` is what the prompt and title show.
    const [cwd, setCwd] = useState('~');
    const displayCwd = pathToDisplayString(parseAbsolutePath(cwd), lang);
    const { frameRef, frameClass, frameStyle, titlebarProps } = useWindowFrame({ allowMaximize: false });

    const [lines, setLines] = useState<Line[]>([]);
    const [input, setInput] = useState('');
    const historyRef = useRef<string[]>([]);
    const [historyIndex, setHistoryIndex] = useState<number | null>(null);

    const inputRef = useRef<HTMLInputElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);

    const print = useCallback((content: React.ReactNode, kind: Line['kind'] = 'output') => {
        setLines((prev) => [...prev, { id: nextId(), kind, content }]);
    }, []);

    const clear = useCallback(() => setLines([]), []);

    useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }, [lines]);

    const executeCurrentInput = () => {
        const cmdLine = input;
        print(
            <span>
                <span className="nfterm-prompt">{USER}@{HOST}</span>
                <span className="nfterm-colon">:</span>
                <span className="nfterm-path">{displayCwd}</span>
                <span className="nfterm-dollar">$ </span>
                {cmdLine}
            </span>,
            'input',
        );
        if (cmdLine.trim()) historyRef.current = [...historyRef.current, cmdLine];
        setHistoryIndex(null);
        runCommand(cmdLine, cwd, setCwd, {
            t, lang, print, clear, history: historyRef.current,
            onOpenApp, onOpenTextEditor, onClose,
        });
        setInput('');
    };

    const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); executeCurrentInput(); };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            const hist = historyRef.current;
            if (hist.length === 0) return;
            const idx = historyIndex === null ? hist.length - 1 : Math.max(0, historyIndex - 1);
            setHistoryIndex(idx);
            setInput(hist[idx]);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const hist = historyRef.current;
            if (historyIndex === null) return;
            const idx = historyIndex + 1;
            if (idx >= hist.length) { setHistoryIndex(null); setInput(''); }
            else { setHistoryIndex(idx); setInput(hist[idx]); }
        }
    };

    return (
        <div
            ref={frameRef}
            className={`nfterm-window ${frameClass}`}
            style={frameStyle}
            onClick={() => inputRef.current?.focus()}
        >
            <div className="nfterm-titlebar" {...titlebarProps}>
                <div className="nfterm-titlebar-left">
                    <button type="button" className="nfterm-btn nfterm-btn-icon" aria-label={t.window.newTab}>
                        <SquarePlus size={15} strokeWidth={2.4} />
                    </button>
                </div>
                <div className="nfterm-titlebar-center">
                    <span className="nfterm-title">{USER}@{HOST}:{displayCwd}</span>
                    <span className="nfterm-subtitle">{displayCwd}</span>
                </div>
                <div className="nfterm-titlebar-right">
                    <button type="button" className="nfterm-btn nfterm-btn-icon" aria-label={t.window.overview}>
                        <LayoutGrid size={15} strokeWidth={2.4} />
                    </button>
                    <button type="button" className="nfterm-btn nfterm-btn-icon" aria-label={t.window.menu}>
                        <Menu size={15} strokeWidth={2.4} />
                    </button>
                    <button type="button" className="nfterm-btn nfterm-btn-close" aria-label={t.window.close} onClick={onClose}>
                        <X size={13} strokeWidth={2.6} />
                    </button>
                </div>
            </div>

            <div className="nfterm-body" ref={bodyRef}>
                {lines.map((line) => (
                    <div key={line.id} className={`nfterm-line ${line.kind === 'error' ? 'nfterm-line--error' : ''}`}>
                        {line.content}
                    </div>
                ))}
                <form onSubmit={handleSubmit} className="nfterm-inputrow">
                    <span className="nfterm-prompt">{USER}@{HOST}</span>
                    <span className="nfterm-colon">:</span>
                    <span className="nfterm-path">{displayCwd}</span>
                    <span className="nfterm-dollar">$</span>
                    <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="nfterm-input"
                        autoFocus
                        spellCheck={false}
                        autoComplete="off"
                        autoCapitalize="none"
                    />
                </form>
            </div>
        </div>
    );
}

export default Terminal;

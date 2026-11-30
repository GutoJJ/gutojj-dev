import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
    Plus,
    Menu,
    Info,
    X,
    Square,
    ChevronDown,
    FolderOpen,
    Save,
    FileText,
    Folder,
    ChevronRight,
    ChevronLeft,
    File,
} from 'lucide-react';
import {
    HOME_PATH,
    getNodeAtPath,
    listEntries,
    getBreadcrumbs,
    writeFileFs,
    subscribeFsChanges,
    displayName,
    canonicalizePath,
    type FsEntry,
} from '../../fileSystemStore';
import { useI18n } from '../../i18n/useI18n';
import { useWindowFrame } from '../generic_window/useWindowFrame';
import './textEditor.css';

// ── File-picker dialog ────────────────────────────────────────────────────

interface FilePickerProps {
    mode: 'open' | 'save';
    defaultName?: string;
    onConfirm: (path: string[], name: string) => void;
    onCancel: () => void;
}

function FilePicker({ mode, defaultName, onConfirm, onCancel }: FilePickerProps) {
    const { t, lang, locale } = useI18n();
    const te = t.editor;
    const [currentPath, setCurrentPath] = useState<string[]>(HOME_PATH);
    const [navHistory, setNavHistory]   = useState<string[][]>([HOME_PATH]);
    const [histIdx, setHistIdx]         = useState(0);
    const [selected, setSelected]       = useState<string | null>(null);
    const [saveName, setSaveName]       = useState(defaultName ?? te.untitledFile);
    const [, forceUpdate] = useState(0);

    // ── FS subscription ──────────────────────────────────────────────────
    useEffect(() => subscribeFsChanges(() => forceUpdate(n => n + 1)), []);

    const navigate = (path: string[]) => {
        const next = [...navHistory.slice(0, histIdx + 1), path];
        setNavHistory(next);
        setHistIdx(next.length - 1);
        setCurrentPath(path);
        setSelected(null);
    };

    const goBack = () => {
        if (histIdx > 0) {
            const idx = histIdx - 1;
            setHistIdx(idx);
            setCurrentPath(navHistory[idx]);
            setSelected(null);
        }
    };

    // Entry names are the keys stored in the file system; `shownName` is what the user sees.
    const shownName = (name: string) => displayName(currentPath, name, lang);
    const entries = listEntries(currentPath, lang, locale);
    const crumbs = getBreadcrumbs(currentPath, lang, te.home);

    const handleConfirm = () => {
        if (mode === 'open') {
            if (!selected) return;
            const sel = entries.find(e => e.name === selected);
            if (!sel || sel.node.type !== 'file') return;
            onConfirm([...currentPath, selected], shownName(selected));
        } else {
            const name = saveName.trim();
            if (!name) return;
            onConfirm(currentPath, name);
        }
    };

    const handleEntryClick = (e: FsEntry) => {
        if (e.node.type === 'dir') {
            navigate([...currentPath, e.name]);
        } else {
            setSelected(e.name);
            if (mode === 'save') setSaveName(shownName(e.name));
        }
    };

    // In a portal: inside the window, its `transform` would trap the fixed overlay.
    return createPortal(
        <div className="fpicker-overlay" onClick={e => { if (e.target === e.currentTarget) onCancel(); }}>
            <div className="fpicker-dialog">
                {/* Header */}
                <div className="fpicker-header">
                    <span className="fpicker-title">
                        {mode === 'open' ? te.pickerOpen : te.pickerSave}
                    </span>
                    <button type="button" className="fpicker-close" onClick={onCancel}><X size={13} /></button>
                </div>

                {/* Nav */}
                <div className="fpicker-nav">
                    <button type="button" className="fpicker-nav-btn" onClick={goBack} disabled={histIdx <= 0}>
                        <ChevronLeft size={15} />
                    </button>
                    <div className="fpicker-breadcrumb">
                        {crumbs.map((c, i) => (
                            <span key={c.path.join('/')} className="fpicker-crumb">
                                {i > 0 && <ChevronRight size={11} style={{ opacity: 0.35 }} />}
                                <button type="button"
                                    className={`fpicker-crumb-btn ${i === crumbs.length - 1 ? 'active' : ''}`}
                                    onClick={() => navigate(c.path)}>
                                    {c.label}
                                </button>
                            </span>
                        ))}
                    </div>
                </div>

                {/* File list */}
                <div className="fpicker-list">
                    {entries.length === 0 && (
                        <div className="fpicker-empty">{te.emptyFolder}</div>
                    )}
                    {entries.map(e => (
                        <button key={e.name} type="button"
                            className={`fpicker-entry ${selected === e.name ? 'fpicker-entry--sel' : ''}`}
                            onClick={() => handleEntryClick(e)}
                            onDoubleClick={() => {
                                if (e.node.type === 'dir') navigate([...currentPath, e.name]);
                                else if (mode === 'open') onConfirm([...currentPath, e.name], shownName(e.name));
                            }}>
                            {e.node.type === 'dir'
                                ? <Folder size={17} className="fpicker-icon fpicker-icon--dir" />
                                : <File size={17} className="fpicker-icon fpicker-icon--file" />}
                            <span className="fpicker-entry-name">{shownName(e.name)}</span>
                        </button>
                    ))}
                </div>

                {/* Footer */}
                <div className="fpicker-footer">
                    {mode === 'save' && (
                        <input
                            className="fpicker-name-input"
                            value={saveName}
                            onChange={e => setSaveName(e.target.value)}
                            placeholder={te.fileNamePlaceholder}
                            onKeyDown={e => { if (e.key === 'Enter') handleConfirm(); }}
                            autoFocus
                        />
                    )}
                    <div className="fpicker-actions">
                        <button type="button" className="fpicker-btn fpicker-btn--cancel" onClick={onCancel}>
                            {te.cancel}
                        </button>
                        <button type="button" className="fpicker-btn fpicker-btn--confirm"
                            onClick={handleConfirm}
                            disabled={mode === 'open' ? !selected : !saveName.trim()}>
                            {mode === 'open' ? te.open : te.save}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body,
    );
}

// ── TextEditor props ──────────────────────────────────────────────────────

interface TextEditorProps {
    filePath: string[];
    fileName: string;
    initialContent: string;
    onClose?: () => void;
    onMaximizeChange?: (v: boolean) => void;
}

// ── Main Component ────────────────────────────────────────────────────────

export default function TextEditor({
    filePath,
    fileName: initialFileName,
    initialContent,
    onClose,
    onMaximizeChange,
}: TextEditorProps) {
    const { t } = useI18n();
    const te = t.editor;

    const { frameRef, frameClass, frameStyle, titlebarProps, isMaximized, toggleMaximize } =
        useWindowFrame({ onMaximizeChange });

    // Document state
    const [content, setContent]         = useState(initialContent);
    const [savedContent, setSavedContent] = useState(initialContent);
    const [fileName, setFileName]       = useState(initialFileName);
    const [currentPath, setCurrentPath] = useState<string[] | null>(filePath);
    const [cursorPos, setCursorPos]     = useState({ line: 1, col: 1 });
    const [picker, setPicker]           = useState<'open' | 'save' | null>(null);

    const isDirty    = content !== savedContent;
    const lineCount  = content.split('\n').length;
    const displayTitle = isDirty ? `${fileName} *` : fileName;

    // ── Document actions ─────────────────────────────────────────────────
    const save = () => {
        if (!currentPath) { setPicker('save'); return; }
        writeFileFs(currentPath, content);
        setSavedContent(content);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); return; }
        if (e.key === 'Tab') {
            e.preventDefault();
            const el = e.currentTarget;
            const start = el.selectionStart;
            const end = el.selectionEnd;
            const next = content.substring(0, start) + '  ' + content.substring(end);
            setContent(next);
            requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2; });
        }
    };

    const updateCursor = (el: HTMLTextAreaElement) => {
        const before = el.value.substring(0, el.selectionStart);
        const lines = before.split('\n');
        setCursorPos({ line: lines.length, col: lines[lines.length - 1].length + 1 });
    };

    // Open dialog confirm
    const handleOpenConfirm = (path: string[], name: string) => {
        const node = getNodeAtPath(path);
        if (node?.type !== 'file') return;
        setContent(node.content);
        setSavedContent(node.content);
        setFileName(name);
        setCurrentPath(path);
        setPicker(null);
    };

    // Save-as dialog confirm
    const handleSaveAsConfirm = (dirPath: string[], name: string) => {
        // Ensure .txt extension if no extension given
        const finalName = name.includes('.') ? name : name + '.txt';
        // A localized name (e.g. "about.txt") maps to the key that is really stored ("sobre.txt")
        const finalPath = canonicalizePath([...dirPath, finalName]);
        if (getNodeAtPath(dirPath)?.type !== 'dir') return;
        writeFileFs(finalPath, content);
        setCurrentPath(finalPath);
        setFileName(finalName);
        setSavedContent(content);
        setPicker(null);
    };

    // New document
    const newDocument = () => {
        setContent('');
        setSavedContent('');
        setFileName(te.untitled);
        setCurrentPath(null);
        setCursorPos({ line: 1, col: 1 });
    };

    return (
        <>
            <div
                ref={frameRef}
                className={`txed-win ${frameClass}`}
                style={frameStyle}
            >
                {/* ── Titlebar ── */}
                <div className="txed-titlebar" {...titlebarProps}>
                    {/* Left: Open / New */}
                    <div className="txed-titlebar-side">
                        <button type="button" className="txed-btn txed-btn--open"
                            onClick={() => setPicker('open')} aria-label={te.open}>
                            <FolderOpen size={14} />
                            <span>{te.open}</span>
                            <ChevronDown size={12} style={{ opacity: 0.6 }} />
                        </button>
                        <button type="button" className="txed-btn txed-btn--icon"
                            onClick={newDocument} aria-label={te.newDocument}>
                            <Plus size={15} strokeWidth={2.3} />
                        </button>
                    </div>

                    {/* Center: doc title */}
                    <div className="txed-titlebar-center" style={{ pointerEvents: 'none' }}>
                        <FileText size={14} style={{ opacity: 0.5, flexShrink: 0 }} />
                        <span className="txed-doc-title">{displayTitle}</span>
                    </div>

                    {/* Right: actions + window controls */}
                    <div className="txed-titlebar-side txed-titlebar-side--right">
                        <button type="button" className="txed-btn txed-btn--icon txed-btn--decorative" aria-label={te.info}>
                            <Info size={14} strokeWidth={2} />
                        </button>
                        <button type="button" className="txed-btn txed-btn--icon txed-btn--decorative" aria-label={te.menu}>
                            <Menu size={14} strokeWidth={2} />
                        </button>
                        <div className="txed-titlebar-divider" />
                        <button type="button" className="txed-btn txed-btn--icon"
                            onClick={toggleMaximize} aria-label={isMaximized ? t.window.restore : t.window.fullscreen}>
                            <Square size={12} strokeWidth={2.2} />
                        </button>
                        <button type="button" className="txed-btn txed-btn--close"
                            onClick={onClose} aria-label={t.window.close}>
                            <X size={13} strokeWidth={2.6} />
                        </button>
                    </div>
                </div>

                {/* ── Unsaved banner ── */}
                {isDirty && (
                    <div className="txed-banner">
                        <span>{te.unsaved}</span>
                        <div className="txed-banner-actions">
                            <button type="button" className="txed-banner-btn" onClick={save}>
                                <Save size={13} /> {te.save}
                            </button>
                            {!currentPath && (
                                <button type="button" className="txed-banner-btn" onClick={() => setPicker('save')}>
                                    {te.saveAs}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* ── Editor ── */}
                <div className="txed-editor-wrap">
                    {/* Gutter */}
                    <div className="txed-gutter" aria-hidden="true">
                        {Array.from({ length: lineCount }, (_, i) => (
                            <div key={i} className={`txed-gutter-num ${cursorPos.line === i + 1 ? 'active' : ''}`}>
                                {i + 1}
                            </div>
                        ))}
                    </div>

                    {/* Textarea */}
                    <textarea
                        className="txed-textarea"
                        value={content}
                        onChange={e => { setContent(e.target.value); updateCursor(e.target); }}
                        onKeyDown={handleKeyDown}
                        onClick={e => updateCursor(e.currentTarget)}
                        onKeyUp={e => updateCursor(e.currentTarget)}
                        spellCheck={false}
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        placeholder={te.placeholder}
                    />
                </div>

                {/* ── Status bar ── */}
                <div className="txed-statusbar">
                    <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
                    <span className="txed-sb-sep" />
                    <span>{te.lines(lineCount)}</span>
                    {currentPath && (
                        <>
                            <span className="txed-sb-sep" />
                            <span className="txed-sb-path">{currentPath.slice(-2).join('/')}</span>
                        </>
                    )}
                    {isDirty && <><span className="txed-sb-sep" /><span className="txed-sb-modified">{te.modified}</span></>}
                    <span style={{ flex: 1 }} />
                    <span>UTF-8</span>
                </div>
            </div>

            {/* ── File picker dialog ── */}
            {picker && (
                <FilePicker
                    mode={picker}
                    defaultName={fileName}
                    onConfirm={picker === 'open' ? handleOpenConfirm : handleSaveAsConfirm}
                    onCancel={() => setPicker(null)}
                />
            )}
        </>
    );
}

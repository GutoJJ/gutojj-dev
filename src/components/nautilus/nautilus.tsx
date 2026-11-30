import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
    ChevronLeft,
    ChevronRight,
    Search,
    MoreVertical,
    Grid2X2,
    List,
    Star,
    Clock,
    Home,
    Wifi,
    Trash2,
    FolderOpen,
    Music,
    Image,
    Video,
    Download,
    FileText,
    Folder,
    File,
    X,
    Square,
    ChevronRight as BreadcrumbArrow,
} from 'lucide-react';
import {
    HOME_PATH,
    getNodeAtPath,
    listEntries,
    getBreadcrumbs,
    commitFsChange,
    subscribeFsChanges,
    displayName,
    type FsEntry,
    type FsNode,
} from '../../fileSystemStore';
import { useI18n } from '../../i18n/useI18n';
import { useWindowFrame } from '../generic_window/useWindowFrame';
import './nautilus.css';

// ── Types ─────────────────────────────────────────────────────────────────

interface NautilusProps {
    onClose?: () => void;
    onMaximizeChange?: (v: boolean) => void;
    onOpenTextEditor?: (filePath: string[], fileName: string, content: string) => void;
}

interface SidebarItem {
    label: string;
    icon: React.ReactNode;
    path: string[];
    virtual?: boolean;
}

// Standard folders: `key` is the name stored in the file system; the label shown
// in the sidebar is localized with `displayName`.
const PLACE_FOLDERS: Array<{ key: string; icon: React.ReactNode }> = [
    { key: 'Documentos', icon: <FolderOpen size={15} /> },
    { key: 'Músicas',    icon: <Music size={15} /> },
    { key: 'Imagens',    icon: <Image size={15} /> },
    { key: 'Vídeos',     icon: <Video size={15} /> },
    { key: 'Downloads',  icon: <Download size={15} /> },
];

// On phones the sidebar covers the files (see nautilus.css), so it starts closed.
const isSidebarOverlay = () => window.matchMedia('(max-width: 640px)').matches;

// ── Icon helpers ──────────────────────────────────────────────────────────

function EntryIcon({ entry, size = 40 }: { entry: FsEntry; size?: number }) {
    if (entry.node.type === 'dir') return <Folder size={size} className="ni ni--dir" />;
    const n = entry.name.toLowerCase();
    if (n.endsWith('.txt') || n.endsWith('.md'))   return <FileText size={size} className="ni ni--text" />;
    if (n.endsWith('.pdf'))                         return <FileText size={size} className="ni ni--pdf" />;
    if (n.endsWith('.mp3') || n.endsWith('.wav'))   return <Music size={size} className="ni ni--audio" />;
    if (n.endsWith('.mp4') || n.endsWith('.mkv'))   return <Video size={size} className="ni ni--video" />;
    if (n.endsWith('.png') || n.endsWith('.jpg') || n.endsWith('.jpeg') || n.endsWith('.webp'))
        return <Image size={size} className="ni ni--image" />;
    return <File size={size} className="ni ni--file" />;
}

// ── Context Menu ──────────────────────────────────────────────────────────

interface CtxMenu {
    x: number;
    y: number;
    kind: 'background' | 'entry';
    entry?: FsEntry;
}

// ── Main Component ────────────────────────────────────────────────────────

export default function Nautilus({ onClose, onMaximizeChange, onOpenTextEditor }: NautilusProps) {
    const { t, lang, locale } = useI18n();
    const tn = t.nautilus;

    const sidebarPinned: SidebarItem[] = [
        { label: tn.home,    icon: <Home size={15} />,   path: HOME_PATH },
        { label: tn.recent,  icon: <Clock size={15} />,  path: HOME_PATH, virtual: true },
        { label: tn.starred, icon: <Star size={15} />,   path: HOME_PATH, virtual: true },
        { label: tn.network, icon: <Wifi size={15} />,   path: HOME_PATH, virtual: true },
        { label: tn.trash,   icon: <Trash2 size={15} />, path: HOME_PATH, virtual: true },
    ];

    const sidebarPlaces: SidebarItem[] = PLACE_FOLDERS.map(({ key, icon }) => ({
        label: displayName(HOME_PATH, key, lang),
        icon,
        path: [...HOME_PATH, key],
    }));

    const { frameRef, frameClass, frameStyle, titlebarProps, isMaximized, toggleMaximize } =
        useWindowFrame({ onMaximizeChange });

    // FS / navigation state
    const [currentPath, setCurrentPath] = useState<string[]>(HOME_PATH);
    const [navHistory, setNavHistory]   = useState<string[][]>([HOME_PATH]);
    const [histIdx, setHistIdx]         = useState(0);
    const [viewMode, setViewMode]       = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchOpen, setSearchOpen]   = useState(false);
    const [, forceUpdate]               = useState(0);
    const [ctxMenu, setCtxMenu]         = useState<CtxMenu | null>(null);
    const [renaming, setRenaming]       = useState<{ name: string } | null>(null);
    const [renameValue, setRenameValue] = useState('');
    const [selected, setSelected]       = useState<string | null>(null);
    const [sidebarOpen, setSidebarOpen] = useState(() => !isSidebarOverlay());
    const renameRef   = useRef<HTMLInputElement>(null);
    const searchRef   = useRef<HTMLInputElement>(null);
    const ctxRef      = useRef<HTMLDivElement>(null);

    // ── FS subscription ──────────────────────────────────────────────────
    useEffect(() => subscribeFsChanges(() => forceUpdate(n => n + 1)), []);

    // ── Context menu close on outside click ──────────────────────────────
    useEffect(() => {
        if (!ctxMenu) return;
        const close = (e: MouseEvent) => {
            if (!ctxRef.current?.contains(e.target as Node)) setCtxMenu(null);
        };
        window.addEventListener('mousedown', close);
        return () => window.removeEventListener('mousedown', close);
    }, [ctxMenu]);

    // ── Keep the context menu inside the screen ──────────────────────────
    useLayoutEffect(() => {
        const menu = ctxRef.current;
        if (!ctxMenu || !menu) return;
        const margin = 8;
        menu.style.left = `${Math.max(margin, Math.min(ctxMenu.x, window.innerWidth - menu.offsetWidth - margin))}px`;
        menu.style.top = `${Math.max(margin, Math.min(ctxMenu.y, window.innerHeight - menu.offsetHeight - margin))}px`;
    }, [ctxMenu]);

    // ── Auto-focus inputs ────────────────────────────────────────────────
    useEffect(() => {
        if (renaming) setTimeout(() => { renameRef.current?.focus(); renameRef.current?.select(); }, 30);
    }, [renaming]);
    useEffect(() => {
        if (searchOpen) setTimeout(() => searchRef.current?.focus(), 30);
    }, [searchOpen]);

    // ── Navigation ───────────────────────────────────────────────────────
    const navigate = (path: string[]) => {
        const next = [...navHistory.slice(0, histIdx + 1), path];
        setNavHistory(next);
        setHistIdx(next.length - 1);
        setCurrentPath(path);
        setSelected(null);
        setSearchQuery('');
        setSearchOpen(false);
        if (isSidebarOverlay()) setSidebarOpen(false);
    };

    const goTo = (index: number) => {
        setHistIdx(index);
        setCurrentPath(navHistory[index]);
        setSelected(null);
    };

    // ── Entries ──────────────────────────────────────────────────────────
    // `entry.name` is the key stored in the file system; `shownName` is what the user sees.
    const shownName = (name: string) => displayName(currentPath, name, lang);
    const allEntries = listEntries(currentPath, lang, locale);

    const entries = searchQuery
        ? allEntries.filter(e => {
            const query = searchQuery.toLowerCase();
            return e.name.toLowerCase().includes(query) || shownName(e.name).toLowerCase().includes(query);
        })
        : allEntries;

    // ── Breadcrumb ───────────────────────────────────────────────────────
    const crumbs = getBreadcrumbs(currentPath, lang, tn.home);

    // ── Actions ──────────────────────────────────────────────────────────
    const openEntry = (entry: FsEntry) => {
        if (entry.node.type === 'dir') {
            navigate([...currentPath, entry.name]);
        } else if (entry.node.type === 'file') {
            onOpenTextEditor?.([...currentPath, entry.name], shownName(entry.name), entry.node.content);
        }
    };

    const handleContextMenu = (e: React.MouseEvent, entry?: FsEntry) => {
        e.preventDefault();
        e.stopPropagation();
        setCtxMenu({ x: e.clientX, y: e.clientY, kind: entry ? 'entry' : 'background', entry });
    };

    /** Creates `node` in `targetPath` with the first free name and starts renaming it. */
    const createEntry = (targetPath: string[], node: FsNode, baseName: string, numberedName: (n: number) => string) => {
        setCtxMenu(null);
        const parent = getNodeAtPath(targetPath);
        if (parent?.type !== 'dir') return;

        let name = baseName;
        for (let i = 2; parent.children[name]; i++) name = numberedName(i);
        parent.children[name] = node;
        commitFsChange();

        if (targetPath.join('/') !== currentPath.join('/')) navigate(targetPath);
        setRenaming({ name });
        setRenameValue(name);
        setSelected(name);
    };

    const createFolder = (targetPath: string[]) =>
        createEntry(targetPath, { type: 'dir', children: {} }, tn.newFolderName, tn.newFolderNameN);

    const createTextFile = (targetPath: string[]) =>
        createEntry(targetPath, { type: 'file', content: '' }, tn.newTextFileName, tn.newTextFileNameN);

    const deleteEntry = (entry: FsEntry) => {
        setCtxMenu(null);
        const parent = getNodeAtPath(currentPath);
        if (parent?.type !== 'dir') return;
        delete parent.children[entry.name];
        commitFsChange();
        if (selected === entry.name) setSelected(null);
    };

    const startRename = (entry: FsEntry) => {
        setCtxMenu(null);
        setRenaming({ name: entry.name });
        setRenameValue(shownName(entry.name));
        setSelected(entry.name);
    };

    const commitRename = () => {
        if (!renaming) return;
        const newName = renameValue.trim();
        // Unchanged: same stored name, or same localized name that was on screen.
        if (!newName || newName === renaming.name || newName === shownName(renaming.name)) { setRenaming(null); return; }
        const parent = getNodeAtPath(currentPath);
        // `getNodeAtPath` also catches names that clash through a localized alias.
        if (parent?.type !== 'dir' || getNodeAtPath([...currentPath, newName])) { setRenaming(null); return; }
        parent.children[newName] = parent.children[renaming.name];
        delete parent.children[renaming.name];
        commitFsChange();
        setSelected(newName); setRenaming(null);
    };

    return (
        <>
        <div
            ref={frameRef}
            className={`naut-win ${frameClass}`}
            style={frameStyle}
        >
            {/* ── Titlebar ── */}
            <div className="naut-titlebar" {...titlebarProps}>
                {/* Left: nav arrows */}
                <div className="naut-titlebar-side">
                    <button type="button" className="naut-btn naut-btn--icon" onClick={() => goTo(histIdx - 1)}
                        disabled={histIdx <= 0} aria-label={tn.back}>
                        <ChevronLeft size={16} />
                    </button>
                    <button type="button" className="naut-btn naut-btn--icon" onClick={() => goTo(histIdx + 1)}
                        disabled={histIdx >= navHistory.length - 1} aria-label={tn.forward}>
                        <ChevronRight size={16} />
                    </button>
                </div>

                {/* Center: breadcrumb / search */}
                <div className="naut-titlebar-center">
                    {searchOpen ? (
                        <div className="naut-search">
                            <Search size={13} className="naut-search-icon" />
                            <input ref={searchRef} className="naut-search-input"
                                placeholder={tn.searchPlaceholder} value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Escape') { setSearchOpen(false); setSearchQuery(''); } }}
                            />
                            {searchQuery && (
                                <button type="button" className="naut-btn naut-btn--icon naut-btn--sm"
                                    onClick={() => setSearchQuery('')}>
                                    <X size={12} />
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="naut-breadcrumb">
                            {crumbs.map((c, i) => (
                                <span key={c.path.join('/')} className="naut-breadcrumb-seg">
                                    {i > 0 && <BreadcrumbArrow size={12} className="naut-breadcrumb-sep" />}
                                    <button type="button"
                                        className={`naut-breadcrumb-btn ${i === crumbs.length - 1 ? 'active' : ''}`}
                                        onClick={() => navigate(c.path)}>
                                        {c.label}
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right: actions + window controls */}
                <div className="naut-titlebar-side naut-titlebar-side--right">
                    <button type="button" className={`naut-btn naut-btn--icon ${searchOpen ? 'active' : ''}`}
                        onClick={() => { setSearchOpen(v => !v); if (searchOpen) setSearchQuery(''); }}
                        aria-label={tn.search}>
                        <Search size={15} />
                    </button>
                    <button type="button" className="naut-btn naut-btn--icon"
                        onClick={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')}
                        aria-label={tn.toggleView}>
                        {viewMode === 'grid' ? <List size={15} /> : <Grid2X2 size={15} />}
                    </button>
                    <button type="button" className={`naut-btn naut-btn--icon ${sidebarOpen ? 'active' : ''}`}
                        onClick={() => setSidebarOpen(v => !v)} aria-label={tn.sidebar}>
                        <MoreVertical size={15} />
                    </button>
                    <div className="naut-titlebar-divider" />
                    <button type="button" className="naut-btn naut-btn--icon" aria-label={isMaximized ? t.window.restore : t.window.fullscreen}
                        onClick={toggleMaximize}>
                        <Square size={13} strokeWidth={2.2} />
                    </button>
                    <button type="button" className="naut-btn naut-btn--close" aria-label={t.window.close}
                        onClick={onClose}>
                        <X size={13} strokeWidth={2.6} />
                    </button>
                </div>
            </div>

            {/* ── Body ── */}
            <div className="naut-body">
                {/* Sidebar */}
                <aside className={`naut-sidebar ${sidebarOpen ? '' : 'naut-sidebar--closed'}`}>
                    <nav className="naut-sidebar-nav">
                        <div className="naut-sidebar-group">
                            {sidebarPinned.map(item => (
                                <button key={item.label} type="button"
                                    className={`naut-sidebar-item ${!item.virtual && currentPath.join('/') === item.path.join('/') ? 'active' : ''}`}
                                    onClick={() => !item.virtual && navigate(item.path)}>
                                    <span className="naut-sidebar-item-icon">{item.icon}</span>
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>
                        <div className="naut-sidebar-group">
                            <span className="naut-sidebar-heading">{tn.places}</span>
                            {sidebarPlaces.map(item => (
                                <button key={item.label} type="button"
                                    className={`naut-sidebar-item ${currentPath.join('/') === item.path.join('/') ? 'active' : ''}`}
                                    onClick={() => navigate(item.path)}>
                                    <span className="naut-sidebar-item-icon">{item.icon}</span>
                                    <span>{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </nav>
                </aside>

                {/* Content */}
                <div
                    className={`naut-content naut-content--${viewMode}`}
                    onContextMenu={handleContextMenu}
                    onClick={e => { if (!(e.target as HTMLElement).closest('.naut-entry')) setSelected(null); }}
                >
                    {entries.length === 0 && (
                        <div className="naut-empty">
                            {searchQuery ? tn.noResults : tn.emptyFolder}
                        </div>
                    )}

                    {entries.map(entry => {
                        const isSel = selected === entry.name;
                        const isRen = renaming?.name === entry.name;
                        return (
                            <div key={entry.name}
                                className={`naut-entry naut-entry--${viewMode} ${isSel ? 'naut-entry--sel' : ''}`}
                                onContextMenu={e => handleContextMenu(e, entry)}
                                onClick={e => { e.stopPropagation(); setSelected(entry.name); }}
                                onDoubleClick={() => openEntry(entry)}>
                                <div className="naut-entry-icon">
                                    <EntryIcon entry={entry} size={viewMode === 'grid' ? 40 : 20} />
                                </div>
                                {isRen ? (
                                    <input ref={renameRef} className="naut-rename-input"
                                        value={renameValue}
                                        onChange={e => setRenameValue(e.target.value)}
                                        onBlur={commitRename}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter') commitRename();
                                            if (e.key === 'Escape') setRenaming(null);
                                            e.stopPropagation();
                                        }}
                                        onClick={e => e.stopPropagation()}
                                    />
                                ) : (
                                    <span className="naut-entry-name">{shownName(entry.name)}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ── Status bar ── */}
            <div className="naut-statusbar">
                <span>{tn.items(entries.length)}</span>
                {selected && <span className="naut-statusbar-sel">· {shownName(selected)}</span>}
            </div>
        </div>

        {/* ── Context menu — rendered via portal so overflow:hidden não corta ── */}
        {ctxMenu && (() => {
            const menuEntry = ctxMenu.entry;
            const menuPath = menuEntry ? [...currentPath, menuEntry.name] : currentPath;
            return createPortal(
                <div ref={ctxRef} className="naut-ctx"
                    onContextMenu={e => e.preventDefault()}
                    onMouseDown={e => e.stopPropagation()}>
                    {ctxMenu.kind === 'background' && (
                        <>
                            <button type="button" className="naut-ctx-item"
                                onClick={() => createFolder(currentPath)}>
                                <Folder size={15} /> {tn.newFolder}
                            </button>
                            <button type="button" className="naut-ctx-item"
                                onClick={() => createTextFile(currentPath)}>
                                <FileText size={15} /> {tn.newTextDocument}
                            </button>
                        </>
                    )}
                    {ctxMenu.kind === 'entry' && menuEntry && (
                        <>
                            {menuEntry.node.type === 'dir' ? (
                                <>
                                    <button type="button" className="naut-ctx-item"
                                        onClick={() => { openEntry(menuEntry); setCtxMenu(null); }}>
                                        <FolderOpen size={15} /> {tn.open}
                                    </button>
                                    <div className="naut-ctx-sep" />
                                    <button type="button" className="naut-ctx-item"
                                        onClick={() => createFolder(menuPath)}>
                                        <Folder size={15} /> {tn.newFolderHere}
                                    </button>
                                    <button type="button" className="naut-ctx-item"
                                        onClick={() => createTextFile(menuPath)}>
                                        <FileText size={15} /> {tn.createTextFile}
                                    </button>
                                    <div className="naut-ctx-sep" />
                                </>
                            ) : (
                                <>
                                    <button type="button" className="naut-ctx-item"
                                        onClick={() => { openEntry(menuEntry); setCtxMenu(null); }}>
                                        <FileText size={15} /> {tn.open}
                                    </button>
                                    <div className="naut-ctx-sep" />
                                </>
                            )}
                            <button type="button" className="naut-ctx-item"
                                onClick={() => startRename(menuEntry)}>
                                <FileText size={15} /> {tn.rename}
                            </button>
                            <button type="button" className="naut-ctx-item naut-ctx-item--danger"
                                onClick={() => deleteEntry(menuEntry)}>
                                <Trash2 size={15} /> {tn.moveToTrash}
                            </button>
                        </>
                    )}
                </div>,
                document.body,
            );
        })()}
    </>
    );
}

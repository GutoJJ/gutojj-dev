import { useState, type ReactNode } from 'react';
import { triggerDesktopExit } from '../desktopExit';
import TopBar from './topBar/topBar.tsx';
import Dock, { type AppId } from './dock/dock.tsx';
import Terminal from './terminal/terminal.tsx';
import BraveResumeBrowser from './brave/brave.tsx';
import Discord from './discord/discord.tsx';
import Cortex from './cortex/cortex.tsx';
import Nautilus from './nautilus/nautilus.tsx';
import TextEditor from './text_editor/textEditor.tsx';

interface EditorDocument {
  filePath: string[];
  fileName: string;
  initialContent: string;
}

interface DesktopWindow {
  /** The app id, or `editor:<path>`: each file opens in its own editor. */
  id: string;
  closing: boolean;
  maximized: boolean;
  document?: EditorDocument;
}

const WINDOW_BASE_Z = 10;
const CLOSE_DURATION = 460; // matches the `.window` transition in window.css

const Workstation = () => {
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  // Kept apart from `windows`: reordering the rendered list would move DOM nodes.
  const [stack, setStack] = useState<string[]>([]);

  const updateWindow = (id: string, changes: Partial<DesktopWindow>) => {
    setWindows((prev) => prev.map((win) => (win.id === id ? { ...win, ...changes } : win)));
  };

  const focusWindow = (id: string) => setStack((prev) => [...prev.filter((other) => other !== id), id]);

  // Opening something that is already open only brings it to the front.
  const openWindow = (id: string, document?: EditorDocument) => {
    setWindows((prev) =>
      prev.some((win) => win.id === id)
        ? prev.map((win) => (win.id === id ? { ...win, closing: false } : win))
        : [...prev, { id, closing: false, maximized: false, document }],
    );
    focusWindow(id);
  };

  const openApp = (app: AppId) => openWindow(app);

  const openTextEditor = (filePath: string[], fileName: string, initialContent: string) =>
    openWindow(`editor:${filePath.join('/')}`, { filePath, fileName, initialContent });

  const closeWindow = (id: string) => {
    updateWindow(id, { closing: true });
    // `closing` is false again if the window was reopened during the animation.
    setTimeout(() => setWindows((prev) => prev.filter((win) => win.id !== id || !win.closing)), CLOSE_DURATION);
  };

  const handlePowerOff = () => {
    setWindows((prev) => prev.map((win) => ({ ...win, closing: true })));
    setTimeout(() => {
      setWindows([]);
      triggerDesktopExit();
    }, CLOSE_DURATION);
  };

  const renderContent = ({ id, document }: DesktopWindow): ReactNode => {
    const controls = {
      onClose: () => closeWindow(id),
      onMaximizeChange: (maximized: boolean) => updateWindow(id, { maximized }),
    };

    if (document) return <TextEditor {...document} {...controls} />;

    switch (id as AppId) {
      case 'terminal':
        return <Terminal onOpenApp={openApp} onOpenTextEditor={openTextEditor} onClose={controls.onClose} />;
      case 'brave':
        return <BraveResumeBrowser {...controls} onOpenCortex={() => openApp('cortex')} />;
      case 'discord':
        return <Discord onClose={controls.onClose} />;
      case 'cortex':
        return <Cortex {...controls} />;
      case 'nautilus':
        return <Nautilus {...controls} onOpenTextEditor={openTextEditor} />;
    }
  };

  return (
    <div className="workstation">
      <TopBar onPowerOff={handlePowerOff} />
      <Dock
        openApps={new Set(windows.map((win) => win.id))}
        onOpenApp={openApp}
        isMaximized={windows.some((win) => win.maximized && !win.closing)}
      />

      {windows.map((win) => (
        <div
          key={win.id}
          className={`window ${win.closing ? 'closing' : ''}`}
          onPointerDown={() => focusWindow(win.id)}
          style={{ zIndex: WINDOW_BASE_Z + stack.indexOf(win.id) }}
        >
          {renderContent(win)}
        </div>
      ))}
    </div>
  );
};

export default Workstation;

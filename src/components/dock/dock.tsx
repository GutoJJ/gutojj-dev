import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/useI18n';
import './dock.css';

import braveIcon from '../../assets/dock/brave.svg';
import discordIcon from '../../assets/dock/discord.svg';
import spotifyIcon from '../../assets/dock/spotify-client.svg';
import vscodeIcon from '../../assets/dock/vscode.svg';
import intellijIcon from '../../assets/dock/intellij-idea-ce.svg';
import nautilusIcon from '../../assets/dock/nautilus_org.gnome.Nautilus.png';
import terminalIcon from '../../assets/dock/gnome-console_org.gnome.Console.png';
import antigIcon from '../../assets/dock/antig.jpeg';
import trashIcon from '../../assets/dock/user-trash-symbolic.svg';
import appGrid from '../../assets/dock/view-app-grid-symbolic.svg';

export type AppId = 'terminal' | 'brave' | 'discord' | 'cortex' | 'nautilus';

interface DockItem {
  icon: string;
  name: string;
  /** Items without an `app` are decorative. */
  app?: AppId;
}

interface DockProps {
  openApps: ReadonlySet<string>;
  onOpenApp: (app: AppId) => void;
  /** A window is maximized, so the dock hides until it is called. */
  isMaximized: boolean;
}

const HIDE_DELAY = 180;

function Dock({ openApps, onOpenApp, isMaximized }: DockProps) {
  const { t } = useI18n();
  // Revealed over a maximized window: by hover (mouse) or by the button (touch).
  const [isRevealed, setIsRevealed] = useState(false);
  const hideTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(hideTimeoutRef.current), []);

  const items: DockItem[] = [
    { icon: braveIcon, name: 'Brave', app: 'brave' },
    { icon: discordIcon, name: 'Discord', app: 'discord' },
    { icon: spotifyIcon, name: 'Spotify' },
    { icon: vscodeIcon, name: 'Visual Studio Code' },
    { icon: antigIcon, name: 'Cortex', app: 'cortex' },
    { icon: intellijIcon, name: 'IntelliJ IDEA' },
    { icon: nautilusIcon, name: t.dock.files, app: 'nautilus' },
    { icon: terminalIcon, name: 'Terminal', app: 'terminal' },
  ];

  const hoverProps = isMaximized
    ? {
        onMouseEnter: () => {
          clearTimeout(hideTimeoutRef.current);
          setIsRevealed(true);
        },
        onMouseLeave: () => {
          hideTimeoutRef.current = window.setTimeout(() => setIsRevealed(false), HIDE_DELAY);
        },
      }
    : {};

  const openApp = (app: AppId) => {
    onOpenApp(app);
    setIsRevealed(false);
  };

  return (
    <>
      {isMaximized && (
        <>
          <div className="dock-hover-trigger" {...hoverProps} />

          {isRevealed && <div className="dock-backdrop" onClick={() => setIsRevealed(false)} />}

          <button
            type="button"
            className={`dock-toggle ${isRevealed ? 'active' : ''}`}
            onClick={() => setIsRevealed((prev) => !prev)}
            aria-label={t.dock.toggle}
          >
            <img src={appGrid} alt="" width={14} height={14} className="dock-icon--light" />
            <span>{isRevealed ? t.dock.close : t.dock.apps}</span>
          </button>
        </>
      )}

      <div className={`dock ${isMaximized && !isRevealed ? 'dock--hidden' : ''}`} {...hoverProps}>
        <div className="dock-apps">
          {items.map(({ icon, name, app }) =>
            app ? (
              <div key={name} className="dock-app">
                <button type="button" onClick={() => openApp(app)} className="dock-button" aria-label={t.dock.open(name)}>
                  <img src={icon} alt="" />
                </button>
                {openApps.has(app) && <span className="dock-indicator" />}
              </div>
            ) : (
              <img key={name} src={icon} alt={name} className="dock-decorative" />
            ),
          )}
        </div>

        <div className="dock-line dock-decorative" />

        <div className="dock-apps dock-decorative">
          <img src={trashIcon} alt={t.dock.trash} />
          <img src={appGrid} alt={t.dock.appGrid} className="dock-icon--light" />
        </div>
      </div>
    </>
  );
}

export default Dock;

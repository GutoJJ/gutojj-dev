import type { CSSProperties, ReactNode } from 'react';
import { Square, X } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useWindowFrame } from './useWindowFrame';

interface GnomeWindowProps {
    title: string;
    width: number;
    /** Omit to fit the content. */
    height?: number;
    children: ReactNode;
    onClose?: () => void;
    allowMaximize?: boolean;
    onMaximizeChange?: (isMaximized: boolean) => void;
}

function Window({ title, width, height, children, onClose, allowMaximize = false, onMaximizeChange }: GnomeWindowProps) {
    const { t } = useI18n();
    const { frameRef, frameClass, frameStyle, titlebarProps, isMaximized, toggleMaximize } = useWindowFrame({
        allowMaximize,
        onMaximizeChange,
    });

    const size = { '--win-w': `${width}px`, '--win-h': height ? `${height}px` : undefined } as CSSProperties;

    return (
        <div ref={frameRef} className={`gwin-window ${frameClass}`} style={{ ...size, ...frameStyle }}>
            <div className="gwin-titlebar" {...titlebarProps}>
                <div className="gwin-titlebar-side" />

                <span className="gwin-title">{title}</span>

                <div className="gwin-titlebar-side gwin-titlebar-side--right">
                    {allowMaximize && (
                        <button
                            type="button"
                            className="gwin-btn gwin-btn-icon"
                            aria-label={isMaximized ? t.window.restore : t.window.fullscreen}
                            onClick={toggleMaximize}
                        >
                            <Square size={13} strokeWidth={2.2} />
                        </button>
                    )}
                    <button type="button" className="gwin-btn gwin-btn-close" aria-label={t.window.close} onClick={onClose}>
                        <X size={13} strokeWidth={2.6} />
                    </button>
                </div>
            </div>

            <div className="gwin-body">{children}</div>
        </div>
    );
}

export default Window;

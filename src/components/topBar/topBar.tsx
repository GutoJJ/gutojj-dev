import { Power, Gauge, Volume2, Bluetooth, Thermometer, MemoryStick, Gpu, Network } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useI18n } from '../../i18n/useI18n';
import type { Lang } from '../../i18n/lang';
import './topBar.css';

const formatTime = (date: Date) => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
};

// Input-source indicator, styled after the GNOME top bar menu.
function LanguageMenu() {
    const { lang, setLang, t } = useI18n();
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        if (!open) return;

        const handlePointerDown = (event: PointerEvent) => {
            if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };

        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const options: Array<{ code: Lang; label: string }> = [
        { code: 'en', label: t.topBar.english },
        { code: 'pt', label: t.topBar.portuguese },
    ];

    return (
        <div className="topBar-lang-wrap" ref={wrapRef}>
            <button
                ref={buttonRef}
                type="button"
                className={`topBar-lang ${open ? 'open' : ''}`}
                aria-label={t.topBar.language}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
            >
                {lang}
            </button>

            {open && (
                <div className="topBar-lang-menu" role="menu" aria-label={t.topBar.language}>
                    {options.map((option) => (
                        <button
                            key={option.code}
                            type="button"
                            role="menuitemradio"
                            aria-checked={lang === option.code}
                            className="topBar-lang-option"
                            onClick={() => {
                                setLang(option.code);
                                setOpen(false);
                            }}
                        >
                            <span className="topBar-lang-radio" aria-hidden="true" />
                            <span className="topBar-lang-label">{option.label}</span>
                            <span className="topBar-lang-code">{option.code}</span>
                        </button>
                    ))}

                    
                </div>
            )}
        </div>
    );
}


function useDriftingValue(initial: number, min: number, max: number, maxStep: number) {
    const [value, setValue] = useState(initial);
    const ref = useRef(initial);

    useEffect(() => {
        const intervalId = window.setInterval(() => {
            const step = (Math.random() * 2 - 1) * maxStep;
            let next = ref.current + step;

            if (next < min) next = min + Math.random() * maxStep;
            if (next > max) next = max - Math.random() * maxStep;

            ref.current = next;
            setValue(next);
        }, 5000);

        return () => window.clearInterval(intervalId);
    }, [min, max, maxStep]);

    return value;
}

function TopBar({ onPowerOff }: { onPowerOff?: () => void }) {
    const { t } = useI18n();
    const [now, setNow] = useState<Date>(new Date());

    const memory = useDriftingValue(42, 30, 60, 6);
    const temperature = useDriftingValue(38, 34, 46, 2);
    const gpu = useDriftingValue(20, 8, 35, 5);

    useEffect(() => {
        const updateNow = () => setNow(new Date());

        updateNow();

        const intervalId = window.setInterval(updateNow, 1000);

        return () => window.clearInterval(intervalId);
    }, []);

    return (
        <div className="topBar">
            <div className="topBar-left">
                <div className="screens">
                    <div className="dash"></div>
                    <div className="dots"></div>
                </div>
            </div>
            <div className="topBar-center">
                <span className="topBar-date">{t.dates.short(now.getDate(), now.getMonth())}</span>
                <span className="topBar-time">{formatTime(now)}</span>
            </div>
            <div className="topBar-right">
                <div className="topBar-usage">
                    <span className="topBar-stat">
                        <MemoryStick strokeWidth={3} size={18} />
                        {Math.round(memory)}%
                    </span>
                    <span className="topBar-stat">
                        <Thermometer strokeWidth={3} size={18} />
                        {Math.round(temperature)}°C
                    </span>
                    <span className="topBar-stat" style={{ marginLeft: '6px' }}>
                        <Gpu strokeWidth={3} size={18} />
                        {Math.round(gpu)}%
                    </span>
                </div>
                <LanguageMenu />
                <div
                    className="topBar-sys-icons"
                    onClick={() => onPowerOff ? onPowerOff() : window.triggerDesktopExit?.()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onPowerOff ? onPowerOff() : window.triggerDesktopExit?.();
                        }
                    }}
                >
                    <Network strokeWidth={3} size={17} />
                    <Bluetooth strokeWidth={3} size={17} className='topBar-mob' />
                    <Volume2 strokeWidth={3} size={17} className='topBar-mob'/>
                    <Gauge strokeWidth={3} size={17} />
                    <Power strokeWidth={3} size={17} className='topBar-mob'/>
                </div>
            </div>
        </div>
    );
}

export default TopBar;
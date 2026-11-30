import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import './window.css';

interface Position {
    x: number;
    y: number;
}

interface WindowFrameOptions {
    allowMaximize?: boolean;
    onMaximizeChange?: (isMaximized: boolean) => void;
}

/** How much of the window stays on screen when it is dragged sideways. */
const VISIBLE_MARGIN = 40;

/** Pressing one of these inside the titlebar never drags or maximizes the window. */
const isInteractive = (target: EventTarget) => (target as HTMLElement).closest('button, input') !== null;

/**
 * Keeps the titlebar reachable: never under the top bar, never under the dock.
 * Only layout positions are used (`offset*` and the zero-height `.window`
 * wrapper), so running animations do not affect the result.
 */
function clampPosition(frame: HTMLElement, { x, y }: Position): Position {
    const wrapper = frame.parentElement;
    const titlebar = frame.firstElementChild as HTMLElement | null;
    const topBar = document.querySelector<HTMLElement>('.topBar');
    const dock = document.querySelector<HTMLElement>('.dock');
    if (!wrapper || !titlebar || !topBar || !dock) return { x, y };

    const restingTop = wrapper.getBoundingClientRect().top - frame.offsetHeight / 2;
    const minY = topBar.offsetHeight - restingTop;
    const maxY = dock.offsetTop - titlebar.offsetHeight - restingTop;
    const maxX = window.innerWidth / 2 - VISIBLE_MARGIN;

    return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.max(minY, Math.min(maxY, y)),
    };
}

/**
 * Open animation, dragging and maximizing, shared by every window.
 *
 * Use `frameRef`, `frameClass` and `frameStyle` on the window's root element
 * and spread `titlebarProps` on its first child. The window's size comes from
 * the `--win-w` / `--win-h` custom properties (see window.css).
 */
export function useWindowFrame({ allowMaximize = true, onMaximizeChange }: WindowFrameOptions = {}) {
    const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
    const [mounted, setMounted] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const frameRef = useRef<HTMLDivElement>(null);
    const dragStart = useRef<{ pointer: Position; origin: Position } | null>(null);

    useEffect(() => {
        const id = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(id);
    }, []);

    // Rotating the phone or resizing the browser must not strand a dragged window.
    useEffect(() => {
        const handleResize = () => {
            const frame = frameRef.current;
            if (frame) setPosition((current) => clampPosition(frame, current));
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const toggleMaximize = useCallback(() => {
        if (!allowMaximize) return;
        setIsMaximized(!isMaximized);
        onMaximizeChange?.(!isMaximized);
    }, [allowMaximize, isMaximized, onMaximizeChange]);

    const endDrag = () => {
        dragStart.current = null;
        setDragging(false);
    };

    const titlebarProps = {
        onDoubleClick: (e: MouseEvent) => {
            if (!isInteractive(e.target)) toggleMaximize();
        },
        onPointerDown: (e: PointerEvent) => {
            if (isMaximized || isInteractive(e.target)) return;
            dragStart.current = { pointer: { x: e.clientX, y: e.clientY }, origin: position };
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove: (e: PointerEvent) => {
            const start = dragStart.current;
            if (!start || !frameRef.current) return;
            setPosition(
                clampPosition(frameRef.current, {
                    x: start.origin.x + e.clientX - start.pointer.x,
                    y: start.origin.y + e.clientY - start.pointer.y,
                }),
            );
        },
        // The browser releases the pointer capture by itself on both events.
        onPointerUp: endDrag,
        onPointerCancel: endDrag,
    };

    const frameClass = [
        'app-window',
        isMaximized && 'maximized',
        dragging && 'dragging',
        !mounted && 'entering',
    ].filter(Boolean).join(' ');

    const frameStyle = { '--win-x': `${position.x}px`, '--win-y': `${position.y}px` } as CSSProperties;

    return { frameRef, frameClass, frameStyle, titlebarProps, isMaximized, toggleMaximize };
}

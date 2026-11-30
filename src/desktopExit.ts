export const DESKTOP_EXIT_EVENT = 'desktop-exit';

/** Plays the exit animation and tells the lock screen to take over. */
export function triggerDesktopExit() {
    if (document.body.classList.contains('desktop-exit')) return;

    document.body.classList.add('desktop-exit');
    document.getElementById('gradient')?.classList.add('gradient-fading');
    window.dispatchEvent(new CustomEvent(DESKTOP_EXIT_EVENT));
}

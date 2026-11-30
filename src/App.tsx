import { useCallback, useEffect, useRef, useState } from 'react';
import Workstation from './components/workstation';
import './app.css';
import { Eye } from 'lucide-react';
import { DESKTOP_EXIT_EVENT } from './desktopExit';
import { formatTime, useNow } from './hooks/useNow';
import { useI18n } from './i18n/useI18n';

type Screen = 'clock' | 'user';

const PASSWORD_LENGTH = 11;
const SWIPE_DISTANCE = 40;
const IS_TOUCH_DEVICE = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;

function App() {
  const { t } = useI18n();
  const now = useNow();
  const [screen, setScreen] = useState<Screen>('clock');
  const [typedBalls, setTypedBalls] = useState<number>(0);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [isLocking, setIsLocking] = useState<boolean>(false);
  const dragStartY = useRef<number | null>(null);

  const isPasswordComplete = typedBalls >= PASSWORD_LENGTH;
  const isTransitioning = isLocking || isPasswordComplete;

  const goToScreen = useCallback((next: Screen) => {
    if (next === screen) return;
    setScreen(next);
    setIsTyping(false);
    setTypedBalls(0);
  }, [screen]);

  const startTyping = useCallback(() => {
    if (isUnlocked || isTransitioning || isTyping) return;
    setIsTyping(true);
    setTypedBalls(0);
  }, [isUnlocked, isTransitioning, isTyping]);

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (isUnlocked || isTransitioning) return;

      if (event.deltaY < 0) {
        goToScreen('user');
      } else if (event.deltaY > 0) {
        goToScreen('clock');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isUnlocked || isTransitioning) return;

      if (event.key === 'Escape' || event.key === 'Backspace') {
        goToScreen('clock');
        return;
      }

      if (event.key === 'Enter' || event.key === ' ') {
        if (screen === 'clock') goToScreen('user');
        else startTyping();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isUnlocked, isTransitioning, screen, goToScreen, startTyping]);

  useEffect(() => {
    if (!isTyping) return;

    const interval = setInterval(() => {
      setTypedBalls((current) => {
        const nextValue = current + 1;
        if (nextValue >= PASSWORD_LENGTH) {
          clearInterval(interval);
          return PASSWORD_LENGTH;
        }

        return nextValue;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [isTyping]);

  useEffect(() => {
    if (!isPasswordComplete) return;

    const timeout = setTimeout(() => setIsUnlocked(true), 950);
    return () => clearTimeout(timeout);
  }, [isPasswordComplete]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragStartY.current = event.clientY;
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null || isUnlocked || isTransitioning) return;

    const deltaY = event.clientY - dragStartY.current;
    if (Math.abs(deltaY) > SWIPE_DISTANCE) {
      goToScreen(deltaY < 0 ? 'user' : 'clock');
      dragStartY.current = null;
    }
  };

  const handlePointerUp = () => {
    dragStartY.current = null;
  };

  const handleTap = () => {
    if (!isUnlocked && !isTransitioning) goToScreen('user');
  };

  useEffect(() => {
    const handleDesktopExit = () => {
      setIsTyping(false);
      setTypedBalls(0);
      setScreen('clock');
      setIsLocking(true);

      window.setTimeout(() => {
        setIsUnlocked(false);
        setIsLocking(false);
        document.body.classList.remove('desktop-exit');
        document.getElementById('gradient')?.classList.remove('gradient-fading');
      }, 620);
    };

    window.addEventListener(DESKTOP_EXIT_EVENT, handleDesktopExit);

    return () => {
      window.removeEventListener(DESKTOP_EXIT_EVENT, handleDesktopExit);
    };
  }, []);

  const swipeHandlers = IS_TOUCH_DEVICE
    ? {
        onPointerDown: handlePointerDown,
        onPointerMove: handlePointerMove,
        onPointerUp: handlePointerUp,
        onPointerLeave: handlePointerUp,
      }
    : {};

  if (isUnlocked) {
    return <Workstation />;
  }

  return (
    <div className={`lock-screen ${isTransitioning ? 'unlocking' : ''}`}>
      <div
        className={`screen-stage ${screen === 'user' ? 'user-visible' : ''} ${IS_TOUCH_DEVICE ? 'touch-enabled' : ''}`}
        onClick={handleTap}
        {...swipeHandlers}
      >
        <div className="clock-panel">
          <div className="time">{formatTime(now)}</div>
          <div className="date">{t.dates.long(now.getDay(), now.getDate(), now.getMonth())}</div>
        </div>

        <div className="user-panel">
          <div className="pfp" />
          <div className="username">Augusto Jung</div>

          <button
            type="button"
            className="fake-input"
            onClick={startTyping}
            aria-label={t.lock.enterPassword}
          >
            {typedBalls === 0 ? (
              <span className="password-placeholder">{t.lock.password}</span>
            ) : (
              Array.from({ length: PASSWORD_LENGTH }).map((_, index) => (
                <span
                  key={index}
                  className={`bolas ${index < typedBalls ? 'filled' : ''}`}
                  style={{ transitionDelay: `${index * 28}ms` }}
                />
              ))
            )}
            <Eye size={18} className="password-eye-icon" strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;

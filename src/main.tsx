import type { MareInput } from '@plovatto/mare-animations';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { MareCanvas } from './components/gradient/mareGradient.tsx';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import './main.css';

const BACKGROUND_GRADIENT: MareInput = {
  style: "waves",
  colors: [
    "#0F172A",
    "#1E293B",
    "#334155",
    "#1E293B",
    "#0F172A"
  ],
  background: "#07050f",
  speed: 1.5,
  scale: 1.15,
  sheen: 0.7,
  tilt: 0,
  seed: 5.1,
  pointer: "none"

};

const showStaticBackground = () => document.body.classList.add('wst-bg');

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <MareCanvas
      id="gradient"
      options={BACKGROUND_GRADIENT}
      onUnsupported={showStaticBackground}
      aria-label="Animated gradient background"
    />
    <App />
  </I18nProvider>
);

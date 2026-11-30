import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { NeatCanvas } from './components/gradient/neatGradient.tsx';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import './main.css';

const BACKGROUND_COLORS = [
  { color: '#0F172A', enabled: true },
  { color: '#1E293B', enabled: true },
  { color: '#334155', enabled: true },
  { color: '#1E293B', enabled: true },
  { color: '#0F172A', enabled: true },
  { color: '#475569', enabled: false },
];

const showStaticBackground = () => document.body.classList.add('wst-bg');

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <NeatCanvas
      id="gradient"
      colors={BACKGROUND_COLORS}
      onUnsupported={showStaticBackground}
      aria-label="Animated gradient background"
    />
    <App />
  </I18nProvider>
);

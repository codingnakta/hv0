import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';

// SUIT Variable (OFL, public/fonts/SUIT-LICENSE.txt). 문서 기준 상대 경로라 개발 서버와 Electron(file://) 둘 다 된다.
async function loadFont() {
  try {
    const face = new FontFace('SUIT Variable', 'url(fonts/SUIT-Variable.woff2)', { weight: '100 900' });
    document.fonts.add(await face.load());
  } catch (e) {
    console.warn('SUIT 글꼴을 불러오지 못했다', e);
  }
}

void loadFont().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});

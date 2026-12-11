// Electron 진입점: 빌드된 게임(dist/index.html)을 오프라인으로 띄운다. 렌더러에는 Node 권한을 주지 않는다.
import { app, BrowserWindow, Menu, session } from 'electron';
import * as path from 'node:path';

function createWindow() {
  const win = new BrowserWindow({
    width: 1920,
    height: 1080,
    useContentSize: true,
    backgroundColor: '#000000',
    title: 'HUMAN VALUE',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  // F11: 전체 화면
  win.webContents.on('before-input-event', (_e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') win.setFullScreen(!win.isFullScreen());
  });
}

// 크롬 구성요소 자동 업데이트 등 백그라운드 접속을 끈다
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-background-networking');

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // 외부 네트워크 요청을 막는다 (완전 오프라인 실행)
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
    cb({ cancel: !/^(file|devtools|data|blob):/.test(details.url) });
  });
  createWindow();
});

app.on('window-all-closed', () => app.quit());

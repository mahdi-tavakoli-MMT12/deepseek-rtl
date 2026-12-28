const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const DEEPSEEK_URL = 'https://chat.deepseek.com';
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';

const SETTINGS_FILE = () => path.join(app.getPath('userData'), 'rtl-settings.json');
const BOUNDS_FILE = () => path.join(app.getPath('userData'), 'window-bounds.json');

function loadJson(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {
    // ignore corrupt config
  }
  return fallback;
}

function saveJson(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // ignore write errors
  }
}

function loadCoreCss() {
  const localPath = path.join(__dirname, 'core', 'rtl.css');
  const sharedPath = path.join(__dirname, '..', 'src', 'core', 'rtl.css');
  const cssPath = fs.existsSync(localPath) ? localPath : sharedPath;
  return fs.readFileSync(cssPath, 'utf8');
}

let mainWindow = null;

function buildAppMenu(win) {
  const template = [
    {
      label: 'DeepSeek',
      submenu: [
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => win.reload()
        },
        {
          label: 'Open Home',
          click: () => win.loadURL(DEEPSEEK_URL)
        },
        { type: 'separator' },
        { role: 'quit', label: 'Exit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'RTL',
      submenu: [
        {
          label: 'Toggle RTL',
          accelerator: 'CmdOrCtrl+Shift+R',
          click: () => win.webContents.send('ds-rtl:toggle')
        },
        {
          label: 'Toggle Floating Button',
          click: () => win.webContents.send('ds-rtl:toggle-widget')
        },
        { type: 'separator' },
        {
          label: 'Reset RTL Settings',
          click: () => win.webContents.send('ds-rtl:reset')
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { role: 'resetZoom' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { role: 'toggleDevTools' }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const savedBounds = loadJson(BOUNDS_FILE(), { width: 1240, height: 820 });
  const iconPath = path.join(__dirname, 'assets', 'icon.png');

  mainWindow = new BrowserWindow({
    width: savedBounds.width || 1240,
    height: savedBounds.height || 820,
    x: savedBounds.x,
    y: savedBounds.y,
    minWidth: 720,
    minHeight: 540,
    title: 'DeepSeek RTL',
    backgroundColor: '#0f172a',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      partition: 'persist:deepseek-rtl'
    }
  });

  mainWindow.webContents.setUserAgent(USER_AGENT);
  buildAppMenu(mainWindow);

  // Inject RTL CSS natively like antigravity-rtl
  const rtlCss = loadCoreCss();
  const injectCss = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.webContents.insertCSS(rtlCss).catch(() => {});
  };

  mainWindow.webContents.on('did-finish-load', injectCss);
  mainWindow.webContents.on('did-navigate-in-page', injectCss);

  // Open external links in system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://chat.deepseek.com') || url.startsWith('https://platform.deepseek.com')) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('close', () => {
    if (!mainWindow.isMaximized()) {
      saveJson(BOUNDS_FILE(), mainWindow.getBounds());
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadURL(DEEPSEEK_URL);
}

ipcMain.handle('ds-rtl:get-settings', () => {
  return loadJson(SETTINGS_FILE(), null);
});

ipcMain.handle('ds-rtl:save-settings', (_event, settings) => {
  saveJson(SETTINGS_FILE(), settings);
  return true;
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

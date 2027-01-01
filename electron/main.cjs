const { app, BrowserWindow, ipcMain } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('node:path');

let mainWindow;

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function sendUpdateStatus(status, details = {}) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('lifelines:update:status', { status, ...details });
  }
}

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = false;
autoUpdater.allowPrerelease = false;

autoUpdater.on('checking-for-update', () => sendUpdateStatus('checking'));
autoUpdater.on('update-available', (info) => {
  sendUpdateStatus('available', { version: info.version });
  sendUpdateStatus('downloading', { version: info.version });
  autoUpdater.downloadUpdate().catch((error) => {
    console.error('Unable to download the Life Lines update', error);
  });
});
autoUpdater.on('download-progress', (progress) => {
  sendUpdateStatus('downloading', { percent: Math.round(progress.percent) });
});
autoUpdater.on('update-not-available', (info) => {
  sendUpdateStatus('up-to-date', { version: info.version });
});
autoUpdater.on('update-downloaded', (info) => {
  sendUpdateStatus('ready', { version: info.version });
  setTimeout(() => {
    app.removeAllListeners('window-all-closed');
    for (const win of BrowserWindow.getAllWindows()) {
      win.destroy();
    }
    autoUpdater.quitAndInstall(false, true);
  }, 900);
});
autoUpdater.on('error', (error) => {
  const isMissingRelease =
    /404|latest\.yml|latest release|no published versions/i.test(error.message);
  console.error('Life Lines update error', error);
  sendUpdateStatus(isMissingRelease ? 'no-release' : 'error');
});

ipcMain.handle('lifelines:update:check', async () => {
  if (!app.isPackaged) return { status: 'unavailable' };
  try {
    await autoUpdater.checkForUpdates();
  } catch (error) {
    console.error('Unable to check GitHub Releases', error);
  }
  return { status: 'checking' };
});

function createWindow() {
  mainWindow = new BrowserWindow({
    title: 'Life Lines',
    width: 1240,
    height: 840,
    minWidth: 390,
    minHeight: 700,
    autoHideMenuBar: true,
    backgroundColor: '#9EC2D6',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

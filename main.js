const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');

let mainWindow;
let preventClose = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1013,
    height: 587,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('close', (event) => {
    if (preventClose) {
      event.preventDefault();
      mainWindow.webContents.send('window:close-attempted');
    }
  });
}

ipcMain.on('window:prevent-close', (event, shouldPrevent) => {
  preventClose = shouldPrevent;
});

ipcMain.on('window:force-close', () => {
  preventClose = false;
  mainWindow.close();
});

ipcMain.on('window:attempt-close', () => {
  mainWindow.close();
});

ipcMain.handle('window:get-mouse-position', () => {
  return screen.getCursorScreenPoint();
});

ipcMain.handle('window:get-bounds', () => {
  return mainWindow.getBounds();
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

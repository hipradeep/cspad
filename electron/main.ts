import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import type { MenuItemConstructorOptions } from 'electron';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as fs from 'fs';

// Address the GPU Cache error
app.disableHardwareAcceleration();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow: BrowserWindow | null = null;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        icon: path.join(__dirname, '../public/cspad_logo.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.ts'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    const template: MenuItemConstructorOptions[] = [
        {
            label: 'File',
            submenu: [
                { label: 'New', accelerator: 'CmdOrCtrl+N', click: () => { /* future impl */ } },
                { label: 'Open...', accelerator: 'CmdOrCtrl+O', click: () => { /* future impl */ } },
                { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => { /* future impl */ } },
                { type: 'separator' },
                { label: 'Exit', role: 'quit' }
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
                { role: 'paste' }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        {
            label: 'Action',
            submenu: [
                {
                    label: 'Toggle Theme',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.send('theme:toggle');
                        }
                    }
                }
            ]
        }
    ];
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);

    if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
        // Development mode
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        // Production mode
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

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

// --- IPC Handlers for File System ---

ipcMain.handle('dialog:openFile', async () => {
    if (!mainWindow) return null;
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
    });
    if (canceled || filePaths.length === 0) return null;

    const filePath = filePaths[0];
    try {
        const content = await fs.promises.readFile(filePath, 'utf-8');
        return { filePath, content, name: path.basename(filePath) };
    } catch (err) {
        console.error('Failed to read file', err);
        throw err;
    }
});

ipcMain.handle('dialog:saveFile', async (_, content: string, defaultPath?: string) => {
    if (!mainWindow) return null;

    let targetPath = defaultPath;

    if (!targetPath) {
        const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
            defaultPath: 'untitled.txt'
        });
        if (canceled || !filePath) return null;
        targetPath = filePath;
    }

    try {
        await fs.promises.writeFile(targetPath, content, 'utf-8');
        return targetPath;
    } catch (err) {
        console.error('Failed to save file', err);
        throw err;
    }
})

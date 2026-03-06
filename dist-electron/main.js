import { app, BrowserWindow, ipcMain, dialog, Menu } from "electron";
import * as path from "path";
import { fileURLToPath } from "url";
import * as fs from "fs";
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("disable-features", "MediaFoundationVideoCapture");
app.commandLine.appendSwitch("disable-webrtc");
const __filename$1 = fileURLToPath(import.meta.url);
const __dirname$1 = path.dirname(__filename$1);
let mainWindow = null;
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname$1, "../public/cspad_logo.png"),
    webPreferences: {
      preload: path.join(__dirname$1, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  const template = [
    {
      label: "File",
      submenu: [
        { label: "New", accelerator: "CmdOrCtrl+N", click: () => {
        } },
        { label: "Open...", accelerator: "CmdOrCtrl+O", click: () => {
        } },
        { label: "Save", accelerator: "CmdOrCtrl+S", click: () => {
        } },
        { type: "separator" },
        { label: "Exit", role: "quit" }
      ]
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" }
      ]
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" }
      ]
    },
    {
      label: "Action",
      submenu: [
        {
          label: "Theme",
          submenu: [
            { label: "Dark", click: () => mainWindow?.webContents.send("theme:set", "dark") },
            { label: "Light (Default)", click: () => mainWindow?.webContents.send("theme:set", "light") },
            { label: "Dracula", click: () => mainWindow?.webContents.send("theme:set", "dracula") },
            { label: "Monokai", click: () => mainWindow?.webContents.send("theme:set", "monokai") }
          ]
        }
      ]
    }
  ];
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
  if (process.env.NODE_ENV === "development" || !app.isPackaged) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname$1, "../dist/index.html"));
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
ipcMain.handle("dialog:openFile", async () => {
  if (!mainWindow) return null;
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile"]
  });
  if (canceled || filePaths.length === 0) return null;
  const filePath = filePaths[0];
  try {
    const content = await fs.promises.readFile(filePath, "utf-8");
    return { filePath, content, name: path.basename(filePath) };
  } catch (err) {
    console.error("Failed to read file", err);
    throw err;
  }
});
ipcMain.handle("dialog:saveFile", async (_, content, defaultPath) => {
  if (!mainWindow) return null;
  let targetPath = defaultPath;
  if (!targetPath) {
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      defaultPath: "untitled.txt"
    });
    if (canceled || !filePath) return null;
    targetPath = filePath;
  }
  try {
    await fs.promises.writeFile(targetPath, content, "utf-8");
    return targetPath;
  } catch (err) {
    console.error("Failed to save file", err);
    throw err;
  }
});

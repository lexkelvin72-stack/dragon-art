const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    fullscreen: true,
    autoHideMenuBar: true,
    title: "WyrmPIXEL Studio - DragonArt",
    icon: path.join(__dirname, "../public/favicon.ico"),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
    },
  });

  Menu.setApplicationMenu(null);

  // Resolver caminho dinâmico da dist tanto empacotado quanto em dev
  const distPath = app.isPackaged
    ? path.join(process.resourcesPath, "app.asar", "dist", "index.html")
    : path.join(__dirname, "../dist/index.html");

  mainWindow.loadFile(distPath).catch(() => {
    // Fallback se não encontrar o arquivo
    const fallbackPath = path.join(__dirname, "../dist/index.html");
    mainWindow.loadFile(fallbackPath).catch((err) => {
      console.error("Erro ao carregar index.html:", err);
    });
  });

  // Tecla F11 alterna Tela Cheia / Modo Janela
  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.key === "F11" && input.type === "keyDown") {
      event.preventDefault();
      const isFullScreen = mainWindow.isFullScreen();
      mainWindow.setFullScreen(!isFullScreen);
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

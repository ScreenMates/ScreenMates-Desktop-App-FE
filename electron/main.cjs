const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const nodemailer = require('nodemailer');

// Try to load .env only in development
if (!app.isPackaged) {
    try {
        require('dotenv').config();
    } catch (e) {
        console.log("Dotenv not found, skipping...");
    }
}

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 720,
        fullscreen: false, // Changed from true to show window controls
        frame: true,      // Changed from false to enable standard OS window controls (Close, Minimize, etc.)
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.cjs'),
            webSecurity: false 
        },
        title: "ScreenMates",
        backgroundColor: '#0a0a12'
    });

    mainWindow.setMenu(null);
    mainWindow.maximize(); // Start maximized but with controls visible

    const startUrl = process.env.ELECTRON_START_URL || 'http://localhost:5173';

    if (app.isPackaged) {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    } else {
        mainWindow.loadURL(startUrl).catch(err => {
            console.log("Failed to load start URL:", err);
        });
    }

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

function getBundledExtensionPath() {
    if (app.isPackaged) {
        return path.join(process.resourcesPath, 'extension');
    }
    return path.join(__dirname, '../extension');
}

app.on('ready', createWindow);

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', function () {
    if (mainWindow === null) {
        createWindow();
    }
});

// IPC Handlers
ipcMain.on('app-quit', () => {
    app.quit();
});

ipcMain.on('app-minimize', () => {
    if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('select-video-file', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { name: 'Movies', extensions: ['mp4', 'mkv', 'avi', 'webapp', 'webm'] }
        ]
    });
    return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('get-bundled-extension-path', async () => {
    return getBundledExtensionPath();
});

ipcMain.handle('open-extension-folder', async () => {
    const extensionPath = getBundledExtensionPath();
    const openError = await shell.openPath(extensionPath);
    if (openError) {
        return { success: false, error: openError, path: extensionPath };
    }
    return { success: true, path: extensionPath };
});

const verificationCodes = new Map();

function getTransporter() {
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    if (user && pass) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false,
            auth: { user, pass }
        });
    }
    return null;
}

ipcMain.handle('send-verification-email', async (event, email) => {
    const transporter = getTransporter();
    if (!transporter) return { success: false, error: 'Email service not configured.' };
    try {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = Date.now() + 5 * 60 * 1000;
        verificationCodes.set(email, { code, expires });
        setTimeout(() => verificationCodes.delete(email), 5 * 60 * 1000);

        const mailOptions = {
            from: `"ScreenMates" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Verification Code - ScreenMates',
            text: `Your ScreenMates verification code is: ${code}`,
            html: `<div style="font-family: sans-serif; padding: 20px; background: #0a0a12; color: #fff;">
                    <div style="background: #1a1a2e; padding: 30px; border-radius: 12px; text-align: center; border: 1px solid #8a2be2;">
                        <h2 style="color: #fff; margin-bottom: 20px;">Welcome to ScreenMates! 🍿</h2>
                        <p style="font-size: 16px; color: #a0a0b0;">Use the code below to verify your account:</p>
                        <h1 style="color: #8a2be2; letter-spacing: 8px; font-size: 48px; margin: 20px 0;">${code}</h1>
                        <p style="color: #666; font-size: 12px;">This code expires in 5 minutes.</p>
                    </div>
                   </div>`
        };

        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error) {
        console.error('Email Error:', error);
        return { success: false, error: error.message };
    }
});

ipcMain.handle('verify-email-code', async (event, { email, code }) => {
    const record = verificationCodes.get(email);
    if (!record) return { success: false, error: 'Code not found.' };
    if (Date.now() > record.expires) {
        verificationCodes.delete(email);
        return { success: false, error: 'Code expired.' };
    }
    if (record.code === code) {
        verificationCodes.delete(email);
        return { success: true };
    } else {
        return { success: false, error: 'Invalid code.' };
    }
});

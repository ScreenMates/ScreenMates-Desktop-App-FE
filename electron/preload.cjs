const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    sendVerificationEmail: (email) => ipcRenderer.invoke('send-verification-email', email),
    verifyEmailCode: (data) => ipcRenderer.invoke('verify-email-code', data),
    selectVideoFile: () => ipcRenderer.invoke('select-video-file'),
    getBundledExtensionPath: () => ipcRenderer.invoke('get-bundled-extension-path'),
    openExtensionFolder: () => ipcRenderer.invoke('open-extension-folder'),
    quitApp: () => ipcRenderer.send('app-quit'),
    minimizeApp: () => ipcRenderer.send('app-minimize')
});

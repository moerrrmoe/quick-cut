import { app, BrowserWindow } from 'electron'
import { registerAllIpcHandlers } from './ipc'
import { createMainWindow } from './windows/mainWindow'

app.whenReady().then(() => {
  registerAllIpcHandlers()
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

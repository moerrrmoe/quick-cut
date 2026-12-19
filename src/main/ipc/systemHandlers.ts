import { app, ipcMain } from 'electron'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { AppInfo } from '@shared/types/ipc'

/**
 * Registers system-level IPC handlers for app metadata and health checks.
 */
export function registerSystemHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.APP_GET_INFO, (): AppInfo => {
    return {
      name: app.getName(),
      version: app.getVersion(),
      platform: process.platform,
      electronVersion: process.versions.electron,
      chromeVersion: process.versions.chrome,
      nodeVersion: process.versions.node
    }
  })

  ipcMain.handle(IPC_CHANNELS.APP_PING, (): string => {
    return 'pong'
  })
}

import { app } from 'electron'
import { IpcListener } from '@electron-toolkit/typed-ipc/main'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { IpcEvents } from '@shared/types/ipc'

/**
 * Registers system-level IPC handlers for app metadata and health checks.
 */
export function registerSystemHandlers(): void {
  const ipc = new IpcListener<IpcEvents>()

  ipc.handle(IPC_CHANNELS.APP_GET_INFO, () => ({
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    electronVersion: process.versions.electron,
    chromeVersion: process.versions.chrome,
    nodeVersion: process.versions.node
  }))

  ipc.handle(IPC_CHANNELS.APP_PING, () => 'pong')
}

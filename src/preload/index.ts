import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { ElectronApi } from '@shared/types/ipc'

const electronApi: ElectronApi = {
  getAppInfo: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_INFO),
  ping: () => ipcRenderer.invoke(IPC_CHANNELS.APP_PING),
  pickVideos: () => ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_PICK_MULTIPLE)
}

contextBridge.exposeInMainWorld('electronApi', electronApi)

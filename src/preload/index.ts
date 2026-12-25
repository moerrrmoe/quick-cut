import { contextBridge } from 'electron'
import { IpcEmitter, IpcListener } from '@electron-toolkit/typed-ipc/renderer'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { ElectronApi, IpcEvents, IpcRendererEvents } from '@shared/types/ipc'

const ipc = new IpcEmitter<IpcEvents>()
const listener = new IpcListener<IpcRendererEvents>()

const electronApi: ElectronApi = {
  getAppInfo: () => ipc.invoke(IPC_CHANNELS.APP_GET_INFO),
  ping: () => ipc.invoke(IPC_CHANNELS.APP_PING),
  pickVideos: () => ipc.invoke(IPC_CHANNELS.VIDEOS_PICK_MULTIPLE),
  startBatchEncode: (videos) => ipc.invoke(IPC_CHANNELS.ENCODE_START_BATCH, videos),
  onEncodingProgress: (callback) =>
    listener.on(IPC_CHANNELS.ENCODE_PROGRESS, (_event, progress) => callback(progress))
}

contextBridge.exposeInMainWorld('electronApi', electronApi)

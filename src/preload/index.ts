import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { ElectronApi, EncodingProgress, PickedVideo } from '@shared/types/ipc'

const electronApi: ElectronApi = {
  getAppInfo: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_INFO),
  ping: () => ipcRenderer.invoke(IPC_CHANNELS.APP_PING),
  pickVideos: () => ipcRenderer.invoke(IPC_CHANNELS.VIDEOS_PICK_MULTIPLE),
  startBatchEncode: (videos: PickedVideo[]) =>
    ipcRenderer.invoke(IPC_CHANNELS.ENCODE_START_BATCH, videos),
  onEncodingProgress: (callback: (progress: EncodingProgress) => void) => {
    const listener = (_event: IpcRendererEvent, progress: EncodingProgress): void => {
      callback(progress)
    }
    ipcRenderer.on(IPC_CHANNELS.ENCODE_PROGRESS, listener)
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ENCODE_PROGRESS, listener)
    }
  }
}

contextBridge.exposeInMainWorld('electronApi', electronApi)

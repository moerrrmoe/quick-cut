import type { AppInfo, ElectronApi, EncodingProgress, PickedVideo } from '@shared/types/ipc'

/**
 * Provides safe access to the Electron preload bridge.
 */
export const electronService: ElectronApi = {
  getAppInfo: async (): Promise<AppInfo> => {
    return window.electronApi.getAppInfo()
  },
  ping: async (): Promise<string> => {
    return window.electronApi.ping()
  },
  pickVideos: async (): Promise<PickedVideo[]> => {
    return window.electronApi.pickVideos()
  },
  startBatchEncode: async (videos: PickedVideo[]): Promise<string> => {
    return window.electronApi.startBatchEncode(videos)
  },
  onEncodingProgress: (callback: (progress: EncodingProgress) => void): (() => void) => {
    return window.electronApi.onEncodingProgress(callback)
  }
}

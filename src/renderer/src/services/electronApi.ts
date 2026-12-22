import type { AppInfo, ElectronApi, PickedVideo } from '@shared/types/ipc'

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
  }
}

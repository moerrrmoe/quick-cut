export interface AppInfo {
  name: string
  version: string
  platform: string
  electronVersion: string
  chromeVersion: string
  nodeVersion: string
}

export interface ElectronApi {
  getAppInfo: () => Promise<AppInfo>
  ping: () => Promise<string>
  pickVideos: () => Promise<string[]>
}

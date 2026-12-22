export interface AppInfo {
  name: string
  version: string
  platform: string
  electronVersion: string
  chromeVersion: string
  nodeVersion: string
}

export interface VideoMetadata {
  videoStream: {
    codec: string
    bitrate: number
    profile: string
    level: string
    extradata: string
    aspectRatio: string
    displayAspectRatio: string
    pixelFormat: string
    width: number
    height: number
    fps: number
    rotate: number
    colorPrimaries: string
    colorSpace: string
    colorTransfer: string
    frameRateMode: string
    resolution: string
  }
  audioStream: {
    codec: string
    bitrate: number
    sampleRate: number
    channels: number
    channelLayout: string
    frameSize: number
    extradata: string
  }
  metadata: {
    duration: number
    streamCount: number
  }
}

export interface PickedVideo extends VideoMetadata {
  name: string
  path: string
}

export interface ElectronApi {
  getAppInfo: () => Promise<AppInfo>
  ping: () => Promise<string>
  pickVideos: () => Promise<PickedVideo[]>
}

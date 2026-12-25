import type { IPC_CHANNELS } from '@shared/constants/ipcChannels'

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

export interface EncodingProgress {
  jobIndex: number
  totalJobs: number
  fileName: string
  filePath: string
  percent: number
  overallPercent: number
  fps: number
  timemark: string
  status: 'encoding' | 'completed' | 'error'
  error?: string
}

export type IpcEvents = {
  [IPC_CHANNELS.APP_GET_INFO]: () => AppInfo
  [IPC_CHANNELS.APP_PING]: () => string
  [IPC_CHANNELS.VIDEOS_PICK_MULTIPLE]: () => PickedVideo[]
  [IPC_CHANNELS.ENCODE_START_BATCH]: (videos: PickedVideo[]) => string
}

export type IpcRendererEvents = {
  [IPC_CHANNELS.ENCODE_PROGRESS]: [progress: EncodingProgress]
}

export interface ElectronApi {
  getAppInfo: () => Promise<AppInfo>
  ping: () => Promise<string>
  pickVideos: () => Promise<PickedVideo[]>
  startBatchEncode: (videos: PickedVideo[]) => Promise<string>
  onEncodingProgress: (callback: (progress: EncodingProgress) => void) => () => void
}

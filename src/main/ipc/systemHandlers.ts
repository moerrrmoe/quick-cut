import { app, ipcMain } from 'electron'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { AppInfo } from '@shared/types/ipc'
import { dialog } from 'electron'
import path from 'node:path'
import ffmpeg from 'fluent-ffmpeg'
import ffprobeStatic from 'ffprobe-static'

ffmpeg.setFfprobePath(ffprobeStatic.path)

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

  ipcMain.handle(IPC_CHANNELS.VIDEOS_PICK_MULTIPLE, async (): Promise<any> => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [
        {
          name: 'Videos',
          extensions: ['mp4', 'mov', 'avi', 'mkv', 'webm']
        }
      ]
    })
    const videos = await Promise.all(
      result.filePaths.map(async (element) => {
        const metadata = await getMetaData(element)
        return { path: element, ...metadata }
      })
    )
    return videos
  })
}

const getMetaData = (filePath: string): Promise<object> => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          reject(err)
        } else {
          const videoStream = metadata.streams.find((s: any) => s.codec_type === 'video')
          const audioStream = metadata.streams.find((s: any) => s.codec_type === 'audio')
          if (!videoStream) {
            reject(new Error('Video stream not found'))
            return
          }
          const videoCodec = (videoStream.codec_name || '').toLocaleLowerCase()
          const audioCodec = (audioStream?.codec_name || '').toLocaleLowerCase()
          const videoBitrate = videoStream.bit_rate || 0
          const videoProfile = videoStream.profile || ''
          const videoLevel = videoStream.level || ''
          const videoExtradata = videoStream.extradata || ''
          const videoAspectRatio = videoStream.display_aspect_ratio || ''
          const videoDisplayAspectRatio = videoStream.display_aspect_ratio || ''
          const videoPixelFormat = videoStream.pix_fmt || ''
          const videoWidth = videoStream.width || 0
          const videoHeight = videoStream.height || 0
          const videoFps = videoStream.avg_frame_rate || 0
          const videoRotate = videoStream.tags?.rotate || 0
          const videoColorPrimaries = videoStream.color_primaries || ''
          const videoColorSpace = videoStream.color_space || ''
          const videoColorTransfer = videoStream.color_transfer || ''
          const videoFrameRateMode = videoStream.field_order || ''
          const audioBitrate = audioStream?.bit_rate || 0
          const videoResolution = `${videoStream.width}x${videoStream.height}`
          const audioSampleRate = audioStream?.sample_rate || 0
          const audioChannelLayout = audioStream?.channel_layout || ''
          const audioFrameSize = audioStream?.frame_size || 0
          const audioExtradata = audioStream?.extradata || ''
          const streamCount = metadata.streams.length
          const duration = metadata.format.duration

          resolve({
            videoStream: {
              codec: videoCodec,
              bitrate: videoBitrate,
              profile: videoProfile,
              level: videoLevel,
              extradata: videoExtradata,
              aspectRatio: videoAspectRatio,
              displayAspectRatio: videoDisplayAspectRatio,
              pixelFormat: videoPixelFormat,
              width: videoWidth,
              height: videoHeight,
              fps: videoFps,
              rotate: videoRotate,
              colorPrimaries: videoColorPrimaries,
              colorSpace: videoColorSpace,
              colorTransfer: videoColorTransfer,
              frameRateMode: videoFrameRateMode,
              resolution: videoResolution
            },
            audioStream: {
              codec: audioCodec,
              bitrate: audioBitrate,
              sampleRate: audioSampleRate,
              channels: audioStream?.channels,
              channelLayout: audioChannelLayout,
              frameSize: audioFrameSize,
              extradata: audioExtradata
            },
            metadata: {
              duration,
              streamCount,

            }
          })
        }
      })
  })
}

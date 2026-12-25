import type { VideoMetadata } from '@shared/types/ipc'
import ffmpeg from 'fluent-ffmpeg'
import ffprobeStatic from 'ffprobe-static'

ffmpeg.setFfprobePath(ffprobeStatic.path)

const parseFps = (rate?: string): number => {
  if (!rate) return 0
  if (rate.includes('/')) {
    const [num, den] = rate.split('/').map(Number)
    return den ? num / den : 0
  }
  return Number(rate) || 0
}

/**
 * Probes video, audio, and container metadata for a media file using ffprobe.
 */
export const getVideoMetadata = (filePath: string): Promise<VideoMetadata> => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err)
        return
      }

      const videoStream = metadata.streams.find((s: any) => s.codec_type === 'video')
      const audioStream = metadata.streams.find((s: any) => s.codec_type === 'audio')
      if (!videoStream) {
        reject(new Error('Video stream not found'))
        return
      }

      const videoCodec = (videoStream.codec_name || '').toLocaleLowerCase()
      const audioCodec = (audioStream?.codec_name || '').toLocaleLowerCase()
      const videoBitrate = Number(videoStream.bit_rate) || 0
      const videoProfile = String(videoStream.profile ?? '')
      const videoLevel = String(videoStream.level ?? '')
      const videoExtradata = videoStream.extradata || ''
      const videoAspectRatio = videoStream.display_aspect_ratio || ''
      const videoDisplayAspectRatio = videoStream.display_aspect_ratio || ''
      const videoPixelFormat = videoStream.pix_fmt || ''
      const videoWidth = videoStream.width || 0
      const videoHeight = videoStream.height || 0
      const videoFps = parseFps(videoStream.avg_frame_rate)
      const videoRotate = Number(videoStream.tags?.rotate) || 0
      const videoColorPrimaries = videoStream.color_primaries || ''
      const videoColorSpace = videoStream.color_space || ''
      const videoColorTransfer = videoStream.color_transfer || ''
      const videoFrameRateMode = videoStream.field_order || ''
      const videoResolution = `${videoStream.width}x${videoStream.height}`

      const audioBitrate = Number(audioStream?.bit_rate) || 0
      const audioSampleRate = Number(audioStream?.sample_rate) || 0
      const audioChannelLayout = audioStream?.channel_layout || ''
      const audioFrameSize = audioStream?.frame_size || 0
      const audioExtradata = audioStream?.extradata || ''

      const streamCount = metadata.streams.length
      const duration = metadata.format.duration ?? 0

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
          channels: audioStream?.channels ?? 0,
          channelLayout: audioChannelLayout,
          frameSize: audioFrameSize,
          extradata: audioExtradata
        },
        metadata: {
          duration,
          streamCount
        }
      })
    })
  })
}

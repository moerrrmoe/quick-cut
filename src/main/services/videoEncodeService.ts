import type { EncodingProgress, PickedVideo } from '@shared/types/ipc'
import ffmpeg from 'fluent-ffmpeg'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const VIDEO_CODEC_ENCODERS: Record<string, string> = {
  h264: 'libx264',
  hevc: 'libx265',
  h265: 'libx265',
  vp9: 'libvpx-vp9',
  vp8: 'libvpx',
  av1: 'libaom-av1',
  mpeg4: 'mpeg4'
}

const AUDIO_CODEC_ENCODERS: Record<string, string> = {
  aac: 'aac',
  mp3: 'libmp3lame',
  opus: 'libopus',
  vorbis: 'libvorbis',
  flac: 'flac',
  ac3: 'ac3',
  eac3: 'eac3',
  pcm_s16le: 'pcm_s16le'
}

const formatH26xLevel = (level: string): string => {
  const num = Number(level)
  if (!Number.isNaN(num) && num >= 10 && !level.includes('.')) {
    return (num / 10).toFixed(1)
  }
  return level
}

const parseTimemarkSeconds = (timemark?: string): number => {
  if (!timemark) return 0
  const parts = timemark.split(':').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 0
  return parts[0] * 3600 + parts[1] * 60 + parts[2]
}

/**
 * Encodes a single video to match the stream properties of the reference main video.
 */
export const encodeToMeetMainVideo = async (
  video: PickedVideo,
  mainVideo: PickedVideo,
  outputPath: string,
  onProgress?: (info: { percent: number; fps: number; timemark: string }) => void
): Promise<string> => {
  const { videoStream: mainV, audioStream: mainA } = mainVideo
  const videoEncoder = VIDEO_CODEC_ENCODERS[mainV.codec] || mainV.codec || 'libx264'
  const pixFmt = mainV.pixelFormat || 'yuv420p'

  const outputOptions: string[] = [
    '-c:v', videoEncoder,
    '-preset', 'fast',
    '-pix_fmt', pixFmt
  ]

  if (mainV.bitrate > 0) {
    outputOptions.push('-b:v', String(mainV.bitrate))
  } else {
    outputOptions.push('-crf', '23')
  }

  if (mainV.profile) {
    outputOptions.push('-profile:v', mainV.profile.toLowerCase().replace(/\s+/g, ''))
  }

  if (mainV.level && mainV.level !== '-99') {
    outputOptions.push('-level:v', formatH26xLevel(mainV.level))
  }

  if (mainV.width > 0 && mainV.height > 0) {
    const w = mainV.width
    const h = mainV.height
    outputOptions.push(
      '-vf',
      `scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2,setsar=1`
    )
  }

  if (mainV.displayAspectRatio) {
    outputOptions.push('-aspect', mainV.displayAspectRatio)
  }

  if (mainV.fps > 0) {
    outputOptions.push('-r', String(mainV.fps), '-fps_mode', 'cfr')
  }

  if (mainV.colorPrimaries) {
    outputOptions.push('-color_primaries', mainV.colorPrimaries)
  }
  if (mainV.colorSpace) {
    outputOptions.push('-colorspace', mainV.colorSpace)
  }
  if (mainV.colorTransfer) {
    outputOptions.push('-color_trc', mainV.colorTransfer)
  }

  if (mainV.frameRateMode && mainV.frameRateMode !== 'unknown') {
    outputOptions.push('-field_order', mainV.frameRateMode)
  }

  outputOptions.push('-metadata:s:v:0', `rotate=${mainV.rotate || 0}`)

  if (mainA.codec) {
    const audioEncoder = AUDIO_CODEC_ENCODERS[mainA.codec] || mainA.codec || 'aac'
    outputOptions.push('-c:a', audioEncoder)
    outputOptions.push('-b:a', mainA.bitrate > 0 ? String(mainA.bitrate) : '128k')
    if (mainA.sampleRate > 0) {
      outputOptions.push('-ar', String(mainA.sampleRate))
    }
    if (mainA.channels > 0) {
      outputOptions.push('-ac', String(mainA.channels))
    }
  } else {
    outputOptions.push('-an')
  }

  if (outputPath.toLowerCase().endsWith('.mp4')) {
    outputOptions.push('-movflags', '+faststart')
  }

  return new Promise((resolve, reject) => {
    ffmpeg(video.path)
      .outputOptions(outputOptions)
      .output(outputPath)
      .on('progress', (progress) => {
        const rawPercent =
          typeof progress.percent === 'number' && !Number.isNaN(progress.percent)
            ? progress.percent
            : video.metadata.duration > 0
              ? (parseTimemarkSeconds(progress.timemark) / video.metadata.duration) * 100
              : 0
        const clampedPercent = Math.min(100, Math.max(0, rawPercent))
        onProgress?.({
          percent: clampedPercent,
          fps: progress.currentFps ?? 0,
          timemark: progress.timemark ?? '00:00:00'
        })
      })
      .on('end', () => {
        resolve(outputPath)
      })
      .on('error', (err) => {
        reject(err)
      })
      .run()
  })
}

/**
 * Losslessly concatenates stream-compatible video files using FFmpeg's concat demuxer.
 */
export const quickMerge = async (paths: string[], outputPath: string): Promise<string> => {
  if (paths.length === 0) {
    throw new Error('No video paths provided to merge')
  }

  const listFilePath = path.join(os.tmpdir(), `quickcut_concat_${Date.now()}.txt`)
  const listContent = paths
    .map((filePath) => `file '${filePath.replace(/'/g, "'\\''")}'`)
    .join('\n')

  await fs.writeFile(listFilePath, listContent, 'utf-8')

  const outputOptions = ['-c', 'copy']
  if (outputPath.toLowerCase().endsWith('.mp4')) {
    outputOptions.push('-movflags', '+faststart')
  }

  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(listFilePath)
      .inputOptions(['-f', 'concat', '-safe', '0'])
      .outputOptions(outputOptions)
      .output(outputPath)
      .on('end', () => {
        void fs.unlink(listFilePath).catch(() => {})
        resolve(outputPath)
      })
      .on('error', (err) => {
        void fs.unlink(listFilePath).catch(() => {})
        reject(err)
      })
      .run()
  })
}

/**
 * Encodes all non-main videos in a batch to match the longest video, then merges them losslessly.
 */
export const processSingleBatch = async (
  videos: PickedVideo[],
  onProgress?: (progress: EncodingProgress) => void
): Promise<string> => {
  if (videos.length === 0) return ''

  const mainVideo = videos.reduce(
    (max, video) => (video.metadata.duration > max.metadata.duration ? video : max),
    videos[0]
  )

  const jobPercents: number[] = videos.map((v) => (v.path === mainVideo.path ? 100 : 0))
  const computeOverallPercent = (): number =>
    Math.round(jobPercents.reduce((sum, p) => sum + p, 0) / videos.length)

  try {
    const outputPaths = await Promise.all(
      videos.map(async (video, index) => {
        if (video.path === mainVideo.path) return video.path
        const ext = path.extname(mainVideo.path) || '.mp4'
        const dir = path.dirname(video.path)
        const base = path.basename(video.path, path.extname(video.path))
        const outputPath = path.join(dir, `${base}_encoded_${index}${ext}`)

        await encodeToMeetMainVideo(video, mainVideo, outputPath, ({ percent, fps, timemark }) => {
          jobPercents[index] = percent
          onProgress?.({
            jobIndex: index + 1,
            totalJobs: videos.length,
            fileName: video.name,
            filePath: video.path,
            percent: Math.round(percent),
            overallPercent: computeOverallPercent(),
            fps,
            timemark,
            status: 'encoding'
          })
        })

        jobPercents[index] = 100
        return outputPath
      })
    )

    const ext = path.extname(mainVideo.path) || '.mp4'
    const mergedBase = path.basename(mainVideo.path, path.extname(mainVideo.path))
    const mergedOutputPath = path.join(path.dirname(mainVideo.path), `${mergedBase}_merged${ext}`)
    await quickMerge(outputPaths, mergedOutputPath)

    onProgress?.({
      jobIndex: videos.length,
      totalJobs: videos.length,
      fileName: mainVideo.name,
      filePath: mergedOutputPath,
      percent: 100,
      overallPercent: 100,
      fps: 0,
      timemark: '00:00:00',
      status: 'completed'
    })

    return mergedOutputPath
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    onProgress?.({
      jobIndex: 0,
      totalJobs: videos.length,
      fileName: '',
      filePath: '',
      percent: 0,
      overallPercent: computeOverallPercent(),
      fps: 0,
      timemark: '00:00:00',
      status: 'error',
      error: message
    })
    throw err
  }
}

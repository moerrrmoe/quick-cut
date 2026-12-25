import { dialog } from 'electron'
import { IpcEmitter, IpcListener } from '@electron-toolkit/typed-ipc/main'
import { IPC_CHANNELS } from '@shared/constants/ipcChannels'
import type { EncodingProgress, IpcEvents, IpcRendererEvents } from '@shared/types/ipc'
import { getVideoMetadata } from '../services/videoMetadataService'
import { processSingleBatch } from '../services/videoEncodeService'

/**
 * Registers video picking, metadata probing, and batch encoding IPC handlers.
 */
export function registerVideoHandlers(): void {
  const ipc = new IpcListener<IpcEvents>()
  const emitter = new IpcEmitter<IpcRendererEvents>()

  ipc.handle(IPC_CHANNELS.VIDEOS_PICK_MULTIPLE, async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [
        {
          name: 'Videos',
          extensions: ['mp4', 'mov', 'avi', 'mkv', 'webm']
        }
      ]
    })

    return Promise.all(
      result.filePaths.map(async (filePath) => {
        const metadata = await getVideoMetadata(filePath)
        return {
          name: filePath.split('/').pop() ?? filePath,
          path: filePath,
          ...metadata
        }
      })
    )
  })

  ipc.handle(IPC_CHANNELS.ENCODE_START_BATCH, async (event, videos) => {
    const sendProgress = (progress: EncodingProgress): void => {
      if (!event.sender.isDestroyed()) {
        emitter.send(event.sender, IPC_CHANNELS.ENCODE_PROGRESS, progress)
      }
    }

    return processSingleBatch(videos, sendProgress)
  })
}

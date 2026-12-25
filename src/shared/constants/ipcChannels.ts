export const IPC_CHANNELS = {
  APP_GET_INFO: 'app:get-info',
  APP_PING: 'app:ping',
  VIDEOS_PICK_MULTIPLE: 'videos:pick-multiple',
  ENCODE_START_BATCH: 'encode:start-batch',
  ENCODE_PROGRESS: 'encode:progress'
} as const

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]

export const IPC_CHANNELS = {
  APP_GET_INFO: 'app:get-info',
  APP_PING: 'app:ping',
  VIDEOS_PICK_MULTIPLE: 'videos:pick-multiple'
} as const

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]

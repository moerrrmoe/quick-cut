export const IPC_CHANNELS = {
  APP_GET_INFO: 'app:get-info',
  APP_PING: 'app:ping'
} as const

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]

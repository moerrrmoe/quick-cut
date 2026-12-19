import { registerSystemHandlers } from './systemHandlers'

/**
 * Registers all main-process IPC handlers.
 */
export function registerAllIpcHandlers(): void {
  registerSystemHandlers()
}

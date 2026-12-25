import { registerSystemHandlers } from './systemHandlers'
import { registerVideoHandlers } from './videoHandlers'

/**
 * Registers all main-process IPC handlers.
 */
export function registerAllIpcHandlers(): void {
  registerSystemHandlers()
  registerVideoHandlers()
}

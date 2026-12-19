import { useEffect, useState } from 'react'
import type { AppInfo } from '@shared/types/ipc'
import { electronService } from '../services/electronApi'

interface UseAppInfoResult {
  appInfo: AppInfo | null
  error: string | null
  loading: boolean
}

/**
 * Loads Electron runtime and application metadata via IPC on mount.
 */
export function useAppInfo(): UseAppInfoResult {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    electronService
      .getAppInfo()
      .then((info) => {
        if (active) {
          setAppInfo(info)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load app info')
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return { appInfo, error, loading }
}

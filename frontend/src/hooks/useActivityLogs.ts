import { useMemo } from 'react'
import { useQuery } from 'urql'
import { ACTIVITY_LOGS_QUERY } from '@/lib/graphql/queries'
import { isValidAddress } from '@/lib/utils'
import type { ActivityLog } from '@/types'

interface ActivityLogsResult {
  activityLogs: ActivityLog[]
}

export function useActivityLogs(vaultAddress?: string, first = 30, skip = 0) {
  const normalized = vaultAddress?.toLowerCase().trim() ?? ''
  const shouldQuery = isValidAddress(normalized)

  const [result, reexecuteQuery] = useQuery<ActivityLogsResult>({
    query: ACTIVITY_LOGS_QUERY,
    variables: { vault: normalized, first, skip },
    pause: !shouldQuery,
  })

  const logs = useMemo(() => result.data?.activityLogs ?? [], [result.data])

  return {
    logs,
    fetching: result.fetching,
    error: result.error,
    refetch: () => reexecuteQuery({ requestPolicy: 'network-only' }),
  }
}

import { useQuery as useUrqlQuery } from 'urql'
import { useQuery as useReactQuery } from '@tanstack/react-query'
import { VAULT_BY_OWNER_QUERY } from '@/lib/graphql/queries'
import { fetchNetWorth } from '@/lib/moralis'
import { mapRawVaultToVault } from '@/domain/vault/mappers'
import type { Vault, RawVault } from '@/types'

interface QueryResult {
  vaults: RawVault[]
}

/**
 * 通过 owner 地址查询其金库（用于金库大厅「我的金库」卡片）
 * totalAssetsDisplay 通过 Moralis net-worth 接口异步获取
 */
export function useVaultByOwner(ownerAddress: string | undefined, chainId: number) {
  const [{ data, fetching, error }, reexecute] = useUrqlQuery<QueryResult>({
    query: VAULT_BY_OWNER_QUERY,
    variables: { owner: ownerAddress?.toLowerCase() },
    pause: !ownerAddress,
  })

  const rawVault = data?.vaults?.[0] ?? null
  const { data: totalAssetsDisplay, isFetching: netWorthFetching } = useReactQuery({
    queryKey: ['netWorth', rawVault?.id, chainId],
    enabled: !!rawVault,
    queryFn: async () => {
      if (!rawVault) return '--'
      try {
        return await fetchNetWorth(rawVault.id, chainId)
      } catch {
        return '--'
      }
    },
    staleTime: 60_000,
  })

  let vault: Vault | null = null

  if (rawVault) {
    vault = mapRawVaultToVault(rawVault, totalAssetsDisplay)
  }

  return { vault, fetching, netWorthFetching, error, reexecute }
}

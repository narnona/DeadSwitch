import { useQuery as useUrqlQuery } from 'urql'
import { useQuery as useReactQuery } from '@tanstack/react-query'
import { VAULT_QUERY, VAULT_BY_OWNER_QUERY } from '@/lib/graphql/queries'
import { isSameAddress } from '@/lib/utils'
import { fetchNetWorth } from '@/lib/moralis'
import { mapRawVaultToVault } from '@/domain/vault/mappers'
import type { Vault, RawVault, VaultRole } from '@/types'

interface QueryResult {
  vault?: RawVault | null    // VAULT_QUERY 返回
  vaults?: RawVault[]        // VAULT_BY_OWNER_QUERY 返回
}

// ── 两种查询模式，二选一传入 ──
type UseVaultParams =
  | { vaultAddress: string; ownerAddress?: never }
  | { ownerAddress: string; vaultAddress?: never }

/**
 * 统一的金库查询 hook
 *
 * 按金库地址查（详情页）：useVault({ vaultAddress: '0x...' }, chainId)
 * 按 owner 地址查（大厅）：useVault({ ownerAddress: '0x...' }, chainId)
 */
export function useVault(params: UseVaultParams, chainId: number) {
  const byVault = 'vaultAddress' in params && !!params.vaultAddress
  const addr      = byVault
    ? params.vaultAddress!.toLowerCase()
    : params.ownerAddress!.toLowerCase()

  // ── 按金库地址查 ──
  const [addrResult, reexecuteAddr] = useUrqlQuery<QueryResult>({
    query:     VAULT_QUERY,
    variables: { id: addr },
    pause:     !byVault,
  })

  // ── 按 owner 地址查 ──
  const [ownerResult, reexecuteOwner] = useUrqlQuery<QueryResult>({
    query:     VAULT_BY_OWNER_QUERY,
    variables: { owner: addr },
    pause:     byVault,
  })

  const result   = byVault ? addrResult   : ownerResult
  const reexecute = byVault ? reexecuteAddr : reexecuteOwner

  // 统一取出 rawVault
  const rawVault: RawVault | null = byVault
    ? (result.data?.vault ?? null)
    : (result.data?.vaults?.[0] ?? null)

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

  // ── 组装 Vault ──
  let vault: Vault | null = null
  if (rawVault) {
    vault = mapRawVaultToVault(rawVault, totalAssetsDisplay)
  }

  return {
    vault,
    fetching: result.fetching,
    netWorthFetching,
    error:    result.error,
    reexecute,
  }
}

/**
 * 根据连接钱包地址判断当前用户在该金库中的角色
 */
export function deriveRole(
  vault: Vault | null,
  connectedAddress: string | undefined,
): VaultRole {
  if (!vault || !connectedAddress) return 'Guest'
  if (isSameAddress(connectedAddress, vault.owner)) return 'Owner'
  if (vault.entries.some(e => isSameAddress(e.beneficiary, connectedAddress))) return 'Beneficiary'
  return 'Guest'
}

import { useCallback, useState } from 'react'
import { useClient } from 'urql'
import { VAULT_SEARCH_BY_ID_QUERY, VAULT_SEARCH_BY_OWNER_QUERY } from '@/lib/graphql/queries'
import { isValidAddress } from '@/lib/utils'

export type SearchState = 'idle' | 'loading' | 'found' | 'not_found' | 'invalid'

export interface SearchResult {
  vaultAddress: string
  ownerAddress: string
}

/**
 * 搜索金库：支持输入金库合约地址或 Owner 钱包地址
 *
 * 逻辑：
 * 1. 输入不合法（非 0x 地址）→ invalid
 * 2. 先尝试 vault(id) 查询（输入可能是金库地址）
 * 3. 查不到则尝试 vaults(owner) 查询（输入可能是 owner 地址）
 * 4. 两次都查不到 → not_found
 */
export function useVaultSearch() {
  const client = useClient()

  const [state, setState]   = useState<SearchState>('idle')
  const [result, setResult] = useState<SearchResult | null>(null)

  const search = useCallback(async (input: string) => {
    // Bytes 类型要求小写，统一处理
    const val = input.trim().toLowerCase()

    // 格式校验
    if (!isValidAddress(val)) {
      setState('invalid')
      setResult(null)
      return
    }

    setState('loading')
    setResult(null)

    try {
      // ── 先按金库地址查 ──
      const vaultRes = await client.query<{ vault: { id: string; owner: string } | null }>(
        VAULT_SEARCH_BY_ID_QUERY,
        { id: val },
      ).toPromise()

      if (vaultRes.data?.vault) {
        setResult({
          vaultAddress: vaultRes.data.vault.id,
          ownerAddress: vaultRes.data.vault.owner,
        })
        setState('found')
        return
      }

      // ── 查不到则按 owner 地址查 ──
      const ownerRes = await client.query<{ vaults: { id: string; owner: string }[] }>(
        VAULT_SEARCH_BY_OWNER_QUERY,
        { owner: val },
      ).toPromise()

      const vault = ownerRes.data?.vaults?.[0]
      if (vault) {
        setResult({
          vaultAddress: vault.id,
          ownerAddress: vault.owner,
        })
        setState('found')
        return
      }

      // ── 两次都没查到 ──
      setState('not_found')
    } catch {
      setState('not_found')
    }
  }, [client])

  const reset = useCallback(() => {
    setState('idle')
    setResult(null)
  }, [])

  return { state, result, search, reset }
}

import { useReadContracts } from 'wagmi'
import { ETH_TOKEN_ADDRESS } from '@/types'

const ERC20_ABI = [
  { name: 'symbol',   type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'string' }] },
  { name: 'decimals', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint8'  }] },
] as const

export interface TokenMeta {
  symbol:   string
  decimals: number
}

const ETH_META: TokenMeta = { symbol: 'ETH', decimals: 18 }

/**
 * 读取 ERC-20 代币的 symbol 和 decimals
 * ETH 占位地址直接返回固定值，不发链上请求
 */
export function useTokenInfo(tokenAddress: string | undefined): {
  meta: TokenMeta
  fetching: boolean
} {
  const isNative =
    !tokenAddress ||
    tokenAddress.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()

  const { data, isFetching } = useReadContracts({
    contracts: [
      {
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: 'symbol',
      },
      {
        address: tokenAddress as `0x${string}`,
        abi: ERC20_ABI,
        functionName: 'decimals',
      },
    ],
    query: { enabled: !isNative && !!tokenAddress },
  })

  if (isNative) return { meta: ETH_META, fetching: false }

  const symbol   = data?.[0]?.result as string  | undefined
  const decimals = data?.[1]?.result as number | undefined

  return {
    meta: {
      symbol:   symbol   ?? '???',
      decimals: decimals ?? 18,
    },
    fetching: isFetching,
  }
}
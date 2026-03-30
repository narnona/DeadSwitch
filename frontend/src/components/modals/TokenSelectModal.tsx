import { useState, useEffect, useRef } from 'react'
import { isAddress } from 'viem'
import { usePublicClient } from 'wagmi'
import { ETH_TOKEN_ADDRESS } from '@/types'
import Modal from '@/components/ui/Modal'

export interface TokenInfo {
  address: `0x${string}`
  symbol: string
  name: string
  decimals: number
  logoUrl?: string
  isNative?: boolean
}

interface Props {
  open: boolean
  onClose: () => void
  onSelect: (token: TokenInfo) => void
}

// ERC-20 ABI（只需 name/symbol/decimals）
const ERC20_ABI = [
  { name: 'name',     type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'string' }] },
  { name: 'symbol',   type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'string' }] },
  { name: 'decimals', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint8' }] },
] as const

// Sepolia 上的预设常用代币
const PRESET_TOKENS: TokenInfo[] = [
  {
    address: ETH_TOKEN_ADDRESS as `0x${string}`,
    symbol: 'ETH', name: 'Ethereum', decimals: 18,
    logoUrl: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    isNative: true,
  },
  {
    address: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238',
    symbol: 'USDC', name: 'USD Coin', decimals: 6,
    logoUrl: 'https://assets.coingecko.com/coins/images/6319/small/usdc.png',
  },
  {
    address: '0xaA8E23Fb1079EA71e0a56F48a2aA51851D8433D0',
    symbol: 'USDT', name: 'Tether USD', decimals: 6,
    logoUrl: 'https://assets.coingecko.com/coins/images/325/small/tether.png',
  },
]

// 代币列表项
function TokenRow({ token, onSelect }: { token: TokenInfo; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-elevated transition-colors duration-[150ms] text-left"
    >
      {/* Logo */}
      <div className="w-9 h-9 flex-shrink-0 rounded-full overflow-hidden bg-bg-elevated border border-border flex items-center justify-center">
        {token.logoUrl ? (
          <img
            src={token.logoUrl}
            alt={token.symbol}
            className="w-full h-full object-cover"
            onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        ) : (
          <span className="font-mono text-[11px] text-text-muted">
            {token.symbol.slice(0, 2)}
          </span>
        )}
      </div>

      {/* 名称 + 地址 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-[2px]">
          <span className="font-semibold text-[14px] text-text-primary">{token.name}</span>
          <span className="font-mono text-[11px] text-text-muted">{token.symbol}</span>
        </div>
        <div className="font-mono text-[11px] text-text-muted truncate">
          {token.isNative ? 'Native Token' : `${token.address.slice(0, 6)}...${token.address.slice(-4)}`}
        </div>
      </div>
    </button>
  )
}

export default function TokenSelectModal({ open, onClose, onSelect }: Props) {
  const publicClient = usePublicClient()
  const [query, setQuery]         = useState('')
  const [searching, setSearching] = useState(false)
  const [searchResult, setSearchResult] = useState<TokenInfo | null>(null)
  const [searchError, setSearchError]   = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // 打开时聚焦搜索框
  useEffect(() => {
    if (open) {
      setQuery(''); setSearchResult(null); setSearchError('')
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  // 输入变化时处理：若为有效地址则查询合约信息
  useEffect(() => {
    const val = query.trim()
    setSearchResult(null)
    setSearchError('')

    if (!val) return

    // 检查是否匹配预设代币名称/symbol
    if (!isAddress(val)) {
      // 不是地址也不报错，只是不触发合约查询
      return
    }

    // 是有效地址，查询 ERC-20 信息
    setSearching(true)
    ;(async () => {
      try {
        if (!publicClient) throw new Error('no client')
        const addr = val.toLowerCase() as `0x${string}`

        // 检查是否是 ETH 占位地址
        if (addr === ETH_TOKEN_ADDRESS.toLowerCase()) {
          setSearchResult(PRESET_TOKENS[0])
          setSearching(false)
          return
        }

        const [name, symbol, decimals] = await Promise.all([
          publicClient.readContract({ address: addr, abi: ERC20_ABI, functionName: 'name' }),
          publicClient.readContract({ address: addr, abi: ERC20_ABI, functionName: 'symbol' }),
          publicClient.readContract({ address: addr, abi: ERC20_ABI, functionName: 'decimals' }),
        ])

        setSearchResult({
          address: addr,
          name:     name as string,
          symbol:   symbol as string,
          decimals: decimals as number,
        })
      } catch {
        setSearchError('未找到该代币，请确认地址是否正确')
      } finally {
        setSearching(false)
      }
    })()
  }, [query, publicClient])

  // 过滤预设代币（按 symbol/name 模糊匹配）
  const filteredPresets = query.trim() && !isAddress(query.trim())
    ? PRESET_TOKENS.filter(t =>
        t.symbol.toLowerCase().includes(query.toLowerCase()) ||
        t.name.toLowerCase().includes(query.toLowerCase())
      )
    : PRESET_TOKENS

  function handleSelect(token: TokenInfo) {
    onSelect(token)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="选择代币" maxWidth="max-w-[420px]">
      <div className="-mx-[26px] -mt-[24px]">

        {/* 搜索框 */}
        <div className="px-[26px] pb-3 border-b border-border">
          <div className="flex items-center bg-bg-inset border border-border-bright rounded-[8px] overflow-hidden focus-within:border-accent focus-within:shadow-[0_0_0_3px_rgba(200,169,110,0.10)] transition-all">
            <span className="pl-3 text-text-muted text-[15px] flex-shrink-0">🔍</span>
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="搜索代币名称或粘贴合约地址"
              className="flex-1 px-3 py-[10px] bg-transparent font-mono text-[13px] text-text-primary placeholder:text-text-muted outline-none"
            />
            {searching && (
              <span className="pr-3 text-text-muted text-[13px] animate-spin">⟳</span>
            )}
            {query && !searching && (
              <button onClick={() => setQuery('')} className="pr-3 text-text-muted hover:text-text-secondary text-[12px]">✕</button>
            )}
          </div>
        </div>

        {/* 代币列表 */}
        <div className="max-h-[320px] overflow-y-auto">
          {/* 地址搜索结果 */}
          {isAddress(query.trim()) && (
            <>
              {searching && (
                <div className="px-4 py-6 text-center text-[13px] text-text-muted">查询中…</div>
              )}
              {!searching && searchError && (
                <div className="px-4 py-4 text-center">
                  <p className="text-[13px] text-danger mb-1">⚠ {searchError}</p>
                  <p className="text-[12px] text-text-muted">请确认地址是否为有效的 ERC-20 合约</p>
                </div>
              )}
              {!searching && searchResult && (
                <>
                  <div className="px-4 py-2 text-[10px] uppercase tracking-[1.2px] text-text-muted">搜索结果</div>
                  <div className="border-b border-border">
                    <TokenRow token={searchResult} onSelect={() => handleSelect(searchResult)} />
                  </div>
                </>
              )}
            </>
          )}

          {/* 预设列表 */}
          {(!isAddress(query.trim()) || !searchResult) && (
            <>
              {filteredPresets.length > 0 ? (
                <>
                  <div className="px-4 py-2 text-[10px] uppercase tracking-[1.2px] text-text-muted">
                    {query.trim() ? '匹配结果' : '常用代币'}
                  </div>
                  {filteredPresets.map((token, i) => (
                    <div key={token.address} className={i < filteredPresets.length - 1 ? 'border-b border-border' : ''}>
                      <TokenRow token={token} onSelect={() => handleSelect(token)} />
                    </div>
                  ))}
                </>
              ) : (
                <div className="px-4 py-6 text-center text-[13px] text-text-muted">
                  没有匹配的代币，试试粘贴合约地址
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  )
}
import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount, useChainId } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { shortenAddress } from '@/lib/utils'
import { useVault } from '@/hooks/useVault'
import { useCreateVault } from '@/hooks/useCreateVault'
import { useVaultSearch } from '@/hooks/useVaultSearch'
import { useMyEntries } from '@/hooks/useMyEntries'
import Footer from '@/components/layout/Footer'
import vaultIcon from '@/assets/vault.png'

// ─────────────────────────────────────────
// 子组件：Panel 分隔标签
// ─────────────────────────────────────────
function PanelLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] uppercase tracking-[1.5px] text-text-muted mb-[13px]">
      {children}
    </div>
  )
}

// ─────────────────────────────────────────
// 子组件：骨架屏加载占位
// ─────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-bg-card border border-border rounded-[16px] p-6 mb-4 animate-pulse">
      <div className="h-5 bg-bg-elevated rounded w-1/3 mb-3" />
      <div className="h-3 bg-bg-elevated rounded w-2/3 mb-6" />
      <div className="flex gap-px">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex-1 h-14 bg-bg-elevated rounded" />
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────
// 主页面
// ─────────────────────────────────────────
export default function VaultHall() {
  const navigate = useNavigate()
  const { address, isConnected } = useAccount()
  const chainId = useChainId()

  const [searchVal, setSearchVal] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const { state: searchState, result: searchResult, search, reset: resetSearch } = useVaultSearch()

  // 点击搜索框外部时收起 dropdown
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.closest('.search-container')?.contains(e.target as Node)) {
        resetSearch()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [resetSearch])

  // ── 真实数据查询 ──
  const { vault, fetching: vaultFetching, netWorthFetching, reexecute } = useVault({ ownerAddress: address ?? '' }, chainId)
  const { vaults: benVaults, fetching: benFetching }      = useMyEntries(address)

  const hasVault = !vaultFetching && vault !== null

  const { createVault } = useCreateVault()
  const [creating, setCreating] = useState(false)

  async function handleCreateVault() {
    setCreating(true)
    try {
      const txHash = await createVault()
      if (txHash) {
        setTimeout(() => reexecute({ requestPolicy: 'network-only' }), 1500)
      }
    } finally {
      setCreating(false)
    }
  }

  // ── 搜索处理 ──
  function handleSearch() {
    if (!searchVal.trim()) return
    search(searchVal.trim())
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') resetSearch()
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <div className="pt-[62px] min-h-screen bg-bg-base text-text-primary font-body">
      <div className="max-w-[720px] mx-auto px-6 py-14 pb-20">

        {/* ── 页面标题 ── */}
        <div className="mb-9">
          <h1 className="font-display text-[32px] tracking-[-1px] mb-[6px]">金库大厅</h1>
          <p className="text-[14px] text-text-secondary">搜索任意金库，或连接钱包管理你的资产继承</p>
        </div>

        {/* ── 搜索栏 ── */}
        <div className="search-container relative mb-10">

          {/* 底部错误提示（向下弹出，与搜索结果 dropdown 同位置） */}
          {(searchState === 'invalid' || searchState === 'not_found') && (
            <div className={[
              'absolute top-[calc(100%+6px)] left-0 right-0 z-10',
              'flex items-center gap-2 px-[14px] py-[10px] rounded-[8px]',
              'text-[13px] border',
              'animate-[fadeUp_0.2s_ease_both]',
              searchState === 'invalid'
                ? 'bg-danger border-danger/60 text-white'
                : 'bg-bg-card border-border text-text-secondary',
            ].join(' ')}>
              <span className="flex-shrink-0">
                {searchState === 'invalid' ? '⚠' : '🔍'}
              </span>
              <span>
                {searchState === 'invalid'
                  ? '请输入有效的以太坊地址（0x 开头，42位）'
                  : '未找到对应金库，请确认地址是否正确'}
              </span>
              <button
                onClick={resetSearch}
                className="ml-auto text-text-muted hover:text-text-secondary flex-shrink-0"
              >✕</button>
            </div>
          )}

          {/* 搜索输入行 */}
          <div className="flex gap-[10px]">
            <div className={[
              'flex-1 flex items-center bg-bg-inset rounded-[10px] overflow-hidden',
              'shadow-[inset_0_2px_5px_rgba(0,0,0,0.4)] transition-all duration-200',
              searchState === 'invalid'
                ? 'border border-danger'
                : 'border border-border-bright focus-within:border-accent focus-within:shadow-[inset_0_2px_5px_rgba(0,0,0,0.4),0_0_0_3px_rgba(200,169,110,0.10)]',
            ].join(' ')}>
              <span className="px-[14px] text-[16px] text-text-muted flex-shrink-0">
                {searchState === 'loading' ? '⟳' : '⊙'}
              </span>
              <input
                ref={searchRef}
                value={searchVal}
                onChange={e => { setSearchVal(e.target.value); if (searchState !== 'idle') resetSearch() }}
                onKeyDown={handleKeyDown}
                placeholder="输入金库地址或 Owner 钱包地址…"
                className="flex-1 py-[13px] bg-transparent border-none outline-none font-mono text-[13px] text-text-primary placeholder:text-text-muted"
              />
              {/* 有内容时显示清除按钮 */}
              {searchVal && (
                <button
                  onClick={() => { setSearchVal(''); resetSearch(); searchRef.current?.focus() }}
                  className="px-3 text-text-muted hover:text-text-secondary text-[13px]"
                >✕</button>
              )}
            </div>
            <button
              onClick={handleSearch}
              disabled={searchState === 'loading'}
              className="px-5 text-[14px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[10px] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent-bright transition-all duration-[180ms] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
            >
              搜索
            </button>
          </div>

          {/* 搜索结果 Dropdown（向下展开） */}
          {searchState === 'found' && searchResult && (
            <div className={[
              'absolute top-[calc(100%+6px)] left-0 right-0 z-10',
              'bg-bg-card border border-border-bright rounded-[12px] overflow-hidden',
              'shadow-[0_8px_32px_rgba(0,0,0,0.5)]',
              'animate-[fadeUp_0.2s_ease_both]',
            ].join(' ')}>
              {/* dropdown 顶部金色渐变线 */}
              <div className="h-[1.5px] bg-gradient-to-r from-transparent via-accent to-transparent" />

              <div
                onClick={() => navigate(`/vault/${searchResult.vaultAddress}`)}
                className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-bg-elevated transition-colors duration-[150ms] group"
              >
                {/* 图标 */}
                <img src={vaultIcon} alt="vault" className="w-8 h-8 flex-shrink-0 object-contain" />

                {/* 金库信息 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-[3px]">
                    <span className="font-display text-[15px] tracking-[-0.3px]">
                      Vault #{searchResult.vaultAddress.slice(0, 6)}…{searchResult.vaultAddress.slice(-4)}
                    </span>
                    <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-success/10 border border-success/30 text-success">
                      已找到
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-text-muted truncate">
                    Owner: {searchResult.ownerAddress.slice(0, 6)}…{searchResult.ownerAddress.slice(-4)}
                  </div>
                </div>

                {/* 进入提示 */}
                <span className="text-text-muted text-[13px] group-hover:text-accent transition-colors">
                  进入金库 →
                </span>
              </div>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════
            未连接钱包
        ══════════════════════════════════════ */}
        {!isConnected && (
          <div className="bg-bg-elevated border border-dashed border-border-bright rounded-[16px] p-9 text-center mb-9">
            <div className="text-[34px] mb-[14px]">🔑</div>
            <div className="font-display text-[18px] mb-[6px]">连接钱包，查看你的金库</div>
            <div className="text-[14px] text-text-secondary mb-[22px]">
              连接后可查看你创建的金库，以及你作为受益人的金库
            </div>
            <div className="flex justify-center">
              <ConnectButton 
                label="连接钱包" 
                accountStatus="full" 
                chainStatus="none" 
                showBalance={false} 
              />
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
            已连接：加载中
        ══════════════════════════════════════ */}
        {isConnected && vaultFetching && (
          <div className="mb-8">
            <PanelLabel>我的金库</PanelLabel>
            <SkeletonCard />
          </div>
        )}

        {/* ══════════════════════════════════════
            已连接：有金库
        ══════════════════════════════════════ */}
        {isConnected && !vaultFetching && hasVault && vault && (
          <div className="mb-8">
            <PanelLabel>我的金库</PanelLabel>
            <div
              onClick={() => navigate(`/vault/${vault.id}`)}
              className="relative bg-bg-card border border-border-bright rounded-[16px] p-[22px_24px] cursor-pointer overflow-hidden mb-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_2px_8px_rgba(0,0,0,0.3)] hover:border-accent hover:-translate-y-px hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_6px_24px_rgba(0,0,0,0.4)] transition-all duration-200"
            >
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent to-transparent" />

              <div className="flex items-start justify-between mb-[18px]">
                <div>
                  <div className="font-mono text-[17px] tracking-[-0.3px] mb-1 flex items-center gap-[10px]">
                    Vault #{shortenAddress(vault.id)}
                    <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-success/10 border border-success/30 text-success">
                      Owner
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-text-muted">Owner: {vault.owner}</div>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); navigate(`/vault/${vault.id}`) }}
                  className="px-[13px] py-[5px] text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent-bright transition-all duration-[180ms] flex-shrink-0"
                >
                  进入金库 →
                </button>
              </div>

              {/* 统计条 */}
              <div className="flex border border-border rounded-[10px] overflow-hidden">
                {[
                  { value: netWorthFetching ? '加载中…' : vault.totalAssetsDisplay, label: '托管资产', cls: 'text-accent' },
                  { value: String(vault.entryCount),    label: '条目数',   cls: 'text-text-primary' },
                  { value: String(vault.activeCount),   label: '锁定中',   cls: 'text-text-primary' },
                  { value: String(vault.expiringSoon),  label: '即将到期', cls: vault.expiringSoon > 0 ? 'text-warn'    : 'text-text-primary' },
                  { value: String(vault.claimable),     label: '可领取',   cls: vault.claimable    > 0 ? 'text-success' : 'text-text-primary' },
                ].map((s, i, arr) => (
                  <div key={s.label} className={['flex-1 p-[12px_14px]', i < arr.length - 1 ? 'border-r border-border' : ''].join(' ')}>
                    <span className={['block font-mono text-[18px] mb-[3px]', s.cls].join(' ')}>{s.value}</span>
                    <span className="text-[10px] uppercase tracking-[0.8px] text-text-muted">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
            已连接：无金库
        ══════════════════════════════════════ */}
        {isConnected && !vaultFetching && !hasVault && (
          <div className="mb-8">
            <PanelLabel>我的金库</PanelLabel>
            <div className="bg-bg-card border border-border rounded-[16px] p-9 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_2px_8px_rgba(0,0,0,0.35)]">
              <div className="text-[30px] mb-[14px]">🏛</div>
              <div className="font-display text-[18px] mb-[6px]">你还没有金库</div>
              <div className="text-[14px] text-text-secondary mb-[22px]">
                一键创建，链上部署，无需填写任何信息
              </div>
              <button
                onClick={handleCreateVault}
                disabled={creating}
                className="px-5 py-2 text-[14px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] shadow-[0_0_18px_rgba(200,169,110,0.22),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent-bright disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-[180ms]"
              >
                {creating ? '部署中…' : '+ 创建金库'}
              </button>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════
            受益人金库列表
        ══════════════════════════════════════ */}
        {isConnected && (benFetching || benVaults.length > 0) && (
          <div className="mb-8">
            <PanelLabel>我是受益人的金库</PanelLabel>

            {benFetching ? (
              <div className="space-y-2">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="h-[68px] bg-bg-elevated border border-border rounded-[10px] animate-pulse" />
                ))}
              </div>
            ) : (
              benVaults.map(v => (
                <div
                  key={v.vaultAddress}
                  onClick={() => navigate(`/vault/${v.vaultAddress}`)}
                  className="relative bg-bg-elevated border border-border rounded-[10px] p-[15px_18px] cursor-pointer flex items-center gap-[14px] mb-2 overflow-hidden transition-all duration-[180ms] hover:border-border-bright hover:bg-bg-card"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-accent to-transparent" />
                  <img src={vaultIcon} alt="vault" className="w-8 h-8 flex-shrink-0 object-contain" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[13px]">Vault #{shortenAddress(v.vaultAddress)}</span>
                      <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-accent/10 border border-accent/30 text-accent">受益人</span>
                      {v.claimableCount > 0 ? (
                        <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-warn/10 border border-warn/30 text-warn">
                          {v.claimableCount} 可领取
                        </span>
                      ) : v.activeCount > 0 ? (
                        <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-white/[0.03] border border-border text-text-muted">锁定中</span>
                      ) : (
                        <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-success/10 border border-success/30 text-success">已完成</span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-text-muted">
                      Owner: {v.ownerAddress ? shortenAddress(v.ownerAddress.startsWith('0x') ? v.ownerAddress : `0x${v.ownerAddress}`) : '—'} · {v.entryCount} 条目
                    </div>
                  </div>
                  <span className="text-text-muted text-[14px]">›</span>
                </div>
              ))
            )}
          </div>
        )}

      </div>
      <Footer />
    </div>
  )
}

import { useParams, useNavigate } from 'react-router-dom'
import { useAccount, useChainId } from 'wagmi'
import { useVault, deriveRole } from '@/hooks/useVault'
import { useActivityLogs } from '@/hooks/useActivityLogs'
import { isSameAddress } from '@/lib/utils'
import { countVaultEntryStats } from '@/domain/vault/selectors'
import {ROLE_BADGE} from '@/components/ui/Tag'
import Footer from '@/components/layout/Footer'
import AddEntryModal from '@/components/modals/AddEntryModal'
import AmountModal from '@/components/modals/AmountModal'
import RenewModal from '@/components/modals/RenewModal'
import CancelEntryModal from '@/components/modals/CancelEntryModal'
import ClaimModal from '@/components/modals/ClaimModal'
import PanelLabel from '@/components/vault/PanelLabel'
import AccordionEntry from '@/components/vault/entries/AccordionEntry'
import FlatEntry from '@/components/vault/entries/FlatEntry'
import { useVaultDetailPage } from '@/hooks/useVaultDetailPage'

import VaultHeader from '@/components/vault/VaultHeader'
import VaultStatsBar from '@/components/vault/VaultStatsBar'
import ActivityLogSection from '@/components/vault/ActivityLogSection'

export default function VaultDetail() {
  const { address: vaultAddress = '' } = useParams<{ address: string }>()  // 获取当前 URL 中的动态路由参数
  const navigate    = useNavigate()
  const { address: connectedAddress } = useAccount()
  const chainId     = useChainId()

  const { vault, fetching, netWorthFetching, error, reexecute } = useVault({ vaultAddress }, chainId)
  const { logs } = useActivityLogs(vaultAddress)
  const entries  = vault?.entries ?? []
  const role     = deriveRole(vault, connectedAddress)

  const {
    openEntryId,
    toggleEntry,
    sortedEntriesForBeneficiary,
    addEntryOpen,
    setAddEntryOpen,
    amountMode,
    amountOpen,
    renewOpen,
    cancelOpen,
    claimOpen,
    activeEntry,
    handleAddEntry,
    handleRenew,
    handleRenewConfirm,
    handleIncrease,
    handleDecrease,
    handleAmountConfirm,
    handleCancel,
    handleCancelConfirm,
    handleClaim,
    handleClaimConfirm,
    closeAmountModal,
    closeRenewModal,
    closeCancelModal,
    closeClaimModal,
  } = useVaultDetailPage({
    vaultAddress,
    connectedAddress,
    entries,
    reexecute,
  })

  // 统计数据
  const stats = countVaultEntryStats(entries)
  const activeCount = stats.activeCount
  const expiringSoon = stats.expiringSoon
  const claimableCount = stats.claimable


  if (fetching) {
    return (
      <div className="pt-[62px] min-h-screen bg-bg-base text-text-primary flex items-center justify-center">
        <div className="text-text-muted text-[14px]">加载中…</div>
      </div>
    )
  }

  if (error || !vault) {
    return (
      <div className="pt-[62px] min-h-screen bg-bg-base text-text-primary flex items-center justify-center">
        <div className="text-center">
          <div className="text-[30px] mb-3">⚠️</div>
          <div className="text-[16px] text-text-secondary mb-4">
            {error ? '数据加载失败，请稍后重试' : '未找到该金库'}
          </div>
          <button
            onClick={() => navigate('/hall')}
            className="px-4 py-2 text-[13px] text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated hover:border-border-focus transition-all"
          >
            ← 返回金库大厅
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-[62px] min-h-screen bg-bg-base text-text-primary font-body">
      <div className="max-w-[860px] mx-auto px-6 py-12 pb-20">
        <VaultHeader
          vaultAddress={vaultAddress}
          ownerAddress={vault.owner}
          createdAt={vault.createdAt}
          chainId={chainId}
          roleLabel={ROLE_BADGE[role].label}
          roleClassName={ROLE_BADGE[role].cls}
          onBack={() => navigate('/hall')}
        />

        <VaultStatsBar
          totalAssetsDisplay={vault.totalAssetsDisplay}
          netWorthFetching={netWorthFetching}
          entryCount={entries.length}
          activeCount={activeCount}
          expiringSoon={expiringSoon}
          claimable={claimableCount}
        />

        {/* ══════════════════════════════════════
            Owner 视图：手风琴列表
        ══════════════════════════════════════ */}
        {role === 'Owner' && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-[14px]">
              <PanelLabel>条目列表</PanelLabel>
              <button
                onClick={() => setAddEntryOpen(true)}
                className="px-[13px] py-[5px] text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent-bright transition-all duration-[180ms] -mt-[13px]"
              >
                + 添加条目
              </button>
            </div>
            {entries.length === 0 ? (
              <div className="bg-bg-card border border-border rounded-[10px] p-9 text-center text-[13px] text-text-muted">
                暂无条目，点击「+ 添加条目」开始设置继承安排
              </div>
            ) : (
              entries.map(entry => (
                <AccordionEntry
                  key={entry.id}
                  entry={entry}
                  isOpen={openEntryId === entry.id}
                  onToggle={() => toggleEntry(entry.id)}
                  onRenew={handleRenew}
                  onIncrease={handleIncrease}
                  onDecrease={handleDecrease}
                  onCancel={handleCancel}
                  chainId={chainId}
                />
              ))
            )}
          </div>
        )}

        {/* ══════════════════════════════════════
            受益人视图：平铺列表，本人条目高亮
        ══════════════════════════════════════ */}
        {role === 'Beneficiary' && (
          <div className="mb-10">
            <PanelLabel>条目列表</PanelLabel>
            {sortedEntriesForBeneficiary.map(entry => (
              <FlatEntry
                key={entry.id}
                entry={entry}
                isMine={!!connectedAddress && isSameAddress(entry.beneficiary, connectedAddress)}
                onClaim={handleClaim}
                chainId={chainId}
              />
            ))}
          </div>
        )}

        {/* ══════════════════════════════════════
            游客视图：只读平铺列表
        ══════════════════════════════════════ */}
        {role === 'Guest' && (
          <div className="mb-10">
            <PanelLabel>条目列表</PanelLabel>
            {/* 游客提示横幅 */}
            <div className="flex items-center gap-2 bg-bg-elevated border border-border rounded-[10px] px-[15px] py-[11px] mb-[14px] text-[13px] text-text-muted">
              <span>👁</span>
              <span>你正在以游客身份浏览，连接钱包后可查看与你相关的条目</span>
            </div>
            {entries.map(entry => (
              <FlatEntry
                key={entry.id}
                entry={entry}
                isMine={false}
                chainId={chainId}
              />
            ))}
          </div>
        )}

        {/* ══════════════════════════════════════
            操作日志
        ══════════════════════════════════════ */}
        <ActivityLogSection logs={logs} chainId={chainId} />

      </div>
      <Footer />

      {/* ── 弹窗 ── */}
      <AddEntryModal
        open={addEntryOpen}
        onClose={() => setAddEntryOpen(false)}
        onConfirm={handleAddEntry}
        currentEntryCount={entries.length}
        vaultAddress={vaultAddress as `0x${string}`}
      />
      <AmountModal
        open={amountOpen}
        mode={amountMode}
        entry={activeEntry}
        onClose={closeAmountModal}
        onConfirm={handleAmountConfirm}
        vaultAddress={vaultAddress as `0x${string}`}
      />
      <RenewModal
        open={renewOpen}
        entry={activeEntry}
        onClose={closeRenewModal}
        onConfirm={handleRenewConfirm}
      />
      <CancelEntryModal
        open={cancelOpen}
        entry={activeEntry}
        onClose={closeCancelModal}
        onConfirm={handleCancelConfirm}
      />
      <ClaimModal
        open={claimOpen}
        entry={activeEntry}
        onClose={closeClaimModal}
        onConfirm={handleClaimConfirm}
      />
    </div>
  )
}

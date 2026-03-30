import { useState } from 'react'
import { StatusBadge, StatusDot } from '@/components/ui/Tag'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import {
  daysUntilDeadline,
  etherscanAddressUrl,
  etherscanTxUrl,
  formatTimeRemaining,
  formatTimestamp,
  formatTimestampFull,
  formatWeiCompact,
  shortenAddress,
  shortenTxHash,
} from '@/lib/utils'
import { ETH_TOKEN_ADDRESS, type Entry } from '@/types'

export default function FlatEntry({
  entry,
  isMine,
  onClaim,
  chainId,
}: {
  entry: Entry
  isMine: boolean
  onClaim?: (entry: Entry) => void
  chainId: number
}) {
  const [isOpen, setIsOpen] = useState(false)

  const isClaimable = entry.derivedStatus === 'Claimable'
  const isClaimed = entry.derivedStatus === 'Claimed'
  const isDone = isClaimed || entry.derivedStatus === 'Cancelled'
  const days = daysUntilDeadline(entry.deadline)
  const { meta: tokenMeta } = useTokenInfo(entry.token)
  const isNativeToken = entry.token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()

  const borderCls = isMine && isClaimable
    ? 'border-success/40 bg-success/[0.04]'
    : isMine
    ? 'border-accent/30 bg-accent/[0.03]'
    : 'border-border'

  const canExpand = isMine && isClaimed

  return (
    <div className={`bg-bg-card border rounded-[10px] mb-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] overflow-hidden ${borderCls} ${isDone && !isClaimed ? 'opacity-55' : ''}`}>
      <div
        className={`px-[18px] py-[15px] flex items-center gap-[13px] ${canExpand ? 'cursor-pointer hover:bg-bg-elevated transition-colors duration-[150ms]' : ''}`}
        onClick={canExpand ? () => setIsOpen(v => !v) : undefined}
      >
        <StatusDot status={entry.derivedStatus} />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`font-mono text-[13px] ${isMine ? (isClaimable ? 'text-success' : 'text-accent') : ''}`}>
              {shortenAddress(entry.beneficiary)}
            </span>
            {isMine && (
              <span className="font-mono text-[10px] px-[9px] py-[2px] rounded-full bg-accent/10 border border-accent/30 text-accent">
                我的条目
              </span>
            )}
            <StatusBadge status={entry.derivedStatus} />
          </div>
          <div className="font-mono text-[11px] text-text-muted">
            {formatWeiCompact(entry.amount, tokenMeta.decimals)}{' '}
            {isNativeToken ? 'ETH' : (
              <a href={etherscanAddressUrl(entry.token, chainId)} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline" onClick={e => e.stopPropagation()}>
                {tokenMeta.symbol}
              </a>
            )}
            {entry.status === 'Active' && (
              <span className={days <= 30 ? 'text-warn ml-2' : 'ml-2'}>
                {isClaimable ? '已解锁，可立即领取' : `· 剩余 ${formatTimeRemaining(entry.deadline)}，时间到后可领取`}
              </span>
            )}
            {isClaimed && entry.claimedAt && (
              <span className="ml-2">· 已于 {formatTimestamp(entry.claimedAt)} 领取</span>
            )}
          </div>
        </div>

        {isMine && (
          <>
            {isClaimable && onClaim && (
              <button
                onClick={e => { e.stopPropagation(); onClaim(entry) }}
                className="px-[13px] py-[5px] text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent-bright transition-all duration-[180ms] flex-shrink-0"
              >
                Claim 领取
              </button>
            )}
            {(entry.derivedStatus === 'Active' || entry.derivedStatus === 'ExpiringSoon') && (
              <button
                disabled
                title="截止时间到达后可领取"
                className="px-[13px] py-[5px] text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated opacity-35 cursor-not-allowed flex-shrink-0"
              >
                未解锁
              </button>
            )}
          </>
        )}
        {isClaimed && entry.claimTxHash && !canExpand && (
          <a
            href={etherscanTxUrl(entry.claimTxHash, chainId)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-[10px] py-1 text-[12px] text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated hover:border-border-focus flex-shrink-0"
            onClick={e => e.stopPropagation()}
          >
            Tx ↗
          </a>
        )}
        {canExpand && (
          <span className={`text-text-muted text-[11px] transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}>▾</span>
        )}
      </div>

      {canExpand && (
        <div
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{ maxHeight: isOpen ? '400px' : '0px' }}
        >
          <div className="px-[18px] py-5 bg-bg-inset border-t border-border">
            <div className="grid grid-cols-2 gap-[16px_24px]">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">发起人地址</div>
                <div className="font-mono text-[13px] text-text-primary">{entry.vault.owner}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">资产金额</div>
                <div className="font-mono text-[13px] text-text-primary">
                  {formatWeiCompact(entry.amount, tokenMeta.decimals)} {isNativeToken ? 'ETH' : tokenMeta.symbol}
                </div>
              </div>
              {entry.claimedAt && (
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">领取时间</div>
                  <div className="font-mono text-[13px] text-text-primary">{formatTimestampFull(entry.claimedAt)}</div>
                </div>
              )}
              {entry.claimTxHash && (
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">交易哈希</div>
                  <a
                    href={etherscanTxUrl(entry.claimTxHash, chainId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[13px] text-accent hover:underline"
                  >
                    {shortenTxHash(entry.claimTxHash)} ↗
                  </a>
                </div>
              )}
              {entry.note && (
                <div className="col-span-2">
                  <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">留言</div>
                  <div className="font-mono text-[13px] text-text-secondary">{entry.note}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

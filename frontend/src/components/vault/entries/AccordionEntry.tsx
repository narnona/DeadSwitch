import CopyableAddress from '@/components/vault/CopyableAddress'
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

export default function AccordionEntry({
  entry,
  isOpen,
  onToggle,
  onRenew,
  onIncrease,
  onDecrease,
  onCancel,
  chainId,
}: {
  entry: Entry
  isOpen: boolean
  onToggle: () => void
  onRenew: (entry: Entry) => void
  onIncrease: (entry: Entry) => void
  onDecrease: (entry: Entry) => void
  onCancel: (entry: Entry) => void
  chainId: number
}) {
  const days = daysUntilDeadline(entry.deadline)
  const isActive = entry.status === 'Active'
  const isDone = entry.derivedStatus === 'Claimed' || entry.derivedStatus === 'Cancelled'

  const { meta: tokenMeta } = useTokenInfo(entry.token)
  const isNativeToken = entry.token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()

  const borderCls = entry.derivedStatus === 'ExpiringSoon'
    ? 'border-warn/35'
    : isDone ? 'opacity-55 border-border' : 'border-border'

  return (
    <div className={`bg-bg-card border rounded-[10px] mb-[6px] overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-[180ms] ${borderCls}`}>
      <div
        onClick={onToggle}
        className={`flex items-center gap-3 px-[18px] py-[14px] cursor-pointer select-none transition-colors duration-[150ms] ${isOpen ? 'bg-bg-elevated border-b border-border' : 'hover:bg-bg-elevated'}`}
      >
        <StatusDot status={entry.derivedStatus} />
        <div className="flex-1">
          <div className="font-mono text-[12px] text-text-secondary mb-1 flex items-center gap-2">
            {shortenAddress(entry.beneficiary)}
            <StatusBadge status={entry.derivedStatus} />
          </div>
          <div className="flex gap-[14px] font-mono text-[12px] text-text-muted">
            <span>
              {formatWeiCompact(entry.amount, tokenMeta.decimals)}{' '}
              {isNativeToken ? (
                <span>ETH</span>
              ) : (
                <a
                  href={etherscanAddressUrl(entry.token, chainId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="text-accent hover:underline"
                >
                  {tokenMeta.symbol}
                </a>
              )}
            </span>
            {isActive && (
              <span className={
                entry.derivedStatus === 'Claimable'
                  ? 'text-accent'
                  : entry.derivedStatus === 'ExpiringSoon'
                  ? 'text-warn'
                  : ''
              }>
                ⏱ {formatTimeRemaining(entry.deadline)}
              </span>
            )}
            {entry.derivedStatus === 'Claimed' && entry.claimedAt && (
              <span>已于 {formatTimestamp(entry.claimedAt)} 领取</span>
            )}
          </div>
        </div>
        <span className={`text-text-muted text-[11px] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>▾</span>
      </div>

      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: isOpen ? '600px' : '0px' }}
      >
        <div className="px-[18px] py-5 bg-bg-inset">
          <div className="grid grid-cols-2 gap-[16px_24px] mb-5">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">受益人地址</div>
              <CopyableAddress address={entry.beneficiary} shorten={false} />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">资产金额</div>
              <div className="font-mono text-[13px] text-text-primary flex items-center gap-1">
                {formatWeiCompact(entry.amount, tokenMeta.decimals)}
                {isNativeToken ? (
                  <span>ETH</span>
                ) : (
                  <a
                    href={etherscanAddressUrl(entry.token, chainId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:underline"
                  >
                    {tokenMeta.symbol}
                  </a>
                )}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">截止时间</div>
              <div className={`font-mono text-[13px] ${days <= 30 && isActive ? 'text-warn' : 'text-text-primary'}`}>
                {formatTimestamp(entry.deadline)}
                {days <= 30 && isActive && ' ⚠️'}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">创建时间</div>
              <div className="font-mono text-[13px] text-text-primary">{formatTimestamp(entry.createdAt)}</div>
            </div>
            {entry.lastRenewed && entry.lastRenewed !== entry.createdAt && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">上次续期</div>
                <div className="font-mono text-[13px] text-text-primary">{formatTimestamp(entry.lastRenewed)}</div>
              </div>
            )}
            {entry.note && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">留言</div>
                <div className="font-mono text-[13px] text-text-secondary">{entry.note}</div>
              </div>
            )}
            {entry.derivedStatus === 'Claimed' && entry.claimedAt && (
              <>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.8px] text-text-muted mb-1">领取时间</div>
                  <div className="font-mono text-[13px] text-text-primary">{formatTimestampFull(entry.claimedAt)}</div>
                </div>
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
              </>
            )}
          </div>

          {isActive && (
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => onRenew(entry)}
                className="px-[13px] py-[5px] text-[13px] font-semibold text-bg-base bg-accent border border-accent-bright rounded-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-accent-bright transition-all duration-[180ms]"
              >
                续期
              </button>
              <button
                onClick={() => onIncrease(entry)}
                className="px-[13px] py-[5px] text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-border-focus hover:text-text-primary transition-all duration-[180ms]"
              >
                + 增加金额
              </button>
              <button
                onClick={() => onDecrease(entry)}
                className="px-[13px] py-[5px] text-[13px] font-medium text-text-secondary border border-border-bright rounded-[5px] bg-bg-elevated shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:border-border-focus hover:text-text-primary transition-all duration-[180ms]"
              >
                − 减少金额
              </button>
              <button
                onClick={() => onCancel(entry)}
                className="px-[13px] py-[5px] text-[13px] font-medium text-danger border border-danger/30 rounded-[5px] bg-danger/10 hover:border-danger hover:bg-danger/15 transition-all duration-[180ms]"
              >
                取消条目
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import PanelLabel from '@/components/vault/PanelLabel'
import { EVENT_BADGE } from '@/components/ui/Tag'
import { etherscanTxUrl, formatTimestampFull, shortenAddress, shortenTxHash } from '@/lib/utils'
import type { ActivityLog } from '@/types'

export default function ActivityLogSection({
  logs,
  chainId,
}: {
  logs: ActivityLog[]
  chainId: number
}) {
  return (
    <div>
      <PanelLabel>操作日志</PanelLabel>
      <div className="bg-bg-card border border-border rounded-[16px] overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
        {logs.length === 0 ? (
          <div className="p-6 text-center text-[13px] text-text-muted">暂无操作记录</div>
        ) : (
          logs.map((log, i) => {
            const badge = EVENT_BADGE[log.eventType] ?? { label: log.eventType, cls: 'bg-white/[0.03] border-border text-text-muted' }
            return (
              <div
                key={log.id}
                className={['flex items-start gap-[13px] px-[18px] py-[13px] hover:bg-bg-elevated transition-colors duration-[150ms]', i < logs.length - 1 ? 'border-b border-border' : ''].join(' ')}
              >
                <div className={`w-[7px] h-[7px] rounded-full flex-shrink-0 mt-[5px] ${badge.cls.includes('success') ? 'bg-success' : badge.cls.includes('accent') ? 'bg-accent' : badge.cls.includes('warn') ? 'bg-warn' : 'bg-danger'}`} />

                <div className="flex-shrink-0">
                  <span className={`font-mono text-[10px] px-2 py-[2px] rounded-full border whitespace-nowrap ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[13px] text-text-secondary mb-[3px]">
                    {log.entryId ? `条目 #${log.entryId}` : `金库 ${shortenAddress(log.vault.id)}`}
                  </div>
                  <div className="font-mono text-[11px] text-text-muted">
                    发起：{shortenAddress(log.actor)}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="block font-mono text-[11px] text-text-muted mb-1">
                    {formatTimestampFull(log.timestamp)}
                  </span>
                  <a
                    href={etherscanTxUrl(log.txHash, chainId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-accent hover:underline"
                  >
                    {shortenTxHash(log.txHash)} ↗
                  </a>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

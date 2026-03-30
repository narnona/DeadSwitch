export default function VaultStatsBar({
  totalAssetsDisplay,
  netWorthFetching,
  entryCount,
  activeCount,
  expiringSoon,
  claimable,
}: {
  totalAssetsDisplay: string | undefined
  netWorthFetching: boolean
  entryCount: number
  activeCount: number
  expiringSoon: number
  claimable: number
}) {
  return (
    <div className="flex border border-border rounded-[16px] overflow-hidden bg-bg-inset shadow-[inset_0_2px_6px_rgba(0,0,0,0.3)] mb-7">
      {[
        { value: netWorthFetching ? '加载中…' : (totalAssetsDisplay ?? '--'), label: '托管资产', cls: 'text-accent' },
        { value: String(entryCount), label: '条目总数', cls: 'text-text-primary' },
        { value: String(activeCount), label: '锁定中', cls: 'text-text-primary' },
        { value: String(expiringSoon), label: '即将到期', cls: expiringSoon > 0 ? 'text-warn' : 'text-text-primary' },
        { value: String(claimable), label: '可领取', cls: claimable > 0 ? 'text-success' : 'text-text-primary' },
      ].map((s, i, arr) => (
        <div
          key={s.label}
          className={['flex-1 px-[18px] py-4 hover:bg-bg-elevated transition-colors duration-[180ms]', i < arr.length - 1 ? 'border-r border-border' : ''].join(' ')}
        >
          <span className={`block font-mono text-[20px] mb-[3px] ${s.cls}`}>{s.value}</span>
          <span className="text-[10px] uppercase tracking-[0.8px] text-text-muted">{s.label}</span>
        </div>
      ))}
    </div>
  )
}

import type { DerivedStatus, EventType, VaultRole } from '@/types'

// 存放各标签的ui样式，包括：条目状态、条目状态点、事件类型、角色徽章

// 状态标签
const STATUS_BADGE: Record<DerivedStatus, { label: string; cls: string }> = {
  Active:       { label: '锁定中',  cls: 'bg-success/10 border-success/30 text-success' },
  ExpiringSoon: { label: '即将到期', cls: 'bg-warn/10 border-warn/30 text-warn' },
  Claimable:    { label: '可领取',  cls: 'bg-accent/10 border-accent/30 text-accent' },
  Claimed:      { label: '已完成',  cls: 'bg-white/[0.03] border-border text-text-muted' },
  Cancelled:    { label: '已取消',  cls: 'bg-danger/10 border-danger/30 text-danger' },
}

export function StatusBadge({ status }: { status: DerivedStatus }) {
  const { label, cls } = STATUS_BADGE[status]
  return (
    <span className={`font-mono text-[10px] px-[9px] py-[2px] rounded-full border ${cls}`}>
      {label}
    </span>
  )
}

// 状态点
const STATUS_DOT: Record<DerivedStatus, string> = {
    Active:       'bg-success shadow-[0_0_5px_rgba(107,175,133,0.5)]',
    ExpiringSoon: 'bg-warn shadow-[0_0_5px_rgba(201,148,58,0.5)]',
    Claimable:    'bg-accent shadow-[0_0_8px_rgba(200,169,110,0.6)]',
    Claimed:      'bg-text-muted',
    Cancelled:    'bg-danger',
}

export function StatusDot({ status }: { status: DerivedStatus }) {
  return <span className={`inline-block w-[7px] h-[7px] rounded-full flex-shrink-0 ${STATUS_DOT[status]}`} />
}

// 事件类型
export const EVENT_BADGE: Record<EventType, { label: string; cls: string }> = {
  VaultCreated: { label: '金库创建', cls: 'bg-accent/10 border-accent/30 text-accent' },
  EntryAdded: { label: '条目添加', cls: 'bg-success/10 border-success/30 text-success' },
  EntryRenewed: { label: '打卡续期', cls: 'bg-success/10 border-success/30 text-success' },
  AmountIncreased: { label: '增加金额', cls: 'bg-success/10 border-success/30 text-success' },
  AmountDecreased: { label: '减少金额', cls: 'bg-warn/10 border-warn/30 text-warn' },
  EntryCancelled: { label: '取消条目', cls: 'bg-danger/10 border-danger/30 text-danger' },
  AssetClaimed: { label: '资产领取', cls: 'bg-accent/10 border-accent/30 text-accent' },
}

// 角色徽章
export const ROLE_BADGE: Record<VaultRole, { label: string; cls: string }> = {
    Owner:       { label: 'Owner',  cls: 'bg-success/10 border-success/30 text-success' },
    Beneficiary: { label: '受益人', cls: 'bg-accent/10 border-accent/30 text-accent' },
    Guest:       { label: 'Guest',  cls: 'bg-white/[0.03] border-border text-text-muted' },
}

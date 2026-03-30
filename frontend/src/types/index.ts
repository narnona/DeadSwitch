// ─────────────────────────────────────────
// 链上原始状态（The Graph 返回的枚举值）
// ─────────────────────────────────────────
export type EntryStatus = 'Active' | 'Claimed' | 'Cancelled'

// ─────────────────────────────────────────
// 前端展示状态（含两个派生状态）
//   ExpiringSoon : Active 且 deadline - now ≤ 14天
//   Claimable    : Active 且 now >= deadline
// ─────────────────────────────────────────
export type DerivedStatus =
  | 'Active'
  | 'ExpiringSoon'
  | 'Claimable'
  | 'Claimed'
  | 'Cancelled'

// ─────────────────────────────────────────
// 链上事件类型（操作日志用）
// ─────────────────────────────────────────
export type EventType =
  | 'VaultCreated'
  | 'EntryAdded'
  | 'EntryRenewed'
  | 'AmountIncreased'
  | 'AmountDecreased'
  | 'EntryCancelled'
  | 'AssetClaimed'

// ─────────────────────────────────────────
// ETH 原生代币的占位地址（合约约定）
// ─────────────────────────────────────────
export const ETH_TOKEN_ADDRESS =
  '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE' as const

// ─────────────────────────────────────────
// The Graph 返回的原始 Entry 结构
// 所有数字字段均为 string（BigInt 序列化）
// 所有地址字段均为小写 hex string
// ─────────────────────────────────────────
export interface RawEntry {
  id: string             // vaultAddress + entryId 拼接的唯一 id
  entryId: string        // BigInt 序列化，如 "1"
  beneficiary: string    // 小写地址
  token: string          // 小写地址，ETH 用 ETH_TOKEN_ADDRESS
  amount: string         // BigInt 序列化，单位 wei
  deadline: string       // BigInt 序列化，Unix 时间戳（秒）
  note: string | null    // 可选备注，来自 EntryAdded 事件
  status: EntryStatus
  lastRenewed: string    // BigInt 序列化，Unix 时间戳（秒）
  createdAt: string      // BigInt 序列化，Unix 时间戳（秒）
  claimedAt: string | null   // 仅 Claimed 条目有值
  claimTxHash: string | null // 仅 Claimed 条目有值
  vault: {
    id: string           // vault 合约地址
    owner: string        // vault owner 地址
  }
}

// ─────────────────────────────────────────
// 前端使用的 Entry（在 RawEntry 基础上附加派生字段）
// ─────────────────────────────────────────
export interface Entry extends RawEntry {
  derivedStatus: DerivedStatus  // 由 getDerivedStatus() 计算
}

// ─────────────────────────────────────────
// The Graph 返回的原始 Vault 结构
// ─────────────────────────────────────────
export interface RawVault {
  id: string           // vault 合约地址
  owner: string        // owner 钱包地址
  createdAt: string    // BigInt 序列化，Unix 时间戳（秒）
  createdTxHash: string
  entries: RawEntry[]
  activityLogs: RawActivityLog[]
}

// ─────────────────────────────────────────
// 前端使用的 Vault（entries 已附加派生状态）
// ─────────────────────────────────────────
export interface Vault extends Omit<RawVault, 'entries'> {
  entries: Entry[]
  totalAssetsDisplay: string  // Active 条目的 ETH 总量，如 '3.5 ETH' 或 '3.5 ETH + 2 种代币'
  entryCount: number          // 全部条目数（含终态）
  activeCount: number         // DerivedStatus === 'Active' 的数量（锁定中）
  expiringSoon: number        // DerivedStatus === 'ExpiringSoon' 的数量
  claimable: number           // DerivedStatus === 'Claimable' 的数量
}

// ─────────────────────────────────────────
// 操作日志（The Graph 返回的原始结构）
// ─────────────────────────────────────────
export interface RawActivityLog {
  id: string
  eventType: EventType
  entryId: string | null  // 部分事件（如 VaultCreated）无关联条目
  actor: string           // 发起交易的钱包地址
  timestamp: string       // BigInt 序列化，Unix 时间戳（秒）
  txHash: string
  vault: {
    id: string
  }
}

// RawActivityLog 目前不需要附加派生字段，直接复用
export type ActivityLog = RawActivityLog

// ─────────────────────────────────────────
// 受益人视图：The Graph 按 beneficiary 聚合返回的结构
// entries(where: { beneficiary }) 的返回类型
// ─────────────────────────────────────────
export interface BeneficiaryEntry extends RawEntry {
  derivedStatus: DerivedStatus
}

// ─────────────────────────────────────────
// 金库大厅统计数据（前端从 entries 派生）
// ─────────────────────────────────────────
export interface VaultStats {
  totalEntries: number      // 全部条目数（含终态）
  expiringSoon: number      // DerivedStatus === 'ExpiringSoon'
  claimable: number         // DerivedStatus === 'Claimable'
}

// ─────────────────────────────────────────
// 钱包连接后的用户角色（在金库详情页动态确定）
// ─────────────────────────────────────────
export type VaultRole = 'Owner' | 'Beneficiary' | 'Guest'

// ─────────────────────────────────────────
// Toast 通知的三段式状态
// ─────────────────────────────────────────
export type ToastStatus = 'pending' | 'confirming' | 'success' | 'error'

export interface ToastMessage {
  id: string
  status: ToastStatus
  title: string
  subtitle?: string   // 如 tx hash 缩略
}

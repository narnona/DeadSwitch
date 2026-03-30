// ─────────────────────────────────────────
// 地址处理
// ─────────────────────────────────────────

/**
 * 将完整地址缩略展示
 * @example shortenAddress('0x1234567890abcdef...') → '0x1234...cdef'
 */
export function shortenAddress(
  address: string,
  prefixLen = 6,
  suffixLen = 4,
): string {
  if (!address) return ''
  if (address.length <= prefixLen + suffixLen) return address
  return `${address.slice(0, prefixLen)}...${address.slice(-suffixLen)}`
}

/**
 * 地址相等判断（忽略大小写）
 */
export function isSameAddress(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

/**
 * 校验是否为合法的以太坊地址格式
 */
export function isValidAddress(address: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(address)
}

// ─────────────────────────────────────────
// 时间处理
// ─────────────────────────────────────────

/**
 * Unix 时间戳（秒）→ 可读日期字符串
 * @example formatTimestamp('1735689600') → '2025-01-01'
 */
export function formatTimestamp(
  timestamp: string | number,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  },
): string {
  const ms = Number(timestamp) * 1000
  return new Date(ms).toLocaleString('zh-CN', options)
}

/**
 * Unix 时间戳（秒）→ 详细日期时间字符串
 * @example formatTimestampFull('1735689600') → '2025-01-01 08:00:00'
 */
/**
 * Unix 时间戳 → 精确到分钟的日期时间字符串（不含秒）
 * @example formatTimestampFull('1735689600') → '2025-01-01 08:00'
 */
export function formatTimestampFull(timestamp: string | number): string {
  const ms = Number(timestamp) * 1000
  return new Date(ms).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * 计算距截止时间的天数（负数表示已超过截止时间）
 * @example daysUntilDeadline('1735689600') → 15  （还剩 15 天）
 * @example daysUntilDeadline('1700000000') → -30 （已过期 30 天）
 */
export function daysUntilDeadline(deadline: string | number): number {
  const deadlineMs = Number(deadline) * 1000
  const nowMs = Date.now()
  const diffMs = deadlineMs - nowMs
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}

/**
 * 将截止时间戳格式化为精细的剩余时间文案
 * ≥ 1天  → "X天X小时"
 * < 1天  → "X时X分钟"
 * 已过期 → "已到期"
 */
export function formatTimeRemaining(deadline: string | number): string {
  const diffMs = Number(deadline) * 1000 - Date.now()
  if (diffMs <= 0) return '已到期'

  const totalMinutes = Math.floor(diffMs / (1000 * 60))
  const totalHours   = Math.floor(diffMs / (1000 * 60 * 60))
  const days         = Math.floor(totalHours / 24)
  const remHours     = totalHours % 24           // 去掉整天后剩余的小时
  const remMinutes   = totalMinutes % 60         // 去掉整小时后剩余的分钟

  if (days >= 1) return `${days}天${remHours}小时`
  if (totalHours >= 1) return `${totalHours}时${remMinutes}分钟`
  return `${totalMinutes}分钟`
}

/**
 * 将剩余天数格式化为展示文案
 * @example formatDaysRemaining(15)  → '15 天后'
 * @example formatDaysRemaining(0)   → '今天到期'
 * @example formatDaysRemaining(-5)  → '已到期'
 */
export function formatDaysRemaining(days: number): string {
  if (days < 0) return '已到期'
  if (days === 0) return '今天到期'
  if (days === 1) return '明天到期'
  return `${days} 天后`
}

// ─────────────────────────────────────────
// 金额格式化
// ─────────────────────────────────────────

/**
 * Wei → ETH 字符串（保留 4 位小数）
 * @example formatWei('1000000000000000000') → '1.0000'
 */
export function formatWei(wei: string, decimals = 4): string {
  const eth = Number(BigInt(wei)) / 1e18
  return eth.toFixed(decimals)
}

/**
 * Wei → ETH，自动去除末尾零
 * @example formatWeiCompact('1500000000000000000') → '1.5'
 */
export function formatWeiCompact(wei: string, decimals = 18): string {
  const divisor = 10 ** decimals
  const value   = Number(BigInt(wei)) / divisor
  return parseFloat(value.toFixed(6)).toString()
}

// ─────────────────────────────────────────
// TX Hash 处理
// ─────────────────────────────────────────

/**
 * 缩略显示交易哈希
 * @example shortenTxHash('0xabcdef...') → '0xabcd...ef'
 */
export function shortenTxHash(hash: string): string {
  return shortenAddress(hash, 6, 4)
}

/**
 * 生成 Etherscan 交易链接
 */
export function etherscanTxUrl(
  txHash: string,
  chainId: number = 1,
): string {
  const base =
    chainId === 1
      ? 'https://etherscan.io'
      : 'https://sepolia.etherscan.io'
  return `${base}/tx/${txHash}`
}

/**
 * 生成 Etherscan 地址链接
 */
export function etherscanAddressUrl(
  address: string,
  chainId: number = 1,
): string {
  const base =
    chainId === 1
      ? 'https://etherscan.io'
      : 'https://sepolia.etherscan.io'
  return `${base}/address/${address}`
}

// ─────────────────────────────────────────
// 杂项
// ─────────────────────────────────────────

/**
 * 生成随机 ID（用于 Toast 等需要唯一 key 的场景）
 */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 9)
}

/**
 * 复制文本到剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

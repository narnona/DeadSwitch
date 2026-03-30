export const PROTOCOL_ENTRY_FEE_ETH = '0.0001' as const
export const PROTOCOL_FEE_START_INDEX = 4 as const

export function shouldChargeEntryFee(
  currentEntryCount: number,
  feeStartIndex: number = PROTOCOL_FEE_START_INDEX,
): boolean {
  if (feeStartIndex <= 0) return false
  return currentEntryCount + 1 >= feeStartIndex
}

export function getFreeQuotaLeft(
  currentEntryCount: number,
  feeStartIndex: number = PROTOCOL_FEE_START_INDEX,
): number {
  if (feeStartIndex <= 0) return 0
  return Math.max(0, feeStartIndex - currentEntryCount - 1)
}

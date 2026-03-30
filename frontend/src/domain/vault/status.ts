import type { RawEntry, DerivedStatus, Entry, BeneficiaryEntry } from '@/types'

export const EXPIRING_SOON_THRESHOLD_DAYS = 14 as const

function daysUntilDeadline(deadline: string | number): number {
  const deadlineMs = Number(deadline) * 1000
  const nowMs = Date.now()
  const diffMs = deadlineMs - nowMs
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}

export function getDerivedStatus(entry: Pick<RawEntry, 'status' | 'deadline'>): DerivedStatus {
  if (entry.status === 'Claimed') return 'Claimed'
  if (entry.status === 'Cancelled') return 'Cancelled'

  const days = daysUntilDeadline(entry.deadline)
  if (days < 0) return 'Claimable'
  if (days <= EXPIRING_SOON_THRESHOLD_DAYS) return 'ExpiringSoon'
  return 'Active'
}

export function enrichEntry(raw: RawEntry): Entry {
  return {
    ...raw,
    derivedStatus: getDerivedStatus(raw),
  }
}

export function enrichEntries(raws: RawEntry[]): Entry[] {
  return raws.map(enrichEntry)
}

export function enrichBeneficiaryEntry(raw: RawEntry): BeneficiaryEntry {
  return {
    ...raw,
    derivedStatus: getDerivedStatus(raw),
  }
}

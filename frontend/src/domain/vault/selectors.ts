import { isSameAddress } from '@/lib/utils'
import type { DerivedStatus, Entry } from '@/types'

export function countVaultEntryStats(entries: Array<{ derivedStatus: DerivedStatus }>) {
  let activeCount = 0
  let expiringSoon = 0
  let claimable = 0

  for (const e of entries) {
    switch (e.derivedStatus) {
      case 'Active':
        activeCount++
        break
      case 'ExpiringSoon':
        expiringSoon++
        break
      case 'Claimable':
        claimable++
        break
    }
  }

  return {
    entryCount: entries.length,
    activeCount: activeCount + expiringSoon,
    expiringSoon,
    claimable,
  }
}

export function sortEntriesForBeneficiary(entries: Entry[], connectedAddress?: string): Entry[] {
  const order: DerivedStatus[] = ['Claimable', 'ExpiringSoon', 'Active', 'Claimed', 'Cancelled']

  return [...entries].sort((a, b) => {
    const aMine = connectedAddress ? isSameAddress(a.beneficiary, connectedAddress) : false
    const bMine = connectedAddress ? isSameAddress(b.beneficiary, connectedAddress) : false
    if (aMine !== bMine) return aMine ? -1 : 1
    return order.indexOf(a.derivedStatus) - order.indexOf(b.derivedStatus)
  })
}

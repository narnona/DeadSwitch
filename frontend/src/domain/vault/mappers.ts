import type { Entry, RawEntry, RawVault, Vault } from '@/types'
import { countVaultEntryStats } from './selectors'
import { enrichEntries } from './status'

export function mapRawVaultToVault(rawVault: RawVault, totalAssetsDisplay?: string): Vault {
  const entries = enrichEntries(rawVault.entries)
  const stats = countVaultEntryStats(entries)

  return {
    ...rawVault,
    entries,
    totalAssetsDisplay: totalAssetsDisplay ?? '--',
    entryCount: stats.entryCount,
    activeCount: stats.activeCount,
    expiringSoon: stats.expiringSoon,
    claimable: stats.claimable,
  }
}

export interface BeneficiaryVaultSummary {
  vaultAddress: string
  ownerAddress: string
  entryCount: number
  claimableCount: number
  activeCount: number
  claimedCount: number
  entries: Entry[]
}

export function mapBeneficiaryEntriesToVaultSummaries(rawEntries: RawEntry[]): BeneficiaryVaultSummary[] {
  const vaultMap = new Map<string, BeneficiaryVaultSummary>()
  const entries = enrichEntries(rawEntries)

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    const raw = rawEntries[i]
    const vaultId = raw.vault.id

    if (!vaultMap.has(vaultId)) {
      vaultMap.set(vaultId, {
        vaultAddress: vaultId,
        ownerAddress: raw.vault.owner,
        entryCount: 0,
        claimableCount: 0,
        activeCount: 0,
        claimedCount: 0,
        entries: [],
      })
    }

    const summary = vaultMap.get(vaultId)!
    summary.entries.push(entry)
    summary.entryCount++

    switch (entry.derivedStatus) {
      case 'Claimable':
        summary.claimableCount++
        break
      case 'Active':
      case 'ExpiringSoon':
        summary.activeCount++
        break
      case 'Claimed':
        summary.claimedCount++
        break
    }
  }

  return Array.from(vaultMap.values())
}

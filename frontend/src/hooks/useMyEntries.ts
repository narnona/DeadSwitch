import { useQuery } from 'urql'
import { BENEFICIARY_ENTRIES_QUERY } from '@/lib/graphql/queries'
import { mapBeneficiaryEntriesToVaultSummaries } from '@/domain/vault/mappers'
import type { RawEntry } from '@/types'

interface QueryResult {
  entries: RawEntry[]
}

export type { BeneficiaryVaultSummary } from '@/domain/vault/mappers'

export function useMyEntries(beneficiaryAddress: string | undefined) {
  const [{ data, fetching, error }, reexecute] = useQuery<QueryResult>({
    query: BENEFICIARY_ENTRIES_QUERY,
    variables: { beneficiary: beneficiaryAddress?.toLowerCase() },
    pause: !beneficiaryAddress,
  })

  const vaults = data?.entries
    ? mapBeneficiaryEntriesToVaultSummaries(data.entries)
    : []
  return { vaults, fetching, error, reexecute }
}

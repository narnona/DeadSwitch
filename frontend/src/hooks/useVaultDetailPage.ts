import { useCallback, useMemo, useState } from 'react'
import { sortEntriesForBeneficiary } from '@/domain/vault/selectors'
import { useTokenInfo } from '@/hooks/useTokenInfo'
import { useVaultActions, type AddEntryParams } from '@/hooks/useVaultActions'
import type { Entry } from '@/types'

export function useVaultDetailPage({
  vaultAddress,
  connectedAddress,
  entries,
  reexecute,
}: {
  vaultAddress: string
  connectedAddress: string | undefined
  entries: Entry[]
  reexecute: (opts: { requestPolicy: 'network-only' }) => void
}) {
  const [openEntryId, setOpenEntryId] = useState<string | null>(null)
  const toggleEntry = useCallback((id: string) => {
    setOpenEntryId(prev => prev === id ? null : id)
  }, [])

  const { addEntry, renewEntry, increaseAmount, decreaseAmount, cancelEntry, claim } =
    useVaultActions(vaultAddress as `0x${string}`)

  const refetchAfterTx = useCallback(() => {
    setTimeout(() => reexecute({ requestPolicy: 'network-only' }), 1500)
  }, [reexecute])

  const [addEntryOpen, setAddEntryOpen] = useState(false)
  const [amountMode, setAmountMode] = useState<'increase' | 'decrease'>('increase')
  const [amountOpen, setAmountOpen] = useState(false)
  const [renewOpen, setRenewOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [claimOpen, setClaimOpen] = useState(false)
  const [activeEntry, setActiveEntry] = useState<Entry | null>(null)

  const { meta: activeTokenMeta } = useTokenInfo(activeEntry?.token)

  const sortedEntriesForBeneficiary = useMemo(
    () => sortEntriesForBeneficiary(entries, connectedAddress),
    [entries, connectedAddress],
  )

  const handleAddEntry = useCallback(async (params: AddEntryParams) => {
    const txHash = await addEntry(params)
    if (txHash) refetchAfterTx()
  }, [addEntry, refetchAfterTx])

  const handleRenew = useCallback((entry: Entry) => {
    setActiveEntry(entry)
    setRenewOpen(true)
  }, [])

  const handleRenewConfirm = useCallback(async (newDeadline: number) => {
    if (!activeEntry) return
    const txHash = await renewEntry(activeEntry.entryId, newDeadline)
    if (txHash) refetchAfterTx()
  }, [activeEntry, renewEntry, refetchAfterTx])

  const handleIncrease = useCallback((entry: Entry) => {
    setActiveEntry(entry)
    setAmountMode('increase')
    setAmountOpen(true)
  }, [])

  const handleDecrease = useCallback((entry: Entry) => {
    setActiveEntry(entry)
    setAmountMode('decrease')
    setAmountOpen(true)
  }, [])

  const handleAmountConfirm = useCallback(async (amount: string) => {
    if (!activeEntry) return
    const decimals = activeTokenMeta.decimals
    const txHash = amountMode === 'increase'
      ? await increaseAmount(activeEntry.entryId, activeEntry.token as `0x${string}`, amount, decimals)
      : await decreaseAmount(activeEntry.entryId, amount, activeEntry.token as `0x${string}`, decimals)
    if (txHash) refetchAfterTx()
  }, [activeEntry, activeTokenMeta.decimals, amountMode, increaseAmount, decreaseAmount, refetchAfterTx])

  const handleCancel = useCallback((entry: Entry) => {
    setActiveEntry(entry)
    setCancelOpen(true)
  }, [])

  const handleCancelConfirm = useCallback(async () => {
    if (!activeEntry) return
    const txHash = await cancelEntry(activeEntry.entryId)
    if (txHash) refetchAfterTx()
  }, [activeEntry, cancelEntry, refetchAfterTx])

  const handleClaim = useCallback((entry: Entry) => {
    setActiveEntry(entry)
    setClaimOpen(true)
  }, [])

  const handleClaimConfirm = useCallback(async () => {
    if (!activeEntry) return
    const txHash = await claim(activeEntry.entryId)
    if (txHash) refetchAfterTx()
  }, [activeEntry, claim, refetchAfterTx])

  const closeAmountModal = useCallback(() => {
    setAmountOpen(false)
    setActiveEntry(null)
  }, [])

  const closeRenewModal = useCallback(() => {
    setRenewOpen(false)
    setActiveEntry(null)
  }, [])

  const closeCancelModal = useCallback(() => {
    setCancelOpen(false)
    setActiveEntry(null)
  }, [])

  const closeClaimModal = useCallback(() => {
    setClaimOpen(false)
    setActiveEntry(null)
  }, [])

  return {
    openEntryId,
    toggleEntry,

    sortedEntriesForBeneficiary,

    addEntryOpen,
    setAddEntryOpen,
    amountMode,
    amountOpen,
    renewOpen,
    cancelOpen,
    claimOpen,
    activeEntry,

    handleAddEntry,
    handleRenew,
    handleRenewConfirm,
    handleIncrease,
    handleDecrease,
    handleAmountConfirm,
    handleCancel,
    handleCancelConfirm,
    handleClaim,
    handleClaimConfirm,

    closeAmountModal,
    closeRenewModal,
    closeCancelModal,
    closeClaimModal,
  }
}

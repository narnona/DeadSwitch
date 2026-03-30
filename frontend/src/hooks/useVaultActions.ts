import { useCallback } from 'react'
import { useWriteContract, useConfig } from 'wagmi'
import { parseEther, parseUnits } from 'viem'
import { executeTx } from '@/lib/txHelper'
import { useToast } from '@/components/ui/useToast'
import { ETH_TOKEN_ADDRESS } from '@/types'
import VaultABI from '@/lib/abi/Vault.json'

// addEntry 的参数类型
export interface AddEntryParams {
  beneficiary: `0x${string}`
  token:       `0x${string}`   // ETH 用 ETH_TOKEN_ADDRESS
  amount:      string          // 人类可读数量，如 "1.5"
  deadline:    number          // Unix 时间戳（秒）
  note:        string          // 可为空字符串
  decimals?:   number          // ERC-20 精度，ETH 固定 18
}

/**
 * 所有 Vault 合约写操作
 * @param vaultAddress  当前金库的合约地址
 */
export function useVaultActions(vaultAddress: `0x${string}`) {
  const config = useConfig()
  const { writeContractAsync } = useWriteContract()
  const { pushPending, updateConfirming, updateSuccess, updateError } = useToast()

  const makeCall = useCallback(
    (functionName: string, args: unknown[], value?: bigint) => () =>
      writeContractAsync({
        address: vaultAddress,
        abi: VaultABI,
        functionName,
        args,
        ...(value !== undefined ? { value } : {}),
      }),
    [vaultAddress, writeContractAsync],
  )

  // ── 添加条目 ──
  const addEntry = useCallback(async (params: AddEntryParams) => {
    const { beneficiary, token, amount, deadline, note, decimals = 18 } = params
    const isEth = token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()
    const amountWei = isEth
      ? parseEther(amount)
      : parseUnits(amount, decimals)

    const id = pushPending('添加条目中…')
    return executeTx(
      makeCall('addEntry',
        [beneficiary, token, amountWei, BigInt(deadline), note],
        isEth ? amountWei : undefined,   // ETH 需要随 msg.value 发送
      ),
      id,
      {
        onConfirming: (id, hash) => updateConfirming(id, hash),
        onSuccess:    (id) => updateSuccess(id, '添加成功，您的心意已上链'),
        onError:      (id, err) => { console.error('[addEntry]', err); updateError(id, '添加失败，请重试') },
      },
      config,
    )
  }, [makeCall, config, pushPending, updateConfirming, updateSuccess, updateError])

  // ── 续期 ──
  const renewEntry = useCallback(async (entryId: string, newDeadline: number) => {
    const id = pushPending('续期中…')
    return executeTx(
      makeCall('renewEntry', [BigInt(entryId), BigInt(newDeadline)]),
      id,
      {
        onConfirming: (id, hash) => updateConfirming(id, hash),
        onSuccess:    (id) => updateSuccess(id, '截止时间已延长'),
        onError:      (id, err) => { console.error('[renewEntry]', err); updateError(id, '续期失败，请重试') },
      },
      config,
    )
  }, [makeCall, config, pushPending, updateConfirming, updateSuccess, updateError])

  // ── 增加金额 ──
  const increaseAmount = useCallback(async (
    entryId: string,
    token: `0x${string}`,
    addAmount: string,
    decimals = 18,
  ) => {
    const isEth = token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()
    const amountWei = isEth ? parseEther(addAmount) : parseUnits(addAmount, decimals)

    const id = pushPending('增加金额中…')
    return executeTx(
      makeCall('increaseAmount',
        [BigInt(entryId), amountWei],
        isEth ? amountWei : undefined,
      ),
      id,
      {
        onConfirming: (id, hash) => updateConfirming(id, hash),
        onSuccess:    (id) => updateSuccess(id, '金额已增加'),
        onError:      (id, err) => { console.error('[increaseAmount]', err); updateError(id, '操作失败，请重试') },
      },
      config,
    )
  }, [makeCall, config, pushPending, updateConfirming, updateSuccess, updateError])

  // ── 减少金额 ──
  const decreaseAmount = useCallback(async (
    entryId: string,
    reduceAmount: string,
    token: `0x${string}`,
    decimals = 18,
  ) => {
    const isEth = token.toLowerCase() === ETH_TOKEN_ADDRESS.toLowerCase()
    const amountWei = isEth ? parseEther(reduceAmount) : parseUnits(reduceAmount, decimals)

    const id = pushPending('减少金额中…')
    return executeTx(
      makeCall('decreaseAmount', [BigInt(entryId), amountWei]),
      id,
      {
        onConfirming: (id, hash) => updateConfirming(id, hash),
        onSuccess:    (id) => updateSuccess(id, '金额已减少'),
        onError:      (id, err) => { console.error('[decreaseAmount]', err); updateError(id, '操作失败，请重试') },
      },
      config,
    )
  }, [makeCall, config, pushPending, updateConfirming, updateSuccess, updateError])

  // ── 取消条目 ──
  const cancelEntry = useCallback(async (entryId: string) => {
    const id = pushPending('取消条目中…')
    return executeTx(
      makeCall('cancelEntry', [BigInt(entryId)]),
      id,
      {
        onConfirming: (id, hash) => updateConfirming(id, hash),
        onSuccess:    (id) => updateSuccess(id, '条目已取消，资产将退回钱包'),
        onError:      (id, err) => { console.error('[cancelEntry]', err); updateError(id, '取消失败，请重试') },
      },
      config,
    )
  }, [makeCall, config, pushPending, updateConfirming, updateSuccess, updateError])

  // ── 领取资产 ──
  const claim = useCallback(async (entryId: string) => {
    const id = pushPending('领取资产中…')
    return executeTx(
      makeCall('claim', [BigInt(entryId)]),
      id,
      {
        onConfirming: (id, hash) => updateConfirming(id, hash),
        onSuccess:    (id) => updateSuccess(id, '资产已转入你的钱包'),
        onError:      (id, err) => { console.error('[claim]', err); updateError(id, '领取失败，请重试') },
      },
      config,
    )
  }, [makeCall, config, pushPending, updateConfirming, updateSuccess, updateError])

  return { addEntry, renewEntry, increaseAmount, decreaseAmount, cancelEntry, claim }
}

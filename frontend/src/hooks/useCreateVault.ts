import { useCallback } from 'react'
import { useWriteContract, useChainId, useConfig } from 'wagmi'
import { parseEther } from 'viem'
import { getVaultFactoryAddress } from '@/lib/contracts'
import { executeTx } from '@/lib/txHelper'
import { useToast } from '@/components/ui/useToast'
import VaultFactoryABI from '@/lib/abi/VaultFactory.json'

/**
 * 调用 VaultFactory.createVault()
 * 需要附带 creationFee（由合约配置，目前写死为 0，实际应从合约读取）
 */
export function useCreateVault() {
  const chainId  = useChainId()
  const config   = useConfig()
  const { writeContractAsync } = useWriteContract()
  const { pushPending, updateConfirming, updateSuccess, updateError } = useToast()

  const createVault = useCallback(async (creationFeeEth = '0') => {
    const id = pushPending('创建金库中…')

    return executeTx(
      () => writeContractAsync({
        address: getVaultFactoryAddress(chainId),
        abi: VaultFactoryABI,
        functionName: 'createVault',
        value: parseEther(creationFeeEth),
      }),
      id,
      {
        onConfirming: (id, txHash) => updateConfirming(id, txHash),
        onSuccess:    (id) => updateSuccess(id, '金库创建成功'),
        onError:      (id, err) => {
          console.error('[createVault]', err)
          updateError(id, '创建失败，请重试')
        },
      },
      config,
    )
  }, [chainId, config, writeContractAsync, pushPending, updateConfirming, updateSuccess, updateError])

  return { createVault }
}